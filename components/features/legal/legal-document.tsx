import type React from "react"
import Link from "next/link"
import { BrandMark } from "@/components/shared/brand-mark"
import { REPO_URL } from "@/lib/landing/copy"
import { LEGAL_CONTACT_EMAIL, LEGAL_EFFECTIVE_DATE, LEGAL_ENTITY } from "@/lib/legal/constants"

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/data-deletion", label: "Data deletion" },
] as const

/** Shared shell for Kongkow's public legal pages. Server component, no session needed. */
export function LegalDocument({
  title,
  intro,
  showEffectiveDate = true,
  retiredService = false,
  children,
}: {
  title: string
  intro?: React.ReactNode
  showEffectiveDate?: boolean
  /** The page was written for the retired hosted service: show the note about it, before the intro. */
  retiredService?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background min-w-0">
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="space-y-4">
          <Link href="/" className="inline-flex rounded-lg focus:outline-none focus:ring-2 focus:ring-ring" aria-label="Kongkow home">
            <BrandMark size={36} />
          </Link>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">{title}</h1>
            {showEffectiveDate ? (
              <p className="text-sm text-muted-foreground">
                {LEGAL_ENTITY} · Effective {LEGAL_EFFECTIVE_DATE}
              </p>
            ) : null}
          </div>
          {retiredService ? <RetiredServiceNotice /> : null}
          {intro ? <div className="text-base leading-relaxed text-foreground/90">{intro}</div> : null}
        </header>

        <main id="main" tabIndex={-1} className="mt-8 outline-none space-y-8 text-[0.95rem] leading-relaxed text-foreground/90">{children}</main>

        <footer className="mt-12 border-t border-border pt-6">
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="font-medium text-foreground hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/" className="text-muted-foreground hover:underline">Back to Kongkow</Link>
              </li>
            </ul>
          </nav>
          <p className="mt-4 text-xs text-muted-foreground">&copy; {new Date().getFullYear()} {LEGAL_ENTITY}</p>
        </footer>
      </div>
    </div>
  )
}

/**
 * Shown at the top of the legal pages that were written for the hosted Kongkow
 * service (feed, messages, groups, Settings), which is retired. The pages keep
 * their text; this note says what Kongkow is now and where to ask.
 */
export function RetiredServiceNotice() {
  return (
    <p role="note" className="mt-4 rounded-xl border border-border bg-muted/30 p-4 text-sm leading-relaxed">
      Kongkow is now an open-source command line (
      <ExternalLink href={REPO_URL}>source on GitHub</ExternalLink>) that runs on your own computer. It has no account
      and no sign-in, and it contacts a service only to publish what you ask it to publish and to test a token. The
      hosted Kongkow service that this page describes, with its feed, messages, groups and Settings page, is retired.
      For a question about data from that service, email{" "}
      <ExternalLink href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</ExternalLink>.
    </p>
  )
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  )
}

export function LegalList({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5">{children}</ul>
}

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="font-medium text-foreground underline underline-offset-2" rel="noreferrer">
      {children}
    </a>
  )
}
