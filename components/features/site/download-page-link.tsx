"use client"

import type { SiteLinkProps } from "@efolusi/meridian/marketing/SiteHeader.js"

/**
 * The link of the header on the download page. Meridian marks the current page on the links of the nav only; Download is
 * its filled button, so this link marks that one. The other links pass through as they are.
 */
export function DownloadPageLink(props: SiteLinkProps) {
  const isButton = props.className?.split(" ").includes("ef-btn")
  return <a {...props} aria-current={isButton ? "page" : props["aria-current"]} />
}
