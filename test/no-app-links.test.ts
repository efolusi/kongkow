import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import DataDeletionPage from "../app/(en)/data-deletion/page"
import PrivacyPage from "../app/(en)/privacy/page"
import TermsPage from "../app/(en)/terms/page"

// The app has no host yet, so nothing the site renders may
// link to one: a live page must not show dead links.
const ROOTS = ["app", "components", "content", "lib", "middleware.ts"]

function files(path: string): string[] {
  if (statSync(path).isFile()) return [path]
  return readdirSync(path).flatMap((name) => files(join(path, name)))
}

describe("links to the app", () => {
  it("no page, component or middleware links to app.kongkow.xyz or calls appOrigin()", () => {
    const hits = ROOTS.flatMap(files)
      .filter((f) => /\.(tsx?|md|mdx)$/.test(f))
      .filter((f) => /app\.kongkow\.xyz|appOrigin\(/.test(readFileSync(f, "utf8")))
    expect(hits).toEqual([])
  })

  it("the landing page source has no sign-in and no account link", () => {
    const source = readFileSync("components/features/landing/landing-page.tsx", "utf8")
    expect(source).not.toMatch(/sign[ -]?in|ACCOUNT_URL/i)
  })

  it("every page uses plain anchors, not next/link", () => {
    // The two languages are two root layouts, each with its own <html lang>, so a
    // click between / and /id is a full page load anyway. And next/link prefetches
    // every page it links to (its data, its stylesheet, its code): on a slow link a
    // legal page kept loading the home page long after it was shown.
    const hits = ["app", "components"].flatMap(files).filter((f) => /\.tsx?$/.test(f) && /from "next\/link"/.test(readFileSync(f, "utf8")))
    expect(hits).toEqual([])
  })

  it("no file in public/landing shows the retired app", () => {
    expect(() => readdirSync("public/landing")).toThrow()
  })
})

// These pages were written for the retired hosted service. They keep their text and
// say so in a note at the top, so nobody is sent to a Settings page that does not exist.
describe("legal pages written for the retired service", () => {
  it.each([
    ["terms", TermsPage],
    ["privacy", PrivacyPage],
    ["data deletion", DataDeletionPage],
  ])("the %s page says the hosted service is retired and where to ask", (_name, Page) => {
    const html = renderToStaticMarkup(createElement(Page))
    expect(html).toContain('role="note"')
    expect(html).toContain("is retired")
    expect(html).toContain("mailto:hi@efolusi.com")
    expect(html).toContain("https://github.com/sgnd/kongkow")
  })
})
