import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// The unit suite has no browser, so it cannot measure. The rules below were measured in
// headless Chromium at 320, 390 and 1440 px in both languages and themes (see the pull
// request); this test pins them so they are not dropped by accident.
const css = readFileSync("components/features/landing/landing.css", "utf8")

/** The declarations of the first rule whose selector list is exactly `selector`. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const m = new RegExp(`(^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css)
  expect(m, `no rule for ${selector}`).not.toBeNull()
  return m?.[2] ?? ""
}

describe("a terminal box", () => {
  it("keeps every command and output line whole, so a wrapped part never reads as a new line", () => {
    expect(rule(".kk-cmd, .kk-out")).toMatch(/white-space:\s*pre;/)
  })

  it("scrolls sideways inside itself, with a shade at the edge while a line runs on", () => {
    const term = rule(".kk-term")
    expect(term).toMatch(/overflow-x:\s*auto/)
    expect(term).toMatch(/no-repeat local/)
    expect(term).toMatch(/no-repeat scroll/)
  })
})

describe("tap targets", () => {
  it.each([".kk-iconbtn", ".kk-lang", ".kk-nav a", ".kk-foot__links a", ".kk-brand"])("%s is at least 44 px tall", (selector) => {
    expect(rule(selector)).toMatch(/(min-)?height:\s*44px/)
  })

  it("buttons are at least 48 px tall", () => {
    expect(rule(".kk-btn")).toMatch(/min-height:\s*48px/)
  })
})

describe("control edges", () => {
  it("use a tone that reaches 3:1 on the page in both themes", () => {
    expect(css).toMatch(/--kk-control-edge:\s*var\(--text-muted\)/)
    expect(rule("a.kk-btn--quiet, a.kk-btn--quiet:hover")).toMatch(/border-color:\s*var\(--kk-control-edge\)/)
  })
})
