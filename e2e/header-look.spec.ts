import { expect, test } from "@playwright/test"
import { BAR, GITHUB, HOMES, LANG, MENU_BTN, MENU_TOOLS, PANEL, THEME, TOOLS, headerReady, open, openMenu, resolve } from "./helpers"

// The approved look of this site's header on Meridian's SiteHeader: each rule of the header block in site.css, measured,
// and pictures of the bar and the open menu for a person to put beside the live site. The config runs it in light and dark.

const FOLD = 911
const WIDTHS = [320, 375, 390, 430, 768, 860, 1280, 1440]

for (const [lang, path] of HOMES) {
  for (const width of [375, 768, 1280]) {
    test(`the header keeps the page's edges and its tools' look ${lang} ${width}`, async ({ page }) => {
      await open(page, path, width)
      const edges = await page.evaluate(() => {
        const wrap = document.querySelector("main .wrap")!
        const pad = getComputedStyle(wrap)
        const box = wrap.getBoundingClientRect()
        const shown = [...document.querySelectorAll(".ef-site-header__inner > *")].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect())
        return { content: [box.left + parseFloat(pad.paddingLeft), box.right - parseFloat(pad.paddingRight)], header: [shown[0].left, shown[shown.length - 1].right] }
      })
      expect(Math.abs(edges.header[0] - edges.content[0])).toBeLessThanOrEqual(1)
      expect(Math.abs(edges.header[1] - edges.content[1])).toBeLessThanOrEqual(1)
      const card = await resolve(page, "color", "var(--surface-card)")
      const ink = await resolve(page, "color", "var(--text-primary)")
      const controls = page.locator(width > FOLD ? `${TOOLS} > .ef-header-tools__button` : MENU_BTN)
      await expect(controls).toHaveCount(width > FOLD ? 3 : 1)
      for (const c of await controls.all()) {
        await expect(c).toHaveCSS("background-color", card)
        await expect(c).toHaveCSS("color", ink)
      }
      // every icon that shows has the stroke of the page's icons
      const strokes = await page.locator(`${BAR}__inner svg`).evaluateAll((all) => all.filter((x) => x.getClientRects().length && !x.closest(".logo-box")).map((x) => getComputedStyle(x.firstElementChild!).strokeWidth))
      expect(strokes).toEqual(Array(width > FOLD ? 4 : 1).fill("2px"))
      if (width > FOLD) {
        const primary = page.locator(`${TOOLS} .ef-header-tools__primary`)
        await expect(primary).toHaveCSS("font-size", "14px")
        await expect(primary).toHaveCSS("background-color", await resolve(page, "color", "var(--accent)"))
        await expect(primary).toHaveCSS("color", await resolve(page, "color", "var(--accent-contrast)"))
        // the wordmark stands 32 px before the first link's box, and links keep their quiet ink, not the page's link green
        const gap = await page.evaluate(() => document.querySelector(".ef-site-header__nav")!.getBoundingClientRect().left - document.querySelector(".ef-site-header__brand")!.getBoundingClientRect().right)
        expect(Math.abs(gap - 32)).toBeLessThanOrEqual(1)
        const link = page.locator(`${BAR}__nav a:not([aria-current])`).first()
        await expect(link).toHaveCSS("color", await resolve(page, "color", "var(--text-secondary)"))
        await expect(link).toHaveCSS("text-decoration-line", "none")
        await expect(link).toHaveCSS("font-size", "14px")
      }
    })
  }

  test(`the line under the bar shows only once the page has moved ${lang}`, async ({ page }) => {
    await open(page, path, 1280)
    await headerReady(page)
    const bar = page.locator(BAR)
    await expect(bar).toHaveCSS("box-shadow", "none")
    await expect(bar).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)")
    await page.evaluate(() => window.scrollTo(0, 300))
    await expect(bar).toHaveCSS("border-bottom-color", await resolve(page, "color", "var(--hairline)"))
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(bar).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)")
  })

  test(`the name takes the link colour on hover ${lang}`, async ({ page }) => {
    await open(page, path, 1280)
    await headerReady(page)
    const brand = page.locator(".ef-site-header__brand")
    const rest = await resolve(page, "color", "var(--text-primary)")
    const over = await resolve(page, "color", "var(--text-link-hover)")
    expect(over).not.toBe(rest)
    await expect(brand).toHaveCSS("color", rest)
    await brand.hover()
    await expect(brand).toHaveCSS("color", over)
  })

  test(`a tool darkens its edge on hover, and its tooltip ends at its right edge ${lang}`, async ({ page }) => {
    await open(page, path, 1280)
    await headerReady(page)
    const rest = await resolve(page, "color", "var(--border-control)")
    const over = await resolve(page, "color", "var(--border-control-hover)")
    expect(over).not.toBe(rest)
    for (const part of [LANG, THEME, GITHUB]) {
      const tool = page.locator(`${TOOLS} ${part}`)
      await expect(tool).toHaveCSS("border-top-color", rest)
      await tool.hover()
      await expect(tool).toHaveCSS("border-top-color", over)
      await expect(tool).toHaveCSS("background-color", await resolve(page, "color", "var(--surface-sunken)"))
      const tip = tool.locator(".ef-header-tools__tip:visible, .ef-theme-toggle__tip:visible")
      await expect(tip).toHaveCSS("opacity", "1")
      await expect(tip).toHaveCSS("border-top-left-radius", "4px")
      await expect(tip).toHaveCSS("font-weight", "600")
      const [t, b] = [(await tip.boundingBox())!, (await tool.boundingBox())!]
      expect(Math.abs(t.x + t.width - (b.x + b.width)), part).toBeLessThanOrEqual(1.5)
      expect(Math.abs(t.y - (b.y + b.height) - 6), part).toBeLessThanOrEqual(1.5)
      // Escape hides it while the pointer stays
      await page.keyboard.press("Escape")
      await expect(tip).toHaveCSS("opacity", "0")
    }
  })

  // the fold's last widths too: the bar has a 32 px gutter there, the menu keeps 16 px
  for (const width of [320, 390, 768, 860]) {
    test(`the open phone menu keeps its measures ${lang} ${width}`, async ({ page }) => {
      await open(page, path, width)
      await openMenu(page)
      const m = await page.evaluate(([panelSel, toolsSel]) => {
        const el = (s: string) => document.querySelector(s)!
        const panel = el(panelSel), p = getComputedStyle(panel), nav = el(`${panelSel} nav`).getBoundingClientRect()
        const button = el(`${panelSel} .ef-btn`), b = getComputedStyle(button), at = button.getBoundingClientRect()
        const tools = el(toolsSel).getBoundingClientRect(), icon = button.querySelector("svg")!.getBoundingClientRect()
        return {
          padding: p.padding, shadow: p.boxShadow, top: p.borderTopWidth, bottom: p.borderBottomWidth,
          left: nav.left, right: innerWidth - nav.right, firstRow: nav.top - panel.getBoundingClientRect().top,
          button: { height: at.height, radius: b.borderTopLeftRadius, font: b.fontSize, icon: icon.width },
          navToButton: at.top - nav.bottom, buttonToTools: tools.top - at.bottom,
          scrim: getComputedStyle(el(".ef-site-header__scrim")).backgroundColor,
        }
      }, [PANEL, MENU_TOOLS])
      expect(m).toEqual({
        padding: "16px 16px 32px", shadow: "none", top: "0px", bottom: "1px",
        left: 16, right: 16, firstRow: 16,
        button: { height: 52, radius: "10px", font: "16px", icon: 18 },
        navToButton: 24, buttonToTools: 16,
        scrim: "rgba(0, 0, 0, 0)",
      })
      // the page behind the menu stays put and out of reach: a point under the panel is the scrim
      const under = await page.evaluate((sel) => {
        const y = document.querySelector(sel)!.getBoundingClientRect().bottom + 20
        return y < innerHeight ? document.elementFromPoint(innerWidth / 2, y)?.className : "ef-site-header__scrim"
      }, PANEL)
      expect(under).toBe("ef-site-header__scrim")
      await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden")
      // in the menu a tooltip starts at its button's left edge
      const lang_ = page.locator(`${MENU_TOOLS} ${LANG}`)
      const [t, b] = [(await lang_.locator(".ef-header-tools__tip").boundingBox())!, (await lang_.boundingBox())!]
      expect(Math.abs(t.x - b.x)).toBeLessThanOrEqual(1.5)
    })
  }

  for (const width of WIDTHS) {
    test(`picture of the header ${lang} ${width}`, async ({ page }, info) => {
      const shot = (name: string) => `test-results/shots/${name}-${width}-${info.project.name}-${lang}.png`
      await open(page, path, width)
      await headerReady(page)
      await page.screenshot({ path: shot("header"), clip: { x: 0, y: 0, width, height: 120 } })
      if (width > FOLD) return
      await openMenu(page)
      await page.screenshot({ path: shot("header-menu") })
    })
  }
}

test.describe("with motion welcome", () => {
  test.use({ reducedMotion: "no-preference" })
  test("the menu slides in and a tooltip fades in", async ({ page }) => {
    await open(page, "/en", 390)
    await openMenu(page)
    await expect(page.locator(PANEL)).toHaveCSS("animation-name", "site-menu-in")
    await open(page, "/en", 1280)
    const tip = page.locator(`${TOOLS} ${GITHUB} .ef-header-tools__tip`)
    await expect(tip).toHaveCSS("transition-property", "opacity, translate")
    await expect(page.locator(`${TOOLS} ${GITHUB}`)).toHaveCSS("transition-property", "background-color, border-color, scale")
  })
})
