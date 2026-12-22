import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LandingPage } from "../components/features/landing/landing-page"
import { COPY, INSTALL_LINE, LANGS, PATHS, REPO_URL, scheduleAt, type Lang } from "../lib/landing/copy"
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

  it("shows a scheduling date a reader can still run 12 months after the build, and says dates and IDs differ", () => {
    // `post publish --at` takes an absolute time only and refuses a past one
    // (internal/cli/post.go at v1.0.0). The page is prerendered, so the date is
    // fixed at the build and must stay ahead for as long as a deploy may live.
    // The test runs in the same CI job as the build, so "now" is the build date.
    const now = new Date()
    const day = 24 * 60 * 60 * 1000
    for (const lang of LANGS) {
      const dates = leaves(COPY[lang]).flatMap(([, text]) => [...text.matchAll(/--at '(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})'/g)])
      expect(dates.length, lang).toBeGreaterThan(0)
      for (const [, y, mo, d, h, mi] of dates) {
        const ahead = (new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi)).getTime() - now.getTime()) / day
        expect(ahead, lang).toBeGreaterThanOrEqual(365)
        expect(ahead, lang).toBeLessThanOrEqual(14 * 31)
      }
      expect(COPY[lang].what.lede, lang).toMatch(lang === "en" ? /Dates and IDs differ on your machine\./ : /Tanggal dan ID di mesin Anda akan berbeda\./)
    }
  })

  it("keeps the scheduling date at least 12 months ahead whatever day the site is built", () => {
    // Every day of a leap year and a plain year, including the last days of a month and of December.
    for (let t = new Date(2027, 0, 1); t < new Date(2029, 0, 1); t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) {
      const [date] = scheduleAt(t).split(" ")
      const [y, m, d] = (date as string).split("-").map(Number)
      const ahead = (new Date(y as number, (m as number) - 1, d as number, 9).getTime() - t.getTime()) / (24 * 60 * 60 * 1000)
      expect(ahead, t.toDateString()).toBeGreaterThanOrEqual(365)
      expect(ahead, t.toDateString()).toBeLessThanOrEqual(14 * 31)
    }
  })

  it("names the commands only where test/cli-commands.test.ts checks them", () => {
    // That test reads the rows' runs and inline code. A command in any other form would slip past it.
    for (const lang of LANGS) {
      const bare = leaves(COPY[lang])
        .filter(([path]) => !/\.runs\[\d+\]\./.test(path))
        .filter(([, text]) => /\bkongkow (post|schedule|agent|channel|credential|audit|status|doctor) /i.test(text.replace(/`[^`]*`/g, "")))
      expect(bare, lang).toEqual([])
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
    const pages = ["/", "/id", "/terms", "/privacy", "/data-deletion", "/id/terms", "/id/privacy", "/id/data-deletion"]
    for (const { href } of anchors) {
      const ok =
        (href.startsWith("#") && ids.has(href.slice(1))) ||
        pages.includes(href) ||
        href.startsWith(`${REPO_URL}`) ||
        href === "https://efolusi.com" ||
        href === "mailto:hi@efolusi.com" ||
        href === "mailto:security@efolusi.com"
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

  it("gives every command block a copy button, and a status line for what it did", () => {
    const buttons = html.match(/class="kl-iconbtn kl-copy"/g) ?? []
    expect(buttons).toHaveLength(COPY[lang].what.rows.length + 1)
    expect(html.match(/role="status" class="kl-copy__status"/g)).toHaveLength(buttons.length)
    expect(html).toContain(`aria-label="${COPY[lang].code.copyOne}: ${COPY[lang].hero.installLabel}"`)
  })

  it("sets the install line one word per span, so it breaks only at a space", () => {
    const code = /<pre class="kl-code kl-code--install"[^>]*><code>([\s\S]*?)<\/code>/.exec(html)?.[1] ?? ""
    expect(code.replace(/<[^>]*>/g, "").replace(/&#x27;/g, "'")).toBe(INSTALL_LINE)
    expect(code.match(/class="kl-nowrap"/g)).toHaveLength(INSTALL_LINE.split(" ").length)
  })

  it("has a section menu for narrow screens, closed, that names its four sections", () => {
    // One fixed name; aria-expanded carries open or closed.
    expect(html).toMatch(new RegExp(`aria-expanded="false" aria-controls="kl-menu-panel" aria-label="${COPY[lang].header.menuLabel}"`))
    const panel = /<nav id="kl-menu-panel"[^>]*hidden=""[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? ""
    expect(panel.match(/<a href="#(install|what|destinations|faq)"/g)).toHaveLength(4)
  })

  it("names the other language in full, after its short code", () => {
    const other = COPY[lang].header.otherLanguage
    expect(html).toContain(`<span class="kl-lang__short">${other.short}</span><span class="kl-lang__long">${other.label}</span>`)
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
