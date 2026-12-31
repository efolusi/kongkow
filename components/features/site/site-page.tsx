import { SiteBehaviour } from "./site-behaviour"
import { KongkowHeader } from "./site-header"
import { renderPage, type SitePage } from "@/lib/site/render"
import { jsonLd } from "@/lib/site/structured-data"
import type { Lang } from "@/lib/site/words"

/**
 * One page of the site, the not-found page included: Meridian's header, the
 * design's markup (lib/site/render.js), rendered on the server, its structured
 * data, and the small script that wires the copy buttons, the tabs and the
 * section moments. The page reads and links in full without the script.
 */
export function SitePageView({ page, lang }: { page: SitePage | "not-found"; lang: Lang }) {
  const ld = page === "not-found" ? null : jsonLd(page, lang)
  return (
    <>
      {ld ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} /> : null}
      <KongkowHeader page={page} lang={lang} />
      <div className="site" dangerouslySetInnerHTML={{ __html: renderPage(page, lang) }} />
      <SiteBehaviour />
    </>
  )
}
