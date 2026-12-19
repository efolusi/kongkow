import { ImageResponse } from "next/og"
import { COPY, type Lang } from "./copy"
import { OG_SIZE } from "./og"
import { KONGKOW_MARK_PATH, KONGKOW_MARK_VIEWBOX } from "@/components/shared/brand-mark"

/**
 * The social card of one language: the mark, the name and the tagline of the
 * page (COPY[lang].meta.card). The mark mirrors components/shared/brand-mark.tsx.
 */
export function OgCard({ lang }: { lang: Lang }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
        background: "#2C1709",
        color: "#F8F4E6",
      }}
    >
      <svg viewBox={KONGKOW_MARK_VIEWBOX} width={220} height={220} fill="#F8F4E6">
        <path d={KONGKOW_MARK_PATH} fillRule="evenodd" clipRule="evenodd" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>Kongkow</div>
        <div style={{ fontSize: 40, opacity: 0.8, maxWidth: 760 }}>{COPY[lang].meta.card}</div>
      </div>
    </div>
  )
}

export function ogCardResponse(lang: Lang) {
  return new ImageResponse(<OgCard lang={lang} />, { ...OG_SIZE })
}
