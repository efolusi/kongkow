import { CONTACT_EMAIL, SITE_HOST } from "../addresses"
import type { LegalPart } from "./part"

/**
 * The Kongkow part of the Terms of service and the Privacy notice, in
 * English. The base text every Efolusi product shares is composed around it
 * (base section ids such as `device` and `third-party` are link targets
 * here). Say only what is built today.
 */
const links = { terms: "/terms", privacy: "/privacy" }

export const termsPart: LegalPart = {
  links,
  meta: {
    title: "Terms of service · Kongkow",
    description: "The terms for the Kongkow command line and this website.",
  },
  title: "Kongkow terms of service",
  scope: [
    {
      ul: [
        "**Kongkow**, a command line that runs on your device. See [Kongkow](#kongkow).",
        `**${SITE_HOST}**, this website. See [This website](#site).`,
      ],
    },
  ],
  sections: [
    {
      id: "kongkow",
      head: "Kongkow",
      blocks: [
        "Kongkow is a command line that drafts, schedules and publishes your posts to the social networks you connect. It runs on your own computer or server, so [Software that runs on your device](#device) applies to it. We run no Kongkow service for you, and Kongkow has no account with us.",
        "Your drafts, your schedule and your tokens stay in the folder `~/.kongkow` on your device. Kongkow sends a post only to the destinations you name, at the time you set. To remove what Kongkow stored, delete that folder.",
        "The source code is published under the GNU Affero General Public License, version 3 (AGPL-3.0). A commercial licence is available for uses the AGPL does not fit. See [Open-source licences](#licences).",
      ],
    },
    {
      id: "networks",
      head: "The networks you post to",
      blocks: [
        "Kongkow publishes to Telegram, Mastodon and Bluesky with your own accounts and tokens. Each of them is a service of another company or community, so [Services of other companies](#third-party) applies.",
        "What you publish is your content and your responsibility. A post that has gone out is stored by the network that received it. To remove it, delete it there, under that network's rules.",
        "A scheduled post goes out only while the Kongkow scheduler runs on your device. We do not promise that a network accepts a post or keeps its interface unchanged.",
      ],
    },
    {
      id: "site",
      head: "This website",
      blocks: [
        `${SITE_HOST} describes Kongkow and links to its source code and releases. It has no sign-in, no form and no payment.`,
      ],
    },
    {
      id: "reports",
      head: "Security reports",
      blocks: [
        `Report a security problem in Kongkow or in this website privately, to ${CONTACT_EMAIL}. Do not open a public issue for it. We run no paid bug bounty.`,
      ],
    },
  ],
}

export const privacyPart: LegalPart = {
  links,
  meta: {
    title: "Privacy notice · Kongkow",
    description: "What personal data the Kongkow command line and this website handle.",
  },
  title: "Kongkow privacy notice",
  scope: [
    {
      ul: [
        "**Kongkow**, a command line that runs on your device. See [Kongkow](#kongkow).",
        `**${SITE_HOST}**, this website. See [This website](#site).`,
      ],
    },
  ],
  sections: [
    {
      id: "kongkow",
      head: "Kongkow",
      blocks: [
        "Kongkow runs on your device, so [Software on your device](#device) applies to it. We receive none of the data it handles: not your drafts, not your schedule, not your tokens, not the record of what you published.",
        "Kongkow sends no usage data. It contacts a network only to publish what you asked for or to test a token you gave it.",
        "Tokens are stored encrypted in a vault inside `~/.kongkow`. The key of that vault stays on your device.",
      ],
    },
    {
      id: "networks",
      head: "The networks you post to",
      blocks: [
        "When Kongkow publishes a post, your device sends the text, the images and your token straight to the network you chose: Telegram, Mastodon or Bluesky. That network processes this data under its own privacy notice. We take no part in it.",
      ],
    },
    {
      id: "deletion",
      head: "Deleting your data",
      blocks: [
        "We hold no Kongkow data about you, so there is nothing for us to delete. To delete what Kongkow stored, delete the folder `~/.kongkow` on your device. To delete a published post, delete it at the network that holds it.",
        `If you wrote to us, you can ask us to delete that message: ${CONTACT_EMAIL}.`,
      ],
    },
    {
      id: "site",
      head: "This website",
      blocks: [
        "This website sets no cookie and runs no analytics script. It keeps one value in your browser, your choice of a light or dark theme, which never leaves your browser.",
        "Cloudflare serves the website for us. As with any website, it processes the address your device connects from and the request it makes, to deliver the page and to keep the website secure. Legal basis: legitimate interests.",
      ],
    },
  ],
}
