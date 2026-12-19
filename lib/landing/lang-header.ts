import type { Lang } from "./copy"

/**
 * The root layout writes `<html lang>`, and a layout cannot see the URL. The
 * middleware sets this request header on every page request (and overwrites
 * whatever the visitor sent), and the layout reads it. Only "/id" is Indonesian.
 */
export const LANG_HEADER = "x-kongkow-lang"

export const INDONESIAN_PATH = "/id"

export function langOfPath(pathname: string): Lang {
  return pathname === INDONESIAN_PATH ? "id" : "en"
}

export function langOfHeader(value: string | null): Lang {
  return value === "id" ? "id" : "en"
}
