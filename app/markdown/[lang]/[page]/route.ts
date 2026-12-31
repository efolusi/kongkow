import { UNLISTED } from "@/lib/site/metadata"
import { pageMarkdown } from "@/lib/site/markdown"
import { SITE_PAGES, type SitePage } from "@/lib/site/render"
import { LANGS, type Lang } from "@/lib/site/words"

// The Markdown copy of every page, built once at deploy time. Readers use the address beside the page (/en.md,
// /en/pricing.md); next.config.mjs maps it here, because a folder name cannot hold a parameter and ".md" together.
export const dynamic = "force-static"
export const dynamicParams = false

/** The home page is "home" in this address: Next treats a last segment "index" as the folder itself. */
const HOME = "home"

export function generateStaticParams(): Array<{ lang: string; page: string }> {
  return LANGS.flatMap((lang) => SITE_PAGES.map((page) => ({ lang, page: page === "index" ? HOME : page })))
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string; page: string }> }): Promise<Response> {
  const asked = await params
  // dynamicParams is false, so only the values of generateStaticParams get here
  const lang = asked.lang as Lang
  const page = (asked.page === HOME ? "index" : asked.page) as SitePage
  const headers = new Headers({ "content-type": "text/markdown; charset=utf-8" })
  if (UNLISTED.includes(page)) headers.set("x-robots-tag", "noindex")
  return new Response(pageMarkdown(page, lang), { headers })
}
