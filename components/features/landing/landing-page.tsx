import { Fragment, type ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { BrandMark } from "@/components/shared/brand-mark"
import { CopyButton } from "@/components/features/landing/copy-button"
import { DestinationIcon } from "@/components/features/landing/destination-icon"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"
import { PublishFlow } from "@/components/features/landing/publish-flow"
import { SectionMenu } from "@/components/features/landing/section-menu"
import {
  COPY,
  INSTALL_LINE,
  LATEST_RELEASE_URL,
  PATHS,
  RELEASES_URL,
  REPO_URL,
  type Copy,
  type Lang,
  type Run,
} from "@/lib/landing/copy"
import { LEGAL_ENTITY } from "@/lib/legal/constants"

import "./landing.css"

/**
 * Public landing page, shown at "/" (English) and "/id" (Indonesian).
 *
 * POSITIONING: Kongkow is an open-source command line that drafts,
 * schedules and publishes posts to Telegram, Mastodon, Bluesky and a folder,
 * for a person and for an AI agent. All text is in lib/landing/copy.ts; the
 * copy rule is stated there. The old hosted app is retired and must not appear
 * here, and nothing may link to an app host (test/no-app-links.test.ts).
 *
 * DESIGN: follows the Efolusi flagship landing standard (landing.css, scoped to
 * `.kl`): 1200/24 container, 64px header, Meridian tokens only, sentence-case
 * copy with no hype.
 */

/*
 * Links on this page are plain anchors, not next/link, on purpose: "/" and "/id"
 * have different root layouts (app/(en), app/(id)), each with its own `<html
 * lang>`, so a click between them has to be a full page load. Next makes one
 * for a link across root layouts anyway; a plain anchor does it without
 * relying on that. test/no-app-links.test.ts keeps next/link out of every page.
 */

/** Renders `code` spans: a backtick in the copy opens and closes inline code. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="kl-ic">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}

/** A command block with its copy button. `copy` is what the button puts on the clipboard. */
function CodeBox({
  copy,
  label,
  labels,
  className = "",
  children,
}: {
  copy: string
  label: string
  labels: Copy["code"]
  className?: string
  children: ReactNode
}) {
  const many = copy.includes("\n")
  return (
    <div className={`kl-codebox ${className}`.trim()}>
      {children}
      <CopyButton text={copy} label={`${many ? labels.copyMany : labels.copyOne}: ${label}`} copied={labels.copied} failed={labels.failed} />
    </div>
  )
}

/** Commands with the lines they print. A command is marked with a prompt (CSS, not copied), its output is quieter. */
function Runs({ runs, label, labels }: { runs: readonly Run[]; label: string; labels: Copy["code"] }) {
  return (
    <CodeBox copy={runs.map((run) => run.command).join("\n")} label={label} labels={labels}>
      <pre className="kl-code" role="group" aria-label={label}>
        <code>
          {runs.map((run, index) => (
            <span key={run.command} className="kl-run">
              {index === 0 ? null : run.output || runs[index - 1]?.output ? "\n\n" : "\n"}
              <span className="kl-run__cmd">{run.command}</span>
              {run.output?.map((line) => (
                <span key={line} className="kl-run__out">
                  {"\n"}
                  {line}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </CodeBox>
  )
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="kl-flink" href={href}>
      {children}
    </a>
  )
}

export function LandingPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const other = c.header.otherLanguage
  const sections = [
    { href: "#install", label: c.header.nav.install },
    { href: "#what", label: c.header.nav.what },
    { href: "#destinations", label: c.header.nav.destinations },
    { href: "#faq", label: c.header.nav.faq },
  ]

  return (
    <div className="kl">
      <header className="kl-header">
        <div className="kl-wrap kl-header__row">
          <a href={PATHS[lang]} className="kl-brand" aria-label={c.header.homeLabel}>
            <BrandMark size={24} />
            <span className="kl-brand__word">Kongkow</span>
          </a>
          <nav className="kl-nav" aria-label={c.header.navLabel}>
            {sections.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="kl-actions">
            <a href={PATHS[other.lang]} hrefLang={other.lang} lang={other.lang} className="kl-lang">
              <span className="kl-lang__short">{other.short}</span>
              <span className="kl-lang__long">{other.label}</span>
            </a>
            <LandingThemeToggle labelToLight={c.header.themeToLight} labelToDark={c.header.themeToDark} />
            <SectionMenu label={c.header.navLabel} buttonLabel={c.header.menuLabel} links={sections} />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <section className="kl-hero">
          <div className="kl-wrap">
            <h1>
              {c.hero.before}
              <span className="kl-italic">{c.hero.accent}</span>
              {c.hero.after}
            </h1>
            <p className="kl-hero__sub">{c.hero.sub}</p>
            <div id="install" className="kl-install" style={{ scrollMarginTop: 64 }}>
              <CodeBox copy={INSTALL_LINE} label={c.hero.installLabel} labels={c.code} className="kl-codebox--install">
                {/* Focusable: on a phone the line scrolls sideways rather than break inside the address. */}
                <pre className="kl-code kl-code--install" role="group" aria-label={c.hero.installLabel} tabIndex={0}>
                  <code>
                    {/* One span per word: the line breaks only at a space, never after a hyphen or inside the address. */}
                    {INSTALL_LINE.split(" ").map((word, index) => (
                      <Fragment key={index}>
                        {index === 0 ? null : " "}
                        <span className="kl-nowrap">{word}</span>
                      </Fragment>
                    ))}
                  </code>
                </pre>
              </CodeBox>
              <p className="kl-note">
                {c.hero.installNote}{" "}
                <a href={RELEASES_URL}>{c.hero.releasesLabel}</a>
                .
              </p>
            </div>
            <div className="kl-hero__ctas">
              <a href={REPO_URL} className="kl-btn kl-btn--primary kl-btn--arrow">
                {c.hero.github}
                <span className="kl-btn__arrow" aria-hidden>
                  <ArrowRight aria-hidden />
                </span>
              </a>
              <a href={LATEST_RELEASE_URL} className="kl-btn kl-btn--outline">
                {c.hero.latest}
              </a>
            </div>
            <p className="kl-proof">
              <span className="kl-dot" aria-hidden />
              <span>{c.hero.proof}</span>
            </p>
            <PublishFlow labels={c.flow} destinations={c.destinations.items} />
          </div>
        </section>

        <section id="what" className="kl-sec kl-sec--rule" style={{ scrollMarginTop: 64 }}>
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.what.title}</h2>
              <p className="kl-lede">{c.what.lede}</p>
            </div>
            <div className="kl-rows">
              {c.what.rows.map((row) => (
                // A row whose commands print lines shows them under its text, full width, so no output line wraps.
                <div key={row.title} className={row.runs.some((run) => run.output) ? "kl-row kl-row--wide" : "kl-row"}>
                  <div>
                    <h3>{row.title}</h3>
                    <p>
                      <Inline text={row.body} />
                    </p>
                  </div>
                  <Runs runs={row.runs} label={row.label} labels={c.code} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="destinations" className="kl-sec kl-sec--rule" style={{ scrollMarginTop: 64 }}>
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.destinations.title}</h2>
              <p className="kl-lede">{c.destinations.lede}</p>
            </div>
            <ul className="kl-connectors">
              {c.destinations.items.map((item) => (
                <li key={item.name} className="kl-connector">
                  <span className="kl-connector__name">
                    <span className="kl-connector__icon">
                      <DestinationIcon kind={item.kind} />
                    </span>
                    {item.name}
                  </span>
                  <p className="kl-connector__note">
                    <Inline text={item.note} />
                  </p>
                </li>
              ))}
            </ul>
            <p className="kl-note">
              <Inline text={c.destinations.note} />
            </p>
          </div>
        </section>

        <section id="faq" className="kl-sec kl-sec--rule" style={{ scrollMarginTop: 64 }}>
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>{c.faq.title}</h2>
            </div>
            <dl className="kl-faq">
              {c.faq.items.map((item) => (
                <div key={item.q}>
                  <dt>{item.q}</dt>
                  <dd>
                    <Inline text={item.a} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="kl-sec kl-band">
          <div className="kl-wrap">
            <h2>
              {c.band.before}
              <span className="kl-italic">{c.band.accent}</span>
              {c.band.after}
            </h2>
            <p>{c.band.body}</p>
            <div className="kl-hero__ctas">
              <a href={REPO_URL} className="kl-btn kl-btn--cream kl-btn--arrow">
                {c.hero.github}
                <span className="kl-btn__arrow" aria-hidden>
                  <ArrowRight aria-hidden />
                </span>
              </a>
              <a href={LATEST_RELEASE_URL} className="kl-textlink">
                {c.hero.latest}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="kl-footer">
        <div className="kl-wrap">
          <div className="kl-footer__top">
            <div className="kl-footer__brand">
              <span className="kl-brand">
                <BrandMark size={20} />
                <span className="kl-brand__word">Kongkow</span>
              </span>
              <p className="kl-footer__tag">{c.footer.tag}</p>
            </div>
            {[c.footer.product, c.footer.project, c.footer.legal].map((column) => (
              <div key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <FooterLink href={link.href}>{link.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="kl-footer__bottom">
            <p>
              &copy; {new Date().getFullYear()} {LEGAL_ENTITY}. {c.footer.rights}
            </p>
            <p>{c.footer.madeIn}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
