import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { CHECKED_RELEASE, COPY, HOME_PATH, LANGS, type Lang } from "../lib/landing/copy"

/**
 * Every command the page shows, held to the released command line.
 *
 * test/fixtures/kongkow-schema.json is `kongkow schema --pretty` of the release
 * the page names (CHECKED_RELEASE), built from the sgnd/kongkow tag with the
 * version stamped as the Makefile does (`-X .../internal/cli.Version=<tag>`).
 * To move the page to a new release: build that tag, run `kongkow schema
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

/** Every string leaf of a value. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === "object") return Object.values(value).flatMap(strings)
  return []
}

/** Words of a shell line; a quoted part is one word. */
function words(line: string): string[] {
  return [...line.matchAll(/'[^']*'|"[^"]*"|\S+/g)].map((m) => m[0])
}

/** Every `kongkow ...` line on the page: the rows' commands and inline code in any text. */
function commandLines(lang: Lang): string[] {
  const rows = COPY[lang].what.rows.flatMap((row) => row.runs.map((run) => run.command))
  const inline = strings(COPY[lang]).flatMap((text) => [...text.matchAll(/`(kongkow [^`]+)`/g)].map((m) => m[1] as string))
  return [...rows, ...inline]
}

/** Inline code that is a flag alone, such as `-o json` or `--yes`. */
function inlineFlags(lang: Lang): string[] {
  return strings(COPY[lang]).flatMap((text) => [...text.matchAll(/`(--?[a-z][^`]*)`/g)].map((m) => m[1] as string))
}

/** The command a line runs (the longest path the schema has) and the flags it passes. */
function parse(line: string): { command?: Command; flags: string[] } {
  const w = words(line)
  expect(w[0], line).toBe("kongkow")
  let command: Command | undefined
  let used = 1
  for (let n = 3; n >= 1 && !command; n--) {
    command = commands.get(w.slice(1, 1 + n).join(" "))
    if (command) used = 1 + n
  }
  const flags = w.slice(used).filter((word) => word.startsWith("-")).map((word) => word.split("=")[0] as string)
  return { command, flags }
}

function knows(command: Command, flag: string): boolean {
  const all = [...command.flags, ...globalFlags]
  return all.some((f) => flag === `--${f.name}` || (f.short !== undefined && flag === `-${f.short}`))
}

describe("the command line fixture", () => {
  it("is the release the page names", () => {
    expect(schema.meta.version).toBe(CHECKED_RELEASE)
    expect(schema.data.contract).toBe(2)
  })

  it("is read as a whole: the commands the page relies on are in it", () => {
    // A guard against a truncated or wrong fixture, which would make every check below pass on nothing.
    expect(commands.size).toBeGreaterThan(60)
    for (const path of ["post create", "post publish", "schedule start", "status", "agent skill install"]) {
      expect(commands.has(path), path).toBe(true)
    }
  })
})

describe.each(LANGS)("the commands on the page (%s)", (lang) => {
  const lines = commandLines(lang)

  it("are found at all", () => {
    expect(lines.length).toBeGreaterThan(10)
  })

  it.each(lines)("%s is a command of the release, with flags it has", (line) => {
    const { command, flags } = parse(line)
    expect(command, `no such command in ${CHECKED_RELEASE}: ${line}`).toBeDefined()
    for (const flag of flags) expect(knows(command as Command, flag), `${line}: ${flag}`).toBe(true)
  })

  it("name only flags the release has, also in running text", () => {
    for (const text of inlineFlags(lang)) {
      const flag = text.split(" ")[0] as string
      const known = [...globalFlags, ...schema.data.commands.flatMap((c) => c.flags)]
      expect(known.some((f) => flag === `--${f.name}` || (f.short !== undefined && flag === `-${f.short}`)), text).toBe(true)
    }
  })
})

describe.each(LANGS)("the output the page shows (%s)", (lang) => {
  // The text form of `post publish` (internal/cli/post.go, publishResult.Text):
  // `POST → CHANNEL  STATUS` and, after two spaces, the URL, the path or the error.
  const LINE = /^(\S+) → (\S+) {2}(would_publish|done|failed|scheduled|would_schedule)(?: {2}(\S.*))?$/
  // The live links the source makes: Bluesky's in internal/dest/social.go (blueskyURL),
  // Mastodon's is the status URL on the same https host as the account.
  const LINK = { masto: /^https:\/\/mastodon\.social\/@[^/\s]+\/\S+$/, bsky: /^https:\/\/bsky\.app\/profile\/[^/\s]+\/post\/\S+$/ }

  const runs = COPY[lang].what.rows.flatMap((row) => row.runs).filter((run) => run.output !== undefined)

  it("is shown for the dry run and for the publish", () => {
    expect(runs.some((run) => run.command.includes("--dry-run"))).toBe(true)
    expect(runs.some((run) => !run.command.includes("--dry-run") && run.command.includes("post publish"))).toBe(true)
  })

  it.each(runs)("$command prints one line per channel, in its order and format", (run) => {
    const w = words(run.command)
    const post = w[3]
    const to = (w[w.indexOf("--to") + 1] as string).split(",")
    const dry = run.command.includes("--dry-run")
    expect(run.output?.length).toBe(to.length)
    run.output?.forEach((line, index) => {
      const m = LINE.exec(line)
      expect(m, line).not.toBeNull()
      const [, shownPost, channel, status, proof] = m as RegExpExecArray
      expect(shownPost).toBe(post)
      expect(channel).toBe(to[index])
      expect(status).toBe(dry ? "would_publish" : "done")
      if (dry) expect(proof).toBeUndefined()
      else expect(proof, line).toMatch(LINK[channel as keyof typeof LINK])
    })
  })

  it("is the same in both languages", () => {
    expect(COPY[lang].what.rows.map((row) => row.runs)).toEqual(COPY.en.what.rows.map((row) => row.runs))
  })
})

describe.each(LANGS)("the flow figure (%s)", (lang) => {
  const flow = COPY[lang].flow

  it("draws a flag of `post publish` in the release", () => {
    const publish = commands.get("post publish") as Command
    expect(knows(publish, flow.checkFlag), flow.checkFlag).toBe(true)
  })

  it("draws the vault folder the page names elsewhere, the release's default home", () => {
    // internal/store/store.go at v1.0.0: the home is ~/.kongkow unless KONGKOW_HOME is set.
    expect(flow.vaultPath).toBe(HOME_PATH)
    expect(HOME_PATH).toBe("~/.kongkow")
    expect(COPY[lang].destinations.note).toContain(`\`${HOME_PATH}\``)
    expect(flow.label).toContain(HOME_PATH)
  })

  it("takes every flag and path from the copy, so none is drawn unchecked", () => {
    const source = readFileSync("components/features/landing/publish-flow.tsx", "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")
    expect(source).not.toMatch(/>\s*--[a-z]|>\s*~\//)
  })
})
