import { describe, expect, it } from "vitest"
import { CONTACT_EMAIL, SECURITY_EMAIL, SITE_HOST } from "../lib/addresses"
import { BASE_HEADS, BASE_IDS, type LegalBlock, type LegalPart, type LegalSection } from "../lib/legal/part"
import * as en from "../lib/legal/part-en"
import * as id from "../lib/legal/part-id"

const DOCS = ["terms", "privacy"] as const
type Doc = (typeof DOCS)[number]
const part = (lang: typeof en, doc: Doc): LegalPart => (doc === "terms" ? lang.termsPart : lang.privacyPart)

function strings(blocks: LegalBlock[]): string[] {
  return blocks.flatMap((b) => {
    if (typeof b === "string") return [b]
    if ("ul" in b) return b.ul
    if ("table" in b) return [...b.table.head, ...b.table.rows.flat()]
    return [b.h3]
  })
}
const text = (p: LegalPart) => [...strings(p.scope), ...p.sections.flatMap((s) => [s.head, ...strings(s.blocks)])]
const links = (p: LegalPart) => text(p).flatMap((s) => [...s.matchAll(/\[([^\]]+)\]\(#([a-z0-9-]+)\)/g)].map((m) => ({ label: m[1], to: m[2] })))
const section = (p: LegalPart, sid: string): LegalSection => {
  const found = p.sections.find((s) => s.id === sid)
  if (!found) throw new Error(`no section ${sid}`)
  return found
}

// Names and literals a sentence may not lose or change in one language only.
const FACTS = ["~/.kongkow", "KONGKOW_HOME", "Telegram", "Mastodon", "Bluesky", "AGPL-3.0", "Cloudflare", CONTACT_EMAIL, SECURITY_EMAIL, SITE_HOST]

// The same statement in both languages, in the same section. A sentence
// that loses its "no" in one language fails here.
const PAIRS: { doc: Doc; section: string; en: string; id: string }[] = [
  { doc: "terms", section: "kongkow", en: "We run no Kongkow service for you", id: "Kami tidak menjalankan layanan Kongkow untuk Anda" },
  { doc: "terms", section: "kongkow", en: "you need no account with us", id: "Anda tidak memerlukan akun di kami" },
  { doc: "terms", section: "kongkow", en: "only to the destinations you name", id: "hanya ke tujuan yang Anda sebut" },
  { doc: "terms", section: "networks", en: "only while the Kongkow scheduler runs on your device", id: "hanya terbit selama penjadwal Kongkow berjalan di perangkat Anda" },
  { doc: "terms", section: "networks", en: "We do not promise that a network accepts a post", id: "Kami tidak menjanjikan bahwa sebuah jejaring menerima kiriman" },
  { doc: "terms", section: "site", en: "no sign-in, no form and no payment", id: "tidak punya halaman masuk, formulir, atau pembayaran" },
  { doc: "terms", section: "reports", en: "We run no paid bug bounty", id: "Kami tidak menjalankan program hadiah temuan celah" },
  { doc: "privacy", section: "kongkow", en: "We receive none of the data it handles", id: "Kami tidak menerima data apa pun yang ditanganinya" },
  { doc: "privacy", section: "kongkow", en: "Kongkow sends no usage data", id: "Kongkow tidak mengirim data pemakaian" },
  { doc: "privacy", section: "kongkow", en: "The key of that vault stays on your device", id: "Kunci brankas itu tetap berada di perangkat Anda" },
  { doc: "privacy", section: "networks", en: "We take no part in it", id: "Kami tidak terlibat di dalamnya" },
  { doc: "privacy", section: "deletion", en: "Legal basis: legitimate interests", id: "Dasar pemrosesan: kepentingan yang sah" },
  { doc: "privacy", section: "site", en: "sets at most two cookies of its own", id: "memasang paling banyak dua cookie sendiri" },
  { doc: "privacy", section: "site", en: "every page you open writes it", id: "setiap halaman yang Anda buka menulisnya" },
  { doc: "privacy", section: "site", en: "this website follows a theme you chose on one of them until you choose one here", id: "situs web ini mengikuti tema yang Anda pilih di salah satunya sampai Anda memilih tema di sini" },
  { doc: "privacy", section: "site", en: "Web Analytics sets no cookie", id: "Web Analytics tidak memasang cookie" },
  { doc: "privacy", section: "site", en: "for at most 7 days", id: "paling lama 7 hari" },
  { doc: "privacy", section: "site", en: "Cloudflare can set cookies of its own", id: "Cloudflare dapat memasang cookie miliknya sendiri" },
  { doc: "privacy", section: "site", en: "Legal basis: legitimate interests", id: "Dasar pemrosesan: kepentingan yang sah" },
  { doc: "privacy", section: "site", en: "we keep no other copy", id: "kami tidak menyimpan salinan lain" },
  { doc: "privacy", section: "networks", en: "Images go to Mastodon and Bluesky", id: "Gambar dikirim ke Mastodon dan Bluesky" },
  { doc: "privacy", section: "kongkow", en: "stored encrypted", id: "disimpan terenkripsi" },
  { doc: "privacy", section: "kongkow", en: "contacts a network only to", id: "menghubungi sebuah jejaring hanya untuk" },
  { doc: "privacy", section: "site", en: "sends them to us with each request", id: "mengirimkannya kepada kami pada setiap permintaan" },
  { doc: "terms", section: "reports", en: "privately with the details", id: "secara pribadi beserta rinciannya" },
]

describe.each(DOCS)("the Kongkow part of %s", (doc) => {
  const e = part(en, doc)
  const i = part(id, doc)

  it("has the same sections in English and Indonesian, with the same number of blocks", () => {
    const shape = (p: LegalPart) => p.sections.map((s) => [s.id, s.blocks.length])
    expect(shape(i)).toEqual(shape(e))
    expect(i.scope.length).toBe(e.scope.length)
  })

  it("uses no section id of the base text", () => {
    const own = e.sections.map((s) => s.id)
    expect(own.filter((x) => (BASE_IDS[doc] as readonly string[]).includes(x))).toEqual([])
    expect(new Set(own).size).toBe(own.length)
  })

  it.each([["en", e], ["id", i]] as const)("links only to sections that exist, by their own head (%s)", (lang, p) => {
    const heads: Record<string, string> = { ...BASE_HEADS[lang][doc], ...Object.fromEntries(p.sections.map((s) => [s.id, s.head])) }
    expect(links(p).filter((l) => heads[l.to] !== l.label)).toEqual([])
  })

  it("links to the same sections in both languages", () => {
    expect(links(i).map((l) => l.to)).toEqual(links(e).map((l) => l.to))
  })

  it("names the same facts in the same sections in both languages", () => {
    const where = (p: LegalPart) => p.sections.map((s) => [s.id, FACTS.filter((f) => strings(s.blocks).join("\n").includes(f))])
    expect(where(i)).toEqual(where(e))
  })

  it("has no long dash", () => {
    expect([...text(e), ...text(i)].filter((s) => /[\u2013\u2014]/.test(s))).toEqual([])
  })
})

describe("the Kongkow part, what it must say", () => {
  it.each(PAIRS)("$doc, $section: $en", (pair) => {
    const body = (lang: typeof en) => strings(section(part(lang, pair.doc), pair.section).blocks).join("\n")
    expect(body(en)).toContain(pair.en)
    expect(body(id)).toContain(pair.id)
  })

  it("names every fact somewhere", () => {
    const all = [...text(en.termsPart), ...text(en.privacyPart)].join("\n")
    expect(FACTS.filter((f) => !all.includes(f))).toEqual([])
  })

  it("names no retired hosted service and no account with us (none of its data is left)", () => {
    for (const lang of [en, id]) {
      const all = [...text(lang.termsPart), ...text(lang.privacyPart)].join("\n")
      expect(all).not.toMatch(/retired|dihentikan|hosted service|layanan yang kami jalankan|Settings|sign in/i)
    }
  })

  it("gives the security mailbox of the base text for security reports", () => {
    for (const lang of [en, id]) {
      expect(strings(section(lang.termsPart, "reports").blocks).join("\n")).toContain(`[${SECURITY_EMAIL}](mailto:${SECURITY_EMAIL})`)
    }
  })

  it("serves English under /en and Indonesian under /id", () => {
    expect(id.termsPart.links).toEqual({ terms: "/id/terms", privacy: "/id/privacy" })
    expect(en.termsPart.links).toEqual({ terms: "/en/terms", privacy: "/en/privacy" })
  })
})
