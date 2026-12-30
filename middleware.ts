import { chooseLanguage, guessRedirectHeaders, languageCookie } from "@efolusi/meridian/lang"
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
 * The site pages under each language: English at the root, Indonesian under /id. A test keeps this list equal to
 * SITE_PAGES of lib/site/render.js (not imported here, so the renderer stays out of the middleware bundle).
 */
export const LANGUAGE_PAGES = ["pricing", "compare", "docs", "download", "terms", "privacy", "data-deletion", "states"] as const

/** A response that sets a cookie or depends on the reader is never kept by a shared cache. */
const PRIVATE = "private, no-store"

/** The language a page path is written in, or null when it is not a site page. */
export function languageOfPath(pathname: string): "en" | "id" | null {
  if (pathname === "/") return "en"
  if (pathname === "/id") return "id"
  const m = /^(\/id)?\/([^/]+)$/.exec(pathname)
  if (!m || !(LANGUAGE_PAGES as readonly string[]).includes(m[2])) return null
  return m[1] ? "id" : "en"
}

/**
 * The language rule of every Efolusi site (Meridian's chooseLanguage), on this site's addresses:
 * - /en and /en/...: 308 to the same path without /en, and the stored choice becomes English;
 * - /: a reader whose choice (stored, then browser, then country, then English) is Indonesian goes 307 to /id;
 * - reading a page in a language stores that language, only when it changes.
 * Every answer that depends on the reader or sets the cookie is private, no-store.
 */
export function languageAnswer(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    // one leading slash, so /en//host stays on this site
    const res = NextResponse.redirect(new URL(`/${pathname.slice(3).replace(/^\/+/, "")}${search}`, request.url), 308)
    res.headers.append("Set-Cookie", languageCookie("en"))
    res.headers.set("Cache-Control", PRIVATE)
    return res
  }
  const lang = languageOfPath(pathname)
  if (!lang) return null
  const choice = chooseLanguage(request)
  if (pathname === "/" && choice.lang === "id") {
    const res = NextResponse.redirect(new URL(`/id${search}`, request.url), 307)
    for (const [k, v] of Object.entries(guessRedirectHeaders())) res.headers.set(k, v)
    return res
  }
  const res = NextResponse.next()
  if (pathname === "/") res.headers.set("Vary", guessRedirectHeaders().Vary)
  if (choice.source !== "cookie" || choice.lang !== lang) {
    res.headers.append("Set-Cookie", languageCookie(lang))
    res.headers.set("Cache-Control", PRIVATE)
  } else if (pathname === "/") {
    res.headers.set("Cache-Control", PRIVATE)
  }
  return res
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
  // Next reads the matcher statically, so it is a literal; a test keeps it equal to APP_PREFIXES, RETIRED_PREFIXES
  // and the language paths.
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
    "/en",
    "/en/:path*",
    "/id",
    "/id/:path*",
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
