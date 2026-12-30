import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// The design system keeps the rules of its shared 404 page in not-found.css. This site has a not-found page of its
// own, drawn with the site's stylesheet, so it neither links nor imports that file and does not serve it: a link to
// it would be a request that answers 404 on every unknown address.
const ROOT = join(__dirname, "..")
const files = ["app", "components", "lib", "public"].flatMap((dir) =>
  readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(tsx?|js|mjs|css|html|json)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name)),
)

describe("the shared not-found.css", () => {
  it("is named by no file of the site", () => {
    expect(files.length).toBeGreaterThan(50)
    expect(files.filter((file) => /not-found\.css/.test(readFileSync(file, "utf8")))).toEqual([])
  })
})
