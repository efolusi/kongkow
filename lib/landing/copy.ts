/**
 * All text of the landing page, in English and Indonesian.
 *
 * COPY RULE: every claim here is backed by the README, the CHANGELOG or the
 * source of the released command line (https://github.com/sgnd/kongkow, tag
 * CHECKED_RELEASE). A new release is read again before CHECKED_RELEASE moves,
 * and its `kongkow schema` replaces test/fixtures/kongkow-schema.json:
 * test/cli-commands.test.ts fails on a command or flag the fixture lacks.
 * Output lines follow the text format of that release (`post publish`:
 * internal/cli/post.go, publishResult.Text); the page says that dates and IDs
 * differ on the reader's machine. The earlier hosted app (feed, messages,
 * groups, sign-in) is retired: test/landing-copy.test.ts fails when it comes
 * back. Nothing unbuilt is advertised as existing, and test/site-words.test.ts
 * keeps the page free of words that hedge it.
 *
 * Both languages share one type, so a missing key fails the type check.
 * Backticks in a string render as inline code (see Inline in the landing page).
 */

import { CONTACT_EMAIL, EFOLUSI_URL, SECURITY_EMAIL } from "../addresses"
import { LEGAL_PATHS } from "../legal/part"

export type Lang = "en" | "id"

export const LANGS: readonly Lang[] = ["en", "id"]

export const PATHS: Record<Lang, string> = { en: "/", id: "/id" }

/** The folder Kongkow keeps its data and vault in by default (internal/store/store.go, HomeDir). */
export const HOME_PATH = "~/.kongkow"

/** The release whose schema, README and source the page was checked against. */
export const CHECKED_RELEASE = "v1.0.0"

export const REPO_URL = "https://github.com/sgnd/kongkow"
export const RELEASES_URL = `${REPO_URL}/releases`
export const LATEST_RELEASE_URL = `${RELEASES_URL}/latest`
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
/**
 * The time in the scheduling command: the 15th of the month 13 months after the
 * build, 09:00 (built on 23 December 2026: 2028-01-15 09:00). `post publish --at`
 * refuses a time in the past (internal/cli/post.go), so the line stays one a
 * reader can run for at least 12 months after a deploy, whatever its date.
 */
export function scheduleAt(built: Date): string {
  const at = new Date(built.getFullYear(), built.getMonth() + 13, 15)
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}-15 09:00`
}
export const SCHEDULE_AT = scheduleAt(new Date())

export const INSTALL_LINE =
  "curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/sgnd/kongkow/main/install.sh | sh"

/** One command, and the lines it prints when the page shows them. */
export type Run = { command: string; output?: readonly string[] }
type Row = { title: string; body: string; runs: readonly Run[]; label: string }
export type DestinationKind = "telegram" | "mastodon" | "bluesky" | "folder"
type Destination = { kind: DestinationKind; name: string; note: string }
/** The flow figure: its name for a screen reader, its caption, and the words drawn in it. */
type Flow = {
  label: string
  caption: string
  computer: string
  post: string
  check: string
  /** The flag of the check, drawn in the figure; test/cli-commands.test.ts holds it to the release. */
  checkFlag: string
  checkNote: string
  vault: string
  /** Where the vault lives, drawn in the figure: HOME_PATH. */
  vaultPath: string
  vaultNote: string
  link: string
  linkTelegram: string
  path: string
  sent: string
  proof: string
}
type Faq = { q: string; a: string }
type Link = { label: string; href: string }

export type Copy = {
  htmlLang: string
  ogLocale: string
  /** `card` is the tagline printed on the social card. */
  meta: { title: string; description: string; card: string }
  header: {
    homeLabel: string
    skipLabel: string
    navLabel: string
    nav: { install: string; what: string; destinations: string; faq: string }
    /** The section menu's button; aria-expanded says whether it is open. */
    menuLabel: string
    /** `short` is shown on a phone, with `label` kept for screen readers. */
    otherLanguage: { label: string; short: string; lang: Lang }
    themeToLight: string
    themeToDark: string
  }
  hero: {
    before: string
    accent: string
    after: string
    sub: string
    installLabel: string
    installNote: string
    releasesLabel: string
    github: string
    latest: string
    proof: string
  }
  /** The copy button on each command block, and what it says after a click. */
  code: { copyOne: string; copyMany: string; copied: string; failed: string }
  flow: Flow
  what: { title: string; lede: string; rows: readonly Row[] }
  destinations: { title: string; lede: string; items: readonly Destination[]; note: string }
  faq: { title: string; items: readonly Faq[] }
  band: { before: string; accent: string; after: string; body: string }
  footer: {
    tag: string
    product: { title: string; links: readonly Link[] }
    project: { title: string; links: readonly Link[] }
    legal: { title: string; links: readonly Link[] }
    rights: string
    madeIn: string
  }
}

const en: Copy = {
  htmlLang: "en",
  ogLocale: "en_US",
  meta: {
    title: "Kongkow · draft, schedule and publish from one command",
    description:
      "An open-source command line that drafts, schedules and publishes your posts to Telegram, Mastodon, Bluesky and a folder. Used by you and by your AI agent.",
    card: "Draft, schedule and publish your posts from one command",
  },
  header: {
    homeLabel: "Kongkow home",
    skipLabel: "Skip to content",
    navLabel: "Page sections",
    nav: { install: "Install", what: "What it does", destinations: "Destinations", faq: "FAQ" },
    menuLabel: "Section menu",
    otherLanguage: { label: "Bahasa Indonesia", short: "ID", lang: "id" },
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
  },
  hero: {
    before: "Draft, schedule and publish your ",
    accent: "posts",
    after: " from one command.",
    sub: "Kongkow is an open-source command line for you and your AI agent. Write a post once, then send it to Telegram, Mastodon, Bluesky or a folder.",
    installLabel: "Install command for macOS and Linux",
    installNote: "For macOS and Linux. On Windows, download the zip from",
    releasesLabel: "GitHub Releases",
    github: "View source on GitHub",
    latest: "Latest release",
    proof: "No account and no telemetry. Your tokens stay on your computer.",
  },
  code: {
    copyOne: "Copy the command",
    copyMany: "Copy the commands",
    copied: "Copied",
    failed: "Copy did not work. Select the text and copy it.",
  },
  flow: {
    label:
      `How a post goes out. On your computer, one post goes through a dry run that checks every destination, with the tokens from the vault in ${HOME_PATH} on the same computer. Then it is sent to Telegram, Mastodon and Bluesky, and written to a folder on the computer. Each destination gives back its proof: a live link, a Telegram message number, or the file path.`,
    caption: "One post, one check, four destinations. Each one gives back its proof.",
    computer: "Your computer",
    post: "post hello",
    check: "Dry run",
    checkFlag: "--dry-run",
    checkNote: "every destination checked",
    vault: "Vault",
    vaultPath: HOME_PATH,
    vaultNote: "tokens, sealed",
    link: "live link",
    linkTelegram: "link or message no.",
    path: "file path",
    sent: "sent",
    proof: "proof back",
  },
  what: {
    title: "What it does",
    lede: `Every command below runs on Kongkow ${CHECKED_RELEASE}. Dates and IDs differ on your machine.`,
    rows: [
      {
        title: "Keep your drafts on your own computer",
        body: "Write a post once, with a title, tags, images and alt text. It stays in a local store until you send it.",
        label: "Command: create a post",
        runs: [{ command: "kongkow post create hello --title Hi --body 'Hello from kongkow'" }],
      },
      {
        title: "Send one post to several places",
        body: "Add each destination once, with its own token. Run a dry run first, then publish. Every destination is checked before anything is sent, and `post publish` prints the live link of each post.",
        label: "Commands and their output: dry run, then publish",
        runs: [
          {
            command: "kongkow post publish hello --to masto,bsky --dry-run",
            output: ["hello → masto  would_publish", "hello → bsky  would_publish"],
          },
          {
            command: "kongkow post publish hello --to masto,bsky",
            output: [
              "hello → masto  done  https://mastodon.social/@you/113702846391027515",
              "hello → bsky  done  https://bsky.app/profile/you.bsky.social/post/3ldvqk7xz2c2s",
            ],
          },
        ],
      },
      {
        title: "Schedule it, and send it from your own machine",
        body: "Pick a time with `--at`, or take the next daily slot of a destination with `--next-slot`. A scheduler you run yourself sends the posts that are due. There is no cloud service.",
        label: "Commands: schedule, then run the scheduler",
        runs: [
          { command: `kongkow post publish hello --to tg --at '${SCHEDULE_AT}'` },
          { command: "kongkow schedule start --every 1m" },
        ],
      },
      {
        title: "Know that it went out",
        body: "Every published post keeps its proof: a live link on Mastodon, Bluesky and public Telegram channels, or the file path of a folder. `post show` says where a post has gone. `doctor` tests the token of every destination with a scheduled post, so a dead token shows up before the post is due.",
        label: "Commands: post show, status, doctor and audit",
        runs: [
          { command: "kongkow post show hello" },
          { command: "kongkow status" },
          { command: "kongkow doctor" },
          { command: "kongkow audit list --limit 10" },
        ],
      },
      {
        title: "Let your AI agent use it",
        body: "One command teaches Claude Code, Codex, Cursor and Gemini CLI to use Kongkow. It writes a skill file in two places and sends nothing anywhere. Agents read plain text or JSON with `-o json`.",
        label: "Command: teach your AI agent",
        runs: [{ command: "kongkow agent skill install" }],
      },
    ],
  },
  destinations: {
    title: "Four destinations",
    lede: "Add a destination with a name, a target and, where it needs one, a token from the vault.",
    items: [
      { kind: "telegram", name: "Telegram", note: "Posts to a chat or channel you name by id. Needs a bot token." },
      { kind: "mastodon", name: "Mastodon", note: "Posts to your instance. Needs an access token with `write:statuses`. Images work." },
      { kind: "bluesky", name: "Bluesky", note: "Posts to your handle. Needs an app password. Images work." },
      { kind: "folder", name: "Folder", note: "Writes each post as a file in a directory you choose. Needs no token." },
    ],
    note: `Tokens live in an encrypted vault in \`${HOME_PATH}\`, sealed with a key on this computer. No Kongkow command prints a stored token.`,
  },
  faq: {
    title: "Short answers",
    items: [
      {
        q: "Which networks can I post to?",
        a: "Telegram, Mastodon, Bluesky and a folder on your disk. Images work on Mastodon and Bluesky. No other network is supported.",
      },
      {
        q: "Do I need an account?",
        a: "No. Kongkow has no account and no telemetry. It contacts a service only for the posts you send, to test a token and to read an account you added.",
      },
      {
        q: "How do I install it?",
        a: "On macOS or Linux, paste the install line from this page into a terminal. On Windows, download `kongkow_windows_amd64.zip` from GitHub Releases and put `kongkow.exe` in a folder on your `PATH`.",
      },
      {
        q: "Who sends my scheduled posts?",
        a: "You do, with `kongkow schedule start --every 1m` on a computer that stays on, and `kongkow status` says whether it runs. The repository has a guide for launchd and systemd. There is no scheduler in the cloud.",
      },
      {
        q: "What does my AI agent get?",
        a: "`kongkow agent skill install` writes the Kongkow skill file for Claude Code, Codex, Cursor and Gemini CLI, and sends nothing anywhere. Agents are told to prefer `-o json` and never to add `--yes` on their own.",
      },
      {
        q: "Is it free?",
        a: "The command line is free and open source under AGPL-3.0. A commercial license is available when the AGPL does not fit.",
      },
      {
        q: "What happened to the old Kongkow with its feed and messages?",
        a: "That hosted service is retired, and this site has no sign-in any more. The terms and privacy pages still describe it, and a note at the top of each says so.",
      },
    ],
  },
  band: {
    before: "Install it, or read the ",
    accent: "source",
    after: " first.",
    body: "Kongkow is AGPL-3.0 and lives on GitHub. Release archives come with a checksums file.",
  },
  footer: {
    tag: "An open-source command line for your posts, made by Efolusi.",
    product: {
      title: "Kongkow",
      links: [
        { label: "Install", href: "#install" },
        { label: "What it does", href: "#what" },
        { label: "Destinations", href: "#destinations" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    project: {
      title: "Project",
      links: [
        { label: "Source on GitHub", href: REPO_URL },
        { label: "Latest release", href: LATEST_RELEASE_URL },
        { label: "License (AGPL-3.0)", href: LICENSE_URL },
        { label: "All Efolusi products", href: EFOLUSI_URL },
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
    legal: {
      title: "Legal",
      links: [
        { label: "Terms of service", href: LEGAL_PATHS.terms.en },
        { label: "Privacy notice", href: LEGAL_PATHS.privacy.en },
        { label: "Data deletion", href: LEGAL_PATHS["data-deletion"].en },
        { label: "Report a security issue", href: `mailto:${SECURITY_EMAIL}` },
      ],
    },
    rights: "All rights reserved.",
    madeIn: "Made in Indonesia",
  },
}

const id: Copy = {
  htmlLang: "id",
  ogLocale: "id_ID",
  meta: {
    title: "Kongkow · tulis draf, jadwalkan, dan terbitkan dari satu perintah",
    description:
      "Baris perintah sumber terbuka untuk menulis draf, menjadwalkan, dan menerbitkan kiriman ke Telegram, Mastodon, Bluesky, dan satu map. Bisa dipakai oleh orang maupun agen AI.",
    card: "Tulis draf, jadwalkan, dan terbitkan kiriman dari satu perintah",
  },
  header: {
    homeLabel: "Beranda Kongkow",
    skipLabel: "Lompat ke konten",
    navLabel: "Bagian halaman",
    nav: { install: "Pasang", what: "Fungsi", destinations: "Tujuan", faq: "Tanya jawab" },
    menuLabel: "Menu bagian",
    otherLanguage: { label: "English", short: "EN", lang: "en" },
    themeToLight: "Ganti ke tema terang",
    themeToDark: "Ganti ke tema gelap",
  },
  hero: {
    before: "Tulis draf, jadwalkan, dan terbitkan ",
    accent: "kiriman",
    after: " dari satu perintah.",
    sub: "Kongkow adalah baris perintah sumber terbuka untuk Anda dan agen AI. Tulis kiriman sekali, lalu kirim ke Telegram, Mastodon, Bluesky, atau satu map.",
    installLabel: "Perintah pemasangan untuk macOS dan Linux",
    installNote: "Untuk macOS dan Linux. Di Windows, unduh berkas zip dari",
    releasesLabel: "GitHub Releases",
    github: "Lihat kode sumber di GitHub",
    latest: "Rilis terbaru",
    proof: "Tanpa akun dan tanpa telemetri. Token tetap di komputer sendiri.",
  },
  code: {
    copyOne: "Salin perintah",
    copyMany: "Salin semua perintah",
    copied: "Disalin",
    failed: "Gagal menyalin. Pilih teksnya, lalu salin.",
  },
  flow: {
    label:
      `Cara kiriman terbit. Di komputer Anda, satu kiriman melewati simulasi yang memeriksa semua tujuan, dengan token dari brankas di ${HOME_PATH} di komputer yang sama. Lalu kiriman dikirim ke Telegram, Mastodon, dan Bluesky, dan ditulis ke sebuah map di komputer itu. Setiap tujuan mengembalikan buktinya: tautan langsung, nomor pesan Telegram, atau jalur berkas.`,
    caption: "Satu kiriman, satu pemeriksaan, empat tujuan. Setiap tujuan mengembalikan buktinya.",
    computer: "Komputer Anda",
    post: "kiriman hello",
    check: "Simulasi",
    checkFlag: "--dry-run",
    checkNote: "semua tujuan diperiksa",
    vault: "Brankas",
    vaultPath: HOME_PATH,
    vaultNote: "token, tersegel",
    link: "tautan langsung",
    linkTelegram: "tautan atau no. pesan",
    path: "jalur berkas",
    sent: "terkirim",
    proof: "bukti kembali",
  },
  what: {
    title: "Fungsi Kongkow",
    lede: `Setiap perintah di bawah berjalan di Kongkow ${CHECKED_RELEASE}. Tanggal dan ID di mesin Anda akan berbeda.`,
    rows: [
      {
        title: "Simpan draf di komputer sendiri",
        body: "Tulis kiriman sekali, lengkap dengan judul, tag, gambar, dan teks alternatif. Kiriman tersimpan di penyimpanan lokal sampai dikirim.",
        label: "Perintah: membuat kiriman",
        runs: [{ command: "kongkow post create hello --title Hi --body 'Hello from kongkow'" }],
      },
      {
        title: "Kirim ke beberapa tempat sekaligus",
        body: "Tambahkan setiap tujuan sekali, lengkap dengan tokennya. Jalankan simulasi dulu, lalu terbitkan. Semua tujuan diperiksa sebelum ada yang terkirim, dan `post publish` mencetak tautan langsung setiap kiriman.",
        label: "Perintah dan keluarannya: simulasi, lalu terbitkan",
        runs: [
          {
            command: "kongkow post publish hello --to masto,bsky --dry-run",
            output: ["hello → masto  would_publish", "hello → bsky  would_publish"],
          },
          {
            command: "kongkow post publish hello --to masto,bsky",
            output: [
              "hello → masto  done  https://mastodon.social/@you/113702846391027515",
              "hello → bsky  done  https://bsky.app/profile/you.bsky.social/post/3ldvqk7xz2c2s",
            ],
          },
        ],
      },
      {
        title: "Jadwalkan, dan kirim dari komputer sendiri",
        body: "Pilih waktu dengan `--at`, atau ambil slot harian berikutnya dari sebuah tujuan dengan `--next-slot`. Penjadwal yang berjalan di komputer sendiri mengirim kiriman yang sudah tiba waktunya. Tidak ada layanan cloud.",
        label: "Perintah: menjadwalkan, lalu menjalankan penjadwal",
        runs: [
          { command: `kongkow post publish hello --to tg --at '${SCHEDULE_AT}'` },
          { command: "kongkow schedule start --every 1m" },
        ],
      },
      {
        title: "Pastikan kiriman sudah terbit",
        body: "Setiap kiriman yang terbit menyimpan buktinya: tautan langsung di Mastodon, Bluesky, dan kanal Telegram publik, atau jalur berkas untuk map. `post show` menunjukkan ke mana saja sebuah kiriman sudah terkirim. `doctor` menguji token setiap tujuan yang punya kiriman terjadwal, jadi token yang mati ketahuan sebelum waktunya.",
        label: "Perintah: post show, status, doctor, dan audit",
        runs: [
          { command: "kongkow post show hello" },
          { command: "kongkow status" },
          { command: "kongkow doctor" },
          { command: "kongkow audit list --limit 10" },
        ],
      },
      {
        title: "Biarkan agen AI memakainya",
        body: "Satu perintah mengajari Claude Code, Codex, Cursor, dan Gemini CLI memakai Kongkow. Perintah itu menulis berkas skill di dua tempat dan tidak mengirim apa pun ke luar. Agen membaca teks biasa atau JSON dengan `-o json`.",
        label: "Perintah: mengajari agen AI",
        runs: [{ command: "kongkow agent skill install" }],
      },
    ],
  },
  destinations: {
    title: "Empat tujuan",
    lede: "Tambahkan tujuan dengan nama, sasaran, dan, jika perlu, token dari brankas.",
    items: [
      { kind: "telegram", name: "Telegram", note: "Mengirim ke obrolan atau kanal yang ditentukan lewat ID. Perlu token bot." },
      { kind: "mastodon", name: "Mastodon", note: "Mengirim ke peladen Mastodon sendiri. Perlu token akses dengan izin `write:statuses`. Gambar didukung." },
      { kind: "bluesky", name: "Bluesky", note: "Mengirim ke akun sendiri lewat handle. Perlu kata sandi aplikasi. Gambar didukung." },
      { kind: "folder", name: "Map", note: "Menulis setiap kiriman sebagai berkas di map yang dipilih. Tidak perlu token." },
    ],
    note: `Token disimpan di brankas terenkripsi di \`${HOME_PATH}\`, disegel dengan kunci di komputer ini. Tidak ada perintah Kongkow yang menampilkan token yang tersimpan.`,
  },
  faq: {
    title: "Jawaban singkat",
    items: [
      {
        q: "Ke jaringan mana saja saya bisa mengirim?",
        a: "Telegram, Mastodon, Bluesky, dan satu map di disk. Gambar didukung di Mastodon dan Bluesky. Jaringan lain tidak didukung.",
      },
      {
        q: "Apakah saya perlu akun?",
        a: "Tidak. Kongkow tidak punya akun dan tidak punya telemetri. Kongkow hanya menghubungi layanan saat mengirim kiriman, saat menguji token, dan saat membaca akun yang sudah ditambahkan.",
      },
      {
        q: "Bagaimana cara memasangnya?",
        a: "Di macOS atau Linux, tempel baris pemasangan dari halaman ini ke terminal. Di Windows, unduh `kongkow_windows_amd64.zip` dari GitHub Releases, lalu taruh `kongkow.exe` di map yang ada di `PATH`.",
      },
      {
        q: "Siapa yang mengirim kiriman terjadwal?",
        a: "Anda sendiri, dengan `kongkow schedule start --every 1m` di komputer yang tetap menyala, dan `kongkow status` menunjukkan apakah penjadwal sedang berjalan. Repositori punya panduan untuk launchd dan systemd. Tidak ada penjadwal di cloud.",
      },
      {
        q: "Apa yang didapat agen AI saya?",
        a: "`kongkow agent skill install` menulis berkas skill Kongkow untuk Claude Code, Codex, Cursor, dan Gemini CLI, dan tidak mengirim apa pun ke luar. Agen diminta memakai `-o json` dan tidak menambahkan `--yes` sendiri.",
      },
      {
        q: "Apakah gratis?",
        a: "Baris perintahnya gratis dan bersumber terbuka di bawah AGPL-3.0. Lisensi komersial tersedia jika AGPL tidak cocok.",
      },
      {
        q: "Bagaimana nasib Kongkow lama yang punya feed dan pesan?",
        a: "Layanan itu sudah dihentikan, dan situs ini tidak lagi punya fitur masuk. Halaman ketentuan dan privasi masih menjelaskan layanan tersebut, dengan catatan di bagian atas masing-masing.",
      },
    ],
  },
  band: {
    before: "Pasang sekarang, atau baca dulu ",
    accent: "kode sumbernya",
    after: ".",
    body: "Kongkow berlisensi AGPL-3.0 dan ada di GitHub. Arsip rilis dilengkapi berkas checksum.",
  },
  footer: {
    tag: "Baris perintah sumber terbuka untuk kiriman, dibuat oleh Efolusi.",
    product: {
      title: "Kongkow",
      links: [
        { label: "Pasang", href: "#install" },
        { label: "Fungsi", href: "#what" },
        { label: "Tujuan", href: "#destinations" },
        { label: "Tanya jawab", href: "#faq" },
      ],
    },
    project: {
      title: "Proyek",
      links: [
        { label: "Kode sumber di GitHub", href: REPO_URL },
        { label: "Rilis terbaru", href: LATEST_RELEASE_URL },
        { label: "Lisensi (AGPL-3.0)", href: LICENSE_URL },
        { label: "Produk Efolusi lainnya", href: EFOLUSI_URL },
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
    legal: {
      title: "Legal",
      links: [
        { label: "Ketentuan layanan", href: LEGAL_PATHS.terms.id },
        { label: "Pemberitahuan privasi", href: LEGAL_PATHS.privacy.id },
        { label: "Penghapusan data", href: LEGAL_PATHS["data-deletion"].id },
        { label: "Laporkan masalah keamanan", href: `mailto:${SECURITY_EMAIL}` },
      ],
    },
    rights: "Seluruh hak dilindungi.",
    madeIn: "Dibuat di Indonesia",
  },
}

export const COPY: Record<Lang, Copy> = { en, id }
