"use client"

import { Badge, Button, FeatureCard, FeatureGrid, Icon } from "@efolusi/meridian"
import {
  DirectionFooter,
  DirectionHeader,
  INSTALL_HREF,
  Inline,
  NetworkPost,
  PostImage,
  StateLabel,
} from "./shared"
import { COPY, REPO_URL, RELEASES_URL, type Lang } from "@/lib/directions/story"
import { SCENES, NETWORK_TONE, type Network } from "@/lib/directions/scenes"

/**
 * Direction A, "one post, every room".
 * Concept: write once and watch the same post land in every room you talk in.
 * The hero is a fan: one draft, and the four networks it lands on, each in its
 * own card tone. The fan deals out once on load (CSS only, off under reduced
 * motion); the connecting lines carry one pulse each, once.
 */

const NETS: readonly Network[] = ["mastodon", "bluesky", "telegram", "folder"]
const ABILITY_TONES = ["cocoa", "copper", "sand", "olive", "band"] as const
const ABILITY_ICONS = ["send", "calendar", "badge-check", "bot", "inbox"] as const
const PAID_ICONS = ["globe", "smartphone", "cloud"] as const
const PAID_TONES = ["peach", "band", "amber"] as const

function Fan({ lang }: { lang: Lang }) {
  const s = SCENES[lang]
  return (
    <div className="ka-fan" aria-label={s.fan.heading} role="group">
      <svg className="ka-fan__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[12.5, 37.5, 62.5, 87.5].map((y, i) => (
          <path key={y} pathLength={1} className="ka-fan__line" style={{ animationDelay: `${600 + i * 90}ms` }} d={`M 45 50 C 50 50, 50 ${y}, 55 ${y}`} />
        ))}
      </svg>
      <article className="ka-draft">
        <header className="ka-draft__head">
          <span className="kd-disc kd-disc--plain" aria-hidden="true">
            <Icon name="pencil" size={16} />
          </span>
          <span className="ka-draft__label">
            {s.post.draftLabel} <code className="kd-ic">{s.post.draftName}</code>
          </span>
          <Badge variant="secondary">{s.examplePost}</Badge>
        </header>
        <p className="ka-draft__body">{s.post.body}</p>
        <PostImage alt={s.post.alt} />
        <p className="ka-draft__meta">
          <Icon name="image" size={14} /> {s.post.imageLabel}
        </p>
      </article>
      <ol className="ka-fan__cards">
        {NETS.map((net, i) => (
          <li key={net} className="ka-fan__card" style={{ animationDelay: `${i * 90}ms` }}>
            <NetworkPost lang={lang} net={net} compact />
          </li>
        ))}
      </ol>
    </div>
  )
}

export function DirectionA({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const s = SCENES[lang]
  const rows = c.destinations.rows
  const byNet: Record<Network, (typeof rows)[number]> = {
    telegram: rows[0],
    mastodon: rows[1],
    bluesky: rows[2],
    folder: rows[3],
  }

  return (
    <div className="kd ka">
      <DirectionHeader lang={lang} d="a" />
      <main id="main" tabIndex={-1}>
        <section className="ka-hero" aria-labelledby="ka-title">
          <div className="kd-wrap ka-hero__grid">
            <div className="ka-hero__text">
              <h1 id="ka-title" className="ka-hero__title kd-enter">
                {c.hero.title}
              </h1>
              <p className="ka-hero__sub kd-enter" style={{ animationDelay: "80ms" }}>
                {c.hero.sub}
              </p>
              <div className="kd-actions kd-enter" style={{ animationDelay: "160ms" }}>
                <Button href={INSTALL_HREF} variant="primary" size="lg" shape="pill" iconBubble="arrow-down-right">
                  {c.hero.install}
                </Button>
                <Button href={REPO_URL} variant="secondary" size="lg" shape="pill" iconLeft="github">
                  {c.hero.source}
                </Button>
              </div>
            </div>
            <Fan lang={lang} />
          </div>
        </section>

        <section className="ka-plan" aria-labelledby="ka-plan-title">
          <div className="kd-wrap">
            <div className="kd-head">
              <h2 id="ka-plan-title" className="kd-h2">
                {c.plan.title}
              </h2>
              <p className="kd-lede">{c.plan.lede}</p>
            </div>
            <ol className="ka-lanes">
              {c.plan.abilities.map((a, i) => (
                <li key={a.title} className="ka-lane" data-tone={ABILITY_TONES[i]}>
                  <div className="ka-lane__title">
                    <span className="kd-disc" aria-hidden="true">
                      <Icon name={ABILITY_ICONS[i]} size={18} />
                    </span>
                    <h3>{a.title}</h3>
                  </div>
                  <div className="ka-lane__today">
                    <StateLabel lang={lang} state="today" />
                    {a.today.length ? (
                      <ul>
                        {a.today.map((t) => (
                          <li key={t.text}>
                            <Inline text={t.text} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ka-lane__none">{c.plan.notYet}</p>
                    )}
                  </div>
                  <div className="ka-lane__next">
                    <StateLabel lang={lang} state="going" />
                    {a.next.length ? (
                      <ul>
                        {a.next.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ka-lane__none">{c.plan.notYet}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="ka-paid">
              <div className="ka-paid__head">
                <Badge variant="outline">{c.plan.paid.label}</Badge>
                <h3 className="kd-h3">{c.plan.paid.title}</h3>
              </div>
              <FeatureGrid className="ka-paid__grid">
                {c.plan.paid.items.map((p, i) => (
                  <FeatureCard key={p.name} icon={PAID_ICONS[i]} tone={PAID_TONES[i]} title={p.name} body={p.text} as="h4" />
                ))}
              </FeatureGrid>
              <p className="ka-paid__note">
                {c.plan.paid.free} <a href={RELEASES_URL}>{c.plan.paid.watch}</a>
              </p>
            </div>
          </div>
        </section>

        <section className="ka-rooms" aria-labelledby="ka-rooms-title">
          <div className="kd-wrap">
            <div className="kd-head">
              <h2 id="ka-rooms-title" className="kd-h2">
                {s.fan.heading}
              </h2>
              <p className="kd-lede">{s.fan.lede}</p>
            </div>
            <ul className="ka-rooms__grid">
              {(["telegram", "mastodon", "bluesky", "folder"] as const).map((net) => (
                <li key={net}>
                  <NetworkPost lang={lang} net={net}>
                    <dl className="ka-needs" data-tone={NETWORK_TONE[net]}>
                      <div>
                        <dt>{c.destinations.head.needs}</dt>
                        <dd>
                          <Inline text={byNet[net].needs} />
                        </dd>
                      </div>
                      <div>
                        <dt>{c.destinations.head.images}</dt>
                        <dd>{byNet[net].images}</dd>
                      </div>
                    </dl>
                  </NetworkPost>
                </li>
              ))}
            </ul>
            <p className="kd-note">
              <Icon name="lock" size={14} /> <Inline text={c.destinations.note} />
            </p>
          </div>
        </section>
      </main>
      <DirectionFooter lang={lang} d="a" />
    </div>
  )
}
