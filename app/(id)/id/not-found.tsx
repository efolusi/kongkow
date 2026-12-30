import { SiteBehaviour } from "@/components/features/site/site-behaviour"
import { renderPage } from "@/lib/site/render"

// The not-found page of an address under /id, in Indonesian, inside the Indonesian root layout; its button goes to /id.
export default function IndonesianNotFound() {
  return (
    <>
      <div className="site" dangerouslySetInnerHTML={{ __html: renderPage("not-found", "id") }} />
      <SiteBehaviour />
    </>
  )
}
