"use client"

import type { ReactNode } from "react"
import { Badge, Button, Icon } from "@efolusi/meridian"
import { BrandMark } from "@/components/shared/brand-mark"
import { useTheme } from "@/components/shared/theme-provider"
import { COPY, REPO_URL, type Lang } from "@/lib/directions/story"
import { NETWORK_ICON, NETWORK_TONE, SCENES, type Network } from "@/lib/directions/scenes"

export type DirectionId = "a" | "b" | "c"

export const INSTALL_HREF = `${REPO_URL}#install`

/** A path of one direction in one language. */
export function directionPath(lang: Lang, d: DirectionId) {
  return lang === "en" ? `/dir/${d}` : `/id/dir/${d}`
}

/** Renders `code` spans: a backtick in the copy opens and closes inline code. */
export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="kd-ic">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}

function ThemeSwitch({ lang }: { lang: Lang }) {
  const { theme, toggleTheme } = useTheme()
  const c = COPY[lang].header
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? c.themeToLight : c.themeToDark}
      className="kd-tap"
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
    </Button>
  )
}

/** One header row at every width: mark, language, theme, install. */
export function DirectionHeader({ lang, d, tone = "page" }: { lang: Lang; d: DirectionId; tone?: "page" | "band" }) {
  const c = COPY[lang]
  const other = c.header.otherLanguage
  return (
    <header className="kd-header" data-tone={tone}>
      <div className="kd-wrap kd-header__row">
        <a className="kd-home kd-tap" href={directionPath(lang, d)} aria-label={c.header.homeLabel}>
          <BrandMark size={22} />
          <span className="kd-home__name">Kongkow</span>
        </a>
        <div className="kd-header__end">
          <a className="kd-lang kd-tap" href={directionPath(other.lang, d)} hrefLang={other.lang} lang={other.lang}>
            {other.lang.toUpperCase()}
          </a>
          <ThemeSwitch lang={lang} />
          <Button href={INSTALL_HREF} variant="primary" size="md" shape="pill" className="kd-header__cta">
            {c.hero.install}
          </Button>
        </div>
      </div>
    </header>
  )
}

/** Small switcher between the three directions, for comparing them. */
export function DirectionFooter({ lang, d }: { lang: Lang; d: DirectionId }) {
  const s = SCENES[lang]
  const c = COPY[lang]
  return (
    <footer className="kd-footer">
      <div className="kd-wrap">
        <nav aria-label={s.directionLabel} className="kd-switch">
          <span className="kd-switch__label">{s.directionLabel}</span>
          {(["a", "b", "c"] as const).map((id) => (
            <a key={id} href={directionPath(lang, id)} className="kd-switch__link kd-tap" aria-current={id === d ? "page" : undefined}>
              {s.directions[id]}
            </a>
          ))}
        </nav>
        <p className="kd-footer__tag">{c.footer.tag}</p>
      </div>
    </footer>
  )
}

/** "Works today" or "Where it is going", always as words, never colour alone. */
export function StateLabel({ lang, state }: { lang: Lang; state: "today" | "going" }) {
  const s = SCENES[lang]
  return state === "today" ? (
    <Badge variant="success" className="kd-state">
      <Icon name="check" size={12} />
      {s.todayLabel}
    </Badge>
  ) : (
    <Badge variant="outline" className="kd-state kd-state--going">
      <Icon name="arrow-up-right" size={12} />
      {s.goingLabel}
    </Badge>
  )
}

/** The Kongkow megaphone on sand: the one image of the example post. */
export function PostImage({ alt }: { alt: string }) {
  return (
    <div className="kd-postimg" role="img" aria-label={alt}>
      <BrandMark size={34} />
    </div>
  )
}

/** The example post as it lands on one network. */
export function NetworkPost({ lang, net, compact = false, children }: { lang: Lang; net: Network; compact?: boolean; children?: ReactNode }) {
  const s = SCENES[lang]
  const n = s.networks[net]
  return (
    <article className="kd-netpost" data-tone={NETWORK_TONE[net]} data-compact={compact || undefined}>
      <header className="kd-netpost__head">
        <span className="kd-disc" aria-hidden="true">
          <Icon name={NETWORK_ICON[net]} size={16} />
        </span>
        <span className="kd-netpost__name">{n.name}</span>
        <span className="kd-netpost__where">{n.where}</span>
      </header>
      {net === "folder" && !compact ? (
        <pre className="kd-netpost__file" aria-label={`${n.where}/${s.folderFile}`}>
          <code>{`---\npost: launch\n---\n${s.post.body}`}</code>
        </pre>
      ) : net === "folder" ? (
        <p className="kd-netpost__path">{s.folderFile}</p>
      ) : (
        <p className="kd-netpost__body">{s.post.body}</p>
      )}
      {!compact && net !== "folder" && net !== "telegram" ? <PostImage alt={s.post.alt} /> : null}
      {compact && (net === "mastodon" || net === "bluesky") ? (
        <p className="kd-netpost__media">
          <span className="kd-thumb" aria-hidden="true">
            <BrandMark size={14} />
          </span>
          <span className="kd-alt">ALT</span>
          <span>{n.meta}</span>
        </p>
      ) : (
        <p className="kd-netpost__meta">{net === "folder" && !compact ? s.folderFile : n.meta}</p>
      )}
      {children}
    </article>
  )
}
