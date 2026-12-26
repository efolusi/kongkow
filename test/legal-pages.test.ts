import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import nextConfig from "../next.config.mjs"
import { SECURITY_EMAIL } from "../lib/addresses"
import { pageMetadata } from "../lib/site/metadata"
import { SITE_PAGES, pathOf, renderPage } from "../lib/site/render"
import { LANGS } from "../lib/site/words"
import { LEGAL_UPDATED, LEGAL_VERSION, SECURITY_EMAIL as BASE_SECURITY_EMAIL, webAnalytics as webAnalyticsEn } from "../lib/legal/base/legal-base-en.js"
import { webAnalytics as webAnalyticsId } from "../lib/legal/base/legal-base-id.js"
import * as baseEn from "../lib/legal/base/legal-base-en.js"
import * as baseId from "../lib/legal/base/legal-base-id.js"
import { BASE_IDS, LEGAL_PAGES, LEGAL_PATHS } from "../lib/legal/part"
import { LEGAL_DOCS } from "../lib/legal/pages"

const BASE_COMMIT = "36a5e1210f00e1951cd7ae3181dc38491539212c"
const CODE_COMMIT = "dbab8599a17146f9ec6ff49d80ab1f8d98e04681"
const COPIES = [["legal-base-en.js", BASE_COMMIT], ["legal-base-id.js", BASE_COMMIT], ["legal-compose.js", CODE_COMMIT], ["legal-inline.js", CODE_COMMIT]]

const render = (page: (typeof LEGAL_PAGES)[number], lang: (typeof LANGS)[number]) => renderPage(page, lang)
const PATHS = SITE_PAGES.flatMap((page) => LANGS.map((lang) => pathOf(page, lang)))

describe("the copies of the base text", () => {
  it.each(COPIES)("%s carries the licence header with the commit it was copied at", (file, commit) => {
    const head = readFileSync(`lib/legal/base/${file}`, "utf8").split("\n").slice(0, 7).join("\n")
    expect(head).toContain("SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License")
    expect(head).toContain(`Copied from efolusi/efolusi at ${commit}.`)
    expect(head).toContain(`https://github.com/efolusi/efolusi/blob/${commit}/LICENSE`)
  })

  it("are legal version 2026-12-25", () => {
    expect(LEGAL_VERSION).toBe("2026-12-25")
  })

  it("show the later of the base date and the part date on every page", () => {
    expect(LEGAL_UPDATED).toBe("2026-12-25")
    for (const page of LEGAL_PAGES) {
      expect(LEGAL_DOCS[page].en.metaLine).toContain("Version 2026-12-25 · Last updated 27 December 2026")
      expect(LEGAL_DOCS[page].id.metaLine).toContain("Versi 2026-12-25 · Terakhir diperbarui 27 Desember 2026")
    }
  })

  it("use the section ids that docs/legal-base.md lists at that commit", () => {
    expect(BASE_IDS).toEqual({
      terms: ["scope", "device", "licences", "third-party", "use", "content", "marks", "output", "availability", "warranty", "liability", "ending", "law", "changes", "contact"],
      privacy: ["scope", "device", "bases", "sharing", "transfers", "retention", "rights", "security", "children", "changes", "contact"],
    })
  })

  it("hold no Google text: this site runs Cloudflare Web Analytics, not Google Analytics", () => {
    const texts = [JSON.stringify(baseEn), JSON.stringify(baseId)]
    expect(texts.every((t) => t.includes("Cloudflare"))).toBe(true)
    for (const text of texts) expect(text).not.toContain("Google")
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
    expect(html).toContain(`href="${LEGAL_PATHS[page][other]}"`)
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
