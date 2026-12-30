#!/usr/bin/env node
// Kind 8, budgets: the page weight of every site page, English and Indonesian, against budgets.json.
// For each page it measures what a first visit downloads: the HTML, every same-site script and stylesheet
// the HTML names or preloads (the first-load JS and CSS), and the fonts it preloads. Each size is the bytes
// on the wire: the body as the built site (`next start`) sends it with `Accept-Encoding: gzip`, before any
// decoding. Build first (`pnpm run build`).
//
//   node tools/check-budgets.mjs
import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import { request } from "node:http"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { gunzipSync } from "node:zlib"

const PORT = 4401
const ORIGIN = `http://127.0.0.1:${PORT}`
const budgets = JSON.parse(readFileSync(new URL("../budgets.json", import.meta.url), "utf8"))

// The page list of lib/site/render.js (SITE_PAGES); read as text, since that module imports TypeScript.
const src = readFileSync(new URL("../lib/site/render.js", import.meta.url), "utf8")
const list = src.match(/export const SITE_PAGES = \[([^\]]+)\]/)
if (!list) throw new Error("SITE_PAGES not found in lib/site/render.js")
const pages = [...list[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1])
// "index" plus at least the eight pages of the approved design; an empty or short list fails, never passes
if (pages.length < 9 || !pages.includes("index")) throw new Error(`SITE_PAGES read as ${JSON.stringify(pages)}: expected at least 9 pages with index`)
const paths = ["en", "id"].flatMap((lang) => pages.map((p) => `/${lang}${p === "index" ? "" : `/${p}`}`))

const kb = (n) => `${(n / 1024).toFixed(1)} KB`

// one GET; returns the status, the bytes on the wire and the decoded body
function get(path) {
  return new Promise((resolve, reject) => {
    const req = request(ORIGIN + path, { headers: { "accept-encoding": "gzip" } }, (res) => {
      const parts = []
      res.on("data", (c) => parts.push(c))
      res.on("end", () => {
        const wire = Buffer.concat(parts)
        const body = res.headers["content-encoding"] === "gzip" ? gunzipSync(wire) : wire
        resolve({ status: res.statusCode, wire: wire.length, body })
      })
      res.on("error", reject)
    })
    req.on("error", reject)
    req.end()
  })
}

async function ok(path) {
  const res = await get(path)
  if (res.status !== 200) throw new Error(`${path}: status ${res.status}`)
  return res
}

// same-site addresses of <script src>, stylesheets, and preloads (script, style, font, modulepreload)
function assets(html) {
  const out = { js: new Set(), css: new Set(), font: new Set() }
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) out.js.add(m[1])
  for (const m of html.matchAll(/<link\b[^>]*>/g)) {
    const tag = m[0]
    const href = tag.match(/\bhref="([^"]+)"/)?.[1]
    const rel = tag.match(/\brel="([^"]+)"/)?.[1]
    const as = tag.match(/\bas="([^"]+)"/)?.[1]
    if (!href) continue
    if (rel === "stylesheet" || (rel === "preload" && as === "style")) out.css.add(href)
    else if (rel === "modulepreload" || (rel === "preload" && as === "script")) out.js.add(href)
    else if (rel === "preload" && as === "font") out.font.add(href)
  }
  const local = (u) => u.startsWith("/") && !u.startsWith("//")
  const pick = (set) => [...set].map((u) => u.replace(/&amp;/g, "&")).filter(local)
  return { js: pick(out.js), css: pick(out.css), font: pick(out.font) }
}

// next is started directly (not through pnpm) in its own process group, so killing the group leaves no orphan
const NEXT = join(dirname(createRequire(import.meta.url).resolve("next/package.json")), "dist/bin/next")
const server = spawn(process.execPath, [NEXT, "start", "-p", String(PORT)], { stdio: "ignore", detached: true })
let exited = null
const died = new Promise((resolve) => server.on("exit", (code, signal) => resolve((exited = `next start exited (code ${code}, signal ${signal})`))))
const alive = (p) => Promise.race([p, died.then((why) => Promise.reject(new Error(why)))])

// up only when a known page answers 200, so another server on the port, or a dead child, never counts
async function waitUp() {
  for (let i = 0; i < 120; i++) {
    if (exited) throw new Error(exited)
    try {
      if ((await get("/en")).status === 200) return
    } catch {
      // not listening yet
    }
    await alive(new Promise((r) => setTimeout(r, 500)))
  }
  throw new Error("next start did not answer 200 on /en within 60 s")
}

let failed = false
try {
  await alive(waitUp())
  const cache = new Map()
  const size = async (u) => {
    if (!cache.has(u)) cache.set(u, (await ok(u)).wire)
    return cache.get(u)
  }
  const rows = []
  for (const path of paths) {
    const page = await alive(ok(path))
    const { js, css, font } = assets(page.body.toString("utf8"))
    const row = { path, html: page.wire, js: 0, css: 0, font: 0 }
    for (const u of js) row.js += await alive(size(u))
    for (const u of css) row.css += await alive(size(u))
    for (const u of font) row.font += await alive(size(u))
    row.total = row.html + row.js + row.css + row.font
    rows.push(row)
  }
  if (rows.length !== paths.length || rows.length === 0) throw new Error("not every page was measured")
  const keys = ["html", "js", "css", "font", "total"]
  for (const r of rows) {
    const over = keys.filter((k) => r[k] > budgets[k])
    if (over.length) failed = true
    console.log(`${over.length ? "OVER" : "ok  "} ${r.path.padEnd(22)} ` + keys.map((k) => `${k} ${kb(r[k])}`).join("  ") + (over.length ? `  over: ${over.join(", ")}` : ""))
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
  try {
    process.kill(-server.pid, "SIGTERM")
  } catch {
    // already gone
  }
}
process.exit(failed ? 1 : 0)
