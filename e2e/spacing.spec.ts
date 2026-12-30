import { expect, test } from "@playwright/test"
import { WIDTHS, open } from "./helpers"

// Spacing minimums: a badge right before a heading stands at least 12 px above it; a control group or badge
// right after running text stands at least 16 px below it. Wider gaps pass.
const PAGES = ["/en", "/id", "/en/download", "/en/docs", "/en/pricing", "/en/compare", "/id/download", "/id/pricing"]

for (const path of PAGES) for (const width of WIDTHS) {
  test(`spacing ${path} ${width}`, async ({ page }) => {
    await open(page, path, width)
    const gaps = await page.evaluate(() => {
      const t10 = (n: number) => Math.round(n * 10) / 10
      const out: { kind: string; want: number; got: number; where: string }[] = []
      for (const b of document.querySelectorAll("main .ef-badge")) {
        const h = b.nextElementSibling
        if (h && /^H[1-4]$/.test(h.tagName) && b.getClientRects().length) out.push({ kind: "badge>heading", want: 12, got: t10(h.getBoundingClientRect().top - b.getBoundingClientRect().bottom), where: h.textContent!.trim().slice(0, 28) })
      }
      for (const c of document.querySelectorAll("main .hero-actions, main .close-actions, main .ef-badge, main .btn-row")) {
        const p = c.previousElementSibling
        if (p && p.tagName === "P" && c.getClientRects().length) out.push({ kind: "text>control", want: 16, got: t10(c.getBoundingClientRect().top - p.getBoundingClientRect().bottom), where: p.textContent!.trim().slice(0, 28) })
      }
      return out
    })
    expect(gaps.filter((g) => g.got < g.want - 1)).toEqual([])
  })
}
