import { expect, test } from "@playwright/test"

// The language rule on the built site: a page answer never sets a cookie; the page's own script remembers its
// language, and the root picker reads that choice before the browser language and the country.
test.describe("the reader's language choice", () => {
  test.use({ extraHTTPHeaders: { "cf-ipcountry": "ID" }, locale: "id-ID" })

  test("a reader from Indonesia who opened /en lands on /en from the root", async ({ page, context }) => {
    await page.goto("/")
    await expect(page).toHaveURL(/\/id$/)
    await page.goto("/en", { waitUntil: "load" })
    expect((await context.cookies()).find((c) => c.name === "lang")?.value).toBe("en")
    await page.goto("/")
    await expect(page).toHaveURL(/\/en$/)
  })

  for (const path of ["/en", "/id", "/en/pricing", "/id/pricing", "/en/terms", "/id/docs"]) {
    test(`${path} answers without Set-Cookie and stores its language from the page`, async ({ page, context }) => {
      const response = await page.goto(path, { waitUntil: "load" })
      expect(response?.status()).toBe(200)
      expect(await response?.headerValue("set-cookie")).toBeNull()
      expect((await context.cookies()).find((c) => c.name === "lang")?.value).toBe(path.slice(1, 3))
    })
  }
})
