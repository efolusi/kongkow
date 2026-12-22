import { BrandMark } from "@/components/shared/brand-mark"
import { PATHS } from "@/lib/landing/copy"

import "@/components/features/landing/landing.css"

/** Body of the 404 page (app/not-found.tsx). */
export function NotFoundPage() {
  return (
    <div className="kl">
      <header className="kl-header">
        <div className="kl-wrap kl-header__row">
          <a href={PATHS.en} className="kl-brand" aria-label="Kongkow home">
            <BrandMark size={30} />
            <span className="kl-brand__word">Kongkow</span>
          </a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="kl-sec outline-none">
        <div className="kl-wrap kl-head">
          <span className="kl-eyebrow">Error 404</span>
          <h2>This page is not here.</h2>
          <p className="kl-lede">
            The link may be old, or the page may have moved.
          </p>
          <div className="kl-hero__ctas">
            <a href={PATHS.en} className="kl-btn kl-btn--primary">
              Go to Kongkow
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
