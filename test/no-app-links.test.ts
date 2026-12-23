import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// The app has no host yet, so nothing the site renders may
// link to one: a live page must not show dead links.
const ROOTS = ["app", "components", "lib", "middleware.ts"]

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

  it("the site's pages link to no sign-in and no account", () => {
    const sources = ["lib/site/render.js", ...files("lib/site/design")].map((f) => readFileSync(f, "utf8"))
    for (const source of sources) expect(source).not.toMatch(/ACCOUNT_URL|my\.efolusi\.com|\/(login|signin|sign-in|signup)\b/i)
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
