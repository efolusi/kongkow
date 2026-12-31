import { CONTACT_EMAIL, SITE_HOST } from "../addresses"
import { SECURITY_EMAIL, webAnalytics } from "./base/legal-base-en.js"
import { LEGAL_PATHS, type DeletionPage, type LegalPart } from "./part"

/**
 * The Kongkow part of the Terms of service and the Privacy notice, in
 * English. The base text every Efolusi product shares is composed around it
 * (base section ids such as `device` and `third-party` are link targets
 * here). Say only what is built today.
 */
const links = { terms: LEGAL_PATHS.terms.en, privacy: LEGAL_PATHS.privacy.en }

export const termsPart: LegalPart = {
  links,
  updated: "2026-12-26",
  meta: {
    title: "Terms of service · Kongkow",
    description: "The terms for the Kongkow command line and this website: the licence, your content, the limits of our liability, and how to reach us.",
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
        "Kongkow is a command line that drafts, schedules and publishes your posts to the social networks you connect. It runs on your own computer or server, so [Software that runs on your device](#device) applies to it. We run no Kongkow service for you, and you need no account with us to use Kongkow.",
        "Your drafts, your schedule and your tokens stay in the folder `~/.kongkow` on your device, or in the folder that `KONGKOW_HOME` names. Kongkow sends a post only to the destinations you name, at the time you set. To remove what Kongkow stored, delete that folder. A post that Kongkow wrote to a folder destination stays in the folder you chose until you delete it.",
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
        `To report a security issue in Kongkow or in this website, email ${SECURITY_EMAIL} privately with the details. We run no paid bug bounty.`,
      ],
    },
  ],
}

export const privacyPart: LegalPart = {
  links,
  updated: "2027-01-01",
  meta: {
    title: "Privacy notice · Kongkow",
    description: "What personal data the Kongkow command line and this website handle, where it stays, who receives it, and the rights you have over it.",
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
        "Kongkow runs on your device, so [Software on your device](#device) applies to it. We receive none of the data it handles: not your drafts, not your schedule, not your tokens, not the record of what you published. All of it stays in `~/.kongkow` on your device, or in the folder that `KONGKOW_HOME` names.",
        "Kongkow sends no usage data. It contacts a network only to publish what you asked for, to test a token you gave it, or to read the account and its limits when you ask for them.",
        "Tokens are stored encrypted in a vault inside that folder. The key of that vault stays on your device.",
      ],
    },
    {
      id: "networks",
      head: "The networks you post to",
      blocks: [
        "When Kongkow publishes a post, your device sends the text and your token straight to the network you chose: Telegram, Mastodon or Bluesky. Images go to Mastodon and Bluesky. That network processes this data under its own privacy notice. We take no part in it.",
      ],
    },
    {
      id: "deletion",
      head: "Deleting your data",
      blocks: [
        "The Kongkow command line gives us no data about you, so there is nothing of it for us to delete. To delete what Kongkow stored, delete its folder on your device: `~/.kongkow`, or the folder that `KONGKOW_HOME` names. To delete a published post, delete it at the network that holds it.",
        `If you wrote to us, we keep your message for as long as we need it to answer you and to keep a record of the exchange. Legal basis: legitimate interests. You can ask us to delete it: [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}).`,
      ],
    },
    {
      id: "site",
      head: "This website",
      blocks: [
        "This website sets at most two cookies of its own. `lang` holds the language of the page you read last: every page you open writes it, and the start page opens in that language. `efolusi_theme` holds a light or dark theme, and is written only when you choose one with the theme button. Other websites under `efolusi.com` share it: they can read the theme you choose here, and this website follows a theme you chose on one of them until you choose one here. A theme you choose here is also kept in your browser storage. Each cookie lasts one year and says nothing else about you. Your browser sends them to us with each request.",
        "Cloudflare serves the website for us. As with any website, it processes the IP address of your device and the request it makes, to deliver the page and to keep the website secure. To protect the website, Cloudflare can set cookies of its own. Legal basis: legitimate interests. Request logs stay in our Cloudflare account for at most 7 days, and we keep no other copy. See [How long we keep data](#retention).",
        webAnalytics,
      ],
    },
  ],
}

/**
 * The data deletion page: the privacy notice's own section on deleting data,
 * with the base sections it rests on. Every section comes from the composed
 * privacy notice, so the page cannot say something the notice does not.
 */
export const deletionPage: DeletionPage = {
  meta: {
    title: "Data deletion · Kongkow",
    description: "How to delete the data Kongkow stored on your device, and how to ask us, by email, to delete any data we hold about you.",
  },
  title: "Deleting your Kongkow data",
  intro: [
    `Kongkow keeps its data on your device, so you delete it there. This page brings together what the [privacy notice](${links.privacy}) says about deleting data.`,
  ],
  sections: ["deletion", "device", "rights", "contact"],
}
