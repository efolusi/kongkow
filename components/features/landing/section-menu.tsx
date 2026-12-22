"use client"

import { useEffect, useRef, useState } from "react"
import { Menu, X } from "lucide-react"

/**
 * The section links on a phone and a narrow window, where the row of pills in
 * the header has no room (landing.css hides it below 900 px and shows this).
 *
 * A disclosure: the button says whether the list is open (aria-expanded) and
 * names it by its action. Escape closes it and puts focus back on the button; a
 * click outside or on a link closes it too.
 */
export function SectionMenu({
  label,
  openLabel,
  closeLabel,
  links,
}: {
  label: string
  openLabel: string
  closeLabel: string
  links: readonly { href: string; label: string }[]
}) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setOpen(false)
      button.current?.focus()
    }
    function onPointer(event: PointerEvent) {
      const target = event.target as Node
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [open])

  return (
    <div className="kl-menu">
      <button
        ref={button}
        type="button"
        className="kl-iconbtn"
        aria-expanded={open}
        aria-controls="kl-menu-panel"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <nav ref={panel} id="kl-menu-panel" className="kl-menu__panel" aria-label={label} hidden={!open}>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
