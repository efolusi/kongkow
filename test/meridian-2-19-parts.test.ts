import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { renderParts } from "../tools/render-parts.mjs"
import { LANGS, type Lang } from "../lib/site/words"
import { html } from "./site-helpers"

/**
 * The providers grid and the capability matrix of the home page are Meridian 2.19.0's IntegrationGrid and
 * FeatureMatrix, rendered to static markup at build time. The expected values below are written out by hand
 * from the approved page, not computed from the code that builds the parts.
 */

const section = (lang: Lang, cls: string) => {
  const page = html("index", lang)
  const at = page.indexOf(`<section class="${cls}`)
  // the parts hold sections of their own (one per group), so the page section ends where the next one starts
  const next = page.indexOf('<section class="r2-', at + 1)
  return page.slice(at, next === -1 ? undefined : next)
}
const text = (s: string) =>
  s.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()

/** Each tile of the grid, as [group heading, name, state]. */
function tiles(lang: Lang): Array<[string, string, string]> {
  const out: Array<[string, string, string]> = []
  for (const g of section(lang, "r2-grid").split('<section class="ef-integrations__group"').slice(1)) {
    const heading = text(/<h3[^>]*>([\s\S]*?)<\/h3>/.exec(g)?.[1] ?? "")
    for (const m of g.matchAll(/data-state="(\w+)"[\s\S]*?class="ef-integrations__name">([^<]*)</g))
      out.push([heading, m[2] as string, m[1] as string])
  }
  return out
}

const GRID: Record<Lang, Array<[string, string, string]>> = {
  en: [
    ["Social networks", "Telegram", "available"], ["Social networks", "Mastodon", "available"], ["Social networks", "Bluesky", "available"],
    ["Social networks", "Facebook", "soon"], ["Social networks", "Instagram", "soon"], ["Social networks", "X", "soon"],
    ["Social networks", "Threads", "soon"], ["Social networks", "LinkedIn", "soon"],
    ["Job boards", "Glints", "soon"], ["Job boards", "Jobseeker", "soon"], ["Job boards", "More job boards", "soon"],
    ["Files", "Folder", "available"],
  ],
  id: [
    ["Media sosial", "Telegram", "available"], ["Media sosial", "Mastodon", "available"], ["Media sosial", "Bluesky", "available"],
    ["Media sosial", "Facebook", "soon"], ["Media sosial", "Instagram", "soon"], ["Media sosial", "X", "soon"],
    ["Media sosial", "Threads", "soon"], ["Media sosial", "LinkedIn", "soon"],
    ["Papan lowongan", "Glints", "soon"], ["Papan lowongan", "Jobseeker", "soon"], ["Papan lowongan", "Papan lowongan lainnya", "soon"],
    ["File", "Folder", "available"],
  ],
}

/** The SVG of each tile's image mark, by provider name. */
function marks(lang: Lang): Record<string, string> {
  const out: Record<string, string> = {}
  for (const li of section(lang, "r2-grid").split("<li ").slice(1)) {
    const name = /class="ef-integrations__name">([^<]*)</.exec(li)?.[1] as string
    const src = /<img [^>]*src="data:image\/svg\+xml,([^"]*)"/.exec(li)?.[1]
    out[name] = src ? decodeURIComponent(src.replace(/&amp;/g, "&")) : "glyph"
  }
  return out
}
const BRIEFCASE_PATH = "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"

describe("the providers grid (IntegrationGrid)", () => {
  it.each(LANGS)("LinkedIn, Glints and Jobseeker show the neutral briefcase, never a brand mark (%s)", (lang) => {
    const m = marks(lang)
    for (const name of ["LinkedIn", "Glints", "Jobseeker"]) expect(m[name], name).toContain(BRIEFCASE_PATH)
    expect(Object.entries(m).filter(([, svg]) => svg.includes(BRIEFCASE_PATH)).map(([n]) => n)).toEqual(["LinkedIn", "Glints", "Jobseeker"])
  })

  it.each(LANGS)("X and Threads show their one-colour mark from marks.js (%s)", (lang) => {
    const m = marks(lang)
    expect(m.X).toContain("M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258")
    expect(m.Threads).toContain("M18.263 11.097c-.03-3.486-1.92")
    for (const name of ["X", "Threads"]) expect(m[name]).toContain("prefers-color-scheme:dark")
  })

  it.each(LANGS)("holds every provider in its group with its state: 4 available, 7 named Coming soon, more job boards (%s)", (lang) => {
    expect(tiles(lang)).toEqual(GRID[lang])
  })

  it.each(LANGS)("says Coming soon in words on each tile that is not built yet (%s)", (lang) => {
    const words = lang === "en" ? "Coming soon" : "Segera hadir"
    const grid = section(lang, "r2-grid")
    const soon = grid.split("<li ").slice(1).filter((li) => li.includes('data-state="soon"'))
    expect(soon).toHaveLength(8)
    for (const li of soon) expect(text(li)).toContain(words)
    for (const li of grid.split("<li ").slice(1).filter((li) => li.includes('data-state="available"')))
      expect(text(li)).not.toContain(words)
  })

  it("gives each provider a mark, and the image marks an empty alt beside the name", () => {
    const grid = section("en", "r2-grid")
    expect(grid.match(/class="ef-integrations__mark"/g)).toHaveLength(12)
    for (const img of grid.match(/<img [^>]*>/g) ?? []) expect(img).toContain('alt=""')
  })
})

// The capability matrix as the approved page says it: W works, S Coming soon, N not for this channel.
const COLS = ["Telegram", "Mastodon", "Bluesky", "Folder", "Facebook", "Instagram", "X", "Threads", "LinkedIn", "Glints", "Jobseeker"]
const MATRIX: Record<Lang, Array<[string, string]>> = {
  en: [["Post", "WWWWSSSSSSS"], ["Schedule", "WWWWSSSSSNN"], ["Read the feed", "SSSNSSSSSNN"], ["Check jobs", "NNNNNNNNNSS"], ["Read DMs", "SSSNSSSSSNN"], ["Reply to DMs", "SSSNSSSSSNN"]],
  id: [["Kirim", "WWWWSSSSSSS"], ["Jadwalkan", "WWWWSSSSSNN"], ["Baca linimasa", "SSSNSSSSSNN"], ["Cek lowongan", "NNNNNNNNNSS"], ["Baca pesan langsung", "SSSNSSSSSNN"], ["Balas pesan langsung", "SSSNSSSSSNN"]],
}
const WORDS: Record<Lang, Record<string, string>> = {
  en: { W: "Works", S: "Coming soon", N: "Not for this channel" },
  id: { W: "Berjalan", S: "Segera hadir", N: "Tidak untuk kanal ini" },
}

describe("the capability matrix (FeatureMatrix)", () => {
  it.each(LANGS)("keeps the eleven channels as its columns, in order (%s)", (lang) => {
    const head = /<thead>([\s\S]*?)<\/thead>/.exec(section(lang, "r2-matrix"))?.[1] ?? ""
    expect([...head.matchAll(/class="ef-matrix__name">([^<]*)</g)].map((m) => m[1])).toEqual(COLS)
  })

  it.each(LANGS)("says every cell in words, the same word as before (%s)", (lang) => {
    const body = section(lang, "r2-matrix").slice(section(lang, "r2-matrix").indexOf("<tbody"))
    const rows = [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1] as string)
    const got = rows.map((row) => {
      const name = text(/<th[^>]*scope="row"[^>]*>([\s\S]*?)<\/th>/.exec(row)?.[1] ?? "")
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => text(m[1] as string))
      return [name, cells]
    })
    expect(got).toEqual(MATRIX[lang].map(([name, code]) => [name, [...code].map((k) => WORDS[lang][k])]))
  })
})

describe("no look-alike left for the two parts", () => {
  const css = readFileSync("components/features/site/site2.css", "utf8") + readFileSync("components/features/site/site.css", "utf8")

  it.each(LANGS)("the page has none of the stand-in classes (%s)", (lang) => {
    const page = html("index", lang)
    for (const cls of ["mr-feature-grid", "mr-feature-card", "grid-group", "tiles", "tile", "glyph", "table-wrap", "matrix", "ring"])
      expect(page, cls).not.toMatch(new RegExp(`class="([^"]* )?${cls}( [^"]*)?"`))
    expect(page).toContain('class="ef-integrations"')
    expect(page).toContain('class="ef-matrix"')
  })

  it("the stylesheets have no rule for them", () => {
    for (const sel of [".grid-groups", ".grid-group", ".tiles", ".tile{", ".tile.", ".tile ", ".tile-name", ".gg0", ".matrix{", ".matrix ", ".matrix td", ".legend .ring"])
      expect(css, sel).not.toContain(sel)
  })

  it("Meridian's stylesheets for both parts are loaded", () => {
    const globals = readFileSync("app/globals.css", "utf8")
    expect(globals).toContain('@import "@efolusi/meridian/marketing/IntegrationGrid.css";')
    expect(globals).toContain('@import "@efolusi/meridian/marketing/FeatureMatrix.css";')
  })
})

describe("the build-time markup", () => {
  it("is what tools/render-parts.mjs renders now: run it after a change to the parts' words", () => {
    expect(readFileSync("lib/site/design/parts.generated.js", "utf8")).toBe(renderParts())
  })

  it("pins Meridian to exactly 2.19.0", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { dependencies: Record<string, string> }
    expect(pkg.dependencies["@efolusi/meridian"]).toBe("2.19.0")
  })
})
