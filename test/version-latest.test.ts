import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { VERSION } from "../lib/site/design/copy.js"

// VERSION (lib/site/design/copy.js) is the one release the pages name and link. The first check fails when it
// falls behind the newest sgnd/kongkow release, so the pages never offer an old build. It runs in CI, where the
// network and GITHUB_TOKEN are present, and is skipped locally so the offline suite stays hermetic. When it fails:
// move VERSION to the named tag, refresh test/fixtures/kongkow-schema.json and CHECKED_RELEASE (see
// test/cli-commands.test.ts), and fix what the tests then name.
const online = process.env.CI ? describe : describe.skip

online("the release the site names", () => {
  it("is the newest sgnd/kongkow release", async () => {
    const headers: Record<string, string> = { "User-Agent": "kongkow-site-ci", Accept: "application/vnd.github+json" }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    const res = await fetch("https://api.github.com/repos/sgnd/kongkow/releases/latest", { headers })
    expect(res.ok, `GitHub releases API returned ${res.status}`).toBe(true)
    const latest = (await res.json()) as { tag_name: string }
    expect(latest.tag_name, "VERSION is behind the newest sgnd/kongkow release; bump lib/site/design/copy.js").toBe(VERSION)
  })
})

// A version written out by hand in page text drifts when VERSION moves. Comments may cite the tag a fact came from.
describe("page text", () => {
  it("names no release but VERSION", () => {
    const dir = "lib/site"
    const files = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /\.(js|ts|tsx)$/.test(f))
    const stray: string[] = []
    for (const f of files) {
      readFileSync(join(dir, f), "utf8").split("\n").forEach((line, i) => {
        if (/^\s*(\/\/|\*|\/\*)/.test(line)) return
        for (const m of line.matchAll(/\bv\d+\.\d+\.\d+\b/g)) if (m[0] !== VERSION) stray.push(`${f}:${i + 1} ${m[0]}`)
      })
    }
    expect(stray).toEqual([])
  })
})
