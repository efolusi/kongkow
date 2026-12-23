import { LEGAL_DOCS } from "../legal/pages"
import type { SitePage } from "./render"

/**
 * The day the content of each page last changed, YYYY-MM-DD: the sitemap's lastmod and the docs page's
 * dateModified. Not the build time. test/site-dates.test.ts holds each date to the git history of the files the
 * page is made from, so a change to the words without a new date fails.
 */
export const CONTENT_UPDATED: Record<Exclude<SitePage, "terms" | "privacy" | "data-deletion">, string> = {
  index: "2026-12-24",
  pricing: "2026-12-24",
  compare: "2026-12-24",
  docs: "2026-12-24",
  download: "2026-12-24",
  states: "2026-12-24",
}

export function updatedOf(page: SitePage): string {
  if (page === "terms" || page === "privacy" || page === "data-deletion") return LEGAL_DOCS[page].en.updated
  return CONTENT_UPDATED[page]
}
