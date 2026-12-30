import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("docs", "en")

export default function Page() {
  return <SitePageView page="docs" lang="en" />
}
