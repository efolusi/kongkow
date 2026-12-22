import { NextRequest } from "next/server"
import { afterEach, describe, expect, it } from "vitest"
import { APP_PREFIXES, RETIRED_PREFIXES, config, middleware } from "../middleware"

afterEach(() => {
  delete process.env.NEXT_PUBLIC_APP_URL
})

const run = (path: string) => middleware(new NextRequest(`https://kongkow.efolusi.com${path}`))

describe("app routes while the app has no host", () => {
  it.each(["/publishing", "/scheduled/next", "/settings", "/login", "/signup"])(
    "sends %s to the site home",
    (path) => {
      const res = run(`${path}?a=1`)
      expect(res.status).toBe(307)
      expect(res.headers.get("location")).toBe("https://kongkow.efolusi.com/")
    },
  )

  it("never leaves the site, even for a //host path", () => {
    expect(new URL(run("/login//evil.example/x").headers.get("location") ?? "").host).toBe("kongkow.efolusi.com")
  })

  it("leaves site pages and look-alikes alone", () => {
    for (const path of ["/", "/id", "/privacy", "/terms", "/data-deletion", "/id/privacy", "/id/terms", "/id/data-deletion", "/settingsx"]) {
      expect(run(path).headers.get("location"), path).toBeNull()
    }
  })

  it("matches exactly the app and retired prefixes", () => {
    expect(config.matcher).toEqual([...APP_PREFIXES, ...RETIRED_PREFIXES].flatMap((p) => [p, `${p}/:path*`]))
  })
})

describe("files of the earlier hosted service", () => {
  it.each(["/sdk", "/sdk/kongkow-miniapp.js", "/sdk/test-app.html"])("answers 410 Gone for %s", (path) => {
    const res = run(path)
    expect(res.status).toBe(410)
    expect(res.headers.get("location")).toBeNull()
  })

  it("leaves look-alikes alone", () => {
    expect(run("/sdkx").status).not.toBe(410)
  })
})
