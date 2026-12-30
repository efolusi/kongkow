import { robotsTxt } from "@efolusi/meridian/agent"
import { PRODUCTION_HOST, isProductionHost } from "@/lib/seo/hosts"

// Built once at deploy time and served as a static file. A route handler, because Next's robots metadata has no
// field for the Content-Signal line. The crawler groups and the signal are Meridian's, the same on every Efolusi site.
export const dynamic = "force-static"

/**
 * Not pages: the health answer, the shell Next serves for a crash of the root layout, and the inner address of the
 * Markdown copies, which are read at /en/pricing.md (next.config.mjs).
 */
const DISALLOW = ["/healthz", "/_global-error", "/markdown/"]

export function GET(): Response {
  // Only the production host is indexable. Every other host (local, previews) answers Disallow and names no
  // sitemap: pointing a crawler at a preview's pages is the opposite of what that Disallow is for.
  const body = isProductionHost()
    ? robotsTxt({ sitemap: `https://${PRODUCTION_HOST}/sitemap.xml`, disallow: DISALLOW })
    : "User-agent: *\nDisallow: /\n"
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } })
}
