"use client"

import { useEffect } from "react"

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

    // theme: switches in place, without a burst of colour transitions; the button's name and tip follow
    // <html data-theme> in CSS, so nothing here relabels it
    document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]").forEach((b) => {
      on(b, "click", () => {
        const css = document.createElement("style")
        css.textContent = "*,*::before,*::after{transition:none!important}"
        document.head.appendChild(css)
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"
        store(root.dataset.theme)
        void getComputedStyle(document.body).opacity
        requestAnimationFrame(() => css.remove())
      })
    })

    // phone menu: a real button, Escape closes it, focus goes back to the button
    const menuBtn = document.querySelector<HTMLButtonElement>(".site-header .menu-btn")
    const menu = document.getElementById("phone-menu")
    if (menuBtn && menu) {
      // focus moves to the first link either way, so a screen reader lands there; the ring shows only after a
      // keyboard open (Enter or Space), not after a tap or a click, until the next key press
      const set = (open: boolean, byPointer = false) => {
        menuBtn.setAttribute("aria-expanded", String(open))
        menuBtn.setAttribute("aria-label", (open ? menuBtn.dataset.close : menuBtn.dataset.open) ?? "")
        if (open) {
          menu.setAttribute("data-open", "")
          menu.toggleAttribute("data-pointer", byPointer)
          menu.querySelector("a")?.focus()
        } else menu.removeAttribute("data-open")
        document.body.classList.toggle("menu-open", open)
      }
      on(menuBtn, "click", (e) => set(menuBtn.getAttribute("aria-expanded") !== "true", (e as MouseEvent).detail > 0))
      on(menu, "keydown", () => menu.removeAttribute("data-pointer"))
      on(document, "keydown", (e) => {
        if ((e as KeyboardEvent).key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
          set(false)
          menuBtn.focus()
        }
      })
      on(menu, "click", (e) => {
        if ((e.target as Element).closest("a")) set(false)
      })
      // a tap or a click outside the menu and its button closes it; focus stays where the person put it
      on(document, "pointerdown", (e) => {
        const t = e.target as Node
        if (menuBtn.getAttribute("aria-expanded") === "true" && !menu.contains(t) && !menuBtn.contains(t)) set(false)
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
        if (!focus) return
        t.focus()
        // the row scrolls sideways on a phone, and focus alone does not bring a tab past its edge into view
        t.scrollIntoView({ block: "nearest", inline: "nearest" })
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

    // the channel table's sideways hint shows exactly where the table scrolls; without this script, CSS shows it
    // below 1280 px, where the table may not fit. The table and its box are watched, so a late web font or a larger
    // text size moves the hint too, and it is measured again once the fonts are in.
    const fits = () =>
      document.querySelectorAll<HTMLElement>(".r2-matrix").forEach((sec) => {
        const wrap = sec.querySelector<HTMLElement>(".table-wrap")
        if (wrap) sec.dataset.scrolls = wrap.scrollWidth > wrap.clientWidth + 1 ? "yes" : "no"
      })
    fits()
    if ("ResizeObserver" in window) {
      const sizes = new ResizeObserver(fits)
      document.querySelectorAll(".r2-matrix .table-wrap, .r2-matrix table").forEach((el) => sizes.observe(el))
      off.push(() => sizes.disconnect())
    } else on(window, "resize", fits)
    void document.fonts?.ready.then(fits)

    // the section moments (motion.md): each plays once when its section is 30% in view
    document.querySelectorAll("[data-reveal]").forEach((g, gi) =>
      g.querySelectorAll<HTMLElement>(".tile").forEach((t, i) => t.style.setProperty("--n", String(gi * 3 + i))),
    )
    document.querySelectorAll<HTMLElement>("[data-deal] .msg").forEach((m, i) => m.style.setProperty("--n", String(i)))
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const observers: IntersectionObserver[] = []
    if (!reduce && "IntersectionObserver" in window) {
      root.classList.add("js-m")
      // A moment plays when it comes into view, rests on its finished frame, and plays again when it scrolls
      // back into view or when the pointer or the keyboard focus enters its section.
      const play = (el: Element) => {
        el.classList.remove("in")
        void (el as HTMLElement).offsetWidth
        el.classList.add("in")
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
    }
  }, [])
  return null
}
