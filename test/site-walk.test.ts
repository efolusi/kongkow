import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { COMPANY, HOLDER, T, VERSION } from "../lib/site/design/copy.js"
import { R2 } from "../lib/site/design/home2.js"
import { LANGS } from "../lib/site/words"
import { llmsTxt } from "../lib/site/llms"
import { renderPage } from "../lib/site/render"
import { WORDS } from "../lib/site/design/scenes.js"
import { html, mainText, strings } from "./site-helpers"

/**
 * What a newcomer's walk of the site found (2026-12-29), held so it does not come back.
 */

describe.each(LANGS)("the home page headline (%s)", (lang) => {
  it("says what Kongkow does today and promises no job feature", () => {
    const h1 = /<h1>([^<]*)<\/h1>/.exec(html("index", lang))?.[1] ?? ""
    expect(h1).toBe(R2[lang].hero.h1)
    expect(h1).not.toMatch(/jobs|lowongan/i)
    expect(T[lang].meta.index[0]).not.toMatch(/jobs|lowongan/i)
  })

  it("keeps Coming soon at the heading of the job boards section", () => {
    const jobs = /<section class="r2-jobs[\s\S]*?<\/section>/.exec(html("index", lang))?.[0] ?? ""
    expect(jobs.indexOf(T[lang].soon)).toBeGreaterThan(-1)
    expect(jobs.indexOf(T[lang].soon)).toBeLessThan(jobs.indexOf('<h2 id="jobs-h">'))
    // mainText reads only inside <main>, so the section is wrapped in one
    expect(mainText(`<main>${jobs}</main>`)).toContain(T[lang].soon)
  })
})

describe("the home page demo", () => {
  const msgs = R2.en.thread.msgs as string[][]
  const commands = msgs.filter(([k]) => k === "c").flatMap(([, ...lines]) => lines)
  const output = msgs.filter(([k]) => k !== "c").flatMap(([, ...lines]) => lines)

  it("adds every channel it publishes to before it publishes", () => {
    const firstPublish = commands.findIndex((c) => c.startsWith("kongkow post publish"))
    const to = /--to (\S+)/.exec(commands[firstPublish])?.[1].split(",") ?? []
    expect(to).toHaveLength(4)
    for (const name of to) {
      const add = commands.findIndex((c) => new RegExp(`^kongkow channel \\w+ add ${name} `).test(c))
      expect(add, name).toBeGreaterThan(-1)
      expect(add, name).toBeLessThan(firstPublish)
    }
  })

  it("shows a post sent with --at as scheduled, never done, since no scheduler round runs in it", () => {
    expect(commands.some((c) => c.startsWith("kongkow schedule start"))).toBe(false)
    expect(output.some((l) => /\sdone\s/.test(l))).toBe(false)
    expect(output.filter((l) => /\sscheduled\s/.test(l))).toHaveLength(4)
  })

  it("shows every command line of a message, in both languages", () => {
    for (const lang of LANGS) for (const c of commands) expect(html("index", lang)).toContain(`<code>${c.replace(/'/g, "'")}</code>`)
  })
})

describe.each(LANGS)("Bluesky where the site offers it (%s)", (lang) => {
  it("says Kongkow posts only to accounts on bsky.social", () => {
    const tile = R2[lang].grid.groups[0].items.find((item) => item[0] === "Bluesky")
    expect(tile, "the Bluesky tile").toBeDefined()
    const note = String(tile?.[2])
    expect(note).toContain("bsky.social")
    expect(mainText(html("index", lang))).toContain(note)
  })
})

describe.each(LANGS)("prices, plans and platforms (%s)", (lang) => {
  const text = (page: "index" | "pricing" | "download") => mainText(html(page, lang))

  it("never speaks of paid apps: the apps will be free, Kongkow Cloud is the paid plan, as the roadmap says", () => {
    for (const page of ["index", "pricing", "download"] as const) expect(text(page)).not.toMatch(/paid apps|aplikasi berbayar/i)
    const soon = R2[lang].pricing.soon as string[][]
    expect(soon.map(([, name]) => name)).toEqual(lang === "en" ? ["Web app", "iPhone and iPad app", "Kongkow Cloud"] : ["Aplikasi web", "Aplikasi iPhone dan iPad", "Kongkow Cloud"])
    expect(soon[0][2]).toMatch(lang === "en" ? /for free/ : /gratis/)
    expect(soon[1][2]).toMatch(lang === "en" ? /for free/ : /gratis/)
    expect(soon[2][2]).toMatch(lang === "en" ? /paid plan/i : /paket berbayar/i)
  })

  it("names the iPhone and iPad app the same way wherever the site names it", () => {
    for (const page of ["index", "pricing", "compare", "docs", "download"] as const) expect(mainText(html(page, lang))).not.toMatch(/phone app|aplikasi ponsel/i)
    expect(T[lang].meta.pricing[1]).toMatch(lang === "en" ? /iPhone and iPad app/ : /aplikasi iPhone dan iPad/)
  })
})

describe.each(LANGS)("the docs page questions (%s)", (lang) => {
  const page = html("docs", lang)
  const answers = (T[lang].docs.faq as string[][]).map(([, a]) => a)

  it("says which time zone --at reads, the forms it takes, and what the Z means", () => {
    expect(answers[0]).toContain("`--at`")
    expect(answers[0]).toMatch(/RFC 3339/)
    expect(answers[0]).toMatch(/UTC\+7/)
    expect(answers[0]).toMatch(/`Z`/)
  })

  it("says how a channel gets its slots and how --next-slot uses them", () => {
    expect(answers[1]).toMatch(/--slots 09:00,18:00/)
    expect(answers[1]).toMatch(/--next-slot/)
  })

  it("says what a protected channel is and how to make one", () => {
    expect(answers[2]).toMatch(/`--protected`/)
    expect(answers[2]).toMatch(/NEEDS_PERSON/)
    expect(answers[2]).toMatch(/--protected --yes/)
  })

  it("shows the three questions on the page under their own heading", () => {
    expect(page).toContain(`<h2 id="dfaq-h">${T[lang].docs.faqTitle}</h2>`)
    for (const [q] of T[lang].docs.faq as string[][]) expect(page).toContain(`<summary>${q}`)
  })
})

describe.each(LANGS)("the way to report a security problem (%s)", (lang) => {
  it("is in the footer the same as in SECURITY.md: the repository's Security tab", () => {
    const foot = /<footer[\s\S]*<\/footer>/.exec(html("index", lang))?.[0] ?? ""
    expect(foot).toContain(`<a href="https://github.com/sgnd/kongkow/security" rel="noopener">${T[lang].footSecurity}</a>`)
    expect(foot).not.toContain("mailto:security@")
  })
})

describe.each(LANGS)("the download check by hand (%s)", (lang) => {
  const lines = (T[lang].download.verify as string[][]).map(([l]) => l)

  it("is the check SECURITY.md gives: the signature first, then the archive's own line", () => {
    expect(lines).toHaveLength(4)
    expect(lines[2]).toMatch(/^openssl pkeyutl -verify -pubin -inkey kongkow.pub -rawin -in checksums.txt -sigfile checksums.txt.bin &&$/)
    expect(lines[3]).toBe("grep ' kongkow_linux_amd64.tar.gz$' checksums.txt | shasum -a 256 -c")
    // shasum -c on the whole file warns about its first line, which names the version
    expect(lines.join("\n")).not.toContain("--ignore-missing")
  })

  it("says what the lines need and links the guide that explains them", () => {
    const page = html("download", lang)
    expect(page).toContain('<p class="verify-note">')
    expect(page).toContain("SECURITY.md#check-a-download-by-hand")
    expect(T[lang].download.verifyNote).toMatch(/OpenSSL 3/)
  })
})

describe.each(LANGS)("the compare table (%s)", (lang) => {
  it("says under the table that it scrolls, in the page's language", () => {
    expect(html("compare", lang)).toContain(`<p class="matrix-hint cmp-hint">`)
    expect(html("compare", lang)).toContain(T[lang].compare.hint)
  })
})

describe("the counted number in the green band", () => {
  it("is served as its true value, and no script rewrites it", () => {
    for (const lang of LANGS) expect(html("index", lang)).toContain(`<span class="mr-counter">${R2[lang].number.n}</span>`)
    const script = readFileSync("components/features/site/site-behaviour.tsx", "utf8")
    expect(script).not.toContain("dataset.count")
    expect(script).not.toMatch(/textContent = (String\(|"0")/)
  })
})

describe("the not-found page", () => {
  it("speaks Indonesian under /id and its button goes to the Indonesian home page", () => {
    const page = renderPage("not-found", "id")
    expect(page).toContain(`<h1>${T.id.notFound.h1}</h1>`)
    expect(page).toMatch(new RegExp(`<a class="btn btn-primary" href="/id">.*${T.id.notFound.cta}</a>`))
    expect(renderPage("not-found", "en")).toMatch(/<a class="btn btn-primary" href="\/en">/)
  })

  it("is what any address under /id that names no page renders", () => {
    expect(readFileSync("app/(id)/id/[...missing]/page.tsx", "utf8")).toMatch(/notFound\(\)/)
    expect(readFileSync("app/(id)/id/not-found.tsx", "utf8")).toContain('<SitePageView page="not-found" lang="id" />')
  })
})

describe.each(LANGS)("the download page (%s)", (lang) => {
  const page = html("download", lang)
  const main = /<main[\s\S]*<\/main>/.exec(page)?.[0] ?? ""

  it("lists the ways to install once: the cards, and no tabs below them", () => {
    expect(main.match(/<article class="route( first)?">/g)?.length).toBe(T[lang].download.routes.length + T[lang].download.after.length)
    expect(main).not.toContain('class="install-tabs"')
  })

  it("has no button to the page it is on", () => {
    expect(main).not.toMatch(/<a class="btn[^"]*" href="\/(en|id)\/download"/)
  })

  it("says where Homebrew works, with the marks of its systems", () => {
    const brew = (T[lang].download.routes as { title: string; os?: string[]; body: string }[]).find((r) => r.title === "Homebrew")!
    expect(brew.os).toEqual(["apple", "linux-tux"])
    expect(brew.body).toMatch(/macOS .* Linux/)
  })
})

describe("no page links its own button to itself", () => {
  for (const lang of LANGS) for (const p of ["index", "pricing", "compare", "docs", "download"] as const) {
    it(`${p} (${lang})`, () => {
      const main = /<main[\s\S]*<\/main>/.exec(html(p, lang))?.[0] ?? ""
      const self = p === "index" ? `/${lang}` : `/${lang}/${p}`
      expect(main).not.toContain(`<a class="btn btn-primary" href="${self}"`)
      expect(main).not.toContain(`<a class="btn btn-secondary" href="${self}"`)
    })
  }
})

describe.each(LANGS)("the docs start for every system (%s)", (lang) => {
  it("says the first line is for macOS and Linux and sends Windows readers to the ways to install", () => {
    const page = html("docs", lang)
    expect(page).toContain(`<p class="qs-win">`)
    expect(page).toContain(`href="/${lang}/download#routes"`)
    expect(T[lang].docs.qs[0][0]).toMatch(/install\.sh \| sh$/)
  })

  it("names the Windows way in the closing box too", () => {
    expect(T[lang].close.body).toMatch(/Windows/)
  })
})

describe.each(LANGS)("the docs cards (%s)", (lang) => {
  const page = html("docs", lang)

  it("each say they open on GitHub", () => {
    const cards = page.match(/<a class="doc-card"[\s\S]*?<\/a>/g) ?? []
    expect(cards.length).toBe(T[lang].docs.cards.length)
    for (const c of cards) {
      expect(c).toMatch(/href="https:\/\/github\.com\//)
      expect(c).toContain(`<span class="doc-where">`)
      expect(c).toContain(T[lang].docs.guideWhere)
    }
  })

  it("say in plain words what the changelog holds", () => {
    expect(mainText(page)).not.toMatch(/with the way back|beserta cara kembali\./)
    expect(mainText(page)).toMatch(/release before|rilis sebelumnya/)
  })
})

describe("who makes the command line and who holds the site", () => {
  it("is said the same way in the footer, llms.txt and the README: the command line his in person, the site the company's", () => {
    for (const lang of LANGS) {
      const foot = /<footer[\s\S]*<\/footer>/.exec(html("index", lang))?.[0] ?? ""
      expect(foot).toContain(T[lang].footTag)
      expect(T[lang].footTag).toContain(HOLDER)
      // the README's own form: © <holder>, AGPL-3.0.
      expect(foot).toContain(`© ${HOLDER}, AGPL-3.0.`)
      expect(foot).toContain("© 2026 PT Efolusi Dunia Teknologi.")
      expect(foot).not.toMatch(/made by Efolusi|buatan Efolusi/)
    }
    expect(llmsTxt()).toContain(`- Made and published by ${HOLDER}\n- This site: © 2026 ${COMPANY}\n`)
  })
})

describe("the Indonesian words", () => {
  it("use one word for a dry run (uji coba) and one for sending (kirim), on every page but the legal text", () => {
    const words = [...strings(T.id), ...strings(R2.id), ...strings(WORDS.id)].join("\n")
    expect(words).not.toMatch(/simulasi|terbit|penerbitan/i)
    for (const p of ["index", "pricing", "compare", "docs", "download"] as const) expect(mainText(html(p, "id"))).not.toMatch(/simulasi|terbit/i)
    expect(words).toMatch(/uji coba/i)
  })
})

describe("a long command word", () => {
  it("breaks only after a slash, never inside a part such as install.sh or scoop-bucket", () => {
    const page = html("download", "en")
    expect(page).toContain('<span class="nb">kongkow/</span><wbr><span class="nb">main/</span><wbr><span class="nb">install.sh</span>')
    expect(page).toContain('<span class="nb">sgnd/</span><wbr><span class="nb">scoop-bucket</span>')
  })
})

describe("proof on the site", () => {
  it("shows no made-up post link or other invented proof on any listed page", () => {
    for (const lang of LANGS) for (const p of ["index", "pricing", "compare", "docs", "download"] as const) {
      const text = mainText(html(p, lang))
      expect(text, `${p} ${lang}`).not.toMatch(/mastodon\.social\/@you|bsky\.app\/profile\/you|sent message \d+/)
      expect(text, `${p} ${lang}`).not.toMatch(/testimonial|\d[\d,.]* (users|stars|downloads)|pengguna aktif/i)
    }
  })
})

describe.each(LANGS)("removing Kongkow (%s)", (lang) => {
  it("download and docs name KONGKOW_INSTALL_DIR and link the README's uninstall section", () => {
    for (const p of ["download", "docs"] as const) {
      const page = html(p, lang)
      expect(mainText(page), p).toContain("KONGKOW_INSTALL_DIR")
      expect(page, p).toContain(`href="https://github.com/sgnd/kongkow/blob/${VERSION}/README.md#uninstall"`)
    }
  })
})
