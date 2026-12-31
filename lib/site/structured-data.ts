import { siteOrigin } from "../seo/hosts"
import { COMPANY, HOLDER, REPO, TAG, VERSION } from "./design/copy.js"
import { pageMeta, pageName, pathOf, type SitePage } from "./render"
import { updatedOf } from "./updated"
import type { Lang } from "./words"

/**
 * Structured data of each page, in the one shape every Efolusi site uses
 * (work/business/efolusi/efolusi/tools/search-json-ld-note.md in the notes):
 * the home page carries the company, the website and the application; every
 * other page its breadcrumb; the docs page also a TechArticle. Built from the
 * same words the page shows, so it cannot say something the page does not.
 */

/** The company record's key, shared by every Efolusi site. It is never changed. */
export const ORGANIZATION_ID = "https://efolusi.com/#organization"

const ORGANIZATION = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "Efolusi",
  legalName: COMPANY,
  url: "https://efolusi.com",
}

/** The JSON-LD of a page, serialised safely (`<` escaped, so no text can close the script tag). */
/** The holder of the open-source command line, spelt as its LICENSE and README name him. */
export const CLI_HOLDER = HOLDER
/** The shared key of the holder across the Efolusi sites, as the shared JSON-LD shape sets it. */
export const HOLDER_ID = "https://efolusi.com/#holder"
const HOLDER_PERSON = { "@type": "Person", "@id": HOLDER_ID, name: CLI_HOLDER } as const

/** Who makes and publishes the command line, the one line both llms files carry. */
export const MADE_BY = `Made and published by ${CLI_HOLDER}`

export function jsonLd(page: SitePage, lang: Lang): string {
  const origin = siteOrigin()
  const site = `${origin}/#website`
  const software = `${origin}/#software`
  const url = (p: SitePage) => `${origin}${pathOf(p, lang) === "/" ? "" : pathOf(p, lang)}`
  const { title, description } = pageMeta(page, lang)
  const graph: object[] = []
  if (page === "index") {
    graph.push(
      ORGANIZATION,
      { "@type": "WebSite", "@id": site, url: origin, name: "Kongkow", inLanguage: ["en", "id"], publisher: { "@id": ORGANIZATION_ID } },
      {
        "@type": "SoftwareApplication",
        "@id": software,
        name: "Kongkow",
        description,
        url: origin,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "macOS, Linux, Windows",
        softwareVersion: VERSION.replace(/^v/, ""),
        license: `${REPO}/blob/${TAG}/LICENSE`,
        codeRepository: REPO,
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
        // The open-source command line is made and published in person; only the website is the company's.
        author: { "@id": HOLDER_ID },
        copyrightHolder: { "@id": HOLDER_ID },
        publisher: { "@id": HOLDER_ID },
      },
      HOLDER_PERSON,
    )
  } else {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Kongkow", item: url("index") },
        { "@type": "ListItem", position: 2, name: pageName(page, lang), item: url(page) },
      ],
    })
  }
  if (page === "docs") {
    graph.push({
      "@type": "TechArticle",
      // the title without the site's name, which every page title ends with
      headline: title.replace(/ · Kongkow$/, ""),
      description,
      url: url(page),
      inLanguage: lang,
      dateModified: updatedOf(page),
      about: { "@id": software },
      isPartOf: { "@id": site },
      publisher: { "@id": ORGANIZATION_ID },
    })
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")
}
