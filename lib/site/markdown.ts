import { markdownPage } from "@efolusi/meridian/agent"
import { pageText } from "./llms"
import { pageMeta, renderPage, type SitePage } from "./render"
import type { Lang } from "./words"

/**
 * The Markdown copy of a page: title and description, then the text the page shows, without its header, footer and
 * scripts. Headings and lists keep their marks. Made from the page's own markup, so it cannot say anything else.
 */
export function pageMarkdown(page: SitePage, lang: Lang): string {
  const marked = renderPage(page, lang)
    .replace(/<a class="skip-link"[\s\S]*?<\/a>/i, "")
    .replace(/<h([1-6])\b[^>]*>/gi, (_, level: string) => `\n${"#".repeat(Number(level))} `)
    .replace(/<li\b[^>]*>/gi, "\n- ")
  const lines = pageText(marked).split("\n").filter((line) => !/^(-|#+)$/.test(line))
  return markdownPage({ ...pageMeta(page, lang), body: lines.join("\n\n") })
}
