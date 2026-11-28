import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "sp_session";

// In Docker, Next.js server reaches the backend via docker network service name `backend-api`
const INTERNAL_API_URL =
  process.env.INTERNAL_API_URL ||
  (process.env.NODE_ENV === "production" ? "http://backend-api:5000" : "http://localhost:5000");

interface SessionData {
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    role: "ADMIN" | "CREATOR" | "BRAND";
  } | null;
  redirectUrl?: string;
}

async function fetchSession(sessionToken: string): Promise<SessionData | null> {
  const candidateUrls = [
    INTERNAL_API_URL,
    "http://backend-api:5000",
    "http://127.0.0.1:5000",
    "http://localhost:5000",
  ];

  for (const base of candidateUrls) {
    try {
      const res = await fetch(`${base}/api/v1/auth/session`, {
        headers: { Cookie: `${SESSION_COOKIE}=${sessionToken}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        return json?.data ?? null;
      }
    } catch {
      // Continue to next candidate
    }
  }
  return null;
}

/** Reachable without a session */
const PUBLIC_PREFIXES = [
  "/login",
  "/signup",
  "/creators",
  "/onboarding",
  "/account/claim",
  "/waiting-room",
  "/about",
  "/for-brands",
  "/privacy",
  "/terms",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
  const hasSession = !!sessionToken;

  const isExactRoot = pathname === "/";
  const isPublic = isExactRoot || PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  // 1. Unauthenticated trying to access a protected route
  if (!hasSession && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    if (pathname !== "/") url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Protected route with session: verify session against backend
  if (hasSession && !isPublic && !isAdminRoute) {
    const session = await fetchSession(sessionToken);
    if (!session?.authenticated || !session.user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      if (pathname !== "/") url.searchParams.set("redirect", pathname);
      const res = NextResponse.redirect(url);
      res.cookies.delete(SESSION_COOKIE);
      return res;
    }

    // Role check: If a CREATOR accesses brand dashboard/workflows (except /dashboard/setup), redirect to their portal
    if (
      session.user.role === "CREATOR" &&
      pathname !== "/dashboard/setup" &&
      (pathname === "/dashboard" ||
        pathname.startsWith("/dashboard/") ||
        pathname.startsWith("/workflows") ||
        pathname === "/brand" ||
        pathname.startsWith("/brand/"))
    ) {
      const dest = session.redirectUrl || "/account/application";
      if (dest !== pathname) {
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }

    // Role check: If a BRAND accesses SocialPilot/creator routes, redirect to /brand
    if (
      session.user.role === "BRAND" &&
      (pathname === "/dashboard" ||
        pathname.startsWith("/dashboard/") ||
        pathname.startsWith("/workflows") ||
        pathname.startsWith("/instagram") ||
        pathname.startsWith("/activity") ||
        pathname.startsWith("/onboarding") ||
        pathname.startsWith("/opportunities") ||
        pathname.startsWith("/account/"))
    ) {
      return NextResponse.redirect(new URL("/brand", request.url));
    }
  }

  // 2. Already Authenticated visiting /login or /signup -> redirect to role portal
  if (hasSession && (pathname === "/login" || pathname === "/signup")) {
    const session = await fetchSession(sessionToken);
    if (session?.authenticated && session.user) {
      const dest =
        session.user.role === "ADMIN"
          ? "/admin"
          : session.user.role === "BRAND"
          ? "/brand"
          : session.redirectUrl || "/account/application";
      return NextResponse.redirect(new URL(dest, request.url));
    }
    return NextResponse.next();
  }

  // 3. Admin Route Protection (/admin, /admin/*)
  if (isAdminRoute) {
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", "/admin");
      return NextResponse.redirect(url);
    }

    const session = await fetchSession(sessionToken);
    if (!session?.authenticated || !session.user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", "/admin");
      return NextResponse.redirect(url);
    }

    // If signed-in user is NOT an admin, redirect them away to their role dashboard
    if (session.user.role !== "ADMIN") {
      const fallback =
        session.user.role === "BRAND"
          ? "/brand"
          : session.redirectUrl || "/account/application";
      return NextResponse.redirect(new URL(fallback, request.url));
    }
  }

  // 4. Creator Route Protection
  // If an Admin visits /account/application, route them to /admin
  if (pathname.startsWith("/account/application") && hasSession) {
    const session = await fetchSession(sessionToken);
    if (session?.authenticated && session.user?.role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Everything except Next's internals, favicon, and static media files
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
