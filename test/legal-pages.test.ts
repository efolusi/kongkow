import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import nextConfig from "../next.config.mjs"
import { SECURITY_EMAIL } from "../lib/addresses"
import { pageMetadata } from "../lib/site/metadata"
import { SITE_PAGES, pathOf, renderPage, switchOf } from "../lib/site/render"
import { LANGS } from "../lib/site/words"
import { LEGAL_UPDATED, LEGAL_VERSION, SECURITY_EMAIL as BASE_SECURITY_EMAIL, webAnalytics as webAnalyticsEn } from "../lib/legal/base/legal-base-en.js"
import { webAnalytics as webAnalyticsId } from "../lib/legal/base/legal-base-id.js"
import { BASE_IDS, LEGAL_PAGES, LEGAL_PATHS } from "../lib/legal/part"
import { LEGAL_DOCS } from "../lib/legal/pages"

const COMMIT = "dbab8599a17146f9ec6ff49d80ab1f8d98e04681"
// legal-base-en.js and legal-base-id.js are unchanged copies of efolusi/efolusi at 36a5e12, header as upstream
const COPIES = ["legal-compose.js", "legal-inline.js"]

const render = (page: (typeof LEGAL_PAGES)[number], lang: (typeof LANGS)[number]) => renderPage(page, lang)
const PATHS = SITE_PAGES.flatMap((page) => LANGS.map((lang) => pathOf(page, lang)))

describe("the copies of the base text", () => {
  it.each(COPIES)("%s carries the licence header with the commit it was copied at", (file) => {
    const head = readFileSync(`lib/legal/base/${file}`, "utf8").split("\n").slice(0, 7).join("\n")
    expect(head).toContain("SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License")
    expect(head).toContain(`Copied from efolusi/efolusi at ${COMMIT}.`)
    expect(head).toContain(`https://github.com/efolusi/efolusi/blob/${COMMIT}/LICENSE`)
  })

  it("are legal version 2026-12-25", () => {
    expect(LEGAL_VERSION).toBe("2026-12-25")
  })

  it("show the later of the base date and the part date on every page", () => {
    expect(LEGAL_UPDATED).toBe("2026-12-25")
    // the privacy part changed on 2026-12-27 (two words in Indonesian); data deletion is built from it; terms on 2026-12-26
    for (const page of LEGAL_PAGES) {
      const day = page === "terms" ? "26" : "27"
      expect(LEGAL_DOCS[page].en.metaLine).toContain(`Version 2026-12-25 · Last updated ${day} December 2026`)
      expect(LEGAL_DOCS[page].id.metaLine).toContain(`Versi 2026-12-25 · Terakhir diperbarui ${day} Desember 2026`)
    }
  })

  it("use the section ids that docs/legal-base.md lists at that commit", () => {
    expect(BASE_IDS).toEqual({
      terms: ["scope", "device", "licences", "third-party", "use", "content", "marks", "output", "availability", "warranty", "liability", "ending", "law", "changes", "contact"],
      privacy: ["scope", "device", "bases", "sharing", "transfers", "retention", "rights", "security", "children", "changes", "contact"],
    })
  })

  it("name the security mailbox the site shows", () => {
    expect(BASE_SECURITY_EMAIL).toBe(`[${SECURITY_EMAIL}](mailto:${SECURITY_EMAIL})`)
  })
})

describe.each(LEGAL_PAGES)("the %s page", (page) => {
  it("has the same sections in English and Indonesian", () => {
    expect(LEGAL_DOCS[page].id.sections.map((s) => s.id)).toEqual(LEGAL_DOCS[page].en.sections.map((s) => s.id))
  })

  it.each(LANGS)("links only to anchors on the page and to pages that exist (%s)", (lang) => {
    const html = render(page, lang)
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
    const paths = new Set([...PATHS, ...LEGAL_PAGES.flatMap((p) => Object.values(LEGAL_PATHS[p]))])
    const bad = [...html.matchAll(/<a\s[^>]*href="([^"]*)"/g)]
      .map((m) => m[1].replace(/&amp;/g, "&"))
      // the middleware answers /en/... with a 308 to the same path without /en
      .map((href) => (href.startsWith("/en/") ? href.slice(3) : href))
      .filter((href) => {
        if (href.startsWith("#")) return !ids.has(href.slice(1))
        if (href.startsWith("/")) {
          const [path, hash] = href.split("#")
          return !paths.has(path) || (hash !== undefined && !LEGAL_PAGES.some((p) => LEGAL_DOCS[p][lang].sections.some((s) => s.id === hash)))
        }
        return !/^(https:\/\/|mailto:)/.test(href)
      })
    expect(bad).toEqual([])
  })

  it.each(LANGS)("shows the title, the version line and the other language (%s)", (lang) => {
    const html = render(page, lang)
    const doc = LEGAL_DOCS[page][lang]
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toContain(`>${doc.title}</h1>`)
    expect(html).toContain(LEGAL_VERSION)
    const other = lang === "en" ? "id" : "en"
    // the language button: to /id/... for Indonesian, to /en/... (a 308 to the English page) for English
    expect(html).toContain(`href="${switchOf(page, other)}"`)
    expect(switchOf(page, other)).toBe(other === "id" ? LEGAL_PATHS[page].id : `/en${LEGAL_PATHS[page].en}`)
    expect(html).toContain('<main id="main">')
  })

  it.each(LANGS)("names no Google Analytics, only Cloudflare Web Analytics (%s)", (lang) => {
    const html = render(page, lang)
    if (page === "privacy") expect(html).toContain("Cloudflare")
    expect(html).not.toContain("Google Analytics")
  })

  it.each(LANGS)("describes the command line as it is, not the retired hosted service (%s)", (lang) => {
    // the document only: the header and the footer name the other pages of the site
    const doc = /<article class="doc">[\s\S]*<\/article>/.exec(render(page, lang))?.[0] ?? ""
    expect(doc).not.toMatch(/retired|dihentikan|Settings|sign in to|coming soon|segera hadir|publishing hub|Facebook|Instagram|Threads/i)
    expect(doc).toContain("~/.kongkow")
  })

  it.each(LANGS)("has metadata in its language, with both language versions (%s)", (lang) => {
    const meta = pageMetadata(page, lang)
    expect(meta.title).toEqual({ absolute: LEGAL_DOCS[page][lang].meta.title })
    expect(meta.alternates?.canonical).toBe(LEGAL_PATHS[page][lang])
    expect(pathOf(page, lang)).toBe(LEGAL_PATHS[page][lang])
    expect(meta.alternates?.languages).toEqual({ en: LEGAL_PATHS[page].en, id: LEGAL_PATHS[page].id, "x-default": LEGAL_PATHS[page].en })
  })
})

describe("the security contact", () => {
  it.each(LANGS)("is on the terms and the privacy notice (%s)", (lang) => {
    for (const page of ["terms", "privacy"] as const) {
      expect(render(page, lang)).toContain(`href="mailto:${SECURITY_EMAIL}"`)
    }
  })

  it("keeps the anchor the old security challenge address redirects to", () => {
    expect(LEGAL_DOCS.terms.en.sections.map((s) => s.id)).toContain("reports")
  })
})

describe("pages of the retired hosted service", () => {
  it("redirect to what replaced them", async () => {
    const redirects = await nextConfig.redirects?.()
    expect(redirects).toEqual([
      { source: "/data-deletion/status", destination: "/data-deletion", permanent: true },
      { source: "/security-challenge", destination: "/terms#reports", permanent: true },
      { source: "/security-challenge/:path*", destination: "/terms#reports", permanent: true },
    ])
  })
})

describe("the content security policy", () => {
  it("lets Cloudflare Web Analytics load and report, and the notice names it", async () => {
    const rules = (await nextConfig.headers?.()) ?? []
    const csp = rules.flatMap((r) => r.headers).find((h) => h.key === "Content-Security-Policy")?.value ?? ""
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com;")
    expect(csp).toMatch(/connect-src [^;]*https:\/\/cloudflareinsights\.com/)
    const site = (lang: "en" | "id") => LEGAL_DOCS.privacy[lang].sections.find((s) => s.id === "site")?.blocks.join(" ") ?? ""
    expect(site("en")).toContain(webAnalyticsEn)
    expect(site("id")).toContain(webAnalyticsId)
    expect(site("en")).not.toContain("no analytics")
  })
})

// The shared legal base may only be copied unchanged from efolusi/efolusi (app/dictionaries/legal-base-{en,id}.js).
// These are the sha256 of the copies at upstream commit 36a5e12, version 2026-12-25. A new legal version updates the
// copy and these two values together; any other edit of the files makes this test red.
describe("the shared legal base", () => {
  const UPSTREAM_36A5E12 = {
    en: "b9a2fc988d360612fd38016d72a311527740893c969548fbc3b1e319e40f4155",
    id: "4c1974dad13f95bf1024a9c1535152831ae5cdbc67ad8c086680952cf2d824d6",
  }
  it.each(["en", "id"] as const)("is the unchanged upstream copy (%s)", async (lang) => {
    const { createHash } = await import("node:crypto")
    const bytes = readFileSync(`lib/legal/base/legal-base-${lang}.js`)
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(UPSTREAM_36A5E12[lang])
  })
})
