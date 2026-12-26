import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import nextConfig from "../next.config.mjs"
import { T } from "../lib/site/design/copy.js"
import { R2, cell } from "../lib/site/design/home2.js"
import { llmsFullTxt, llmsTxt } from "../lib/site/llms"
import { pageMetadata } from "../lib/site/metadata"
import { SITE_PAGES, pageMeta, pathOf, type SitePage } from "../lib/site/render"
import { CLI_HOLDER, ORGANIZATION_ID, jsonLd } from "../lib/site/structured-data"
import { LANGS, type Lang } from "../lib/site/words"
import { LISTED, html, mainText, readText } from "./site-helpers"

/**
 * Every page in the sitemap, as the site renders it: one h1, links that land, the
 * same counts everywhere, no long dash, and its structured data.
 */

const PATHS = new Set(SITE_PAGES.flatMap((page) => LANGS.map((lang) => pathOf(page, lang))))
const ids = (markup: string) => new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))

describe.each(LISTED)("the %s page (%s)", (page, lang) => {
  const markup = html(page, lang)

  it("has one h1, a main landmark and the skip link to it", () => {
    expect(markup.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(markup).toContain('<main id="main">')
    expect(markup).toMatch(/<a class="skip-link" href="#main">/)
  })

  it("links only to pages that exist, to anchors on the page and to https or mailto addresses", () => {
    const here = ids(markup)
    const bad = [...markup.matchAll(/<a\s[^>]*href="([^"]*)"/g)]
      .map((m) => (m[1] as string).replace(/&amp;/g, "&"))
      .filter((href) => {
        if (href.startsWith("#")) return !here.has(href.slice(1))
        if (href.startsWith("/")) {
          const [path, hash] = href.split("#") as [string, string | undefined]
          if (!PATHS.has(path)) return true
          const target = SITE_PAGES.find((p) => pathOf(p, lang) === path || pathOf(p, lang === "en" ? "id" : "en") === path) as SitePage
          const targetLang: Lang = path === "/id" || path.startsWith("/id/") ? "id" : "en"
          return hash !== undefined && !ids(html(target, targetLang)).has(hash)
        }
        return !/^(https:\/\/|mailto:)/.test(href)
      })
    expect(bad).toEqual([])
  })

  it("links to its own page in the other language", () => {
    const other: Lang = lang === "en" ? "id" : "en"
    expect(markup).toContain(`class="icon-btn lang-btn" href="${pathOf(page, other)}"`)
  })

  it("has no long dash in what it shows", () => {
    expect(readText(markup)).not.toMatch(/[\u2013\u2014]/)
  })

  it("gives each id once", () => {
    const all = [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
    expect(all.filter((id, i) => all.indexOf(id) !== i)).toEqual([])
  })

  it("has a title and a description of its own, and both language versions", () => {
    const meta = pageMetadata(page, lang)
    const { title, description } = pageMeta(page, lang)
    expect(meta.title).toEqual({ absolute: title })
    expect(title.length).toBeLessThanOrEqual(70)
    // the search plan of 2026-12-24: a title of about 60 characters, a description of 110 to 160
    expect(description.length).toBeGreaterThanOrEqual(100)
    expect(description.length).toBeLessThanOrEqual(160)
    expect(meta.alternates?.canonical).toBe(pathOf(page, lang))
    expect(meta.alternates?.languages).toEqual({ en: pathOf(page, "en"), id: pathOf(page, "id"), "x-default": pathOf(page, "en") })
  })

  it("carries structured data that points to the one company record", () => {
    const ld = JSON.parse(jsonLd(page, lang)) as { "@graph": Array<Record<string, unknown>> }
    const types = ld["@graph"].map((n) => n["@type"])
    if (page === "index") expect(types).toEqual(["Organization", "WebSite", "SoftwareApplication", "Person"])
    else expect(types).toContain("BreadcrumbList")
    if (page === "docs") expect(types).toContain("TechArticle")
    if (page === "index" || page === "docs") expect(JSON.stringify(ld)).toContain(ORGANIZATION_ID)
    expect(jsonLd(page, lang)).not.toContain("<")
  })
})

describe("who holds the command line", () => {
  const holder = { "@id": "https://efolusi.com/#holder" }

  it("is a person in the structured data, who makes and publishes it; the website stays the company's", () => {
    for (const lang of ["en", "id"] as const) {
      const ld = JSON.parse(jsonLd("index", lang)) as { "@graph": Array<Record<string, unknown>> }
      const app = ld["@graph"].find((n) => n["@type"] === "SoftwareApplication")
      expect(app?.author).toEqual(holder)
      expect(app?.copyrightHolder).toEqual(holder)
      expect(app?.publisher).toEqual(holder)
      expect(ld["@graph"].find((n) => n["@type"] === "Person")).toEqual({ "@type": "Person", ...holder, name: "Sugeng Agung Suganda" })
      expect(ld["@graph"].find((n) => n["@type"] === "WebSite")?.publisher).toEqual({ "@id": "https://efolusi.com/#organization" })
    }
    expect(CLI_HOLDER).toBe("Sugeng Agung Suganda")
  })

  it("is named in both llms files as the one who makes and publishes it", () => {
    const line = "Made and published by Sugeng Agung Suganda"
    expect(llmsTxt()).toContain(`- ${line}\n`)
    expect(llmsFullTxt()).toContain(`\n${line}\n`)
  })
})

describe("the states page", () => {
  it("is served but kept out of search", () => {
    expect(pageMetadata("states", "en").robots).toEqual({ index: false, follow: true })
    expect(LISTED.some(([p]) => p === "states")).toBe(false)
  })
})

/** The provider tiles of the home page grid, as [name, available]. */
const tiles = (lang: Lang) => (R2[lang].grid.groups as Array<{ items: unknown[][] }>).flatMap((g) => g.items) as Array<[string, number]>

describe("the counts the site names", () => {
  const AVAILABLE = ["Telegram", "Mastodon", "Bluesky", "Folder"]

  it.each(LANGS)("four channel kinds work today, in the grid, the number and the matrix (%s)", (lang) => {
    const r = R2[lang]
    expect(tiles(lang).filter((item) => item[1]).map((item) => item[0])).toEqual(AVAILABLE)
    expect(r.number.n).toBe(AVAILABLE.length)
    expect(r.matrix.groups[0][1]).toBe(AVAILABLE.length)
    const cols = r.matrix.cols as string[]
    expect(cols.slice(0, AVAILABLE.length)).toEqual(AVAILABLE)
    // Post and Schedule work on exactly the available channels; nothing else works today.
    cols.forEach((_c: string, ci: number) =>
      r.matrix.rows.forEach((_r: string, ri: number) => expect(cell(ri, ci) === "yes").toBe(ri < 2 && ci < AVAILABLE.length)),
    )
  })

  it("marks feed and DMs on Telegram as not for this channel: a bot has no home timeline and cannot list chats", () => {
    const tg = (R2.en.matrix.cols as string[]).indexOf("Telegram")
    expect(tg).toBe(0)
    // rows: post, schedule, read the feed, check jobs, read DMs, reply to DMs
    expect([0, 1, 2, 3, 4, 5].map((ri) => cell(ri, tg))).toEqual(["yes", "yes", "na", "na", "na", "na"])
  })

  it.each(LANGS)("the number on the page and the words around it agree (%s)", (lang) => {
    const text = mainText(html("index", lang))
    const four = lang === "en" ? /\bFour channel kinds\b/ : /\bEmpat jenis kanal\b/
    expect(text).toMatch(four)
    expect(text).not.toMatch(lang === "en" ? /\b(Three|Five|Six) channel kinds\b/ : /\b(Tiga|Lima|Enam) jenis kanal\b/)
  })

  it.each(LANGS)("five ways to install, and the download page shows five (%s)", (lang) => {
    const d = T[lang].download
    expect(d.routes).toHaveLength(5)
    expect(d.routesTitle).toMatch(lang === "en" ? /^Five ways/ : /^Lima cara/)
    expect((html("download", lang).match(/<article class="route(?: first)?">/g) ?? []).length).toBeGreaterThanOrEqual(5)
  })

  it("every Coming soon provider is named in both languages, never as available", () => {
    for (const lang of LANGS) {
      const soon = tiles(lang).filter((i) => !i[1]).map((i) => i[0])
      expect(soon.length).toBe(tiles("en").filter((i) => !i[1]).length)
      expect(soon.some((name) => AVAILABLE.includes(name))).toBe(false)
    }
  })
})

describe("Coming soon, said once in the home page's channel grid", () => {
  const section = (markup: string, cls: string) => markup.slice(markup.indexOf(`<section class="${cls}`), markup.indexOf("</section>", markup.indexOf(`<section class="${cls}`)))
  const SOON = { en: "Coming soon", id: "Segera hadir" } as const

  it.each(LANGS)("the channel grid puts every unbuilt tile under one label that counts them, with no chip per tile (%s)", (lang) => {
    const grid = section(html("index", lang), "r2-grid")
    const g = R2[lang].grid
    const unbuilt = (i: number) => (g.groups[i].items as unknown[][]).filter((t) => !t[1] && !t[3]).length
    const label = g.soonGroup(unbuilt(0), unbuilt(1))
    expect(label).toMatch(lang === "en" ? /^Coming soon: 5 networks and 2 job boards$/ : /^Segera hadir: 5 media sosial dan 2 papan lowongan$/)
    expect(grid).toContain(label)
    expect(grid.split(SOON[lang]).length - 1).toBe(1)
    const soonList = grid.slice(grid.indexOf("soon-group"))
    expect((soonList.match(/<li class="mr-feature-card tile/g) ?? []).length).toBe(tiles(lang).filter((i) => !i[1]).length)
    expect(soonList).not.toMatch(/tile on/)
    expect(g.lede).not.toMatch(/Coming soon|Segera hadir/)
  })
})

describe("the marks in the home page's channel grid", () => {
  const tile = (markup: string, name: string) => {
    const at = markup.indexOf(`<span class="tile-name">${name}</span>`)
    return markup.slice(markup.lastIndexOf("<li ", at), at)
  }
  it.each(LANGS)("LinkedIn shows its own mark, the job boards keep the briefcase (%s)", (lang) => {
    const markup = html("index", lang)
    const linkedin = tile(markup, "LinkedIn")
    expect(linkedin).toContain('class="mark"')
    expect(linkedin).toContain("M20.45 2H3.55")
    expect(linkedin).not.toContain("M16 20V4a2 2 0 0 0-2-2h-4")
    for (const board of ["Glints", "Jobseeker"]) expect(tile(markup, board)).toContain("M16 20V4a2 2 0 0 0-2-2h-4")
  })
})

describe("the time in the commands", () => {
  it.each(LANGS)("is never a day that has passed (%s)", (lang) => {
    const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)
    const dates = [...mainText(html("index", lang)).matchAll(/'(\d{4}-\d{2}-\d{2}) 09:00'/g)].map((m) => m[1] as string)
    expect(dates.length).toBeGreaterThan(0)
    for (const d of dates) expect(d > today, d).toBe(true)
  })
})

describe("llms.txt", () => {
  it("names the release, the licence, the channels and every listed English page", () => {
    const text = llmsTxt()
    expect(text.startsWith("# Kongkow\n\n> ")).toBe(true)
    expect(text).toContain("Version: v1.1.0")
    expect(text).toContain("AGPL-3.0")
    expect(text).toContain("Telegram, Mastodon, Bluesky and a folder")
    for (const [page, lang] of LISTED.filter(([, l]) => l === "en")) expect(text).toContain(`https://kongkow.efolusi.com${pathOf(page, lang)})`)
    expect(text).not.toMatch(/[\u2013\u2014]/)
  })

  it("has a full form with the text of every page", () => {
    const full = llmsFullTxt()
    expect(full).toContain(pageMeta("download", "en").title)
    expect(full).not.toMatch(/<[a-z]/)
    expect(full.length).toBeGreaterThan(10000)
  })
})

describe("the security headers", () => {
  it("keep the content security policy that lets Cloudflare Web Analytics load", async () => {
    const rules = (await nextConfig.headers?.()) ?? []
    const csp = rules.flatMap((r) => r.headers).find((h) => h.key === "Content-Security-Policy")?.value ?? ""
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com;")
  })

  it("let images and requests reach this host and the analytics beacon only", async () => {
    const rules = (await nextConfig.headers?.()) ?? []
    const csp = rules.flatMap((r) => r.headers).find((h) => h.key === "Content-Security-Policy")?.value ?? ""
    expect(csp).toContain("img-src 'self' data:;")
    expect(csp).toContain("connect-src 'self' https://cloudflareinsights.com;")
    expect(csp).toContain("object-src 'none'")
    expect(csp).not.toMatch(/blob:|wss:|https:(?!\/\/)/)
  })
})

describe("section titles stand above their content", () => {
  it.each(LANGS)("the channel table's title and lead are stacked, not side by side (%s)", (lang) => {
    const page = html("index", lang)
    const at = page.indexOf('<section class="r2-matrix')
    const mx = page.slice(at, page.indexOf("</section>", at))
    expect(mx).toMatch(/<div class="r2-head"><h2 id="mx-h">/)
    expect(mx).not.toContain("r2-head wide")
  })
})

describe("the GitHub control in the header", () => {
  const css = readFileSync(new URL("../components/features/site/site.css", import.meta.url), "utf8")
  const NAME: Record<Lang, string> = { en: "Source on GitHub", id: "Kode sumber di GitHub" }

  it.each(LANGS)("is an icon alone in the theme button's box, named in %s", (lang) => {
    const header = html("index", lang).match(/<header class="site-header">[\s\S]*?<\/header>/)?.[0] ?? ""
    const link = header.match(/<a class="icon-btn gh-btn"[^>]*>([\s\S]*?)<\/a>/)
    expect(link).not.toBeNull()
    const [tag, inner] = [link![0], link![1]]
    expect(tag).toContain('href="https://github.com/sgnd/kongkow"')
    expect(tag).toContain(`aria-label="${NAME[lang]}"`)
    expect(tag).toContain(`title="${NAME[lang]}"`)
    expect(tag).toContain(`data-tip="${NAME[lang]}"`)
    expect(inner).toMatch(/^<svg aria-hidden="true"[^>]*class="i-github"/)
    expect(inner.replace(/<svg[\s\S]*?<\/svg>/g, "").trim()).toBe("")
    expect(header).toMatch(/class="icon-btn theme-btn"/)
    expect(header.indexOf("theme-btn")).toBeLessThan(header.indexOf("gh-btn"))
    expect(header.indexOf("gh-btn")).toBeLessThan(header.indexOf("btn-install"))
  })

  it("shows its tip on keyboard focus as well as on hover", () => {
    expect(css).toMatch(/\.gh-btn:hover::after,\.gh-btn:focus-visible::after\{opacity:1/)
    expect(css).toMatch(/\.gh-btn::after\{content:attr\(data-tip\)/)
  })
})

describe("the measured layout rules", () => {
  const css = readFileSync(new URL("../components/features/site/site.css", import.meta.url), "utf8")
  const css2 = readFileSync(new URL("../components/features/site/site2.css", import.meta.url), "utf8")
  const DOWNLOAD: Record<Lang, string> = { en: "Download", id: "Unduh" }

  it.each(LANGS)("has one download control in the header and the phone menu (%s)", (lang) => {
    const markup = html("index", lang)
    const header = markup.match(/<header class="site-header">[\s\S]*?<\/header>/)?.[0] ?? ""
    const menu = markup.match(/<div class="phone-menu"[\s\S]*?<\/div>/)?.[0] ?? ""
    const download = pathOf("download", lang)
    for (const part of [header, menu]) {
      const links = [...part.matchAll(/<a class="([^"]*)" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].filter((m) => m[2] === download)
      expect(links).toHaveLength(1)
      expect(links[0][1]).toContain("btn-primary")
      expect(readText(links[0][3]).trim()).toBe(DOWNLOAD[lang])
    }
    expect(header.match(/<nav class="nav"[\s\S]*?<\/nav>/)?.[0]).not.toContain(`href="${download}"`)
  })

  it("lets the questions list run the full content column", () => {
    expect(css).toMatch(/\.faq\{display:grid;gap:var\(--space-3\)\}/)
    expect(css).not.toMatch(/\.faq\{[^}]*max-width/)
    expect(css).toContain(".states .st .faq{width:min(420px,100%)}")
  })

  it("keeps the install block inside the close card's padding", () => {
    expect(css).toContain(".close > *{min-width:0}")
  })

  it("never stretches a lone card to the full row", () => {
    expect(css + css2).not.toMatch(/:last-child:nth-child\(odd\)\{grid-column:1\/-1\}/)
  })

  it("draws the compare table's row dividers through the tinted column in the accent subtle border", () => {
    expect(css).toContain(".cmp .us{border-bottom-color:var(--accent-subtle-border)}")
  })
})
