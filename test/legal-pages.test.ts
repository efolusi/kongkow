import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import nextConfig from "../next.config.mjs"
import { SECURITY_EMAIL } from "../lib/addresses"
import { COPY, LANGS, PATHS } from "../lib/landing/copy"
import { LEGAL_VERSION, SECURITY_EMAIL as BASE_SECURITY_EMAIL } from "../lib/legal/base/legal-base-en.js"
import { BASE_IDS, LEGAL_PAGES, LEGAL_PATHS } from "../lib/legal/part"
import { LEGAL_DOCS, legalMetadata } from "../lib/legal/pages"
import { LegalDocument } from "../components/features/legal/legal-document"

const COMMIT = "1f9b9f802ce95589740dd1c6f91ae54112341180"
const COPIES = ["legal-base-en.js", "legal-base-id.js", "legal-compose.js", "legal-inline.js"]

const render = (page: (typeof LEGAL_PAGES)[number], lang: (typeof LANGS)[number]) =>
  renderToStaticMarkup(createElement(LegalDocument, { page, lang }))

describe("the copies of the base text", () => {
  it.each(COPIES)("%s carries the licence header with the commit it was copied at", (file) => {
    const head = readFileSync(`lib/legal/base/${file}`, "utf8").split("\n").slice(0, 7).join("\n")
    expect(head).toContain("SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License")
    expect(head).toContain(`Copied from efolusi/efolusi at ${COMMIT}.`)
    expect(head).toContain(`https://github.com/efolusi/efolusi/blob/${COMMIT}/LICENSE`)
  })

  it("are legal version 2026-12-21", () => {
    expect(LEGAL_VERSION).toBe("2026-12-21")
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
    const paths = new Set([...Object.values(PATHS), ...LEGAL_PAGES.flatMap((p) => Object.values(LEGAL_PATHS[p]))])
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
    const other = COPY[lang].header.otherLanguage.lang
    expect(html).toContain(`href="${LEGAL_PATHS[page][other]}"`)
    expect(html).toContain('<main id="main" tabindex="-1"')
  })

  it.each(LANGS)("describes the command line as it is, not the retired hosted service (%s)", (lang) => {
    const html = render(page, lang)
    expect(html).not.toMatch(/retired|dihentikan|Settings|sign in to|coming soon|segera hadir|publishing hub|Facebook|Instagram|Threads/i)
    expect(html).toContain("~/.kongkow")
  })

  it.each(LANGS)("has metadata in its language, with both language versions (%s)", (lang) => {
    const meta = legalMetadata(page, lang)
    expect(meta.title).toEqual({ absolute: LEGAL_DOCS[page][lang].meta.title })
    expect(meta.alternates?.canonical).toBe(LEGAL_PATHS[page][lang])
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
    expect(site("en")).toContain("Cloudflare Web Analytics runs on this website")
    expect(site("id")).toContain("Web Analytics milik Cloudflare berjalan di situs web ini")
    expect(site("en")).not.toContain("no analytics")
  })
})
