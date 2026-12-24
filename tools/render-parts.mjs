#!/usr/bin/env node
// Renders the two Meridian parts of the home page to static markup, once per language, and writes
// lib/site/design/parts.generated.js. The pages are one string of HTML (lib/site/render.js), and a server component
// may not run react-dom/server, so the markup is made here, at build time (`pnpm build` runs this first).
// test/meridian-parts.test.ts fails when the written file differs from what this renders.
//
//   node tools/render-parts.mjs          writes the file
//   node tools/render-parts.mjs --print  prints it instead
import { writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { FeatureMatrix } from "@efolusi/meridian/marketing/FeatureMatrix.js"
import { IntegrationGrid } from "@efolusi/meridian/marketing/IntegrationGrid.js"
import { GRID_ID, MATRIX_ID, capabilityMatrixProps, providerGridProps } from "../lib/site/parts.js"

// Each part gets its own prefix for the ids React makes, so the two parts on one page never share an id.
export function renderParts() {
  const out = {}
  for (const lang of ["en", "id"]) {
    out[lang] = {
      grid: renderToStaticMarkup(createElement(IntegrationGrid, providerGridProps(lang)), { identifierPrefix: GRID_ID }),
      matrix: renderToStaticMarkup(createElement(FeatureMatrix, capabilityMatrixProps(lang)), { identifierPrefix: MATRIX_ID }),
    }
  }
  return (
    "// Written by tools/render-parts.mjs from lib/site/parts.js. Do not edit.\n" +
    `export const PARTS = ${JSON.stringify(out, null, 1)};\n`
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = renderParts()
  if (process.argv.includes("--print")) process.stdout.write(text)
  else writeFileSync(new URL("../lib/site/design/parts.generated.js", import.meta.url), text)
}
