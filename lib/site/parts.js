// The props of the two Meridian parts on the home page: the providers (IntegrationGrid) and the capability matrix
// (FeatureMatrix). The words come from ./design/home2.js. tools/render-parts.mjs renders both to static markup at build
// time (lib/site/design/parts.generated.js); the site's script mounts the live IntegrationGrid on that markup, so its
// filter works with JavaScript and the full list shows without it.
import { folderGlyph } from '@efolusi/meridian/icons/folder.js';
import { linkedinGlyph } from '@efolusi/meridian/icons/linkedin.js';
import { plusGlyph } from '@efolusi/meridian/icons/plus.js';
import { usersGlyph } from '@efolusi/meridian/icons/users.js';
import { xBrandGlyph } from '@efolusi/meridian/icons/x-brand.js';
import { R2, cell } from './design/home2.js';
import { MARKS_SVG } from './design/marks.js';

// A brand of Simple Icons as an image; its name sits beside it, so the alt text is empty. A one-ink mark (Threads)
// is drawn black, and white where the page is dark: an image follows the colour scheme of the element it sits in.
const INK = '<style>path{fill:#000}@media (prefers-color-scheme:dark){path{fill:#fff}}</style>';
const image = (file) => {
  const svg = MARKS_SVG[file].includes('data-ic="ink"') ? MARKS_SVG[file].replace(/(<svg[^>]*>)/, `$1${INK}`) : MARKS_SVG[file];
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: '' };
};
// Where Meridian has the brand as a glyph, the glyph: it takes the text colour, so it reads in both themes.
// Glints and Jobseeker have no mark that may be used: a neutral glyph stands in.
const MARK = {
  Telegram: image('telegram'), Mastodon: image('mastodon'), Bluesky: image('bluesky'),
  Facebook: image('facebook'), Instagram: image('instagram'), Threads: image('threads'),
  X: xBrandGlyph, LinkedIn: linkedinGlyph, Glints: usersGlyph, Jobseeker: usersGlyph,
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
      mark: MARK[name] ?? (ic === 'folder' ? folderGlyph : more ? plusGlyph : usersGlyph),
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
