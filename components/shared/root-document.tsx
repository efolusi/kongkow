import type { ReactNode } from "react"
import { languageCookie } from "@efolusi/meridian/lang"
import { themeInitScript } from "@efolusi/meridian/theme"
import { preload } from "react-dom"
import "@/app/globals.css"
import { PRELOAD_FONTS } from "@/lib/fonts"
import type { Lang } from "@/lib/site/words"

// Fonts (Figtree body / Bricolage display / JetBrains mono) ship as @font-face
// from @efolusi/meridian (its base.css, imported via globals.css). No
// next/font: it would rename the families Meridian's tokens name.

/**
 * Before the first paint: Meridian's theme script (the choice its header button stored, else the system's), so a
 * dark page never flashes light, and `m-enter`, the class under which the hero's
 * entrance plays (components/features/site/site.css). Without JavaScript the
 * page stays light and every part shows in its final state.
 */
export const HEAD_SCRIPT = `${themeInitScript()}document.documentElement.classList.add("m-enter")`

/**
 * Remembers the language of the page being read, on the reader's side (the rule of every Efolusi site): the page's
 * answer carries no Set-Cookie, so a cache may keep it, and this script writes the `lang` cookie that the root
 * picker (middleware.ts) reads next time. Only on a page under the layout's own prefix, so a 404 writes nothing.
 * The site's CSP allows inline scripts ('unsafe-inline', next.config.mjs), so no hash is needed.
 */
export function langScript(lang: Lang): string {
  return `(function(){var p=location.pathname;if(p==="/${lang}"||p.indexOf("/${lang}/")===0)document.cookie=${JSON.stringify(languageCookie(lang))}})()`
}

/**
 * The <html> of every page. A root layout is a file, not a request: app/(en) and
 * app/(id) each pass their own language, so the language is part of the
 * prerendered page and nothing has to look at the request to write it. Meridian's base.css fades one page into the
 * next; this design has no such motion, so its opt-out attribute is set.
 */
export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  for (const href of PRELOAD_FONTS) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  return (
    <html lang={lang} data-theme="light" data-type="software" data-page-transition="off" suppressHydrationWarning>
      {/* The App Router writes this <head> into the page; next/head is for the Pages Router only. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: langScript(lang) }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
