import type { Lang } from "./words"

export type SitePage = "index" | "pricing" | "compare" | "docs" | "download" | "terms" | "privacy" | "data-deletion" | "states"
export declare const SITE_PAGES: SitePage[]
export declare const LOGO: string
export declare function esc(s: unknown): string
export declare function pathOf(page: SitePage, lang: Lang): string
/** Where the language button goes: /id/... for Indonesian, /en/... (308 to the English page) for English. */
export declare function switchOf(page: SitePage, lang: Lang): string
export declare function pageMeta(page: SitePage, lang: Lang): { title: string; description: string }
export declare function renderPage(page: SitePage | "not-found", lang: Lang): string
export declare function pageName(page: SitePage, lang: Lang): string
export declare function badgeClass(variant: "soon" | "secondary" | "success"): string
export declare function matrixParts(mx: unknown): { head1: string; head2: string; body: string; legend: string }
