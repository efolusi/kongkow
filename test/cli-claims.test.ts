import { execFileSync } from "node:child_process"
import { describe, expect, it } from "vitest"
import { CLI_COMMIT, CLI_RELEASE, PROOFS, type ProofId } from "../lib/landing/cli"
import { COPY, LANGS } from "../lib/landing/copy"
import { OUTPUT_SOURCES, RUNS } from "../lib/landing/output"

/**
 * What the page says works today is tied to the command line's own source at
 * the commit of the release it describes, not to the page's own text.
 *
 * The checks that read that source need a checkout of
 * https://github.com/sgnd/kongkow: set KONGKOW_CLI_DIR to it (the commit is read
 * with `git show`, so the checkout may be on any branch). Without it those checks
 * are skipped and the rest still run.
 */
const CLI_DIR = process.env.KONGKOW_CLI_DIR

/** Every proof id the page uses for something that works today, per language. */
function todayProofs(lang: (typeof LANGS)[number]): ProofId[] {
  const c = COPY[lang]
  return [
    ...c.plan.abilities.flatMap((a) => a.today.flatMap((item) => item.proofs)),
    ...c.faq.items.flatMap((item) => item.proofs),
  ]
}

describe("the sentences about today", () => {
  it.each(LANGS)("each name a proof in the command line's source (%s)", (lang) => {
    const ids = todayProofs(lang)
    expect(ids.length).toBeGreaterThan(10)
    for (const id of ids) expect(Object.keys(PROOFS), `${lang}: ${id}`).toContain(id)
  })

  it("rest on the same proofs in both languages", () => {
    expect(todayProofs("id")).toEqual(todayProofs("en"))
  })

  it("leave no proof unused", () => {
    const used = new Set(todayProofs("en"))
    expect(Object.keys(PROOFS).filter((id) => !used.has(id as ProofId))).toEqual([])
  })

  it("are kept apart from the goals, which carry no proof", () => {
    for (const lang of LANGS) {
      for (const ability of COPY[lang].plan.abilities) {
        for (const goal of ability.next) expect(typeof goal, `${lang}: ${ability.title}`).toBe("string")
      }
      // The product is more than what runs today: some of it is only a goal.
      expect(COPY[lang].plan.abilities.some((a) => a.today.length === 0), lang).toBe(true)
      expect(COPY[lang].plan.abilities.flatMap((a) => a.next).length, lang).toBeGreaterThan(4)
    }
  })
})

describe("the release the page describes", () => {
  it("is the version every captured output came from", () => {
    expect(RUNS.version.output).toContain(`kongkow ${CLI_RELEASE} `)
    expect(CLI_COMMIT).toMatch(/^[0-9a-f]{40}$/)
  })
})

describe.skipIf(!CLI_DIR)("against the command line's source at the release commit", () => {
  const dir = CLI_DIR ?? ""
  const show = (file: string) =>
    execFileSync("git", ["-C", dir, "show", `${CLI_COMMIT}:${file}`], { encoding: "utf8", maxBuffer: 16 << 20 })
  const cliSource = () =>
    execFileSync("git", ["-C", dir, "grep", "-h", "-F", "-e", "", CLI_COMMIT, "--", "internal/cli/*.go"], {
      encoding: "utf8",
      maxBuffer: 64 << 20,
    })

  it("is the commit the release tag points at", () => {
    const tag = execFileSync("git", ["-C", dir, "rev-parse", `${CLI_RELEASE}^{commit}`], { encoding: "utf8" }).trim()
    expect(tag).toBe(CLI_COMMIT)
  })

  it.each(Object.entries(PROOFS))("holds the proof %s", (_id, proof) => {
    expect(show(proof.file)).toContain(proof.text)
  })

  it.each(Object.entries(OUTPUT_SOURCES))("writes the fixed text of the %s output itself", (_id, sources) => {
    for (const source of sources) expect(show(source.file), source.file).toContain(source.text)
  })

  it("has every command and flag the page shows", () => {
    const source = cliSource()
    const commands = Object.values(RUNS).map((run) => run.command)
    for (const lang of LANGS) {
      const text = JSON.stringify(COPY[lang])
      commands.push(...[...text.matchAll(/`(kongkow [^`]+)`/g)].map((m) => m[1]))
    }
    expect(commands.length).toBeGreaterThan(Object.keys(RUNS).length)
    for (const command of commands) {
      const words = command.split(" ").slice(1)
      const verbs = words.filter((w, i) => /^[a-z]+$/.test(w) && words.slice(0, i).every((p) => /^[a-z]+$/.test(p)))
      for (const verb of verbs.slice(0, 2)) expect(source, `${command}: ${verb}`).toMatch(new RegExp(`Use:\\s+"${verb}[ "]`))
      for (const flag of command.match(/(?<=\s)--[a-z][a-z-]*/g) ?? []) {
        expect(source, `${command}: ${flag}`).toContain(`"${flag.slice(2)}"`)
      }
    }
  })
})
