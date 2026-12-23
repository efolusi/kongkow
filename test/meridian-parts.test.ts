import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { badgeVariants } from "@efolusi/meridian/display/Badge.js"
import { badgeClass } from "../lib/site/render"
import { LISTED, html } from "./site-helpers"

/**
 * The parts of Meridian 2.18.0 the site uses as they are. The design drew stand-ins (class names mr-*) for
 * FeatureGrid, Thread, Stat and Counter, PostCard and Badge; the badges are Meridian's own Badge now. The other
 * stand-ins stay until IntegrationGrid and FeatureMatrix ship in Meridian 2.19.0.
 */
describe("Meridian's Badge", () => {
  it.each(["soon", "soon-accent", "success"] as const)("has the classes badgeVariants gives (%s)", (variant) => {
    expect(badgeClass(variant)).toBe(badgeVariants({ variant }))
  })

  it("is the only badge on the pages: no stand-in badge is left", () => {
    for (const [page, lang] of LISTED) expect(html(page, lang)).not.toContain("mr-badge")
    expect(html("index", "en")).toContain('class="ef-badge ef-badge--soon" data-size="page"')
  })

  it("is styled by Meridian's own stylesheet, loaded once", () => {
    const globals = readFileSync("app/globals.css", "utf8")
    expect(globals).toContain('@import "@efolusi/meridian/display/Badge.css";')
    expect(readFileSync("components/features/site/site2.css", "utf8")).not.toMatch(/\.mr-badge/)
  })
})
