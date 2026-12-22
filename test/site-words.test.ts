import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LandingPage } from "../components/features/landing/landing-page"
import { COPY, LANGS } from "../lib/landing/copy"

/**
 * The site shows Kongkow as the product it is. Its text never calls a part of
 * itself a sample, an example or a placeholder, and never hedges with "early",
 * "beta" or "planned"; something not built yet is "Coming soon" / "Segera hadir".
 * Where the reader must know something, it says it plainly ("Dates and IDs
 * differ on your machine").
 *
 * Checked in three places, so a word cannot slip in through any one of them:
 * the files that hold the words, the landing page as React renders it, and every
 * page of `next build` (.next/server/app). The last needs a build: without one it
 * is skipped, and CI runs this file again after the build with
 * KONGKOW_REQUIRE_BUILD=1, which turns the skip into a failure.
 */

// "belum" (not yet) and "sketch" / "sketsa" hedge the product's state; no page uses them honestly today, so none is allowed.
const BANNED = /\b(samples?|examples?|placeholders?|early|beta|planned|sketch\w*|not (?:yet )?built|contoh\w*|pengganti\w*|sketsa\w*|belum)\b/gi

/** Each banned word in a text, with the words around it. */
function hits(where: string, text: string): string[] {
  return [...text.matchAll(BANNED)].map((m) => `${where}: "${text.slice(Math.max(0, (m.index ?? 0) - 40), (m.index ?? 0) + m[0].length + 20).replace(/\s+/g, " ")}"`)
}

function files(dir: string, ext: RegExp): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return files(path, ext)
    return ext.test(entry.name) ? [path] : []
  })
}

/** Every string leaf of a value. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === "object") return Object.values(value).flatMap(strings)
  return []
}

/** The words a person or a screen reader gets from an HTML page: text and the attributes that are read out. */
function pageText(html: string): string {
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
  const read = [...body.matchAll(/\s(?:aria-label|alt|title|content|placeholder)="([^"]*)"/gi)].map((m) => m[1])
  return `${body.replace(/<[^>]+>/g, " ")} ${read.join(" ")}`.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&")
}

describe("the words the site shows", () => {
  it("the check finds a banned word, in either language", () => {
    expect(hits("t", "Every example below runs")).toHaveLength(1)
    expect(hits("t", "ID pada contoh hanyalah pengganti")).toHaveLength(2)
    expect(hits("t", "the date is only a Sample")).toHaveLength(1)
    expect(hits("t", "Ideas are only sketched; sync is not built yet")).toHaveLength(2)
    expect(hits("t", "baru sebatas sketsa, belum ada")).toHaveLength(2)
    expect(hits("page", pageText('<input placeholder="an example">'))).toHaveLength(1)
    expect(hits("t", "Dates and IDs differ on your machine. Segera hadir.")).toEqual([])
  })

  it("are free of hedging words in the copy, in English and Indonesian", () => {
    expect(LANGS.flatMap((lang) => strings(COPY[lang]).flatMap((text) => hits(`COPY.${lang}`, text)))).toEqual([])
  })

  it("are free of hedging words in every file that holds the words", () => {
    const sources = [
      ...files("lib", /\.tsx?$/),
      ...files("app", /\.tsx?$/),
      ...files("components", /\.tsx?$/),
      ...files("content", /\.mdx?$/),
    ]
    expect(sources.length).toBeGreaterThan(20)
    expect(sources.flatMap((file) => hits(file, readFileSync(file, "utf8")))).toEqual([])
  })

  it.each(LANGS)("are free of hedging words on the rendered landing page (%s)", (lang) => {
    const html = renderToStaticMarkup(createElement(LandingPage, { lang }))
    expect(pageText(html).length).toBeGreaterThan(3000)
    expect(hits(lang, pageText(html))).toEqual([])
  })

  const built = files(".next/server/app", /\.html$/)
  const required = process.env.KONGKOW_REQUIRE_BUILD === "1"

  it.runIf(required || built.length > 0)("are free of hedging words on every built page", () => {
    // Both home pages and the legal pages are prerendered; fewer means the build is not the one that ships.
    expect(built.some((f) => f.endsWith("index.html"))).toBe(true)
    expect(built.some((f) => f.endsWith("id.html"))).toBe(true)
    expect(built.length).toBeGreaterThanOrEqual(7)
    expect(built.flatMap((file) => hits(file, pageText(readFileSync(file, "utf8"))))).toEqual([])
  })
})
