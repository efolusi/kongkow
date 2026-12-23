import { execFileSync } from "node:child_process"
import { describe, expect, it } from "vitest"
import { CONTENT_UPDATED } from "../lib/site/updated"

/**
 * The sitemap's lastmod and the docs page's dateModified say when the content of a page last changed. Each date
 * must not be older than the last commit to the files the page is made from, so a change to the words without a
 * new date fails here. (A change not committed yet is dated today at the earliest.)
 */
const SOURCES = ["lib/site/design/copy.js", "lib/site/design/home2.js", "lib/site/design/scenes.js", "lib/site/render.js"]

function lastChange(files: string[]): string {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...files], { encoding: "utf8" }).trim()
    return out || "0000-00-00"
  } catch {
    return "0000-00-00"
  }
}

describe("the content dates", () => {
  it.each(Object.entries(CONTENT_UPDATED))("%s is dated on or after the last change to its words (%s)", (_page, date) => {
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(date >= lastChange(SOURCES), `${date} < ${lastChange(SOURCES)}`).toBe(true)
  })
})
