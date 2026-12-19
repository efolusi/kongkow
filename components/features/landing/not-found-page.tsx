import { BrandMark } from "@/components/shared/brand-mark"
import { COPY, LANGS, PATHS } from "@/lib/landing/copy"

import "@/components/features/landing/landing.css"

/**
 * Body of the 404 page (app/global-not-found.tsx). One page serves every
 * address, so it speaks both languages, each with a way to its home page, and
 * keeps the legal links of the landing page's footer. Plain anchors: "/" and
 * "/id" are two root layouts.
 */
export function NotFoundPage() {
  const en = COPY.en
  return (
    <div className="kk">
      <header className="kk-top">
        <div className="kk-wrap kk-top__row">
          <a href={PATHS.en} className="kk-brand" aria-label={en.header.homeLabel}>
            <BrandMark size={22} />
            <span className="kk-brand__word">Kongkow</span>
          </a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="kk-gone outline-none">
        <div className="kk-wrap kk-gone__pair">
          {LANGS.map((lang) => {
            const c = COPY[lang].notFound
            const Heading = lang === "en" ? "h1" : "h2"
            return (
              <div key={lang} lang={COPY[lang].htmlLang}>
                <Heading>{c.title}</Heading>
                <p>{c.body}</p>
                <a href={PATHS[lang]} className="kk-btn kk-btn--primary" hrefLang={lang}>
                  {c.home}
                </a>
              </div>
            )
          })}
        </div>
      </main>
      <footer className="kk-foot">
        <div className="kk-wrap">
          <ul className="kk-foot__links kk-foot__links--legal">
            {en.footer.legal.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  )
}
