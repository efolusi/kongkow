// The isometric world of kongkow: one projection, one stroke, the theme's tokens as paint.
// Every scene is a model first (parts with a footprint, links between part centres, labels with a leader),
// then drawn; check-art.mjs tests the same model against the rules of the lesson isometric-links-centre-to-centre.
// Each picture shows a real part of kongkow v1.2.0: the post, the dry run, the vault in ~/.kongkow, the scheduler,
// four of the channels (Telegram, Mastodon, Bluesky, a folder) and the proof each gives back, direct messages, the
// audit log, the agent stop.

const C = 0.8660254, S = 0.5;
const r = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Drawn marks of the same family as the Lucide set (24 px grid, 2 px stroke): Telegram's plane and the folder are
// Lucide's send and folder; Mastodon and Bluesky are simple marks drawn on the grid, not copies of their logos;
// Facebook is Lucide's facebook (ISC), which names the service only.
export const MARKS = {
  telegram: ['M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z', 'm21.854 2.147-10.94 10.939'],
  mastodon: ['M8 20.5 9 17H8a4.5 4.5 0 0 1-4.5-4.5v-4A4.5 4.5 0 0 1 8 4h8a4.5 4.5 0 0 1 4.5 4.5v4A4.5 4.5 0 0 1 16 17h-4.5', 'M8.5 13v-2.75a1.75 1.75 0 0 1 3.5 0V12m0-1.75a1.75 1.75 0 0 1 3.5 0V13'],
  bluesky: ['M12 11C10.2 7.3 6.8 4.5 4.6 4.5 3.3 4.5 3 5.6 3 6.7c0 1 .5 4.4 1 5.3.9 1.8 3.2 2.3 5.4 2', 'M12 11c1.8-3.7 5.2-6.5 7.4-6.5 1.3 0 1.6 1.1 1.6 2.2 0 1-.5 4.4-1 5.3-.9 1.8-3.2 2.3-5.4 2', 'M9.4 14c-2.6.6-3.9 2.1-2.3 3.9 1.8 2 3.6.8 4.9-2.4 1.3 3.2 3.1 4.4 4.9 2.4 1.6-1.8.3-3.3-2.3-3.9'],
  facebook: ['M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z'],
  folder: ['M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'],
  check: ['M20 6 9 17l-5-5'],
  key: ['m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4', 'm21 2-9.6 9.6', 'M2 15.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0'],
  lock: ['M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z', 'M7 11V7a5 5 0 0 1 10 0v4'],
  bot: ['M12 8V4H8', 'M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z', 'M2 14h2', 'M20 14h2', 'M15 13v2', 'M9 13v2'],
  user: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
  smartphone: ['M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M12 18h.01'],
  globe: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
  cloud: ['M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z'],
  terminal: ['m4 17 6-6-6-6', 'M12 19h8'],
  stop: ['M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20', 'm4.9 4.9 14.2 14.2'],
  book: ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  image: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M7 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0', 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'],
  archive: ['M3 3h18a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8', 'M10 12h4'],
  code: ['m16 18 6-6-6-6', 'm8 6-6 6 6 6'],
  clock: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M12 6v6l4 2'],
  briefcase: ['M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16', 'M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z'],
  pkg: ['M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z', 'M12 22V12', 'm3.3 7 8.7 5 8.7-5'],
};

// The paints: every value is a custom property of site.css, so one drawing serves both themes.
const PAINT = {
  n: { t: 'var(--art-top)', l: 'var(--art-left)', r: 'var(--art-right)' },
  a: { t: 'var(--art-ac-top)', l: 'var(--art-ac-left)', r: 'var(--art-ac-right)' },
  c: { t: 'var(--art-code-top)', l: 'var(--art-code)', r: 'var(--art-code-side)' },
  f: { t: 'var(--art-floor)', l: 'var(--art-floor-l)', r: 'var(--art-floor-r)' },
  // a Coming soon part: filled with the floor colour (so it hides the links), dashed edges
  s: { t: 'var(--art-floor)', l: 'var(--art-floor)', r: 'var(--art-floor)' },
  stop: { t: 'var(--art-stop-top)', l: 'var(--art-stop-l)', r: 'var(--art-stop-r)' },
};

export class Scene {
  constructor(id, label) {
    this.id = id; this.title = label;
    this.parts = []; this.links = []; this.labels = []; this.floorBox = null;
    this.ox = 0; this.oy = 0; this.fs = 1;
    this.bb = [1e9, 1e9, -1e9, -1e9];
  }
  P(x, y, z = 0) { const p = [r(this.ox + (x - y) * C), r(this.oy + (x + y) * S - z)]; return p; }
  track(p) { this.bb = [Math.min(this.bb[0], p[0]), Math.min(this.bb[1], p[1]), Math.max(this.bb[2], p[0]), Math.max(this.bb[3], p[1])]; }
  floor(x, y, w, d, h = 12) { this.floorBox = { x, y, w, d, h }; return this; }
  // the ground fitted to the parts: the convex hull of their footprints and of every link, plus a margin
  fitFloor(m = 36, h = 12) { this.pads = { m: 9, h: 7 }; return this; }
  hullPoints() {
    const { m } = this.hullFloor, pts = [];
    for (const p of this.parts) for (const [x, y] of [[p.x - m, p.y - m], [p.x + p.w + m, p.y - m], [p.x - m, p.y + p.d + m], [p.x + p.w + m, p.y + p.d + m]]) pts.push([x, y]);
    for (const l of this.links) for (const [x, y] of l.pts) for (const [dx, dy] of [[-m / 2, -m / 2], [m / 2, -m / 2], [-m / 2, m / 2], [m / 2, m / 2]]) pts.push([x + dx, y + dy]);
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    const lo = [], up = [];
    for (const q of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of [...pts].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  drawHullFloor() {
    const hp = this.hullPoints(), h = this.hullFloor.h, n = hp.length; let o = '';
    // the sides that face the viewer: an edge whose outward normal points toward +x+y on the ground
    for (let i = 0; i < n; i++) {
      const p = hp[i], q = hp[(i + 1) % n];
      const nx = q[1] - p[1], ny = -(q[0] - p[0]); // outward for a counter-clockwise hull in screen terms
      if (nx + ny <= 0) continue;
      const fill = nx > ny ? 'var(--art-floor-r)' : 'var(--art-floor-l)';
      o += this.path([this.P(p[0], p[1], 0), this.P(q[0], q[1], 0), this.P(q[0], q[1], h), this.P(p[0], p[1], h)], fill, 'class="iso-e"');
    }
    o += this.path(hp.map(([x, y]) => this.P(x, y, h)), 'var(--art-floor)', 'class="iso-e"');
    return o;
  }
  fitFloorBox(m = 36, h = 12) {
    const xs = this.parts.flatMap((p) => [p.x, p.x + p.w]), ys = this.parts.flatMap((p) => [p.y, p.y + p.d]);
    this.floorBox = { x: Math.min(...xs) - m, y: Math.min(...ys) - m, w: Math.max(...xs) - Math.min(...xs) + 2 * m, d: Math.max(...ys) - Math.min(...ys) + 2 * m, h };
    return this;
  }
  get z0() { return this.pads ? this.pads.h : this.floorBox ? this.floorBox.h : 0; }
  // a part: its footprint on the ground (x..x+w, y..y+d), its height, and how it is drawn
  part(id, o) { const p = { id, x: o.x, y: o.y, w: o.w, d: o.d, h: o.h ?? 30, kind: o.kind ?? 'box', paint: o.paint ?? 'n', soon: !!o.soon, draw: o.draw, opts: o }; this.parts.push(p); return p; }
  centre(p) { return [p.x + p.w / 2, p.y + p.d / 2]; }
  // a link on the ground from the centre of a to the centre of b, along the axes, one bend at most
  link(a, b, o = {}) {
    const [ax, ay] = this.centre(a), [bx, by] = this.centre(b);
    const pts = [[ax, ay]];
    if (ax !== bx && ay !== by) pts.push(o.first === 'y' ? [ax, by] : [bx, ay]);
    pts.push([bx, by]);
    const l = { from: a.id, to: b.id, pts, soon: !!o.soon || a.soon || b.soon, flow: o.flow ?? !(a.soon || b.soon), delay: o.delay ?? 0 };
    this.links.push(l); return l;
  }
  // an upright label over a part with a leader to the middle of its top; dx moves the chip, never off the leader
  label(p, text, o = {}) { const l = { part: p.id, text, rise: o.rise ?? 34, dx: o.dx ?? 0, kind: o.kind ?? 'name', mono: !!o.mono, icon: o.icon, soon: !!o.soon, at: o.at }; this.labels.push(l); return l; }

  // ---------------------------------------------------------------- drawing primitives
  path(pts, fill, extra = '') { pts.forEach((q) => this.track(q)); return `<path d="M${pts.map((q) => q.join(' ')).join('L')}Z" fill="${fill}" ${extra}/>`; }
  edge(soon) { return soon ? 'class="iso-e iso-soon"' : 'class="iso-e"'; }
  box(x, y, z, w, d, h, paint = 'n', soon = false) {
    const c = PAINT[soon ? 's' : paint], P = this.P.bind(this), e = this.edge(soon);
    return `<g>${this.path([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], c.l, e)}` +
      this.path([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], c.r, e) +
      this.path([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], c.t, e) + '</g>';
  }
  cyl(x, y, z, rad, h, paint = 'n', soon = false) {
    const [cx, cy] = this.P(x, y, z), rx = r(rad * 1.2247), ry = r(rad * 0.7071), c = PAINT[soon ? 's' : paint], e = this.edge(soon);
    this.track([cx - rx, cy - h - ry]); this.track([cx + rx, cy + ry]);
    return `<g><path d="M${r(cx - rx)} ${r(cy - h)}V${cy}A${rx} ${ry} 0 0 0 ${r(cx + rx)} ${cy}V${r(cy - h)}Z" fill="${c.l}" ${e}/>` +
      `<ellipse cx="${cx}" cy="${r(cy - h)}" rx="${rx}" ry="${ry}" fill="${c.t}" ${e}/></g>`;
  }
  // text lying on the top plane (z), running along x
  topText(x, y, z, s, size = 9, cls = 'iso-tx') { const [sx, sy] = this.P(x, y, z); return `<text class="${cls}" font-size="${size}" transform="matrix(${C} ${S} ${-C} ${S} ${sx} ${sy})">${esc(s)}</text>`; }
  // text on the front-left face (plane y = const), running along x
  leftText(x, y, z, s, size = 9, cls = 'iso-tx') { const [sx, sy] = this.P(x, y, z); return `<text class="${cls}" font-size="${size}" transform="matrix(${C} ${S} 0 1 ${sx} ${sy})">${esc(s)}</text>`; }
  // a mark of the 24 px set on the front-left face, its top-left corner at (x, y, z), size in ground units
  leftMark(x, y, z, name, size, cls = 'iso-mark') { const [sx, sy] = this.P(x, y, z), k = r(size / 24 * 1000) / 1000; return `<g class="${cls}" transform="matrix(${r(C * k * 1000) / 1000} ${r(S * k * 1000) / 1000} 0 ${k} ${sx} ${sy})">${MARKS[name].map((d) => `<path d="${d}"/>`).join('')}</g>`; }
  // a mark on the front-right face (plane x = const), running along -y
  rightMark(x, y, z, name, size, cls = 'iso-mark') { const [sx, sy] = this.P(x, y, z), k = r(size / 24 * 1000) / 1000; return `<g class="${cls}" transform="matrix(${r(C * k * 1000) / 1000} ${r(-S * k * 1000) / 1000} 0 ${k} ${sx} ${sy})">${MARKS[name].map((d) => `<path d="${d}"/>`).join('')}</g>`; }
  topMark(x, y, z, name, size, cls = 'iso-mark') { const [sx, sy] = this.P(x, y, z), k = r(size / 24 * 1000) / 1000; return `<g class="${cls}" transform="matrix(${r(C * k * 1000) / 1000} ${r(S * k * 1000) / 1000} ${r(-C * k * 1000) / 1000} ${r(S * k * 1000) / 1000} ${sx} ${sy})">${MARKS[name].map((d) => `<path d="${d}"/>`).join('')}</g>`; }

  // ---------------------------------------------------------------- the kongkow parts
  drawPart(p) {
    const z = this.z0, { x, y, w, d, h } = p;
    if (p.draw) return p.draw(this, p, z);
    return this.box(x, y, z, w, d, h, p.paint, p.soon);
  }

  // where a label's leader starts: the middle of the part's top, or the point the label names
  anchor(l) { const p = this.parts.find((q) => q.id === l.part); const [cx, cy] = l.at ?? this.centre(p); return this.P(cx, cy, this.z0 + (l.at ? l.at[2] ?? p.h : p.h)); }
  labelBox(l) {
    const [ax, ay] = this.anchor(l);
    const fs = (l.kind === 'proof' ? 10.5 : 11) * this.fs, cw = (l.mono ? 6.35 : 6.1) * this.fs;
    const w = l.text === '' ? Math.round(22 * this.fs) : Math.round(l.text.length * cw * (fs / (11 * this.fs)) + 18 * this.fs + (l.icon ? 16 * this.fs : 0)), h = Math.round(22 * this.fs);
    const cx = ax + l.dx, top = ay - l.rise - h;
    return { x: r(cx - w / 2), y: r(top), w, h, ax, ay, fs };
  }

  render() {
    const P = this.P.bind(this);
    let out = '';
    // 1. the ground
    if (this.hullFloor) out += `<g class="iso-floor">${this.drawHullFloor()}</g>`;
    else if (this.floorBox) { const f = this.floorBox; out += `<g class="iso-floor">${this.box(f.x, f.y, 0, f.w, f.d, f.h, 'f')}</g>`; }
    // 2. every link, before every part, so every part hides it
    let links = '', flows = '';
    this.links.forEach((l, i) => {
      const pts = l.pts.map(([lx, ly]) => P(lx, ly, this.pads ? 0 : this.z0));
      pts.forEach((q) => { this.track([q[0] - 4, q[1] - 4]); this.track([q[0] + 4, q[1] + 4]); });
      const dpath = `M${pts.map((q) => q.join(' ')).join('L')}`;
      links += `<path class="iso-link${l.soon ? ' iso-link-soon' : ''}" d="${dpath}"/>`;
      if (l.flow) flows += `<path class="iso-pulse d${l.delay}" pathLength="100" d="${dpath}"/>`;
    });
    out += `<g class="iso-links">${links}</g><g class="iso-flows">${flows}</g>`;
    // 3. the parts, back to front
    const order = [...this.parts].sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2));
    out += order.map((p) => { const pad = this.pads ? `<g class="iso-pad">${this.box(p.x - this.pads.m, p.y - this.pads.m, 0, p.w + 2 * this.pads.m, p.d + 2 * this.pads.m, this.pads.h, 'f', p.soon)}</g>` : ''; return `<g class="iso-part" data-part="${p.id}">${pad}${this.drawPart(p)}</g>`; }).join('');
    // 4. the labels, upright, each with its leader
    let labs = '';
    for (const l of this.labels) {
      const b = this.labelBox(l);
      this.track([b.x, b.y]); this.track([b.x + b.w, b.y + b.h]);
      const cls = `iso-chip iso-chip-${l.kind}${l.soon ? ' iso-chip-soon' : ''}`;
      labs += `<g class="${cls}"><path class="iso-leader" d="M${b.ax} ${r(b.ay)}V${r(b.y + b.h)}"/><circle class="iso-dot" cx="${b.ax}" cy="${b.ay}" r="2.4"/>` +
        `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${r(6 * this.fs)}"/>` +
        (l.icon ? `<g class="iso-chip-icon" transform="translate(${r(b.x + 8 * this.fs)} ${r(b.y + 4 * this.fs)}) scale(${r(0.5833 * this.fs * 1000) / 1000})">${MARKS[l.icon].map((dd) => `<path d="${dd}"/>`).join('')}</g>` : '') +
        `<text class="${l.mono ? 'iso-chip-mono' : 'iso-chip-tx'}" x="${r(b.x + (l.icon ? 27 : 9) * this.fs)}" y="${r(b.y + 15 * this.fs)}" font-size="${r(b.fs)}">${esc(l.text)}</text></g>`;
    }
    out += `<g class="iso-labels">${labs}</g>`;
    const m = 8, vb = [r(this.bb[0] - m), r(this.bb[1] - m), r(this.bb[2] - this.bb[0] + 2 * m), r(this.bb[3] - this.bb[1] + 2 * m)];
    this.viewBox = vb;
    return `<svg class="iso" viewBox="${vb.join(' ')}" width="${Math.round(vb[2])}" height="${Math.round(vb[3])}" role="img" aria-label="${esc(this.title)}" xmlns="http://www.w3.org/2000/svg" focusable="false">${out}</svg>`;
  }
}

// ---------------------------------------------------------------- shared part drawings
// a laptop: a base, a keyboard plate and a screen facing the viewer with terminal lines on it
function laptop(lines) {
  return (s, p, z) => {
    const { x, y, w, d } = p;
    let o = s.box(x, y, z, w, d, 5, 'n') + s.box(x + 7, y + 8, z + 5, w - 14, d * 0.55, 1, 'f');
    o += s.box(x, y - 4, z + 5, w, 4, 62, 'c');
    lines.forEach((ln, i) => { o += s.leftText(x + 7, y, z + 55 - i * 10, ln[0], 7.2, ln[1] ?? 'iso-code'); });
    return o;
  };
}
// a post: a card lifted off the ground, its title on top, an image square and body lines
function post(title) {
  return (s, p, z) => {
    const { x, y, w, d } = p;
    let o = s.box(x + 6, y + 6, z, w - 12, d - 12, 18, 'n');
    o += s.box(x, y, z + 18, w, d, 6, 'a');
    o += s.box(x + 8, y + 8, z + 24, 26, 20, 1.5, 'n');
    for (let i = 0; i < 2; i++) o += s.box(x + 42, y + 10 + i * 7, z + 24, w - 52 - i * 12, 3, 0.8, 'n');
    o += s.topText(x + 8, y + d - 9, z + 24, title, 10, 'iso-tx iso-tx-strong');
    return o;
  };
}
// the dry run: a gate of two posts and a beam with a check mark on its front
function gate() {
  return (s, p, z) => {
    const { x, y, w, d, h } = p;
    let o = s.box(x, y, z, 12, d, h, 'n') + s.box(x + w - 12, y, z, 12, d, h, 'n');
    o += s.box(x, y, z + h, w, d, 12, 'a');
    o += s.leftMark(x + w / 2 - 9, y + d, z + h + 11.5, 'check', 11, 'iso-mark iso-mark-on');
    return o;
  };
}
// the scheduler: a drum with a clock face on top
function clock() {
  return (s, p, z) => {
    const [cx, cy] = s.centre(p), rad = p.w / 2;
    let o = s.cyl(cx, cy, z, rad, p.h, 'a');
    const [fx, fy] = s.P(cx, cy, z + p.h);
    o += `<ellipse cx="${fx}" cy="${fy}" rx="${r(rad * 0.82 * 1.2247)}" ry="${r(rad * 0.82 * 0.7071)}" class="iso-face"/>`;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, rr = rad * 0.7; const [tx, ty] = s.P(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z + p.h); o += `<circle cx="${tx}" cy="${ty}" r="${k % 3 ? 0.9 : 1.6}" class="iso-tick"/>`; }
    const [hx, hy] = s.P(cx - rad * 0.38, cy - rad * 0.05, z + p.h), [mx, my] = s.P(cx + rad * 0.08, cy - rad * 0.55, z + p.h);
    o += `<g class="iso-hands"><path d="M${fx} ${fy}L${hx} ${hy}"/><path class="iso-hand-m" d="M${fx} ${fy}L${mx} ${my}"/></g><circle cx="${fx}" cy="${fy}" r="2" class="iso-tick"/>`;
    return o;
  };
}
// the vault: a safe with a dial and a key mark on its front
function vault() {
  return (s, p, z) => {
    const { x, y, w, d, h } = p;
    let o = s.box(x, y, z, w, d, h, 'n');
    o += s.box(x + 6, y + d, z + 6, w - 12, 1, h - 12, 'f');
    o += s.leftMark(x + w / 2 - 9, y + d + 1, z + h - 12, 'lock', 18, 'iso-mark');
    return o;
  };
}
// a channel: a block with its mark on the front-left face and its name on top
function channel(mark, name, paint = 'n', proof = '') {
  return (s, p, z) => {
    const { x, y, w, d, h } = p;
    let o = s.box(x, y, z, w, d, h, paint, p.soon);
    o += s.leftMark(x + w / 2 - 11, y + d, z + h - 9, mark, 22, p.soon ? 'iso-mark iso-mark-soon' : 'iso-mark');
    if (name) o += s.topText(x + 7, y + d - 8, z + h, name, 9, 'iso-tx iso-tx-strong');
    return o;
  };
}
// the audit log: a closed book lying on a slab
function ledger() {
  return (s, p, z) => {
    const { x, y, w, d } = p;
    let o = s.box(x, y, z, w, d, 6, 'n');
    for (let i = 0; i < 4; i++) o += s.box(x + 4, y + 4, z + 6 + i * 4, w - 8, d - 8, 4, i === 3 ? 'a' : 'n');
    o += s.topMark(x + w / 2 - 9, y + d / 2 - 9, z + 22, 'book', 18, 'iso-mark iso-mark-top');
    return o;
  };
}
// a person or an agent at a small terminal stand
function stand(mark, paint = 'n') {
  return (s, p, z) => {
    const { x, y, w, d, h } = p;
    let o = s.box(x, y, z, w, d, h, paint);
    o += s.leftMark(x + w / 2 - 10, y + d, z + h - 8, mark, 20, 'iso-mark');
    return o;
  };
}
// a phone lying on a stand, a browser window, a cloud block: the parts that are coming
function phone() {
  return (s, p, z) => {
    const { x, y, w, d, h } = p;
    let o = s.box(x, y, z, w, d, h, 'n', p.soon);
    o += s.leftMark(x + w / 2 - 9, y + d, z + h - 10, 'smartphone', 18, p.soon ? 'iso-mark iso-mark-soon' : 'iso-mark');
    return o;
  };
}

export const parts = { laptop, post, gate, clock, vault, channel, ledger, stand, phone };
