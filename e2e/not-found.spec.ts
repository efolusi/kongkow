import { expect, test } from "@playwright/test"
import { open } from "./helpers"

// The site's own not-found page, in each language: it is styled by the site's stylesheets alone, every file it asks
// for answers, and it leaves with the content security policy. A picture of each goes to the artifact "shots".
for (const [lang, path] of [["en", "/en/nope-not-here"], ["id", "/id/nope-not-here"]] as const) {
  test(`the not-found page is whole and styled at ${path}`, async ({ page }, info) => {
    const failed: string[] = []
    const styles: string[] = []
    page.on("response", (res) => {
      const { pathname } = new URL(res.url())
      if (res.request().resourceType() === "stylesheet") styles.push(pathname)
      if (pathname !== path && res.status() >= 400) failed.push(`${res.status()} ${pathname}`)
    })
    await open(page, path, 1280)
    expect(styles.length).toBeGreaterThan(0)
    expect(styles.filter((s) => s.includes("not-found.css"))).toEqual([])
    expect(failed).toEqual([])
    // the button of the page has the size the site's stylesheet gives it
    expect((await page.locator("main .btn-primary").boundingBox())!.height).toBeGreaterThanOrEqual(40)
    const res = await page.request.get(path)
    expect(res.status()).toBe(404)
    expect(res.headers()["content-security-policy"]).toContain("default-src 'self'")
    await page.screenshot({ path: `test-results/shots/not-found-1280-${info.project.name}-${lang}.png`, fullPage: true })
  })
}
