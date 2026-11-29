import { ACCOUNT_URL, CONTACT_EMAIL, EFOLUSI_URL } from "../addresses"

/**
 * Legal identity shared by /terms, /privacy and /data-deletion. Entity and
 * address are the ones Efolusi already publishes (efolusi.com and
 * trady.efolusi.com legal pages); do not change them here alone.
 */
export const LEGAL_ENTITY = "PT Efolusi Dunia Teknologi"
export const LEGAL_ADDRESS = "Bumi Cikande Indah, Blok D12 No 15, Cikande, Kab. Serang, Banten 42186, Indonesia"
export const LEGAL_CONTACT_EMAIL = CONTACT_EMAIL
export const LEGAL_EFFECTIVE_DATE = "16 October 2026"

/** Efolusi platform documents that apply to every product, Kongkow included. */
export const PLATFORM_TERMS_URL = `${EFOLUSI_URL}/en/terms`
export const PLATFORM_PRIVACY_URL = `${EFOLUSI_URL}/en/privacy`
export const EFOLUSI_ACCOUNT_URL = ACCOUNT_URL
