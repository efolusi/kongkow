import { describe, expect, it } from "vitest"
import { CONTACT_EMAIL, SITE_HOST } from "../lib/addresses"
import { BASE_IDS, type LegalBlock, type LegalPart } from "../lib/legal/part"
import * as en from "../lib/legal/part-en"
import * as id from "../lib/legal/part-id"

const DOCS = ["terms", "privacy"] as const
const part = (lang: typeof en, doc: (typeof DOCS)[number]): LegalPart => (doc === "terms" ? lang.termsPart : lang.privacyPart)

function strings(blocks: LegalBlock[]): string[] {
  return blocks.flatMap((b) => {
    if (typeof b === "string") return [b]
    if ("ul" in b) return b.ul
    if ("table" in b) return [...b.table.head, ...b.table.rows.flat()]
    return [b.h3]
  })
}
const text = (p: LegalPart) => [...strings(p.scope), ...p.sections.flatMap((s) => [s.head, ...strings(s.blocks)])]
const anchors = (p: LegalPart) => text(p).flatMap((s) => [...s.matchAll(/\]\(#([a-z0-9-]+)\)/g)].map((m) => m[1]))

// The facts a sentence may not lose or change in one language only.
const FACTS = ["~/.kongkow", "Telegram", "Mastodon", "Bluesky", "AGPL-3.0", "Cloudflare", CONTACT_EMAIL, SITE_HOST]

describe.each(DOCS)("the Kongkow part of %s", (doc) => {
  const e = part(en, doc)
  const i = part(id, doc)

  it("has the same section ids in English and Indonesian, in the same order", () => {
    expect(i.sections.map((s) => s.id)).toEqual(e.sections.map((s) => s.id))
  })

  it("uses no section id of the base text", () => {
    const own = e.sections.map((s) => s.id)
    expect(own.filter((x) => (BASE_IDS[doc] as readonly string[]).includes(x))).toEqual([])
    expect(new Set(own).size).toBe(own.length)
  })

  it.each([["English", e], ["Indonesian", i]] as const)("links only to sections that exist (%s)", (_, p) => {
    const known = [...BASE_IDS[doc], ...p.sections.map((s) => s.id)] as string[]
    expect(anchors(p).filter((a) => !known.includes(a))).toEqual([])
  })

  it("links to the same sections in both languages", () => {
    expect(anchors(i)).toEqual(anchors(e))
  })

  it("names the same facts in both languages", () => {
    const has = (p: LegalPart) => FACTS.filter((f) => text(p).join("\n").includes(f))
    expect(has(i)).toEqual(has(e))
  })

  it("has no long dash", () => {
    expect([...text(e), ...text(i)].filter((s) => /[\u2013\u2014]/.test(s))).toEqual([])
  })
})

describe("the Kongkow part, what it must say", () => {
  it("names every fact somewhere", () => {
    const all = [...text(en.termsPart), ...text(en.privacyPart)].join("\n")
    expect(FACTS.filter((f) => !all.includes(f))).toEqual([])
  })

  it("promises no bounty and asks for private reports", () => {
    const reports = en.termsPart.sections.find((s) => s.id === "reports")
    expect(strings(reports?.blocks ?? []).join(" ")).toMatch(/privately.*no paid bug bounty/s)
  })

  it("serves the Indonesian pages under /id", () => {
    expect(id.termsPart.links).toEqual({ terms: "/id/terms", privacy: "/id/privacy" })
    expect(en.termsPart.links).toEqual({ terms: "/terms", privacy: "/privacy" })
  })
})
