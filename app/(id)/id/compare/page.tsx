import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("compare", "id")

export default function Page() {
  return <SitePageView page="compare" lang="id" />
}
