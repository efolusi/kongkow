import type { ReactNode } from "react"
import { preload } from "react-dom"
import "@/app/globals.css"
import { PRELOAD_FONTS } from "@/lib/fonts"
import type { Lang } from "@/lib/site/words"

// Fonts (Figtree body / Bricolage display / JetBrains mono) ship as @font-face
// from @efolusi/meridian (tokens/fonts.css, imported via globals.css). No
// next/font: it would rename the families Meridian's tokens name.

/**
 * Before the first paint: the theme the viewer chose (or the system's), so a
 * dark page never flashes light, and `m-enter`, the class under which the hero's
 * entrance plays (components/features/site/site.css). Without JavaScript the
 * page stays light and every part shows in its final state.
 */
export const HEAD_SCRIPT = `(function(){var r=document.documentElement;try{var t=localStorage.getItem("kongkow_theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";r.dataset.theme=t}catch(e){}r.classList.add("m-enter")})()`

/**
 * The <html> of every page. A root layout is a file, not a request: app/(en) and
 * app/(id) each pass their own language, so the language is part of the
 * prerendered page and nothing has to look at the request to write it.
 */
export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  for (const href of PRELOAD_FONTS) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  return (
    <html lang={lang} data-theme="light" data-type="software" suppressHydrationWarning>
      {/* The App Router writes this <head> into the page; next/head is for the Pages Router only. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
