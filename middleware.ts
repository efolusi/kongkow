import { chooseLanguage, guessRedirectHeaders } from "@efolusi/meridian/lang"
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

/**
 * The site pages under each language: English under /en, Indonesian under /id. A test keeps this list equal to
 * SITE_PAGES of lib/site/render.js (not imported here, so the renderer stays out of the middleware bundle).
 */
export const LANGUAGE_PAGES = ["pricing", "compare", "docs", "download", "terms", "privacy", "data-deletion", "states"] as const

/** The picker's answer depends on the reader, so no shared cache keeps it. */
const PRIVATE = "private, no-store"

/** The English address of an old page address without a prefix (/pricing), or null. Built from the list, never from the path. */
export function oldAddressTarget(pathname: string): string | null {
  const page = /^\/([^/]+)\/?$/.exec(pathname)?.[1]
  return page && (LANGUAGE_PAGES as readonly string[]).includes(page) ? `/en/${page}` : null
}

/**
 * The language rule of every Efolusi site (Meridian's chooseLanguage) in address scheme B:
 * - /: the picker. 307 to /en or /id by the stored choice, then browser, then country, then English. Private.
 * - /en/... and /id/...: fixed pages that never pass through here. Their answer never sets a cookie, so it is the
 *   same for every reader and takes the page cache rule; the page's own script stores its language
 *   (components/shared/root-document.tsx).
 * - an old address without a prefix (/pricing): a permanent 308 to /en/..., the same for every reader, so it may be cached.
 */
export function languageAnswer(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl
  if (pathname === "/") {
    const choice = chooseLanguage(request)
    const res = NextResponse.redirect(new URL(`/${choice.lang}${search}`, request.url), 307)
    for (const [k, v] of Object.entries(guessRedirectHeaders())) res.headers.set(k, v)
    res.headers.set("Cache-Control", PRIVATE)
    return res
  }
  const old = oldAddressTarget(pathname)
  if (old) return NextResponse.redirect(new URL(`${old}${search}`, request.url), 308)
  return null
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (isRetiredPath(pathname)) return new NextResponse("Gone", { status: 410, headers: { "content-type": "text/plain; charset=utf-8" } })
  const language = languageAnswer(request)
  if (language) return language
  if (!isAppPath(pathname)) return NextResponse.next()
  // The app has no host yet, so its old routes land on the
  // site home. 307: temporary, until the app is live and they move there.
  return NextResponse.redirect(new URL("/", request.url), 307)
}

export const config = {
  // Next reads the matcher statically, so it is a literal; a test keeps it equal to APP_PREFIXES, RETIRED_PREFIXES,
  // the root picker and the old addresses without a prefix. The /en and /id pages do not pass through it.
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
    "/",
    "/pricing",
    "/compare",
    "/docs",
    "/download",
    "/terms",
    "/privacy",
    "/data-deletion",
    "/states",
  ],
}
