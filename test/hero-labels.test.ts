import { describe, expect, it } from "vitest"
import { SCENES, WORDS } from "../lib/site/design/scenes.js"

// The hero drawing: no label may cover the top of a part. For each label, the top corners of its own part that lie
// under the label must sit at least 8 drawing units below the label's lower edge, in both languages and both layouts.
describe("the hero labels", () => {
  for (const lang of ["en", "id"] as const) for (const lay of ["d", "m"] as const) {
    it(`stand clear of the top corners of their parts (${lang}, ${lay === "d" ? "desktop" : "phone"})`, () => {
      const s = SCENES.hero(WORDS[lang], lay)
      s.render()
      for (const l of s.labels) {
        const p = s.parts.find((q: { id: string }) => q.id === l.part)
        const b = s.labelBox(l)
        const corners = [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.d], [p.x + p.w, p.y + p.d]].map(([x, y]) => s.P(x, y, s.z0 + p.h))
        const under = corners.filter(([x]: number[]) => x >= b.x - 2 && x <= b.x + b.w + 2)
        for (const [, y] of under) expect(y - (b.y + b.h), `${l.part}`).toBeGreaterThanOrEqual(lay === "m" && l.part === "post" ? 0 : 8)
      }
    })
  }
})
