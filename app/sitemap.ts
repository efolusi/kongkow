import type { MetadataRoute } from "next"
import { LEGAL_PAGES, LEGAL_PATHS } from "@/lib/legal/part"
import { PRODUCTION_HOST, isProductionHost } from "@/lib/seo/hosts"

/**
 * Every page a visitor can read: the landing page and the legal pages, each in
 * both languages.
 *
 * Deliberately short. Everything else the old app served is gone or sits behind
 * a redirect (middleware.ts), and listing a redirecting URL only burns crawl
 * budget.
 */
export const PUBLIC_PATHS = ["/", "/id", ...LEGAL_PAGES.flatMap((page) => [LEGAL_PATHS[page].en, LEGAL_PATHS[page].id])]

const LANDING_PATHS = ["/", "/id"]

export default function sitemap(): MetadataRoute.Sitemap {
  // Non-production hosts answer Disallow: / in robots.txt, so there is nothing
  // to advertise: an empty urlset rather than a list of preview URLs.
  if (!isProductionHost()) return []
  return PUBLIC_PATHS.map((path) => ({
    url: `https://${PRODUCTION_HOST}${path}`,
    changeFrequency: LANDING_PATHS.includes(path) ? ("daily" as const) : ("monthly" as const),
    priority: LANDING_PATHS.includes(path) ? 1 : 0.3,
  }))
}
