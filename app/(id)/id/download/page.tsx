import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("download", "id")

export default function Page() {
  return <SitePageView page="download" lang="id" />
}
