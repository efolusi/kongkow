import type { Metadata } from "next"
import { COPY, PATHS, type Lang } from "./copy"

/**
 * Metadata of one landing page. Both languages list each other as alternates,
 * so a search engine shows the page in the visitor's language.
 */
export function landingMetadata(lang: Lang): Metadata {
  const { meta, ogLocale } = COPY[lang]
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: PATHS[lang],
      languages: { en: PATHS.en, id: PATHS.id, "x-default": PATHS.en },
    },
    openGraph: {
      type: "website",
      locale: ogLocale,
      url: PATHS[lang],
      siteName: "Kongkow",
      title: meta.title,
      description: meta.description,
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
  }
}
