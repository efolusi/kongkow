import { createHash } from "node:crypto"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { PUBLIC_PATHS } from "../app/sitemap"
import { VERSION } from "../lib/site/design/copy.js"
import { jsonLd } from "../lib/site/structured-data"

// The agent skills index (/.well-known/agent-skills/index.json) points at the CLI's own skill, copied as it is from
// the release VERSION names. VERSION is the one release source: softwareVersion follows it, and the online check
// below fails when the copied skill is not the one at that tag, so a release step moves both together.
// When it fails: copy skills/kongkow/SKILL.md of sgnd/kongkow at VERSION over the file below, then set the digest
// in index.json to its sha256 (the offline check names the value).
const WELL_KNOWN = join(__dirname, "..", "public", ".well-known", "agent-skills")
const SKILL_FILE = join(WELL_KNOWN, "kongkow", "SKILL.md")
const skill = readFileSync(SKILL_FILE)
const index = JSON.parse(readFileSync(join(WELL_KNOWN, "index.json"), "utf8")) as {
  $schema: string
  skills: Array<{ name: string; type: string; description: string; url: string; digest: string }>
}
const sha256 = (b: Buffer | string) => createHash("sha256").update(b).digest("hex")

describe("agent skills index", () => {
  it("has the discovery form and one entry for the kongkow skill", () => {
    expect(index.$schema).toBe("https://schemas.agentskills.io/discovery/0.2.0/schema.json")
    expect(index.skills).toHaveLength(1)
    const [entry] = index.skills
    expect(entry.name).toBe("kongkow")
    expect(entry.type).toBe("skill-md")
    expect(entry.url).toBe("/.well-known/agent-skills/kongkow/SKILL.md")
  })

  it("carries the digest and the description of the served skill", () => {
    const [entry] = index.skills
    expect(entry.digest).toBe(`sha256:${sha256(skill)}`)
    const description = /^description: (.*)$/m.exec(skill.toString("utf8"))?.[1]
    expect(entry.description).toBe(description)
  })
})

describe("one release source", () => {
  it("softwareVersion of the home page is VERSION", () => {
    const graph = JSON.parse(jsonLd("index", "en"))["@graph"] as Array<Record<string, unknown>>
    const app = graph.find((n) => n["@type"] === "SoftwareApplication")
    expect(app?.softwareVersion).toBe(VERSION.replace(/^v/, ""))
  })
})

const online = process.env.CI ? describe : describe.skip
online("the served skill", () => {
  it("is skills/kongkow/SKILL.md of sgnd/kongkow at VERSION", async () => {
    const headers: Record<string, string> = { "User-Agent": "kongkow-site-ci", Accept: "application/vnd.github.raw" }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    const res = await fetch(`https://api.github.com/repos/sgnd/kongkow/contents/skills/kongkow/SKILL.md?ref=${VERSION}`, { headers })
    expect(res.ok, `GitHub contents API returned ${res.status}`).toBe(true)
    expect(sha256(Buffer.from(await res.arrayBuffer())), `public SKILL.md is not the one at ${VERSION}`).toBe(sha256(skill))
  })
})

// Every page folder under app/ (both language trees) is a public page; the sitemap must list each one,
// except the states page, which is unlisted on purpose (lib/site/metadata.ts UNLISTED), and a catch-all
// route such as /id/[...missing], which only renders the not-found page.
function pagePaths(dir: string, base: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (!statSync(full).isDirectory()) return name === "page.tsx" ? [base || "/"] : []
    const seg = /^\(.*\)$/.test(name) ? "" : `/${name}`
    return pagePaths(full, base + seg)
  })
}

describe("sitemap", () => {
  it("lists every public page of the app routes", () => {
    const routes = pagePaths(join(__dirname, "..", "app"), "").filter((p) => !/(^|\/)states$/.test(p) && !/\/\[\.\.\./.test(p))
    expect([...PUBLIC_PATHS].sort()).toEqual([...new Set(routes)].sort())
  })
})
