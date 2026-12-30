import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("index", "en")

export default function Page() {
  return <SitePageView page="index" lang="en" />
}
