import type { Metadata } from "next"
import { SiteBehaviour } from "@/components/features/site/site-behaviour"
import { RootDocument } from "@/components/shared/root-document"
import { renderPage } from "@/lib/site/render"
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
      <div className="site" dangerouslySetInnerHTML={{ __html: renderPage("not-found", "en") }} />
      <SiteBehaviour />
    </RootDocument>
  )
}
