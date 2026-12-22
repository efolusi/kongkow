import { readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// Everything in public/ is served as it is. The site serves only its own
// icons and logo: a file left from the earlier hosted service (its mini-app
// SDK lived here) would still answer under the site's name.
const PUBLIC = join(__dirname, "..", "public")
const SERVED = ["icon-192.png", "icon-512.png", "logo.png"]

function files(dir: string, base = ""): string[] {
  return readdirSync(dir).flatMap((name) => {
    const rel = base ? `${base}/${name}` : name
    return statSync(join(dir, name)).isDirectory() ? files(join(dir, name), rel) : [rel]
  })
}

describe("public files", () => {
  it("are only the site's own icons and logo", () => {
    expect(files(PUBLIC).sort()).toEqual([...SERVED].sort())
  })
})
