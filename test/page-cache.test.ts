import { describe, expect, it } from "vitest"
import { PAGE_CACHE_CONTROL, withPageCache } from "../lib/seo/page-cache"

describe("the cache rule of a page", () => {
  it("is public, max-age=0, must-revalidate", () => {
    expect(PAGE_CACHE_CONTROL).toBe("public, max-age=0, must-revalidate")
  })

  it("replaces what OpenNext sets on an HTML page and on the RSC payload", () => {
    for (const type of ["text/html; charset=utf-8", "text/x-component"]) {
      const res = withPageCache(new Response("x", { headers: { "content-type": type, "cache-control": "s-maxage=31536000, stale-while-revalidate=2592000" } }))
      expect(res.headers.get("cache-control")).toBe(PAGE_CACHE_CONTROL)
    }
  })

  it("leaves every other answer as it is, with its status", () => {
    const png = withPageCache(new Response("x", { status: 200, headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" } }))
    expect(png.headers.get("cache-control")).toBe("public, max-age=31536000, immutable")
    const gone = withPageCache(new Response("Gone", { status: 410, headers: { "content-type": "text/html" } }))
    expect(gone.status).toBe(410)
  })
})

describe("the Worker", () => {
  it("is the file wrangler.jsonc names, and it passes every answer through the rule", async () => {
    const { readFileSync } = await import("node:fs")
    expect(readFileSync("wrangler.jsonc", "utf8")).toMatch(/"main":\s*"worker\.ts"/)
    expect(readFileSync("worker.ts", "utf8")).toContain("return withPageCache(await handler.fetch(request, env, ctx))")
  })
})
