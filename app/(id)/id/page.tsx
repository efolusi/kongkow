import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("index", "id")

export default function Page() {
  return <SitePageView page="index" lang="id" />
}
