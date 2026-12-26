import type { Lang } from "./words"

export type SitePage = "index" | "pricing" | "compare" | "docs" | "download" | "terms" | "privacy" | "data-deletion" | "states"
export declare const SITE_PAGES: SitePage[]
export declare const LOGO: string
export declare function esc(s: unknown): string
export declare function pathOf(page: SitePage, lang: Lang): string
export declare function pageMeta(page: SitePage, lang: Lang): { title: string; description: string }
export declare function renderPage(page: SitePage | "not-found", lang: Lang): string
export declare function pageName(page: SitePage, lang: Lang): string
export declare function badgeClass(variant: "soon" | "secondary" | "success"): string
export declare const MATRIX_VARIANT: "band" | "folded"
export declare function matrixParts(mx: unknown, variant: "band" | "folded"): { folded: boolean; head1: string; head2: string; body: string; legend: string }
