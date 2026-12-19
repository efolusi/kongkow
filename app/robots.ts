import type { MetadataRoute } from "next"
import { PRODUCTION_HOST, isProductionHost } from "@/lib/seo/hosts"

// Only the production host is indexable; every other host (local, previews)
// answers Disallow so it never competes with production.
export default function robots(): MetadataRoute.Robots {
  if (!isProductionHost()) {
    // No Sitemap line here: pointing a crawler at a preview's URL list is the
    // opposite of what this Disallow is for.
    return { rules: { userAgent: "*", disallow: "/" } }
  }
  return {
    // /healthz is for the deploy check; /_global-error is Next's page for a crash
    // of a root layout, which answers 500 when opened directly.
    rules: { userAgent: "*", allow: "/", disallow: ["/healthz", "/_global-error"] },
    sitemap: `https://${PRODUCTION_HOST}/sitemap.xml`,
    host: `https://${PRODUCTION_HOST}`,
  }
}
