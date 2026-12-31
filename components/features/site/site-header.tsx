import { SiteHeader } from "@efolusi/meridian/marketing/SiteHeader.js"
import { PAGES, REPO, T } from "@/lib/site/design/copy.js"
import { LOGO, pathOf, switchOf, type SitePage } from "@/lib/site/render"
import type { Lang } from "@/lib/site/words"
import { DownloadPageLink } from "./download-page-link"

/**
 * The header of every page: Meridian's SiteHeader with this site's links and tools. Its labels ("Open menu", the skip
 * link, the theme and language names) are Meridian's own, in the page's language. The bar folds at 911 px, the width
 * the Indonesian words need; app/globals.css loads the rules of that fold. What keeps this site's look on Meridian's
 * parts is in site.css, section "header".
 */
export function KongkowHeader({ page, lang }: { page: SitePage | "not-found"; lang: Lang }) {
  const t = T[lang]
  const other: Lang = lang === "en" ? "id" : "en"
  // the nav holds four links; Download is the one filled button after the tools, never a nav link
  const links = (PAGES.nav as [SitePage, string][])
    .map(([p]) => p)
    .filter((p): p is Exclude<SitePage, "download" | "terms" | "privacy" | "data-deletion" | "states"> => p !== "download")
    .map((p) => ({ label: t.nav[p], href: pathOf(p, lang), current: p === page }))
  return (
    <SiteHeader
      lang={lang}
      fold={911}
      brand={
        <>
          <span className="logo-box" dangerouslySetInnerHTML={{ __html: LOGO }} />
          <span>Kongkow</span>
        </>
      }
      brandHref={pathOf("index", lang)}
      brandLabel={t.homeLabel}
      links={links}
      linkComponent={page === "download" ? DownloadPageLink : undefined}
      tools={{
        language: { code: other, href: switchOf(page === "not-found" ? "index" : page, other) },
        github: REPO,
        primary: { label: t.nav.download, href: pathOf("download", lang) },
      }}
    />
  )
}
