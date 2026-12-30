import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("data-deletion", "en")

export default function Page() {
  return <SitePageView page="data-deletion" lang="en" />
}
