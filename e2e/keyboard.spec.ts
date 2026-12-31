import { expect, test } from "@playwright/test"
import { headerReady, open } from "./helpers"

// A keyboard walk of whole pages: Tab from the top to the last link of the footer. Every control that can take
// focus is reached once, in the order of the page, on screen, with a ring that shows, and nothing traps the focus.
// The header's own stops, tips and phone menu have their tests in header.spec.ts and header-standard.spec.ts.
const PAGES = ["/en", "/id", "/en/download", "/id/compare"]

for (const path of PAGES) {
  for (const width of [375, 1280]) {
    test(`Tab reaches every control of ${path} at ${width}, in order and with a ring`, async ({ page }) => {
      await open(page, path, width)
      // the page's script shows the copy buttons; they are stops too
      await page.waitForFunction(() => !document.querySelector(".copy[hidden]"))
      // number the controls a keyboard should reach, in the order of the page
      const expected = await page.evaluate(() => {
        const all = [...document.querySelectorAll<HTMLElement>("a[href], button, summary, input, select, textarea, [tabindex]")]
        const reachable = all.filter((el) => el.tabIndex >= 0 && !el.matches(":disabled") && !el.closest("[inert]") && el.checkVisibility({ visibilityProperty: true }))
        return reachable.map((el, i) => {
          el.dataset.stop = String(i)
          return `${i} ${el.tagName.toLowerCase()} ${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40)}`
        })
      })
      expect(expected.length).toBeGreaterThan(20)

      const reached: number[] = []
      const faults: string[] = []
      // Chrome also stops at a box that scrolls and holds no control (a wide code line), so allow more presses
      for (let i = 0; i < expected.length * 2; i++) {
        await page.keyboard.press("Tab")
        const stop = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null
          if (!el || el === document.body || el === document.documentElement) return null
          const s = getComputedStyle(el)
          const b = el.getBoundingClientRect()
          return {
            n: el.dataset.stop === undefined ? -1 : Number(el.dataset.stop),
            ring: (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none",
            seen: b.width > 0 && b.height > 0 && b.bottom > 0 && b.right > 0 && b.top < innerHeight && b.left < innerWidth,
          }
        })
        if (!stop) break
        if (stop.n === -1) continue
        if (!stop.ring) faults.push(`no ring: ${expected[stop.n]}`)
        if (!stop.seen) faults.push(`off screen: ${expected[stop.n]}`)
        reached.push(stop.n)
        if (stop.n === expected.length - 1) break
      }
      expect(faults).toEqual([])
      expect(reached.map((n) => expected[n])).toEqual(expected)
    })
  }
}

for (const path of ["/en", "/id"]) {
  test(`the first stop of ${path} skips to the content, and the next stop is in it`, async ({ page }) => {
    await open(page, path, 1280)
    await page.keyboard.press("Tab")
    await expect(page.locator(".ef-skip")).toBeFocused()
    await headerReady(page)
    await page.keyboard.press("Enter")
    // the link moves the focus itself; the content is no control, so it draws no ring
    await expect(page.locator("main")).toBeFocused()
    expect(await page.locator("main").evaluate((el) => [getComputedStyle(el).outlineStyle, getComputedStyle(el).boxShadow])).toEqual(["none", "none"])
    await page.keyboard.press("Tab")
    expect(await page.evaluate(() => !!document.activeElement?.closest("main"))).toBe(true)
  })

  test(`Enter opens and closes a question of ${path}/pricing`, async ({ page }) => {
    await open(page, `${path}/pricing`, 1280)
    const question = page.locator("main details").first()
    await question.locator("summary").focus()
    for (const opened of [true, false]) {
      await page.keyboard.press("Enter")
      expect(await question.evaluate((el) => (el as HTMLDetailsElement).open)).toBe(opened)
    }
  })
}
