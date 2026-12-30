import { expect, test, type Page } from "@playwright/test"
import { HOMES, open } from "./helpers"

// The rules of Meridian 2.21.0's shared header check (scripts/check_site_header_tools.mjs) that header.spec.ts does not
// already hold, applied to this site's own header until it moves onto Meridian's SiteHeader: the bar height above and
// below the fold, the brand, the current nav link, the menu icon's stroke, and the focus ring, which must be Meridian's
// (its tokens/base.css rule: a 2 px outline 2 px out in --focus-ring-color over the shadow ring var(--focus-ring)).
// The config runs it in light and in dark.

const FOLD = 911

// the value a custom property resolves to for one CSS property, read through a probe span that is removed again
const resolve = (page: Page, prop: string, value: string) =>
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

for (const [lang, path] of HOMES) {
  test(`the bar is 77 px with its edge above the fold and 65 px below ${lang}`, async ({ page }) => {
    for (const [width, height] of [[1440, 77], [FOLD + 1, 77], [FOLD, 65], [390, 65]] as const) {
      await open(page, path, width)
      expect(await page.locator("header.site-header").evaluate((h) => h.getBoundingClientRect().height), `${width}`).toBe(height)
    }
  })

  test(`the brand: the word 22 px, weight 600, line 22 px, -0.02em, 10 px from the mark ${lang}`, async ({ page }) => {
    for (const width of [1440, 390]) {
      await open(page, path, width)
      const b = await page.locator("header .logo").evaluate((logo) => {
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
    const cur = page.locator('header .nav a[aria-current="page"]')
    await expect(cur).toHaveCount(1)
    const s = await cur.evaluate((a) => {
      const c = getComputedStyle(a)
      return { bg: c.backgroundColor, radius: c.borderTopLeftRadius, line: c.textDecorationLine, edge: c.borderBottomWidth, pad: c.padding }
    })
    expect(s.bg).toBe(await resolve(page, "color", "var(--surface-sunken)"))
    expect(s.radius).toBe("16px")
    expect(s.line).toBe("none")
    expect(s.edge).toBe("0px")
    expect(s.pad).toBe("10px 14px")
  })

  test(`the menu icon draws a stroke of 2 and the menu shows up to ${FOLD} px ${lang}`, async ({ page }) => {
    await open(page, path, FOLD)
    const btn = page.locator("header .menu-btn")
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
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("Tab")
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
        return { name: el.getAttribute("aria-label") || el.textContent?.trim(), inHeader: !!el.closest("header") || el.classList.contains("skip-link"), outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineOffset}`, oc: s.outlineColor, shadow: s.boxShadow, cut }
      })
      if (!r.inHeader) break
      expect(r.outline, r.name ?? "").toBe("solid 2px 2px")
      expect(r.oc, r.name ?? "").toBe(color)
      expect(r.shadow, r.name ?? "").toBe(shadow)
      expect(r.cut, r.name ?? "").toBe("")
      checked++
    }
    // skip link, logo, four nav links, language, theme, GitHub, Download
    expect(checked).toBe(10)
  })
}
