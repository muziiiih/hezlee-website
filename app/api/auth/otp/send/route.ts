import { NextResponse } from "next/server";
import { createOtp, hashOtp, sealChallenge } from "@/lib/auth-challenge";
import { sendOtpEmail } from "@/lib/google-mail";

const OTP_CHALLENGE_COOKIE = "hezlee_email_otp_challenge";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: unknown; mode?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const mode = body.mode === "register" ? "register" : "signin";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const otp = createOtp();
    const transport = await sendOtpEmail({ to: email, otp, mode });

    const response = NextResponse.json({
      ok: true,
      transport,
      message: `We sent a 6-digit OTP to ${email}.`,
    });

    response.cookies.set(
      OTP_CHALLENGE_COOKIE,
      sealChallenge({
        email,
        otpHash: hashOtp(otp),
        expiresAt: Date.now() + 10 * 60 * 1000,
        attempts: 0,
      }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 600,
      }
    );

    return response;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not send verification OTP email.",
      },
      { status: 500 }
    );
  }
}
