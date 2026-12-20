/**
 * The shape of a product part of the shared Efolusi legal text: what one
 * product site adds to the base Terms of service and Privacy notice. The base
 * and the function that joins the two live in the efolusi.com repository.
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
  /** Added to the end of the base section "scope". */
  scope: LegalBlock[]
  /** Placed between the base sections that come before and after. */
  sections: LegalSection[]
}

/**
 * Section ids the base text already uses; a part may link to them, never
 * reuse them. Copied from the base at commit c521dd1 of the efolusi.com
 * repository.
 */
export const BASE_IDS = {
  terms: [
    "scope", "device", "licences", "third-party", "use", "content", "marks", "output",
    "availability", "warranty", "liability", "ending", "law", "changes", "contact",
  ],
  privacy: [
    "scope", "device", "bases",
    "sharing", "transfers", "retention", "rights", "security", "children", "changes", "contact",
  ],
} as const

/** The heads of the base sections a part links to, per language, at the same commit. */
export const BASE_HEADS = {
  en: {
    terms: { device: "Software that runs on your device", licences: "Open-source licences", "third-party": "Services of other companies", contact: "Contact" },
    privacy: { device: "Software on your device", retention: "How long we keep data", contact: "Contact" },
  },
  id: {
    terms: { device: "Perangkat lunak yang berjalan di perangkat Anda", licences: "Lisensi open source", "third-party": "Layanan perusahaan lain", contact: "Kontak" },
    privacy: { device: "Perangkat lunak di perangkat Anda", retention: "Berapa lama kami menyimpan data", contact: "Kontak" },
  },
} as const
