import { SiteBehaviour } from "./site-behaviour"
import { renderPage, type SitePage } from "@/lib/site/render"
import { jsonLd } from "@/lib/site/structured-data"
import type { Lang } from "@/lib/site/words"

/**
 * One page of the site: the design's markup (lib/site/render.js), rendered on
 * the server, its structured data, and the small script that wires the theme
 * switch, the phone menu, the copy buttons, the tabs and the section moments.
 * The markup reads and links in full without the script.
 */
export function SitePageView({ page, lang }: { page: SitePage; lang: Lang }) {
  const ld = jsonLd(page, lang)
  return (
    <>
      {ld ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} /> : null}
      <div className="site" dangerouslySetInnerHTML={{ __html: renderPage(page, lang) }} />
      <SiteBehaviour />
    </>
  )
}
