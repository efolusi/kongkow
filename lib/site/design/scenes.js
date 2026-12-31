// The kongkow pictures. One function per picture; each takes the words of one language and a layout
// ('d' desktop and tablet, 'm' phone) and returns a Scene model. Facts are from kongkow v1.2.0 (README, CHANGELOG,
// internal/cli/*.go and internal/dest/*.go at tag v1.2.0); illustrations.md has one line of fact per picture.
// The hero and the compare picture draw four of the eight channel kinds; their words say so.
import { AT } from './command-time.js';
import { VERSION } from './copy.js';
import { Scene, parts as K } from './art.js';

export const WORDS = {
  en: {
    post: 'post hello', dry: '--dry-run', sched: 'scheduler', vault: 'vault  ~/.kongkow',
    tg: 'Telegram', masto: 'Mastodon', bsky: 'Bluesky', folder: 'Folder',
    pLink: 'live link', pTg: 'link or message no.', pPath: 'file path',
    store: 'drafts  ~/.kongkow', titleArg: "'Sunset'", altArg: "'The sun over the sea'", image: 'image + alt text',
    at: `--at '${AT}'`, next: '--next-slot', slots: 'daily slots', ran: 'every 1m',
    audit: 'audit log', proofBack: 'proof back',
    agent: 'AI agent', person: 'you', json: '-o json', needs: 'NEEDS_PERSON  exit 6', cred: 'credential add',
    host: 'its own host only', other: 'any other host',
    vaultShort: '~/.kongkow', hostShort: 'own host', otherShort: 'other host',
    cli: 'command line', web: 'web app', phone: 'phone app', cloud: 'Kongkow Cloud', soon: 'Coming soon', today: 'free today',
    script: 'install.sh', brew: 'Homebrew', go: 'go install', zip: 'release archive', bin: `kongkow ${VERSION}`,
    direct: 'straight to each channel',
    hero: 'One post on your computer goes through a dry run that checks every channel, with the tokens from the vault in ~/.kongkow. The scheduler sends it at its time to its channels, here Telegram, Mastodon, Bluesky and a folder, and each channel gives back its proof: a live link, a message number or a file path.',
    writeL: 'A post written once on your computer, with a title, body lines, an image with alt text, kept as a draft in ~/.kongkow.',
    schedL: 'The scheduler on your own computer and four channel lanes with their daily slots: a post set with --at or --next-slot waits in its slot and goes out when its time comes.',
    proofL: 'The four channels each give back a proof, a live link, a message number or a file path, and every publish is written to the local audit log.',
    vaultL: 'The vault in ~/.kongkow holds each token sealed and sends it only to the host it was added for; a link to any other host is stopped.',
    agentL: 'An AI agent runs Kongkow with -o json; when it tries a command for a person only, such as adding a credential, Kongkow stops it with NEEDS_PERSON and exit 6, and the person runs it.',
    planL: 'The free command line on your computer today, and the web app, the iPhone and iPad app and Kongkow Cloud around it, each marked Coming soon.',
    dlL: `Five ways in: the install script, Homebrew, Scoop, go install and the release archive all lead to the same kongkow ${VERSION} binary on your computer.`,
    dmL: 'A direct message on Mastodon, Bluesky or a Facebook Page comes in to Kongkow on your computer, and the reply you type there goes back the same way.',
    jobsL: 'Coming soon: new openings from Glints and Jobseeker come in to Kongkow on your computer as one list, and a job you post goes out to the boards.',
    dmIn: 'DM in', reply: 'reply', boards: 'job boards', openings: 'new openings',
    directL: 'Kongkow on your computer, with its vault, sends straight to each channel, here Telegram, Mastodon, Bluesky and a folder, with no service of ours in between.',
  },
  id: {
    post: 'kiriman hello', dry: '--dry-run', sched: 'penjadwal', vault: 'brankas  ~/.kongkow',
    tg: 'Telegram', masto: 'Mastodon', bsky: 'Bluesky', folder: 'Folder',
    pLink: 'tautan langsung', pTg: 'tautan, no. pesan', pPath: 'jalur file',
    store: 'draf  ~/.kongkow', titleArg: "'Senja'", altArg: "'Matahari di atas laut'", image: 'gambar + teks alt',
    at: `--at '${AT}'`, next: '--next-slot', slots: 'slot harian', ran: 'tiap 1 menit',
    audit: 'log audit', proofBack: 'bukti kembali',
    agent: 'agen AI', person: 'Anda', json: '-o json', needs: 'NEEDS_PERSON  exit 6', cred: 'credential add',
    host: 'hanya ke host-nya', other: 'host lain',
    vaultShort: '~/.kongkow', hostShort: 'host-nya', otherShort: 'host lain',
    cli: 'command line', web: 'aplikasi web', phone: 'aplikasi ponsel', cloud: 'Kongkow Cloud', soon: 'Segera hadir', today: 'gratis hari ini',
    script: 'install.sh', brew: 'Homebrew', go: 'go install', zip: 'arsip rilis', bin: `kongkow ${VERSION}`,
    direct: 'langsung ke setiap kanal',
    hero: 'Satu kiriman di komputer Anda melewati uji coba yang memeriksa setiap kanal, dengan token dari brankas di ~/.kongkow. Penjadwal mengirimnya tepat waktu ke kanal-kanalnya, di sini Telegram, Mastodon, Bluesky, dan sebuah folder, lalu setiap kanal mengembalikan buktinya: tautan langsung, nomor pesan, atau jalur file.',
    writeL: 'Kiriman yang ditulis sekali di komputer Anda, dengan judul, isi, dan gambar berteks alternatif, disimpan sebagai draf di ~/.kongkow.',
    schedL: 'Penjadwal di komputer Anda sendiri dan empat jalur kanal dengan slot hariannya: kiriman yang diatur dengan --at atau --next-slot menunggu di slotnya dan terkirim saat waktunya tiba.',
    proofL: 'Keempat kanal masing-masing mengembalikan bukti, berupa tautan langsung, nomor pesan, atau jalur file, dan setiap pengiriman dicatat di log audit lokal.',
    vaultL: 'Brankas di ~/.kongkow menyimpan setiap token dalam keadaan tersegel dan hanya mengirimnya ke host tempat token itu ditambahkan; sambungan ke host lain dihentikan.',
    agentL: 'Agen AI menjalankan Kongkow dengan -o json; saat mencoba perintah yang khusus untuk manusia, misalnya menambah kredensial, Kongkow menghentikannya dengan NEEDS_PERSON dan exit 6, lalu Anda yang menjalankannya.',
    planL: 'Command line gratis di komputer Anda hari ini, serta aplikasi web, aplikasi iPhone dan iPad, dan Kongkow Cloud di sekitarnya, masing-masing bertanda Segera hadir.',
    dlL: `Lima jalan masuk: skrip pemasangan, Homebrew, Scoop, go install, dan arsip rilis, semuanya berujung pada biner kongkow ${VERSION} yang sama di komputer Anda.`,
    dmL: 'Pesan langsung di Mastodon, Bluesky, atau Halaman Facebook masuk ke Kongkow di komputer Anda, dan balasan yang Anda ketik di sana kembali lewat jalan yang sama.',
    jobsL: 'Segera hadir: lowongan baru dari Glints dan Jobseeker masuk ke Kongkow di komputer Anda sebagai satu daftar, dan lowongan yang Anda pasang keluar ke papan lowongan.',
    dmIn: 'pesan masuk', reply: 'balasan', boards: 'papan lowongan', openings: 'lowongan baru',
    directL: 'Kongkow di komputer Anda, dengan brankasnya, mengirim langsung ke setiap kanal, di sini Telegram, Mastodon, Bluesky, dan sebuah folder, tanpa layanan kami di tengahnya.',
  },
};

// Hero: one post, the dry run, the scheduler, the vault, four channels and the proof each gives back.
export function hero(w, lay) {
  const s = new Scene('hero', w.hero);
  const D = lay === 'd';
  if (!D) return heroPhone(w);
  s.fs = 1.25;
  // the flow rises from the post at the front to the four channels at the back; every link reaches a channel
  // from below, so the proof chips over the channels stand clear of every line
  const o = 45, g = 30;
  const clk = s.part('clock', { x: 70 + o, y: 70 + o, w: 60, d: 60, h: 34, draw: K.clock() });
  const gate = s.part('gate', { x: 70 + o, y: 205 + o + g, w: 60, d: 50, h: 46, draw: K.gate() });
  const post = s.part('post', { x: 52 + o, y: 325 + o + 2 * g, w: 96, d: 70, h: 24, draw: K.post('hello') });
  const vault = s.part('vault', { x: 255 + o, y: 205 + o + g, w: 50, d: 50, h: 46, draw: K.vault() });
  const half = 100, cw = 64;
  const spec = [['tg', 'telegram', w.tg, w.pTg, -3, 'x'], ['masto', 'mastodon', w.masto, w.pLink, -1, 'x'], ['bsky', 'bluesky', w.bsky, w.pLink, 1, 'y'], ['local', 'folder', w.folder, w.pPath, 3, 'x']];
  const ch = spec.map(([id, mark, name, proof, k, first]) => { const cx = k * half / 2, cy = -k * half / 2; const p = s.part(id, { x: cx - cw / 2, y: cy - cw / 2, w: cw, d: cw, h: 42, draw: K.channel(mark, name) }); p.proof = proof; p.first = first; return p; });
  s.link(post, gate, { delay: 1 });
  s.link(vault, gate, { delay: 1 });
  s.link(gate, clk, { delay: 2 });
  ch.forEach((c) => s.link(clk, c, { first: c.first, delay: 3 }));
  s.label(post, w.post, { rise: 50 });
  s.label(gate, w.dry, { mono: true, rise: 36 });
  s.label(clk, w.sched, { rise: 38 });
  s.label(vault, w.vault, { mono: true, rise: 34 });
  // every chip stands at least 8 units clear of the top corners of its part (test/hero-labels.test.ts)
  ch.forEach((c) => s.label(c, c.proof, { kind: 'proof', icon: c.id === 'local' ? 'folder' : 'check', rise: 46 }));
  s.fitFloor(30, 12);
  return s;
}
// The hero on a phone (round 2): the same flow, drawn smaller, so every word is at least 11 px at 390.
// The channels carry their marks and no face text; the chips name the steps.
function heroPhone(w) {
  const s = new Scene('hero', w.hero); s.fs = HERO_FS;
  const clk = s.part('clock', { x: 0, y: 0, w: 60, d: 60, h: 34, draw: K.clock() });
  const post = s.part('post', { x: -18, y: 150, w: 96, d: 70, h: 24, draw: K.post('') });
  const cw = 56, half = 84;
  const spec = [['tg', 'telegram', -3, 'x'], ['masto', 'mastodon', -1, 'y'], ['bsky', 'bluesky', 1, 'y'], ['local', 'folder', 3, 'x']];
  const ch = spec.map(([id, mark, k, first]) => { const cx = 30 + k * half / 2, cy = -150 - k * half / 2; const p = s.part(id, { x: cx - cw / 2, y: cy - cw / 2, w: cw, d: cw, h: 38, draw: K.channel(mark, '') }); p.first = first; return p; });
  s.link(post, clk, { delay: 1 });
  ch.forEach((c) => s.link(clk, c, { first: c.first, delay: 2 }));
  s.label(post, w.post, { rise: 42, dx: -75 });
  ch.forEach((c) => s.label(c, '', { kind: 'proof', icon: c.id === 'local' ? 'folder' : 'check', rise: 36 }));
  s.fitFloor(16, 8);
  return s;
}
export let HERO_FS = 2.4;

// Write once: an image with its alt text and the post, written on the laptop, kept as a draft in ~/.kongkow.
export function write(w, lay) {
  const s = new Scene('write', w.writeL); s.fs = lay === 'm' ? 1.6 : 1.15;
  const lap = s.part('laptop', { x: 250, y: -2, w: 160, d: 84, h: 66, draw: K.laptop([["$ kongkow post create hello", 'iso-code iso-code-strong'], ["  --title " + w.titleArg, 'iso-code'], ["  --media sunset.jpg", 'iso-code'], ["  --alt " + w.altArg, 'iso-code']]) });
  const img = s.part('image', { x: -80, y: 12, w: 64, d: 56, h: 30, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n') + sc.leftMark(p.x + p.w / 2 - 11, p.y + p.d, z + p.h - 6, 'image', 22) });
  const post = s.part('post', { x: 82, y: 5, w: 96, d: 70, h: 24, draw: K.post('hello') });
  const store = s.part('store', { x: 100, y: lay === 'm' ? 240 : 190, w: 60, d: 60, h: 46, draw: (sc, p, z) => { const [cx, cy] = sc.centre(p); return sc.cyl(cx, cy, z, 30, 18, 'n') + sc.cyl(cx, cy, z + 18, 30, 18, 'n') + sc.cyl(cx, cy, z + 36, 30, 10, 'a'); } });
  s.link(lap, post); s.link(img, post); s.link(post, store, { delay: 1 });
  s.label(img, w.image, { rise: 26 }); s.label(post, w.post, { rise: 34 }); s.label(store, w.store, { mono: true, rise: 26 });
  s.fitFloor(26); return s;
}
// At its time: items wait in their slots; the scheduler on this computer sends each when it is due.
export function schedule(w, lay) {
  const s = new Scene('schedule', w.schedL); s.fs = lay === 'm' ? 1.6 : 1.15;
  const item = (id, x, y, time, on) => s.part(id, { x, y, w: 84, d: 52, h: 14, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, on ? 'a' : 'n') + sc.topText(p.x + 8, p.y + 22, z + p.h, time, 13, 'iso-tx iso-tx-strong iso-tx-mono') + sc.topText(p.x + 8, p.y + 44, z + p.h, 'hello → tg', 7.5, 'iso-tx') });
  const st = lay === 'm' ? 150 : 135; const a = item('i1', 0, 0, '09:00', true), b = item('i2', st, 0, '12:30', false), c = item('i3', 2 * st, 0, '18:00', false);
  const clk = s.part('clock', { x: st + 12, y: lay === 'm' ? 235 : 185, w: 60, d: 60, h: 40, draw: K.clock() });
  const tg = s.part('tg', { x: st + 10, y: lay === 'm' ? 420 : 335, w: 64, d: 64, h: 42, draw: K.channel('telegram', w.tg) });
  s.link(a, clk, { first: 'y', delay: 0 }); s.link(b, clk, { first: 'y', delay: 0 }); s.link(c, clk, { first: 'y', delay: 0 }); s.link(clk, tg, { delay: 1 });
  s.label(a, w.at, { mono: true, rise: 30 }); s.label(c, w.next, { mono: true, rise: 30, dx: 40 }); s.label(clk, w.ran, { rise: 30, icon: 'clock', dx: lay === 'm' ? 35 : 30 });
  s.label(tg, w.pLink, { kind: 'proof', icon: 'check', rise: 24 });
  s.fitFloor(26); return s;
}
// The vault: each token sealed, sent only to the host it was added for.
export function vault(w, lay) {
  if (lay === 'm') return vaultPhone(w);
  const s = new Scene('vault', w.vaultL); s.fs = 1.15;
  const v = s.part('vault', { x: 0, y: 40, w: 80, d: 80, h: 70, draw: K.vault() });
  const m = s.part('masto', { x: 220, y: 48, w: 64, d: 64, h: 42, draw: K.channel('mastodon', w.masto) });
  const M = 0;
  const stop = s.part('stop', { x: 25, y: 240 + M, w: 30, d: 30, h: 44, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n') + sc.box(p.x - 4, p.y - 4, z + p.h, p.w + 8, p.d + 8, 8, 'stop') });
  const other = s.part('other', { x: 8, y: 340 + M, w: 64, d: 64, h: 42, soon: true, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n', true) + sc.leftMark(p.x + p.w / 2 - 11, p.y + p.d, z + p.h - 9, 'globe', 22, 'iso-mark iso-mark-soon') });
  s.link(v, m, { delay: 0 }); s.link(v, stop, { flow: false });
  s.label(v, w.vault, { mono: true, rise: 28 }); s.label(m, w.host, { kind: 'proof', icon: 'check', rise: 24 });
  s.label(stop, w.other, { kind: 'stop', icon: 'stop', rise: 26, dx: -30 });
  s.fitFloor(26); return s;
}
// The vault on a phone (build, 2026-12-24): the same three parts drawn closer, the channel with its mark only and
// shorter chips, so every word is at least 11 px at 390 (the chief's fix 7).
function vaultPhone(w) {
  const s = new Scene('vault', w.vaultL); s.fs = VAULT_FS;
  const v = s.part('vault', { x: 0, y: 30, w: 80, d: 80, h: 70, draw: K.vault() });
  const m = s.part('masto', { x: 170, y: 38, w: 64, d: 64, h: 42, draw: K.channel('mastodon', '') });
  const stop = s.part('stop', { x: 25, y: 220, w: 30, d: 30, h: 44, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n') + sc.box(p.x - 4, p.y - 4, z + p.h, p.w + 8, p.d + 8, 8, 'stop') });
  s.part('other', { x: 8, y: 310, w: 64, d: 64, h: 42, soon: true, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n', true) + sc.leftMark(p.x + p.w / 2 - 11, p.y + p.d, z + p.h - 9, 'globe', 22, 'iso-mark iso-mark-soon') });
  s.link(v, m, { delay: 0 }); s.link(v, stop, { flow: false });
  s.label(v, w.vaultShort, { mono: true, rise: 24 }); s.label(m, w.hostShort, { kind: 'proof', icon: 'check', rise: 20, dx: 20 });
  s.label(stop, w.otherShort, { kind: 'stop', icon: 'stop', rise: 22, dx: VAULT_DX });
  s.fitFloor(20); return s;
}
// The agent: it runs kongkow with -o json; a command for a person only stops it with NEEDS_PERSON, exit 6.
export function agent(w, lay) {
  const s = new Scene('agent', w.agentL); s.fs = lay === 'm' ? 1.6 : 1.15;
  const a = s.part('agent', { x: -150, y: 10, w: 64, d: 64, h: 50, draw: K.stand('bot', 'a') });
  const k = s.part('kongkow', { x: 20, y: -10, w: 130, d: 84, h: 62, draw: K.laptop([['$ kongkow post publish', 'iso-code iso-code-strong'], ['  hello --to local -o json', 'iso-code'], ['{"ok":true,"command":', 'iso-code']]) });
  const M = lay === 'm' ? 50 : 0;
  const stop = s.part('stop', { x: -133, y: 200 + M, w: 30, d: 30, h: 44, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n') + sc.box(p.x - 4, p.y - 4, z + p.h, p.w + 8, p.d + 8, 8, 'stop') });
  const cred = s.part('cred', { x: 20, y: 200 + M, w: 84, d: 50, h: 16, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n') + sc.topMark(p.x + 30, p.y + 13, z + p.h, 'key', 24) });
  const u = s.part('person', { x: 200, y: 193 + M, w: 64, d: 64, h: 50, draw: K.stand('user', 'n') });
  s.link(a, k, { delay: 0 }); s.link(a, stop, { flow: false }); s.link(u, cred, { delay: 1 });
  s.label(a, w.agent, { rise: 26, icon: 'bot' }); s.label(stop, w.needs, { kind: 'stop', mono: true, icon: 'stop', rise: 22, dx: -50 });
  s.label(cred, w.cred, { mono: true, rise: 20 }); s.label(u, w.person, { rise: 26, icon: 'user' });
  s.fitFloor(26); return s;
}
// The whole plan: the command line today; the web app, the phone app and kongkow Cloud are coming.
export function plan(w, lay) {
  const s = new Scene('plan', w.planL); s.fs = lay === 'm' ? 1.6 : 1.15;
  const cli = s.part('cli', { x: 0, y: 0, w: 140, d: 84, h: 62, draw: K.laptop([['$ kongkow version', 'iso-code iso-code-strong'], [VERSION, 'iso-code']]) });
  const web = s.part('web', { x: 250, y: 12, w: 80, d: 60, h: 46, soon: true, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n', true) + sc.leftMark(p.x + p.w / 2 - 12, p.y + p.d, z + p.h - 10, 'globe', 24, 'iso-mark iso-mark-soon') });
  const ph = s.part('phone', { x: 28, y: lay === 'm' ? 240 : 190, w: 84, d: 50, h: 46, soon: true, draw: K.phone() });
  const cl = s.part('cloud', { x: 250, y: lay === 'm' ? -200 : -170, w: 80, d: 70, h: 46, soon: true, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n', true) + sc.leftMark(p.x + p.w / 2 - 12, p.y + p.d, z + p.h - 10, 'cloud', 24, 'iso-mark iso-mark-soon') });
  s.link(cli, web, { soon: true }); s.link(cli, ph, { soon: true }); s.link(cli, cl, { soon: true, first: 'y' });
  [[web, w.web], [ph, w.phone], [cl, w.cloud]].forEach(([p, n]) => { const f = p.draw; p.draw = (sc, q, z) => f(sc, q, z) + sc.topText(q.x + 8, q.y + q.d - 9, z + q.h, n, 9.5, 'iso-tx iso-tx-strong iso-tx-soon'); });
  s.label(cli, w.today, { kind: 'proof', icon: 'check', rise: 22, at: [70, -2, 70] }); s.label(web, w.soon, { soon: true, rise: 24 });
  s.label(ph, w.soon, { soon: true, rise: 24 }); s.label(cl, w.soon, { soon: true, rise: 24 });
  s.fitFloor(26); return s;
}
// Four ways in, one binary.
export function download(w, lay) {
  const s = new Scene('download', w.dlL);
  const M = lay === 'm';
  s.fs = M ? DL_FS : 1.15;
  // five routes in a row at the back, one binary in front; on a phone the routes carry their marks only
  const sp = M ? DL_SP : 150, rw = M ? 70 : 110;
  const route = (id, i, name, mark) => s.part(id, { x: i * sp, y: 0, w: rw, d: 56, h: 16, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'n') + sc.topMark(p.x + 8, p.y + 16, z + p.h, mark, 22) + (M ? '' : sc.topText(p.x + 36, p.y + 34, z + p.h, name, 10, 'iso-tx iso-tx-strong')) });
  const rs = [route('script', 0, w.script, 'terminal'), route('brew', 1, w.brew, 'pkg'), route('scoop', 2, 'Scoop', 'pkg'), route('go', 3, w.go, 'code'), route('zip', 4, w.zip, 'archive')];
  const mid = 2 * sp + rw / 2;
  const bin = s.part('bin', { x: mid - 40, y: M ? DL_Y : 200, w: 80, d: 80, h: 50, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'a') + sc.leftMark(p.x + p.w / 2 - 13, p.y + p.d, z + p.h - 10, 'terminal', 26, 'iso-mark iso-mark-on') + (M ? '' : sc.topText(p.x + 8, p.y + p.d - 10, z + p.h, 'kongkow', 11, 'iso-tx iso-tx-strong iso-tx-mono')) });
  rs.forEach((r) => s.link(r, bin, { first: 'y', delay: 0 }));
  if (!M) s.label(bin, w.bin, { kind: 'proof', icon: 'check', mono: true, rise: 24, dx: DL_DX });
  s.fitFloor(26); return s;
}
export let DL_FS = 2.2, DL_SP = 110, DL_Y = 200, DL_DX = 0;
// Straight to each channel: no service of ours in between.
export function direct(w, lay) {
  if (lay === 'm') return directPhone(w);
  const s = new Scene('direct', w.directL); s.fs = 1.25;
  const D = lay === 'd';
  const k = s.part('kongkow', { x: 105, y: 105, w: 80, d: 80, h: 50, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'a') + sc.leftMark(p.x + p.w / 2 - 13, p.y + p.d, z + p.h - 10, 'terminal', 26, 'iso-mark iso-mark-on') + sc.topText(p.x + 8, p.y + p.d - 10, z + p.h, 'kongkow', 11, 'iso-tx iso-tx-strong iso-tx-mono') });
  const v = s.part('vault', { x: 120, y: lay === 'm' ? 350 : 310, w: 50, d: 50, h: 46, draw: K.vault() });
  const half = D ? 100 : 87, cw = 64;
  const spec = [['tg', 'telegram', w.tg, -3, 'x'], ['masto', 'mastodon', w.masto, -1, 'x'], ['bsky', 'bluesky', w.bsky, 1, 'y'], ['local', 'folder', w.folder, 3, 'x']];
  const ch = spec.map(([id, mark, name, kk, first]) => { const cx = kk * half / 2, cy = -kk * half / 2; const p = s.part(id, { x: cx - cw / 2, y: cy - cw / 2, w: cw, d: cw, h: 42, draw: K.channel(mark, name) }); p.first = first; return p; });
  s.link(v, k); ch.forEach((c) => s.link(k, c, { first: c.first, delay: 1 }));
  s.label(v, w.vault, { mono: true, rise: 24 });
  s.fitFloor(26); return s;
}
// Straight to each channel, on a phone (build, 2026-12-24): marks only on the parts, one chip, every word at least
// 11 px at 390 (the chief's fix 7).
function directPhone(w) {
  const s = new Scene('direct', w.directL); s.fs = DIRECT_FS;
  const k = s.part('kongkow', { x: 90, y: 90, w: 70, d: 70, h: 44, draw: (sc, p, z) => sc.box(p.x, p.y, z, p.w, p.d, p.h, 'a') + sc.leftMark(p.x + p.w / 2 - 12, p.y + p.d, z + p.h - 9, 'terminal', 24, 'iso-mark iso-mark-on') });
  const v = s.part('vault', { x: 100, y: 280, w: 50, d: 50, h: 46, draw: K.vault() });
  const half = 80, cw = 56;
  const spec = [['tg', 'telegram', -3, 'x'], ['masto', 'mastodon', -1, 'x'], ['bsky', 'bluesky', 1, 'y'], ['local', 'folder', 3, 'x']];
  const ch = spec.map(([id, mark, kk, first]) => { const cx = kk * half / 2, cy = -kk * half / 2; const p = s.part(id, { x: cx - cw / 2, y: cy - cw / 2, w: cw, d: cw, h: 38, draw: K.channel(mark, '') }); p.first = first; return p; });
  s.link(v, k); ch.forEach((c) => s.link(k, c, { first: c.first, delay: 1 }));
  s.label(v, w.vaultShort, { mono: true, rise: 22 });
  s.fitFloor(20); return s;
}
export let DIRECT_FS = 2.2;

// A direct message comes in from a network and the reply goes back, typed in kongkow (v1.2.0: Mastodon, Bluesky,
// a Facebook Page and Instagram have direct messages; three of them are drawn, in the places of the first design).
export function dm(w, lay) {
  const s = new Scene('dm', w.dmL); const M = lay === 'm'; s.fs = M ? DM_FS : 1.15;
  const k = s.part('kongkow', { x: 0, y: 0, w: 130, d: 84, h: 62, draw: K.laptop([]) });
  const sp = M ? DM_SP : 120;
  const nets = [['masto', 'mastodon'], ['bsky', 'bluesky'], ['fb', 'facebook']].map(([id, mark], i) => s.part(id, { x: DM_X, y: -10 + i * sp, w: 64, d: 64, h: 42, draw: K.channel(mark, '') }));
  nets.forEach((n) => s.link(n, k, { first: 'x' }));
  s.label(nets[0], w.dmIn, { rise: 22 });
  s.label(k, w.reply, { rise: LAP_RISE, dx: DM_KDX });
  s.fitFloor(26); return s;
}
// Coming soon: new openings from the job boards come in to kongkow as one list.
export function jobs(w, lay) {
  const s = new Scene('jobs', w.jobsL); const M = lay === 'm'; s.fs = M ? DM_FS : 1.15;
  const k = s.part('kongkow', { x: 0, y: 0, w: 130, d: 84, h: 62, soon: true, draw: K.laptop([]) });
  const sp = M ? JOB_SP : 140;
  const boards = [0, 1].map((i) => s.part('b' + i, { x: DM_X, y: 0 + i * sp, w: 64, d: 64, h: 42, soon: true, draw: K.stand('briefcase', 'n') }));
  boards.forEach((b) => s.link(b, k, { soon: true, first: 'x' }));
  s.label(boards[0], 'Glints', { soon: true, rise: 22 }); s.label(boards[1], 'Jobseeker', { soon: true, rise: 22, dx: JOB_DX });
  s.label(k, w.soon, { soon: true, rise: LAP_RISE });
  s.fitFloor(26); return s;
}
export let VAULT_FS = 1.8, VAULT_DX = -40;
export let LAP_RISE = 80;
export let JOB_SP = 190, JOB_DX = 0;
export let DM_FS = 2.2, DM_SP = 90, DM_X = -260, DM_KDX = 0;

export const SCENES = { hero, write, schedule, vault, agent, plan, download, direct, dm, jobs };
