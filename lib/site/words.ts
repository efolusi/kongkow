// The site's languages and the release its words are checked against. The words themselves are in ./design.
export type Lang = "en" | "id"
export const LANGS: readonly Lang[] = ["en", "id"]

/** The release every command, count and output line on the site is checked against (test/cli-commands.test.ts). */
export const CHECKED_RELEASE = "v1.1.0"

/** The folder Kongkow keeps its data and vault in by default (internal/store/store.go at v1.0.0, HomeDir). */
export const HOME_PATH = "~/.kongkow"
