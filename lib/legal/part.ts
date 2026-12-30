import type { Lang } from "../site/words"
import * as baseEn from "./base/legal-base-en.js"
import * as baseId from "./base/legal-base-id.js"

/**
 * The shape of a product part of the shared Efolusi legal text: what one
 * product site adds to the base Terms of service and Privacy notice. The base
 * and the function that joins the two are copies in ./base (base text from
 * efolusi/efolusi at 36a5e12, legal version 2026-12-25, unchanged; this site's
 * parts do not use its googleAnalytics item; the join code at dbab859;
 * docs/legal-base.md there).
 */
export type LegalBlock =
  | string
  | { h3: string; id: string }
  | { ul: string[] }
  | { table: { head: string[]; rows: string[][] } }

export interface LegalSection {
  id: string
  head: string
  blocks: LegalBlock[]
}

export interface LegalPart {
  /** Where this site serves the two documents. */
  links: { terms: string; privacy: string }
  meta: { title: string; description: string }
  title: string
  /** The day this part last changed, YYYY-MM-DD. The page shows the later of it and the base's date. */
  updated: string
  /** Added to the end of the base section "scope". */
  scope: LegalBlock[]
  /** Placed between the base sections that come before and after. */
  sections: LegalSection[]
}

/** A page made of sections of the composed privacy notice, named by id, after an intro of its own. */
export interface DeletionPage {
  meta: { title: string; description: string }
  title: string
  intro: LegalBlock[]
  sections: string[]
}

/** The legal pages of the site, each in English and Indonesian. */
export const LEGAL_PAGES = ["terms", "privacy", "data-deletion"] as const
export type LegalPage = (typeof LEGAL_PAGES)[number]

export const LEGAL_PATHS: Record<LegalPage, Record<Lang, string>> = {
  terms: { en: "/en/terms", id: "/id/terms" },
  privacy: { en: "/en/privacy", id: "/id/privacy" },
  "data-deletion": { en: "/en/data-deletion", id: "/id/data-deletion" },
}

export const BASE = { en: baseEn, id: baseId } as const

type Doc = "terms" | "privacy"
const sectionsOf = (lang: Lang, doc: Doc): LegalSection[] => [...BASE[lang][doc].before, ...BASE[lang][doc].after]

/**
 * Section ids the base text uses; a part may link to them, never reuse them.
 * Read from the copies, so they follow the base when it is copied again.
 */
export const BASE_IDS: Record<Doc, string[]> = {
  terms: sectionsOf("en", "terms").map((s) => s.id),
  privacy: sectionsOf("en", "privacy").map((s) => s.id),
}

/** The head of every base section, per language: a link from the part to a base section uses it as its label. */
export const BASE_HEADS: Record<Lang, Record<Doc, Record<string, string>>> = {
  en: {
    terms: Object.fromEntries(sectionsOf("en", "terms").map((s) => [s.id, s.head])),
    privacy: Object.fromEntries(sectionsOf("en", "privacy").map((s) => [s.id, s.head])),
  },
  id: {
    terms: Object.fromEntries(sectionsOf("id", "terms").map((s) => [s.id, s.head])),
    privacy: Object.fromEntries(sectionsOf("id", "privacy").map((s) => [s.id, s.head])),
  },
}
