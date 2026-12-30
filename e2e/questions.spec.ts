import { expect, test } from "@playwright/test"
import { WIDTHS, open } from "./helpers"

// The questions list runs the full content column: its left edge on the section title's, its right edge on the
// column's right edge; every chevron has the same right inset.
for (const path of ["/en/pricing", "/id/pricing"]) for (const width of WIDTHS) {
  test(`questions ${path} ${width}`, async ({ page }) => {
    await open(page, path, width)
    const q = await page.evaluate(() => {
      const t10 = (n: number) => Math.round(n * 10) / 10
      const f = document.querySelector("main .faq")
      if (!f) return null
      const wrap = f.closest(".wrap")!, title = f.closest("section")!.querySelector("h2")!
      const cs = getComputedStyle(wrap), wr = wrap.getBoundingClientRect(), fr = f.getBoundingClientRect()
      const colL = wr.left + parseFloat(cs.paddingLeft), colR = wr.right - parseFloat(cs.paddingRight)
      const chev = [...f.querySelectorAll("summary svg")].map((v) => t10(fr.right - v.getBoundingClientRect().right))
      return { left: t10(fr.left - title.getBoundingClientRect().left), right: t10(colR - fr.right), colLeft: t10(fr.left - colL), chevInsets: [...new Set(chev)] }
    })
    expect(q, "the questions list").not.toBeNull()
    expect(Math.abs(q!.left), "left on the title").toBeLessThanOrEqual(1)
    expect(Math.abs(q!.colLeft), "left on the column").toBeLessThanOrEqual(1)
    expect(Math.abs(q!.right), "right on the column").toBeLessThanOrEqual(1)
    expect(q!.chevInsets.length, `chevron insets ${q!.chevInsets.join(",")}`).toBeLessThanOrEqual(1)
  })
}
