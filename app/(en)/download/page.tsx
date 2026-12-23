import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("download", "en")

export default function Page() {
  return <SitePageView page="download" lang="en" />
}
