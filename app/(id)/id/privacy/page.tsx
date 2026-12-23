import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("privacy", "id")

export default function Page() {
  return <SitePageView page="privacy" lang="id" />
}
