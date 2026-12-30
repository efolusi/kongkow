import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { NOT_FOUND_TITLE_ID } from "@/lib/seo/not-found"

// Any address under /id that names no page: the Indonesian not-found page (../not-found.tsx), with status 404.
// No robots field: notFound() makes Next write its own noindex tag.
export const metadata: Metadata = { title: { absolute: NOT_FOUND_TITLE_ID } }

export default function Missing() {
  notFound()
}
