import { test } from "@playwright/test"
import { open } from "./helpers"

// Full-page pictures for the reader of a pull request, saved to test-results/shots/ (CI uploads them as the
// artifact "shots"): the pages whose copy and look change most, in both languages, on a phone and a desktop, in
// light and dark (the two projects of playwright.config.ts). They compare nothing: a person looks at them.

const PAGES = ["", "/pricing", "/compare", "/docs", "/download"]

for (const lang of ["en", "id"]) {
  for (const page_ of PAGES) {
    // the home page also at 1024 and 1200, where its channel table may scroll
    for (const width of page_ === "" ? [390, 1024, 1200, 1440] : [390, 1440]) {
      const name = page_.slice(1) || "home"
      test(`picture of ${name} (${lang}) at ${width}`, async ({ page }, info) => {
        await open(page, `/${lang}${page_}`, width)
        await page.screenshot({ path: `test-results/shots/${name}-${width}-${info.project.name}-${lang}.png`, fullPage: true })
      })
    }
  }
}
