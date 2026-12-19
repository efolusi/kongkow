import { NextRequest } from "next/server"
import { afterEach, describe, expect, it } from "vitest"
import { langOfHeader, langOfPath, LANG_HEADER } from "../lib/landing/lang-header"
import { config, middleware } from "../middleware"

afterEach(() => {
  delete process.env.NEXT_PUBLIC_APP_URL
})

const run = (path: string, headers?: Record<string, string>) =>
  middleware(new NextRequest(`https://kongkow.efolusi.com${path}`, { headers }))

// Next puts a header the middleware sets for the page under this name.
const forPage = (res: Response) => res.headers.get(`x-middleware-request-${LANG_HEADER}`)

describe("app routes while the app has no host", () => {
  it.each(["/publishing", "/scheduled/next", "/settings", "/login", "/signup"])(
    "sends %s to the site home",
    (path) => {
      const res = run(`${path}?a=1`)
      expect(res.status).toBe(307)
      expect(res.headers.get("location")).toBe("https://kongkow.efolusi.com/")
    },
  )

  it("never leaves the site, even for a //host path", () => {
    expect(new URL(run("/login//evil.example/x").headers.get("location") ?? "").host).toBe("kongkow.efolusi.com")
  })

  it("leaves site pages and look-alikes alone", () => {
    for (const path of ["/", "/id", "/privacy", "/terms", "/data-deletion", "/data-deletion/status", "/security-challenge", "/settingsx"]) {
      expect(run(path).headers.get("location"), path).toBeNull()
    }
  })
})

describe("the language of a page", () => {
  it("is Indonesian on /id and English everywhere else", () => {
    expect(forPage(run("/id"))).toBe("id")
    for (const path of ["/", "/terms", "/privacy", "/id/x", "/identity"]) {
      expect(forPage(run(path)), path).toBe("en")
    }
  })

  it("never takes a language from the visitor", () => {
    expect(forPage(run("/", { [LANG_HEADER]: "id" }))).toBe("en")
    expect(forPage(run("/id", { [LANG_HEADER]: "en" }))).toBe("id")
  })

  it("reads the header as English unless it says id", () => {
    expect(langOfHeader("id")).toBe("id")
    for (const value of [null, "", "en", "ID", "fr"]) expect(langOfHeader(value), String(value)).toBe("en")
    expect(langOfPath("/id")).toBe("id")
    expect(langOfPath("/")).toBe("en")
  })
})

describe("what the middleware runs for", () => {
  // Next reads the matcher as a path pattern; here it is read as the regular expression it is.
  const matches = (path: string) => config.matcher.some((pattern) => new RegExp(`^${pattern}$`).test(path))

  it("runs for every page, the app routes and /id included", () => {
    for (const path of ["/", "/id", "/terms", "/data-deletion/status", "/login", "/settings/profile", "/opengraph-image"]) {
      expect(matches(path), path).toBe(true)
    }
  })

  it("skips Next internals and files with an extension", () => {
    for (const path of ["/_next/static/chunks/app.js", "/_next/image", "/icon.svg", "/robots.txt", "/sitemap.xml", "/logo.png"]) {
      expect(matches(path), path).toBe(false)
    }
  })
})
