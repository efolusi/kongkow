import { BrandMark } from "@/components/shared/brand-mark"
import { COPY, PATHS, type Lang } from "@/lib/landing/copy"
import { ENTITY } from "@/lib/legal/base/legal-base-en.js"
import { parseInline } from "@/lib/legal/base/legal-inline.js"
import { LEGAL_PATHS, type LegalBlock, type LegalPage } from "@/lib/legal/part"
import { LEGAL_DOCS } from "@/lib/legal/pages"

// Colour comes from Meridian's link token; the underline of a link inside a sentence from .kl-inline-link (globals.css).
const link = "font-medium rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"

/** Text with `code` spans: the Kongkow part names folders and settings that way. */
function Text({ text }: { text: string }) {
  return text.split(/`([^`]+)`/).map((piece, i) =>
    i % 2 === 1 ? (
      <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground">
        {piece}
      </code>
    ) : (
      piece
    ),
  )
}

function Inline({ text, lang }: { text: string; lang: Lang }) {
  return parseInline(text, lang).map((part, i) => {
    if (part.type === "strong") return <strong key={i} className="font-semibold text-foreground">{part.text}</strong>
    if (part.type === "link") {
      return (
        <a key={i} href={part.href} className={`${link} kl-inline-link`}>
          {part.text}
        </a>
      )
    }
    return <Text key={i} text={part.text} />
  })
}

function Block({ block, lang }: { block: LegalBlock; lang: Lang }) {
  if (typeof block === "string") {
    return (
      <p>
        <Inline text={block} lang={lang} />
      </p>
    )
  }
  if ("h3" in block) {
    return (
      <h3 id={block.id} className="scroll-mt-6 pt-2 text-base font-semibold text-foreground">
        <Inline text={block.h3} lang={lang} />
      </h3>
    )
  }
  if ("table" in block) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              {block.table.head.map((cell) => (
                <th key={cell} scope="col" className="border-b border-border py-2 pr-4 font-semibold text-foreground">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.table.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i} className="border-b border-border py-2 pr-4 align-top">
                    <Inline text={cell} lang={lang} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  return (
    <ul className="list-disc space-y-2 pl-5">
      {block.ul.map((item) => (
        <li key={item}>
          <Inline text={item} lang={lang} />
        </li>
      ))}
    </ul>
  )
}

/**
 * Spacing is gap on flex columns, not space-y: Meridian's base.css sets an
 * unlayered p{margin:0}, which beats the layered margin of a space-y utility.
 *
 * One legal page: the base text of every Efolusi product and the Kongkow part,
 * joined in lib/legal/pages.ts. Server component; the page has no state.
 */
export function LegalDocument({ page, lang }: { page: LegalPage; lang: Lang }) {
  const doc = LEGAL_DOCS[page][lang]
  const c = COPY[lang]
  const other = c.header.otherLanguage
  return (
    <div className="min-h-screen min-w-0 bg-background">
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <a href={PATHS[lang]} className="inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={c.header.homeLabel}>
              <BrandMark size={36} />
            </a>
            <a href={LEGAL_PATHS[page][other.lang]} hrefLang={other.lang} lang={other.lang} className={`${link} inline-flex min-h-11 items-center px-1 text-sm`}>
              {other.label}
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">{doc.title}</h1>
            <p className="text-sm text-muted-foreground">{doc.metaLine}</p>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="mt-8 flex flex-col gap-8 text-[0.95rem] leading-relaxed text-foreground/90 outline-none">
          <div className="flex flex-col gap-3">
            {doc.intro.map((block, i) => (
              <Block key={i} block={block} lang={lang} />
            ))}
          </div>

          <nav aria-label={doc.contentsHead} className="rounded-xl border border-border p-4">
            <p className="text-sm font-semibold text-foreground">{doc.contentsHead}</p>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className={`${link} inline-block py-1`}>
                    {section.head}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {doc.sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id} className="flex flex-col gap-3">
              <h2 id={section.id} className="scroll-mt-6 text-lg font-semibold text-foreground">
                {section.head}
              </h2>
              {section.blocks.map((block, i) => (
                <Block key={i} block={block} lang={lang} />
              ))}
            </section>
          ))}
        </main>

        <footer className="mt-12 border-t border-border pt-6">
          <nav aria-label={c.footer.legal.title}>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {c.footer.legal.links.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={`${link} inline-flex min-h-11 items-center`} aria-current={item.href === LEGAL_PATHS[page][lang] ? "page" : undefined}>
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={PATHS[lang]} className={`${link} inline-flex min-h-11 items-center`}>
                  {c.header.homeLabel}
                </a>
              </li>
            </ul>
          </nav>
          <p className="mt-4 text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} {ENTITY}
          </p>
        </footer>
      </div>
    </div>
  )
}
