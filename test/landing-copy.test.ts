import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LandingPage } from "../components/features/landing/landing-page"
import { COPY, INSTALL_LINE, LANGS, PATHS, RELEASES_URL, REPO_URL, type Lang } from "../lib/landing/copy"
import { landingMetadata } from "../lib/landing/metadata"
import { RUNS } from "../lib/landing/output"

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
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<")

// The one FAQ entry that explains what happened to the retired app. It may name
// the retired things; nothing else on the page may.
const RETIRED_ENTRY = /old Kongkow|Kongkow lama/

describe("the landing page copy", () => {
  it("has the same shape in English and Indonesian", () => {
    expect(leaves(COPY.id).map(([path]) => path).sort()).toEqual(leaves(COPY.en).map(([path]) => path).sort())
  })

  it("has no em dash or en dash", () => {
    const hits = LANGS.flatMap((lang) => leaves(COPY[lang]).filter(([, s]) => /[\u2013\u2014]/.test(s)))
    expect(hits).toEqual([])
  })

  it("reads as a product page, not a test report: no version numbers or commit hashes in the prose", () => {
    // The version is shown once, in the real output of `kongkow version` under the install line.
    const hits = LANGS.flatMap((lang) => leaves(COPY[lang]).filter(([, s]) => /\bv\d+\.\d+\.\d+\b|\b[0-9a-f]{7,40}\b/.test(s)))
    expect(hits).toEqual([])
  })

  it("states no price, date or sign-up for the paid plan", () => {
    for (const lang of LANGS) {
      const paid = leaves(COPY[lang].plan.paid).map(([, s]) => s).join(" ")
      expect(paid, lang).not.toMatch(/\bRp ?\d|\$ ?\d|€|\b20\d\d\b|sign up|daftar|waitlist|early access|per month|per bulan/i)
    }
  })

  it("explains the retired app in one FAQ entry per language", () => {
    for (const lang of LANGS) {
      expect(COPY[lang].faq.items.filter((item) => RETIRED_ENTRY.test(item.q)), lang).toHaveLength(1)
    }
  })

  it("does not describe the retired feed, groups, wallet or sign-in anywhere else", () => {
    // Direct messages are allowed: answering them is part of where the product is going.
    const retired = {
      en: /sign[ -]?in|log[ -]?in|newest-first|\bstories\b|\bgroups?\b|\bfeed\b|wallet|tipping|creator coin|\brelay\b|my\.efolusi/i,
      id: /\bmasuk\b|\bumpan\b|\bfeed\b|\bgrup\b|dompet|\brelay\b|my\.efolusi/i,
    }
    for (const lang of LANGS) {
      const copy = { ...COPY[lang], faq: { ...COPY[lang].faq, items: COPY[lang].faq.items.filter((i) => !RETIRED_ENTRY.test(i.q)) } }
      expect(leaves(copy).filter(([, s]) => retired[lang].test(s)), lang).toEqual([])
    }
  })

  it("keeps three answers that no section of the page already gives", () => {
    for (const lang of LANGS) expect(COPY[lang].faq.items, lang).toHaveLength(3)
  })

  it("uses only scheduling dates that cannot pass", () => {
    // `post schedule --at` takes an absolute time, and a past time is sent at once.
    const years = [...JSON.stringify(COPY).matchAll(/--at '(\d{4})-/g), ...JSON.stringify(RUNS).matchAll(/(\d{4})-\d\d-\d\d \d\d:\d\d {2}pending/g)]
    expect(years.length).toBeGreaterThan(0)
    expect(years.some((m) => Number(m[1]) >= 2090)).toBe(true)
  })
})

describe.each(LANGS)("the rendered landing page (%s)", (lang) => {
  const html = render(lang)
  const c = COPY[lang]
  const anchors = [...html.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    text: m[2].replace(/<[^>]*>/g, "").trim(),
  }))
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))

  it("leads with the end goal, in one h1, and calls the install line from the first screen", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const h1 = html.indexOf("<h1")
    expect(text(html.slice(h1, html.indexOf("</h1>", h1)))).toContain(c.hero.title)
    // The first link after the h1 that is not inline text is the primary action.
    const firstAction = /<a [^>]*class="kk-btn kk-btn--primary"[^>]*href="#install"|<a [^>]*href="#install"[^>]*class="kk-btn kk-btn--primary"/
    expect(html.slice(h1)).toMatch(firstAction)
    expect(ids.has("install")).toBe(true)
    expect(html).toContain("raw.githubusercontent.com/sgnd/kongkow/main/install.sh")
    expect(INSTALL_LINE).toContain("install.sh")
  })

  it("marks each part of the plan as working today or as a goal", () => {
    const today = (html.match(/data-state="today"/g) ?? []).length
    const goal = (html.match(/data-state="goal"/g) ?? []).length
    expect(today).toBe(c.plan.abilities.flatMap((a) => a.today).length)
    expect(goal).toBe(c.plan.abilities.flatMap((a) => a.next).length + c.plan.paid.items.length)
    // Each list says in words which one it is, not only by colour.
    expect((text(html).match(new RegExp(c.plan.todayLabel, "g")) ?? []).length).toBeGreaterThanOrEqual(c.plan.abilities.length)
    expect(text(html)).toContain(c.plan.paid.label)
  })

  it("shows every captured command with its real output under it", () => {
    const shown = text(html)
    for (const run of Object.values(RUNS)) {
      expect(shown, run.command).toContain(run.command)
      for (const line of run.output.split("\n").filter(Boolean)) expect(shown, line).toContain(line.trim())
    }
    expect((html.match(/class="kk-out"/g) ?? []).length).toBe(Object.keys(RUNS).length)
  })

  it("uses its own class names, not the template of the sibling pages", () => {
    expect(html).not.toMatch(/class="[^"]*\bkl-/)
    expect(html).not.toMatch(/italic/)
    expect(readFileSync("components/features/landing/landing.css", "utf8")).not.toMatch(/\.kl-|font-style:\s*italic/)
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
        href.startsWith(REPO_URL) ||
        href === "https://efolusi.com" ||
        href === "mailto:hi@efolusi.com"
      expect(ok, href).toBe(true)
    }
    expect(anchors.map((a) => a.href)).toContain(RELEASES_URL)
  })

  it("links to the other language and has a theme switch in its own language", () => {
    const other = c.header.otherLanguage
    expect(html).toContain(`href="${PATHS[other.lang]}"`)
    expect(html).toMatch(new RegExp(`hreflang="${other.lang}"`, "i"))
    expect(html).toContain(c.header.themeToDark)
  })

  it("renders inline code for backticks and leaves no backtick behind", () => {
    expect(html).toContain('<code class="kk-ic">')
    expect(html).not.toContain("`")
  })

  it("lets a long line scroll inside its terminal box, which a keyboard can reach and a screen reader can name", () => {
    const boxes = [...html.matchAll(/<div class="kk-term(?: [^"]*)?"[^>]*>/g)].map((m) => m[0])
    expect(boxes.length).toBeGreaterThanOrEqual(6)
    for (const box of boxes) {
      expect(box).toMatch(/tabindex="0"/)
      expect(box).toMatch(/role="region"/)
      expect(box).toMatch(/aria-label="[^"]+"/)
    }
    // Every command and every output sits in one of them.
    expect((html.match(/<pre class="kk-cmd"/g) ?? []).length).toBe(Object.keys(RUNS).length + 1)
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
