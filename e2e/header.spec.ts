import { expect, test, type Page } from "@playwright/test"
import { BAR, GITHUB, HOMES, LANG, MENU_BTN, MENU_TOOLS, PANEL, THEME, TOOLS, headerReady, open, openMenu } from "./helpers"

// Meridian's header standard (2026-12-26): the four nav links, the tools in order with their names and tips
// (tips also on keyboard focus), GitHub in the theme button's box, every tool 44 px high, equal gaps,
// tool edges at least 3:1 against the page, and the phone bar and menu. The config runs it in light and in dark.

const WORDS = {
  en: { nav: ["Product", "Pricing", "Compare", "Docs"], code: "ID", lang: "ID, Bahasa Indonesia", langTip: "Bahasa Indonesia", theme: "Switch to dark theme", themeDark: "Switch to light theme", dl: "Download", skip: "Skip to content" },
  id: { nav: ["Produk", "Harga", "Perbandingan", "Dokumentasi"], code: "EN", lang: "EN, English", langTip: "English", theme: "Ganti ke tema gelap", themeDark: "Ganti ke tema terang", dl: "Unduh", skip: "Lewati ke konten" },
} as const

type Box = { w: number; h: number; radius: string; border: string; icon: number }

async function box(page: Page, scope: string, part: string): Promise<Box> {
  return page.locator(`${scope} ${part}`).evaluate((el) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    const svg = [...el.querySelectorAll("svg")].find((x) => x.getClientRects().length)!
    return { w: r.width, h: r.height, radius: s.borderRadius, border: `${s.borderTopWidth} ${s.borderTopColor}`, icon: svg.getBoundingClientRect().width }
  })
}

// the tooltip of a tool: a line of its own that is drawn only on hover and on keyboard focus. The theme button holds one
// per theme, and CSS on <html data-theme> shows the face, and so the line, of the current one
const tipOf = (page: Page, sel: string) => page.locator(sel).evaluate((el) => {
  const tips = [...el.querySelectorAll<HTMLElement>(".ef-header-tools__tip, .ef-theme-toggle__tip")]
  const tip = tips.find((t) => !t.parentElement!.matches("[data-theme-for]") || getComputedStyle(t.parentElement!).display !== "none")!
  const r = tip.getBoundingClientRect()
  return { shown: getComputedStyle(tip).display !== "none" && r.width > 1 && r.height > 1, text: tip.textContent, inside: r.left >= 0 && r.right <= innerWidth }
})

for (const [lang, path] of HOMES) {
  const words = WORDS[lang]
  // the theme button names the theme it switches to, so its name follows the project's colour scheme
  const theme = (dark: boolean) => (dark ? words.themeDark : words.theme)

  test(`the nav holds the four links and the skip link comes first ${lang}`, async ({ page }, info) => {
    const w = { ...words, theme: theme(info.project.name === "dark") }
    await open(page, path, 1440)
    const nav = page.locator(`${BAR}__nav a`)
    await expect(nav).toHaveText([...w.nav])
    for (const href of await nav.evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) {
      expect(href).not.toMatch(/download/)
      expect((await page.request.get(href)).status()).toBe(200)
    }
    await page.keyboard.press("Tab")
    const skip = page.locator(".ef-skip")
    await expect(skip).toBeFocused()
    await expect(skip).toHaveText(w.skip)
  })

  test(`the tools, in order, with their names and tips ${lang}`, async ({ page }, info) => {
    const w = { ...words, theme: theme(info.project.name === "dark") }
    await open(page, path, 1440)
    const tools = page.locator(`${TOOLS} > :visible`)
    await expect(tools).toHaveCount(4)
    await expect(tools.nth(0)).toHaveAccessibleName(w.lang)
    await expect(tools.nth(0).locator(".ef-header-tools__code")).toHaveText(w.code)
    await expect(tools.nth(1)).toHaveAccessibleName(w.theme)
    await expect(tools.nth(2)).toHaveAccessibleName("GitHub")
    // an icon only: the one text in it is the tooltip
    await expect(tools.nth(2)).toHaveText("GitHub")
    await expect(tools.nth(2).locator(".ef-header-tools__tip")).toBeHidden()
    await expect(tools.nth(3)).toHaveText(w.dl)
    await expect(tools.nth(3)).toHaveAttribute("href", lang === "en" ? "/en/download" : "/id/download")
    const tips: [string, string][] = [[`${TOOLS} ${LANG}`, w.langTip], [`${TOOLS} ${THEME}`, w.theme], [`${TOOLS} ${GITHUB}`, "GitHub"]]
    for (const [sel, text] of tips) expect(await tipOf(page, sel)).toMatchObject({ shown: false, text })
  })

  test(`the tips show on keyboard focus ${lang}`, async ({ page }) => {
    await open(page, path, 1440)
    await page.locator(`${BAR}__nav a`).last().focus()
    for (const sel of [LANG, THEME, GITHUB].map((part) => `${TOOLS} ${part}`)) {
      await page.keyboard.press("Tab")
      await expect(page.locator(sel)).toBeFocused()
      await expect.poll(() => tipOf(page, sel)).toMatchObject({ shown: true, inside: true })
    }
  })

  for (const width of [1440, 1280, 390]) {
    test(`GitHub box equals the theme box, every tool 44 px high ${lang} ${width}`, async ({ page }) => {
      await open(page, path, width)
      let scope = TOOLS
      if (width < 912) { await openMenu(page); scope = MENU_TOOLS }
      const gh = await box(page, scope, GITHUB)
      const theme = await box(page, scope, THEME)
      const langBox = await box(page, scope, LANG)
      expect(Math.abs(gh.w - theme.w)).toBeLessThanOrEqual(1)
      expect(Math.abs(gh.h - theme.h)).toBeLessThanOrEqual(1)
      expect(Math.abs(gh.icon - theme.icon)).toBeLessThanOrEqual(1)
      expect(gh.radius).toBe(theme.radius)
      expect(gh.border).toBe(theme.border)
      for (const b of [gh, theme, langBox]) expect(Math.abs(b.h - 44)).toBeLessThanOrEqual(1)
      expect(langBox.w).toBeGreaterThanOrEqual(44)
      if (width >= 912) expect(Math.abs((await page.locator(`${TOOLS} .ef-header-tools__primary`).boundingBox())!.height - 44)).toBeLessThanOrEqual(1)
    })
  }

  for (const width of [1440, 1280]) {
    test(`equal gaps between the header tools ${lang} ${width}`, async ({ page }) => {
      await open(page, path, width)
      const gaps = await page.locator(TOOLS).evaluate((end) => {
        const rs = [...end.children].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect())
        return rs.slice(1).map((r, i) => r.left - rs[i].right)
      })
      expect(gaps).toHaveLength(3)
      for (const g of gaps) expect(Math.abs(g - gaps[0])).toBeLessThanOrEqual(1)
      // the standard sets 8 px between the header tools
      for (const g of gaps) expect(Math.abs(g - 8)).toBeLessThanOrEqual(1)
    })
  }

  test(`the tool edges stand at least 3:1 against the page ${lang}`, async ({ page }) => {
    await open(page, path, 1440)
    const ratios = await page.evaluate((tools) => {
      const rgb = (c: string) => {
        const k = document.createElement("canvas").getContext("2d")!
        k.fillStyle = c
        k.fillRect(0, 0, 1, 1)
        return [...k.getImageData(0, 0, 1, 1).data].slice(0, 3)
      }
      const lum = (c: string) => {
        const [r, g, b] = rgb(c).map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const page = lum(getComputedStyle(document.body).backgroundColor)
      return [...document.querySelectorAll(`${tools} > .ef-header-tools__button`)].map((el) => {
        const e = lum(getComputedStyle(el).borderTopColor)
        return (Math.max(e, page) + 0.05) / (Math.min(e, page) + 0.05)
      })
    }, TOOLS)
    expect(ratios).toHaveLength(3)
    for (const r of ratios) expect(r).toBeGreaterThanOrEqual(3)
  })

  test(`the phone menu: links, Download, then the tools, every target 44 px ${lang}`, async ({ page }, info) => {
    const w = { ...words, theme: theme(info.project.name === "dark") }
    await open(page, path, 390)
    const menuBtn = await page.locator(MENU_BTN).boundingBox()
    expect(menuBtn!.height).toBeGreaterThanOrEqual(44)
    expect(menuBtn!.width).toBeGreaterThanOrEqual(44)
    await openMenu(page)
    const items = await page.locator(PANEL).evaluate((m) =>
      [...m.querySelectorAll("a, button")].map((el) => {
        const r = el.getBoundingClientRect()
        // the theme button carries both names; CSS shows the one for the current theme
        const shown = [...el.querySelectorAll("[data-theme-for]")].find((x) => getComputedStyle(x).display !== "none")
        return { name: el.getAttribute("aria-label") ?? shown?.textContent ?? el.textContent!.trim(), top: Math.round(r.top), w: r.width, h: r.height }
      }))
    expect(items.map((i) => i.name)).toEqual([...w.nav, w.dl, w.lang, w.theme, "GitHub"])
    expect(items.filter((i) => i.h < 44 || i.w < 44)).toEqual([])
    const row = items.slice(5).map((i) => i.top)
    expect(new Set(row).size).toBe(1)
    const dl = items[4]
    expect(dl.w).toBeGreaterThan(390 - 2 * 16 - 2)
  })

  test(`the phone bar at 320 holds only the logo and the menu button ${lang}`, async ({ page }) => {
    await open(page, path, 320)
    const seen = await page.locator(BAR).evaluate((h) => {
      const vis = [...h.querySelectorAll("a, button")].filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden")
      return {
        kinds: vis.map((el) => (el.classList.contains("ef-site-header__brand") ? "logo" : el.classList.contains("ef-site-header__menu") ? "menu" : el.className)),
        right: Math.max(...vis.map((el) => el.getBoundingClientRect().right)),
        scroll: document.documentElement.scrollWidth,
      }
    })
    expect(seen.kinds).toEqual(["logo", "menu"])
    expect(seen.right).toBeLessThanOrEqual(320)
    expect(seen.scroll).toBeLessThanOrEqual(320)
  })

  test(`the sticky header keeps an even, opaque ground over a dark section ${lang}`, async ({ page }) => {
    await open(page, path, 1440)
    const dark = page.locator("main section.tone-dark, main .close").first()
    await dark.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 30))
    const strip = (await page.locator(BAR).boundingBox())!
    expect(strip.y).toBeLessThanOrEqual(1)
    // a point 4 px from the header's bottom, at five x positions, chosen where no control stands
    const y = Math.round(strip.height - 4)
    const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 1440, height: Math.ceil(strip.height) } })
    const samples = await page.evaluate(async ({ src, y }) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const k = document.createElement("canvas")
      k.width = img.width
      k.height = img.height
      const c = k.getContext("2d")!
      c.drawImage(img, 0, 0)
      const scale = img.width / 1440
      return [4, 360, 720, 1080, 1436].map((x) => [...c.getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1).data].slice(0, 3))
    }, { src: `data:image/png;base64,${shot.toString("base64")}`, y })
    const page0 = await page.evaluate(() => {
      const k = document.createElement("canvas").getContext("2d")!
      k.fillStyle = getComputedStyle(document.querySelector(".ef-site-header")!).backgroundColor
      k.fillRect(0, 0, 1, 1)
      return [...k.getImageData(0, 0, 1, 1).data].slice(0, 3)
    })
    for (const s of samples) for (let i = 0; i < 3; i++) expect(Math.abs(s[i] - page0[i])).toBeLessThanOrEqual(3)
  })
}

// the standard's row form for the phone menu (written 2026-12-26 evening): plain text links, no icon, no ground,
// one divider under each row, the current page by aria-current and semibold weight only
for (const [lang, path] of HOMES) {
  test(`the phone menu rows are plain links with one divider each ${lang}`, async ({ page }) => {
    await open(page, path, 390)
    await openMenu(page)
    const rows = await page.locator(`${PANEL} nav a`).evaluateAll((els) => els.map((a) => {
      const s = getComputedStyle(a)
      return { svg: a.querySelectorAll("svg").length, bg: s.backgroundColor, divider: `${s.borderBottomWidth} ${s.borderBottomStyle}`, weight: s.fontWeight, current: a.getAttribute("aria-current"), h: a.getBoundingClientRect().height }
    }))
    expect(rows).toHaveLength(4)
    for (const r of rows) {
      expect(r.svg).toBe(0)
      expect(r.bg).toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
      expect(r.divider).toBe("1px solid")
      expect(r.h).toBeGreaterThanOrEqual(52)
      expect(r.weight).toBe(r.current === "page" ? "600" : "400")
    }
    expect(rows.filter((r) => r.current === "page")).toHaveLength(1)
  })
}

// the open phone menu: the bar stays with the close button, the panel ends under its tools row, and the first
// link's ring shows only after a keyboard open (focus moves there either way)
for (const [lang, path] of HOMES) {
  const ring = (page: Page) => page.locator(`${PANEL} nav a`).first().evaluate((a) => {
    const s = getComputedStyle(a)
    return { focused: document.activeElement === a, drawn: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== "none" }
  })
  test(`the phone menu ring shows after a keyboard open only ${lang}`, async ({ page }) => {
    await open(page, path, 390)
    await openMenu(page)
    await expect.poll(() => ring(page)).toEqual({ focused: true, drawn: false })
    await page.keyboard.press("Escape")
    await page.locator(MENU_BTN).focus()
    await page.keyboard.press("Enter")
    await expect.poll(() => ring(page)).toEqual({ focused: true, drawn: true })
    await page.keyboard.press("Escape")
    await page.keyboard.press("Space")
    await expect.poll(() => ring(page)).toEqual({ focused: true, drawn: true })
  })
  test(`the open phone menu keeps the bar and ends under its tools ${lang}`, async ({ page }) => {
    await open(page, path, 390)
    await openMenu(page)
    const m = await page.evaluate(() => {
      const r = (s: string) => document.querySelector(s)!.getBoundingClientRect()
      const panel = r(".ef-site-header__panel"), tools = r(".ef-site-header__panel .ef-header-tools"), bar = r(".ef-site-header"), btn = r(".ef-site-header__menu")
      return { barVisible: bar.bottom <= panel.top + 1 && bar.height > 0, btnInBar: btn.top >= bar.top && btn.bottom <= bar.bottom, below: panel.bottom - tools.bottom, viewport: innerHeight }
    })
    expect(m.barVisible).toBe(true)
    expect(m.btnInBar).toBe(true)
    // the panel ends at its padding under the tools row, not at the bottom of the screen
    expect(m.below).toBeLessThanOrEqual(48)
  })
}

// the menu button: aria-expanded and its name follow the state, Escape closes and focus goes back to the button
for (const [lang, path] of HOMES) {
  test(`the phone menu button states and Escape ${lang}`, async ({ page }) => {
    await open(page, path, 390)
    const btn = page.locator(MENU_BTN)
    await expect(btn).toHaveAttribute("aria-expanded", "false")
    expect(await btn.getAttribute("aria-controls")).toBe(await page.locator(PANEL).getAttribute("id"))
    const closedName = await btn.getAttribute("aria-label")
    await headerReady(page)
    await btn.click()
    await expect(btn).toHaveAttribute("aria-expanded", "true")
    await expect(btn).toHaveAttribute("aria-label", lang === "en" ? "Close menu" : "Tutup menu")
    expect(closedName).toBe(lang === "en" ? "Open menu" : "Buka menu")
    await page.keyboard.press("Escape")
    await expect(btn).toHaveAttribute("aria-expanded", "false")
    await expect(page.locator(PANEL)).not.toHaveAttribute("data-open", "")
    expect(await btn.evaluate((b) => document.activeElement === b)).toBe(true)
    expect(await btn.getAttribute("aria-label")).toBe(closedName)
  })
}

// the fold point: from 912 px the full bar fits in one row (the Indonesian words are the longest), below it the menu
for (const [lang, path] of HOMES) {
  // the name the theme button carries for the theme it switches to (the words of this language)
  const theme = (dark: boolean) => (dark ? WORDS[lang].themeDark : WORDS[lang].theme)
  test(`the bar fits from 912 px and folds below it ${lang}`, async ({ page }) => {
    await open(page, path, 912)
    const m = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".ef-site-header__nav a, .ef-site-header__inner > .ef-header-tools > *")].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left)
      let overlap = false; for (let i = 1; i < items.length; i++) if (items[i].left < items[i - 1].right - 0.5) overlap = true
      const tops = new Set(items.map((r) => Math.round(r.top + r.height / 2)))
      return { overlap, rows: tops.size, tallest: Math.max(...items.map((r) => r.height)), right: Math.max(...items.map((r) => r.right)), page: document.documentElement.clientWidth, menuBtn: getComputedStyle(document.querySelector(".ef-site-header__menu")!).display }
    })
    expect(m.overlap).toBe(false)
    expect(m.rows).toBe(1)
    // no label breaks into a second line
    expect(m.tallest).toBeLessThanOrEqual(45)
    expect(m.right).toBeLessThanOrEqual(m.page)
    expect(m.menuBtn).toBe("none")
    await open(page, path, 911)
    expect(await page.locator(MENU_BTN).isVisible()).toBe(true)
    expect(await page.locator(`${BAR}__nav`).isVisible()).toBe(false)
  })

  test(`a tap outside the open phone menu closes it ${lang}`, async ({ page }) => {
    await open(page, path, 390)
    await openMenu(page)
    const btn = page.locator(MENU_BTN)
    // a tap inside the panel, off any link, keeps it open
    await page.locator(PANEL).click({ position: { x: 2, y: 2 } })
    await expect(page.locator(PANEL)).toHaveAttribute("data-open", "")
    // below the panel, on the page
    const panel = (await page.locator(PANEL).boundingBox())!
    await page.mouse.click(195, Math.min(panel.y + panel.height + 20, 880))
    await expect(btn).toHaveAttribute("aria-expanded", "false")
    await expect(page.locator(PANEL)).not.toHaveAttribute("data-open", "")
    // the button itself still toggles, and Escape still closes and gives focus back
    await openMenu(page)
    await page.keyboard.press("Escape")
    await expect(btn).toHaveAttribute("aria-expanded", "false")
    await expect(btn).toBeFocused()
  })

  test(`the theme button switches the page and the choice holds on the next page ${lang}`, async ({ page, context }, info) => {
    const dark = info.project.name === "dark"
    const to = dark ? "light" : "dark"
    const ground = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    await open(page, path, 1280)
    await headerReady(page)
    const before = await ground()
    // nothing is stored until the reader chooses
    expect((await context.cookies()).filter((c) => c.name !== "lang")).toEqual([])
    await page.locator(`${TOOLS} ${THEME}`).click()
    await expect(page.locator("html")).toHaveAttribute("data-theme", to)
    await expect(page.locator(`${TOOLS} ${THEME}`)).toHaveAccessibleName(theme(!dark))
    expect(await ground()).not.toBe(before)
    await open(page, `${path}/pricing`, 1280)
    await expect(page.locator("html")).toHaveAttribute("data-theme", to)
    // the two cookies the privacy notice names, and no other
    expect((await context.cookies()).map((c) => `${c.name}=${c.value}`).sort()).toEqual([`efolusi_theme=${to}`, `lang=${lang}`])
  })

  // the theme button's name and tip in the first frame: the head script sets <html data-theme>, CSS picks the
  // words; the page's own scripts are blocked, so nothing has hydrated when it is read
  for (const stored of [null, "light", "dark"] as const) {
    test(`the theme button is named right before hydration ${lang} stored ${stored ?? "none"}`, async ({ page }, info) => {
      const dark = stored ? stored === "dark" : info.project.name === "dark"
      if (stored) await page.addInitScript((t) => localStorage.setItem("efolusi-theme", t), stored)
      await page.route(/\/_next\/static\/.*\.js(\?|$)/, (r) => r.abort())
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(path, { waitUntil: "domcontentloaded" })
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(dark ? "dark" : "light")
      await expect(page.locator(`${TOOLS} ${THEME}`)).toHaveAccessibleName(theme(dark))
      expect((await tipOf(page, `${TOOLS} ${THEME}`)).text).toBe(theme(dark))
    })
  }
}

// without JavaScript the head script does not run: <html data-theme="light"> stays, so the button switches to dark
test.describe("JavaScript off", () => {
  test.use({ javaScriptEnabled: false })
  for (const [lang, path] of HOMES) {
    test(`the theme button is named for the light page it sits on ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(path, { waitUntil: "domcontentloaded" })
      const name = WORDS[lang].theme
      await expect(page.locator(`${TOOLS} ${THEME}`)).toHaveAccessibleName(name)
      expect((await tipOf(page, `${TOOLS} ${THEME}`)).text).toBe(name)
    })
  }
})
