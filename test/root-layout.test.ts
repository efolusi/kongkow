import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import EnglishLayout, { metadata as englishMetadata } from "../app/(en)/layout"
import IndonesianLayout, { metadata as indonesianMetadata } from "../app/(id)/layout"
import { COPY } from "../lib/landing/copy"

// The site has two root layouts, one per language, so every page is prerendered with
// the right <html lang> and none needs a request to find it out. A page belongs to a
// layout by its folder: app/(en) and app/(id).
const render = (Layout: typeof EnglishLayout) =>
  renderToStaticMarkup(createElement(Layout, null, createElement("main", { id: "main" }, "x")))

describe("the root layouts", () => {
  it("write lang=en for the English layout", () => {
    expect(render(EnglishLayout)).toMatch(/^<html lang="en"[ >]/)
  })

  it("write lang=id for the Indonesian layout", () => {
    expect(render(IndonesianLayout)).toMatch(/^<html lang="id"[ >]/)
  })

  it("give the skip link in the language of the page", () => {
    expect(render(EnglishLayout)).toContain(`>${COPY.en.header.skipLabel}</a>`)
    expect(render(IndonesianLayout)).toContain(`>${COPY.id.header.skipLabel}</a>`)
  })

  it("describe the site in the language of the layout", () => {
    expect(englishMetadata.description).toBe(COPY.en.meta.description)
    expect(indonesianMetadata.description).toBe(COPY.id.meta.description)
  })
})

describe("the fonts of the first screen", () => {
  it("preload the body font on every page, in both layouts, and not the 200 KB display font", () => {
    // lib/fonts.ts: the display font has a size-matched stand-in, so a preload of it only slows the first paint.
    for (const Layout of [EnglishLayout, IndonesianLayout]) {
      const html = render(Layout)
      expect(html).toMatch(/<link rel="preload" href="[^"]*Figtree-Variable[^"]*\.woff2" as="font"[^>]*crossorigin/)
      expect(html).not.toMatch(/rel="preload"[^>]*BricolageGrotesque/)
    }
  })
})
