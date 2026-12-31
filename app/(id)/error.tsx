"use client"

import { useEffect } from "react"

// The error page of the Indonesian pages, inside their root layout, so <html lang="id"> stays. The English one is
// app/(en)/error.tsx; keep the two in step.
export default function IndonesianError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app/error] Unhandled error:", error)
  }, [error])

  return (
    <main id="main" tabIndex={-1} className="page-head">
      <div className="wrap">
        <div>
          <h1>Terjadi kesalahan</h1>
          <p className="lede">Ada kesalahan yang tidak terduga. Coba lagi, atau muat ulang halaman ini.</p>
          <div className="head-actions">
            <button type="button" className="btn btn-primary" onClick={reset}>
              Coba lagi
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>
              Muat ulang halaman
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
