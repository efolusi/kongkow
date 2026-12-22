"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"

type State = "idle" | "copied" | "failed"

/**
 * Copies a command block's commands (not the lines they print) to the clipboard.
 *
 * The icon turns into a check for two seconds, and a status line that exists
 * from the first render says "Copied" or why it failed, so a screen reader hears
 * it without focus moving. A browser that refuses the clipboard (an insecure
 * page, a denied permission) gets the failure text, not a silent no-op.
 */
export function CopyButton({
  text,
  label,
  copied,
  failed,
}: {
  text: string
  label: string
  copied: string
  failed: string
}) {
  const [state, setState] = useState<State>("idle")
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    let next: State = "copied"
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      next = "failed"
    }
    setState(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState("idle"), next === "copied" ? 2000 : 6000)
  }

  return (
    <>
      <button type="button" className="kl-iconbtn kl-copy" aria-label={label} data-state={state} onClick={copy}>
        {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
      </button>
      <span role="status" className="kl-copy__status">
        {state === "copied" ? copied : state === "failed" ? failed : ""}
      </span>
    </>
  )
}
