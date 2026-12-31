import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { CAVEAT, T, UNPROVEN } from "../lib/site/design/copy.js"
import { R2 } from "../lib/site/design/home2.js"
import { WORDS } from "../lib/site/design/scenes.js"
import { parseInline } from "../lib/legal/base/legal-inline.js"
import { BASE } from "../lib/legal/part"
import { LANGS } from "../lib/site/words"
import { LISTED, html, readText } from "./site-helpers"

/**
 * The site shows Kongkow as the product it is. Its text never calls a part of
 * itself a sample, an example or a placeholder, and never hedges with "early",
 * "beta" or "planned"; something not built yet is "Coming soon" / "Segera hadir".
 * Where the reader must know something, it says it plainly ("Dates and IDs
 * differ on your machine").
 *
 * Checked in three places, so a word cannot slip in through any one of them:
 * the files that hold the words, every page of the sitemap as the site renders it, and every
 * page of `next build` (.next/server/app). The last needs a build: without one it
 * is skipped, and CI runs this file again after the build with
 * KONGKOW_REQUIRE_BUILD=1, which turns the skip into a failure.
 *
 * One exception: the base legal text in lib/legal/base is a copy this site may
 * not edit, and it uses "for example" and "belum" in their plain sense (not
 * about the product). A word counts as the base's only where the words around
 * it are base text too; the same word in the Kongkow part still fails.
 *
 * One more: the words of the v1.2.0 release notes on its four new networks, which "have not yet posted to a real
 * account" (copy.js UNPROVEN). That is the state of their proof, said where they are offered; "not yet" and "belum"
 * pass only inside that phrase, and the test below holds the phrase to every page that offers them.
 */

// "belum" (not yet) and "sketch" / "sketsa" hedge the product's state; no page uses them honestly today, so none is allowed.
// The design sweep (round 2 faults.md) added "preview", "not yet", "direncanakan" and "sedang diuji".
const BANNED = /\b(samples?|examples?|placeholders?|early|beta|planned|sketch\w*|not (?:yet )?built|contoh\w*|pengganti\w*|sketsa\w*|belum|direncanakan|sedang diuji)\b/gi
// "preview" and "not yet" are checked in what a reader gets (the copy and the pages); source comments use "preview" for preview deployments.
const SWEEP = /\b(previews?|not yet)\b/gi

/** Every string leaf of a value. */
const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : []

const squash = (text: string) => text.replace(/\s+/g, "").toLowerCase()

/** The base legal text as a page shows it (link labels, not their markup), without spaces. */
const BASE_TEXT = squash(
  LANGS.flatMap((lang) => strings(BASE[lang]))
    .map((s) => parseInline(s, "en").map((p) => p.text).join(""))
    .join("\n"),
)

/** Whether the word at `at` stands inside the release notes' phrase on the four new networks. */
const inUnproven = (text: string, at: number, length: number) =>
  Object.values(UNPROVEN).some((phrase) => {
    const from = text.lastIndexOf(phrase, at)
    return from !== -1 && at + length <= from + phrase.length
  })

/** Each banned word in a text that is not part of the base legal text, with the words around it. */
function hits(where: string, text: string, words: RegExp = BANNED): string[] {
  return [...text.matchAll(words)]
    .filter((m) => {
      const at = m.index ?? 0
      return !BASE_TEXT.includes(squash(text.slice(Math.max(0, at - 16), at + m[0].length + 16))) && !inUnproven(text, at, m[0].length)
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

const pageText = readText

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

  it("lets 'not yet' and 'belum' through only inside the release notes' phrase on the four new networks", () => {
    expect(hits("t", "they have not yet posted to a real account.", SWEEP)).toEqual([])
    expect(hits("t", "keempatnya belum pernah mengirim ke akun asli.")).toEqual([])
    expect(hits("t", "Threads is not yet live; they have not yet posted to a real account.", SWEEP)).toHaveLength(1)
    expect(hits("t", "Fitur ini belum ada; keempatnya belum pernah mengirim ke akun asli.")).toHaveLength(1)
  })

  it("are free of hedging words in the copy, in English and Indonesian", () => {
    const words = LANGS.flatMap((lang) => [...strings(T[lang]), ...strings(R2[lang]), ...strings(WORDS[lang])].flatMap((text) => [...hits(`copy ${lang}`, text), ...hits(`copy ${lang}`, text, SWEEP)]))
    expect(words).toEqual([])
  })

  it("are free of hedging words in every file that holds the words", () => {
    // lib/legal/base is a copy this site may not edit; its words are checked where a page shows them
    const sources = [...files("lib", /\.(tsx?|js)$/).filter((f) => !f.startsWith("lib/legal/base/")), ...files("app", /\.tsx?$/), ...files("components", /\.tsx?$/)]
    expect(sources.length).toBeGreaterThan(20)
    expect(sources.flatMap((file) => hits(file, readFileSync(file, "utf8")))).toEqual([])
  })

  it.each(LISTED)("are free of hedging words on the rendered %s page (%s)", (page, lang) => {
    const text = pageText(html(page, lang))
    expect(text.length).toBeGreaterThan(1500)
    expect([...hits(`${page} ${lang}`, text), ...hits(`${page} ${lang}`, text, SWEEP)]).toEqual([])
  })

  const built = files(".next/server/app", /\.html$/)
  const required = process.env.KONGKOW_REQUIRE_BUILD === "1"

  it.runIf(required || built.length > 0)("are free of hedging words on every built page", () => {
    // Every page in both languages is prerendered; fewer means the build is not the one that ships.
    expect(built.some((f) => f.endsWith("/en.html"))).toBe(true)
    expect(built.some((f) => f.endsWith("/id.html"))).toBe(true)
    expect(built.length).toBeGreaterThanOrEqual(18)
    expect(built.flatMap((file) => hits(file, pageText(readFileSync(file, "utf8"))))).toEqual([])
  })
})

/**
 * The Indonesian pages use the word the reader says for a thing: file, folder,
 * browser, backup, restore, offline, server, database, podcast and error, not
 * the coined forms. The legal pages are left out: their text changes only with
 * a new legal version. A notice keeps "pemberitahuan"; that is not a fault.
 */
const ID_FAULTS = /\b(berkas|map|peramban|penjelajah|cadangan|bekap|pulihkan|restor|luring|peladen|basis data|pangkalan data|siniar|galat)\b/gi
const LEGAL_PAGES = new Set(["terms", "privacy", "data-deletion"])

describe("Indonesian words", () => {
  it.each(LISTED.filter(([page, lang]) => lang === "id" && !LEGAL_PAGES.has(page)))("%s (%s) uses no coined form", (page, lang) => {
    const text = readText(html(page, lang))
    expect([...text.matchAll(ID_FAULTS)].map((m) => text.slice(Math.max(0, (m.index ?? 0) - 30), (m.index ?? 0) + 30))).toEqual([])
  })
})

// The vault's limit stands where the vault is offered: the key is a file beside the store, so a program that runs
// as the same user (an AI agent too) can read both. Same sentence on the home page and on the docs cards for
// credentials and security, in both languages.
const VAULT_LIMIT = {
  en: "By default the vault key is a file beside it, so keep no real token here on a computer where an AI agent runs as your user.",
  id: "Secara bawaan, kunci brankas berupa file di sampingnya, jadi jangan simpan token asli di sini pada komputer tempat agen AI berjalan sebagai pengguna Anda.",
} as const

describe("the vault's limit", () => {
  it.each(LANGS)("is said once on the home page and twice on the docs page (%s)", (lang) => {
    const count = (page: "index" | "docs") => readText(html(page, lang)).split(VAULT_LIMIT[lang]).length - 1
    expect(count("index")).toBe(1)
    expect(count("docs")).toBe(2)
  })
})

// The FAQ on agents says how far its stops go: Kongkow knows an agent only by the variables its tool sets, as the
// CLI's README says. Both languages, in the answer itself and on the rendered home page.
const AGENT_LIMIT = {
  en: "Kongkow knows an agent only by the variables its tool sets: a program that leaves them out counts as a person, so these stops catch the mistakes of an agent that announces itself.",
  id: "Kongkow mengenali agen hanya dari variabel yang diatur oleh alatnya: program tanpa variabel itu dianggap manusia, jadi penghentian ini menangkap kesalahan agen yang menyebut dirinya agen.",
} as const

// The home page says the same limit in its token list, without the FAQ's reference to the stops.
const AGENT_HOME = {
  en: "Kongkow knows an AI agent only by the variables its tool sets: a program that leaves them out counts as a person.",
  id: "Kongkow mengenali agen AI hanya dari variabel yang diatur oleh alatnya: program tanpa variabel itu dianggap manusia.",
} as const

describe("the agent stops' limit", () => {
  it.each(LANGS)("ends the FAQ answer about agents, and the home page says it (%s)", (lang) => {
    const answer = T[lang].home.faq.find((qa) => String(qa[1]).includes("NEEDS_PERSON"))?.[1] ?? ""
    expect(answer.endsWith(AGENT_LIMIT[lang])).toBe(true)
    expect(readText(html("index", lang))).toContain(AGENT_HOME[lang])
  })
})

// The four networks new in v1.2.0 are offered with the release notes' words on their proof (CHANGELOG, "Not proven
// live yet"), in each place that offers them, in both languages: a page description, the hero or a card is read
// alone, so the phrase elsewhere on the page is not enough. llms.txt is held in test/site-pages.test.ts.
describe.each(LANGS)("the proof of the four new networks (%s)", (lang) => {
  const t = T[lang], r = R2[lang]
  const PLACES: Array<[string, string]> = [
    ["home page description", t.meta.index[1]],
    ["hero", r.hero.sub],
    ["channel grid", r.grid.lede],
    ["number band, under its heading", r.number.note],
    ["channel table", r.matrix.lede],
    ["pricing list", r.pricing.cliPoints[0]],
    ["compare table", t.compare.rows.find((row: string[]) => row[0] === (lang === "en" ? "Networks" : "Jaringan"))?.[3] ?? ""],
    ["compare fits-when card", t.compare.fit[0].items[0]],
    ["docs channels card", t.docs.cards.find((c: { icon: string }) => c.icon === "send")?.body ?? ""],
  ]

  it.each(PLACES)("is said in the %s", (_where, text) => {
    expect(text).toContain(UNPROVEN[lang])
  })

  it("is said in every text that lists them, wherever it stands", () => {
    // the number band's heading lists them, and its note right under it says the phrase (held above)
    const lists = [...strings(T[lang]), ...strings(R2[lang])].filter((s) => /Threads, LinkedIn/.test(s) && s !== r.number.line)
    expect(lists.length).toBeGreaterThan(5)
    for (const s of lists) expect(s, s).toContain(UNPROVEN[lang])
  })

  it.each(LISTED.filter(([page, l]) => l === lang && !["terms", "privacy", "data-deletion"].includes(page)))("is on the %s page wherever it names them", (page) => {
    const text = readText(html(page, lang)).replace(/\s+/g, " ")
    if (/\b(Threads|LinkedIn|Facebook|Instagram)\b/.test(text)) expect(text).toContain(UNPROVEN[lang])
    expect(CAVEAT[lang]).toContain(UNPROVEN[lang])
  })
})
