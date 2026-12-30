import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { T, VERSION } from "../lib/site/design/copy.js"
import { R2 } from "../lib/site/design/home2.js"
import { WORDS } from "../lib/site/design/scenes.js"
import { CHECKED_RELEASE, HOME_PATH, LANGS, type Lang } from "../lib/site/words"
import { strings } from "./site-helpers"

/**
 * Every command the site shows, held to the released command line.
 *
 * test/fixtures/kongkow-schema.json is `kongkow schema --pretty` of the release
 * the site names (CHECKED_RELEASE), built from the sgnd/kongkow tag with the
 * version stamped as the Makefile does (`-X .../internal/cli.Version=<tag>`).
 * To move the site to a new release: build that tag, run `kongkow schema
 * --pretty` into the fixture, set CHECKED_RELEASE, and fix what fails here.
 */

type Flag = { name: string; short?: string }
type Command = { path: string; flags: Flag[] }
type Schema = {
  data: { contract: number; commands: Command[]; global_flags: Flag[] }
  meta: { version: string }
}

const schema = JSON.parse(readFileSync("test/fixtures/kongkow-schema.json", "utf8")) as Schema
const commands = new Map(schema.data.commands.map((c) => [c.path, c]))
const globalFlags = schema.data.global_flags
const allFlags = [...globalFlags, ...schema.data.commands.flatMap((c) => c.flags)]

/** Every word the site holds in a language: the page words, the home page words and the picture labels. */
const words = (lang: Lang) => [...strings(T[lang]), ...strings(R2[lang]), ...strings(WORDS[lang])]

/** Words of a shell line; a quoted part is one word. */
function shellWords(line: string): string[] {
  return [...line.matchAll(/'[^']*'|"[^"]*"|\S+/g)].map((m) => m[0])
}

/** Every `kongkow ...` line: a whole string that is a command, and inline code in any text. */
function commandLines(lang: Lang): string[] {
  const all = words(lang)
  // a whole string is a command when it does not end like a sentence and holds no markup
  const whole = all.filter((s) => /^kongkow [a-z]/.test(s) && !/^kongkow v\d/.test(s) && !/[.<]/.test(s.slice(-1) + s.replace(/[^<]/g, "")))
  const inline = all.flatMap((text) => [...text.matchAll(/`(kongkow [^`]+)`/g)].map((m) => m[1] as string))
  return [...new Set([...whole, ...inline])]
}

/** A flag shown alone, such as `--dry-run` in text or `--at '...'` on a side card. */
function flagsAlone(lang: Lang): string[] {
  const all = words(lang)
  const inline = all.flatMap((text) => [...text.matchAll(/`(--?[a-z][^`]*)`/g)].map((m) => m[1] as string))
  const whole = all.filter((s) => /^--[a-z]/.test(s))
  return [...new Set([...inline, ...whole])]
}

/** The command a line runs (the longest path the schema has) and the flags it passes. */
function parse(line: string): { command?: Command; flags: string[] } {
  const w = shellWords(line)
  let command: Command | undefined
  let used = 1
  for (let n = 3; n >= 1 && !command; n--) {
    command = commands.get(w.slice(1, 1 + n).join(" "))
    if (command) used = 1 + n
  }
  const flags = w.slice(used).filter((word) => word.startsWith("-")).map((word) => word.split("=")[0] as string)
  return { command, flags }
}

const knows = (list: Flag[], flag: string) => list.some((f) => flag === `--${f.name}` || (f.short !== undefined && flag === `-${f.short}`))

describe("the command line fixture", () => {
  it("is the release the site names", () => {
    expect(schema.meta.version).toBe(CHECKED_RELEASE)
    expect(VERSION).toBe(CHECKED_RELEASE)
    expect(schema.data.contract).toBe(2)
  })

  it("is read as a whole: the commands the site relies on are in it", () => {
    // A guard against a truncated or wrong fixture, which would make every check below pass on nothing.
    expect(commands.size).toBeGreaterThan(60)
    for (const path of ["post create", "post publish", "schedule start", "schedule list", "status", "audit list", "agent skill install", "doctor"]) {
      expect(commands.has(path), path).toBe(true)
    }
  })
})

describe.each(LANGS)("the commands on the site (%s)", (lang) => {
  const lines = commandLines(lang)

  it("are found at all", () => {
    expect(lines.length).toBeGreaterThan(15)
  })

  it.each(lines)("%s is a command of the release, with flags it has", (line) => {
    const { command, flags } = parse(line)
    expect(command, `no such command in ${CHECKED_RELEASE}: ${line}`).toBeDefined()
    for (const flag of flags) expect(knows([...(command as Command).flags, ...globalFlags], flag), `${line}: ${flag}`).toBe(true)
  })

  it("name only flags the release has, also in running text", () => {
    const shown = flagsAlone(lang)
    expect(shown.length).toBeGreaterThan(2)
    for (const text of shown) expect(knows(allFlags, text.split(" ")[0] as string), text).toBe(true)
  })

  it("are the same commands with the same flags in both languages (only quoted text is translated)", () => {
    const shape = (l: Lang) => [...new Set(commandLines(l).map((line) => line.replace(/'[^']*'/g, "'…'")))].sort()
    expect(shape(lang)).toEqual(shape("en"))
  })
})

describe.each(LANGS)("the output the site shows (%s)", (lang) => {
  // The text form of `post publish` (internal/cli/post.go, publishResult.Text):
  // `POST → CHANNEL  STATUS` and, after two spaces, the URL, the path or the error.
  const LINE = /^(\S+) → (tg|masto|bsky|local) {2}(would_publish|done|failed|scheduled|would_schedule)(?: {2}(\S.*))?$/
  // The live links the source makes: Bluesky's in internal/dest/social.go (blueskyURL),
  // Mastodon's is the status URL on the same https host as the account.
  const LINK = { masto: /^https:\/\/mastodon\.social\/@[^/\s]+\/\S+$/, bsky: /^https:\/\/bsky\.app\/profile\/[^/\s]+\/post\/\S+$/ }
  const lines = words(lang).filter((s) => / → (tg|masto|bsky|local) {2}/.test(s) && !/^sch_/.test(s))

  // The demo ends on the scheduled send: nothing is shown as sent before the scheduler has run.
  it("is shown for the dry run and for the scheduled publish", () => {
    expect(lines.some((l) => l.includes("would_publish"))).toBe(true)
    expect(lines.some((l) => /  scheduled  /.test(l))).toBe(true)
  })

  it.each(lines)("%s follows the release's format", (line) => {
    const m = LINE.exec(line)
    expect(m, line).not.toBeNull()
    const [, , channel, status, proof] = m as RegExpExecArray
    if (status === "would_publish") expect(proof).toBeUndefined()
    if (status === "done" && (channel === "masto" || channel === "bsky")) expect(proof, line).toMatch(LINK[channel])
  })
})

describe("the home folder", () => {
  it.each(LANGS)("is the release's default, ~/.kongkow, wherever the site names it (%s)", (lang) => {
    // internal/store/store.go at v1.0.0: the home is ~/.kongkow unless KONGKOW_HOME is set.
    expect(HOME_PATH).toBe("~/.kongkow")
    // the store's folder, as opposed to ~/.local/bin where the install script may put the binary
    const named = words(lang).flatMap((s) => [...s.matchAll(/~\/\.k[a-z]+/g)].map((m) => m[0]))
    expect(named.length).toBeGreaterThan(0)
    expect(new Set(named)).toEqual(new Set([HOME_PATH]))
  })
})
