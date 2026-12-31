import { describe, expect, it } from "vitest"
import nextConfig from "../next.config.mjs"
import { withAgentAnswer } from "../lib/seo/agent-answer"
import { PAGE_PATHS } from "../lib/seo/language-pages"
import { PAGE_CACHE_CONTROL, withPageCache } from "../lib/seo/page-cache"
import { pageMarkdown } from "../lib/site/markdown"
import { SITE_PAGES, pageMeta, pathOf } from "../lib/site/render"
import { LANGS } from "../lib/site/words"

const HOST = "https://kongkow.efolusi.com"

/** A stand-in for the site: pages and their .md copies, and the headers OpenNext puts on a prerendered answer. */
function site() {
  const asked: Request[] = []
  const answer = async (request: Request) => {
    asked.push(request)
    const { pathname } = new URL(request.url)
    const headers = new Headers({ "cache-control": "s-maxage=31536000", vary: "rsc, Accept-Encoding" })
    if (pathname.endsWith(".md")) {
      headers.set("content-type", "text/markdown; charset=utf-8")
      return new Response("copy", { headers })
    }
    headers.set("content-type", "text/html; charset=utf-8")
    return new Response("page", { status: pathname.includes("nope") ? 404 : 200, headers })
  }
  const get = async (path: string, headers: Record<string, string> = {}) =>
    withPageCache(await withAgentAnswer(new Request(`${HOST}${path}`, { headers }), answer))
  return { asked, get }
}

const BROWSER = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"

describe("a page as an agent asks for it", () => {
  it.each(PAGE_PATHS)("%s is Markdown to Accept: text/markdown, from its own copy", async (path) => {
    const { asked, get } = site()
    const res = await get(path, { accept: "text/markdown", "if-none-match": '"html"', cookie: "lang=id" })
    expect(res.status).toBe(200)
    expect(await res.text()).toBe("copy")
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(res.headers.get("vary")).toBe("rsc, Accept-Encoding, Accept")
    expect(asked.map((r) => new URL(r.url).pathname)).toEqual([`${path}.md`])
    // the reader's own headers stay out: an If-None-Match of the HTML would turn the copy into a 304
    expect([...asked[0].headers.keys()]).toEqual([])
  })

  it.each(PAGE_PATHS)("%s is HTML to a browser, and names its Markdown copy", async (path) => {
    for (const accept of [BROWSER, "*/*", "text/html, text/markdown", "text/markdown;q=0.5, text/html"]) {
      const res = await site().get(path, { accept })
      expect(await res.text(), accept).toBe("page")
      expect(res.headers.get("vary"), accept).toBe("rsc, Accept-Encoding, Accept")
      expect(res.headers.get("link"), accept).toBe(
        `</llms.txt>; rel="describedby"; type="text/plain", <${path}.md>; rel="alternate"; type="text/markdown", </.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"`,
      )
    }
  })

  it("keeps the page cache rule and sets no cookie, in both forms", async () => {
    for (const accept of [BROWSER, "text/markdown"]) {
      const res = await site().get("/en/pricing", { accept })
      expect(res.headers.get("cache-control")).toBe(PAGE_CACHE_CONTROL)
      expect(res.headers.get("set-cookie")).toBeNull()
    }
  })

  it("leaves every other address as it is, a not-found page included", async () => {
    for (const path of ["/", "/en/nope", "/id/nope", "/llms.txt", "/en/pricing.md", "/healthz"]) {
      const { asked, get } = site()
      const res = await get(path, { accept: "text/markdown" })
      expect(asked.map((r) => new URL(r.url).pathname), path).toEqual([path])
      expect(res.headers.get("link"), path).toBeNull()
    }
  })
})

describe("the Markdown copies", () => {
  const pages = LANGS.flatMap((lang) => SITE_PAGES.map((page) => [page, lang] as const))

  it("stand beside every page of the site and nothing else", async () => {
    expect([...PAGE_PATHS].sort()).toEqual(pages.map(([page, lang]) => pathOf(page, lang)).sort())
    const rules = await nextConfig.rewrites?.()
    const before = rules && !Array.isArray(rules) ? (rules.beforeFiles ?? []) : []
    expect(before.map((r) => [r.source, r.destination]).sort()).toEqual(
      pages.map(([page, lang]) => [`${pathOf(page, lang)}.md`, `/markdown/${lang}/${page === "index" ? "home" : page}`]).sort(),
    )
  })

  it.each(pages)("%s in %s starts with its title and description, then the text without markup or menus", (page, lang) => {
    const text = pageMarkdown(page, lang)
    const { title, description } = pageMeta(page, lang)
    expect(text.startsWith(`---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n---\n\n`)).toBe(true)
    const body = text.slice(text.indexOf("\n---\n\n") + 6)
    expect(body).toMatch(/^# \S/m)
    expect(body).not.toMatch(/<\/?(a|div|span|p|h[1-6]|li|svg|script|header|footer)\b/)
    expect(body).not.toMatch(/Skip to content|Lewati ke konten/)
  })
})
