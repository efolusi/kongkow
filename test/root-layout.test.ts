import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import EnglishLayout, { metadata as englishMetadata } from "../app/(en)/layout"
import IndonesianLayout, { metadata as indonesianMetadata } from "../app/(id)/layout"
import { HEAD_SCRIPT, langScript } from "../components/shared/root-document"
import { ICON_VERSION } from "../lib/site/metadata"
import { pageMeta } from "../lib/site/render"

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

  it("describe the site in the language of the layout", () => {
    expect(englishMetadata.description).toBe(pageMeta("index", "en").description)
    expect(indonesianMetadata.description).toBe(pageMeta("index", "id").description)
  })

  it("set the theme and the entrance class before the first paint", () => {
    const html = render(EnglishLayout)
    expect(html).toContain(HEAD_SCRIPT)
    expect(html.indexOf("<script>")).toBeLessThan(html.indexOf("<body"))
    const first = (stored: string | null, dark: boolean, cookie = "") => {
      let theme = ""
      const classes: string[] = []
      const root = { setAttribute: (name: string, value: string) => void (name === "data-theme" && (theme = value)), classList: { add: (c: string) => void classes.push(c) } }
      const matchMedia = () => ({ matches: dark })
      new Function("window", "document", "localStorage", "matchMedia", HEAD_SCRIPT)({ matchMedia }, { documentElement: root, cookie }, { getItem: (k: string) => (k === "efolusi-theme" ? stored : null) }, matchMedia)
      return [theme, ...classes]
    }
    // the reader's choice first, then the choice made on another efolusi.com site, then the device
    expect(first("light", true)).toEqual(["light", "m-enter"])
    expect(first("dark", false)).toEqual(["dark", "m-enter"])
    expect(first(null, false, "a=b; efolusi_theme=dark")).toEqual(["dark", "m-enter"])
    expect(first(null, true)).toEqual(["dark", "m-enter"])
    expect(first(null, false)).toEqual(["light", "m-enter"])
  })

  it("switch Meridian's fade between pages off, which the design does not have", () => {
    for (const Layout of [EnglishLayout, IndonesianLayout]) expect(render(Layout)).toMatch(/^<html [^>]*data-page-transition="off"/)
  })

  it("remember the language of the page on the reader's side, only under their own prefix", () => {
    expect(render(EnglishLayout)).toContain(langScript("en"))
    expect(render(IndonesianLayout)).toContain(langScript("id"))
    const written = (lang: "en" | "id", pathname: string) => {
      const doc = { cookie: "" }
      new Function("location", "document", langScript(lang))({ pathname }, doc)
      return doc.cookie
    }
    expect(written("en", "/en")).toBe("lang=en; Path=/; Max-Age=31536000; SameSite=Lax; Secure")
    expect(written("id", "/id/pricing")).toBe("lang=id; Path=/; Max-Age=31536000; SameSite=Lax; Secure")
    for (const [lang, path] of [["en", "/"], ["en", "/english"], ["id", "/en/pricing"], ["id", "/idx"]] as const) expect(written(lang, path), path).toBe("")
  })

  it("name the shared favicon set with its version, and the manifest", () => {
    const icons = englishMetadata.icons as { icon: Array<{ url: string; sizes?: string; type?: string }>; apple: string }
    expect(icons.icon).toEqual([
      { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: "32x32" },
      { url: `/icon.svg?v=${ICON_VERSION}`, type: "image/svg+xml" },
    ])
    expect(icons.apple).toBe(`/apple-touch-icon.png?v=${ICON_VERSION}`)
    expect(englishMetadata.manifest).toBe("/manifest.webmanifest")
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
