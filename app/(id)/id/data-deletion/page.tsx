import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("data-deletion", "id")

export default function Page() {
  return <SitePageView page="data-deletion" lang="id" />
}
