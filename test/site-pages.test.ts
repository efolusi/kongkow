import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import nextConfig from "../next.config.mjs"
import { CAVEAT, T, VERSION } from "../lib/site/design/copy.js"
import { NOT_FOUND_TITLE, NOT_FOUND_TITLE_ID } from "../lib/seo/not-found"
import { R2, cell, foldCell } from "../lib/site/design/home2.js"
import { llmsFullTxt, llmsTxt } from "../lib/site/llms"
import { pageMetadata } from "../lib/site/metadata"
import { SITE_PAGES, matrixParts, pageMeta, pathOf, switchOf, type SitePage } from "../lib/site/render"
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
    expect(markup).toMatch(/<a href="#main" class="ef-skip[ "]/)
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
    const buttons = [...markup.matchAll(/<a class="[^"]*ef-header-tools__language"[^>]*>/g)].map((m) => m[0])
    expect(buttons).toHaveLength(2)
    for (const button of buttons) expect(button).toContain(` href="${switchOf(page, other)}"`)
    const english = pathOf(page, "en")
    expect(switchOf(page, other)).toBe(pathOf(page, other))
    expect(english).toMatch(/^\/en(\/|$)/)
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
    // one pattern for every page: "<Page> · Kongkow"
    expect(title).toMatch(/^[^·|]*[^·|\s] · Kongkow$/)
    expect(title.match(/Kongkow/g)).toHaveLength(1)
    // the search plan of 2026-12-24: a title of about 60 characters, a description of 110 to 160
    expect(description.length).toBeGreaterThanOrEqual(100)
    expect(description.length).toBeLessThanOrEqual(160)
    expect(meta.alternates?.canonical).toBe(pathOf(page, lang))
    expect(meta.alternates?.languages).toEqual({ en: pathOf(page, "en"), id: pathOf(page, "id"), "x-default": "/" })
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
  // The kinds of channel sgnd/kongkow v1.2.0 sends to (internal/dest/social.go and the folder), in the grid's order.
  const AVAILABLE = ["Telegram", "Mastodon", "Bluesky", "Threads", "LinkedIn", "Facebook", "Instagram", "Folder"]

  it.each(LANGS)("eight channel kinds work today, in the grid, the number and the matrix (%s)", (lang) => {
    const r = R2[lang]
    expect(tiles(lang).filter((item) => item[1]).map((item) => item[0])).toEqual(AVAILABLE)
    expect(r.number.n).toBe(AVAILABLE.length)
    expect(r.matrix.groups[0][1]).toBe(AVAILABLE.length)
    const cols = r.matrix.cols as string[]
    expect(cols.slice(0, AVAILABLE.length)).toEqual(AVAILABLE)
    // Post and Schedule work on every available channel; nothing works on a channel that is not built.
    cols.forEach((_c: string, ci: number) => {
      expect([cell(0, ci), cell(1, ci)].every((k) => k === "yes")).toBe(ci < AVAILABLE.length)
      r.matrix.rows.forEach((_r: string, ri: number) => {
        if (ci >= AVAILABLE.length) expect(cell(ri, ci)).not.toBe("yes")
      })
    })
  })

  // Each row against the v1.2.0 source: the channels where it works, and where it is Coming soon.
  // rows: post, schedule, thread chain, read the feed, comments, read DMs, reply to DMs, check jobs
  const WORKS: Record<number, string[]> = {
    2: ["Mastodon", "Bluesky", "Threads"], // docs/design/thread-chains.md: any other channel is a usage error
    3: ["Mastodon", "Bluesky", "Facebook", "Instagram"], // internal/dest/feed.go, HasFeed
    4: ["Mastodon", "Bluesky"], // internal/dest/comments.go, HasComments
    5: ["Mastodon", "Bluesky", "Facebook", "Instagram"], // internal/dest/messages.go, HasMessages
    6: ["Mastodon", "Bluesky", "Facebook", "Instagram"],
    7: [],
  }
  it.each(Object.entries(WORKS))("row %s works on exactly the channels v1.2.0 has it for", (row, names) => {
    const cols = R2.en.matrix.cols as string[]
    expect(cols.filter((_c, ci) => cell(Number(row), ci) === "yes")).toEqual(names)
  })

  it("marks comments on Threads, Facebook and Instagram Coming soon: they wait for a permission from Meta", () => {
    const cols = R2.en.matrix.cols as string[]
    expect(cols.slice(0, AVAILABLE.length).filter((_c, ci) => cell(4, ci) === "soon")).toEqual(["Threads", "Facebook", "Instagram"])
    expect(cell(4, cols.indexOf("LinkedIn"))).toBe("na")
  })

  it("marks feed, chains, comments and DMs on Telegram as not for this channel: a bot has no home timeline and cannot list chats", () => {
    const tg = (R2.en.matrix.cols as string[]).indexOf("Telegram")
    expect(tg).toBe(0)
    expect(R2.en.matrix.rows.map((_r: string, ri: number) => cell(ri, tg))).toEqual(["yes", "yes", "na", "na", "na", "na", "na", "na"])
  })

  it.each(LANGS)("the number on the page and the words around it agree (%s)", (lang) => {
    const text = mainText(html("index", lang))
    const eight = lang === "en" ? /\bEight channel kinds\b/ : /\bDelapan jenis kanal\b/
    expect(text).toMatch(eight)
    expect(text).not.toMatch(lang === "en" ? /\b(Three|Four|Five|Six|Seven|Nine) channel kinds\b/ : /\b(Tiga|Empat|Lima|Enam|Tujuh|Sembilan) jenis kanal\b/)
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
    expect(label).toMatch(lang === "en" ? /^Coming soon: 1 network and 2 job boards$/ : /^Segera hadir: 1 media sosial dan 2 papan lowongan$/)
    expect(grid).toContain(label)
    expect(grid.split(SOON[lang]).length - 1).toBe(1)
    const soonList = grid.slice(grid.indexOf("soon-group"))
    expect((soonList.match(/<li class="mr-feature-card tile/g) ?? []).length).toBe(tiles(lang).filter((i) => !i[1]).length)
    expect(soonList).not.toMatch(/tile on/)
    expect(g.lede).not.toMatch(/Coming soon|Segera hadir/)
  })

  it("counts in English with the right plural form", () => {
    expect(R2.en.grid.soonGroup(1, 1)).toBe("Coming soon: 1 network and 1 job board")
    expect(R2.en.grid.soonGroup(5, 2)).toBe("Coming soon: 5 networks and 2 job boards")
  })

  it("folds a group's cells: soon when any channel has it coming, else yes, else n/a", () => {
    // the available channels are columns 0..7, X is 8, the job boards 9..10
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((ri) => foldCell(ri, 8, 9))).toEqual(["soon", "soon", "soon", "soon", "soon", "soon", "soon", "na"])
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((ri) => foldCell(ri, 9, 11))).toEqual(["soon", "na", "na", "na", "na", "na", "na", "soon"])
    expect(foldCell(0, 0, 8)).toBe("yes")
  })

  it.each(LANGS)("the matrix folds each unbuilt group into one column with its channels listed, a clock per soon cell, and one mark per meaning (%s)", (lang) => {
    const r = R2[lang].matrix
    const p = matrixParts(r)
    const names = lang === "en" ? ["Social networks (1)", "Job boards (2)"] : ["Media sosial (1)", "Papan lowongan (2)"]
    names.forEach((n) => expect(p.head2).toContain(`<span class="fold-name">${n}</span>`))
    // each name is its own span so the list breaks only between names
    expect(p.head2).toContain('<span class="fold-list"><span>X</span></span>')
    expect(p.head2).toContain('<span class="fold-list"><span>Glints</span>, <span>Jobseeker</span></span>')
    expect(p.head1).toMatch(new RegExp(`<th scope="colgroup" colspan="2" class="grp g1 fold"><span>${SOON[lang]}</span></th>`))
    const rows = [...p.body.matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td class="c-(\w+)/g)].map((c) => c[1]))
    expect(rows).toHaveLength(8)
    rows.forEach((cells) => expect(cells).toHaveLength(10))
    expect(rows.map((c) => c.slice(8))).toEqual(r.rows.map((_: string, ri: number) => [foldCell(ri, 8, 9), foldCell(ri, 9, 11)]))
    // Telegram (the first column) reads n/a for everything but post and schedule, from cell()
    expect(rows.map((c) => c[0])).toEqual(["yes", "yes", "na", "na", "na", "na", "na", "na"])
    for (const m of p.body.matchAll(/<td class="c-soon( fold)?"[^>]*>(.*?)<\/td>/g)) {
      expect(m[2]).toContain("<svg")
      expect(m[2]).toContain(`<span class="visually-hidden">${SOON[lang]}</span>`)
    }
    // the table scrolls past available channels too, so the hint names every channel
    expect(r.hint).toBe(lang === "en" ? "Scroll sideways to see every channel." : "Geser ke samping untuk melihat semua kanal.")
  })

  it.each(LANGS)("the home page draws the folded matrix (%s)", (lang) => {
    const mx = section(html("index", lang), "r2-matrix")
    expect(mx).toContain('class="matrix folded"')
    expect(mx).toContain(matrixParts(R2[lang].matrix).body)
  })
})

// The direct-message terminal shows what v1.2.0 prints in text mode, line for line: internal/cli/messages.go
// (conversationsResult.Text: "%s  %s" with countOf, a blank line, "conversation %s  with %s  unread %d", "%s  %s" with
// the sender and its time, the text on "  | " rows (internal/out/lines.go, Content), a blank line and "older
// conversations: --cursor %s"; replyResult.Text: "replied in conversation %s on %s", "to: %s"). Names carry an at
// sign (internal/dest/feed.go, handle); a Mastodon time is the server's created_at. The reply's "link: %s" line is left
// out on purpose: the site shows no made-up post link ("proof on the site" in test/site-walk.test.ts).
describe.each(LANGS)("the direct-message terminal (%s)", (lang) => {
  const lines = (R2[lang].dm.term.lines as string[][]).map(([, text]) => text)
  const FORMS = [
    /^\$ kongkow channel mastodon messages (\S+)$/,
    /^(\S+)  1 conversation$/,
    /^$/,
    /^conversation (\d+)  with (@[A-Za-z0-9_]+)  unread \d+$/,
    /^(@[A-Za-z0-9_]+)  \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    /^ {2}\| \S.*$/,
    /^$/,
    /^older conversations: --cursor (\d+)$/,
    /^\$ kongkow channel mastodon reply (\S+) \\$/,
    /^ {4}--conversation (\d+) \\$/,
    /^ {4}--text '[^']+'$/,
    /^replied in conversation (\d+) on (\S+)$/,
    /^to: (@[A-Za-z0-9_]+)$/,
  ]

  it("prints each line in the v1.2.0 text form", () => {
    expect(lines).toHaveLength(FORMS.length)
    lines.forEach((line, i) => expect(line, `line ${i + 1}`).toMatch(FORMS[i] as RegExp))
  })

  it("holds together: one channel, one conversation, one person", () => {
    const at = (i: number, g = 1) => (FORMS[i] as RegExp).exec(lines[i] as string)?.[g]
    const channel = at(0)
    for (const [i, g] of [[1, 1], [8, 1], [11, 2]]) expect(at(i as number, g as number)).toBe(channel)
    const id = at(3)
    // on Mastodon a conversation is the ID of its newest status; with one conversation the cursor is that ID
    for (const i of [7, 9, 11]) expect(at(i)).toBe(id)
    const who = at(3, 2)
    for (const i of [4, 12]) expect(at(i)).toBe(who)
  })

  it("runs commands the release has, with flags it has, and fits a phone", () => {
    const schema = JSON.parse(readFileSync("test/fixtures/kongkow-schema.json", "utf8")) as { data: { commands: Array<{ path: string; flags: Array<{ name: string }> }> } }
    const flags = (path: string) => schema.data.commands.find((c) => c.path === path)?.flags.map((f) => f.name)
    expect(flags("channel mastodon messages")).toBeDefined()
    expect(flags("channel mastodon reply")).toEqual(expect.arrayContaining(["conversation", "text"]))
    for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(41)
    expect(lines.some((line) => /^link: /.test(line))).toBe(false)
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
    expect(text).toContain(`Version: ${VERSION}`)
    expect(text).toContain("AGPL-3.0")
    expect(text).toContain("Telegram, Mastodon, Bluesky, Threads, LinkedIn, a Facebook Page, Instagram and a folder")
    expect(text).toContain(CAVEAT.en)
    for (const [page, lang] of LISTED.filter(([, l]) => l === "en")) expect(text).toContain(`](https://kongkow.efolusi.com${pathOf(page, lang)}.md): `)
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

describe("the measured layout rules", () => {
  const css = readFileSync(new URL("../components/features/site/site.css", import.meta.url), "utf8")
  const css2 = readFileSync(new URL("../components/features/site/site2.css", import.meta.url), "utf8")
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

describe.each(LANGS)("the header standard (%s)", (lang) => {
  const markup = html("pricing", lang)
  const header = /<header[\s\S]*?<\/header>/.exec(markup)![0]
  const at = header.indexOf('class="ef-site-header__panel"')
  const bar = header.slice(0, at)
  const menu = header.slice(at)
  const word = lang === "en" ? "Download" : "Unduh"
  const tagsOf = (part: string) => [...part.matchAll(/<(?:a|button)\b[^>]*>/g)].map((m) => m[0])
  const kind = (tag: string) => /ef-header-tools__(language|github)|ef-(theme-toggle|site-header__menu|site-header__brand|site-header__link|btn)/.exec(tag)?.slice(1).find(Boolean)

  it("has four nav links and no download link in them, the page read is marked", () => {
    const navs = [...header.matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/g)].map((m) => m[1])
    expect(navs).toHaveLength(2)
    for (const nav of navs) {
      expect([...nav.matchAll(/<a /g)]).toHaveLength(4)
      expect(nav).not.toContain(pathOf("download", lang))
      const current = [...nav.matchAll(/<a [^>]*aria-current="page"[^>]*>/g)].map((m) => m[0])
      expect(current).toHaveLength(1)
      expect(current[0]).toContain(`href="${pathOf("pricing", lang)}"`)
      expect(readText(nav.replace(/<\/a>/g, " ")).replace(/\s+/g, " ").trim()).toBe(lang === "en" ? "Product Pricing Compare Docs" : "Produk Harga Perbandingan Dokumentasi")
    }
  })

  it("has one filled Download button in the bar and one in the menu, with an icon", () => {
    for (const part of [bar, menu]) {
      const filled = [...part.matchAll(/<a [^>]*ef-btn--primary[^>]*>([\s\S]*?)<\/a>/g)]
      expect(filled).toHaveLength(1)
      expect(filled[0][0]).toContain(`href="${pathOf("download", lang)}"`)
      expect(filled[0][1]).toContain("<svg")
      expect(readText(filled[0][1]).trim()).toBe(word)
    }
  })

  it("puts the tools in order: language, theme, GitHub, Download, menu; in the menu Download comes first", () => {
    expect(tagsOf(bar).map(kind).slice(5)).toEqual(["language", "theme-toggle", "github", "btn", "site-header__menu"])
    expect(tagsOf(menu).map(kind)).toEqual([...Array(4).fill("site-header__link"), "btn", "language", "theme-toggle", "github"])
  })

  it("marks Download as the current page on the download page only, in the bar and in the menu", () => {
    const marked = (page: "download" | "pricing") => [...html(page, lang).matchAll(/<a [^>]*ef-btn--primary[^>]*>/g)].map((m) => m[0].includes('aria-current="page"'))
    expect(marked("download")).toEqual([true, true])
    expect(marked("pricing")).toEqual([false, false])
    // no other link of the header is marked there
    expect(/<header[\s\S]*?<\/header>/.exec(html("download", lang))![0].match(/aria-current=/g)).toHaveLength(2)
  })

  it("names GitHub and links to the source", () => {
    const gh = tagsOf(bar).find((tag) => kind(tag) === "github")!
    expect(gh).toContain('aria-label="GitHub"')
    expect(gh).toContain('href="https://github.com/sgnd/kongkow"')
  })

  it("puts both theme names in the markup, for CSS to pick before any script", () => {
    const button = /<button [^>]*ef-theme-toggle[\s\S]*?<\/button>/.exec(bar)![0]
    expect(/^<button[^>]*>/.exec(button)![0]).not.toContain("aria-label=")
    const faces = Object.fromEntries([...button.matchAll(/data-theme-for="(light|dark)"([\s\S]*?)(?=<span data-theme-for|<\/button>)/g)].map((m) => [m[1], readText(`<i>${m[2].replace(/^[^>]*>/, "")}`).trim()]))
    expect(faces).toEqual(lang === "en" ? { light: "Switch to dark theme", dark: "Switch to light theme" } : { light: "Ganti ke tema gelap", dark: "Ganti ke tema terang" })
  })

  it("shows the other language as its code, named in full", () => {
    const tag = tagsOf(bar).find((x) => kind(x) === "language")!
    const code = lang === "en" ? "ID" : "EN"
    expect(tag).toContain(`aria-label="${code}, ${lang === "en" ? "Bahasa Indonesia" : "English"}"`)
    expect(tag).toContain(`lang="${code.toLowerCase()}"`)
    expect(bar).toContain(`<span class="ef-header-tools__code" aria-hidden="true">${code}</span>`)
  })

  it("starts with the skip link to the main content", () => {
    const first = /<(a|button|input|select|textarea)\b[^>]*>([^<]*)/.exec(markup)!
    expect(first[0]).toContain('href="#main" class="ef-skip')
    expect(first[2]).toBe(lang === "en" ? "Skip to content" : "Lewati ke konten")
    expect(markup.indexOf('class="ef-skip')).toBeLessThan(markup.indexOf("<header"))
    expect(markup).toContain('<main id="main"')
  })
})

describe("the titles of the not-found pages", () => {
  it.each([NOT_FOUND_TITLE, NOT_FOUND_TITLE_ID])("follow the pattern of every page (%s)", (title) => {
    expect(title).toMatch(/^[^·|]*[^·|\s] · Kongkow$/)
  })
})

describe.each(LANGS)("the headline of the docs page in the structured data (%s)", (lang) => {
  it("is the page's title without the site's name", () => {
    const graph = JSON.parse(jsonLd("docs", lang))["@graph"] as { "@type": string; headline?: string }[]
    const headline = graph.find((x) => x["@type"] === "TechArticle")?.headline
    expect(headline).toBe(lang === "en" ? "Docs: first commands and guides" : "Dokumentasi: perintah pertama dan panduan")
  })
})
