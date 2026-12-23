import type { Metadata } from "next"
import type { Lang } from "../landing/copy"
import { composeLegal } from "./base/legal-compose.js"
import { BASE, LEGAL_PATHS, type LegalBlock, type LegalPage, type LegalSection } from "./part"
import * as en from "./part-en"
import * as id from "./part-id"

/** One legal page as it is shown: the base text and the Kongkow part, joined. */
export interface LegalDoc {
  meta: { title: string; description: string }
  title: string
  /** Company, version and the page date: the later of the base date and the part date. */
  metaLine: string
  /** That page date, YYYY-MM-DD. */
  updated: string
  contentsHead: string
  intro: LegalBlock[]
  sections: LegalSection[]
}

const PARTS = { en, id } as const

function compose(lang: Lang, doc: "terms" | "privacy"): LegalDoc {
  const part = doc === "terms" ? PARTS[lang].termsPart : PARTS[lang].privacyPart
  return composeLegal(BASE[lang][doc], part) as LegalDoc
}

function deletion(lang: Lang): LegalDoc {
  const privacy = compose(lang, "privacy")
  const page = PARTS[lang].deletionPage
  const sections = page.sections.map((sid) => {
    const found = privacy.sections.find((s) => s.id === sid)
    if (!found) throw new Error(`The privacy notice has no section "${sid}"`)
    return found
  })
  return { ...privacy, meta: page.meta, title: page.title, intro: page.intro, sections }
}

export const LEGAL_DOCS: Record<LegalPage, Record<Lang, LegalDoc>> = {
  terms: { en: compose("en", "terms"), id: compose("id", "terms") },
  privacy: { en: compose("en", "privacy"), id: compose("id", "privacy") },
  "data-deletion": { en: deletion("en"), id: deletion("id") },
}

/** Title, description and the two language versions of one legal page. */
export function legalMetadata(page: LegalPage, lang: Lang): Metadata {
  const { meta } = LEGAL_DOCS[page][lang]
  const paths = LEGAL_PATHS[page]
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: paths[lang],
      languages: { en: paths.en, id: paths.id, "x-default": paths.en },
    },
  }
}
