import { readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// Everything in public/ is served as it is. The site serves only the shared
// favicon set (efolusi/efolusi brand/logos/favicons/kongkow) and the system and
// tool logos of the download page: a file left from the earlier hosted service
// (its mini-app SDK lived here) would still answer under the site's name.
const PUBLIC = join(__dirname, "..", "public")
const FAVICONS = ["favicon.ico", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]
const BRANDS = ["apple", "claude-code", "codex", "cursor", "gemini", "github", "linux-tux", "microsoft-windows-icon"].map((b) => `brands/${b}.svg`)
const SERVED = [...FAVICONS, ...BRANDS]

function files(dir: string, base = ""): string[] {
  return readdirSync(dir).flatMap((name) => {
    const rel = base ? `${base}/${name}` : name
    return statSync(join(dir, name)).isDirectory() ? files(join(dir, name), rel) : [rel]
  })
}

describe("public files", () => {
  it("are only the favicon set and the logos of the download page", () => {
    expect(files(PUBLIC).sort()).toEqual([...SERVED].sort())
  })
})
