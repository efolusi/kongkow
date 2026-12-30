import { expect, test } from "@playwright/test"
import { SITE_PAGES } from "../lib/site/render.js"
import { open } from "./helpers"

// Kind 6, accessibility: axe on every site page, English and Indonesian, in light and dark (the two projects of
// playwright.config.ts). A serious or critical violation fails. The page list is SITE_PAGES of lib/site/render.js.
//
// This needs the dev dependency @axe-core/playwright, which is not installed yet. Until it is added the tests
// skip with that reason (only when the package is missing), so the rest of the browser suite stays green; once it is added they run.

const PATHS = ["en", "id"].flatMap((lang) => SITE_PAGES.map((p) => `/${lang}${p === "index" ? "" : `/${p}`}`))

// a string variable, so neither the type check nor the bundler needs the package before it is installed
const AXE = "@axe-core/playwright"

for (const path of PATHS) {
  test(`axe: no serious or critical violation on ${path}`, async ({ page }) => {
    let AxeBuilder
    try {
      AxeBuilder = (await import(AXE)).default
    } catch (err) {
      // only a missing package skips; any other import error fails
      const e = err as { code?: string; message?: string }
      const missing = (e.code === "ERR_MODULE_NOT_FOUND" || e.code === "MODULE_NOT_FOUND") && String(e.message).includes(AXE)
      if (!missing) throw err
      test.skip(true, `${AXE} is not installed`)
      return
    }
    await open(page, path, 1440)
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
    const bad = result.violations
      .filter((v: { impact?: string }) => v.impact === "serious" || v.impact === "critical")
      .map((v: { id: string; impact?: string; nodes: { target: unknown }[] }) => `${v.impact} ${v.id}: ${v.nodes.map((n) => JSON.stringify(n.target)).join(", ")}`)
    expect(bad, bad.join("\n")).toEqual([])
  })
}
