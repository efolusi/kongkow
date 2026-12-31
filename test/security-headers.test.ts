import { readFileSync } from "node:fs"
import { afterEach, describe, expect, it, vi } from "vitest"
import nextConfig from "../next.config.mjs"

afterEach(() => vi.unstubAllEnvs())

// HSTS is set in one place, the Cloudflare zone, whose value replaces what the Worker sends. A second value here
// would say something the visitor never gets (it once said preload, which the zone does not).
describe("Strict-Transport-Security", () => {
  it.each(["production", "development", "test"])("is not sent by the site in %s", async (mode) => {
    vi.stubEnv("NODE_ENV", mode)
    const rules = (await nextConfig.headers?.()) ?? []
    const keys = rules.flatMap((rule) => rule.headers.map((h) => h.key.toLowerCase()))
    expect(keys).toContain("content-security-policy")
    expect(keys).not.toContain("strict-transport-security")
  })

  it("is not in the rules of the static files", () => {
    expect(readFileSync("public/_headers", "utf8")).not.toMatch(/strict-transport-security/i)
  })
})
