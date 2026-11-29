import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// kongkow.xyz and its subdomains are dead. Every address a visitor can see or
// follow is on efolusi.com and comes from lib/addresses.ts.
const ROOTS = ["app", "components", "content", "lib", "middleware.ts", "README.md", "wrangler.jsonc"]
const OLD_HOST = /(?:^|[^a-z0-9-])(?:(?:app|api|docs|dev|dev-api)\.)?kongkow\.xyz/i

function files(path: string): string[] {
  if (statSync(path).isFile()) return [path]
  return readdirSync(path).flatMap((name) => files(join(path, name)))
}

describe("old kongkow.xyz hosts", () => {
  it("no page, component, content file, lib file, README or Worker route names one", () => {
    const hits = ROOTS.flatMap(files)
      .filter((f) => /\.(tsx?|md|mdx|jsonc)$/.test(f))
      .filter((f) => OLD_HOST.test(readFileSync(f, "utf8")))
    expect(hits).toEqual([])
  })
})
