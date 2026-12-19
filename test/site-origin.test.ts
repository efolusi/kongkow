import { afterEach, describe, expect, it } from "vitest"
import robots from "../app/robots"
import sitemap from "../app/sitemap"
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

  it("puts robots and the sitemap on the site origin", () => {
    const r = robots()
    expect(r.host).toBe("https://kongkow.efolusi.com")
    expect(r.sitemap).toBe("https://kongkow.efolusi.com/sitemap.xml")
    expect(sitemap().every((e) => e.url.startsWith("https://kongkow.efolusi.com/"))).toBe(true)
  })

  it("keeps the health route and the framework's error page out of search results", () => {
    // /_global-error is Next's own page for a crash of a root layout; it answers 500 when opened.
    expect(robots().rules).toEqual({ userAgent: "*", allow: "/", disallow: ["/healthz", "/_global-error"] })
  })

  it("lists the landing page in both languages and the legal pages", () => {
    expect(sitemap().map((e) => e.url)).toEqual([
      "https://kongkow.efolusi.com/",
      "https://kongkow.efolusi.com/id",
      "https://kongkow.efolusi.com/terms",
      "https://kongkow.efolusi.com/privacy",
      "https://kongkow.efolusi.com/data-deletion",
    ])
  })

  it("keeps a preview out of search engines", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://preview.example.test"
    expect(isProductionHost()).toBe(false)
    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" })
    expect(sitemap()).toEqual([])
  })
})
