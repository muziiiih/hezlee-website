import tls from "tls";

interface SendOtpEmailInput {
  to: string;
  otp: string;
  mode: "signin" | "register";
}

function buildOtpHtml(otp: string, mode: "signin" | "register"): string {
  const headline = mode === "register" ? "Verify your new HEZLEE account" : "Your HEZLEE sign-in code";
  return `
  <div style="font-family:'DM Sans',Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px;background:#fcf7f0;border:1px solid #eadcc9;border-radius:16px;color:#362417;">
    <div style="text-align:center;margin-bottom:20px;">
      <div style="font-family:Georgia,serif;font-size:28px;letter-spacing:4px;font-weight:700;color:#2f1f14;">HEZLEE</div>
      <div style="font-style:italic;font-size:13px;color:#6f5845;">natural cotton feel</div>
    </div>
    <h2 style="font-family:Georgia,serif;font-size:20px;margin:0 0 10px;color:#2f1f14;">${headline}</h2>
    <p style="font-size:14px;line-height:1.6;color:#544031;margin:0 0 20px;">
      Use the 6-digit verification code below to complete your sign in. This code expires in 10 minutes.
    </p>
    <div style="background:#ffffff;border:1px solid #e2d1be;border-radius:12px;padding:18px;text-align:center;margin-bottom:20px;">
      <span style="font-size:34px;font-weight:700;letter-spacing:10px;color:#362417;">${otp}</span>
    </div>
    <p style="font-size:12px;line-height:1.5;color:#7a6554;margin:0;">
      If you did not request this code, you can safely ignore this email.
    </p>
  </div>`;
}

function buildMimeMessage({
  from,
  to,
  subject,
  html,
}: {
  from: string;
  to: string;
  subject: string;
  html: string;
}): string {
  return [
    `From: HEZLEE <${from}>`,
    `To: <${to}>`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "",
    html,
  ].join("\r\n");
}

async function sendViaGmailApi({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_GMAIL_REFRESH_TOKEN;
  const sender = process.env.GMAIL_SENDER_EMAIL || process.env.GMAIL_USER;

  if (!clientId || !clientSecret || !refreshToken || !sender) {
    return null;
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  const tokenJson = (await tokenRes.json()) as { access_token?: string; error_description?: string };
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(tokenJson.error_description || "Google OAuth token refresh failed for Gmail API.");
  }

  const mime = buildMimeMessage({ from: sender, to, subject, html });
  const raw = Buffer.from(mime, "utf8").toString("base64url");

  const sendRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenJson.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw }),
  });

  if (!sendRes.ok) {
    const errText = await sendRes.text();
    throw new Error(`Gmail API send failed: ${errText}`);
  }

  return "gmail_api" as const;
}

async function sendViaGmailSmtp({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) return null;

  const mime = buildMimeMessage({ from: user, to, subject, html }).replace(/\r\n\./g, "\r\n..");

  await new Promise<void>((resolve, reject) => {
    const socket = tls.connect(465, "smtp.gmail.com", { servername: "smtp.gmail.com" });
    let buffer = "";
    let step = 0;

    const sendLine = (line: string) => {
      socket.write(`${line}\r\n`);
    };

    const fail = (err: Error) => {
      socket.destroy();
      reject(err);
    };

    socket.setTimeout(12000, () => fail(new Error("Gmail SMTP connection timed out.")));
    socket.on("error", (err) => fail(err));

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line) continue;
        // Wait for final line of multi-line SMTP reply (space after 3-digit code)
        if (/^\d{3}-/.test(line)) continue;
        const code = Number(line.slice(0, 3));
        if (Number.isNaN(code) || code >= 400) {
          fail(new Error(`Gmail SMTP error: ${line}`));
          return;
        }

        if (step === 0 && code === 220) {
          step = 1;
          sendLine("EHLO hezlee.local");
        } else if (step === 1 && code === 250) {
          step = 2;
          sendLine("AUTH LOGIN");
        } else if (step === 2 && code === 334) {
          step = 3;
          sendLine(Buffer.from(user, "utf8").toString("base64"));
        } else if (step === 3 && code === 334) {
          step = 4;
          sendLine(Buffer.from(pass, "utf8").toString("base64"));
        } else if (step === 4 && code === 235) {
          step = 5;
          sendLine(`MAIL FROM:<${user}>`);
        } else if (step === 5 && code === 250) {
          step = 6;
          sendLine(`RCPT TO:<${to}>`);
        } else if (step === 6 && code === 250) {
          step = 7;
          sendLine("DATA");
        } else if (step === 7 && code === 354) {
          step = 8;
          socket.write(`${mime}\r\n.\r\n`);
        } else if (step === 8 && code === 250) {
          step = 9;
          sendLine("QUIT");
          socket.end();
          resolve();
        }
      }
    });
  });

  return "gmail_smtp" as const;
}

async function sendViaResend({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;
  if (!resendKey || !from) return null;

  const mail = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });

  if (!mail.ok) {
    const err = await mail.text();
    throw new Error(`Email service error: ${err}`);
  }
  return "resend" as const;
}

export async function sendOtpEmail({ to, otp, mode }: SendOtpEmailInput) {
  const subject = `${otp} is your HEZLEE verification code`;
  const html = buildOtpHtml(otp, mode);

  const viaApi = await sendViaGmailApi({ to, subject, html });
  if (viaApi) return viaApi;

  const viaSmtp = await sendViaGmailSmtp({ to, subject, html });
  if (viaSmtp) return viaSmtp;

  const viaResend = await sendViaResend({ to, subject, html });
  if (viaResend) return viaResend;

  throw new Error(
    "Google OTP email is not configured yet. Add GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET + GOOGLE_GMAIL_REFRESH_TOKEN + GMAIL_SENDER_EMAIL (or GMAIL_USER + GMAIL_APP_PASSWORD) to .env.local."
  );
}
