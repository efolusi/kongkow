import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// The unit suite has no browser; the fixes were measured in headless Chrome (the walk report). These tests pin
// the rules that make them, so they are not dropped by accident.
const site2 = readFileSync("components/features/site/site2.css", "utf8")
const globals = readFileSync("app/globals.css", "utf8")

describe("the site's styles", () => {
  it("load Meridian 2.19.0's tokens, not the restated 1.21.7 values", () => {
    expect(globals).toContain('@import "@efolusi/meridian/tokens/colors.css";')
    expect(globals).not.toMatch(/--accent:\s*#2c1709/i)
    expect(globals).not.toContain("tailwindcss")
  })

  it("leave no strip between the last dark band and the footer", () => {
    expect(site2).toContain("main:has(> section.tone-dark:last-child) + .site-footer{margin-top:0}")
  })

  it("keep the big Free inside the edge", () => {
    expect(site2).toMatch(/\.price-fig \.big\{padding-inline-end:\.06em\}/)
  })

  it("show the matrix's sideways hint at every width: its eleven columns are wider than the content", () => {
    expect(site2).toMatch(/\.matrix-hint\{display:flex/)
    expect(site2).not.toMatch(/\.matrix-hint\{display:none/)
  })
})

describe("the hero", () => {
  it("is never taller than 780px, or than the window under the 68px header", () => {
    // On a tall window an uncapped hero put the heading 800px down, with empty space above and below it.
    const rule = site2.match(/\.r2-hero\{min-height:([^;]+);/)
    expect(rule?.[1]).toBe("min(calc(100svh - 68px), 780px)")
    expect(site2).not.toMatch(/\.r2-hero\{[^}]*min-height:calc\(100s?vh/)
  })
})
