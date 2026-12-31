import type { Metadata } from "next"
import { SitePageView } from "@/components/features/site/site-page"
import { RootDocument } from "@/components/shared/root-document"
import { siteMetadata, siteViewport } from "@/lib/site/metadata"
import { NOT_FOUND_TITLE } from "@/lib/seo/not-found"

// No robots field: Next writes its own noindex tag on every answer with status 404, this page included.
export const metadata: Metadata = {
  ...siteMetadata("en"),
  title: { absolute: NOT_FOUND_TITLE },
}
export const viewport = siteViewport

export default function GlobalNotFound() {
  return (
    <RootDocument lang="en">
      <SitePageView page="not-found" lang="en" />
    </RootDocument>
  )
}
