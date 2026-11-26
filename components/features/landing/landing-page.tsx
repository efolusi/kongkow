import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { BrandMark } from "@/components/shared/brand-mark"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"

import "./landing.css"

/**
 * Public landing page, shown at "/".
 *
 * POSITIONING (2026-11, row KK19): Kongkow is a local command line that drafts,
 * schedules and publishes posts to Telegram, Mastodon, Bluesky and a file
 * folder, for you and your AI agent.
 *
 * COPY RULE: every claim here must be backed by the README of
 * https://github.com/sgnd/kongkow. The old feed, direct messages, groups and
 * sign-in app is retired; it must not appear here, and nothing may link to an
 * app host (test/no-app-links.test.ts).
 *
 * DESIGN: follows the Efolusi flagship landing standard (landing.css, scoped to
 * `.kl`): 1200/24 container, 64px header, Meridian tokens only, sentence-case
 * copy with no hype.
 */

const REPO_URL = "https://github.com/sgnd/kongkow"
const INSTALL_LINE =
  "curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/sgnd/kongkow/main/install.sh | sh"

const FEATURES: Array<{ title: string; body: string }> = [
  {
    title: "One place for your posts",
    body: "Drafts, destinations, collections and bookmarks live behind one command on your own computer.",
  },
  {
    title: "Write once, send to many",
    body: "Publish one draft to several destinations at once. Run it with --dry-run first, then publish.",
  },
  {
    title: "Your own schedule",
    body: "Set daily post times per destination. The scheduler runs on your machine, under launchd or systemd.",
  },
  {
    title: "Tokens stay in an encrypted vault",
    body: "Tokens sit in ~/.kongkow, sealed with a key on this computer. An AI agent never sees them.",
  },
  {
    title: "Text for you, JSON for an agent",
    body: "Read plain output yourself. Claude Code, Codex, Cursor, Gemini CLI or your own bot can use -o json.",
  },
  {
    title: "A record of everything",
    body: "The audit log shows what was published or changed, and by whom.",
  },
]

const DESTINATIONS: Array<{ name: string; note: string }> = [
  { name: "Telegram", note: "Bot token from the vault" },
  { name: "Mastodon", note: "Access token with write:statuses, images supported" },
  { name: "Bluesky", note: "App password, images supported" },
  { name: "File folder", note: "Writes the post to a folder you choose" },
]

const COMMANDS = `kongkow guide
kongkow doctor
kongkow post draft hello --title Hi --body 'Hello from kongkow'
kongkow dest add local --kind file --target /tmp/kongkow-out
kongkow dest test local
kongkow post publish hello --to local --dry-run
kongkow post publish hello --to local`

const FAQ: Array<{ q: string; a: string }> = [
  {
    q: "Which networks can I publish to?",
    a: "Telegram, Mastodon, Bluesky and a file folder. Images work on Mastodon and Bluesky. Other networks are not supported.",
  },
  {
    q: "Where do my tokens live?",
    a: "In an encrypted vault in ~/.kongkow, sealed with a key on your computer. An AI agent that runs the command never sees them.",
  },
  {
    q: "Does it need an account?",
    a: "No. There is no account and no telemetry. kongkow sends nothing except the publishes you ask for.",
  },
  {
    q: "How do I install it?",
    a: "On macOS or Linux, paste the install line from this page into a terminal. On Windows, download kongkow_windows_amd64.zip from GitHub Releases and put kongkow.exe in a folder on your PATH.",
  },
  {
    q: "How do scheduled posts go out?",
    a: "Run kongkow post status --run --every 1m on your own machine, under launchd or systemd. The posts are sent from there on time.",
  },
  {
    q: "What is the license?",
    a: "AGPL-3.0 for the open-source command line. A commercial license is available when the AGPL does not fit.",
  },
]

export function LandingPage() {
  return (
    <div className="kl">
      <header className="kl-header">
        <div className="kl-wrap kl-header__row">
          <Link href="/" className="kl-brand" aria-label="Kongkow home">
            <BrandMark size={24} />
            <span className="kl-brand__word">Kongkow</span>
          </Link>
          <nav className="kl-nav" aria-label="Page sections">
            <a href="#install">Install</a>
            <a href="#features">Features</a>
            <a href="#commands">Commands</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="kl-actions">
            <LandingThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        {/* Hero */}
        <section className="kl-hero">
          <div className="kl-wrap">
            <h1>
              Draft, schedule and publish your <span className="kl-italic">posts</span> from one command.
            </h1>
            <p className="kl-hero__sub">
              kongkow is a local command line for you and your AI agent. Write a post once and send it to
              Telegram, Mastodon, Bluesky or a file folder.
            </p>
            <div id="install" className="kl-install" style={{ scrollMarginTop: 64 }}>
              <pre className="kl-code" tabIndex={0} aria-label="Install command for macOS and Linux">
                <code>{INSTALL_LINE}</code>
              </pre>
              <p className="kl-note">
                macOS and Linux. On Windows, download the zip from{" "}
                <a className="kl-flink" href={`${REPO_URL}/releases`}>GitHub Releases</a>.
              </p>
            </div>
            <div className="kl-hero__ctas">
              <a href={REPO_URL} className="kl-textlink">
                View kongkow on GitHub
                <ArrowRight aria-hidden />
              </a>
            </div>
            <p className="kl-proof">
              <span className="kl-dot" aria-hidden />
              <span>No account, no telemetry. Your tokens stay on your computer.</span>
            </p>
          </div>
        </section>

        {/* Destinations */}
        <section id="destinations" className="kl-sec kl-sec--rule" style={{ scrollMarginTop: 64 }}>
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>Four destinations today.</h2>
              <p className="kl-lede">
                Add a destination once with its own token. Then one publish command reaches any of them.
              </p>
            </div>
            <ul className="kl-connectors">
              {DESTINATIONS.map((d) => (
                <li key={d.name} className="kl-connector">
                  <span className="kl-connector__name">{d.name}</span>
                  <span className="kl-tag">{d.note}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="kl-sec kl-sec--rule" style={{ scrollMarginTop: 64 }}>
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>Made for a person and an agent.</h2>
              <p className="kl-lede">
                The same command works for you at a terminal and for an AI agent that runs it for you.
              </p>
            </div>
            <div className="kl-grid kl-grid--3">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="kl-card">
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Commands */}
        <section id="commands" className="kl-sec kl-sec--rule" style={{ scrollMarginTop: 64 }}>
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>First commands.</h2>
              <p className="kl-lede">
                Draft a post, point it at a folder, check it with a dry run, then publish. The README has
                the Telegram, Mastodon and Bluesky steps.
              </p>
            </div>
            <pre className="kl-code kl-code--block" tabIndex={0} aria-label="First kongkow commands">
              <code>{COMMANDS}</code>
            </pre>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="kl-sec kl-sec--rule" style={{ scrollMarginTop: 64 }}>
          <div className="kl-wrap">
            <div className="kl-head">
              <h2>Straight answers.</h2>
            </div>
            <dl className="kl-faq">
              {FAQ.map((item) => (
                <div key={item.q}>
                  <dt>{item.q}</dt>
                  <dd>{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Closing band */}
        <section className="kl-sec kl-band">
          <div className="kl-wrap">
            <h2>
              Install it and publish your first <span className="kl-italic">post</span>.
            </h2>
            <p>The source, releases and docs are on GitHub.</p>
            <div className="kl-hero__ctas">
              <a href={REPO_URL} className="kl-textlink">
                Open kongkow on GitHub
                <ArrowRight aria-hidden />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="kl-footer">
        <div className="kl-wrap">
          <div className="kl-footer__top">
            <div className="kl-footer__brand">
              <span className="kl-brand">
                <BrandMark size={20} />
                <span className="kl-brand__word">Kongkow</span>
              </span>
              <p className="kl-footer__tag">A command line that drafts, schedules and publishes your posts, built and run by Efolusi.</p>
            </div>
            <div>
              <h3>Product</h3>
              <ul>
                <li><a className="kl-flink" href="#install">Install</a></li>
                <li><a className="kl-flink" href="#features">Features</a></li>
                <li><a className="kl-flink" href="#faq">FAQ</a></li>
                <li><a className="kl-flink" href={REPO_URL}>GitHub</a></li>
              </ul>
            </div>
            <div>
              <h3>Efolusi</h3>
              <ul>
                <li><a className="kl-flink" href="https://efolusi.com">All Efolusi products</a></li>
                <li><a className="kl-flink" href="mailto:hi@efolusi.com">hi@efolusi.com</a></li>
              </ul>
            </div>
            <div>
              <h3>Legal</h3>
              <ul>
                <li><Link className="kl-flink" href="/terms">Terms of service</Link></li>
                <li><Link className="kl-flink" href="/privacy">Privacy policy</Link></li>
                <li><Link className="kl-flink" href="/data-deletion">Data deletion</Link></li>
              </ul>
            </div>
          </div>
          <div className="kl-footer__bottom">
            <p>&copy; {new Date().getFullYear()} PT Efolusi Dunia Teknologi. All rights reserved.</p>
            <p>Made in Indonesia</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
