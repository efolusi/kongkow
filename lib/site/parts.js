// The props of the two Meridian parts on the home page: the providers (IntegrationGrid) and the capability matrix
// (FeatureMatrix). The words come from ./design/home2.js. tools/render-parts.mjs renders both to static markup at build
// time (lib/site/design/parts.generated.js); the site's script mounts the live IntegrationGrid on that markup, so its
// filter works with JavaScript and the full list shows without it.
import { folderGlyph } from '@efolusi/meridian/icons/folder.js';
import { plusGlyph } from '@efolusi/meridian/icons/plus.js';
import { R2, cell } from './design/home2.js';
import { MARKS_SVG } from './design/marks.js';

// IntegrationGrid takes an item's `mark` as a Meridian glyph (drawn in the tile's ink) or as an image `{ src, alt }`.
// The marks of lib/site/design/marks.js go in as images; their name sits beside them, so the alt text is empty. A
// one-ink mark (X, Threads) and the briefcase are drawn black, and white where the page is dark: an image follows the
// colour scheme of the element it sits in.
const INK = '<style>path,rect{fill:#000}@media (prefers-color-scheme:dark){path,rect{fill:#fff}}</style>';
const LINE = '<style>svg{stroke:#000}@media (prefers-color-scheme:dark){svg{stroke:#fff}}</style>';
const asImage = (svg) => ({ src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: '' });
const image = (file) => {
  const svg = MARKS_SVG[file];
  return asImage(svg.includes('data-ic="ink"') ? svg.replace(/(<svg[^>]*>)/, `$1${INK}`) : svg);
};
// A neutral briefcase (Lucide, ISC, as the site's other icons) where no brand mark may be used: LinkedIn (its brand
// terms), Glints and Jobseeker.
const BRIEFCASE = asImage(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LINE}<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>`);
const MARK = {
  Telegram: image('telegram'), Mastodon: image('mastodon'), Bluesky: image('bluesky'),
  Facebook: image('facebook'), Instagram: image('instagram'), X: image('x'), Threads: image('threads'),
  LinkedIn: BRIEFCASE, Glints: BRIEFCASE, Jobseeker: BRIEFCASE,
};
const GROUP_IDS = ['social', 'jobs', 'files'];
/** The prefix of the ids in the grid, the same in the build-time markup and in the live part that replaces it. */
export const GRID_ID = 'pg-';
/** The same for the matrix. */
export const MATRIX_ID = 'mx-';

/**
 * @param {'en'|'id'} lang
 * @returns {import('@efolusi/meridian/marketing/IntegrationGrid.js').IntegrationGridProps}
 */
export function providerGridProps(lang) {
  const g = R2[lang].grid;
  const items = g.groups.flatMap((gr, gi) =>
    gr.items.map(([name, on, note, more, ic]) => ({
      id: `${GROUP_IDS[gi]}-${name}`,
      name,
      ...(note ? { note } : {}),
      group: GROUP_IDS[gi],
      mark: MARK[name] ?? (ic === 'folder' ? folderGlyph : more ? plusGlyph : BRIEFCASE),
      state: /** @type {'available'|'soon'} */ (on ? 'available' : 'soon'),
    })),
  );
  return {
    items,
    groups: g.groups.map((gr, gi) => ({ id: GROUP_IDS[gi], label: gr.name })),
    label: g.title,
    lang,
  };
}

/**
 * @param {'en'|'id'} lang
 * @returns {import('@efolusi/meridian/marketing/FeatureMatrix.js').FeatureMatrixProps}
 */
export function capabilityMatrixProps(lang) {
  const mx = R2[lang].matrix;
  // the column group of each channel, as its note: the matrix has groups of rows only
  const groupOf = mx.groups.flatMap(([name, span]) => Array(span).fill(name));
  const VALUE = { yes: true, soon: 'soon', na: false };
  return {
    plans: mx.cols.map((name, ci) => ({ id: `c${ci}`, name, note: groupOf[ci] })),
    features: mx.rows.map((name, ri) => ({
      id: `r${ri}`,
      name,
      values: Object.fromEntries(mx.cols.map((_, ci) => [`c${ci}`, VALUE[cell(ri, ci)]])),
    })),
    label: mx.caption,
    lang,
    labels: { yes: mx.yes, no: mx.na },
  };
}
