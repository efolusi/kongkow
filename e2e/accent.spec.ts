import { expect, test, type Page } from "@playwright/test"
import { open } from "./helpers"

// The accent stays green on Meridian 2.21.0: the focus ring and the accent edge resolve to the site's green, not
// Meridian's copper fallback; a linked card keeps its ink on a real hover. The config runs it in light and in dark.
// Each test saves a picture of its part to test-results/shots/ (CI uploads it as an artifact).

// the colour a custom property resolves to, read through a probe span that is removed again
const resolve = (page: Page, prop: string) => page.evaluate((p) => {
  const el = document.createElement("span")
  el.style.color = `var(${p})`
  document.body.append(el)
  const c = getComputedStyle(el).color
  el.remove()
  return c
}, prop)

const shot = (info: { project: { name: string } }, name: string) => `test-results/shots/${name}-${info.project.name}-en.png`

test("the focus ring and the accent edge are the site's green", async ({ page }, info) => {
  await open(page, "/en", 1440)
  const green = await resolve(page, "--kk-green")
  // a token that is not set resolves to the body colour; the green must be a real value, not that
  expect(green).not.toBe(await resolve(page, "--kk-token-that-is-not-set"))
  expect(await resolve(page, "--focus-ring-color")).toBe(green)
  expect(await resolve(page, "--accent-edge")).toBe(green)
  // a real keyboard focus draws the ring in that green
  await page.keyboard.press("Tab")
  const focused = page.locator(":focus-visible")
  const ring = await focused.evaluate((el) => getComputedStyle(el).boxShadow)
  expect(ring).toContain(green)
  await focused.screenshot({ path: shot(info, "focus-ring") })
})

test("a linked card keeps its ink on a real hover", async ({ page }, info) => {
  await open(page, "/en/docs", 1440)
  const card = page.locator("a.doc-card").first()
  const ink = () => card.evaluate((el) => ({
    title: getComputedStyle(el.querySelector("h3")!).color,
    body: getComputedStyle(el.querySelector("p")!).color,
  }))
  const before = await ink()
  await card.hover()
  await expect(card).toHaveCSS("translate", /-2px/)
  expect(await ink()).toEqual(before)
  await card.screenshot({ path: shot(info, "doc-card-hover") })
})
