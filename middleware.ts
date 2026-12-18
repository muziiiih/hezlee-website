import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-edge";

const OPEN_PATHS = [
  "/login",
  "/register",
  "/shop",
  "/products",
  "/category",
  "/about",
  "/why-hezlee",
  "/reviews",
  "/faq",
  "/contact",
  "/privacy",
  "/shipping",
  "/cart",
  "/design-inspiration",
  "/api/auth",
  "/api/products",
  "/api/reviews",
  "/auth",
  "/_next",
  "/images",
  "/uploads",
  "/favicon.ico",
];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isOpen =
    path === "/" ||
    OPEN_PATHS.some((prefix) => path === prefix || path.startsWith(prefix + "/"));

  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
  const googleOrOtpUser = await verifySessionToken(
    sessionToken,
    process.env.AUTH_CHALLENGE_SECRET
  );

  let response = NextResponse.next({ request });
  let supabaseUser: { id: string } | null = null;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(
            cookies: Array<{
              name: string;
              value: string;
              options?: Parameters<typeof response.cookies.set>[2];
            }>
          ) {
            cookies.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            cookies.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );
    const {
      data: { user },
    } = await supabase.auth.getUser();
    supabaseUser = user;
  }

  const isAuthenticated = Boolean(googleOrOtpUser || supabaseUser);

  if (!isAuthenticated && !isOpen) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (isAuthenticated && (path === "/login" || path === "/register")) {
    const next = request.nextUrl.searchParams.get("next");
    return NextResponse.redirect(new URL(next?.startsWith("/") ? next : "/", request.url));
  }
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
