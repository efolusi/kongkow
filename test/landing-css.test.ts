import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// The unit suite has no browser, so it cannot measure a button. The fit was measured in
// headless Chromium at 320, 360 and 375 px in both languages (every button inside its
// column); this test pins the rule that makes it fit, so it is not dropped by accident.
const css = readFileSync("components/features/landing/landing.css", "utf8")

/** The text between the braces of `@media (max-width: <px>px) { ... }`. */
function phoneBlock(px: number): string {
  const start = css.indexOf(`@media (max-width: ${px}px) {`)
  expect(start, `no @media (max-width: ${px}px) block`).toBeGreaterThanOrEqual(0)
  let depth = 0
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++
    if (css[i] === "}" && --depth === 0) return css.slice(css.indexOf("{", start) + 1, i)
  }
  throw new Error("unbalanced braces")
}

describe("the call-to-action buttons on a phone", () => {
  const rule = /\.kl-hero__ctas \.kl-btn\s*\{([^}]*)\}/.exec(phoneBlock(640))?.[1] ?? ""

  it("wrap their label instead of running past the column", () => {
    // `.kl` clips overflow, so a nowrap label wider than the column loses the arrow circle.
    expect(rule).toMatch(/white-space:\s*normal/)
  })

  it("grow with the label and keep 52 px as the least", () => {
    expect(rule).toMatch(/height:\s*auto/)
    expect(rule).toMatch(/min-height:\s*52px/)
  })
})

describe("the stand-in for the display font", () => {
  const globals = readFileSync("app/globals.css", "utf8")
  const faces = [...globals.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1] as string)
  const fallback = faces.filter((face) => /font-family:\s*"Bricolage Grotesque Fallback"/.test(face))

  it("is a local face scaled to Bricolage, with a bold face for the headings", () => {
    expect(fallback.length).toBe(2)
    for (const face of fallback) {
      expect(face).toMatch(/src:\s*local\("Arial/)
      expect(face).toMatch(/size-adjust:\s*\d+(\.\d+)?%/)
      expect(face).toMatch(/ascent-override:/)
    }
    expect(fallback.some((face) => /local\("Arial Bold"\)/.test(face) && /font-weight:\s*550 800/.test(face))).toBe(true)
  })

  it("comes right after Bricolage in every font stack that names it", () => {
    // Figtree is preloaded too: if it came first, it would stand in, and the heading would change its lines when Bricolage arrives.
    const stacks = [globals, css].flatMap((text) => [...text.matchAll(/(?:font-family|--font-display|--font-serif):\s*([^;}]*Bricolage Grotesque[^;}]*)/g)].map((m) => m[1] as string))
    const named = stacks.filter((stack) => !stack.trim().startsWith('"Bricolage Grotesque Fallback"'))
    expect(named.length).toBeGreaterThanOrEqual(5)
    for (const stack of named) expect(stack, stack).toMatch(/^"Bricolage Grotesque",\s*"Bricolage Grotesque Fallback",/)
  })

  it("sets --font-display after Meridian, whose h1 to h4 read it", () => {
    const root = [...globals.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1] as string)
    expect(root.some((block) => /--font-display:\s*"Bricolage Grotesque",\s*"Bricolage Grotesque Fallback"/.test(block))).toBe(true)
    expect(globals.indexOf("--font-display: \"Bricolage Grotesque\", \"Bricolage Grotesque Fallback\"")).toBeGreaterThan(globals.indexOf('@import "@efolusi/meridian/styles.css"'))
  })
})

describe("the header and the install line on a phone", () => {
  it("shows the section menu where the row of section links is hidden", () => {
    const block = phoneBlock(900)
    expect(block).toMatch(/\.kl-nav\s*\{\s*display:\s*none;/)
    expect(block).toMatch(/\.kl-menu\s*\{\s*display:\s*block;/)
  })

  it("breaks the install line only between words, never inside its address", () => {
    expect(/\.kl-code--install\s*\{([^}]*)\}/.exec(css)?.[1]).toMatch(/overflow-wrap:\s*normal/)
  })
})

describe("the copy status line", () => {
  it("is never taken out of the accessibility tree, only hidden from sight while empty", () => {
    // A role="status" region with display:none is not in the tree, and a region that appears with its text is often not read.
    for (const [, body] of css.matchAll(/\.kl-copy__status[^{]*\{([^}]*)\}/g)) {
      expect(body).not.toMatch(/display:\s*none|visibility:\s*hidden/)
    }
    expect(/\.kl-copy__status:empty\s*\{([^}]*)\}/.exec(css)?.[1]).toMatch(/clip-path:\s*inset\(50%\)/)
  })
})
