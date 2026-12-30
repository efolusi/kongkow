/**
 * The site pages under each language: English under /en, Indonesian under /id. A test keeps this list equal to
 * SITE_PAGES of lib/site/render.js (not imported here, so the renderer stays out of the middleware and Worker bundles).
 */
export const LANGUAGE_PAGES = ["pricing", "compare", "docs", "download", "terms", "privacy", "data-deletion", "states"] as const

/** The address of every page, in both languages: /en, /en/pricing, ... */
export const PAGE_PATHS: readonly string[] = ["en", "id"].flatMap((lang) => [`/${lang}`, ...LANGUAGE_PAGES.map((page) => `/${lang}/${page}`)])
