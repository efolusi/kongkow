import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { SITE_PAGES } from "../lib/site/render.js"
import { open } from "./helpers"

// Kind 6, accessibility: axe on every site page, English and Indonesian, in light and dark (the two projects of
// playwright.config.ts), at 390 and 1280 px wide. A serious or critical WCAG A or AA violation fails. The page list is SITE_PAGES of lib/site/render.js.

const PATHS = ["en", "id"].flatMap((lang) => SITE_PAGES.map((p) => `/${lang}${p === "index" ? "" : `/${p}`}`))

test("axe covers the 18 site pages", () => {
  expect(PATHS).toHaveLength(18)
})

for (const width of [390, 1280]) {
  for (const path of PATHS) {
    test(`axe: no serious or critical violation on ${path} at ${width}`, async ({ page }) => {
      await open(page, path, width)
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
      const bad = result.violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => JSON.stringify(n.target)).join(", ")}`)
      expect(bad, bad.join("\n")).toEqual([])
    })
  }
}
