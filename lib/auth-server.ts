import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SEC,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-edge";

export function getSessionSecret(): string {
  const secret = process.env.AUTH_CHALLENGE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_CHALLENGE_SECRET must be at least 32 characters in .env.local.");
  }
  return secret;
}

export async function getUnifiedUser() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const sessionUser = await verifySessionToken(token, process.env.AUTH_CHALLENGE_SECRET);

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      return {
        id: user.id,
        email: user.email || sessionUser?.email || "",
        name: (user.user_metadata?.full_name as string | undefined) || sessionUser?.name,
        source: "supabase" as const,
      };
    }
  } catch {
    // Fall back to Google/Email OTP signed session cookie when Supabase is unavailable
  }

  if (sessionUser) {
    return {
      id: sessionUser.id,
      email: sessionUser.email,
      name: sessionUser.name,
      source: sessionUser.provider,
    };
  }

  return null;
}

export async function syncSupabaseSessionIfConfigured(
  email: string,
  fullName?: string
): Promise<string | null> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return null;
  }

  try {
    const admin = createAdminClient();
    await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: fullName ? { full_name: fullName } : undefined,
    });

    const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
    });
    if (linkErr || !linkData?.properties?.hashed_token) {
      return null;
    }

    const supabase = await createClient();
    const { data: verifyData } = await supabase.auth.verifyOtp({
      token_hash: linkData.properties.hashed_token,
      type: "magiclink",
    });

    return verifyData?.user?.id || null;
  } catch {
    return null;
  }
}

export async function attachSessionCookie(
  response: NextResponse,
  user: { id: string; email: string; name?: string; provider: "google" | "email_otp" }
) {
  const token = await signSessionToken(user, getSessionSecret());
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}
