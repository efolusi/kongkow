/**
 * All text of the landing page, in English and Indonesian.
 *
 * COPY RULE: every claim here is backed by the README, the CHANGELOG or the
 * `--help` of the released command line (https://github.com/sgnd/kongkow, tag
 * CHECKED_RELEASE). A new release is read again before CHECKED_RELEASE moves.
 * The earlier hosted app (feed, messages, groups, sign-in) is retired:
 * test/landing-copy.test.ts fails when it comes back. Nothing planned is
 * advertised as existing.
 *
 * Both languages share one type, so a missing key fails the type check.
 * Backticks in a string render as inline code (see Inline in the landing page).
 */

import { CONTACT_EMAIL, EFOLUSI_URL } from "../addresses"

export type Lang = "en" | "id"

export const LANGS: readonly Lang[] = ["en", "id"]

export const PATHS: Record<Lang, string> = { en: "/", id: "/id" }

/** The release whose `--help`, README and CHANGELOG the page was checked against. */
export const CHECKED_RELEASE = "v0.2.0"

export const REPO_URL = "https://github.com/sgnd/kongkow"
export const RELEASES_URL = `${REPO_URL}/releases`
export const LATEST_RELEASE_URL = `${RELEASES_URL}/latest`
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const INSTALL_LINE =
  "curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/sgnd/kongkow/main/install.sh | sh"

type Row = { title: string; body: string; commands: readonly string[]; label: string }
type Destination = { name: string; note: string }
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
    otherLanguage: { label: string; lang: Lang }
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
    otherLanguage: { label: "Bahasa Indonesia", lang: "id" },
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
  what: {
    title: "What it does",
    lede: `Every example below runs on Kongkow ${CHECKED_RELEASE}.`,
    rows: [
      {
        title: "Keep your drafts on your own computer",
        body: "Write a post once, with a title, tags, images and alt text. It stays in a local store until you send it.",
        label: "Command: draft a post",
        commands: ["kongkow post draft hello --title Hi --body 'Hello from kongkow'"],
      },
      {
        title: "Send one post to several places",
        body: "Add each destination once, with its own token. Run a dry run first, then publish. Every destination is checked before anything is sent.",
        label: "Commands: dry run, then publish",
        commands: [
          "kongkow post publish hello --to masto,bsky --dry-run",
          "kongkow post publish hello --to masto,bsky",
        ],
      },
      {
        title: "Schedule it, and send it from your own machine",
        body: "Pick a time (the date in the example is only a sample), or take the next daily slot of a destination. A scheduler you run yourself sends the posts that are due. There is no cloud service.",
        label: "Commands: schedule, then run the scheduler",
        commands: [
          "kongkow post schedule hello --to tg --at '2099-01-15 09:00'",
          "kongkow post status --run --every 1m",
        ],
      },
      {
        title: "Know that it went out",
        body: "Every published post keeps its proof: a live link on Mastodon, Bluesky and public Telegram channels, or the file path of a folder. `doctor` tests the token of every destination with a scheduled post, so a dead token shows up before the post is due.",
        label: "Commands: status, doctor and audit",
        commands: ["kongkow post status", "kongkow doctor", "kongkow audit --limit 10"],
      },
      {
        title: "Let your AI agent use it",
        body: "One command teaches Claude Code, Codex, Cursor and Gemini CLI to use Kongkow. It writes a skill file in two places and sends nothing anywhere. Agents read plain text or JSON with `-o json`.",
        label: "Command: teach your AI agent",
        commands: ["kongkow guide install"],
      },
    ],
  },
  destinations: {
    title: "Four destinations",
    lede: "Add a destination with a name, a target and, where it needs one, a token from the vault.",
    items: [
      { name: "Telegram", note: "Posts to a chat or channel you name by id. Needs a bot token." },
      { name: "Mastodon", note: "Posts to your instance. Needs an access token with `write:statuses`. Images work." },
      { name: "Bluesky", note: "Posts to your handle. Needs an app password. Images work." },
      { name: "Folder", note: "Writes each post as a file in a directory you choose. Needs no token." },
    ],
    note: "Tokens live in an encrypted vault in `~/.kongkow`, sealed with a key on this computer. A command shows a secret only when a person at a terminal asks with `--reveal`.",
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
        a: "No. Kongkow has no account and no telemetry. It contacts a service only for the posts you send and to test a token.",
      },
      {
        q: "How do I install it?",
        a: "On macOS or Linux, paste the install line from this page into a terminal. On Windows, download `kongkow_windows_amd64.zip` from GitHub Releases and put `kongkow.exe` in a folder on your `PATH`.",
      },
      {
        q: "Who sends my scheduled posts?",
        a: "You do, with `kongkow post status --run --every 1m` on a computer that stays on. The repository has a guide for launchd and systemd. There is no scheduler in the cloud.",
      },
      {
        q: "What does my AI agent get?",
        a: "`kongkow guide install` writes the Kongkow skill file for Claude Code, Codex, Cursor and Gemini CLI, and sends nothing anywhere. Agents are told to prefer `-o json` and never to add `--yes` or `--reveal` on their own.",
      },
      {
        q: "Is it free?",
        a: "The command line is free and open source under AGPL-3.0. A commercial license is available when the AGPL does not fit. Ideas for sync and teams are only sketched in the repository; none of it is built.",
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
        { label: "Terms of service", href: "/terms" },
        { label: "Privacy policy", href: "/privacy" },
        { label: "Data deletion", href: "/data-deletion" },
        { label: "Security challenge", href: "/security-challenge" },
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
    otherLanguage: { label: "English", lang: "en" },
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
  what: {
    title: "Fungsi Kongkow",
    lede: `Setiap contoh di bawah berjalan di Kongkow ${CHECKED_RELEASE}.`,
    rows: [
      {
        title: "Simpan draf di komputer sendiri",
        body: "Tulis kiriman sekali, lengkap dengan judul, tag, gambar, dan teks alternatif. Kiriman tersimpan di penyimpanan lokal sampai dikirim.",
        label: "Perintah: menulis draf kiriman",
        commands: ["kongkow post draft hello --title Hi --body 'Hello from kongkow'"],
      },
      {
        title: "Kirim ke beberapa tempat sekaligus",
        body: "Tambahkan setiap tujuan sekali, lengkap dengan tokennya. Jalankan simulasi dulu, lalu terbitkan. Semua tujuan diperiksa sebelum ada yang terkirim.",
        label: "Perintah: simulasi, lalu terbitkan",
        commands: [
          "kongkow post publish hello --to masto,bsky --dry-run",
          "kongkow post publish hello --to masto,bsky",
        ],
      },
      {
        title: "Jadwalkan, dan kirim dari komputer sendiri",
        body: "Pilih waktu (tanggal pada contoh hanyalah contoh), atau ambil slot harian berikutnya dari sebuah tujuan. Penjadwal yang berjalan di komputer sendiri mengirim kiriman yang sudah tiba waktunya. Tidak ada layanan cloud.",
        label: "Perintah: menjadwalkan, lalu menjalankan penjadwal",
        commands: [
          "kongkow post schedule hello --to tg --at '2099-01-15 09:00'",
          "kongkow post status --run --every 1m",
        ],
      },
      {
        title: "Pastikan kiriman sudah terbit",
        body: "Setiap kiriman yang terbit menyimpan buktinya: tautan langsung di Mastodon, Bluesky, dan kanal Telegram publik, atau jalur berkas untuk map. `doctor` menguji token setiap tujuan yang punya kiriman terjadwal, jadi token yang mati ketahuan sebelum waktunya.",
        label: "Perintah: status, doctor, dan audit",
        commands: ["kongkow post status", "kongkow doctor", "kongkow audit --limit 10"],
      },
      {
        title: "Biarkan agen AI memakainya",
        body: "Satu perintah mengajari Claude Code, Codex, Cursor, dan Gemini CLI memakai Kongkow. Perintah itu menulis berkas skill di dua tempat dan tidak mengirim apa pun ke luar. Agen membaca teks biasa atau JSON dengan `-o json`.",
        label: "Perintah: mengajari agen AI",
        commands: ["kongkow guide install"],
      },
    ],
  },
  destinations: {
    title: "Empat tujuan",
    lede: "Tambahkan tujuan dengan nama, sasaran, dan, jika perlu, token dari brankas.",
    items: [
      { name: "Telegram", note: "Mengirim ke obrolan atau kanal yang ditentukan lewat ID. Perlu token bot." },
      { name: "Mastodon", note: "Mengirim ke peladen Mastodon sendiri. Perlu token akses dengan izin `write:statuses`. Gambar didukung." },
      { name: "Bluesky", note: "Mengirim ke akun sendiri lewat handle. Perlu kata sandi aplikasi. Gambar didukung." },
      { name: "Map", note: "Menulis setiap kiriman sebagai berkas di map yang dipilih. Tidak perlu token." },
    ],
    note: "Token disimpan di brankas terenkripsi di `~/.kongkow`, disegel dengan kunci di komputer ini. Nilai rahasia hanya ditampilkan jika orang di terminal memintanya dengan `--reveal`.",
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
        a: "Tidak. Kongkow tidak punya akun dan tidak punya telemetri. Kongkow hanya menghubungi layanan saat mengirim kiriman dan saat menguji token.",
      },
      {
        q: "Bagaimana cara memasangnya?",
        a: "Di macOS atau Linux, tempel baris pemasangan dari halaman ini ke terminal. Di Windows, unduh `kongkow_windows_amd64.zip` dari GitHub Releases, lalu taruh `kongkow.exe` di map yang ada di `PATH`.",
      },
      {
        q: "Siapa yang mengirim kiriman terjadwal?",
        a: "Anda sendiri, dengan `kongkow post status --run --every 1m` di komputer yang tetap menyala. Repositori punya panduan untuk launchd dan systemd. Tidak ada penjadwal di cloud.",
      },
      {
        q: "Apa yang didapat agen AI saya?",
        a: "`kongkow guide install` menulis berkas skill Kongkow untuk Claude Code, Codex, Cursor, dan Gemini CLI, dan tidak mengirim apa pun ke luar. Agen diminta memakai `-o json` dan tidak menambahkan `--yes` atau `--reveal` sendiri.",
      },
      {
        q: "Apakah gratis?",
        a: "Baris perintahnya gratis dan bersumber terbuka di bawah AGPL-3.0. Lisensi komersial tersedia jika AGPL tidak cocok. Gagasan sinkronisasi dan tim baru sebatas sketsa di repositori, belum ada yang dibangun.",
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
        { label: "Ketentuan layanan (Inggris)", href: "/terms" },
        { label: "Kebijakan privasi (Inggris)", href: "/privacy" },
        { label: "Penghapusan data (Inggris)", href: "/data-deletion" },
        { label: "Tantangan keamanan (Inggris)", href: "/security-challenge" },
      ],
    },
    rights: "Seluruh hak dilindungi.",
    madeIn: "Dibuat di Indonesia",
  },
}

export const COPY: Record<Lang, Copy> = { en, id }
