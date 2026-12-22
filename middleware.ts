import { NextResponse, type NextRequest } from "next/server"

/**
 * The site holds only the landing and legal pages. The app (publishing,
 * schedule, settings and the old social pages) will live on its own host, which
 * is not decided yet; until then an old link to an app route lands on the site
 * home.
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

/**
 * Files of the earlier hosted service that this site no longer serves: the
 * mini-app SDK and its test page. They answer 410 Gone, so a link to them
 * says plainly that they are gone for good.
 */
export const RETIRED_PREFIXES = ["/sdk"] as const

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`)

export function isAppPath(pathname: string): boolean {
  return APP_PREFIXES.some((prefix) => under(pathname, prefix))
}

export function isRetiredPath(pathname: string): boolean {
  return RETIRED_PREFIXES.some((prefix) => under(pathname, prefix))
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (isRetiredPath(pathname)) return new NextResponse("Gone", { status: 410, headers: { "content-type": "text/plain; charset=utf-8" } })
  if (!isAppPath(pathname)) return NextResponse.next()
  // The app has no host yet, so its old routes land on the
  // site home. 307: temporary, until the app is live and they move there.
  return NextResponse.redirect(new URL("/", request.url), 307)
}

export const config = {
  // Next reads the matcher statically, so it is a literal; a test keeps it equal to APP_PREFIXES and RETIRED_PREFIXES.
  matcher: [
    "/publishing",
    "/publishing/:path*",
    "/scheduled",
    "/scheduled/:path*",
    "/settings",
    "/settings/:path*",
    "/explore",
    "/explore/:path*",
    "/notifications",
    "/notifications/:path*",
    "/messages",
    "/messages/:path*",
    "/groups",
    "/groups/:path*",
    "/bookmarks",
    "/bookmarks/:path*",
    "/search",
    "/search/:path*",
    "/wallet",
    "/wallet/:path*",
    "/admin",
    "/admin/:path*",
    "/login",
    "/login/:path*",
    "/signup",
    "/signup/:path*",
    "/reset-password",
    "/reset-password/:path*",
    "/auth",
    "/auth/:path*",
    "/sdk",
    "/sdk/:path*",
  ],
}
