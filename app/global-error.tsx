"use client"

import "@/app/globals.css"
import EnglishError from "./(en)/error"

/**
 * The error page for an error in a root layout itself. It brings its own <html> and <body>, since the layout that
 * draws them has failed, and the site's stylesheet; the page inside is the English error page.
 */
export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" data-theme="light" data-type="software">
      <body>
        <EnglishError {...props} />
      </body>
    </html>
  )
}
