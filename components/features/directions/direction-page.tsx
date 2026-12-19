import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DirectionA } from "./direction-a"
import { DirectionB } from "./direction-b"
import { DirectionC } from "./direction-c"
import type { Lang } from "@/lib/directions/story"

import "./directions.css"

/** Design branch only: three art directions to choose from. Never indexed. */
export const DIRECTIONS = ["a", "b", "c"] as const

export const directionMetadata: Metadata = {
  title: "Kongkow art directions",
  robots: { index: false, follow: false },
}

export function DirectionPage({ lang, d }: { lang: Lang; d: string }) {
  if (d === "a") return <DirectionA lang={lang} />
  if (d === "b") return <DirectionB lang={lang} />
  if (d === "c") return <DirectionC lang={lang} />
  notFound()
}
