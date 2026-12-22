/**
 * The font files the first screen needs, preloaded by the root document.
 *
 * The files are Meridian's own (its tokens/fonts.css declares them). `new URL`
 * with `import.meta.url` makes the bundler emit the file once and hand back the
 * same hashed address that the stylesheet's @font-face uses, so the preload and
 * the stylesheet fetch one file, not two.
 *
 * - Figtree (27 KB): the body text under the heading. Preloaded, it is there
 *   before the first paint and nothing reflows.
 * - Bricolage Grotesque (200 KB), the heading, is not preloaded. Its size-matched
 *   stand-in (app/globals.css) keeps the heading on the same lines, so its swap
 *   moves nothing, and a preload of 200 KB only competes with the stylesheet.
 *   Measured in Chrome at 390 px, slow 4G and CPU x4, 5 runs each: preloading
 *   both files put the largest paint at 1.58 s, Figtree alone at 1.41 s, with a
 *   layout shift of 0 either way (main: 1.45 s, shift 0.188).
 */
export const PRELOAD_FONTS: readonly string[] = [
  new URL("../node_modules/@efolusi/meridian/assets/fonts/Figtree-Variable.woff2", import.meta.url).pathname,
]
