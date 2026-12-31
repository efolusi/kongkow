import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import EnglishError from "../app/(en)/error"
import IndonesianError from "../app/(id)/error"
import GlobalError from "../app/global-error"
import GlobalNotFound from "../app/global-not-found"
import nextConfig from "../next.config.mjs"

const props = { error: new Error("secret detail"), reset: () => {} }
const english = renderToStaticMarkup(createElement(EnglishError, props))
const indonesian = renderToStaticMarkup(createElement(IndonesianError, props))
const words = (markup: string) => [...markup.matchAll(/<(h1|p|button)[^>]*>([^<]+)</g)].map((m) => m[2])

describe("the error page of each language", () => {
  it("is in Indonesian under /id", () => {
    expect(words(indonesian)).toEqual([
      "Terjadi kesalahan",
      "Ada kesalahan yang tidak terduga. Coba lagi, atau muat ulang halaman ini.",
      "Coba lagi",
      "Muat ulang halaman",
    ])
  })

  it("has the same parts in both languages, and only the words differ", () => {
    const shape = (markup: string) => markup.replace(/>[^<]+</g, "><")
    expect(shape(indonesian)).toBe(shape(english))
    for (const word of words(english)) expect(indonesian).not.toContain(word)
  })

  it("never shows the text of the error", () => {
    expect(english + indonesian).not.toContain("secret detail")
  })

  it("is the same page, in a document of its own, when the layout itself fails", () => {
    const whole = renderToStaticMarkup(createElement(GlobalError, props))
    expect(whole).toMatch(/^<html lang="en" data-theme="light"[ >]/)
    expect(whole).toContain(`<body>${english}</body>`)
  })
})

// Without the flag Next ignores app/global-not-found.tsx, and an unknown address gets Next's bare page with no lang.
describe("the not-found page of an address outside both layouts", () => {
  it("is switched on in next.config.mjs", () => {
    expect(nextConfig.experimental?.globalNotFound).toBe(true)
  })

  it("is a whole document in English", () => {
    const markup = renderToStaticMarkup(createElement(GlobalNotFound))
    expect(markup).toMatch(/^<html lang="en"[ >]/)
    expect(markup).toContain("This page is not here.")
  })
})
