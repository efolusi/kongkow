import { readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// Everything in public/ is served as it is. The site serves only the shared
// favicon set (efolusi/efolusi brand/logos/favicons/kongkow) and the system and
// tool logos of the download page: a file left from the earlier hosted service
// (its mini-app SDK lived here) would still answer under the site's name. _headers is not served: Cloudflare reads
// it as the cache rule of the static files (lib/seo/page-cache.ts).
const PUBLIC = join(__dirname, "..", "public")
const FAVICONS = ["favicon.ico", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]
const BRANDS = ["apple", "claude-code", "codex", "cursor", "gemini", "github", "linux-tux", "microsoft-windows-icon"].map((b) => `brands/${b}.svg`)
// The agent skills index and the CLI's skill of the release VERSION names (test/agent-readiness.test.ts).
const SKILLS = [".well-known/agent-skills/index.json", ".well-known/agent-skills/kongkow/SKILL.md"]
const SERVED = [...FAVICONS, ...BRANDS, ...SKILLS, "_headers"]

function files(dir: string, base = ""): string[] {
  return readdirSync(dir).flatMap((name) => {
    const rel = base ? `${base}/${name}` : name
    return statSync(join(dir, name)).isDirectory() ? files(join(dir, name), rel) : [rel]
  })
}

describe("public files", () => {
  it("are only the favicon set, the logos of the download page, the agent skill and the cache rule of the static files", () => {
    expect(files(PUBLIC).sort()).toEqual([...SERVED].sort())
  })
})
