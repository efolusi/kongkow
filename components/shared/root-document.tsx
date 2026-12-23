import type { ReactNode } from "react"
import { preload } from "react-dom"
import "@/app/globals.css"
import { AppProviders } from "@/components/shared/app-providers"
import { SkipLink } from "@/components/shared/skip-link"
import { PRELOAD_FONTS } from "@/lib/fonts"
import { COPY, type Lang } from "@/lib/landing/copy"

// Fonts (Figtree body / Bricolage display / JetBrains mono) ship as @font-face
// and CSS tokens from @efolusi/meridian, imported via globals.css. No next/font:
// it would rename the families Meridian's tokens name. The body font is
// preloaded (lib/fonts.ts); globals.css gives the display face a size-matched
// stand-in, so the heading keeps its lines when the font arrives.

/**
 * The <html> of every page. A root layout is a file, not a request: app/(en) and
 * app/(id) each pass their own language, so the language is part of the
 * prerendered page and nothing has to look at the request to write it.
 */
export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  for (const href of PRELOAD_FONTS) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  return (
    <html lang={lang} data-theme="light" suppressHydrationWarning>
      <body suppressHydrationWarning className="font-sans antialiased">
        <SkipLink>{COPY[lang].header.skipLabel}</SkipLink>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
