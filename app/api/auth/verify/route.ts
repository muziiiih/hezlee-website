import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { challengeCookie, hashOtp, openChallenge, sealChallenge } from "@/lib/auth-challenge";

export async function POST(request: Request) {
  const response = NextResponse.json({ error: "Invalid or expired verification session." }, { status: 401 });
  try {
    const cookie = request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(`${challengeCookie}=`))?.slice(challengeCookie.length + 1);
    if (!cookie) return response;
    const challenge = openChallenge(decodeURIComponent(cookie));
    const { otp } = await request.json();
    if (Date.now() > challenge.expiresAt || challenge.attempts >= 5) {
      const failed = NextResponse.json({ error: "The code expired or too many attempts were made. Please sign in again." }, { status: 401 });
      failed.cookies.set(challengeCookie, "", { path: "/", maxAge: 0 });
      return failed;
    }
    if (typeof otp !== "string" || hashOtp(otp) !== challenge.otpHash) {
      challenge.attempts += 1;
      const failed = NextResponse.json({ error: challenge.attempts >= 5 ? "Too many incorrect codes. Please sign in again." : "Incorrect code. Please try again." }, { status: 401 });
      failed.cookies.set(challengeCookie, challenge.attempts >= 5 ? "" : sealChallenge(challenge), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: challenge.attempts >= 5 ? 0 : Math.max(1, Math.floor((challenge.expiresAt - Date.now()) / 1000)) });
      return failed;
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.setSession({ access_token: challenge.accessToken, refresh_token: challenge.refreshToken });
    if (error) return NextResponse.json({ error: "Your sign-in session expired. Please sign in again." }, { status: 401 });
    const ok = NextResponse.json({ ok: true, redirectTo: "/account" });
    ok.cookies.set(challengeCookie, "", { path: "/", maxAge: 0 });
    return ok;
  } catch { return NextResponse.json({ error: "Verification failed. Please sign in again." }, { status: 401 }); }
}
