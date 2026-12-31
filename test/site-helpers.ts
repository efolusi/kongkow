import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { LISTED_PAGES } from "../app/sitemap"
import { KongkowHeader } from "../components/features/site/site-header"
import { renderPage, type SitePage } from "../lib/site/render"
import { LANGS, type Lang } from "../lib/site/words"

/** Every page and language the sitemap lists, as [page, lang] pairs. */
export const LISTED: Array<readonly [SitePage, Lang]> = LISTED_PAGES.flatMap((page) => LANGS.map((lang) => [page, lang] as const))

/** Every string leaf of a value. */
export function strings(value: unknown): string[] {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === "object") return Object.values(value).flatMap(strings)
  return []
}

const cache = new Map<string, string>()
/** The markup of a page as the site serves it inside <body>: Meridian's header, then the page. */
export function html(page: SitePage, lang: Lang): string {
  const key = `${page}/${lang}`
  if (!cache.has(key)) cache.set(key, renderToStaticMarkup(createElement(KongkowHeader, { page, lang })) + renderPage(page, lang))
  return cache.get(key) as string
}

/** The words a person or a screen reader gets from markup: text and the attributes that are read out. */
export function readText(markup: string): string {
  const body = markup.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
  const read = [...body.matchAll(/\s(?:aria-label|alt|title|content|placeholder)="([^"]*)"/gi)].map((m) => m[1])
  return `${body.replace(/<[^>]+>/g, " ")} ${read.join(" ")}`
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

/** The text of the main part of a page only, without the header, the menu and the footer. */
export function mainText(markup: string): string {
  const main = /<main[\s\S]*<\/main>/.exec(markup)?.[0] ?? ""
  return readText(main.replace(/<svg[\s\S]*?<\/svg>/g, " ")).replace(/\s+/g, " ")
}
