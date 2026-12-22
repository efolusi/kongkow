import type { SVGProps } from "react"
import type { DestinationKind } from "@/lib/landing/copy"

/**
 * One icon per destination, in one family: the Lucide grid (24 px, 2 px stroke,
 * round caps and joins, `currentColor`). Telegram's paper plane and the folder
 * are Lucide's own `send` and `folder` paths; Lucide has no Mastodon or Bluesky
 * mark, so those two are drawn here on the same grid. Each icon sits beside the
 * visible name of its destination, so it is hidden from screen readers.
 */
const PATHS: Record<DestinationKind, readonly string[]> = {
  telegram: [
    "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
    "m21.854 2.147-10.94 10.939",
  ],
  // A speech bubble with an "m", the shape of the Mastodon mark.
  mastodon: [
    "M8 20.5 9 17H8a4.5 4.5 0 0 1-4.5-4.5v-4A4.5 4.5 0 0 1 8 4h8a4.5 4.5 0 0 1 4.5 4.5v4A4.5 4.5 0 0 1 16 17h-4.5",
    "M8.5 13v-2.75a1.75 1.75 0 0 1 3.5 0V12m0-1.75a1.75 1.75 0 0 1 3.5 0V13",
  ],
  // A butterfly, the shape of the Bluesky mark.
  bluesky: [
    "M12 11C10.2 7.3 6.8 4.5 4.6 4.5 3.3 4.5 3 5.6 3 6.7c0 1 .5 4.4 1 5.3.9 1.8 3.2 2.3 5.4 2",
    "M12 11c1.8-3.7 5.2-6.5 7.4-6.5 1.3 0 1.6 1.1 1.6 2.2 0 1-.5 4.4-1 5.3-.9 1.8-3.2 2.3-5.4 2",
    "M9.4 14c-2.6.6-3.9 2.1-2.3 3.9 1.8 2 3.6.8 4.9-2.4 1.3 3.2 3.1 4.4 4.9 2.4 1.6-1.8.3-3.3-2.3-3.9",
  ],
  folder: [
    "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
  ],
}

export function DestinationIcon({ kind, ...props }: { kind: DestinationKind } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    >
      {PATHS[kind].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
