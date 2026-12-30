import type { Page } from "@playwright/test"

export const WIDTHS = [1440, 1024, 768, 390] as const
export const HOMES = [["en", "/en"], ["id", "/id"]] as const

// open a page at one width; the config sets the colour scheme per project and reduces motion,
// so nothing is mid-animation when it is measured
export async function open(page: Page, path: string, width: number) {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(path, { waitUntil: "load" })
  await page.evaluate(() => document.fonts.ready)
}

// a value rounded to tenths of a pixel, so subpixel noise does not count as a miss
export const tenth = (n: number) => Math.round(n * 10) / 10
