import { afterEach, describe, expect, it, vi } from "vitest"
import { GET, dynamic } from "../app/healthz/route"
import { releaseOf } from "../next.config.mjs"
import { siteMetadata } from "../lib/site/metadata"

afterEach(() => vi.unstubAllEnvs())

const SHA = "0123456789abcdef0123456789abcdef01234567"

describe("GET /healthz", () => {
  it("says the site is up and which release it is, in the form the check after a deploy reads", async () => {
    vi.stubEnv("RELEASE_SHA", SHA)
    const res = GET()
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toMatch(/^application\/json/)
    const body = await res.text()
    // The deploy workflow greps '"release":"<40 hex>"', so no space may sit inside it.
    expect(body).toBe(`{"ok":true,"release":"${SHA}"}`)
  })

  it("says dev for a build that did not come from CI", async () => {
    vi.stubEnv("RELEASE_SHA", "")
    expect(await GET().json()).toEqual({ ok: true, release: "dev" })
  })

  it("is never cached and never indexed, and is rendered on each request", () => {
    expect(dynamic).toBe("force-dynamic")
    const res = GET()
    expect(res.headers.get("cache-control")).toBe("no-store")
    expect(res.headers.get("x-robots-tag")).toBe("noindex")
  })
})

describe("the release marker", () => {
  it("is the full commit from CI, and dev for anything else", () => {
    expect(releaseOf(SHA)).toBe(SHA)
    expect(releaseOf(undefined)).toBe("dev")
    expect(releaseOf("0123456")).toBe("dev")
    expect(releaseOf(SHA.toUpperCase())).toBe("dev")
  })

  it("is on every page as <meta name=\"release\">, in both languages", () => {
    vi.stubEnv("RELEASE_SHA", SHA)
    expect(siteMetadata("en").other).toEqual({ release: SHA })
    expect(siteMetadata("id").other).toEqual({ release: SHA })
  })
})
