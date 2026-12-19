"use client"

import { useEffect } from "react"

import "@/app/globals.css"
import "@/components/features/landing/landing.css"

/**
 * Global error boundary: catches an error in a root layout itself, so it brings
 * its own <html> and <body>. Styled from the site's stylesheets, not inline: the
 * Content-Security-Policy allows styles from the site's own files only.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[global-error] Root layout error:", error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <div className="kk">
          <main className="kk-gone">
            <div className="kk-wrap">
              <h1>Something went wrong.</h1>
              <p>The page could not be shown. Try again, or reload the page.</p>
              <button type="button" onClick={reset} className="kk-btn kk-btn--primary">
                Try again
              </button>
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
