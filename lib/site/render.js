// The markup of every site page, from the approved design. The design was one HTML file per page, language
// and theme; here each page is rendered
// once per language and the theme is set on <html> at run time. The words are in ./design (copy.js, home2.js),
// the pictures in ./design/scenes.js and ./design/art.js. Legal text comes from lib/legal/pages.ts.
// Every value inserted is escaped; the only raw HTML is the design's own SVG and the markup below.
import { LEGAL_DOCS } from '../legal/pages';
import { T, PAGES, VERSION, REPO, TAG, INSTALL, BREW, GOINSTALL } from './design/copy.js';
import { R2, cell, foldCell } from './design/home2.js';

// Which matrix the home page draws, fixed at build time (no query, no script): 'band' (variant B: the 7 unbuilt
// columns as one tinted band, cells unmarked) or 'folded' (variant C: the unbuilt columns folded into one column per
// group, each listing its channels, a clock where any channel there has the feature coming). Change it and build.
export const MATRIX_VARIANT = 'folded';
import { MARKS_SVG } from './design/marks.js';
import { SVGS } from './design/meridian-icons.js';
import { SCENES, WORDS } from './design/scenes.js';

/** The pages of the site, in the order of the design. `states` shows every control state and is not indexed. */
export const SITE_PAGES = ['index', 'pricing', 'compare', 'docs', 'download', 'terms', 'privacy', 'data-deletion', 'states'];

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The address of a page in a language: English at the root, Indonesian under /id. */
export function pathOf(page, lang) {
  const tail = page === 'index' ? '' : `/${page}`;
  if (lang === 'id') return `/id${tail}`;
  return tail || '/';
}

// The real Meridian 2.18.0 Badge as server markup: the classes its badgeVariants() returns and the page size
// attribute (display/Badge.d.ts). badgeVariants itself sits in a client module, so the server cannot call it;
// test/meridian-parts.test.ts holds these classes equal to what it returns. The buttons are the design's own.
// As the approved render draws them: an outline badge (soon) above a section, a filled light pill (secondary) in a
// card, a row or a tile, and success for what is available. Meridian has no dashed outline yet; soon is the nearest.
export const badgeClass = (variant) => `ef-badge ef-badge--${variant}`;
const badge = (variant, inner) => `<span class="${badgeClass(variant)}" data-size="page">${inner}</span>`;

function icon(name, cls = '') {
  const svg = SVGS[name];
  if (!svg) throw new Error('no icon ' + name);
  return svg.replace('<svg ', `<svg aria-hidden="true" focusable="false" class="${('i-' + name + ' ' + cls).trim()}" `).replace(/\n\s*/g, '');
}
const MARK_FILE = { Telegram: 'telegram', Mastodon: 'mastodon', Bluesky: 'bluesky', Facebook: 'facebook', Instagram: 'instagram', X: 'x', Threads: 'threads' };
function providerMark(name) {
  const f = MARK_FILE[name];
  if (!f) return null;
  let svg = MARKS_SVG[f];
  if (svg.includes('data-ic="ink"')) svg = svg.replace(/fill="#000000"/, 'fill="currentColor"');
  return svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" class="mark" ').replace(/ width="[^"]*" height="[^"]*"/, '');
}
// a neutral glyph where no mark may be used (Lucide briefcase, ISC, as the rest of the set)
const BRIEFCASE = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>';
const brand = (name) => `<img src="/brands/${name}.svg" alt="" width="20" height="20">`;
// The logo marks of efolusi/efolusi brand/logos at 2c55a3e (kongkow.svg and kongkow-box-light.svg): the bare mark
// for the footer, and the mark as it sits inside the box for the header (the box is the span around it).
export const LOGO = '<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" fill="currentColor"><path d="M51.5 9C51.5 7.34 52.84 6 54.5 6C56.16 6 57.5 7.34 57.5 9L57.5 51C57.5 52.66 56.16 54 54.5 54C52.84 54 51.5 52.66 51.5 51L51.5 9ZM24 22.5C24 21.9 24.37 21.35 24.93 21.12L48.12 11.57C48.43 11.44 48.78 11.48 49.06 11.66C49.33 11.85 49.5 12.16 49.5 12.49L49.5 47.51C49.5 47.84 49.33 48.15 49.06 48.34C48.78 48.52 48.43 48.56 48.12 48.43L24.93 38.88C24.37 38.65 24 38.1 24 37.5L24 22.5ZM6 27.5C6 24.19 8.69 21.5 12 21.5L21 21.5L21 38.5L12 38.5C8.69 38.5 6 35.81 6 32.5L6 27.5ZM14.5 41.5L23 41.5L26.6 53.49C26.92 54.55 26.71 55.7 26.05 56.59C25.39 57.48 24.35 58 23.25 58L22.05 58C20.51 58 19.15 56.99 18.7 55.51L14.5 41.5Z"/></svg>';
const LOGO_IN_BOX = '<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" fill="currentColor"><path d="M45.65 15.9C45.65 14.74 46.59 13.8 47.75 13.8C48.91 13.8 49.85 14.74 49.85 15.9L49.85 45.3C49.85 46.46 48.91 47.4 47.75 47.4C46.59 47.4 45.65 46.46 45.65 45.3L45.65 15.9ZM26.4 25.35C26.4 24.93 26.66 24.55 27.05 24.38L43.28 17.7C43.5 17.61 43.75 17.64 43.94 17.76C44.13 17.9 44.25 18.11 44.25 18.34L44.25 42.86C44.25 43.09 44.13 43.3 43.94 43.44C43.75 43.56 43.5 43.59 43.28 43.5L27.05 36.82C26.66 36.66 26.4 36.27 26.4 35.85L26.4 25.35ZM13.8 28.85C13.8 26.53 15.68 24.65 18 24.65L24.3 24.65L24.3 36.55L18 36.55C15.68 36.55 13.8 34.67 13.8 32.35L13.8 28.85ZM19.75 38.65L25.7 38.65L28.22 47.04C28.44 47.78 28.3 48.59 27.84 49.21C27.37 49.84 26.65 50.2 25.88 50.2L25.04 50.2C23.96 50.2 23 49.49 22.69 48.46L19.75 38.65Z"/></svg>';

// inline text: `code`, **strong**, [label](href); a legal path keeps the page's language unless it names /id/
function md(s, lang) {
  let o = esc(s);
  o = o.replace(/`([^`]+)`/g, '<code>$1</code>');
  o = o.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  o = o.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const h = href.replace(/&amp;/g, '&');
    let to = h;
    const m = h.match(/^\/(?:id\/)?(terms|privacy|data-deletion)(#.*)?$/);
    if (m) to = pathOf(m[1], h.startsWith('/id/') ? 'id' : lang) + (m[2] ?? '');
    const ext = /^https?:/.test(to);
    return `<a href="${esc(to)}"${ext ? ' rel="noopener"' : ''}>${label}</a>`;
  });
  return o;
}

// a code block with its copy button; lines are [text, kind] where kind is c (command), o (output), ok, lnk, warn
function code({ lines, copy, head, release = true, cls = '', t }) {
  const body = lines.map(([text, kind, step]) => {
    // short words never break inside (no break after a hyphen in a flag); a long URL may break anywhere
    const toks = (x) => x.split(/( +)/).map((w) => (w.trim() && w.length <= 28 ? `<span class="nb">${esc(w)}</span>` : esc(w))).join('');
    const inner = kind === 'c' ? `<span class="p">$ </span><span class="c">${toks(text)}</span>` : `<span class="${kind ?? 'o'}">${toks(text)}</span>`;
    return step ? `<span class="ln s${step}">${inner}</span>` : inner;
  }).join(lines.some((l) => l[2]) ? '' : '\n');
  const headHtml = head ? `<div class="code-head"><span>${esc(head)}</span>${release ? `<span class="release">${icon('badge-check')}Kongkow ${VERSION}</span>` : ''}</div>` : '';
  const copyText = copy ?? lines.filter(([, k]) => k === 'c').map(([x]) => x).join('\n');
  return `<div class="code ${cls}">${headHtml}<pre data-copy="${esc(copyText)}">${body}</pre>` +
    `<button class="copy" type="button" aria-label="${esc(t.copy)}" data-copied="${esc(t.copied)}" data-failed="${esc(t.failed)}" hidden><span class="ic">${icon('copy')}${icon('check')}${icon('circle-alert', 'i-alert')}</span></button><span class="copy-say" aria-hidden="true"></span></div>`;
}

function install(t, lang, id) {
  const tabs = [
    ['sh', t.tabScript, [[INSTALL, 'c']], t.noteScript],
    ['brew', t.tabBrew, [[BREW, 'c']], t.noteBrew],
    ['go', t.tabGo, [[GOINSTALL, 'c']], t.noteGo],
    ['win', t.tabWin, [], t.noteWin],
  ];
  const list = tabs.map(([k, label], i) => `<button type="button" role="tab" id="${id}-t-${k}" aria-controls="${id}-p-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(label)}</button>`).join('');
  const panels = tabs.map(([k, , lines, note], i) => `<div role="tabpanel" id="${id}-p-${k}" aria-labelledby="${id}-t-${k}"${i ? ' hidden' : ''}>${lines.length ? code({ lines, t }) : ''}<p class="install-note">${md(note, lang)}</p></div>`).join('');
  return `<div class="install"><div class="install-tabs" role="tablist" aria-label="${esc(t.installLabel)}">${list}</div>${panels}</div>`;
}

// a picture: the wide drawing for desktop and tablet, the narrow one for a phone
function art(name, lang) {
  const w = WORDS[lang];
  return `<div class="art-d">${SCENES[name](w, 'd').render()}</div><div class="art-m">${SCENES[name](w, 'm').render()}</div>`;
}

function faq(items, lang) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}${icon('chevron-down')}</summary><div class="ans"><p>${md(a, lang)}</p></div></details>`).join('')}</div>`;
}

const otherOf = (lang) => (lang === 'en' ? 'id' : 'en');

function header(t, lang, page) {
  const other = otherOf(lang);
  const here = page === 'not-found' ? 'index' : page;
  const nav = PAGES.nav.map(([p]) => `<a href="${pathOf(p, lang)}"${p === page ? ' aria-current="page"' : ''}>${esc(t.nav[p])}</a>`).join('');
  const pnav = PAGES.nav.map(([p, ic]) => `<a href="${pathOf(p, lang)}"${p === page ? ' aria-current="page"' : ''}>${icon(ic)}${esc(t.nav[p])}</a>`).join('');
  return `<a class="skip-link" href="#main">${esc(t.skip)}</a>
<header class="site-header"><div class="wrap bar">
<a class="logo" href="${pathOf('index', lang)}" aria-label="${esc(t.homeLabel)}"><span class="logo-box">${LOGO}</span><span>Kongkow</span></a>
<nav class="nav" aria-label="${esc(t.navLabel)}">${nav}</nav>
<div class="bar-end">
<a class="icon-btn lang-btn" href="${pathOf(here, other)}" hreflang="${other}" lang="${other}">${icon('globe')}<span class="lang-long">${esc(t.otherLang)}</span><span class="lang-short">${other.toUpperCase()}</span></a>
<button class="icon-btn theme-btn" type="button" data-theme-toggle data-to-light="${esc(t.toLight)}" data-to-dark="${esc(t.toDark)}" aria-label="${esc(t.toDark)}">${icon('moon')}${icon('sun')}</button>
<a class="btn btn-primary btn-sm btn-install" href="${pathOf('download', lang)}">${icon('download')}${esc(t.ctaInstall)}</a>
<button class="icon-btn menu-btn" type="button" aria-expanded="false" aria-controls="phone-menu" data-open="${esc(t.menuOpen)}" data-close="${esc(t.menuClose)}" aria-label="${esc(t.menuOpen)}">${icon('menu')}${icon('x')}</button>
</div></div>
</header>
<div class="phone-menu" id="phone-menu"><nav aria-label="${esc(t.navLabel)}">${pnav}</nav><a class="btn btn-primary" href="${pathOf('download', lang)}">${icon('download')}${esc(t.ctaInstall)}</a></div>`;
}

function footer(t, lang) {
  const col = (title, links) => `<div><h2>${esc(title)}</h2><ul>${links.map(([l, h]) => `<li><a href="${esc(h)}"${/^https?:/.test(h) ? ' rel="noopener"' : ''}>${esc(l)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site-footer"><div class="wrap">
<div class="foot"><div class="foot-brand"><a class="logo" href="${pathOf('index', lang)}" aria-label="${esc(t.homeLabel)}">${LOGO}<span>Kongkow</span></a><p>${esc(t.footTag)}</p></div>
${col(t.footProduct, PAGES.nav.map(([p]) => [t.nav[p], pathOf(p, lang)]))}
${col(t.footProject, [[t.footSource, REPO], [t.footRelease, `${REPO}/releases/tag/${TAG}`], [t.footLicense, `${REPO}/blob/${TAG}/LICENSE`], [t.footEfolusi, 'https://efolusi.com'], ['hi@efolusi.com', 'mailto:hi@efolusi.com']])}
${col(t.footLegal, [[t.legalNames.terms, pathOf('terms', lang)], [t.legalNames.privacy, pathOf('privacy', lang)], [t.legalNames['data-deletion'], pathOf('data-deletion', lang)], [t.footSecurity, 'mailto:security@efolusi.com']])}
</div>
<div class="foot-base"><span>© 2026 PT Efolusi Dunia Teknologi. ${esc(t.rights)}</span><span>${esc(t.madeIn)}</span></div>
</div></footer><p class="visually-hidden" role="status" id="copy-status"></p>`;
}

const btn = (variant, href, ic, label, extra = '') => `<a class="btn btn-${variant}${extra}" href="${esc(href)}"${/^https?:/.test(href) ? ' rel="noopener"' : ''}>${icon(ic)}${esc(label)}</a>`;

// a terminal of a Coming soon moment: its head says Coming soon, its lines show what the person will see
function moment(term) {
  // the head is dark in both themes, so it carries the dark theme: Meridian's Badge then takes the dark ink
  return `<div class="code moment-term"><div class="code-head"><span>${esc(term.head)}</span></div><pre>${term.lines.map(([k, x]) => `<span class="${k}">${esc(x)}</span>`).join('\n')}</pre></div>`;
}

// The matrix's head rows, body and legend for one variant ('band' or 'folded'); see MATRIX_VARIANT.
export function matrixParts(mx, variant) {
  const sym = { yes: ['circle-check', mx.yes], soon: ['clock', mx.soon], na: ['minus', mx.na] };
  const hidden = (k) => `<span class="visually-hidden">${esc(sym[k][1])}</span>`;
  const RING = '<span class="ring" aria-hidden="true"></span>';
  const nAv = mx.groups[0][1];
  const avHead = mx.cols.slice(0, nAv).map((c) => `<th scope="col" class="av">${esc(c)}</th>`).join('');
  if (variant === 'folded') {
    // each unbuilt group becomes one column: its name with the count, its channels listed small below
    let from = nAv;
    const folds = mx.groups.slice(1).map(([, span], i) => { const f = { name: mx.folds[i], from, to: from + span }; from += span; return f; });
    const head1 = `<th scope="colgroup" colspan="${nAv}" class="grp g0"><span>${esc(mx.groups[0][0])}</span></th><th scope="colgroup" colspan="${folds.length}" class="grp g1 fold"><span>${esc(mx.soon)}</span></th>`;
    const head2 = avHead + folds.map((f) => `<th scope="col" class="fold"><span class="fold-name">${esc(`${f.name} (${f.to - f.from})`)}</span><span class="fold-list">${mx.cols.slice(f.from, f.to).map((c) => `<span>${esc(c)}</span>`).join(', ')}</span></th>`).join('');
    const body = mx.rows.map((row, ri) => `<tr><th scope="row">${esc(row)}</th>${mx.cols.slice(0, nAv).map((_, ci) => cell(ri, ci)).concat(folds.map((f) => foldCell(ri, f.from, f.to))).map((k, ci) => `<td class="c-${k}${ci >= nAv ? ' fold' : ''}" style="--ri:${ri}">${icon(sym[k][0])}${hidden(k)}</td>`).join('')}</tr>`).join('');
    // one mark per meaning: the ring, the clock, the dash
    const legend = Object.entries(sym).map(([k, [ic, l]]) => `<span class="c-${k}">${k === 'yes' ? RING : icon(ic)}${esc(l)}</span>`).join('');
    return { folded: true, head1, head2, body, legend };
  }
  // 'band': the unbuilt columns are one tinted band (class band); their cells carry no mark for sight, only the hidden words.
  // The group name sits in a sticky span, so it stays in view while a phone scrolls the band sideways.
  const band = (ci) => ci >= nAv;
  const head1 = mx.groups.map(([n, span], i) => `<th scope="colgroup" colspan="${span}" class="grp g${i}${i ? ' band' : ''}"><span>${esc(n)}</span></th>`).join('');
  const head2 = mx.cols.map((c, i) => `<th scope="col" class="${band(i) ? 'band' : 'av'}">${esc(c)}</th>`).join('');
  // a coming-soon cell inside the band needs no mark (the band says it); outside the band it keeps the clock
  const mark = (k, ci) => k === 'soon' && band(ci) ? '' : icon(sym[k][0]);
  const body = mx.rows.map((row, ri) => `<tr><th scope="row">${esc(row)}</th>${mx.cols.map((_, ci) => { const k = cell(ri, ci); return `<td class="c-${k}${band(ci) ? ' band' : ''}" style="--ri:${ri}">${mark(k, ci)}${hidden(k)}</td>`; }).join('')}</tr>`).join('');
  const SWATCH = '<span class="swatch" aria-hidden="true"></span>';
  const legend = Object.entries(sym).map(([k, [ic, l]]) => `<span class="c-${k}">${k === 'yes' ? RING : k === 'soon' ? `${icon(ic)}${SWATCH}` : icon(ic)}${esc(l)}</span>`).join('');
  return { folded: false, head1, head2, body, legend };
}

function index(t, lang) {
  const r = R2[lang];
  const g = r.grid, th = r.thread, mx = r.matrix;
  const glyph = (name, ic, more) => providerMark(name) ?? (ic === 'folder' ? icon('folder') : more ? icon('plus') : BRIEFCASE);
  const tile = ([name, on, body, more, ic]) => `<li class="mr-feature-card tile${on ? ' on' : ''}${more ? ' more' : ''}"><span class="glyph" aria-hidden="true">${glyph(name, ic, more)}</span><span class="tile-name">${esc(name)}</span>${on ? badge('success', `${icon('check')}${esc(g.available)}`) : ''}${body ? `<span class="tile-body">${esc(body)}</span>` : ''}</li>`;
  // two groups, not one per kind: what works today, then every unbuilt channel under one Coming soon label.
  // The label counts from the data: groups[0] are the networks, groups[1] the job boards; the "more" tile is not counted.
  const items = g.groups.flatMap((gr) => gr.items);
  const unbuilt = (gr) => gr.items.filter(([, on, , more]) => !on && !more).length;
  const split = [['circle-check', g.available, items.filter((i) => i[1]), 'on-group'], ['clock', g.soonGroup(unbuilt(g.groups[0]), unbuilt(g.groups[1])), items.filter((i) => !i[1]), 'soon-group']];
  const groups = split.map(([ic, name, list, cls], gi) => `<div class="grid-group gg${gi} ${cls}" data-reveal><h3>${icon(ic)}${esc(name)}</h3><ul class="mr-feature-grid tiles n${list.length}">${list.map(tile).join('')}</ul></div>`).join('');
  const msg = ([k, ...lines]) => k === 'c' ? `<li class="msg you"><span class="who">${esc(th.you)}</span><code>${esc(lines[0])}</code></li>` : `<li class="msg kk${k === 'ok' ? ' ok' : ''}"><span class="who">${esc(th.kk)}</span>${lines.map((l) => `<code>${esc(l).replace(/(https?:\/\/\S+)/, '<span class="url">$1</span>')}</code>`).join('')}</li>`;
  const m = matrixParts(mx, MATRIX_VARIANT);
  return `<main id="main">
<section class="r2-hero tone-dark" data-theme="dark"><div class="wrap r2-hero-grid">
<div class="r2-hero-copy"><h1>${esc(r.hero.h1)}</h1>
<p class="hero-sub" data-enter="1">${md(r.hero.sub, lang)}</p>
<div class="hero-actions" data-enter="2">${btn('primary', pathOf('download', lang), 'download', r.hero.cta1)}${btn('secondary', pathOf('docs', lang), 'book-open', r.hero.cta2)}</div>
<p class="r2-fact" data-enter="3">${icon('badge-check')}${esc(r.hero.fact)}</p></div>
<div class="hero-art r2-stage" data-enter="1">${art('hero', lang)}</div>
</div></section>

<section class="r2-grid" id="channels" aria-labelledby="grid-h"><div class="wrap">
<div class="r2-head"><h2 id="grid-h">${esc(g.title)}</h2><p>${esc(g.lede)}</p></div>
<div class="grid-groups">${groups}</div>
</div></section>

<section class="r2-thread tone-band" aria-labelledby="th-h"><div class="wrap r2-split">
<div class="r2-split-main"><h2 id="th-h">${esc(th.title)}</h2><p class="r2-lede">${esc(th.body)}</p>
<ol class="mr-thread" data-deal>${th.msgs.map(msg).join('')}</ol></div>
<aside class="r2-split-side" aria-label="${esc(th.side[0][1])}">${th.side.map(([ic, l, c]) => `<div class="mr-card side-cmd"><span class="side-ic">${icon(ic)}</span><span class="side-l">${esc(l)}</span><code>${esc(c)}</code></div>`).join('')}</aside>
</div></section>

<section class="r2-number tone-green" aria-labelledby="num-h"><div class="wrap r2-num">
<p class="mr-stat" aria-hidden="true"><span class="mr-counter" data-count="${r.number.n}">${r.number.n}</span></p>
<h2 id="num-h"><span class="visually-hidden">${r.number.n} </span>${esc(r.number.line)}</h2>
</div></section>

<section class="r2-matrix tone-dark" data-theme="dark" aria-labelledby="mx-h"><div class="wrap">
<div class="r2-head wide"><h2 id="mx-h">${esc(mx.title)}</h2><p>${esc(mx.lede)}</p></div>
<div class="mr-card matrix-card"><div class="table-wrap" role="region" aria-labelledby="mx-cap" tabindex="0"><table class="matrix${m.folded ? ' folded' : ''}" data-draw><caption id="mx-cap" class="visually-hidden">${esc(mx.caption)}</caption><thead><tr><td></td>${m.head1}</tr><tr><td></td>${m.head2}</tr></thead><tbody>${m.body}</tbody></table></div>
</div>
<p class="matrix-hint">${icon('arrow-right')}${esc(mx.hint)}</p>
<p class="legend">${m.legend}</p>
</div></section>

<section class="r2-dm" aria-labelledby="dm-h"><div class="wrap r2-dm-grid">
<div class="r2-dm-copy">${badge('soon', `${icon('clock')}${esc(r.dm.badge)}`)}<h2 id="dm-h">${esc(r.dm.title)}</h2><p>${esc(r.dm.body)}</p>${moment(r.dm.term)}</div>
<div class="moment-art" data-typing>${art('dm', lang)}</div>
</div></section>

<section class="r2-jobs tone-band" aria-labelledby="jobs-h"><div class="wrap r2-jobs-grid">
<div class="moment-art" data-fan>${art('jobs', lang)}</div>
<div class="r2-jobs-copy">${badge('secondary', `${icon('clock')}${esc(r.jobs.badge)}`)}<h2 id="jobs-h">${esc(r.jobs.title)}</h2><p>${esc(r.jobs.body)}</p>${moment(r.jobs.term)}</div>
</div></section>

<section class="r2-keys" aria-labelledby="keys-h"><div class="wrap r2-keys-grid">
<div><h2 id="keys-h">${esc(r.keys.title)}</h2><ul class="keys">${r.keys.points.map(([ic, p]) => `<li><span class="side-ic">${icon(ic)}</span><span>${md(p, lang)}</span></li>`).join('')}</ul></div>
<div class="keys-art" data-lock>${art('vault', lang)}</div>
</div></section>

<section class="r2-close tone-dark" data-theme="dark" aria-labelledby="close-h"><div class="wrap r2-close-in">
<div class="r2-close-text"><h2 id="close-h">${esc(r.close.line)}</h2>
<div class="hero-actions">${btn('primary', pathOf('download', lang), 'download', r.close.cta1)}${btn('secondary', pathOf('pricing', lang), 'coins', r.close.cta2)}</div></div>
<div class="r2-close-cmd">${code({ lines: [[INSTALL, 'c']], t, cls: 'blink' })}</div>
</div></section>
</main>`;
}

function closeBand(t, lang) {
  const c = t.close;
  return `<section class="tight" aria-labelledby="close-h"><div class="wrap"><div class="close">
<div><h2 id="close-h">${esc(c.title)}</h2><p>${md(c.body, lang)}</p><div class="close-actions">${btn('primary', pathOf('download', lang), 'download', c.cta1)}${btn('secondary', REPO, 'github', c.cta2)}</div></div>
<div>${install(t, lang, 'ci')}</div>
</div></div></section>`;
}

function pageHead(p, lang, sceneName, actions = '') {
  return `<section class="page-head"><div class="wrap"><div><span class="kicker">${icon(p.icon)}${esc(p.kicker)}</span><h1>${esc(p.h1)}</h1><p class="lede">${md(p.lede, lang)}</p>${actions}</div>${sceneName ? `<div class="head-art" data-enter="1">${art(sceneName, lang)}</div>` : ''}</div></section>`;
}

function pricing(t, lang) {
  const p = R2[lang].pricing, o = t.pricing;
  return `<main id="main">
<section class="r2-price-hero tone-dark" data-theme="dark"><div class="wrap r2-price-grid">
<div><span class="kicker">${icon('coins')}${esc(p.kicker)}</span><h1>${esc(p.h1)}</h1><p class="hero-sub">${esc(p.lede)}</p></div>
<p class="price-fig"><span class="big">${esc(p.fig)}</span><span class="note">${esc(p.figNote)}</span></p>
</div></section>
<section class="r2-plans" aria-labelledby="plans-h"><div class="wrap r2-plans-grid">
<article class="mr-card plan-cli">${badge('success', `${icon('check')}${esc(p.cliTag)}`)}<h2 id="plans-h">${esc(p.cliTitle)}</h2><ul class="points">${p.cliPoints.map((x) => `<li>${icon('check')}<span>${md(x, lang)}</span></li>`).join('')}</ul>${btn('primary', pathOf('download', lang), 'download', t.ctaInstall)}</article>
<div class="plan-soon"><h3>${esc(p.soonTitle)}</h3>${p.soon.map(([ic, n, b]) => `<article class="soon-row"><span class="side-ic">${icon(ic)}</span><div><h4>${esc(n)}</h4><p>${esc(b)}</p></div>${badge('secondary', `${icon('clock')}${esc(t.soon)}`)}</article>`).join('')}</div>
</div>
<div class="wrap"><div class="license"><span class="chan-mark">${icon('file-text')}</span><div><h3>${esc(o.licTitle)}</h3><p>${md(o.licBody, lang)}</p></div><a class="btn btn-secondary btn-sm" href="${REPO}/blob/${TAG}/COMMERCIAL_LICENSE.md" rel="noopener">${esc(o.licCta)}${icon('arrow-up-right')}</a></div></div>
</section>
<section class="band" aria-labelledby="pfaq-h"><div class="wrap"><div class="sec-head"><h2 id="pfaq-h">${esc(o.faqTitle)}</h2></div>${faq(o.faq, lang)}</div></section>
${closeBand(t, lang)}</main>`;
}

function compare(t, lang) {
  const p = t.compare;
  const cellHtml = (txt, us) => `<div class="cell">${icon(us ? 'circle-check' : 'minus')}<span>${md(txt, lang)}</span></div>`;
  const rows = p.rows.map(([k, a, b, c]) => `<tr><th scope="row">${esc(k)}</th><td>${cellHtml(a)}</td><td>${cellHtml(b)}</td><td class="us">${cellHtml(c, true)}</td></tr>`).join('');
  return `<main id="main">${pageHead(p, lang, 'direct')}
<section class="tight" aria-labelledby="cmp-h"><div class="wrap">
<h2 class="visually-hidden" id="cmp-h">${esc(p.tableLabel)}</h2>
<div class="table-wrap" role="region" aria-label="${esc(p.tableLabel)}" tabindex="0"><table class="cmp"><thead><tr><th scope="col"><span class="visually-hidden">${esc(p.colWhat)}</span></th>${p.cols.map((c, i) => `<th scope="col"${i === 2 ? ' class="us"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
</div></section>
<section class="band" aria-labelledby="fit-h"><div class="wrap"><div class="sec-head"><h2 id="fit-h">${esc(p.fitTitle)}</h2></div>
<div class="fit">${p.fit.map((f, i) => `<article class="fit-card"><h3><span class="chan-mark">${icon(i ? 'arrow-right' : 'circle-check')}</span>${esc(f.title)}</h3><ul>${f.items.map((x) => `<li>${md(x, lang)}</li>`).join('')}</ul></article>`).join('')}</div></div></section>
${closeBand(t, lang)}</main>`;
}

function docs(t, lang) {
  const p = t.docs;
  const cards = p.cards.map((c) => `<a class="doc-card" href="${esc(c.href)}" rel="noopener"><span class="step-ic">${icon(c.icon)}</span><h3>${esc(c.title)}${icon('arrow-up-right')}</h3><p>${md(c.body, lang)}</p></a>`).join('');
  return `<main id="main">${pageHead(p, lang, null)}
<section class="tight" aria-labelledby="qs-h"><div class="wrap"><div class="session docs-start">
<div><div class="sec-head"><h2 id="qs-h">${esc(p.qsTitle)}</h2><p>${md(p.qsBody, lang)}</p></div>
<div class="grammar"><h3 class="visually-hidden">${esc(p.gramTitle)}</h3>${p.grammar.map(([g, d]) => `<div class="gram"><code>${g}</code><span>${md(d, lang)}</span></div>`).join('')}</div></div>
<div>${code({ lines: p.qs, head: p.qsHead, t })}</div>
</div></div></section>
<section class="band" aria-labelledby="guides-h"><div class="wrap"><div class="sec-head"><h2 id="guides-h">${esc(p.guidesTitle)}</h2><p>${md(p.guidesBody, lang)}</p></div><div class="doc-grid">${cards}</div></div></section>
${closeBand(t, lang)}</main>`;
}

function download(t, lang) {
  const p = t.download;
  const route = (r, i) => `<article class="route${i === 0 ? ' first' : ''}"><div class="route-head"><span class="step-ic">${icon(r.icon)}</span><h3>${esc(r.title)}</h3>${r.soon ? `<span class="soon">${icon('clock')}${esc(t.soon)}</span>` : ''}<span class="os">${(r.os ?? []).map(brand).join('')}</span></div><p>${md(r.body, lang)}</p>${r.lines ? code({ lines: r.lines, t }) : ''}</article>`;
  const assets = p.assets.map(([f, os, arch, b]) => `<tr><td><a href="${REPO}/releases/download/${TAG}/${f}" rel="noopener">${f}</a></td><td><span class="os-cell">${brand(b)}${esc(os)}</span></td><td>${esc(arch)}</td></tr>`).join('');
  return `<main id="main">${pageHead(p, lang, 'download', `<div class="head-actions">${btn('primary', '#routes', 'download', p.cta1)}${btn('secondary', `${REPO}/releases/tag/${TAG}`, 'github', p.cta2)}</div>`)}
<section class="tight" id="routes" aria-labelledby="routes-h"><div class="wrap"><div class="sec-head"><h2 id="routes-h">${esc(p.routesTitle)}</h2></div><div class="routes">${p.routes.map(route).join('')}</div></div></section>
<section class="band" aria-labelledby="files-h"><div class="wrap"><div class="sec-head"><h2 id="files-h">${esc(p.filesTitle)}</h2><p>${md(p.filesBody, lang)}</p></div>
<div class="table-wrap" role="region" aria-label="${esc(p.filesTitle)}" tabindex="0"><table class="assets"><thead><tr><th scope="col">${esc(p.colFile)}</th><th scope="col">${esc(p.colOs)}</th><th scope="col">${esc(p.colArch)}</th></tr></thead><tbody>${assets}</tbody></table></div>
<div class="verify">${code({ lines: p.verify, head: p.verifyHead, t })}</div></div></section>
<section aria-labelledby="after-h"><div class="wrap"><div class="sec-head"><h2 id="after-h">${esc(p.afterTitle)}</h2></div><div class="after">${p.after.map((a) => `<article class="route"><div class="route-head"><span class="step-ic">${icon(a.icon)}</span><h3>${esc(a.title)}</h3></div><p>${md(a.body, lang)}</p>${code({ lines: a.lines, t })}</article>`).join('')}</div></div></section>
${closeBand(t, lang)}</main>`;
}

function legalBlock(b, lang) {
  if (typeof b === 'string') return `<p>${md(b, lang)}</p>`;
  if (b.ul) return `<ul>${b.ul.map((x) => `<li>${md(x, lang)}</li>`).join('')}</ul>`;
  if (b.h3) return `<h3 id="${esc(b.id)}">${md(b.h3, lang)}</h3>`;
  if (b.table) return `<div class="table-wrap" role="region" tabindex="0"><table><thead><tr>${b.table.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map((r) => `<tr>${r.map((c) => `<td>${md(c, lang)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  throw new Error('unknown legal block');
}

function legalPage(doc) {
  return (t, lang) => {
    const d = LEGAL_DOCS[doc][lang];
    const toc = d.sections.map((s) => `<a href="#${s.id}">${esc(s.head)}</a>`).join('');
    const other = ['terms', 'privacy', 'data-deletion'].filter((x) => x !== doc).map((x) => `<a href="${pathOf(x, lang)}">${esc(t.legalNames[x])}</a>`).join('');
    return `<main id="main"><section class="page-head legal-head"><div class="wrap"><div><span class="kicker">${icon('file-text')}${esc(t.legalKicker)}</span><h1>${esc(d.title)}</h1><p class="lede">${esc(d.metaLine)}</p></div></div></section>
<div class="wrap legal"><aside class="toc" aria-label="${esc(d.contentsHead)}"><h2>${esc(d.contentsHead)}</h2>${toc}<h2 class="toc-more">${esc(t.legalMore)}</h2>${other}</aside>
<article class="doc">${d.intro.map((b) => legalBlock(b, lang)).join('')}${d.sections.map((s) => `<section id="${s.id}" aria-labelledby="${s.id}-h"><h2 id="${s.id}-h">${esc(s.head)}</h2>${s.blocks.map((b) => legalBlock(b, lang)).join('')}</section>`).join('')}</article></div></main>`;
  };
}

function states(t, lang) {
  const s = t.states;
  const row = (title, items) => `<div class="st-row"><h3>${esc(title)}</h3><div class="st-items">${items.map(([label, html]) => `<figure class="st"><div class="st-box">${html}</div><figcaption>${esc(label)}</figcaption></figure>`).join('')}</div></div>`;
  const copyBox = (state) => `<div class="code"${state === 'copied' || state === 'failed' ? ' data-said' : ''}><pre data-copy="kongkow status"><span class="p">$ </span><span class="c">kongkow status</span></pre><button class="copy" type="button" aria-label="${esc(t.copy)}"${state ? ` data-state="${state}"` : ''}><span class="ic">${icon('copy')}${icon('check')}${icon('circle-alert', 'i-alert')}</span></button><span class="copy-say" aria-hidden="true">${state === 'copied' ? esc(t.copied) : state === 'failed' ? esc(t.failed) : ''}</span></div>`;
  const pb = (extra) => `<a class="btn btn-primary${extra}" href="#main">${icon('download')}${esc(t.ctaInstall)}</a>`;
  const sb = (extra) => `<a class="btn btn-secondary${extra}" href="#main">${icon('book-open')}${esc(t.home.cta2)}</a>`;
  const card = (extra) => `<a class="doc-card${extra}" href="#main"><span class="step-ic">${icon('rocket')}</span><h3>${esc(t.docs.cards[0].title)}${icon('arrow-up-right')}</h3><p>${md(t.docs.cards[0].body, lang)}</p></a>`;
  const step = (extra, pressed) => `<button class="step${extra}" type="button" aria-pressed="${pressed}"><span class="step-ic">${icon('pencil')}</span><span><h3>${esc(t.home.steps[0].title)}</h3></span></button>`;
  return `<main id="main"><section class="page-head"><div class="wrap"><div><span class="kicker">${icon('layers')}${esc(s.kicker)}</span><h1>${esc(s.h1)}</h1><p class="lede">${esc(s.lede)}</p></div></div></section>
<section class="tight states"><div class="wrap">
${row(s.primary, [[s.rest, pb('')], [s.hover, pb(' is-hover')], [s.focus, pb(' is-focus')], [s.pressed, pb(' is-pressed')], [s.disabled, `<button class="btn btn-primary" type="button" disabled>${icon('download')}${esc(t.ctaInstall)}</button>`]])}
${row(s.secondary, [[s.rest, sb('')], [s.hover, sb(' is-hover')], [s.focus, sb(' is-focus')], [s.pressed, sb(' is-pressed')]])}
${row(s.copyRow, [[s.rest, copyBox('')], [s.copied, copyBox('copied')], [s.failed, copyBox('failed')]])}
${row(s.stepRow, [[s.rest, step('', false)], [s.hover, step(' is-hover', false)], [s.selected, step('', true)]])}
${row(s.faqRow, [[s.closed, faq([t.home.faq[0]], lang)], [s.open, faq([t.home.faq[0]], lang).replace('<details>', '<details open>')]])}
${row(s.badges, [[s.free, `<span class="free">${icon('check')}${esc(t.home.plan.free)}</span>`], [s.soonL, badge('secondary', `${icon('clock')}${esc(t.soon)}`)], [s.proofL, `<span class="proof">${icon('link')}https://bsky.app/profile/you.bsky.social/post/3ldvqk7xz2c2s</span>`]])}
${row(s.navRow, [[s.rest, `<span class="nav nav-demo"><a href="#main">${esc(t.nav.pricing)}</a></span>`], [s.hover, `<span class="nav nav-demo"><a class="is-hover" href="#main">${esc(t.nav.pricing)}</a></span>`], [s.current, `<span class="nav nav-demo"><a href="#main" aria-current="page">${esc(t.nav.pricing)}</a></span>`], [s.focus, `<span class="nav nav-demo"><a class="is-focus" href="#main">${esc(t.nav.pricing)}</a></span>`]])}
${row(s.cardRow, [[s.rest, card('')], [s.hover, card(' is-hover')]])}
${row(s.tabsRow, [[s.rest, install(t, lang, 'st')]])}
${row(s.menuRow, [[s.closed, `<button class="icon-btn menu-btn menu-demo" type="button" aria-expanded="false" aria-label="${esc(t.menuOpen)}">${icon('menu')}${icon('x')}</button>`], [s.open, `<button class="icon-btn menu-btn menu-demo" type="button" aria-expanded="true" aria-label="${esc(t.menuClose)}">${icon('menu')}${icon('x')}</button>`]])}
${row(s.linkRow, [[s.rest, `<p><a href="#main">${esc(t.footSource)}</a></p>`], [s.hover, `<p><a class="is-hover" href="#main">${esc(t.footSource)}</a></p>`], [s.focus, `<p><a class="is-focus" href="#main">${esc(t.footSource)}</a></p>`]])}
</div></section></main>`;
}

function notFound(t, lang) {
  const n = t.notFound;
  return `<main id="main"><section class="page-head"><div class="wrap"><div><span class="kicker">${icon('circle-alert')}${esc(n.kicker)}</span><h1>${esc(n.h1)}</h1><p class="lede">${esc(n.lede)}</p><div class="head-actions">${btn('primary', pathOf('index', lang), 'house', n.cta)}</div></div></div></section></main>`;
}

const BUILD = { index, pricing, compare, docs, download, terms: legalPage('terms'), privacy: legalPage('privacy'), 'data-deletion': legalPage('data-deletion'), states, 'not-found': notFound };

/** Title and description of a page, from the same words the page shows. */
export function pageMeta(page, lang) {
  if (LEGAL_DOCS[page]) return LEGAL_DOCS[page][lang].meta;
  const [title, description] = T[lang].meta[page];
  return { title, description };
}

/** The short name of a page, as the menu and the footer call it. */
export function pageName(page, lang) {
  const t = T[lang];
  if (page === 'index') return 'Kongkow';
  if (page === 'states') return t.states.h1;
  return t.nav[page] ?? t.legalNames[page];
}

/** The whole body of a page: skip link, header, main, footer. */
export function renderPage(page, lang) {
  const t = T[lang];
  const fn = BUILD[page];
  if (!fn) throw new Error('no page ' + page);
  return header(t, lang, page) + '\n' + fn(t, lang) + '\n' + footer(t, lang);
}
