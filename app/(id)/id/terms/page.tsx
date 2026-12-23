import { SitePageView } from "@/components/features/site/site-page"
import { pageMetadata } from "@/lib/site/metadata"

export const metadata = pageMetadata("terms", "id")

export default function Page() {
  return <SitePageView page="terms" lang="id" />
}
