import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LandingPage } from "../components/features/landing/landing-page"
import { COPY, INSTALL_LINE, LANGS, PATHS, REPO_URL, type Lang } from "../lib/landing/copy"
import { landingMetadata } from "../lib/landing/metadata"

/** Every string leaf of a value, with its path. */
function leaves(value: unknown, path = ""): Array<[string, string]> {
  if (typeof value === "string") return [[path, value]]
  if (Array.isArray(value)) return value.flatMap((item, index) => leaves(item, `${path}[${index}]`))
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => leaves(item, path ? `${path}.${key}` : key))
  }
  return []
}

const render = (lang: Lang) => renderToStaticMarkup(createElement(LandingPage, { lang }))

// The one FAQ entry that explains what happened to the retired app. It may name
// the retired things; nothing else on the page may.
const RETIRED_ENTRY = /old Kongkow|Kongkow lama/

describe("the landing page copy", () => {
  it("has the same shape in English and Indonesian", () => {
    const en = COPY.en
    const id = COPY.id
    expect(id.what.rows.length).toBe(en.what.rows.length)
    expect(id.destinations.items.length).toBe(en.destinations.items.length)
    expect(id.faq.items.length).toBe(en.faq.items.length)
    expect(id.footer.product.links.length).toBe(en.footer.product.links.length)
    expect(id.footer.project.links.length).toBe(en.footer.project.links.length)
    expect(id.footer.legal.links.length).toBe(en.footer.legal.links.length)
    expect(leaves(id).map(([path]) => path).sort()).toEqual(leaves(en).map(([path]) => path).sort())
  })

  it("keeps the commands the same in both languages", () => {
    expect(COPY.id.what.rows.map((row) => row.commands)).toEqual(COPY.en.what.rows.map((row) => row.commands))
  })

  it("has no em dash or en dash", () => {
    const hits = LANGS.flatMap((lang) => leaves(COPY[lang]).filter(([, text]) => /[\u2013\u2014]/.test(text)))
    expect(hits).toEqual([])
  })

  it("explains the retired app in one FAQ entry per language", () => {
    for (const lang of LANGS) {
      expect(COPY[lang].faq.items.filter((item) => RETIRED_ENTRY.test(item.q)), lang).toHaveLength(1)
    }
  })

  it("does not describe the retired feed, messages, groups or sign-in anywhere else", () => {
    const retired = {
      en: /sign[ -]?in|log[ -]?in|direct message|newest-first|\bstories\b|\bgroups?\b|\bfeed\b|wallet|tipping|creator coin|\brelay\b|my\.efolusi/i,
      id: /\bmasuk\b|\bumpan\b|\bfeed\b|\bgrup\b|pesan langsung|dompet|\brelay\b|my\.efolusi/i,
    }
    for (const lang of LANGS) {
      const copy = { ...COPY[lang], faq: { ...COPY[lang].faq, items: COPY[lang].faq.items.filter((i) => !RETIRED_ENTRY.test(i.q)) } }
      const hits = leaves(copy).filter(([, text]) => retired[lang].test(text))
      expect(hits, lang).toEqual([])
    }
  })

  // The commands the v0.2.0 binary has (`kongkow --help`, checked 2026-12-19) and the
  // flags the page uses. A command or flag that is not here is a typo or has drifted.
  const COMMANDS = ["post draft", "post publish", "post schedule", "post status", "doctor", "audit", "guide install"]
  const FLAGS = ["--title", "--body", "--to", "--dry-run", "--at", "--run", "--every", "--limit", "--reveal", "--yes", "-o"]

  function commandsIn(text: string): string[] {
    const fromRows = text.split("\n").filter((line) => line.startsWith("kongkow "))
    const inline = [...text.matchAll(/`(kongkow [^`]+)`/g)].map((m) => m[1])
    return [...fromRows, ...inline]
  }

  it("shows a scheduling date that cannot pass, and says it is a sample", () => {
    // `post schedule --at` takes an absolute time only, and a past time is sent at once.
    for (const lang of LANGS) {
      const years = leaves(COPY[lang]).flatMap(([, text]) => [...text.matchAll(/--at '(\d{4})-/g)].map((m) => Number(m[1])))
      expect(years.length, lang).toBeGreaterThan(0)
      for (const year of years) expect(year, lang).toBeGreaterThanOrEqual(2090)
      expect(COPY[lang].what.rows[2].body, lang).toMatch(lang === "en" ? /only a sample/ : /hanyalah contoh/)
    }
  })

  it("uses only commands and flags of the released command line", () => {
    for (const lang of LANGS) {
      const lines = leaves(COPY[lang]).flatMap(([, text]) => commandsIn(text))
      expect(lines.length).toBeGreaterThan(8)
      for (const line of lines) {
        const body = line.replace(/^kongkow /, "")
        expect(COMMANDS.some((name) => body === name || body.startsWith(`${name} `)), `${lang}: ${line}`).toBe(true)
        for (const flag of line.match(/(?<=\s)--?[a-z][a-z-]*/g) ?? []) {
          expect(FLAGS, `${lang}: ${line}`).toContain(flag)
        }
      }
    }
  })
})

describe.each(LANGS)("the rendered landing page (%s)", (lang) => {
  const html = render(lang)
  const anchors = [...html.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    text: m[2].replace(/<[^>]*>/g, "").trim(),
  }))
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))

  it("leads with the command line and the install line", () => {
    expect(html).toContain("raw.githubusercontent.com/sgnd/kongkow/main/install.sh")
    expect(INSTALL_LINE).toContain("install.sh")
    expect(anchors.map((a) => a.href)).toContain(REPO_URL)
    expect(anchors.map((a) => a.href)).toContain(`${REPO_URL}/releases/latest`)
  })

  it("has no sign-in link and no link into an app host", () => {
    for (const anchor of anchors) {
      expect(anchor.text, anchor.href).not.toMatch(/sign[ -]?in|log[ -]?in|^masuk$/i)
      expect(anchor.href).not.toMatch(/my\.efolusi\.com|app\.kongkow|\/login|\/signup/)
    }
  })

  it("links only to places that exist", () => {
    const pages = ["/", "/id", "/terms", "/privacy", "/data-deletion", "/security-challenge"]
    for (const { href } of anchors) {
      const ok =
        (href.startsWith("#") && ids.has(href.slice(1))) ||
        pages.includes(href) ||
        href.startsWith(`${REPO_URL}`) ||
        href === "https://efolusi.com" ||
        href === "mailto:hi@efolusi.com"
      expect(ok, href).toBe(true)
    }
  })

  it("has one h1, a link to the other language, and a theme switch in its own language", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const other = COPY[lang].header.otherLanguage
    expect(html).toContain(`href="${PATHS[other.lang]}"`)
    expect(html).toMatch(new RegExp(`hreflang="${other.lang}"`, "i"))
    expect(html).toContain(COPY[lang].header.themeToDark)
  })

  it("renders inline code for backticks and leaves no backtick behind", () => {
    expect(html).toContain('<code class="kl-ic">')
    expect(html).not.toContain("`")
  })
})

describe("landing metadata", () => {
  it.each(LANGS)("lists both languages as alternates (%s)", (lang) => {
    const meta = landingMetadata(lang)
    expect(meta.alternates?.canonical).toBe(PATHS[lang])
    expect(meta.alternates?.languages).toEqual({ en: "/", id: "/id", "x-default": "/" })
    expect(meta.description).toBe(COPY[lang].meta.description)
  })
})
