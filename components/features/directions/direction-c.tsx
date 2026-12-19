"use client"

import { Badge, Bubble, BubbleContent, Button, Confirmation, Icon, Tag, ToolCall } from "@efolusi/meridian"
import { DirectionFooter, DirectionHeader, INSTALL_HREF, Inline, PostImage, StateLabel } from "./shared"
import { COPY, REPO_URL, RELEASES_URL, type Lang } from "@/lib/directions/story"
import { NETWORK_ICON, NETWORK_TONE, SCENES } from "@/lib/directions/scenes"

/**
 * Direction C, "the agent asks first".
 * Concept: Kongkow is a conversation (the word means hanging out and talking).
 * Your agent drafts, you say yes, and the replies come back to one place. The
 * hero is a thread built from Meridian's AI components on the warm band: the
 * ask, the draft, the protected destination asking for a person's yes (a real
 * v0.2.0 rule: `--protected`, then `--yes`), the scheduled result. The plan is
 * told as the same conversation, and the inbox shows where it is going.
 * Motion: the thread arrives message by message once on load (CSS only, off
 * under reduced motion).
 */

const ARGS = 'launch --to mastodon,bluesky --at "2026-12-19 19:00"'

function Who({ icon, name }: { icon: string; name: string }) {
  return (
    <p className="kc-who">
      <span className="kd-disc kd-disc--sm" aria-hidden="true">
        <Icon name={icon} size={12} />
      </span>
      {name}
    </p>
  )
}

function Thread({ lang }: { lang: Lang }) {
  const s = SCENES[lang]
  const t = s.thread
  return (
    <div className="kc-thread" role="group" aria-label={t.title}>
      <div className="kc-msg kc-msg--you" style={{ animationDelay: "250ms" }}>
        <Who icon="user" name={t.you} />
        <Bubble align="end" variant="default">
          <BubbleContent>{t.ask}</BubbleContent>
        </Bubble>
      </div>
      <div className="kc-msg" style={{ animationDelay: "650ms" }}>
        <Who icon="bot" name={t.agent} />
        <Bubble variant="secondary">
          <BubbleContent>{t.draftIntro}</BubbleContent>
        </Bubble>
        <article className="kc-draft">
          <header>
            <code className="kd-ic">launch</code>
            <Badge variant="secondary">{s.examplePost}</Badge>
          </header>
          <p>{s.post.body}</p>
          <PostImage alt={s.post.alt} />
        </article>
      </div>
      <div className="kc-msg" style={{ animationDelay: "1050ms" }}>
        <Confirmation
          title={t.confirmTitle}
          description={t.confirmDesc}
          defaultStatus="approved"
          approvedNote={t.approvedNote}
        />
      </div>
      <div className="kc-msg kc-msg--tool" style={{ animationDelay: "1400ms" }}>
        <ToolCall name="kongkow post schedule" args={`${ARGS} --yes`} status="success" icon="terminal" result={t.done} />
      </div>
    </div>
  )
}

function Inbox({ lang }: { lang: Lang }) {
  const s = SCENES[lang]
  const ib = s.inbox
  return (
    <figure className="kc-inbox" aria-label={ib.title}>
      <div className="kc-inbox__bar">
        <Icon name="inbox" size={16} />
        <span className="kc-inbox__title">{ib.title}</span>
        <StateLabel lang={lang} state="going" />
      </div>
      <div className="kc-inbox__filters" aria-hidden="true">
        {ib.filters.map((f, i) => (
          <Tag key={f} className={i === 0 ? "kc-filter kc-filter--on" : "kc-filter"}>
            {f}
          </Tag>
        ))}
      </div>
      <ul className="kc-inbox__list">
        {ib.items.map((it) => (
          <li key={it.text} className="kc-item" data-tone={NETWORK_TONE[it.net]}>
            <span className="kd-disc" aria-hidden="true">
              <Icon name={NETWORK_ICON[it.net]} size={16} />
            </span>
            <div className="kc-item__main">
              <p className="kc-item__from">{it.from}</p>
              <p className="kc-item__text">{it.text}</p>
              {it.suggested ? (
                <div className="kc-suggest">
                  <Who icon="bot" name={ib.suggestLabel} />
                  <Bubble variant="tinted">
                    <BubbleContent>{it.suggested}</BubbleContent>
                  </Bubble>
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </figure>
  )
}

export function DirectionC({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const s = SCENES[lang]
  return (
    <div className="kd kc">
      <DirectionHeader lang={lang} d="c" tone="band" />
      <main id="main" tabIndex={-1}>
        <section className="kc-hero" aria-labelledby="kc-title">
          <div className="kd-wrap kc-hero__grid">
            <div className="kc-hero__text">
              <h1 id="kc-title" className="kc-hero__title kd-enter">
                {c.hero.title}
              </h1>
              <p className="kc-hero__sub kd-enter" style={{ animationDelay: "80ms" }}>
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
            <Thread lang={lang} />
          </div>
        </section>

        <section className="kc-plan" aria-labelledby="kc-plan-title">
          <div className="kd-wrap kc-plan__col">
            <div className="kd-head kd-head--stack">
              <h2 id="kc-plan-title" className="kd-h2">
                {c.plan.title}
              </h2>
              <p className="kd-lede">{c.plan.lede}</p>
            </div>
            <ol className="kc-convo">
              {c.plan.abilities.map((a) => (
                <li key={a.title} className="kc-turn">
                  <Bubble align="end" variant="default" className="kc-turn__ask">
                    <BubbleContent>{a.title}</BubbleContent>
                  </Bubble>
                  <div className="kc-turn__answer">
                    <div className="kc-turn__part">
                      <StateLabel lang={lang} state="today" />
                      {a.today.length ? (
                        <ul>
                          {a.today.map((x) => (
                            <li key={x.text}>
                              <Inline text={x.text} />
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="kc-none">{c.plan.notYet}</p>
                      )}
                    </div>
                    {a.next.length ? (
                      <div className="kc-turn__part kc-turn__part--going">
                        <StateLabel lang={lang} state="going" />
                        <ul>
                          {a.next.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
            <div className="kc-paid">
              <Badge variant="outline">{c.plan.paid.label}</Badge>
              <h3 className="kd-h3">{c.plan.paid.title}</h3>
              <ul>
                {c.plan.paid.items.map((p, i) => (
                  <li key={p.name}>
                    <span className="kd-disc" data-tone={(["peach", "copper", "olive"] as const)[i]} aria-hidden="true">
                      <Icon name={(["globe", "smartphone", "cloud"] as const)[i]} size={16} />
                    </span>
                    <span>
                      <strong>{p.name}</strong> {p.text}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="kc-paid__note">
                {c.plan.paid.free} <a href={RELEASES_URL}>{c.plan.paid.watch}</a>
              </p>
            </div>
          </div>
        </section>

        <section className="kc-replies" aria-labelledby="kc-replies-title">
          <div className="kd-wrap kc-replies__grid">
            <div>
              <h2 id="kc-replies-title" className="kd-h2">
                {s.inbox.title}
              </h2>
              <p className="kd-lede">{s.inbox.lede}</p>
            </div>
            <Inbox lang={lang} />
          </div>
        </section>
      </main>
      <DirectionFooter lang={lang} d="c" />
    </div>
  )
}
