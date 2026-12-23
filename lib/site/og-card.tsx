import { ImageResponse } from "next/og"
import { R2 } from "./design/home2.js"
import { BOX_INK, MARK_GREEN, MARK_PATH, MARK_VIEWBOX } from "./logo"
import { OG_SIZE } from "./metadata"
import type { Lang } from "./words"

/**
 * The social card of one language: the boxed logo, the name and the hero heading of the home page, on kongkow's
 * dark ground with its green.
 */
export function OgCard({ lang }: { lang: Lang }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 56, padding: "0 96px", background: BOX_INK, color: "#F3EFE7" }}>
      <div style={{ width: 220, height: 220, borderRadius: 53, background: MARK_GREEN, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <svg viewBox={MARK_VIEWBOX} width={154} height={154} fill={BOX_INK}>
          <path d={MARK_PATH} fillRule="evenodd" />
        </svg>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4, lineHeight: 1, color: MARK_GREEN }}>Kongkow</div>
        <div style={{ fontSize: 44, lineHeight: 1.2, maxWidth: 720 }}>{R2[lang].hero.h1}</div>
      </div>
    </div>
  )
}

export function ogCardResponse(lang: Lang) {
  return new ImageResponse(<OgCard lang={lang} />, { ...OG_SIZE })
}
