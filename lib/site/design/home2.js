import { AT } from './command-time.js';
import { CAVEAT, CLI_POINTS, UNPROVEN, VERSION } from './copy.js';
// The home page and the pricing page.
// Facts: sgnd/kongkow tag v1.2.0 (CHANGELOG "## v1.2.0", README; internal/dest: social.go and media.go for the
// networks and their images, chain.go, feed.go, comments.go, messages.go; internal/cli/messages.go for the text of
// `messages` and `reply`). X and the job boards are marked Coming soon.
// a count with its English plural form, for the Coming soon label
const count = (n, word) => `${n} ${new Intl.PluralRules('en').select(n) === 'one' ? word : `${word}s`}`;
// Meridian parts named in class names (mr-*) are rendered here as static stand-ins with Meridian 2.21.0 tokens.

export const R2 = {
  en: {
    hero: {
      h1: 'Draft, schedule and publish your posts from the command line.',
      sub: `Write a post once. Kongkow sends it to seven networks and a folder, now or at the time you set, and gives back each link. Four of these channels have ${UNPROVEN.en}.`,
      fact: 'Free and open source, AGPL-3.0. One file, no account.',
      cta1: 'Install Kongkow', cta2: 'Read the docs',
    },
    grid: {
      title: 'Where your posts go',
      lede: `Eight channel kinds ship in ${VERSION}. ${CAVEAT.en} X and more job boards follow.`,
      available: 'Available', soon: 'Coming soon',
      soonGroup: (nets, boards) => `Coming soon: ${count(nets, 'network')} and ${count(boards, 'job board')}`,
      groups: [
        { name: 'Social networks', icon: 'message-square', items: [
          ['Telegram', 1, 'A bot posts to your chat or channel.'],
          ['Mastodon', 1, 'Any instance over https, up to four images.'],
          ['Bluesky', 1, 'Accounts on bsky.social, with an app password and up to four images.'],
          ['Threads', 1, 'Your profile through your own Meta app, up to four images fetched from a public https folder you host.'],
          ['LinkedIn', 1, 'Your own profile through your own LinkedIn app, up to four images.'],
          ['Facebook', 1, 'A Page you manage, through your own Meta app, up to four images.'],
          ['Instagram', 1, 'A professional account through your own Meta app. Every post needs one to four JPEG images, fetched from a public https folder you host.'],
          ['X', 0]] },
        { name: 'Job boards', icon: 'list-todo', items: [['Glints', 0], ['Jobseeker', 0], ['More job boards', 0, null, true]] },
        { name: 'Files', icon: 'folder', items: [['Folder', 1, 'Each post as a Markdown file on your disk.', false, 'folder']] },
      ],
    },
    thread: {
      title: 'One post. Four channels. One check first.',
      body: `Add each channel once, with its credential already in the vault. The dry run checks the text, the images and each credential, and sends nothing. The post is then scheduled, and the scheduler on your computer sends it at its time. Kongkow ${VERSION} prints lines like these; IDs and times differ on your machine.`,
      you: 'You', kk: 'Kongkow',
      msgs: [
        ['c', 'kongkow channel telegram add tg --chat CHAT_ID --credential tg_bot', 'kongkow channel mastodon add masto --server https://mastodon.social --credential masto', 'kongkow channel bluesky add bsky --credential bsky', 'kongkow channel file add local --dir ~/kongkow-out'],
        ['c', "kongkow post create hello --title 'Sunset' --body 'Hello from kongkow'"],
        ['o', 'action: created'],
        ['c', 'kongkow post publish hello --to tg,masto,bsky,local --dry-run'],
        ['o', 'Dry run: nothing was changed'],
        ['o', 'hello → tg  would_publish', 'hello → masto  would_publish', 'hello → bsky  would_publish', 'hello → local  would_publish'],
        ['c', `kongkow post publish hello --to tg,masto,bsky,local --at '${AT}'`],
        ['o', `hello → tg  scheduled  sch_3f9c2a71d0be  ${AT}`, `hello → masto  scheduled  sch_8d04be2c917a  ${AT}`, `hello → bsky  scheduled  sch_c51e7f3a0d62  ${AT}`, `hello → local  scheduled  sch_6a2d9b14e8f0  ${AT}`],
      ],
      side: [
        ['clock', 'Send later', `--at '${AT}'`],
        ['calendar', 'Next free slot', '--next-slot'],
        ['play', 'Run the scheduler', 'kongkow schedule start'],
      ],
    },
    number: { n: 8, line: 'channel kinds from one command today: Telegram, Mastodon, Bluesky, Threads, LinkedIn, Facebook, Instagram and a folder.', note: CAVEAT.en, label: 'channel kinds' },
    matrix: {
      title: 'What works on which channel',
      lede: `What each channel does in ${VERSION}. ${CAVEAT.en} On Mastodon and Bluesky, thread chains, the feed, comments and direct messages have been tested against fake servers only. Comments on Threads, Facebook and Instagram wait for a permission from Meta.`,
      caption: 'Capabilities by channel',
      groups: [['Available', 8], ['Coming soon: social networks', 1], ['Coming soon: job boards', 2]],
      // the folded matrix: one column per unbuilt group, named in this order (groups[1..])
      folds: ['Social networks', 'Job boards'],
      cols: ['Telegram', 'Mastodon', 'Bluesky', 'Threads', 'LinkedIn', 'Facebook', 'Instagram', 'Folder', 'X', 'Glints', 'Jobseeker'],
      rows: ['Post', 'Schedule', 'Thread chain', 'Read the feed', 'Read and answer comments', 'Read DMs', 'Reply to DMs', 'Check jobs'],
      yes: 'Works', soon: 'Coming soon', na: 'Not for this channel',
      hint: 'Scroll sideways to see every channel.',
    },
    dm: {
      badge: 'Available', title: 'Answer a DM without leaving the terminal',
      body: 'Read the direct messages on Mastodon, Bluesky, a Facebook Page and Instagram, and reply from Kongkow, you or your agent, under the same rules as a post. On Facebook and Instagram a reply goes out only within 24 hours of the person’s last message. On every network these calls have been tested against fake servers only.',
      term: { head: 'Direct messages', lines: dmLines('Is the meetup still on Friday?', 'Yes, at 19:00 as usual.') },
    },
    jobs: {
      badge: 'Coming soon', title: 'Post a job and read the listings',
      body: 'Glints and Jobseeker first: post an opening to a job board and check new listings from the same command line.',
      term: { head: 'New openings', lines: [['o', 'Glints     Backend engineer   Jakarta'], ['o', 'Jobseeker  Product designer   Remote'], ['o', 'Glints     Data analyst       Bandung'], ['o', 'Jobseeker  Support lead       Surabaya']] },
      cards: [['Glints', 'Post an opening, read new listings'], ['Jobseeker', 'Post an opening, read new listings'], ['More job boards', 'More boards follow']],
    },
    keys: {
      title: 'Your tokens stay on your computer',
      points: [
        ['lock', 'Tokens live in an encrypted vault in `~/.kongkow`.'],
        ['key', 'By default the vault key is a file beside it, so keep no real token here on a computer where an AI agent runs as your user.'],
        ['eye-off', 'No Kongkow command prints a stored token.'],
        ['shield-check', '`--dry-run` first, then publish.'],
        ['list-todo', 'A record of every publish and change: `kongkow audit list`.'],
        ['bot', 'Text for you, JSON for an agent with `-o json`.'],
        ['badge-check', 'Kongkow knows an AI agent only by the variables its tool sets: a program that leaves them out counts as a person.'],
        ['refresh-cw', 'When the answer to a send is lost, a publish within 24 hours checks first whether the post is live, the scheduler only checks, and a person decides where Kongkow cannot tell.'],
      ],
    },
    close: { line: 'Your next post is one command away.', cta1: 'Install Kongkow', cta2: 'See pricing' },
    pricing: {
      kicker: 'Pricing', h1: 'The command line is free.', fig: 'Free', figNote: `AGPL-3.0, every feature of ${VERSION}`,
      lede: 'Everything Kongkow does today is in the open-source command line, with no account and no limit.',
      cliTitle: 'Kongkow command line', cliTag: 'Available now',
      cliPoints: CLI_POINTS.en,
      soonTitle: 'Around the command line',
      soon: [['monitor', 'Web app', 'Write, schedule and check your posts in the browser, for free.'], ['smartphone', 'iPhone and iPad app', 'Write, schedule and check your posts on iPhone and iPad, for free.'], ['cloud', 'Kongkow Cloud', 'The paid plan: your schedule runs while your computer is off.']],
    },
  },
  id: {
    hero: {
      h1: 'Tulis, jadwalkan, dan kirim kiriman Anda dari command line.',
      sub: `Tulis satu kiriman. Kongkow mengirimnya ke tujuh jaringan dan sebuah folder, sekarang atau pada waktu yang Anda pilih, lalu mengembalikan setiap tautannya. Empat kanal di antaranya ${UNPROVEN.id}.`,
      fact: 'Gratis dan sumber terbuka, AGPL-3.0. Satu file, tanpa akun.',
      cta1: 'Pasang Kongkow', cta2: 'Baca dokumentasi',
    },
    grid: {
      title: 'Ke mana kiriman Anda pergi',
      lede: `Delapan jenis kanal hadir di ${VERSION}. ${CAVEAT.id} X dan papan lowongan lain menyusul.`,
      available: 'Tersedia', soon: 'Segera hadir',
      soonGroup: (nets, boards) => `Segera hadir: ${nets} media sosial dan ${boards} papan lowongan`,
      groups: [
        { name: 'Media sosial', icon: 'message-square', items: [
          ['Telegram', 1, 'Bot mengirim ke obrolan atau kanal Anda.'],
          ['Mastodon', 1, 'Instans mana pun lewat https, hingga empat gambar.'],
          ['Bluesky', 1, 'Akun di bsky.social, dengan kata sandi aplikasi dan hingga empat gambar.'],
          ['Threads', 1, 'Profil Anda lewat aplikasi Meta milik Anda sendiri, hingga empat gambar yang diambil dari folder https publik milik Anda.'],
          ['LinkedIn', 1, 'Profil Anda sendiri lewat aplikasi LinkedIn milik Anda sendiri, hingga empat gambar.'],
          ['Facebook', 1, 'Halaman Facebook yang Anda kelola, lewat aplikasi Meta milik Anda sendiri, hingga empat gambar.'],
          ['Instagram', 1, 'Akun profesional lewat aplikasi Meta milik Anda sendiri. Setiap kiriman wajib membawa satu sampai empat gambar JPEG yang diambil dari folder https publik milik Anda.'],
          ['X', 0]] },
        { name: 'Papan lowongan', icon: 'list-todo', items: [['Glints', 0], ['Jobseeker', 0], ['Papan lowongan lainnya', 0, null, true]] },
        { name: 'File', icon: 'folder', items: [['Folder', 1, 'Setiap kiriman jadi file Markdown di disk Anda.', false, 'folder']] },
      ],
    },
    thread: {
      title: 'Satu kiriman. Empat kanal. Satu pemeriksaan dulu.',
      body: `Tambahkan setiap kanal sekali, dengan kredensialnya yang sudah ada di brankas. Uji coba memeriksa teks, gambar, dan setiap kredensial, tanpa mengirim apa pun. Lalu kiriman dijadwalkan, dan penjadwal di komputer Anda mengirimnya tepat waktu. Kongkow ${VERSION} mencetak baris seperti ini; ID dan waktunya berbeda di mesin Anda.`,
      you: 'Anda', kk: 'Kongkow',
      msgs: null,
      side: [
        ['clock', 'Kirim nanti', `--at '${AT}'`],
        ['calendar', 'Slot kosong berikutnya', '--next-slot'],
        ['play', 'Jalankan penjadwal', 'kongkow schedule start'],
      ],
    },
    number: { n: 8, line: 'jenis kanal dari satu perintah hari ini: Telegram, Mastodon, Bluesky, Threads, LinkedIn, Facebook, Instagram, dan folder.', note: CAVEAT.id, label: 'jenis kanal' },
    matrix: {
      title: 'Apa yang berjalan di kanal mana',
      lede: `Yang dikerjakan setiap kanal di ${VERSION}. ${CAVEAT.id} Di Mastodon dan Bluesky, utas, linimasa, komentar, dan pesan langsung hanya diuji dengan server tiruan. Komentar di Threads, Facebook, dan Instagram menunggu izin dari Meta.`,
      caption: 'Kemampuan per kanal',
      groups: [['Tersedia', 8], ['Segera hadir: media sosial', 1], ['Segera hadir: papan lowongan', 2]],
      folds: ['Media sosial', 'Papan lowongan'],
      cols: null,
      rows: ['Kirim', 'Jadwalkan', 'Kirim sebagai utas', 'Baca linimasa', 'Baca dan balas komentar', 'Baca pesan langsung', 'Balas pesan langsung', 'Cek lowongan'],
      yes: 'Berjalan', soon: 'Segera hadir', na: 'Tidak untuk kanal ini',
      hint: 'Geser ke samping untuk melihat semua kanal.',
    },
    dm: {
      badge: 'Tersedia', title: 'Balas pesan langsung tanpa meninggalkan terminal',
      body: 'Baca pesan langsung di Mastodon, Bluesky, Halaman Facebook, dan Instagram, lalu balas dari Kongkow, oleh Anda atau agen Anda, dengan aturan yang sama seperti kiriman. Di Facebook dan Instagram, balasan hanya terkirim dalam 24 jam sejak pesan terakhir orang itu. Di setiap jaringan, panggilan ini hanya diuji dengan server tiruan.',
      term: { head: 'Pesan langsung', lines: dmLines('Acara kumpul hari Jumat jadi?', 'Jadi, pukul 19.00.') },
    },
    jobs: {
      badge: 'Segera hadir', title: 'Pasang lowongan dan baca daftar lowongan',
      body: 'Glints dan Jobseeker lebih dulu: pasang lowongan ke papan lowongan dan cek lowongan baru dari command line yang sama.',
      term: { head: 'Lowongan baru', lines: [['o', 'Glints     Backend engineer   Jakarta'], ['o', 'Jobseeker  Product designer   Remote'], ['o', 'Glints     Data analyst       Bandung'], ['o', 'Jobseeker  Support lead       Surabaya']] },
      cards: [['Glints', 'Pasang lowongan, baca lowongan baru'], ['Jobseeker', 'Pasang lowongan, baca lowongan baru'], ['Papan lowongan lainnya', 'Papan lain menyusul']],
    },
    keys: {
      title: 'Token Anda tetap di komputer Anda',
      points: [
        ['lock', 'Token tersimpan di brankas terenkripsi di `~/.kongkow`.'],
        ['key', 'Secara bawaan, kunci brankas berupa file di sampingnya, jadi jangan simpan token asli di sini pada komputer tempat agen AI berjalan sebagai pengguna Anda.'],
        ['eye-off', 'Tidak ada perintah Kongkow yang mencetak token tersimpan.'],
        ['shield-check', '`--dry-run` dulu, lalu kirim.'],
        ['list-todo', 'Catatan setiap pengiriman dan perubahan: `kongkow audit list`.'],
        ['bot', 'Teks untuk Anda, JSON untuk agen dengan `-o json`.'],
        ['badge-check', 'Kongkow mengenali agen AI hanya dari variabel yang diatur oleh alatnya: program tanpa variabel itu dianggap manusia.'],
        ['refresh-cw', 'Saat jawaban sebuah pengiriman hilang, pengiriman ulang dalam 24 jam lebih dulu memeriksa apakah kiriman itu sudah tayang, penjadwal hanya memeriksa, dan manusia yang memutuskan jika Kongkow tidak bisa memastikannya.'],
      ],
    },
    close: { line: 'Kiriman berikutnya tinggal satu perintah.', cta1: 'Pasang Kongkow', cta2: 'Lihat harga' },
    pricing: {
      kicker: 'Harga', h1: 'Command line-nya gratis.', fig: 'Gratis', figNote: `AGPL-3.0, semua fitur ${VERSION}`,
      lede: 'Semua yang dilakukan Kongkow hari ini ada di command line sumber terbuka, tanpa akun dan tanpa batas.',
      cliTitle: 'Command line Kongkow', cliTag: 'Tersedia sekarang',
      cliPoints: CLI_POINTS.id,
      soonTitle: 'Di sekitar command line',
      soon: [['monitor', 'Aplikasi web', 'Tulis, jadwalkan, dan periksa kiriman Anda di browser, gratis.'], ['smartphone', 'Aplikasi iPhone dan iPad', 'Tulis, jadwalkan, dan periksa kiriman Anda di iPhone dan iPad, gratis.'], ['cloud', 'Kongkow Cloud', 'Paket berbayar: jadwal Anda tetap berjalan saat komputer mati.']],
    },
  },
};
// the CLI prints English; the Indonesian page shows the same real output
R2.id.thread.msgs = R2.en.thread.msgs;
R2.id.matrix.cols = R2.en.matrix.cols;

// What each column does in v1.2.0, one letter per row of matrix.rows (y works, s Coming soon, n not for this
// channel), in the order of matrix.cols. Post and Schedule: every available kind (internal/dest/social.go).
// Thread chain: Bluesky, Mastodon and Threads only (docs/design/thread-chains.md: any other channel is USAGE).
// Feed: dest.HasFeed. Comments: dest.HasComments (Mastodon, Bluesky); Threads, Facebook and Instagram wait for a
// permission from Meta (CHANGELOG), LinkedIn, Telegram and a folder have none (comments.go, CommentsWait).
// Direct messages: dest.HasMessages; a Telegram bot has no feed and no direct messages (docs/design/read-feed.md,
// docs/design/direct-messages.md). X and the job boards are Coming soon where the plan has them.
const CAN = [
  'yynnnnnn', // Telegram
  'yyyyyyyn', // Mastodon
  'yyyyyyyn', // Bluesky
  'yyynsnnn', // Threads
  'yynnnnnn', // LinkedIn
  'yynysyyn', // Facebook
  'yynysyyn', // Instagram
  'yynnnnnn', // Folder
  'sssssssn', // X
  'snnnnnns', // Glints: post an opening, check jobs
  'snnnnnns', // Jobseeker
];
const KIND = { y: 'yes', s: 'soon', n: 'na' };
export function cell(row, col) {
  return KIND[CAN[col][row]];
}

// The lines of `kongkow channel mastodon messages` and `reply` in text mode, as v1.2.0 prints them
// (internal/cli/messages.go: conversationsResult.Text and replyResult.Text). Names carry an at sign
// (internal/dest/feed.go, handle); a person's own text stands on rows that start with "  | " (internal/out/lines.go,
// Content); a Mastodon page that is not empty ends with its cursor, the ID of its last conversation; a Mastodon reply
// names who it went to. The reply's "link:" line, which v1.2.0 prints only when the network returns a link, is left
// out: the site shows no made-up post link (test/site-walk.test.ts). Bluesky would need no cut, as it returns no
// link, but its conversation, time and reply lines cannot fit a phone: a full handle such as @name.bsky.social and a
// conversation ID make them 45 to 60 characters. A long command goes on over three lines, as a shell takes it; every
// line fits a phone (at most 41 characters). test/site-pages.test.ts holds each line to these forms.
export function dmLines(said, answer) {
  return [
    ['c', '$ kongkow channel mastodon messages masto'],
    ['o', 'masto  1 conversation'],
    ['o', ''],
    ['o', 'conversation 113702  with @ana  unread 1'],
    ['o', '@ana  2026-12-30T08:12:44.000Z'],
    ['o', `  | ${said}`],
    ['o', ''],
    ['o', 'older conversations: --cursor 113702'],
    ['c', '$ kongkow channel mastodon reply masto \\'],
    ['c', '    --conversation 113702 \\'],
    ['c', `    --text '${answer}'`],
    ['ok', 'replied in conversation 113702 on masto'],
    ['ok', 'to: @ana'],
  ];
}

// one folded cell for columns [from, to): soon when any channel there has it coming, else yes when any works, else n/a
export function foldCell(row, from, to) {
  const ks = Array.from({ length: to - from }, (_, i) => cell(row, from + i));
  return ks.includes('soon') ? 'soon' : ks.includes('yes') ? 'yes' : 'na';
}
