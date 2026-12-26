import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";

const PUBLIC_PREFIXES = [
  "/login",
  "/api/auth/",
  "/api/webhooks/apple-workout",
  "/manifest.webmanifest",
  "/manifest.json",
  "/icons/",
  "/apple-touch-icon.png",
  "/favicon.ico",
  "/sw.js",
];

function isPublic(pathname: string): boolean {
  if (pathname.startsWith("/_next/")) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const { hasValidSession } = await import("@/lib/auth");
  const authed = await hasValidSession(request);
  if (authed) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Log ind for at fortsætte" },
      { status: 401, headers: { "cache-control": "private, no-store" } },
    );
  }

  const login = request.nextUrl.clone();
  login.pathname = "/login";
  login.search = "";
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
