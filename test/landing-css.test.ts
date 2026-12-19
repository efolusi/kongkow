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
