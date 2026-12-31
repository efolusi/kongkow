import { describe, expect, it } from "vitest"
import { HASHED_CACHE_CONTROL, PAGE_CACHE_CONTROL, withPageCache } from "../lib/seo/page-cache"

describe("the cache rule of a page", () => {
  it("is public, max-age=0, must-revalidate", () => {
    expect(PAGE_CACHE_CONTROL).toBe("public, max-age=0, must-revalidate")
  })

  it("replaces what OpenNext sets on a page, the RSC payload, llms.txt and an og card", () => {
    for (const type of ["text/html; charset=utf-8", "text/x-component", "text/plain; charset=utf-8", "text/markdown", "image/png", "application/xml"]) {
      const res = withPageCache(new Response("x", { headers: { "content-type": type, "cache-control": "s-maxage=31536000, stale-while-revalidate=2592000" } }))
      expect(res.headers.get("cache-control")).toBe(PAGE_CACHE_CONTROL)
    }
  })

  it("gives the rule to an answer that has no cache header, and keeps its status", () => {
    const gone = withPageCache(new Response("Gone", { status: 410, headers: { "content-type": "text/html" } }))
    expect(gone.status).toBe(410)
    expect(gone.headers.get("cache-control")).toBe(PAGE_CACHE_CONTROL)
  })

  it("leaves an answer that must not be kept (no-store) as it is", () => {
    const health = withPageCache(new Response("{}", { headers: { "content-type": "application/json", "cache-control": "no-store" } }))
    expect(health.headers.get("cache-control")).toBe("no-store")
  })
})

describe("the cache rule of a hashed static file", () => {
  it("is public/_headers: /_next/static/* for a year, immutable, and no other path", async () => {
    const { readFileSync } = await import("node:fs")
    const rules = readFileSync("public/_headers", "utf8").split("\n").filter((line) => line.trim() && !line.startsWith("#"))
    expect(rules).toEqual(["/_next/static/*", `  Cache-Control: ${HASHED_CACHE_CONTROL}`])
    expect(HASHED_CACHE_CONTROL).toBe("public, max-age=31536000, immutable")
  })
})

describe("the Worker", () => {
  it("is the file wrangler.jsonc names, and it passes every answer through the rule", async () => {
    const { readFileSync } = await import("node:fs")
    expect(readFileSync("wrangler.jsonc", "utf8")).toMatch(/"main":\s*"worker\.ts"/)
    expect(readFileSync("worker.ts", "utf8")).toContain("return withPageCache(await withAgentAnswer(request, (asked) => handler.fetch(asked, env, ctx)))")
  })
})
