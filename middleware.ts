import { NextResponse, type NextRequest } from "next/server"
import { LANG_HEADER, langOfPath } from "./lib/landing/lang-header"

/**
 * The site holds the landing page (English at "/", Indonesian at "/id") and the
 * legal pages. The app (publishing, schedule, settings and the old social
 * pages) will live on its own host, which is not decided yet; until then an old
 * link to an app route lands on the site home. The Meta data-deletion status
 * page (/data-deletion/status) stays on the site until the app and its Meta
 * callback exist.
 *
 * The middleware also tells the root layout which language the page is in (see
 * lib/landing/lang-header.ts), so `<html lang>` is right on "/id".
 */
export const APP_PREFIXES = [
  "/publishing",
  "/scheduled",
  "/settings",
  "/explore",
  "/notifications",
  "/messages",
  "/groups",
  "/bookmarks",
  "/search",
  "/wallet",
  "/admin",
  "/login",
  "/signup",
  "/reset-password",
  "/auth",
] as const

export function isAppPath(pathname: string): boolean {
  return APP_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (isAppPath(pathname)) {
    // The app has no host yet, so its old routes land on the
    // site home. 307: temporary, until the app is live and they move there.
    return NextResponse.redirect(new URL("/", request.url), 307)
  }
  // Always set, never trusted from the visitor: a sent value is overwritten.
  const headers = new Headers(request.headers)
  headers.set(LANG_HEADER, langOfPath(pathname))
  return NextResponse.next({ request: { headers } })
}

export const config = {
  // Next reads the matcher statically, so it is a literal. Every page request
  // runs here; files with an extension and /_next are skipped. A test keeps it so.
  matcher: ["/((?!_next/|.*\\.[A-Za-z0-9]+$).*)"],
}
