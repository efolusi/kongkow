import type { MetadataRoute } from "next"
import { PRODUCTION_HOST, isProductionHost } from "@/lib/seo/hosts"
import { UNLISTED } from "@/lib/site/metadata"
import { SITE_PAGES, pathOf, type SitePage } from "@/lib/site/render"
import { updatedOf } from "@/lib/site/updated"
import { LANGS } from "@/lib/site/words"

/** The pages a search engine lists: every page of the site but the states page. */
export const LISTED_PAGES: readonly SitePage[] = SITE_PAGES.filter((page) => !UNLISTED.includes(page))

/** Every listed page in both languages, so a test can hold the list to what the site serves. */
export const PUBLIC_PATHS = LISTED_PAGES.flatMap((page) => LANGS.map((lang) => pathOf(page, lang)))

/**
 * Every page a visitor can read, each in English and Indonesian, with the day its content last changed and its
 * language versions. Everything else the old app served is gone or sits behind a redirect (middleware.ts), and
 * listing a redirecting URL only burns crawl budget.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Non-production hosts answer Disallow: / in robots.txt, so there is nothing
  // to advertise: an empty urlset rather than a list of preview URLs.
  if (!isProductionHost()) return []
  const url = (page: SitePage, lang: (typeof LANGS)[number]) => `https://${PRODUCTION_HOST}${pathOf(page, lang)}`
  return LISTED_PAGES.flatMap((page) =>
    LANGS.map((lang) => ({
      url: url(page, lang),
      lastModified: updatedOf(page),
      alternates: { languages: { en: url(page, "en"), id: url(page, "id"), "x-default": `https://${PRODUCTION_HOST}/` } },
    })),
  )
}
