import { BrandMark } from "@/components/shared/brand-mark"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"
import { COPY, INSTALL_LINE, PATHS, RELEASES_URL, REPO_URL, type Lang } from "@/lib/landing/copy"
import { RUNS, type RunId } from "@/lib/landing/output"
import { LEGAL_ENTITY } from "@/lib/legal/constants"

import "./landing.css"

/**
 * Public landing page, shown at "/" (English) and "/id" (Indonesian).
 *
 * STORY: where Kongkow is going (the hero and the plan), then what runs today,
 * shown with real output of the command line. All text is in
 * lib/landing/copy.ts and the outputs in lib/landing/output.ts; the copy rule is
 * stated there. The old hosted app is retired and must not appear here, and
 * nothing may link to an app host (test/no-app-links.test.ts).
 *
 * DESIGN: Meridian tokens (colour, type, the code surface), with this page's own
 * composition and class prefix `kk-` (landing.css). Every section has its own
 * shape: a left-aligned hero with real output, a plan ledger, a numbered terminal
 * session, a table, an install step.
 */

/*
 * Links on this page are plain anchors, not next/link, on purpose: "/" and "/id"
 * have different root layouts (app/(en), app/(id)), each with its own `<html
 * lang>`, so a click between them has to be a full page load.
 */

/** Renders `code` spans: a backtick in the copy opens and closes inline code. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="kk-ic">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}

/** A command as typed. The prompt sign is decoration, so copying a line leaves it out. */
function Command({ text }: { text: string }) {
  return (
    <pre className="kk-cmd">
      <span className="kk-prompt" aria-hidden="true">
        ${" "}
      </span>
      <code>{text}</code>
    </pre>
  )
}

/**
 * A dark terminal box. Long lines scroll inside it instead of wrapping, so a
 * wrapped part never reads as a second command or as output. It can take focus,
 * so a keyboard can scroll it, and it has a name for a screen reader.
 */
function Terminal({ label, note, runs }: { label: string; note?: string; runs: readonly RunId[] }) {
  return (
    <div className="kk-term" role="region" aria-label={label} tabIndex={0}>
      {note ? <p className="kk-term__note">{note}</p> : null}
      {runs.map((id) => (
        <div key={id} className="kk-run">
          <Command text={RUNS[id].command} />
          <pre className="kk-out">{RUNS[id].output}</pre>
        </div>
      ))}
    </div>
  )
}

export function LandingPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const other = c.header.otherLanguage

  return (
    <div className="kk">
      <header className="kk-top">
        <div className="kk-wrap kk-top__row">
          <a href={PATHS[lang]} className="kk-brand" aria-label={c.header.homeLabel}>
            <BrandMark size={22} />
            <span className="kk-brand__word">Kongkow</span>
          </a>
          <nav className="kk-nav" aria-label={c.header.navLabel}>
            <a href="#plan">{c.header.nav.plan}</a>
            <a href="#today">{c.header.nav.today}</a>
            <a href="#install">{c.header.nav.install}</a>
          </nav>
          <div className="kk-top__end">
            <a href={PATHS[other.lang]} hrefLang={other.lang} lang={other.lang} className="kk-lang">
              {other.label}
            </a>
            <LandingThemeToggle labelToLight={c.header.themeToLight} labelToDark={c.header.themeToDark} />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <section className="kk-hero" aria-labelledby="kk-hero-title">
          <div className="kk-wrap kk-hero__grid">
            <div className="kk-hero__text">
              <h1 id="kk-hero-title">{c.hero.title}</h1>
              <p className="kk-hero__sub">{c.hero.sub}</p>
              <div className="kk-actions">
                <a href="#install" className="kk-btn kk-btn--primary">
                  {c.hero.install}
                </a>
                <a href={REPO_URL} className="kk-btn kk-btn--quiet">
                  {c.hero.source}
                </a>
              </div>
            </div>
            <Terminal label={c.hero.outputLabel} note={c.hero.outputNote} runs={["publish"]} />
          </div>
        </section>

        <section id="plan" className="kk-sec kk-plan" aria-labelledby="kk-plan-title">
          <div className="kk-wrap">
            <div className="kk-intro">
              <h2 id="kk-plan-title">{c.plan.title}</h2>
              <p>{c.plan.lede}</p>
            </div>
            <ol className="kk-ledger">
              {c.plan.abilities.map((ability) => (
                <li key={ability.title} className="kk-ledger__row">
                  <h3>{ability.title}</h3>
                  <div className="kk-ledger__cell">
                    <p className="kk-state kk-state--today">{c.plan.todayLabel}</p>
                    {ability.today.length ? (
                      <ul>
                        {ability.today.map((item) => (
                          <li key={item.text} data-state="today">
                            <Inline text={item.text} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="kk-none">{c.plan.notYet}</p>
                    )}
                  </div>
                  <div className="kk-ledger__cell">
                    <p className="kk-state kk-state--goal">{c.plan.nextLabel}</p>
                    {ability.next.length ? (
                      <ul>
                        {ability.next.map((goal) => (
                          <li key={goal} data-state="goal">
                            <Inline text={goal} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="kk-none">{c.plan.notYet}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="kk-paid">
              <p className="kk-paid__label">{c.plan.paid.label}</p>
              <h3>{c.plan.paid.title}</h3>
              <dl className="kk-paid__list">
                {c.plan.paid.items.map((item) => (
                  <div key={item.name} data-state="goal">
                    <dt>{item.name}</dt>
                    <dd>{item.text}</dd>
                  </div>
                ))}
              </dl>
              <p className="kk-paid__foot">
                {c.plan.paid.free}{" "}
                <a href={RELEASES_URL} className="kk-link">
                  {c.plan.paid.watch}
                </a>
              </p>
            </div>
          </div>
        </section>

        <section id="today" className="kk-sec kk-session" aria-labelledby="kk-today-title">
          <div className="kk-wrap">
            <div className="kk-intro">
              <h2 id="kk-today-title">{c.today.title}</h2>
              <p>{c.today.lede}</p>
            </div>
            <ol className="kk-steps">
              {c.today.steps.map((step, index) => (
                <li key={step.title} className="kk-step">
                  <div className="kk-step__text">
                    <span className="kk-step__n" aria-hidden="true">
                      {index + 1}
                    </span>
                    <h3>{step.title}</h3>
                    <p>
                      <Inline text={step.body} />
                    </p>
                  </div>
                  <Terminal label={step.title} runs={step.runs} />
                </li>
              ))}
            </ol>

            <h3 className="kk-table__title" id="kk-dest-title">
              {c.destinations.title}
            </h3>
            <table className="kk-table" aria-labelledby="kk-dest-title">
              <thead>
                <tr>
                  <th scope="col">{c.destinations.head.name}</th>
                  <th scope="col">{c.destinations.head.target}</th>
                  <th scope="col">{c.destinations.head.needs}</th>
                  <th scope="col">{c.destinations.head.images}</th>
                </tr>
              </thead>
              <tbody>
                {c.destinations.rows.map((row) => (
                  <tr key={row.name}>
                    <th scope="row">{row.name}</th>
                    <td data-label={c.destinations.head.target}>{row.target}</td>
                    <td data-label={c.destinations.head.needs}>
                      <Inline text={row.needs} />
                    </td>
                    <td data-label={c.destinations.head.images}>{row.images}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="kk-small">
              <Inline text={c.destinations.note} />
            </p>
          </div>
        </section>

        <section id="install" className="kk-sec kk-install" aria-labelledby="kk-install-title">
          <div className="kk-wrap kk-install__grid">
            <div>
              <h2 id="kk-install-title">{c.install.title}</h2>
              <div className="kk-term kk-term--line" role="region" aria-label={c.install.label} tabIndex={0}>
                <Command text={INSTALL_LINE} />
              </div>
              <p className="kk-small kk-hint">{c.install.scrollHint}</p>
              <p className="kk-small">
                {c.install.windows}{" "}
                <a href={RELEASES_URL} className="kk-link">
                  {c.install.releases}
                </a>
                .
              </p>
              <p className="kk-check">{c.install.check}</p>
              <Terminal label={c.install.check} runs={["version"]} />
            </div>
            <div className="kk-faq">
              <h2>{c.faq.title}</h2>
              <dl>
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
          </div>
        </section>
      </main>

      <footer className="kk-foot">
        <div className="kk-wrap">
          <div className="kk-foot__row">
            <a href={PATHS[lang]} className="kk-brand" aria-label={c.header.homeLabel}>
              <BrandMark size={18} />
              <span className="kk-brand__word">Kongkow</span>
            </a>
            <p className="kk-foot__tag">{c.footer.tag}</p>
          </div>
          <ul className="kk-foot__links">
            {c.footer.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
          <ul className="kk-foot__links kk-foot__links--legal">
            {c.footer.legal.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
          <p className="kk-foot__rights">
            &copy; {new Date().getFullYear()} {LEGAL_ENTITY}. {c.footer.rights}
          </p>
        </div>
      </footer>
    </div>
  )
}
