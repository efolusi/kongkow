import { expect, test, type Page } from "@playwright/test"
import { open } from "./helpers"

// No page scrolls sideways on a phone: the document is exactly as wide as the window, with the phone menu
// closed and open. The config hides scrollbars, so clientWidth is the window's width.

const PATHS = ["/en", "/id", "/en/pricing", "/en/docs"] as const

const widths = (page: Page) => page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))

for (const path of PATHS) {
  for (const width of [320, 390, 430]) {
    test(`no sideways scroll on ${path} at ${width}, menu closed and open`, async ({ page }) => {
      await open(page, path, width)
      const closed = await widths(page)
      expect(closed.client).toBe(width)
      expect(closed.scroll).toBe(closed.client)
      await page.locator(".site-header .menu-btn").click()
      await expect(page.locator("#phone-menu")).toHaveAttribute("data-open", "")
      const opened = await widths(page)
      expect(opened.scroll).toBe(opened.client)
    })
  }
}
