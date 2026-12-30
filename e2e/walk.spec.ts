import { expect, test } from "@playwright/test"
import { open } from "./helpers"

// What a newcomer's walk of the site found (2026-12-29), measured in the browser so it does not come back.

// /compare on a phone: the Kongkow column stays whole inside the scrolling table, and a line says the table scrolls
for (const path of ["/en/compare", "/id/compare"]) {
  for (const width of [320, 390]) {
    test(`compare keeps the Kongkow column in view on ${path} at ${width}`, async ({ page }) => {
      await open(page, path, width)
      const m = await page.evaluate(() => {
        const box = document.querySelector("main .table-wrap")!.getBoundingClientRect()
        const cells = [...document.querySelectorAll(".cmp .us")].map((c) => c.getBoundingClientRect())
        return { box: [box.left, box.right], cells: cells.map((c) => [c.left, c.right]) }
      })
      expect(m.cells.length).toBeGreaterThan(0)
      for (const [l, r] of m.cells) {
        expect(l).toBeGreaterThanOrEqual(m.box[0] - 0.5)
        expect(r).toBeLessThanOrEqual(m.box[1] + 0.5)
      }
      await expect(page.locator(".cmp-hint")).toBeVisible()
    })
  }
}

test("compare shows no scroll line where the table fits", async ({ page }) => {
  await open(page, "/en/compare", 1440)
  await expect(page.locator(".cmp-hint")).toBeHidden()
})

// The counted number in the green band: with motion on, every frame of its entrance shows the true value
test.describe("the counted number", () => {
  test.use({ reducedMotion: "no-preference" })
  for (const path of ["/en", "/id"]) {
    test(`rests on its true value in every frame on ${path}`, async ({ page }) => {
      await open(page, path, 1440)
      const before = await page.locator(".mr-counter").textContent()
      await page.locator(".r2-number").scrollIntoViewIfNeeded()
      const seen = await page.evaluate(
        () =>
          new Promise<string[]>((done) => {
            const el = document.querySelector(".mr-counter")!
            const out: string[] = []
            const t0 = performance.now()
            const step = () => {
              out.push(el.textContent ?? "")
              if (performance.now() - t0 < 1600) requestAnimationFrame(step)
              else done(out)
            }
            requestAnimationFrame(step)
          }),
      )
      expect(before).toBe("4")
      expect(new Set(seen)).toEqual(new Set(["4"]))
    })
  }
})

// An address that names no page: Indonesian under /id, with a way to the Indonesian home page; English elsewhere
for (const [path, lang, home, h1] of [
  ["/id/nope-not-here", "id", "/id", "Halaman ini tidak ada."],
  ["/id/docs/nope", "id", "/id", "Halaman ini tidak ada."],
  ["/en/nope-not-here", "en", "/en", "This page is not here."],
] as const) {
  test(`not found in the right language at ${path}`, async ({ page }) => {
    const res = await page.goto(path)
    expect(res?.status()).toBe(404)
    await expect(page.locator("html")).toHaveAttribute("lang", lang)
    await expect(page.locator("h1")).toHaveText(h1)
    await expect(page.locator("main .btn-primary")).toHaveAttribute("href", home)
    // Next writes the one robots tag of a 404 answer; the page adds none of its own.
    const robots = await page.locator('meta[name="robots"]').evaluateAll((els) => els.map((e) => e.getAttribute("content")))
    expect(robots).toEqual(["noindex"])
    // The same in the HTML as it is sent, before any script runs: that is what a crawler reads first.
    const sent = (await (await page.request.get(path)).text()).match(/<meta name="robots"[^>]*>/g) ?? []
    expect(sent).toHaveLength(1)
    expect(sent[0]).toContain('content="noindex"')
  })
}

// The install line: at every width it breaks only between words or after a slash, never inside a word
for (const width of [320, 390, 768, 1024, 1440]) {
  test(`install lines break at a sensible place at ${width}`, async ({ page }) => {
    await open(page, "/en/download", width)
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll("main .code pre .nb")]
        .filter((s) => s.getClientRects().length > 1)
        .map((s) => s.textContent),
    )
    expect(broken).toEqual([])
  })
}
