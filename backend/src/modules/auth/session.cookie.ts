import type { CookieOptions, Request, Response } from "express";
import { env, isProduction } from "../../config/env.js";

/**
 * Session and workspace cookies.
 *
 * The session cookie is httpOnly: the browser sends it, JavaScript cannot read
 * it, and an XSS bug therefore cannot exfiltrate a session. That is the whole
 * reason the API does not hand tokens to the frontend to store.
 */

export const SESSION_COOKIE = "sp_session";

/**
 * The active workspace. Deliberately *not* httpOnly — the frontend reads it to
 * render the right workspace before its first API response arrives, which
 * removes a flash of the wrong tenant. Safe because the value is a claim, not
 * a credential: the server validates it against membership on every request
 * and ignores it when it does not hold up.
 */
export const WORKSPACE_COOKIE = "sp_workspace";

export const SESSION_TTL_DAYS = 30;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 86_400_000;

/**
 * `SameSite=Lax` in both environments.
 *
 * In development the frontend is :3000 and the API is :5000. Those are
 * different *origins* but the same *site* — SameSite compares registrable
 * domains and ignores the port — so Lax sends the cookie normally.
 *
 * In production, the frontend (creator.grovyn.in) and the API
 * (api-creator.grovyn.in) are on different subdomains of the same registrable
 * domain. Without an explicit `domain` attribute the browser scopes the cookie
 * to the API subdomain only, and the Next.js middleware running on the frontend
 * subdomain never sees it — login appears to succeed but the redirect to
 * /dashboard immediately bounces back to /login.
 *
 * Setting `domain` to the registrable domain (extracted from FRONTEND_URL)
 * makes the cookie available to all subdomains, which is exactly the production
 * topology: api-creator.grovyn.in sets it, creator.grovyn.in reads it.
 * In development (localhost) the domain attribute is omitted — browsers ignore
 * it on localhost and some reject it outright.
 */
function cookieDomain(): string | undefined {
  if (!isProduction) return undefined;
  try {
    const hostname = new URL(env.FRONTEND_URL).hostname;
    // Strip the leading subdomain to get the registrable domain, e.g.:
    //   creator.grovyn.in  →  .grovyn.in
    //   grovyn.in          →  .grovyn.in   (already apex)
    const parts = hostname.split(".");
    // Keep only the last two labels (apex + TLD). The leading dot tells the
    // browser to include every subdomain.
    const apex = parts.length > 2 ? parts.slice(-2).join(".") : hostname;
    return `.${apex}`;
  } catch {
    return undefined;
  }
}

function baseCookie(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/",
    domain: cookieDomain(),
  };
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, { ...baseCookie(), maxAge: SESSION_TTL_MS });
}

export function clearSessionCookie(res: Response): void {
  // Must match the attributes used to set it, or the browser keeps the original.
  res.clearCookie(SESSION_COOKIE, { ...baseCookie(), maxAge: undefined });
}

export function readSessionCookie(req: Request): string | null {
  const value = req.cookies?.[SESSION_COOKIE];
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function setWorkspaceCookie(res: Response, workspaceId: string): void {
  res.cookie(WORKSPACE_COOKIE, workspaceId, {
    ...baseCookie(),
    httpOnly: false,
    maxAge: SESSION_TTL_MS,
  });
}

export function clearWorkspaceCookie(res: Response): void {
  res.clearCookie(WORKSPACE_COOKIE, { ...baseCookie(), httpOnly: false, maxAge: undefined });
}

export function readWorkspaceCookie(req: Request): string | null {
  const value = req.cookies?.[WORKSPACE_COOKIE];
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function sessionExpiry(from: Date = new Date()): Date {
  return new Date(from.getTime() + SESSION_TTL_MS);
}

/** Allowlist check for post-OAuth redirects, to keep the callback from becoming an open redirect. */
export function isAllowedRedirect(target: string): boolean {
  try {
    const url = new URL(target, env.FRONTEND_URL);
    const frontend = new URL(env.FRONTEND_URL);
    return url.origin === frontend.origin;
  } catch {
    return false;
  }
}
