import { expect, test } from "@playwright/test"
import { HOMES, WIDTHS, open } from "./helpers"

// The home channel grid: an Available tile's name, status and text share one left edge; the low Coming soon
// tiles share one gap between glyph and name and one height per row; LinkedIn shows its own mark.
for (const [lang, path] of HOMES) for (const width of WIDTHS) {
  test(`grid ${lang} ${width}`, async ({ page }) => {
    await open(page, path, width)
    const m = await page.evaluate(() => {
      const t10 = (n: number) => Math.round(n * 10) / 10
      const L = (e: Element | null) => (e ? t10(e.getBoundingClientRect().left) : null)
      const on = [...document.querySelectorAll(".on-group .tile")].map((t) => {
        const badge = t.querySelector(".ef-badge")
        return [L(t.querySelector(".tile-name")), L(badge?.querySelector("svg") ?? badge), L(t.querySelector(".tile-body"))].filter((x): x is number => x !== null)
      })
      const soon = [...document.querySelectorAll(".soon-group .tile")].map((t) => {
        const g = t.querySelector(".glyph")!.getBoundingClientRect(), n = t.querySelector(".tile-name")!.getBoundingClientRect(), r = t.getBoundingClientRect()
        return { h: t10(r.height), gap: t10(n.left - g.right), top: Math.round(r.top) }
      })
      const name = [...document.querySelectorAll(".grid-groups .tile-name")].find((n) => n.textContent === "LinkedIn")
      const link = name?.closest(".tile")?.querySelector(".glyph svg") ?? null
      return { on, soon, linkedinMark: link ? link.classList.contains("mark") : null }
    })
    expect(m.on.length).toBeGreaterThan(0)
    for (const edges of m.on) expect(Math.max(...edges) - Math.min(...edges), `left edges ${edges.join("/")}`).toBeLessThanOrEqual(1)
    const gaps = m.soon.map((t) => t.gap)
    expect(Math.max(...gaps) - Math.min(...gaps), `glyph-name gaps ${gaps.join(",")}`).toBeLessThanOrEqual(1)
    const rows: Record<number, number[]> = {}
    m.soon.forEach((t) => (rows[t.top] ??= []).push(t.h))
    for (const hs of Object.values(rows)) expect(Math.max(...hs) - Math.min(...hs), `same-row heights ${hs.join(",")}`).toBeLessThanOrEqual(1)
    expect(m.linkedinMark).toBe(true)
  })
}
