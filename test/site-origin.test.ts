import { afterEach, describe, expect, it } from "vitest"
import { GET as robots } from "../app/robots.txt/route"
import sitemap, { PUBLIC_PATHS } from "../app/sitemap"
import { PRODUCTION_HOST, isProductionHost, siteOrigin } from "../lib/seo/hosts"

afterEach(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL
  delete process.env.NEXT_PUBLIC_APP_URL
})

describe("the site's own origin", () => {
  it("is kongkow.efolusi.com by default", () => {
    expect(PRODUCTION_HOST).toBe("kongkow.efolusi.com")
    expect(siteOrigin()).toBe("https://kongkow.efolusi.com")
    expect(isProductionHost()).toBe(true)
  })

  it("does not follow the app's host", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.example.test"
    expect(siteOrigin()).toBe("https://kongkow.efolusi.com")
    expect(isProductionHost()).toBe(true)
  })

  it("puts robots and the sitemap on the site origin", async () => {
    const text = await robots().text()
    expect(text.match(/^Sitemap: .*$/gm)).toEqual(["Sitemap: https://kongkow.efolusi.com/sitemap.xml"])
    expect(sitemap().every((e) => e.url.startsWith("https://kongkow.efolusi.com/"))).toBe(true)
  })

  it("lets every crawler in, names the AI crawlers, and gives each group the same rules and signal", async () => {
    const groups = (await robots().text()).split("\n\n").filter((g) => g.startsWith("User-agent:")).map((g) => g.trim().split("\n"))
    const names = groups.map(([first]) => first.replace("User-agent: ", ""))
    expect(names).toHaveLength(17)
    for (const name of ["*", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "GPTBot", "ClaudeBot", "Google-Extended", "CCBot", "ChatGPT-User", "Claude-User"]) {
      expect(names).toContain(name)
    }
    for (const [name, ...rules] of groups) {
      expect(rules, name).toEqual(["Content-Signal: search=yes, ai-input=yes, ai-train=yes", "Allow: /", "Disallow: /healthz", "Disallow: /_global-error", "Disallow: /markdown/"])
    }
  })

  it("lists every page but the states page, each in both languages, with its date and its language versions", () => {
    const entries = sitemap()
    expect(entries.map((e) => e.url)).toEqual(PUBLIC_PATHS.map((path) => `https://kongkow.efolusi.com${path}`))
    expect(PUBLIC_PATHS).toHaveLength(16)
    expect(PUBLIC_PATHS).not.toContain("/states")
    for (const e of entries) {
      expect(String(e.lastModified)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      const langs = e.alternates?.languages as Record<string, string>
      expect(Object.keys(langs)).toEqual(["en", "id", "x-default"])
      expect([langs.en, langs.id]).toContain(e.url)
      expect(langs.en).toMatch(/^https:\/\/kongkow\.efolusi\.com\/en(\/|$)/)
      expect(langs.id).toMatch(/^https:\/\/kongkow\.efolusi\.com\/id(\/|$)/)
      expect(langs["x-default"]).toBe("https://kongkow.efolusi.com/")
    }
  })

  it("keeps a preview out of search engines", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://preview.example.test"
    expect(isProductionHost()).toBe(false)
    expect(await robots().text()).toBe("User-agent: *\nDisallow: /\n")
    expect(sitemap()).toEqual([])
  })
})
