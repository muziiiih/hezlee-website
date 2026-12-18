import { NextResponse } from "next/server";
import { createClient as createSupabase } from "@supabase/supabase-js";
import { challengeCookie, createOtp, hashOtp, sealChallenge } from "@/lib/auth-challenge";

export async function POST(request: Request) {
  try {
    const { email, password, mode } = await request.json();
    if (typeof email !== "string" || typeof password !== "string" || !email.includes("@") || password.length < 8) return NextResponse.json({ error: "Enter a valid email and password (at least 8 characters)." }, { status: 400 });
    const supabase = createSupabase(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
    if (mode === "register") {
      const { error: signupError } = await supabase.auth.signUp({ email, password });
      if (signupError && !/already registered/i.test(signupError.message)) return NextResponse.json({ error: signupError.message }, { status: 400 });
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) return NextResponse.json({ error: error?.message || "Unable to sign in. Check your details and email confirmation settings." }, { status: 401 });
    const otp = createOtp();
    const resendKey = process.env.RESEND_API_KEY;
    const from = process.env.AUTH_EMAIL_FROM;
    if (!resendKey || !from) return NextResponse.json({ error: "Email OTP is not configured yet. Add RESEND_API_KEY and AUTH_EMAIL_FROM to .env.local." }, { status: 503 });
    const mail = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [email], subject: "Your HEZLEE verification code", html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#222"><h1>HEZLEE</h1><p>Your one-time verification code is:</p><p style="font-size:32px;font-weight:bold;letter-spacing:8px">${otp}</p><p>This code expires in 10 minutes. If you did not request this, you can ignore this email.</p></div>` }) });
    if (!mail.ok) return NextResponse.json({ error: "We could not send the verification email. Check your email service configuration." }, { status: 502 });
    const response = NextResponse.json({ ok: true, message: "Verification code sent to your email." });
    response.cookies.set(challengeCookie, sealChallenge({ email, userId: data.user.id, accessToken: data.session.access_token, refreshToken: data.session.refresh_token, otpHash: hashOtp(otp), expiresAt: Date.now() + 10 * 60 * 1000, attempts: 0 }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 600 });
    return response;
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Authentication could not be started." }, { status: 500 }); }
}
