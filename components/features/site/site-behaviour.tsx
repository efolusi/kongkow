"use client"

import { useEffect } from "react"
import { flushSync } from "react-dom"
import { createRoot, type Root } from "react-dom/client"
import { IntegrationGrid } from "@efolusi/meridian/marketing/IntegrationGrid.js"
import { FeatureMatrix } from "@efolusi/meridian/marketing/FeatureMatrix.js"
import { GRID_ID, MATRIX_ID, capabilityMatrixProps, providerGridProps } from "@/lib/site/parts"

/**
 * The small interactions of the design (its site.js and site2.js). Every part
 * works without them: the page reads and links in full. With them: the theme
 * switch, the phone menu, the copy buttons, the install tabs, the header line,
 * and the section moments of motion.md, each played once when its section is
 * 30% in view. Under reduced motion every part shows in its final state.
 */
export function SiteBehaviour() {
  useEffect(() => {
    const root = document.documentElement
    const off: Array<() => void> = []
    const on = (target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
      target.addEventListener(type, fn, opts)
      off.push(() => target.removeEventListener(type, fn, opts))
    }
    const store = (value: string) => {
      try {
        localStorage.setItem("kongkow_theme", value)
      } catch {
        // storage can be unavailable (private window); the theme still switches for this page
      }
    }

    // theme: switches in place, without a burst of colour transitions
    document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]").forEach((b) => {
      const label = () => b.setAttribute("aria-label", (root.dataset.theme === "dark" ? b.dataset.toLight : b.dataset.toDark) ?? "")
      label()
      on(b, "click", () => {
        const css = document.createElement("style")
        css.textContent = "*,*::before,*::after{transition:none!important}"
        document.head.appendChild(css)
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"
        store(root.dataset.theme)
        label()
        void getComputedStyle(document.body).opacity
        requestAnimationFrame(() => css.remove())
      })
    })

    // phone menu: a real button, Escape closes it, focus goes back to the button
    const menuBtn = document.querySelector<HTMLButtonElement>(".site-header .menu-btn")
    const menu = document.getElementById("phone-menu")
    if (menuBtn && menu) {
      const set = (open: boolean) => {
        menuBtn.setAttribute("aria-expanded", String(open))
        menuBtn.setAttribute("aria-label", (open ? menuBtn.dataset.close : menuBtn.dataset.open) ?? "")
        if (open) {
          menu.setAttribute("data-open", "")
          menu.querySelector("a")?.focus()
        } else menu.removeAttribute("data-open")
        document.body.classList.toggle("menu-open", open)
      }
      on(menuBtn, "click", () => set(menuBtn.getAttribute("aria-expanded") !== "true"))
      on(document, "keydown", (e) => {
        if ((e as KeyboardEvent).key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
          set(false)
          menuBtn.focus()
        }
      })
      on(menu, "click", (e) => {
        if ((e.target as Element).closest("a")) set(false)
      })
    }

    // header line once the page has moved
    const header = document.querySelector(".site-header")
    const onScroll = () => header?.toggleAttribute("data-scrolled", scrollY > 4)
    on(window, "scroll", onScroll, { passive: true })
    onScroll()

    // copy buttons: the icon cross-fades to a check, a polite status says it, then it comes back
    const say = document.getElementById("copy-status")
    const timers = new Map<Element, ReturnType<typeof setTimeout>>()
    document.querySelectorAll<HTMLButtonElement>(".copy").forEach((b) => {
      b.hidden = false
      on(b, "click", async () => {
        const box = b.closest<HTMLElement>(".code")
        if (!box) return
        const text = box.querySelector<HTMLElement>("[data-copy]")?.dataset.copy ?? box.querySelector("pre")?.innerText ?? ""
        let ok = true
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          ok = false
        }
        b.dataset.state = ok ? "copied" : "failed"
        box.dataset.said = ""
        const msg = (ok ? b.dataset.copied : b.dataset.failed) ?? ""
        const sayBox = box.querySelector(".copy-say")
        if (sayBox) sayBox.textContent = msg
        if (say) say.textContent = msg
        clearTimeout(timers.get(b))
        timers.set(
          b,
          setTimeout(() => {
            delete b.dataset.state
            delete box.dataset.said
          }, ok ? 1600 : 4000),
        )
      })
    })

    // install tabs: arrow keys move between them, one tab stop
    document.querySelectorAll('[role="tablist"]').forEach((list) => {
      const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')]
      const pick = (t: HTMLElement, focus?: boolean) => {
        tabs.forEach((x) => {
          const sel = x === t
          x.setAttribute("aria-selected", String(sel))
          x.tabIndex = sel ? 0 : -1
          const panel = document.getElementById(x.getAttribute("aria-controls") ?? "")
          if (panel) panel.hidden = !sel
        })
        if (focus) t.focus()
      }
      tabs.forEach((t, i) => {
        on(t, "click", () => pick(t))
        on(t, "keydown", (ev) => {
          const e = ev as KeyboardEvent
          const k = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key]
          if (k) {
            e.preventDefault()
            pick(tabs[(i + k + tabs.length) % tabs.length] as HTMLElement, true)
          }
          if (e.key === "Home") {
            e.preventDefault()
            pick(tabs[0] as HTMLElement, true)
          }
          if (e.key === "End") {
            e.preventDefault()
            pick(tabs[tabs.length - 1] as HTMLElement, true)
          }
        })
      })
    })

    // the providers grid and the matrix: the page holds Meridian's IntegrationGrid and FeatureMatrix as static markup
    // (every item and every cell, no filter without a script); here the live parts take their place, so the grid's
    // text and group filter work and the matrix's box, wider than the page, becomes a named tab stop that scrolls
    const roots: Root[] = []
    document.querySelectorAll<HTMLElement>("[data-providers]").forEach((box) => {
      const lang = box.dataset.providers === "id" ? "id" : "en"
      const live = createRoot(box, { identifierPrefix: GRID_ID })
      flushSync(() => live.render(<IntegrationGrid {...providerGridProps(lang)} />))
      roots.push(live)
    })
    document.querySelectorAll<HTMLElement>("[data-matrix]").forEach((box) => {
      const lang = box.dataset.matrix === "id" ? "id" : "en"
      const live = createRoot(box, { identifierPrefix: MATRIX_ID })
      flushSync(() => live.render(<FeatureMatrix {...capabilityMatrixProps(lang)} />))
      roots.push(live)
    })

    // the section moments (motion.md): each plays once when its section is 30% in view
    document.querySelectorAll("[data-reveal]").forEach((g) =>
      g.querySelectorAll<HTMLElement>(".ef-integrations__item").forEach((t, i) => t.style.setProperty("--n", String(i))),
    )
    document.querySelectorAll("[data-draw] tbody tr").forEach((tr, ri) =>
      tr.querySelectorAll<HTMLElement>("td").forEach((td) => td.style.setProperty("--ri", String(ri))),
    )
    document.querySelectorAll<HTMLElement>("[data-deal] .msg").forEach((m, i) => m.style.setProperty("--n", String(i)))
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const observers: IntersectionObserver[] = []
    if (!reduce && "IntersectionObserver" in window) {
      root.classList.add("js-m")
      const count = (el: HTMLElement) => {
        const to = Number(el.dataset.count)
        const t0 = performance.now()
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / 1200)
          el.textContent = String(Math.round(to * (1 - (1 - p) ** 3)))
          if (p < 1) requestAnimationFrame(step)
        }
        el.textContent = "0"
        requestAnimationFrame(step)
      }
      // A moment plays when it comes into view, rests on its finished frame, and plays again when it scrolls
      // back into view or when the pointer or the keyboard focus enters its section.
      const play = (el: Element) => {
        el.classList.remove("in")
        void (el as HTMLElement).offsetWidth
        el.classList.add("in")
        if (el.matches(".mr-counter")) count(el as HTMLElement)
      }
      const io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            // it starts again only after it has left the screen entirely, so nothing on screen hides
            if (!e.isIntersecting) e.target.classList.remove("in")
            else if (e.intersectionRatio >= 0.3 && !e.target.classList.contains("in")) play(e.target)
          }),
        { threshold: [0, 0.3] },
      )
      observers.push(io)
      document.querySelectorAll("[data-reveal],[data-deal],[data-draw],[data-fan],[data-typing],[data-lock],.mr-counter").forEach((el) => {
        io.observe(el)
        const section = el.closest("section")
        if (!section || el.matches("[data-reveal]")) return
        on(section, "pointerenter", () => play(el))
        on(section, "focusin", (e) => {
          if (!section.contains((e as FocusEvent).relatedTarget as Node | null)) play(el)
        })
      })

      // the hero picture's pulses run once (about 4.2 s) and rest on the finished frame; pointing at the picture
      // or scrolling back to it runs them again
      const run = (svg: Element) => {
        svg.removeAttribute("data-run")
        void svg.getBoundingClientRect()
        svg.setAttribute("data-run", "")
      }
      document.querySelectorAll(".hero-art").forEach((heroArt) => {
        const play = () => heroArt.querySelectorAll(".iso").forEach(run)
        on(heroArt, "pointerenter", play)
        const again = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && play()), { threshold: 0.4 })
        again.observe(heroArt)
        observers.push(again)
      })
    }

    return () => {
      off.forEach((f) => f())
      observers.forEach((o) => o.disconnect())
      timers.forEach((t) => clearTimeout(t))
      roots.forEach((r) => r.unmount())
    }
  }, [])
  return null
}
