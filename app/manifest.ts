import type { MetadataRoute } from "next"
import { BOX_INK } from "@/lib/site/logo"
import { pageMeta } from "@/lib/site/render"
import { ICON_VERSION } from "@/lib/site/metadata"

// The icons are the shared favicon set (efolusi/efolusi brand/logos/favicons/kongkow), copied into public/ as is.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kongkow",
    short_name: "Kongkow",
    description: pageMeta("index", "en").description,
    start_url: "/",
    display: "standalone",
    background_color: BOX_INK,
    theme_color: BOX_INK,
    icons: [
      { src: `/icon-192.png?v=${ICON_VERSION}`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `/icon-512.png?v=${ICON_VERSION}`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `/icon-maskable-512.png?v=${ICON_VERSION}`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
