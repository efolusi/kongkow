import { CONTACT_EMAIL, SITE_HOST } from "../addresses"
import { CAVEAT, COMPANY, INSTALL, REPO, T, TAG, VERSION } from "./design/copy.js"
import { R2 } from "./design/home2.js"
import { pageMeta, pathOf, renderPage, type SitePage } from "./render"
import { MADE_BY } from "./structured-data"

/**
 * llms.txt and llms-full.txt (llmstxt.org): what Kongkow is, its facts and its pages, for an agent that reads the
 * site. Made from the same words the pages show, so they cannot say something the pages do not.
 */
const origin = `https://${SITE_HOST}`
const PAGES: SitePage[] = ["index", "pricing", "compare", "docs", "download", "terms", "privacy", "data-deletion"]

export function llmsTxt(): string {
  const en = T.en
  const hero = R2.en.hero
  const page = (p: SitePage) => `- [${pageMeta(p, "en").title}](${origin}${pathOf(p, "en")}.md): ${pageMeta(p, "en").description}`
  const guides = en.docs.cards.map((c: { title: string; body: string; href: string }) => `- [${c.title}](${c.href}): ${c.body.replace(/`/g, "")}`)
  return [
    "# Kongkow",
    "",
    `> ${hero.h1} ${hero.sub}`,
    "",
    `- Version: ${VERSION} (${REPO}/releases/tag/${TAG})`,
    "- Licence: AGPL-3.0, free and open source",
    "- Price: the command line is free; the web app and the iPhone and iPad app will be free, and Kongkow Cloud is the paid plan; all three are coming soon",
    "- Systems: macOS, Linux and Windows, on amd64 and arm64",
    `- Channels today: Telegram, Mastodon, Bluesky, Threads, LinkedIn, a Facebook Page, Instagram and a folder. ${CAVEAT.en}`,
    `- Install: \`${INSTALL}\``,
    `- Source: ${REPO}`,
    `- Contact: ${CONTACT_EMAIL}`,
    `- ${MADE_BY}`,
    `- This site: © 2026 ${COMPANY}`,
    "",
    "## Pages",
    "",
    ...PAGES.map(page),
    `- English: every page under ${origin}/en; Indonesian: every page under ${origin}/id; ${origin}/ picks one`,
    "",
    "## Docs",
    "",
    ...guides,
    "",
    "## Optional",
    "",
    `- [Every page as text](${origin}/llms-full.txt)`,
    "",
  ].join("\n")
}

/** The text of a page as a reader gets it: no markup, no script, entities decoded. */
export function pageText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>|<div class="phone-menu"[\s\S]*?<\/div>/gi, " ")
    .replace(/<\/(p|h[1-6]|li|tr|pre|div|section|article)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n")
}

export function llmsFullTxt(): string {
  return [
    "# Kongkow, every page as text",
    "",
    MADE_BY,
    "",
    ...PAGES.flatMap((p) => [`## ${pageMeta(p, "en").title}`, "", `${origin}${pathOf(p, "en")}`, "", pageText(renderPage(p, "en")), ""]),
  ].join("\n")
}
