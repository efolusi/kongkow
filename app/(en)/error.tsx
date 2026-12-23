"use client"

import { useEffect } from "react"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app/error] Unhandled error:", error)
  }, [error])

  return (
    <main id="main" tabIndex={-1} className="page-head">
      <div className="wrap">
        <div>
          <h1>Something went wrong</h1>
          <p className="lede">An unexpected error occurred. Try again, or reload the page.</p>
          <div className="head-actions">
            <button type="button" className="btn btn-primary" onClick={reset}>
              Try again
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>
              Reload the page
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
