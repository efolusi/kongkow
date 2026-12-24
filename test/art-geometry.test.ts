import { describe, expect, it } from "vitest"
import { SCENES, WORDS } from "../lib/site/design/scenes.js"

/**
 * The geometry of every drawing, from the scene data alone (no browser):
 * 1 a link runs on the ground from the centre of one part to the centre of the other, along the axes, one bend at most;
 * 2 links are painted before the parts;
 * 3 a link crosses no third part and runs under no label;
 * 4 at least four dashes of a link show between its two parts;
 * 5 a label stands clear of every other label and of every part but its own, and its leader crosses no other part;
 * and nothing is cut by the frame. The smallest word at 390 px is test/site-pictures.test.ts. The eye still decides
 * the look; this catches what can be measured.
 */
type Pt = [number, number]
type Part = { id: string; x: number; y: number; w: number; d: number; h: number }
type Link = { from: string; to: string; pts: Pt[] }
type Label = { part: string; text?: string; icon?: string }
type Box = { x: number; y: number; w: number; h: number; ax: number; ay: number }
type Scene = {
  parts: Part[]; links: Link[]; labels: Label[]; z0: number; viewBox: number[]; pads?: { m: number }
  render(): string; P(x: number, y: number, z?: number): Pt; centre(p: Part): Pt; labelBox(l: Label): Box
}

const DASH = 11 // 6 on, 5 off

const inside = (q: Pt, p: { x: number; y: number; w: number; d: number }) => q[0] >= p.x && q[0] <= p.x + p.w && q[1] >= p.y && q[1] <= p.y + p.d

/** An axis-aligned ground segment against a footprint grown by m. */
function segOnFootprint(a: Pt, b: Pt, p: Part, m: number): boolean {
  const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])], [y0, y1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])]
  return x1 > p.x - m && x0 < p.x + p.w + m && y1 > p.y - m && y0 < p.y + p.d + m
}

/** The length of a segment outside two footprints. */
function outsideLength(a: Pt, b: Pt, pa: Part, pb: Part): number {
  const n = 400, len = Math.hypot(b[0] - a[0], b[1] - a[1])
  let out = 0
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, q: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    if (!inside(q, pa) && !inside(q, pb)) out += len / n
  }
  return out
}

function hull(points: Pt[]): Pt[] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo: Pt[] = [], up: Pt[] = []
  for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2]!, lo[lo.length - 1]!, p) <= 0) lo.pop(); lo.push(p) }
  for (const p of pts.reverse()) { while (up.length >= 2 && cross(up[up.length - 2]!, up[up.length - 1]!, p) <= 0) up.pop(); up.push(p) }
  return lo.slice(0, -1).concat(up.slice(0, -1))
}

/** Two convex polygons overlap when no edge of either separates them. */
function overlap(A: Pt[], B: Pt[]): boolean {
  for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
    const a = P[i]!, b = P[(i + 1) % P.length]!, nx = b[1] - a[1], ny = a[0] - b[0]
    const pa = A.map((p) => p[0] * nx + p[1] * ny), pb = B.map((p) => p[0] * nx + p[1] * ny)
    if (Math.max(...pa) <= Math.min(...pb) || Math.max(...pb) <= Math.min(...pa)) return false
  }
  return true
}

const rect = (r: Box, g = 0): Pt[] => [[r.x - g, r.y - g], [r.x + r.w + g, r.y - g], [r.x + r.w + g, r.y + r.h + g], [r.x - g, r.y + r.h + g]]

function segOnPolygon(a: Pt, b: Pt, poly: Pt[]): boolean {
  const w = 0.6, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, nx = (-dy / len) * w, ny = (dx / len) * w
  return overlap([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], poly)
}

/** Every fault of one drawing, as a list of phrases; an empty list is a clean drawing. */
export function artFaults(s: Scene): string[] {
  const faults: string[] = []
  const svg = s.render()
  const z0 = s.z0, byId = Object.fromEntries(s.parts.map((p) => [p.id, p])) as Record<string, Part>
  const name = (l: Label) => l.text || l.icon
  const silhouette = (p: Part) => {
    const pts: Pt[] = []
    for (const [x, y] of [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.d], [p.x + p.w, p.y + p.d]] as Pt[]) for (const z of [z0, z0 + p.h]) pts.push(s.P(x, y, z))
    return hull(pts)
  }
  const [vx, vy, vw, vh] = s.viewBox as [number, number, number, number]
  const inFrame = ([x, y]: Pt) => x >= vx - 0.5 && x <= vx + vw + 0.5 && y >= vy - 0.5 && y <= vy + vh + 0.5

  for (const p of s.parts) if (!silhouette(p).every(inFrame)) faults.push(`part ${p.id} is cut by the frame`)
  for (const l of s.links) if (!l.pts.every(([x, y]) => inFrame(s.P(x, y, s.pads ? 0 : z0)))) faults.push(`link ${l.from}->${l.to} is cut by the frame`)
  for (const lb of s.labels) { const r = s.labelBox(lb); if (!inFrame([r.x, r.y]) || !inFrame([r.x + r.w, r.y + r.h])) faults.push(`label "${name(lb)}" is cut by the frame`) }

  if (!(svg.indexOf("iso-links") < svg.indexOf("iso-part"))) faults.push("links are not painted before the parts")

  const pm = s.pads ? s.pads.m : 0
  const grow = (p: Part): Part => ({ ...p, x: p.x - pm, y: p.y - pm, w: p.w + 2 * pm, d: p.d + 2 * pm })
  for (const l of s.links) {
    const a = byId[l.from]!, b = byId[l.to]!, tag = `link ${l.from}->${l.to}`
    const [ca, cb] = [s.centre(a), s.centre(b)], first = l.pts[0]!, last = l.pts[l.pts.length - 1]!
    if (first[0] !== ca[0] || first[1] !== ca[1] || last[0] !== cb[0] || last[1] !== cb[1]) faults.push(`${tag} does not run centre to centre`)
    if (l.pts.length > 3) faults.push(`${tag} has more than one bend`)
    let shown = 0
    for (let i = 1; i < l.pts.length; i++) {
      const p0 = l.pts[i - 1]!, p1 = l.pts[i]!
      if (p1[0] !== p0[0] && p1[1] !== p0[1]) faults.push(`${tag} has a segment off the axes`)
      for (const p of s.parts) if (p !== a && p !== b && segOnFootprint(p0, p1, p, 4 + pm)) faults.push(`${tag} crosses part ${p.id}`)
      shown += outsideLength(p0, p1, grow(a), grow(b))
    }
    if (shown < 4 * DASH) faults.push(`${tag} shows only ${shown.toFixed(0)} units (needs ${4 * DASH})`)
    const screen = l.pts.map(([x, y]) => s.P(x, y, s.pads ? 0 : z0))
    for (const lb of s.labels) for (let i = 1; i < screen.length; i++) if (segOnPolygon(screen[i - 1]!, screen[i]!, rect(s.labelBox(lb), 2))) faults.push(`${tag} runs under the label "${name(lb)}"`)
  }

  const boxes = s.labels.map((lb) => ({ lb, r: s.labelBox(lb) }))
  boxes.forEach(({ lb, r }, i) => {
    const tag = `label "${name(lb)}"`
    if (r.ax < r.x || r.ax > r.x + r.w) faults.push(`${tag}: its leader is not under it`)
    for (const other of boxes.slice(i + 1)) if (overlap(rect(r, 3), rect(other.r, 3))) faults.push(`${tag} overlaps label "${name(other.lb)}"`)
    for (const p of s.parts) {
      if (p.id === lb.part) continue
      if (overlap(rect(r, 2), silhouette(p))) faults.push(`${tag} lies on part ${p.id}`)
      if (segOnPolygon([r.ax, r.ay], [r.ax, r.y + r.h], silhouette(p))) faults.push(`${tag}: its leader crosses part ${p.id}`)
    }
  })
  return faults
}

const scene = (name: string, lang: "en" | "id", lay: "d" | "m") => (SCENES as unknown as Record<string, (w: unknown, lay: string) => Scene>)[name]!(WORDS[lang], lay)

describe("the geometry of the drawings", () => {
  for (const name of Object.keys(SCENES)) for (const lang of ["en", "id"] as const) for (const lay of ["d", "m"] as const) {
    it(`${name} (${lang}, ${lay === "d" ? "desktop" : "phone"}) has no label on a part, no link under a label, nothing cut`, () => {
      expect(artFaults(scene(name, lang, lay))).toEqual([])
    })
  }
})

describe("the geometry check itself", () => {
  it("finds a label moved onto another part", () => {
    const s = scene("hero", "en", "d")
    const own = s.labels[0]!, other = s.parts.find((p) => p.id !== own.part)!
    const box = s.labelBox.bind(s)
    const [cx, cy] = s.P(other.x + other.w / 2, other.y + other.d / 2, s.z0 + other.h / 2)
    s.labelBox = (l) => (l === own ? { ...box(l), x: cx - 10, y: cy - 5, ax: cx } : box(l))
    expect(artFaults(s)).toContainEqual(expect.stringMatching(new RegExp(`lies on part ${other.id}$`)))
  })

  it("finds a link that leaves the axes", () => {
    const s = scene("hero", "en", "d")
    const l = s.links[0]!
    l.pts = [l.pts[0]!, l.pts[l.pts.length - 1]!]
    l.pts[1] = [l.pts[1]![0] + 1, l.pts[1]![1] + 1]
    expect(artFaults(s).some((f) => f.startsWith(`link ${l.from}->${l.to}`))).toBe(true)
  })
})
