import type React from "react"
import type { Metadata, Viewport } from "next"
import { headers } from "next/headers"
import "./globals.css"
import { AppProviders } from "@/components/shared/app-providers"
import { SkipLink } from "@/components/shared/skip-link"
import { COPY } from "@/lib/landing/copy"
import { LANG_HEADER, langOfHeader } from "@/lib/landing/lang-header"
import { siteOrigin } from "@/lib/seo/hosts"

// Fonts (Figtree body / Bricolage display / JetBrains mono) ship as @font-face
// and CSS tokens from @efolusi/meridian, imported via globals.css. No next/font.

// Site-wide fallback (pages without their own description, such as the legal
// pages). The landing pages set their own in lib/landing/metadata.ts.
const DESCRIPTION = COPY.en.meta.description

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: "Kongkow",
    template: "%s | Kongkow",
  },
  description: DESCRIPTION,
  icons: {
    icon: "/icon.svg?v=20260917b",
    // Setting `icons` replaces the file-convention tags, so app/apple-icon.png
    // has to be listed here or iOS never sees it.
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Kongkow",
    title: "Kongkow",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Kongkow",
    description: DESCRIPTION,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF9F6" },
    { media: "(prefers-color-scheme: dark)", color: "#191512" },
  ],
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const lang = langOfHeader((await headers()).get(LANG_HEADER))
  return (
    <html lang={lang} suppressHydrationWarning>
      <body suppressHydrationWarning className="font-sans antialiased">
        <SkipLink />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
