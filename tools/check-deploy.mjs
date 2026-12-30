#!/usr/bin/env node
// The check after a deploy (.github/workflows/deploy.yml): the site serves the release that was just
// deployed, every page is the page of that release, every page leaves with the page cache rule of
// lib/seo/page-cache.ts and without Set-Cookie (the page's own script remembers the language), and no Cloudflare cache answered it, so no cache between the visitor and the Worker keeps
// the old page. Every page also names its Markdown copy in a Link header, varies by Accept, and is answered as
// Markdown to a request that prefers it (lib/seo/agent-answer.ts). Then the unhashed files (the text files for agents and a share picture) carry the same rule, and one hashed file of the first page (under
// /_next/static) carries the rule for hashed files of public/_headers.
//
//   node tools/check-deploy.mjs <site> <commit>
//
// First /healthz must name the commit. Then each page is read until it carries
// <meta name="release" content="<commit>">, at most TRIES times, INTERVAL_MS apart. A new deployment takes up
// to a few seconds to reach every Cloudflare location, and until then a request may still be answered by the
// version before, also at 100% of traffic (developers.cloudflare.com/workers/versions-and-deployments/version-skew/).
// So one /healthz that names the commit does not make the next page new: the next request to / may still be
// the old version's page. Every answer of one version is of that version (the
// commit is inlined at build time and a version reads only its own static assets), so each page is waited
// for on its own. An error answer or a failed request (reset, DNS, timeout) is tried again within the same
// wait: the version before may not have a page that is new in this release. A page that stays old for the
// whole wait still fails, and a page a Cloudflare cache answered fails at once.
import { pathToFileURL } from "node:url"

export const PAGES = ["/en", "/id", "/en/pricing", "/en/docs"]
export const PAGE_CACHE_RULE = /^public, max-age=0, must-revalidate/i
/** Unhashed files the Worker answers besides the pages (text for search and AI tools, a share picture); each must carry the page cache rule. */
export const UNHASHED_FILES = ["/llms.txt", "/llms-full.txt", "/og/en.png"]
/** `Accept` as one whole entry of Vary; Accept-Encoding and Accept-Language are other headers. */
const VARIES_BY_ACCEPT = /(^|,)\s*accept\s*(,|$)/i
export const HASHED_CACHE_RULE = /^public, max-age=31536000, immutable/i
/** Cf-Cache-Status values that mean a Cloudflare cache answered instead of the Worker. */
export const CACHED = ["HIT", "STALE", "UPDATING", "REVALIDATED"]
/** 30 tries, 5 s apart: about 2.5 minutes per address, far more than the few seconds a deployment takes. */
export const TRIES = 30
export const INTERVAL_MS = 5000
const REQUEST_TIMEOUT_MS = 20000

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** The reason a request failed, with the code of its cause when there is one (ECONNRESET, ENOTFOUND, ...). */
function reasonOf(error) {
  const cause = error?.cause?.code ?? error?.cause?.message
  return `failed: ${error?.message ?? error}${cause ? ` (${cause})` : ""}`
}

/**
 * Reads `path` until `judge` finds nothing wrong with the answer, and returns that answer. `judge` returns
 * what is wrong as a phrase that follows the path, or throws when one more try cannot help.
 */
async function readUntil({ site, path, headers = {}, tries, intervalMs, sleep, log, failure, judge }) {
  for (let i = 1; ; i++) {
    let problem
    try {
      const response = await fetch(`${site}${path}`, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
      const body = await response.text()
      problem = judge(response, body)
      if (!problem) return response
    } catch (error) {
      if (error instanceof FinalError) throw error
      problem = reasonOf(error)
    }
    if (i === tries) throw new Error(`${failure} after ${tries} ${tries === 1 ? "try" : "tries"}; last try: ${path} ${problem}`)
    log(`${path} ${problem} (try ${i} of ${tries})`)
    await sleep(intervalMs)
  }
}

class FinalError extends Error {}

/**
 * Checks the deploy of `sha` on `site`. Throws an Error that names the first thing that is wrong.
 * @param {{ site: string, sha: string, tries?: number, intervalMs?: number, sleep?: (ms: number) => Promise<unknown>, log?: (line: string) => void }} options
 */
export async function checkDeploy({ site, sha, tries = TRIES, intervalMs = INTERVAL_MS, sleep = wait, log = console.log }) {
  const common = { site, tries, intervalMs, sleep, log }
  await readUntil({
    ...common,
    path: "/healthz",
    failure: `/healthz never named ${sha}`,
    judge: (response, body) => {
      if (!response.ok) return `answered ${response.status}`
      if (!body.includes(`"release":"${sha}"`)) return `answered ${body.slice(0, 120)}`
    },
  })
  let firstHashed
  for (const path of PAGES) {
    const response = await readUntil({
      ...common,
      path,
      failure: `${path} is not the page of ${sha}`,
      judge: (response, html) => {
        const cached = (response.headers.get("cf-cache-status") ?? "").toUpperCase()
        if (CACHED.includes(cached)) throw new FinalError(`${path} was answered by a Cloudflare cache: cf-cache-status: ${cached}`)
        if (!response.ok) return `answered ${response.status}`
        if (!html.includes(`<meta name="release" content="${sha}"`)) return "is still the page of the version before"
        firstHashed ??= /["'](\/_next\/static\/[^"'?#]+)/.exec(html)?.[1]
      },
    })
    const rule = response.headers.get("cache-control") ?? ""
    if (!PAGE_CACHE_RULE.test(rule)) throw new Error(`${path} lacks the page cache rule: cache-control: ${rule}`)
    if (response.headers.has("set-cookie")) throw new Error(`${path} sets a cookie: a page answer must carry no Set-Cookie`)
    const link = response.headers.get("link") ?? ""
    if (!link.includes(`<${path}.md>; rel="alternate"; type="text/markdown"`)) throw new Error(`${path} does not name its Markdown copy: link: ${link}`)
    const vary = response.headers.get("vary") ?? ""
    if (!VARIES_BY_ACCEPT.test(vary)) throw new Error(`${path} does not vary by Accept: vary: ${vary}`)
    log(`${path} is the page of ${sha}`)
  }
  for (const path of PAGES) {
    const response = await readUntil({
      ...common,
      path,
      headers: { accept: "text/markdown" },
      failure: `${path} is not answered as Markdown`,
      judge: (response, text) => {
        if (!response.ok) return `answered ${response.status}`
        const type = response.headers.get("content-type") ?? ""
        if (!/^text\/markdown/i.test(type)) return `answered content-type: ${type}`
        if (!text.startsWith("---\ntitle: ")) return "answered Markdown without its title"
      },
    })
    const rule = response.headers.get("cache-control") ?? ""
    if (!PAGE_CACHE_RULE.test(rule)) throw new Error(`${path} as Markdown lacks the page cache rule: cache-control: ${rule}`)
    if (response.headers.has("set-cookie")) throw new Error(`${path} as Markdown sets a cookie`)
    const vary = response.headers.get("vary") ?? ""
    if (!VARIES_BY_ACCEPT.test(vary)) throw new Error(`${path} as Markdown does not vary by Accept: vary: ${vary}`)
    log(`${path} is answered as Markdown`)
  }
  // A file of the version before may still answer for a few seconds, with the old year-long rule: wait it out.
  for (const path of UNHASHED_FILES) {
    await readUntil({
      ...common,
      path,
      failure: `${path} lacks the page cache rule`,
      judge: (response) => {
        if (!response.ok) return `answered ${response.status}`
        const rule = response.headers.get("cache-control") ?? ""
        if (!PAGE_CACHE_RULE.test(rule)) return `answered cache-control: ${rule}`
      },
    })
    log(`${path} carries the page cache rule`)
  }
  if (!firstHashed) throw new Error("/ names no file under /_next/static")
  // A location still on the version before may not have the new file yet: try it like the pages.
  await readUntil({
    ...common,
    path: firstHashed,
    failure: `${firstHashed} lacks the hashed file rule`,
    judge: (response) => {
      if (!response.ok) return `answered ${response.status}`
      const rule = response.headers.get("cache-control") ?? ""
      if (!HASHED_CACHE_RULE.test(rule)) return `answered cache-control: ${rule}`
    },
  })
  log(`${firstHashed} carries the hashed file rule`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [site, sha] = process.argv.slice(2)
  if (!site || !/^[0-9a-f]{40}$/.test(sha ?? "")) {
    console.error("usage: node tools/check-deploy.mjs <site> <40-character commit>")
    process.exit(2)
  }
  checkDeploy({ site, sha }).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
