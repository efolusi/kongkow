import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("states", "id")

export default function Page() {
  return <SitePageView page="states" lang="id" />
}
