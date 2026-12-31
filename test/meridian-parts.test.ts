import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { badgeVariants } from "@efolusi/meridian/display/Badge.js"
import { badgeClass } from "../lib/site/render"
import { LISTED, html } from "./site-helpers"

/**
 * The parts of Meridian the site uses as they are. The design drew stand-ins (class names mr-*) for
 * FeatureGrid, Thread, Stat and Counter, PostCard and Badge; the badges are Meridian's own Badge now. The other
 * stand-ins stay until IntegrationGrid and FeatureMatrix (in Meridian since 2.19.0) are taken in.
 */
describe("Meridian's Badge", () => {
  it.each(["soon", "secondary", "success"] as const)("has the classes badgeVariants gives (%s)", (variant) => {
    expect(badgeClass(variant)).toBe(badgeVariants({ variant }))
  })

  it("is the only badge on the pages: no stand-in badge is left", () => {
    for (const [page, lang] of LISTED) expect(html(page, lang)).not.toContain("mr-badge")
    expect(html("index", "en")).toContain('class="ef-badge ef-badge--success" data-size="page"')
  })

  it("marks the direct messages Available and the job boards Coming soon above their sections, no second pill in the terminal bar", () => {
    const page = html("index", "en")
    // direct messages work in v1.2.0 (Mastodon, Bluesky, a Facebook Page, Instagram): the badge the grid's Available tiles carry
    expect(page).toMatch(/<div class="r2-dm-copy"><span class="ef-badge ef-badge--success" data-size="page">/)
    expect(page).toMatch(/<div class="r2-jobs-copy"><span class="ef-badge ef-badge--secondary" data-size="page">/)
    // one badge above the heading is enough: the terminal bar carries only its title
    expect(page).toMatch(/<div class="code moment-term"><div class="code-head"><span>[^<]*<\/span><\/div>/)
    expect(page).not.toContain('class="code-head" data-theme="dark"')
  })

  it("is styled by Meridian's own stylesheet, loaded once", () => {
    const globals = readFileSync("app/globals.css", "utf8")
    expect(globals).toContain('@import "@efolusi/meridian/display/Badge.css";')
    expect(readFileSync("components/features/site/site2.css", "utf8")).not.toMatch(/\.mr-badge/)
  })
})

describe("Meridian's header", () => {
  const globals = readFileSync("app/globals.css", "utf8")

  it("comes with its stylesheet and the rules of the fold the page asks for", () => {
    expect(globals).toContain('@import "@efolusi/meridian/base.css";')
    expect(globals).toContain('@import "@efolusi/meridian/marketing/SiteHeader.css";')
    const fold = /data-fold="(\d+)"/.exec(html("index", "en"))?.[1]
    expect(fold).toBe("911")
    expect(globals).toContain(`@import "@efolusi/meridian/site-header-folds/${fold}.css";`)
  })

  it("keeps its links and focus rings: the page's own rules for both leave Meridian's elements out", () => {
    const css = readFileSync("components/features/site/site.css", "utf8")
    // an unlayered rule outranks every rule of Meridian's layer, whatever its selector
    expect(css).not.toMatch(/^(a|a:hover|:focus|:focus-visible)\{/m)
    expect(css.match(/:where\(:not\(\[class\^="ef-"\]\)\)/g)).toHaveLength(4)
    // and every link and control of the header starts its class with ef-
    const header = /^[\s\S]*?<\/header>/.exec(html("index", "en"))![0]
    const tags = [...header.matchAll(/<(?:a|button)\b[^>]*>/g)].map((m) => m[0])
    expect(tags.length).toBeGreaterThan(15)
    for (const tag of tags) expect(tag).toMatch(/\sclass="ef-/)
  })
})
