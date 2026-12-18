import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  syncSupabaseSessionIfConfigured,
} from "@/lib/auth-server";

const OAUTH_STATE_COOKIE = "hezlee_google_oauth_state";

function failRedirect(origin: string, message: string) {
  const errUrl = new URL("/login", origin);
  errUrl.searchParams.set("error", message);
  const res = NextResponse.redirect(errUrl);
  res.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError) {
    return failRedirect(url.origin, "Google sign-in was cancelled or denied.");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return failRedirect(
      url.origin,
      "Google OAuth credentials are missing in .env.local."
    );
  }

  const cookieVal = cookies().get(OAUTH_STATE_COOKIE)?.value;
  if (!cookieVal || !code || !returnedState) {
    return failRedirect(url.origin, "Invalid Google sign-in state. Please try again.");
  }

  let savedState = "";
  let nextPath = "/";
  try {
    const parsed = JSON.parse(cookieVal) as { state?: string; next?: string };
    savedState = parsed.state || "";
    if (parsed.next && parsed.next.startsWith("/")) nextPath = parsed.next;
  } catch {
    return failRedirect(url.origin, "Corrupted Google sign-in state. Please try again.");
  }

  if (!savedState || savedState !== returnedState) {
    return failRedirect(url.origin, "Security verification failed. Please try signing in again.");
  }

  try {
    const redirectUri = `${url.origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error_description?: string;
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      return failRedirect(
        url.origin,
        tokenJson.error_description || "Failed to verify Google authorization code."
      );
    }

    const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    const profile = (await userRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (!userRes.ok || !profile.email || profile.email_verified === false) {
      return failRedirect(url.origin, "Google did not return a verified email address.");
    }

    const supabaseUserId = await syncSupabaseSessionIfConfigured(
      profile.email,
      profile.name
    );

    const response = NextResponse.redirect(new URL(nextPath, url.origin));
    response.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    await attachSessionCookie(response, {
      id: supabaseUserId || `google:${profile.sub || profile.email}`,
      email: profile.email,
      name: profile.name,
      provider: "google",
    });
    return response;
  } catch {
    return failRedirect(url.origin, "Unable to complete Google sign-in. Please try again.");
  }
}
