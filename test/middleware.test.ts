import { NextRequest } from "next/server"
import { afterEach, describe, expect, it } from "vitest"
import { SITE_PAGES } from "../lib/site/render"
import { APP_PREFIXES, LANGUAGE_PAGES, RETIRED_PREFIXES, config, languageOfPath, middleware, oldAddressTarget } from "../middleware"

afterEach(() => {
  delete process.env.NEXT_PUBLIC_APP_URL
})

const run = (path: string, headers: Record<string, string> = {}) =>
  middleware(new NextRequest(`https://kongkow.efolusi.com${path}`, { headers }))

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
    for (const path of ["/en", "/id", "/en/privacy", "/en/terms", "/en/data-deletion", "/id/privacy", "/id/terms", "/id/data-deletion", "/settingsx"]) {
      expect(run(path).headers.get("location"), path).toBeNull()
    }
  })

  it("matches exactly the app and retired prefixes, then the language paths", () => {
    expect(config.matcher).toEqual([
      ...[...APP_PREFIXES, ...RETIRED_PREFIXES].flatMap((p) => [p, `${p}/:path*`]),
      "/", "/en", "/en/:path*", "/id", "/id/:path*",
      ...LANGUAGE_PAGES.map((p) => `/${p}`),
    ])
  })
})

describe("files of the earlier hosted service", () => {
  it.each(["/sdk", "/sdk/kongkow-miniapp.js", "/sdk/test-app.html"])("answers 410 Gone for %s", (path) => {
    const res = run(path)
    expect(res.status).toBe(410)
    expect(res.headers.get("location")).toBeNull()
  })

  it("leaves look-alikes alone", () => {
    expect(run("/sdkx").status).not.toBe(410)
  })
})

describe("the language rule, address scheme B", () => {
  const HOST = "https://kongkow.efolusi.com"
  const cookieOf = (res: Response) => res.headers.get("set-cookie")

  it("lists every site page but the home", () => {
    expect([...LANGUAGE_PAGES].sort()).toEqual(SITE_PAGES.filter((p) => p !== "index").sort())
  })

  describe("the root / is the picker: cookie, browser, country, English", () => {
    const picks = (res: Response, lang: "en" | "id", query = "") => {
      expect(res.status).toBe(307)
      expect(res.headers.get("location")).toBe(`${HOST}/${lang}${query}`)
      expect(res.headers.get("cache-control")).toBe("private, no-store")
      expect(res.headers.get("vary")).toBe("Cookie, Accept-Language")
      expect(cookieOf(res)).toBeNull()
    }

    it("1. the stored choice wins over browser and country", () => {
      picks(run("/", { cookie: "lang=id", "accept-language": "en-US", "cf-ipcountry": "US" }), "id")
      picks(run("/", { cookie: "lang=en", "accept-language": "id-ID", "cf-ipcountry": "ID" }), "en")
    })

    it("2. the browser language wins over the country", () => {
      picks(run("/", { "accept-language": "en-US,en;q=0.9", "cf-ipcountry": "ID" }), "en")
      picks(run("/", { "accept-language": "id-ID,id;q=0.9", "cf-ipcountry": "US" }), "id")
    })

    it("3. the country decides when the browser names no offered language", () => {
      picks(run("/", { "accept-language": "ja-JP", "cf-ipcountry": "ID" }), "id")
      picks(run("/", { "cf-ipcountry": "ID" }), "id")
    })

    it("4. English when nothing names a language", () => {
      picks(run("/", { "cf-ipcountry": "US" }), "en")
      picks(run("/"), "en")
    })

    it("keeps the query", () => {
      picks(run("/?ref=x", { cookie: "lang=id" }), "id", "?ref=x")
    })
  })

  describe("/en/... and /id/... are fixed pages", () => {
    const pages = ["/en", "/en/pricing", "/en/docs", "/en/terms", "/id", "/id/pricing", "/id/docs", "/id/terms"]

    it.each(pages)("%s never redirects, whatever the reader prefers", (path) => {
      for (const headers of <Record<string, string>[]>[{ cookie: "lang=en" }, { cookie: "lang=id" }, { "accept-language": "id-ID", "cf-ipcountry": "ID" }, { "accept-language": "en-US" }]) {
        const res = run(path, headers)
        expect(res.status, JSON.stringify(headers)).toBe(200)
        expect(res.headers.get("location")).toBeNull()
      }
    })

    it.each(pages)("%s stores its language privately, only when it changes", (path) => {
      const lang = path.slice(1, 3)
      const other = lang === "en" ? "id" : "en"
      const first = run(path, { cookie: `lang=${other}` })
      expect(cookieOf(first)).toBe(`lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`)
      expect(first.headers.get("cache-control")).toBe("private, no-store")
      const again = run(path, { cookie: `lang=${lang}` })
      expect(cookieOf(again)).toBeNull()
      expect(again.headers.get("cache-control")).toBeNull()
    })

    it("knows the language of a path, and nothing else", () => {
      expect(languageOfPath("/en")).toBe("en")
      expect(languageOfPath("/en/terms")).toBe("en")
      expect(languageOfPath("/id")).toBe("id")
      expect(languageOfPath("/id/terms")).toBe("id")
      for (const path of ["/", "/terms", "/en/", "/id/", "/en/settings", "/id/settings", "/en/pricing/x", "/idx", "/english"]) {
        expect(languageOfPath(path), path).toBeNull()
      }
    })
  })

  describe("old addresses without a prefix", () => {
    it.each(LANGUAGE_PAGES.map((p) => [`/${p}`, `/en/${p}`]))("%s answers a fixed 308 to %s", (path, to) => {
      for (const headers of <Record<string, string>[]>[{}, { cookie: "lang=id", "accept-language": "id-ID", "cf-ipcountry": "ID" }]) {
        const res = run(path, headers)
        expect(res.status).toBe(308)
        expect(res.headers.get("location")).toBe(`${HOST}${to}`)
        expect(res.headers.get("cache-control")).toBeNull()
        expect(res.headers.get("vary")).toBeNull()
        expect(cookieOf(res)).toBeNull()
      }
    })

    it("keeps the query", () => {
      expect(run("/docs?x=1&y=2").headers.get("location")).toBe(`${HOST}/en/docs?x=1&y=2`)
    })

    it.each([
      "//evil.example/pricing",
      "/\\evil.example/pricing",
      "/%2F%2Fevil.example/pricing",
      "/%5Cevil.example/pricing",
      "/%2Fpricing",
      "/en//evil.example",
      "/en/%2F%2Fevil.example",
      "/id/\\evil.example",
    ])("never leaves the site for %s", (path) => {
      const location = run(path).headers.get("location")
      if (location) expect(new URL(location).host).toBe("kongkow.efolusi.com")
    })

    it("builds the target from the page list, never from the path", () => {
      expect(oldAddressTarget("/pricing")).toBe("/en/pricing")
      expect(oldAddressTarget("/pricing/")).toBe("/en/pricing")
      for (const path of ["/", "/en", "/id", "/pricingx", "/pricing/x", "//pricing", "/%2Fpricing", "/\\pricing"]) {
        expect(oldAddressTarget(path), path).toBeNull()
      }
    })
  })
})
