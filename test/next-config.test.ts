import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

async function loadConfig() {
  vi.resetModules()
  return (await import("../next.config.mjs")).default as unknown as {
    env?: Record<string, string>
    headers: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]>
  }
}

async function headers(production = true) {
  vi.stubEnv("NODE_ENV", production ? "production" : "test")
  const rules = await (await loadConfig()).headers()
  expect(rules).toHaveLength(1)
  expect(rules[0].source).toBe("/:path*")
  return Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]))
}

describe("the release marker of /healthz", () => {
  const sha = "0123456789abcdef0123456789abcdef01234567"

  it("is the commit GitHub Actions builds, so the deploy workflow needs no change", async () => {
    vi.stubEnv("GITHUB_SHA", sha)
    expect((await loadConfig()).env?.RELEASE_SHA).toBe(sha)
  })

  it("is dev for a build outside CI, and for anything that is not a full commit", async () => {
    for (const value of ["", "main", sha.slice(0, 7)]) {
      vi.stubEnv("GITHUB_SHA", value)
      expect((await loadConfig()).env?.RELEASE_SHA, value).toBe("dev")
    }
  })
})

describe("the Content-Security-Policy", () => {
  it("lets the page load only from itself, apart from the Cloudflare analytics host the site already allowed", async () => {
    const csp = (await headers())["Content-Security-Policy"]
    const d = Object.fromEntries(csp.split("; ").map((part) => [part.split(" ")[0], part.split(" ").slice(1)]))
    expect(d["default-src"]).toEqual(["'self'"])
    expect(d["script-src"]).toEqual(["'self'", "'unsafe-inline'", "https://static.cloudflareinsights.com"])
    expect(d["script-src-attr"]).toEqual(["'none'"])
    expect(d["style-src"]).toEqual(["'self'"])
    expect(d["font-src"]).toEqual(["'self'"])
    expect(d["img-src"]).toEqual(["'self'"])
    expect(d["connect-src"]).toEqual(["'self'", "https://cloudflareinsights.com"])
    expect(d["frame-ancestors"]).toEqual(["'none'"])
    expect(d["base-uri"]).toEqual(["'self'"])
    expect(d["form-action"]).toEqual(["'self'"])
    expect(d["object-src"]).toEqual(["'none'"])
    expect(csp).not.toMatch(/(^|\s)(https:|wss:|http:|data:|blob:|\*)(\s|;|$)/)
  })

  it("is kept by the code: no page source writes a style attribute or a style element", () => {
    const files: string[] = []
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) walk(path)
        else if (/\.(tsx|ts)$/.test(name)) files.push(path)
      }
    }
    for (const dir of ["app", "components", "lib"]) walk(dir)
    // The social card is an image drawn on the server (next/og), not a page: its styles are not HTML.
    const pages = files.filter((file) => !/og-card\.tsx$|\/og\//.test(file))
    expect(pages.length).toBeGreaterThan(15)
    for (const file of pages) expect(readFileSync(file, "utf8"), file).not.toMatch(/<style[ >]|\bstyle=\{/)
  })

  it("sends HSTS in production only", async () => {
    expect((await headers())["Strict-Transport-Security"]).toMatch(/^max-age=31536000/)
    expect((await headers(false))["Strict-Transport-Security"]).toBeUndefined()
  })
})
