import { createHash } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hashOtp, openChallenge, sealChallenge } from "@/lib/auth-challenge";
import {
  attachSessionCookie,
  syncSupabaseSessionIfConfigured,
} from "@/lib/auth-server";

const OTP_CHALLENGE_COOKIE = "hezlee_email_otp_challenge";

interface OtpChallengePayload {
  email: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

export async function POST(request: Request) {
  try {
    const cookieVal = cookies().get(OTP_CHALLENGE_COOKIE)?.value;
    if (!cookieVal) {
      return NextResponse.json(
        { error: "Your OTP session expired. Please request a new code." },
        { status: 401 }
      );
    }

    const challenge = openChallenge(cookieVal) as OtpChallengePayload;
    const body = (await request.json()) as { otp?: unknown };
    const otp = typeof body.otp === "string" ? body.otp.trim() : "";

    if (Date.now() > challenge.expiresAt || challenge.attempts >= 5) {
      const expired = NextResponse.json(
        { error: "The code expired or too many attempts were made. Please request a new OTP." },
        { status: 401 }
      );
      expired.cookies.set(OTP_CHALLENGE_COOKIE, "", { path: "/", maxAge: 0 });
      return expired;
    }

    if (!/^\d{6}$/.test(otp) || hashOtp(otp) !== challenge.otpHash) {
      challenge.attempts += 1;
      const exhausted = challenge.attempts >= 5;
      const failed = NextResponse.json(
        {
          error: exhausted
            ? "Too many incorrect codes. Please request a new OTP."
            : "Incorrect OTP code. Please try again.",
        },
        { status: 401 }
      );
      failed.cookies.set(
        OTP_CHALLENGE_COOKIE,
        exhausted ? "" : sealChallenge(challenge),
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: exhausted
            ? 0
            : Math.max(1, Math.floor((challenge.expiresAt - Date.now()) / 1000)),
        }
      );
      return failed;
    }

    const supabaseUserId = await syncSupabaseSessionIfConfigured(challenge.email);
    const stableFallbackId =
      "email:" + createHash("sha256").update(challenge.email).digest("hex").slice(0, 24);

    const ok = NextResponse.json({ ok: true });
    ok.cookies.set(OTP_CHALLENGE_COOKIE, "", { path: "/", maxAge: 0 });
    await attachSessionCookie(ok, {
      id: supabaseUserId || stableFallbackId,
      email: challenge.email,
      provider: "email_otp",
    });

    return ok;
  } catch {
    return NextResponse.json(
      { error: "Verification failed. Please request a new OTP." },
      { status: 401 }
    );
  }
}
