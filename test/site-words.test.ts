import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LandingPage } from "../components/features/landing/landing-page"
import { LegalDocument } from "../components/features/legal/legal-document"
import { COPY, LANGS } from "../lib/landing/copy"
import { parseInline } from "../lib/legal/base/legal-inline.js"
import { BASE, LEGAL_PAGES } from "../lib/legal/part"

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
 *
 * One exception: the base legal text in lib/legal/base is a copy this site may
 * not edit, and it uses "for example" and "belum" in their plain sense (not
 * about the product). A word counts as the base's only where the words around
 * it are base text too; the same word in the Kongkow part still fails.
 */

// "belum" (not yet) and "sketch" / "sketsa" hedge the product's state; no page uses them honestly today, so none is allowed.
const BANNED = /\b(samples?|examples?|placeholders?|early|beta|planned|sketch\w*|not (?:yet )?built|contoh\w*|pengganti\w*|sketsa\w*|belum)\b/gi

/** Every string leaf of a value. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === "object") return Object.values(value).flatMap(strings)
  return []
}

const squash = (text: string) => text.replace(/\s+/g, "").toLowerCase()

/** The base legal text as a page shows it (link labels, not their markup), without spaces. */
const BASE_TEXT = squash(
  LANGS.flatMap((lang) => strings(BASE[lang]))
    .map((s) => parseInline(s, "en").map((p) => p.text).join(""))
    .join("\n"),
)

/** Each banned word in a text that is not part of the base legal text, with the words around it. */
function hits(where: string, text: string): string[] {
  return [...text.matchAll(BANNED)]
    .filter((m) => {
      const at = m.index ?? 0
      return !BASE_TEXT.includes(squash(text.slice(Math.max(0, at - 16), at + m[0].length + 16)))
    })
    .map((m) => `${where}: "${text.slice(Math.max(0, (m.index ?? 0) - 40), (m.index ?? 0) + m[0].length + 20).replace(/\s+/g, " ")}"`)
}

function files(dir: string, ext: RegExp): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return files(path, ext)
    return ext.test(entry.name) ? [path] : []
  })
}

/** The words a person or a screen reader gets from an HTML page: text and the attributes that are read out. */
function pageText(html: string): string {
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
  const read = [...body.matchAll(/\s(?:aria-label|alt|title|content|placeholder)="([^"]*)"/gi)].map((m) => m[1])
  return `${body.replace(/<[^>]+>/g, " ")} ${read.join(" ")}`.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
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

  it("lets a banned word through only inside the copied base legal text", () => {
    expect(hits("t", "Data you send us yourself, for example when you write to us, is covered by this notice.")).toEqual([])
    expect(hits("t", "Bila menurut Anda kami belum menangani data Anda")).toEqual([])
    expect(hits("t", "Kongkow, for example, is early")).toHaveLength(2)
    expect(hits("t", "Fitur ini belum ada")).toHaveLength(1)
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

  it.each(LEGAL_PAGES.flatMap((page) => LANGS.map((lang) => [page, lang] as const)))(
    "are free of hedging words on the rendered %s page (%s)",
    (page, lang) => {
      const html = renderToStaticMarkup(createElement(LegalDocument, { page, lang }))
      expect(pageText(html).length).toBeGreaterThan(1500)
      expect(hits(`${page} ${lang}`, pageText(html))).toEqual([])
    },
  )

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
