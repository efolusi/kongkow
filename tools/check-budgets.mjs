#!/usr/bin/env node
// Kind 8, budgets: the page weight of every site page, English and Indonesian, against budgets.json.
// For each page it measures what a first visit downloads: the HTML, and every same-site script and
// stylesheet the HTML names (the first-load JS and CSS). Sizes are gzip, as a browser receives them.
// It reads the pages from the built site served by `next start`, so the numbers are the bytes a visitor
// gets, not a guess from the build manifest. Build first (`pnpm run build`).
//
//   node tools/check-budgets.mjs
import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import { gzipSync } from "node:zlib"

const PORT = 4401
const ORIGIN = `http://127.0.0.1:${PORT}`
const budgets = JSON.parse(readFileSync(new URL("../budgets.json", import.meta.url), "utf8"))

// The page list of lib/site/render.js (SITE_PAGES); read as text, since that module imports TypeScript.
const src = readFileSync(new URL("../lib/site/render.js", import.meta.url), "utf8")
const list = src.match(/export const SITE_PAGES = \[([^\]]+)\]/)
if (!list) throw new Error("SITE_PAGES not found in lib/site/render.js")
const pages = [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
const paths = ["en", "id"].flatMap((lang) => pages.map((p) => `/${lang}${p === "index" ? "" : `/${p}`}`))

const gz = (buf) => gzipSync(buf, { level: 9 }).length
const kb = (n) => `${(n / 1024).toFixed(1)} KB`

async function get(path) {
  const res = await fetch(ORIGIN + path, { redirect: "manual" })
  if (res.status !== 200) throw new Error(`${path}: status ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

// same-site addresses of <script src> and <link rel=stylesheet href>
function assets(html) {
  const js = new Set()
  const css = new Set()
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) js.add(m[1])
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = m[0]
    if (!/\brel="stylesheet"/.test(tag)) continue
    const href = tag.match(/\bhref="([^"]+)"/)
    if (href) css.add(href[1])
  }
  const local = (u) => u.replace(/&amp;/g, "&").startsWith("/") && !u.startsWith("//")
  return { js: [...js].filter(local), css: [...css].filter(local) }
}

async function waitUp() {
  for (let i = 0; i < 120; i++) {
    try {
      await fetch(ORIGIN + "/en", { redirect: "manual" })
      return
    } catch {
      await new Promise((r) => setTimeout(r, 500))
    }
  }
  throw new Error("next start did not answer within 60 s")
}

const server = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT)], { stdio: "ignore" })
let failed = false
try {
  await waitUp()
  const cache = new Map()
  const size = async (u) => {
    if (!cache.has(u)) cache.set(u, gz(await get(u.replace(/&amp;/g, "&"))))
    return cache.get(u)
  }
  const rows = []
  for (const path of paths) {
    const body = await get(path)
    const { js, css } = assets(body.toString("utf8"))
    const row = { path, htmlGzip: gz(body), jsGzip: 0, cssGzip: 0 }
    for (const u of js) row.jsGzip += await size(u)
    for (const u of css) row.cssGzip += await size(u)
    row.totalGzip = row.htmlGzip + row.jsGzip + row.cssGzip
    rows.push(row)
  }
  const keys = ["htmlGzip", "jsGzip", "cssGzip", "totalGzip"]
  for (const r of rows) {
    const over = keys.filter((k) => r[k] > budgets[k])
    if (over.length) failed = true
    console.log(`${over.length ? "OVER" : "ok  "} ${r.path.padEnd(22)} ` + keys.map((k) => `${k.replace("Gzip", "")} ${kb(r[k])}`).join("  ") + (over.length ? `  over: ${over.join(", ")}` : ""))
  }
  console.log("\nlargest page per budget, its limit, and a suggested limit (largest + 10%):")
  for (const k of keys) {
    const max = Math.max(...rows.map((r) => r[k]))
    console.log(`  ${k.padEnd(10)} largest ${kb(max).padStart(9)}  limit ${kb(budgets[k]).padStart(9)}  suggested ${Math.ceil(max * 1.1)}`)
  }
} catch (err) {
  console.error(err)
  failed = true
} finally {
  server.kill()
}
process.exit(failed ? 1 : 0)
