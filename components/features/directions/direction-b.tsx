"use client"

import type React from "react"
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Icon, StatusDot } from "@efolusi/meridian"
import { DirectionFooter, DirectionHeader, INSTALL_HREF, Inline, StateLabel } from "./shared"
import { COPY, REPO_URL, RELEASES_URL, type Lang } from "@/lib/directions/story"
import { RUNS } from "@/lib/directions/output"
import { NETWORK_ICON, NETWORK_TONE, SCENES } from "@/lib/directions/scenes"

/**
 * Direction B, "the week, laid out".
 * Concept: calm control. A week of posts on one board, sent while you get on
 * with your day. The hero is the board itself, drawn as the web app the paid
 * plan adds (labelled as where it is going), docked on the real `post status`
 * output of today's command line. On a phone the board reflows into the next
 * three days as an agenda. Motion: the "now" line draws once and the posts
 * settle day by day (CSS only, off under reduced motion).
 */

function Board({ lang }: { lang: Lang }) {
  const s = SCENES[lang]
  const w = s.week
  return (
    <figure className="kb-board" aria-label={w.title}>
      <div className="kb-board__bar">
        <span className="kd-disc kd-disc--sm" data-tone="sand" aria-hidden="true">
          <Icon name="calendar" size={12} />
        </span>
        <span className="kb-board__title">{w.title}</span>
        <StateLabel lang={lang} state="going" />
      </div>
      <ol className="kb-strip" aria-hidden="true">
        {w.days.map((day, d) => (
          <li key={day} data-today={d === w.today || undefined}>
            {day}
          </li>
        ))}
      </ol>
      <ol className="kb-week">
        {w.days.map((day, d) => {
          const slots = w.slots.filter((x) => x.day === d)
          const rel = d - w.today
          return (
            <li key={day} className="kb-day" data-rel={rel < 0 ? "past" : rel > 2 ? "far" : "near"} data-today={rel === 0 || undefined} style={{ animationDelay: `${200 + d * 70}ms` }}>
              <p className="kb-day__name">
                {day}
                {rel === 0 ? <span className="kb-now-tag">{w.nowLabel}</span> : null}
              </p>
              <ul className="kb-day__slots">
                {slots.map((x) => (
                  <li key={`${x.time}-${x.net}`} className="kb-slot" data-tone={NETWORK_TONE[x.net]} data-done={rel < 0 || (rel === 0 && x.time < "12:00") || undefined}>
                    <span className="kd-disc kd-disc--sm" aria-hidden="true">
                      <Icon name={NETWORK_ICON[x.net]} size={12} />
                    </span>
                    <span className="kb-slot__time">{x.time}</span>
                    <span className="kb-slot__post">{x.post}</span>
                    <span className="kb-slot__net">{s.networks[x.net].name}</span>
                  </li>
                ))}
              </ul>
              {rel === 0 ? <span className="kb-nowline" aria-hidden="true" /> : null}
            </li>
          )
        })}
      </ol>
      <figcaption className="kb-dock">
        <span className="kb-dock__label">
          <StateLabel lang={lang} state="today" />
          <span>{w.cliLabel}</span>
        </span>
        <pre className="kd-term" aria-label={RUNS.status.command}>
          <code>
            <span className="kd-term__cmd">$ {RUNS.status.command}</span>
            {"\n"}
            {RUNS.status.output}
          </code>
        </pre>
      </figcaption>
    </figure>
  )
}

export function DirectionB({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const s = SCENES[lang]
  const ICONS = ["send", "calendar", "badge-check", "bot", "inbox"] as const
  const TONES = ["cocoa", "copper", "sand", "olive", "peach"] as const
  const abilities = c.plan.abilities.map((a, i) => ({ ...a, icon: ICONS[i], tone: TONES[i] }))

  const AbilityCard = ({ a, items }: { a: (typeof abilities)[number]; items: readonly { key: string; node: React.ReactNode }[] }) => (
    <Card size="sm" className="kb-card">
      <CardHeader className="kb-card__head">
        <span className="kd-disc kd-disc--sm" data-tone={a.tone} aria-hidden="true">
          <Icon name={a.icon} size={12} />
        </span>
        <CardTitle as="h4">{a.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="kb-card__list">
          {items.map((x) => (
            <li key={x.key}>{x.node}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )

  return (
    <div className="kd kb">
      <DirectionHeader lang={lang} d="b" />
      <main id="main" tabIndex={-1}>
        <section className="kb-hero" aria-labelledby="kb-title">
          <div className="kd-wrap kb-hero__wrap">
            <h1 id="kb-title" className="kb-hero__title kd-enter">
              {c.hero.title}
            </h1>
            <p className="kb-hero__sub kd-enter" style={{ animationDelay: "80ms" }}>
              {c.hero.sub}
            </p>
            <div className="kd-actions kd-actions--center kd-enter" style={{ animationDelay: "160ms" }}>
              <Button href={INSTALL_HREF} variant="primary" size="lg" shape="pill" iconBubble="arrow-down-right">
                {c.hero.install}
              </Button>
              <Button href={REPO_URL} variant="ghost" size="lg" shape="pill" iconLeft="github">
                {c.hero.source}
              </Button>
            </div>
            <Board lang={lang} />
          </div>
        </section>

        <section className="kb-plan" aria-labelledby="kb-plan-title">
          <div className="kd-wrap">
            <div className="kd-head">
              <h2 id="kb-plan-title" className="kd-h2">
                {c.plan.title}
              </h2>
              <p className="kd-lede">{c.plan.lede}</p>
            </div>
            <div className="kb-columns">
              <section className="kb-col" aria-labelledby="kb-col-today">
                <header className="kb-col__head">
                  <h3 id="kb-col-today">{c.plan.todayLabel}</h3>
                  <Badge variant="success">v0.2.0</Badge>
                </header>
                {abilities.filter((a) => a.today.length).map((a) => (
                  <AbilityCard key={a.title} a={a} items={a.today.map((t) => ({ key: t.text, node: <Inline text={t.text} /> }))} />
                ))}
              </section>
              <section className="kb-col kb-col--next" aria-labelledby="kb-col-next">
                <header className="kb-col__head">
                  <h3 id="kb-col-next">{c.plan.nextLabel}</h3>
                </header>
                {abilities.filter((a) => a.next.length).map((a) => (
                  <AbilityCard key={a.title} a={a} items={a.next.map((t) => ({ key: t, node: t }))} />
                ))}
              </section>
              <section className="kb-col kb-col--paid" aria-labelledby="kb-col-paid">
                <header className="kb-col__head">
                  <h3 id="kb-col-paid">{c.plan.paid.title}</h3>
                  <Badge variant="outline">{c.plan.paid.label}</Badge>
                </header>
                {c.plan.paid.items.map((p, i) => (
                  <Card key={p.name} size="sm" className="kb-card">
                    <CardHeader className="kb-card__head">
                      <span className="kd-disc kd-disc--sm" data-tone={(["sand", "copper", "cocoa"] as const)[i]} aria-hidden="true">
                        <Icon name={(["globe", "smartphone", "cloud"] as const)[i]} size={12} />
                      </span>
                      <CardTitle as="h4">{p.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="kb-card__text">{p.text}</p>
                    </CardContent>
                  </Card>
                ))}
                <p className="kb-paid__note">
                  {c.plan.paid.free} <a href={RELEASES_URL}>{c.plan.paid.watch}</a>
                </p>
              </section>
            </div>
          </div>
        </section>

        <section className="kb-check" aria-labelledby="kb-check-title">
          <div className="kd-wrap kb-check__grid">
            <div>
              <h2 id="kb-check-title" className="kd-h2">
                {s.check.title}
              </h2>
              <p className="kd-lede">
                <Inline text={s.check.lede} />
              </p>
              <ul className="kb-points">
                {s.check.points.map((p, i) => (
                  <li key={p}>
                    <span className="kd-disc" data-tone={(["sand", "copper", "cocoa"] as const)[i]} aria-hidden="true">
                      <Icon name={(["key", "list-todo", "bell"] as const)[i]} size={16} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="kb-check__visual">
              <div className="kb-due" data-tone="copper">
                <span className="kb-due__time">18:30</span>
                <span className="kb-due__post">
                  launch <Icon name="arrow-right" size={14} /> newsletter
                </span>
                <StatusDot status="success" label="doctor" />
              </div>
              <pre className="kd-term" aria-label={RUNS.doctor.command}>
                <code>
                  <span className="kd-term__cmd">$ {RUNS.doctor.command}</span>
                  {"\n"}
                  {RUNS.doctor.output}
                </code>
              </pre>
            </div>
          </div>
        </section>
      </main>
      <DirectionFooter lang={lang} d="b" />
    </div>
  )
}
