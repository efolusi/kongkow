import { expect, test } from "@playwright/test"
import { checkPhoneMenu } from "../tools/meridian/check_phone_menu.mjs"
import { BAR, HOMES, MENU_BTN, headerReady, open, resolve } from "./helpers"

// The rules of Meridian's shared header check (scripts/check_site_header_tools.mjs) that header.spec.ts does not
// already hold, on this site's page: the bar height above and below the fold, the brand, the current nav link, the menu
// icon's stroke and the focus ring; then Meridian's own phone menu check (tools/meridian, copied from the
// tag of the pinned version). The look this site keeps on Meridian's parts is measured in header-look.spec.ts.
// The config runs it in light and in dark.

const FOLD = 911

for (const [lang, path] of HOMES) {
  test(`the bar is 77 px with its edge above the fold and 65 px below ${lang}`, async ({ page }) => {
    for (const [width, height] of [[1440, 77], [FOLD + 1, 77], [FOLD, 65], [390, 65]] as const) {
      await open(page, path, width)
      expect(await page.locator(BAR).evaluate((h) => h.getBoundingClientRect().height), `${width}`).toBe(height)
    }
  })

  test(`the brand: the word 22 px, weight 600, line 22 px, -0.02em, 10 px from the mark ${lang}`, async ({ page }) => {
    for (const width of [1440, 390]) {
      await open(page, path, width)
      const b = await page.locator(`${BAR}__brand`).evaluate((logo) => {
        const word = logo.querySelector("span:last-child") as HTMLElement
        const mark = logo.querySelector(".logo-box") as HTMLElement
        const s = getComputedStyle(word)
        return { text: word.textContent, size: s.fontSize, weight: s.fontWeight, line: s.lineHeight, spacing: s.letterSpacing, gap: word.getBoundingClientRect().left - mark.getBoundingClientRect().right }
      })
      expect(b).toEqual({ text: "Kongkow", size: "22px", weight: "600", line: "22px", spacing: "-0.44px", gap: 10 })
    }
  })

  test(`the current nav link: a sunken ground on the link's own --radius-md, no underline or bar ${lang}`, async ({ page }) => {
    await open(page, path, 1440)
    const cur = page.locator(`${BAR}__nav a[aria-current="page"]`)
    await expect(cur).toHaveCount(1)
    const s = await cur.evaluate((a) => {
      const c = getComputedStyle(a)
      return { bg: c.backgroundColor, radius: c.borderTopLeftRadius, line: c.textDecorationLine, edge: c.borderBottomWidth, pad: c.padding, weight: c.fontWeight, height: a.getBoundingClientRect().height }
    })
    expect(s.bg).toBe(await resolve(page, "color", "var(--surface-sunken)"))
    expect(s.radius).toBe("16px")
    expect(s.line).toBe("none")
    expect(s.edge).toBe("0px")
    expect(s.pad).toBe("0px 14px")
    expect(s.weight).toBe("600")
    expect(s.height).toBe(44)
  })

  test(`the menu icon draws a stroke of 2 and the menu shows up to ${FOLD} px ${lang}`, async ({ page }) => {
    await open(page, path, FOLD)
    const btn = page.locator(MENU_BTN)
    await expect(btn).toBeVisible()
    expect(await btn.evaluate((b) => getComputedStyle(b.querySelector("svg *") as Element).strokeWidth)).toBe("2px")
    await open(page, path, FOLD + 1)
    await expect(btn).toBeHidden()
  })

  test(`every header stop draws Meridian's focus ring, whole, at 1440 ${lang}`, async ({ page }) => {
    await open(page, path, 1440)
    const color = await resolve(page, "color", "var(--focus-ring-color)")
    const shadow = await resolve(page, "box-shadow", "var(--focus-ring)")
    let checked = 0
    // the ring of a button fades in, so its last frame is read
    const settled = () => page.evaluate(() => Promise.all(document.activeElement!.getAnimations().map((a) => a.finished)).then(() => undefined))
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("Tab")
      await settled()
      const r = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        const s = getComputedStyle(el)
        const box = el.getBoundingClientRect()
        // the ring reaches 4 px out; no ancestor that clips may cut it
        let cut = ""
        for (let a = el.parentElement; a; a = a.parentElement) {
          const c = getComputedStyle(a)
          if (c.overflowX === "visible" && c.overflowY === "visible") continue
          const b = a.getBoundingClientRect()
          if (box.top - 4 < b.top || box.bottom + 4 > b.bottom || box.left - 4 < b.left || box.right + 4 > b.right) cut = a.className
        }
        return { name: el.getAttribute("aria-label") || el.textContent?.trim(), inHeader: !!el.closest("header") || el.classList.contains("ef-skip"), shadow: s.boxShadow, cut }
      })
      if (!r.inHeader) break
      // the skip link floats, so its ring stands before a drop shadow
      expect(r.shadow.startsWith(shadow), `${r.name}: ${r.shadow}`).toBe(true)
      expect(r.shadow, r.name ?? "").toContain(color)
      expect(r.cut, r.name ?? "").toBe("")
      checked++
    }
    // skip link, logo, four nav links, language, theme, GitHub, Download
    expect(checked).toBe(10)
  })

  test(`every header stop keeps an outline in forced colours ${lang}`, async ({ page }) => {
    // forced colours drop every shadow, and with it the ring above
    await page.emulateMedia({ forcedColors: "active" })
    await open(page, path, 1440)
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("Tab")
      const outline = await page.evaluate(() => {
        const s = getComputedStyle(document.activeElement!)
        return `${s.outlineStyle} ${s.outlineWidth}`
      })
      expect(outline, `stop ${i}`).toBe("solid 2px")
    }
  })

  for (const width of [320, 390]) {
    test(`Meridian's phone menu check passes ${lang} ${width}`, async ({ page }) => {
      await open(page, path, width)
      await headerReady(page)
      expect(await checkPhoneMenu(page, { github: true })).toEqual([])
    })
  }
}
