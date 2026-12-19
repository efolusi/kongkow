import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GET as cardEn } from "../app/og/en.png/route"
import { GET as cardId } from "../app/og/id.png/route"
import { COPY, LANGS } from "../lib/landing/copy"
import { landingMetadata, siteMetadata } from "../lib/landing/metadata"
import { OgCard } from "../lib/landing/og-card"

// The address of each card is written out here on purpose: a crawler reads it from
// the page, so a rename must be a decision and not a side effect.
const CARD = { en: "/og/en.png", id: "/og/id.png" } as const

describe("the social card of a page", () => {
  it.each(LANGS)("is set for Open Graph and for Twitter on the landing page (%s)", (lang) => {
    const meta = landingMetadata(lang)
    const open = [meta.openGraph?.images].flat()
    const twitter = [meta.twitter?.images].flat()
    expect(open).toHaveLength(1)
    expect(twitter).toHaveLength(1)
    expect(open[0]).toMatchObject({ url: CARD[lang], width: 1200, height: 630 })
    expect(String((twitter[0] as { url?: string })?.url ?? twitter[0])).toBe(CARD[lang])
  })

  it("is the English card on the pages that have no language of their own", () => {
    const meta = siteMetadata("en")
    expect([meta.openGraph?.images].flat()[0]).toMatchObject({ url: CARD.en })
    expect(String([meta.twitter?.images].flat()[0])).toContain(CARD.en)
  })

  it.each(LANGS)("says the tagline of its own language (%s)", (lang) => {
    const html = renderToStaticMarkup(createElement(OgCard, { lang }))
    expect(html).toContain(COPY[lang].meta.card)
    expect(html).toContain("Kongkow")
  })

  it("is not the same text in both languages", () => {
    expect(COPY.id.meta.card).not.toBe(COPY.en.meta.card)
  })

  it.each([
    ["en", cardEn],
    ["id", cardId],
  ] as const)("is served as a PNG at its address (%s)", async (_lang, get) => {
    const res = await get()
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("image/png")
    expect((await res.arrayBuffer()).byteLength).toBeGreaterThan(1000)
  })
})
