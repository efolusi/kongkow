import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// The unit suite has no browser; the fixes were measured in headless Chrome (the walk report). These tests pin
// the rules that make them, so they are not dropped by accident.
const site2 = readFileSync("components/features/site/site2.css", "utf8")
const globals = readFileSync("app/globals.css", "utf8")

describe("the site's styles", () => {
  it("load Meridian 2.21.0's tokens, not the restated 1.21.7 values", () => {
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

  it("show the channel table's sideways hint where the table scrolls: below 1280 px without the script, measured with it", () => {
    expect(site2).toMatch(/\.matrix-hint\{display:none/)
    expect(site2).toMatch(/@media \(max-width:1279px\)\{\.matrix-hint\{display:flex\}\}/)
    expect(site2).toContain('.r2-matrix[data-scrolls="yes"] .matrix-hint{display:flex}')
    expect(site2).toContain('.r2-matrix[data-scrolls="no"] .matrix-hint{display:none}')
    const script = readFileSync("components/features/site/site-behaviour.tsx", "utf8")
    expect(script).toContain("wrap.scrollWidth > wrap.clientWidth")
    expect(script).toContain("new ResizeObserver(fits)")
    expect(script).toContain("document.fonts?.ready.then(fits)")
  })
})

describe("the channel grid", () => {
  it("starts the Available status on the tile's left edge, with the name and the description", () => {
    // Meridian's badge pads its start by --space-2; in a tile it has no visible ground, so the pad read as an indent.
    expect(site2).toContain(".tile .ef-badge{padding-inline-start:0}")
  })
})

describe("the hero", () => {
  it("is never taller than 780px, or than the window under the 76px header", () => {
    // On a tall window an uncapped hero put the heading 800px down, with empty space above and below it.
    const rule = site2.match(/\.r2-hero\{min-height:([^;]+);/)
    expect(rule?.[1]).toBe("min(calc(100svh - 76px), 780px)")
    expect(site2).not.toMatch(/\.r2-hero\{[^}]*min-height:calc\(100s?vh/)
  })
})
