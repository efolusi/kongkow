import { describe, expect, it } from "vitest"
import { SCENES, WORDS } from "../lib/site/design/scenes.js"
import { LANGS } from "../lib/site/words"

/**
 * Every picture the pages show has a phone drawing whose smallest word is at least 11 px on a 390 px screen. The
 * picture is about 326 px wide there (the page gutter and the picture's own padding). The chief's build fix 7.
 */
const SHOWN = ["hero", "vault", "direct", "download", "dm", "jobs"] as const
const WIDTH_AT_390 = 326

describe.each(LANGS)("the phone pictures (%s)", (lang) => {
  it.each(SHOWN)("%s has no word under 11 px at 390", (name) => {
    const svg = (SCENES as Record<string, (w: unknown, lay: string) => { render(): string }>)[name](WORDS[lang], "m").render()
    const vbw = Number(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+)/.exec(svg)?.[1])
    const sizes = [...svg.matchAll(/<text[^>]*font-size="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].filter((m) => (m[2] as string).trim()).map((m) => Number(m[1]))
    for (const size of sizes) expect((size * WIDTH_AT_390) / vbw).toBeGreaterThanOrEqual(11)
  })
})
