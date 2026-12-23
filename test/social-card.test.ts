import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GET as cardEn } from "../app/og/en.png/route"
import { GET as cardId } from "../app/og/id.png/route"
import { R2 } from "../lib/site/design/home2.js"
import { pageMetadata } from "../lib/site/metadata"
import { OgCard } from "../lib/site/og-card"
import { LANGS } from "../lib/site/words"
import { LISTED } from "./site-helpers"

// The address of each card is written out here on purpose: a crawler reads it from
// the page, so a rename must be a decision and not a side effect.
const CARD = { en: "/og/en.png", id: "/og/id.png" } as const

describe("the social card of a page", () => {
  it.each(LISTED)("is set for Open Graph and for Twitter on the %s page (%s)", (page, lang) => {
    const meta = pageMetadata(page, lang)
    const open = [meta.openGraph?.images].flat()
    const twitter = [meta.twitter?.images].flat()
    expect(open).toHaveLength(1)
    expect(twitter).toHaveLength(1)
    expect(open[0]).toMatchObject({ url: CARD[lang], width: 1200, height: 630 })
    expect(String((twitter[0] as { url?: string })?.url ?? twitter[0])).toBe(CARD[lang])
  })

  it.each(LANGS)("says the home page heading of its own language, with the new logo colours (%s)", (lang) => {
    const html = renderToStaticMarkup(createElement(OgCard, { lang }))
    expect(html).toContain(R2[lang].hero.h1)
    expect(html).toContain("Kongkow")
    expect(html).toContain("#5FD27F")
    expect(html).toContain("#14120D")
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
