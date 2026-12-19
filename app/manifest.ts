import type { MetadataRoute } from "next"
import { COPY } from "@/lib/landing/copy"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kongkow",
    short_name: "Kongkow",
    description: COPY.en.meta.description,
    start_url: "/",
    display: "standalone",
    background_color: "#F8F4E6",
    theme_color: "#2C1709",
    icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }, { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }],
  }
}
