import { NextRequest } from "next/server"
import { afterEach, describe, expect, it } from "vitest"
import { SITE_PAGES } from "../lib/site/render"
import { APP_PREFIXES, LANGUAGE_PAGES, RETIRED_PREFIXES, config, languageOfPath, middleware } from "../middleware"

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
    for (const path of ["/", "/id", "/privacy", "/terms", "/data-deletion", "/id/privacy", "/id/terms", "/id/data-deletion", "/settingsx"]) {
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

describe("the language rule", () => {
  const ID_COOKIE = { cookie: "lang=id" }
  const cookieOf = (res: Response) => res.headers.get("set-cookie")

  it("lists every site page but the home", () => {
    expect([...LANGUAGE_PAGES].sort()).toEqual(SITE_PAGES.filter((p) => p !== "index").sort())
  })

  describe("/en and /en/... (the English address with a prefix)", () => {
    it.each([
      ["/en", "/"],
      ["/en/", "/"],
      ["/en/pricing", "/pricing"],
      ["/en/docs?x=1", "/docs?x=1"],
    ])("answers %s with a 308 to %s and stores English", (path, to) => {
      const res = run(path, ID_COOKIE)
      expect(res.status).toBe(308)
      expect(res.headers.get("location")).toBe(`https://kongkow.efolusi.com${to}`)
      expect(cookieOf(res)).toBe("lang=en; Path=/; Max-Age=31536000; SameSite=Lax; Secure")
      expect(res.headers.get("cache-control")).toBe("private, no-store")
    })

    it.each(["/en//evil.example/x", "/en/\\evil.example/x", "/en/%2F%2Fevil.example/x", "/en/%5Cevil.example/x"])(
      "never leaves the site, even for %s",
      (path) => {
        const res = run(path)
        expect(res.status).toBe(308)
        expect(new URL(res.headers.get("location") ?? "").host).toBe("kongkow.efolusi.com")
      },
    )

    it("leaves a look-alike alone", () => {
      expect(run("/english").status).not.toBe(308)
    })
  })

  describe("the home, in the order cookie, browser, country, English", () => {
    const guessed = (res: Response) => {
      expect(res.status).toBe(307)
      expect(res.headers.get("location")).toBe("https://kongkow.efolusi.com/id")
      expect(res.headers.get("cache-control")).toBe("private, no-store")
      expect(res.headers.get("vary")).toBe("Cookie, Accept-Language")
    }
    const stays = (res: Response) => {
      expect(res.status).toBe(200)
      expect(res.headers.get("location")).toBeNull()
      expect(res.headers.get("cache-control")).toBe("private, no-store")
      expect(res.headers.get("vary")).toBe("Cookie, Accept-Language")
    }

    it("1. the stored choice wins over browser and country", () => {
      guessed(run("/", { cookie: "lang=id", "accept-language": "en-US", "cf-ipcountry": "US" }))
      const res = run("/", { cookie: "lang=en", "accept-language": "id-ID", "cf-ipcountry": "ID" })
      stays(res)
      expect(cookieOf(res)).toBeNull()
    })

    it("2. the browser language wins over the country: an English browser from Indonesia lands on English", () => {
      const res = run("/", { "accept-language": "en-US,en;q=0.9", "cf-ipcountry": "ID" })
      stays(res)
      expect(cookieOf(res)).toContain("lang=en;")
      guessed(run("/", { "accept-language": "id-ID,id;q=0.9", "cf-ipcountry": "US" }))
    })

    it("3. the country decides when the browser names no offered language", () => {
      guessed(run("/", { "accept-language": "ja-JP", "cf-ipcountry": "ID" }))
      guessed(run("/", { "cf-ipcountry": "ID" }))
    })

    it("4. English when nothing names a language", () => {
      stays(run("/", { "cf-ipcountry": "US" }))
      stays(run("/"))
    })

    it("keeps the query on a guessed redirect", () => {
      expect(run("/?ref=x", ID_COOKIE).headers.get("location")).toBe("https://kongkow.efolusi.com/id?ref=x")
    })
  })

  describe("reading a page stores its language", () => {
    it.each(["/id", "/id/pricing", "/pricing", "/docs"])("on %s, privately, only when it changes", (path) => {
      const lang = path.startsWith("/id") ? "id" : "en"
      const first = run(path, { "accept-language": "id-ID" })
      expect(first.status).toBe(200)
      expect(cookieOf(first)).toBe(`lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`)
      expect(first.headers.get("cache-control")).toBe("private, no-store")
      const again = run(path, { cookie: `lang=${lang}` })
      expect(again.status).toBe(200)
      expect(cookieOf(again)).toBeNull()
      expect(again.headers.get("cache-control")).toBeNull()
    })

    it("never redirects a page other than the home", () => {
      expect(run("/pricing", ID_COOKIE).headers.get("location")).toBeNull()
      expect(run("/id", { cookie: "lang=en" }).headers.get("location")).toBeNull()
    })

    it("knows the language of a path, and nothing else", () => {
      expect(languageOfPath("/")).toBe("en")
      expect(languageOfPath("/id")).toBe("id")
      expect(languageOfPath("/id/terms")).toBe("id")
      expect(languageOfPath("/terms")).toBe("en")
      for (const path of ["/id/", "/settings", "/id/settings", "/pricing/x", "/idx"]) expect(languageOfPath(path), path).toBeNull()
    })
  })
})
