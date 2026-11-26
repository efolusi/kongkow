import type { Metadata } from "next"
import { LandingPage } from "@/components/features/landing/landing-page"

const TITLE = "Kongkow · draft, schedule and publish from one command"
const DESCRIPTION =
  "A local command line that drafts, schedules and publishes your posts to Telegram, Mastodon, Bluesky and a file folder. For you and your AI agent."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Kongkow",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
}

export default function HomePage() {
  return <LandingPage />
}
