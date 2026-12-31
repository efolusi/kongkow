import { expect, type Page } from "@playwright/test"

export const WIDTHS = [1440, 1024, 768, 390] as const
export const HOMES = [["en", "/en"], ["id", "/id"]] as const

// open a page at one width; the config sets the colour scheme per project and reduces motion,
// so nothing is mid-animation when it is measured
export async function open(page: Page, path: string, width: number) {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(path, { waitUntil: "load" })
  await page.evaluate(() => document.fonts.ready)
  // Meridian keeps the scrollbar's place (scrollbar-gutter: stable) while the menu stops the scroll, so a page with a
  // scrollbar does not jump. The config hides scrollbars, yet Chrome on Linux still keeps 15 px for one; a phone, whose
  // scrollbar lies over the page, keeps none.
  await page.addStyleTag({ content: "html{scrollbar-gutter:auto!important}" })
}

// a value rounded to tenths of a pixel, so subpixel noise does not count as a miss
export const tenth = (n: number) => Math.round(n * 10) / 10

/** The parts of Meridian's SiteHeader the tests read. TOOLS is the row in the bar, MENU_TOOLS the row in the phone menu. */
export const BAR = ".ef-site-header"
export const TOOLS = ".ef-site-header__inner > .ef-header-tools"
export const MENU_BTN = ".ef-site-header__menu"
export const PANEL = ".ef-site-header__panel"
export const MENU_TOOLS = `${PANEL} .ef-header-tools`
export const LANG = ".ef-header-tools__language"
export const THEME = ".ef-theme-toggle"
export const GITHUB = ".ef-header-tools__github"

// the header answers once React has taken over its markup, which can be a moment after the load event
export async function headerReady(page: Page) {
  await page.waitForFunction((sel) => Object.keys(document.querySelector(sel) ?? {}).some((k) => k.startsWith("__reactProps")), MENU_BTN)
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
}

export async function openMenu(page: Page) {
  await headerReady(page)
  await page.locator(MENU_BTN).click()
  await expect(page.locator(PANEL)).toHaveAttribute("data-open", "")
}

// the value a custom property resolves to for one CSS property, read through a probe span that is removed again
export const resolve = (page: Page, prop: string, value: string) =>
  page.evaluate(([p, v]) => {
    const el = document.createElement("span")
    el.style.setProperty(p as string, v as string)
    el.style.outline = "0 solid transparent"
    document.body.append(el)
    const s = getComputedStyle(el)
    const out = p === "box-shadow" ? s.boxShadow : s.color
    el.remove()
    return out
  }, [prop, value])
