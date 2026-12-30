import { AT, STAMP } from './command-time.js';
import { VERSION } from './copy.js';
// The home page and the pricing page.
// Facts: sgnd/kongkow tag v1.0.0 (internal/dest/dest.go: Telegram, Mastodon, Bluesky, file; internal/cli/post.go:
// publish --to --at --next-slot; schedule.go: start; README). Every other provider is marked Coming soon.
// Meridian parts named in class names (mr-*) are rendered here as static stand-ins with Meridian 2.21.0 tokens.

export const R2 = {
  en: {
    hero: {
      h1: 'Draft, schedule and publish your posts from the command line.',
      sub: 'Write a post once. Kongkow sends it to Telegram, Mastodon, Bluesky and a folder, now or at the time you set, and gives back each link.',
      fact: 'Free and open source, AGPL-3.0. One file, no account.',
      cta1: 'Install Kongkow', cta2: 'Read the docs',
    },
    grid: {
      title: 'Where your posts go',
      lede: 'Four channel kinds work today. More networks and job boards follow.',
      available: 'Available', soon: 'Coming soon',
      soonGroup: (nets, boards) => `Coming soon: ${nets} networks and ${boards} job boards`,
      groups: [
        { name: 'Social networks', icon: 'message-square', items: [
          ['Telegram', 1, 'A bot posts to your chat or channel.'],
          ['Mastodon', 1, 'Any instance over https, up to four images.'],
          ['Bluesky', 1, 'Accounts on bsky.social, with an app password and up to four images.'],
          ['Facebook', 0], ['Instagram', 0], ['X', 0], ['Threads', 0], ['LinkedIn', 0]] },
        { name: 'Job boards', icon: 'list-todo', items: [['Glints', 0], ['Jobseeker', 0], ['More job boards', 0, null, true]] },
        { name: 'Files', icon: 'folder', items: [['Folder', 1, 'Each post as a Markdown file on your disk.', false, 'folder']] },
      ],
    },
    thread: {
      title: 'One post. Four channels. One check first.',
      body: `Add each channel once, with its credential already in the vault. The dry run checks the text, the images and each credential, and sends nothing. The post is then scheduled, and the scheduler on your computer sends it at its time. Kongkow ${VERSION} prints lines like these; IDs, times and links differ on your machine.`,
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
        ['c', 'kongkow schedule list --post hello'],
        ['ok', 'hello → tg  done  sent message 42', 'hello → masto  done  https://mastodon.social/@you/113702846391027515', 'hello → bsky  done  https://bsky.app/profile/you.bsky.social/post/3ldvqk7xz2c2s', `hello → local  done  ${STAMP}_hello.md`],
      ],
      side: [
        ['clock', 'Send later', `--at '${AT}'`],
        ['calendar', 'Next free slot', '--next-slot'],
        ['play', 'Run the scheduler', 'kongkow schedule start'],
      ],
    },
    number: { n: 4, line: 'channel kinds from one command today: Telegram, Mastodon, Bluesky and a folder.', label: 'channel kinds' },
    matrix: {
      title: 'What works on which channel',
      lede: 'Today Kongkow posts and schedules. Reading feeds, jobs and DMs is coming soon.',
      caption: 'Capabilities by channel',
      groups: [['Available', 4], ['Coming soon: social networks', 5], ['Coming soon: job boards', 2]],
      // the folded matrix: one column per unbuilt group, named in this order (groups[1..])
      folds: ['Social networks', 'Job boards'],
      cols: ['Telegram', 'Mastodon', 'Bluesky', 'Folder', 'Facebook', 'Instagram', 'X', 'Threads', 'LinkedIn', 'Glints', 'Jobseeker'],
      rows: ['Post', 'Schedule', 'Read the feed', 'Check jobs', 'Read DMs', 'Reply to DMs'],
      yes: 'Works', soon: 'Coming soon', na: 'Not for this channel',
      hint: 'Scroll sideways for what is coming.',
    },
    dm: {
      badge: 'Coming soon', title: 'Answer a DM without leaving the terminal',
      body: 'Read the messages people send you and reply from Kongkow, you or your agent, under the same rules as a post.',
      incoming: 'Is the meetup still on Friday?', from: 'Direct message',
      reply: 'Reply from Kongkow', disabled: 'Replying to DMs is coming soon',
      term: { head: 'Direct messages', lines: [['o', '< Mastodon  Is the meetup still on Friday?'], ['o', '< Bluesky   Can I share your post?'], ['c', '> reply to Mastodon'], ['ok', '  Yes, 19:00 at the usual place.']] },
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
      ],
    },
    close: { line: 'Your next post is one command away.', cta1: 'Install Kongkow', cta2: 'See pricing' },
    pricing: {
      kicker: 'Pricing', h1: 'The command line is free.', fig: 'Free', figNote: `AGPL-3.0, every feature of ${VERSION}`,
      lede: 'Everything Kongkow does today is in the open-source command line, with no account and no limit.',
      cliTitle: 'Kongkow command line', cliTag: 'Available now',
      cliPoints: ['Telegram, Mastodon, Bluesky and a folder', 'Dry run, `--at`, `--next-slot` and the scheduler on your machine', 'The vault, the audit log, `doctor` and `status`', 'The agent skill for Claude Code, Codex, Cursor and Gemini CLI'],
      soonTitle: 'Around the command line',
      soon: [['monitor', 'Web app', 'Write, schedule and check your posts in the browser, for free.'], ['smartphone', 'iPhone and iPad app', 'Write, schedule and check your posts on iPhone and iPad, for free.'], ['cloud', 'Kongkow Cloud', 'The paid plan: your schedule runs while your computer is off.']],
    },
  },
  id: {
    hero: {
      h1: 'Tulis, jadwalkan, dan kirim kiriman Anda dari command line.',
      sub: 'Tulis satu kiriman. Kongkow mengirimnya ke Telegram, Mastodon, Bluesky, dan folder, sekarang atau pada waktu yang Anda pilih, lalu mengembalikan setiap tautannya.',
      fact: 'Gratis dan sumber terbuka, AGPL-3.0. Satu file, tanpa akun.',
      cta1: 'Pasang Kongkow', cta2: 'Baca dokumentasi',
    },
    grid: {
      title: 'Ke mana kiriman Anda pergi',
      lede: 'Empat jenis kanal sudah berjalan. Jaringan dan papan lowongan lain menyusul.',
      available: 'Tersedia', soon: 'Segera hadir',
      soonGroup: (nets, boards) => `Segera hadir: ${nets} media sosial dan ${boards} papan lowongan`,
      groups: [
        { name: 'Media sosial', icon: 'message-square', items: [
          ['Telegram', 1, 'Bot mengirim ke obrolan atau kanal Anda.'],
          ['Mastodon', 1, 'Instans mana pun lewat https, hingga empat gambar.'],
          ['Bluesky', 1, 'Akun di bsky.social, dengan kata sandi aplikasi dan hingga empat gambar.'],
          ['Facebook', 0], ['Instagram', 0], ['X', 0], ['Threads', 0], ['LinkedIn', 0]] },
        { name: 'Papan lowongan', icon: 'list-todo', items: [['Glints', 0], ['Jobseeker', 0], ['Papan lowongan lainnya', 0, null, true]] },
        { name: 'File', icon: 'folder', items: [['Folder', 1, 'Setiap kiriman jadi file Markdown di disk Anda.', false, 'folder']] },
      ],
    },
    thread: {
      title: 'Satu kiriman. Empat kanal. Satu pemeriksaan dulu.',
      body: `Tambahkan setiap kanal sekali, dengan kredensialnya yang sudah ada di brankas. Uji coba memeriksa teks, gambar, dan setiap kredensial, tanpa mengirim apa pun. Lalu kiriman dijadwalkan, dan penjadwal di komputer Anda mengirimnya tepat waktu. Kongkow ${VERSION} mencetak baris seperti ini; ID, waktu, dan tautannya berbeda di mesin Anda.`,
      you: 'Anda', kk: 'Kongkow',
      msgs: null,
      side: [
        ['clock', 'Kirim nanti', `--at '${AT}'`],
        ['calendar', 'Slot kosong berikutnya', '--next-slot'],
        ['play', 'Jalankan penjadwal', 'kongkow schedule start'],
      ],
    },
    number: { n: 4, line: 'jenis kanal dari satu perintah hari ini: Telegram, Mastodon, Bluesky, dan folder.', label: 'jenis kanal' },
    matrix: {
      title: 'Apa yang berjalan di kanal mana',
      lede: 'Hari ini Kongkow mengirim dan menjadwalkan. Membaca linimasa, lowongan, dan pesan langsung segera hadir.',
      caption: 'Kemampuan per kanal',
      groups: [['Tersedia', 4], ['Segera hadir: media sosial', 5], ['Segera hadir: papan lowongan', 2]],
      folds: ['Media sosial', 'Papan lowongan'],
      cols: null,
      rows: ['Kirim', 'Jadwalkan', 'Baca linimasa', 'Cek lowongan', 'Baca pesan langsung', 'Balas pesan langsung'],
      yes: 'Berjalan', soon: 'Segera hadir', na: 'Tidak untuk kanal ini',
      hint: 'Geser ke samping untuk yang segera hadir.',
    },
    dm: {
      badge: 'Segera hadir', title: 'Balas pesan langsung tanpa meninggalkan terminal',
      body: 'Baca pesan yang masuk dan balas dari Kongkow, oleh Anda atau agen Anda, dengan aturan yang sama seperti kiriman.',
      incoming: 'Acara kumpul hari Jumat jadi?', from: 'Pesan langsung',
      reply: 'Balas dari Kongkow', disabled: 'Membalas pesan langsung segera hadir',
      term: { head: 'Pesan langsung', lines: [['o', '< Mastodon  Acara kumpul hari Jumat jadi?'], ['o', '< Bluesky   Boleh saya bagikan kiriman Anda?'], ['c', '> balas ke Mastodon'], ['ok', '  Jadi, pukul 19.00 di tempat biasa.']] },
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
      ],
    },
    close: { line: 'Kiriman berikutnya tinggal satu perintah.', cta1: 'Pasang Kongkow', cta2: 'Lihat harga' },
    pricing: {
      kicker: 'Harga', h1: 'Command line-nya gratis.', fig: 'Gratis', figNote: `AGPL-3.0, semua fitur ${VERSION}`,
      lede: 'Semua yang dilakukan Kongkow hari ini ada di command line sumber terbuka, tanpa akun dan tanpa batas.',
      cliTitle: 'Command line Kongkow', cliTag: 'Tersedia sekarang',
      cliPoints: ['Telegram, Mastodon, Bluesky, dan folder', 'Uji coba, `--at`, `--next-slot`, dan penjadwal di mesin Anda', 'Brankas, log audit, `doctor`, dan `status`', 'Skill agen untuk Claude Code, Codex, Cursor, dan Gemini CLI'],
      soonTitle: 'Di sekitar command line',
      soon: [['monitor', 'Aplikasi web', 'Tulis, jadwalkan, dan periksa kiriman Anda di browser, gratis.'], ['smartphone', 'Aplikasi iPhone dan iPad', 'Tulis, jadwalkan, dan periksa kiriman Anda di iPhone dan iPad, gratis.'], ['cloud', 'Kongkow Cloud', 'Paket berbayar: jadwal Anda tetap berjalan saat komputer mati.']],
    },
  },
};
// the CLI prints English; the Indonesian page shows the same real output
R2.id.thread.msgs = R2.en.thread.msgs;
R2.id.matrix.cols = R2.en.matrix.cols;

// v1.0.0 truth: post and schedule on the four available kinds; n/a where a channel kind has no such feature
export function cell(row, col) {
  const avail = col < 4, folder = col === 3, job = col >= 9;
  if (row === 0) return avail ? 'yes' : 'soon'; // post (a job opening on a job board)
  if (row === 1) return avail ? 'yes' : job ? 'na' : 'soon';
  if (row === 3) return job ? 'soon' : 'na';
  // a Telegram bot has no home timeline and cannot list its chats: kongkow leaves feed and DMs out there
  // (sgnd/kongkow docs/design/read-feed.md and docs/design/direct-messages.md)
  if (col === 0 && row !== 3) return 'na';
  if (folder || job) return 'na';
  return 'soon';
}

// one folded cell for columns [from, to): soon when any channel there has it coming, else yes when any works, else n/a
export function foldCell(row, from, to) {
  const ks = Array.from({ length: to - from }, (_, i) => cell(row, from + i));
  return ks.includes('soon') ? 'soon' : ks.includes('yes') ? 'yes' : 'na';
}
