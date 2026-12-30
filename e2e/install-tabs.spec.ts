import { expect, test } from "@playwright/test"
import { open } from "./helpers"

// The install tabs on a phone: the row scrolls sideways, so a tab reached with the arrow keys is scrolled fully
// into its row, and its focus ring (drawn inside the tab) is never cut by the row's edge. The config runs it in
// light and in dark.

// The download page lists the ways to install once, without tabs; the closing band of pricing, compare and docs
// still holds the tab box.
for (const path of ["/en/pricing", "/id/pricing"]) {
  test(`every install tab of ${path} reached by arrow keys is whole inside its row at 390`, async ({ page }) => {
    await open(page, path, 390)
    const tabs = page.locator('.install-tabs [role="tab"]')
    const count = await tabs.count()
    expect(count).toBeGreaterThan(1)
    await page.keyboard.press("Tab") // keyboard mode, so the ring shows
    await tabs.first().focus()
    for (let i = 0; i < count; i++) {
      if (i) await page.keyboard.press("ArrowRight")
      const r = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        const tab = el.getBoundingClientRect()
        const row = (el.closest('[role="tablist"]') as HTMLElement).getBoundingClientRect()
        return { name: el.textContent, ring: el.matches(":focus-visible"), left: tab.left - row.left, right: row.right - tab.right }
      })
      expect(r.ring, r.name ?? "").toBe(true)
      expect(r.left, r.name ?? "").toBeGreaterThanOrEqual(0)
      expect(r.right, r.name ?? "").toBeGreaterThanOrEqual(0)
    }
  })
}
