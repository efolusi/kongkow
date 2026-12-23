import type { Metadata, Viewport } from "next"
import { siteOrigin } from "../seo/hosts"
import { pageMeta, pathOf, type SitePage } from "./render"
import type { Lang } from "./words"

/** Size of the social card, the one every network accepts as a large image. */
export const OG_SIZE = { width: 1200, height: 630 } as const
/** Where each language's card is served (app/og/<lang>.png). */
export const OG_PATHS: Record<Lang, string> = { en: "/og/en.png", id: "/og/id.png" }

/** The release of the icon files; it changes the icon addresses so browsers fetch the new icons. */
export const ICON_VERSION = "2026-12-24"

const OG_LOCALE: Record<Lang, string> = { en: "en_US", id: "id_ID" }

/** Pages a search engine should not list: the states page shows control states for review, not the product. */
export const UNLISTED: readonly SitePage[] = ["states"]

/**
 * Metadata every page of one root layout starts from: the icons of the shared
 * favicon set (efolusi/efolusi brand/logos/favicons/kongkow), the manifest and the release marker.
 */
export function siteMetadata(lang: Lang): Metadata {
  const { title, description } = pageMeta("index", lang)
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: title, template: "%s" },
    description,
    icons: {
      icon: [
        { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: "32x32" },
        { url: `/icon.svg?v=${ICON_VERSION}`, type: "image/svg+xml" },
      ],
      apple: `/apple-touch-icon.png?v=${ICON_VERSION}`,
    },
    manifest: "/manifest.webmanifest",
    // The commit this build was made from, the same value /healthz answers; the check after a deploy reads both.
    other: { release: process.env.RELEASE_SHA || "dev" },
  }
}

export const siteViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FCFBF9" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1814" },
  ],
}

/** Title, description, the language versions and the social card of one page. */
export function pageMetadata(page: SitePage, lang: Lang): Metadata {
  const { title, description } = pageMeta(page, lang)
  const card = { url: OG_PATHS[lang], width: OG_SIZE.width, height: OG_SIZE.height, alt: title }
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: pathOf(page, lang),
      languages: { en: pathOf(page, "en"), id: pathOf(page, "id"), "x-default": pathOf(page, "en") },
    },
    openGraph: { type: "website", locale: OG_LOCALE[lang], url: pathOf(page, lang), siteName: "Kongkow", title, description, images: [card] },
    twitter: { card: "summary_large_image", title, description, images: [OG_PATHS[lang]] },
    ...(UNLISTED.includes(page) ? { robots: { index: false, follow: true } } : {}),
  }
}
