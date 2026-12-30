import { expect, test } from "@playwright/test"
import { HOMES, WIDTHS, open } from "./helpers"

// The home channel table: its title, lead and table share one left edge; the green rule under Available
// spans exactly the available columns.
for (const [lang, path] of HOMES) for (const width of WIDTHS) {
  test(`table head ${lang} ${width}`, async ({ page }) => {
    await open(page, path, width)
    const m = await page.evaluate(() => {
      const t10 = (n: number) => Math.round(n * 10) / 10
      const L = (e: Element | null) => (e ? t10(e.getBoundingClientRect().left) : NaN)
      const g0 = document.querySelector(".r2-matrix th.grp.g0")
      const av = [...document.querySelectorAll(".r2-matrix thead tr:nth-child(2) th.av")]
      const line = g0 && av.length ? [t10(g0.getBoundingClientRect().left - av[0].getBoundingClientRect().left), t10(g0.getBoundingClientRect().right - av[av.length - 1].getBoundingClientRect().right)] : null
      const table = document.querySelector(".r2-matrix .matrix-card") ?? document.querySelector(".r2-matrix table")
      return { line, head: [L(document.querySelector(".r2-matrix .r2-head h2")), L(document.querySelector(".r2-matrix .r2-head p")), L(table)] }
    })
    expect(m.head.every(Number.isFinite)).toBe(true)
    expect(Math.max(...m.head) - Math.min(...m.head), `title/lead/table ${m.head.join("/")}`).toBeLessThanOrEqual(1)
    expect(m.line, "the Available rule").not.toBeNull()
    for (const end of m.line!) expect(Math.abs(end), `rule ends ${m.line!.join("/")}`).toBeLessThanOrEqual(1)
  })
}

// Table row dividers: every cell of every body row but the last draws one, the same thickness across the row,
// never dropped in a tinted column, and no quieter there than the plain divider.
for (const path of ["/en", "/en/compare", "/id/compare"]) {
  test(`dividers ${path}`, async ({ page }) => {
    await open(page, path, 1440)
    const misses = await page.evaluate(() => {
      const ctx = document.createElement("canvas").getContext("2d")!
      const rgb = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255] }
      const lum = ([r, g, b]: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
      const bgOf = (e: Element) => { for (let n: Element | null = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.5) return c } return [255, 255, 255, 1] }
      const out: unknown[] = []
      for (const t of document.querySelectorAll("main table")) {
        const rows = [...t.querySelectorAll("tbody tr")]
        rows.slice(0, -1).forEach((tr, ri) => {
          const next = rows[ri + 1]
          const w = [...tr.children].map((c, ci) => {
            const cs = getComputedStyle(c), nc = next.children[ci], ns = nc ? getComputedStyle(nc) : null
            const own = parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== "none"
            const width = own ? cs.borderBottomWidth : ns && parseFloat(ns.borderTopWidth) > 0 ? ns.borderTopWidth : "0px"
            const line = rgb(own ? cs.borderBottomColor : ns ? ns.borderTopColor : "transparent"), ground = bgOf(c)
            const a = lum(line), b = lum(ground)
            // a transparent divider counts as none
            return { ci, width: line[3] < 0.5 ? "0px" : width, ground: ground.slice(0, 3).join(","), ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 }
          })
          const widths = new Set(w.map((x) => x.width))
          // the plain cells are the ones on the row's most common ground; a tinted cell's divider reads at least as
          // well as the plain divider (and at most 1.5 times it)
          const count = new Map<string, number>(); w.forEach((x) => count.set(x.ground, (count.get(x.ground) ?? 0) + 1))
          const plainGround = [...count.entries()].sort((p, q) => q[1] - p[1])[0][0]
          const plainCells = w.filter((x) => x.ground === plainGround && x.width !== "0px")
          const plain = plainCells.length ? Math.min(...plainCells.map((x) => x.ratio)) : 0
          const bad = w.filter((x) => x.width === "0px" || (x.ground !== plainGround && (x.ratio < plain - 0.01 || x.ratio > plain * 1.5 + 0.01)))
          // no plain cell draws a divider: the row has no reference, so it fails rather than pass on a 0 bar
          if (widths.size > 1 || bad.length || !plainCells.length) out.push({ table: t.className || "table", row: ri, widths: [...widths], bad, plainCells: plainCells.length })
        })
      }
      return out
    })
    expect(misses).toEqual([])
  })
}

// The channel table's sideways hint: shown exactly where the table overflows its box, hidden where it fits.
for (const [lang, path] of HOMES) for (const width of [1440, 1200, 1024, 390]) {
  test(`table hint follows the overflow ${lang} ${width}`, async ({ page }) => {
    await open(page, path, width)
    // the page's script measures the table once it has started; before that, CSS alone shows the hint below 1280 px
    await expect(page.locator(".r2-matrix")).toHaveAttribute("data-scrolls", /^(yes|no)$/)
    const m = await page.evaluate(() => {
      const wrap = document.querySelector<HTMLElement>(".r2-matrix .table-wrap")!
      const hint = document.querySelector<HTMLElement>(".r2-matrix .matrix-hint")!
      return { overflows: wrap.scrollWidth > wrap.clientWidth + 1, shown: getComputedStyle(hint).display !== "none", sizes: [wrap.scrollWidth, wrap.clientWidth] }
    })
    expect(m.shown, `scroll ${m.sizes.join("/")}`).toBe(m.overflows)
  })
}
