/**
 * All text of the landing page, in English and Indonesian.
 *
 * COPY RULE: the page tells where Kongkow is going and what runs today, and keeps
 * the two apart. Every sentence about today names its proofs (`proofs`):
 * the place in the command line's source where it is true (lib/landing/cli.ts,
 * checked by test/cli-claims.test.ts). A goal is a plain string with no proof,
 * and the page shows it under the goal label. No price, date or sign-up is said
 * for the paid plan, because none exists. The earlier hosted app (feed, groups,
 * sign-in) is retired: test/landing-copy.test.ts fails when it comes back.
 *
 * Both languages share one type, so a missing key fails the type check.
 * Backticks in a string render as inline code (see Inline in the landing page).
 */

import { CONTACT_EMAIL, EFOLUSI_URL } from "../addresses"
import type { ProofId } from "./cli"
import type { RunId } from "./output"

export type Lang = "en" | "id"

export const LANGS: readonly Lang[] = ["en", "id"]

export const PATHS: Record<Lang, string> = { en: "/", id: "/id" }

export const REPO_URL = "https://github.com/sgnd/kongkow"
export const RELEASES_URL = `${REPO_URL}/releases`
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const INSTALL_LINE =
  "curl --proto '=https' --tlsv1.2 -fsSL https://raw.githubusercontent.com/sgnd/kongkow/main/install.sh | sh"

type Today = { text: string; proofs: readonly ProofId[] }
type Ability = { title: string; today: readonly Today[]; next: readonly string[] }
type Step = { title: string; body: string; runs: readonly RunId[] }
type Destination = { name: string; target: string; needs: string; images: string }
type Faq = { q: string; a: string; proofs: readonly ProofId[] }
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
    nav: { plan: string; today: string; install: string }
    otherLanguage: { label: string; lang: Lang }
    themeToLight: string
    themeToDark: string
  }
  hero: { title: string; sub: string; install: string; source: string; outputLabel: string; outputNote: string }
  plan: {
    title: string
    lede: string
    todayLabel: string
    nextLabel: string
    notYet: string
    abilities: readonly Ability[]
    paid: { label: string; title: string; items: readonly { name: string; text: string }[]; free: string; watch: string }
  }
  today: { title: string; lede: string; steps: readonly Step[] }
  destinations: { title: string; head: Destination; rows: readonly Destination[]; note: string }
  install: { title: string; label: string; scrollHint: string; windows: string; releases: string; check: string }
  faq: { title: string; items: readonly Faq[] }
  footer: { tag: string; links: readonly Link[]; legal: readonly Link[]; rights: string }
  notFound: { title: string; body: string; home: string }
}

const en: Copy = {
  htmlLang: "en",
  ogLocale: "en_US",
  meta: {
    title: "Kongkow · post, reply and keep watch from your own computer",
    description:
      "Kongkow is an open-source command line that you and your AI agent can run. Today it drafts, schedules and publishes to Telegram, Mastodon, Bluesky and a folder. Next it reads and answers, and keeps watch.",
    card: "Post, reply and keep watch on your networks from your own computer",
  },
  header: {
    homeLabel: "Kongkow home",
    skipLabel: "Skip to content",
    navLabel: "Page sections",
    nav: { plan: "Plan", today: "Terminal", install: "Install" },
    otherLanguage: { label: "Indonesia", lang: "id" },
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
  },
  hero: {
    title: "Post, reply and keep watch on every network, from your own computer.",
    sub: "That is where Kongkow is going. Today the open-source command line drafts, schedules and publishes to Telegram, Mastodon, Bluesky and a folder, and your AI agent can run it too.",
    install: "Install Kongkow",
    source: "Read the source",
    outputLabel: "Publishing one post to two folders",
    outputNote: "Real output, made-up post",
  },
  plan: {
    title: "The whole plan",
    lede: "One open-source command line first, free to use. The apps and a hosted service come after it, as the paid plan.",
    todayLabel: "Works today",
    nextLabel: "Where it is going",
    notYet: "Nothing yet.",
    abilities: [
      {
        title: "Publish where you post",
        today: [
          { text: "One post to Telegram, Mastodon, Bluesky or a folder, or to several at once.", proofs: ["destinations"] },
          { text: "A dry run first, and every destination checked before anything is sent.", proofs: ["dryRun", "manyAtOnce"] },
          { text: "Up to four images with alt text on Mastodon and Bluesky.", proofs: ["images", "altText"] },
        ],
        next: ["LinkedIn, Threads and X.", "Many posts imported from one file, and older posts sent again."],
      },
      {
        title: "Post on a schedule",
        today: [
          { text: "A time you pick with `--at`, or the next free daily slot of each destination.", proofs: ["scheduleAt", "slots"] },
          { text: "A scheduler you run yourself on your computer or server, with a guide for launchd and systemd.", proofs: ["runner", "selfHost"] },
        ],
        next: ["Mastodon posts handed to the server's own schedule, so they go out with your laptop closed."],
      },
      {
        title: "Know what went out",
        today: [
          { text: "A live link for each post on Mastodon, Bluesky and public Telegram channels, or the path of the file.", proofs: ["liveLink", "filePath"] },
          { text: "`doctor` tests the token of every destination with a scheduled post, before the post is due.", proofs: ["tokenCheck"] },
          { text: "A notice when a scheduled post fails, and a log of every change in `audit`.", proofs: ["failNotice", "auditLog"] },
        ],
        next: [],
      },
      {
        title: "Work with your AI agent",
        today: [
          { text: "One command teaches Claude Code, Codex, Cursor and Gemini CLI to use Kongkow. They read JSON with `-o json`.", proofs: ["agents", "json"] },
          { text: "Tokens stay in a sealed vault, shown only to a person who asks with `--reveal`.", proofs: ["reveal"] },
          { text: "A destination you protect needs a person's yes for every change and post.", proofs: ["protectedDest"] },
        ],
        next: ["A local MCP server for agents.", "More agents: Cline, Kiro and Factory."],
      },
      {
        title: "Answer people and keep watch",
        today: [],
        next: [
          "Comments and direct messages from your networks, read in one place.",
          "Replies sent from there, by you or by your agent.",
          "Topics, people and job openings followed across your networks.",
        ],
      },
    ],
    paid: {
      label: "Paid plan, not available yet",
      title: "What the paid plan adds",
      items: [
        { name: "Web app", text: "Write, schedule and see the queue in a browser." },
        { name: "iPhone and iPad app", text: "Post from the camera, get notices, and watch and steer Kongkow on your computer." },
        { name: "Kongkow Cloud", text: "A hosted scheduler that keeps posting while your computer is off, sync between your devices, and approval for a team." },
      ],
      free: "The command line stays free and open source.",
      watch: "Watch the releases on GitHub to hear when the next part ships.",
    },
  },
  today: {
    title: "One session in the terminal",
    lede: "Run with folder destinations and a made-up post. Each block is what the command printed.",
    steps: [
      {
        title: "Say where posts go, then schedule",
        body: "Add each destination once; a folder needs no token. Pick a time or the next free slot, and `kongkow post status --run --every 1m` sends what is due.",
        runs: ["destAdd", "status"],
      },
      {
        title: "Check before the hour",
        body: "`doctor` tests the token of every destination with a post waiting.",
        runs: ["doctor"],
      },
      {
        title: "Hand it to your agent",
        body: "This writes the Kongkow skill where agents look for skills. `--dry-run` only shows where.",
        runs: ["guide"],
      },
    ],
  },
  destinations: {
    title: "Where posts can go",
    head: { name: "Destination", target: "Posts to", needs: "Needs", images: "Images" },
    rows: [
      { name: "Telegram", target: "A chat or channel, by id", needs: "A bot token", images: "Listed as file paths" },
      { name: "Mastodon", target: "Your account on your server", needs: "An access token with `write:statuses`", images: "Up to 4, with alt text" },
      { name: "Bluesky", target: "Your handle", needs: "An app password", images: "Up to 4, with alt text" },
      { name: "Folder", target: "A Markdown file per post", needs: "Nothing", images: "Listed in the file" },
    ],
    note: "Tokens live in an encrypted vault in `~/.kongkow`, sealed with a key on this computer.",
  },
  install: {
    title: "Install the command line",
    label: "Install command for macOS and Linux",
    scrollHint: "Scroll sideways to see the whole line.",
    windows: "On Windows, download the zip from",
    releases: "GitHub Releases",
    check: "Then check it:",
  },
  faq: {
    title: "Three more answers",
    items: [
      {
        q: "Does it cost anything?",
        a: "The command line is free and open source (AGPL-3.0), with a commercial license for when the AGPL does not fit. The apps and Kongkow Cloud will be the paid plan; they have no price yet.",
        proofs: ["license", "commercial"],
      },
      {
        q: "Do I need an account?",
        a: "No. The command line sends no usage data. It contacts a network only to send a post you asked for, or to test a token.",
        proofs: ["noTelemetry"],
      },
      {
        q: "What happened to the old Kongkow with its feed and messages?",
        a: "That hosted service is retired, and this site has no sign-in any more. The terms and privacy pages still describe it, with a note at the top.",
        proofs: [],
      },
    ],
  },
  footer: {
    tag: "Kongkow is made by Efolusi in Indonesia.",
    links: [
      { label: "Source", href: REPO_URL },
      { label: "Releases", href: RELEASES_URL },
      { label: "License", href: LICENSE_URL },
      { label: "Efolusi", href: EFOLUSI_URL },
      { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    ],
    legal: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
      { label: "Data deletion", href: "/data-deletion" },
      { label: "Security challenge", href: "/security-challenge" },
    ],
    rights: "All rights reserved.",
  },
  notFound: {
    title: "This page is not here.",
    body: "The link may be old, or the page may have moved.",
    home: "Go to the Kongkow home page",
  },
}

const id: Copy = {
  htmlLang: "id",
  ogLocale: "id_ID",
  meta: {
    title: "Kongkow · kirim, balas, dan pantau dari komputer sendiri",
    description:
      "Kongkow adalah baris perintah sumber terbuka yang bisa dijalankan oleh Anda dan agen AI. Saat ini Kongkow menulis draf, menjadwalkan, dan menerbitkan ke Telegram, Mastodon, Bluesky, dan satu map. Berikutnya: membaca, membalas, dan memantau.",
    card: "Kirim, balas, dan pantau jaringan sosial dari komputer sendiri",
  },
  header: {
    homeLabel: "Beranda Kongkow",
    skipLabel: "Lompat ke konten",
    navLabel: "Bagian halaman",
    nav: { plan: "Rencana", today: "Terminal", install: "Pasang" },
    otherLanguage: { label: "English", lang: "en" },
    themeToLight: "Ganti ke tema terang",
    themeToDark: "Ganti ke tema gelap",
  },
  hero: {
    title: "Kirim, balas, dan pantau semua jaringan sosial dari komputer sendiri.",
    sub: "Itulah arah Kongkow. Saat ini baris perintah sumber terbukanya menulis draf, menjadwalkan, dan menerbitkan ke Telegram, Mastodon, Bluesky, dan map, dan agen AI Anda juga bisa menjalankannya.",
    install: "Pasang Kongkow",
    source: "Baca kode sumber",
    outputLabel: "Menerbitkan satu kiriman ke dua map",
    outputNote: "Keluaran asli, kiriman contoh",
  },
  plan: {
    title: "Rencana lengkapnya",
    lede: "Pertama, baris perintah sumber terbuka yang gratis. Aplikasi dan layanan terkelola menyusul sebagai paket berbayar.",
    todayLabel: "Sudah berjalan",
    nextLabel: "Arah berikutnya",
    notYet: "Belum ada.",
    abilities: [
      {
        title: "Terbitkan di tempat Anda biasa mengirim",
        today: [
          { text: "Satu kiriman ke Telegram, Mastodon, Bluesky, atau map, ke satu tujuan atau beberapa sekaligus.", proofs: ["destinations"] },
          { text: "Simulasi dulu, dan semua tujuan diperiksa sebelum ada yang terkirim.", proofs: ["dryRun", "manyAtOnce"] },
          { text: "Sampai empat gambar dengan teks alternatif di Mastodon dan Bluesky.", proofs: ["images", "altText"] },
        ],
        next: ["LinkedIn, Threads, dan X.", "Impor banyak kiriman dari satu berkas, dan kirim ulang kiriman lama."],
      },
      {
        title: "Kirim sesuai jadwal",
        today: [
          { text: "Waktu pilihan sendiri dengan `--at`, atau slot harian kosong berikutnya di setiap tujuan.", proofs: ["scheduleAt", "slots"] },
          { text: "Penjadwal di komputer atau peladen sendiri, dengan panduan launchd dan systemd.", proofs: ["runner", "selfHost"] },
        ],
        next: ["Kiriman Mastodon dijadwalkan di peladennya, jadi terkirim saat laptop tertutup."],
      },
      {
        title: "Tahu apa yang sudah terkirim",
        today: [
          { text: "Tautan langsung setiap kiriman di Mastodon, Bluesky, dan kanal Telegram publik, atau jalur berkasnya.", proofs: ["liveLink", "filePath"] },
          { text: "`doctor` menguji token setiap tujuan berjadwal sebelum waktunya tiba.", proofs: ["tokenCheck"] },
          { text: "Pemberitahuan saat kiriman terjadwal gagal, dan catatan perubahan di `audit`.", proofs: ["failNotice", "auditLog"] },
        ],
        next: [],
      },
      {
        title: "Bekerja bersama agen AI",
        today: [
          { text: "Satu perintah mengajari Claude Code, Codex, Cursor, dan Gemini CLI memakai Kongkow. Agen membaca JSON dengan `-o json`.", proofs: ["agents", "json"] },
          { text: "Token disegel di brankas, hanya ditampilkan kepada orang yang meminta dengan `--reveal`.", proofs: ["reveal"] },
          { text: "Tujuan yang dilindungi perlu persetujuan orang untuk setiap perubahan dan kiriman.", proofs: ["protectedDest"] },
        ],
        next: ["Peladen MCP lokal untuk agen.", "Lebih banyak agen: Cline, Kiro, dan Factory."],
      },
      {
        title: "Menjawab orang dan memantau",
        today: [],
        next: [
          "Komentar dan pesan langsung dari jaringan Anda, dibaca di satu tempat.",
          "Balasan dikirim dari sana, oleh Anda atau agen Anda.",
          "Topik, orang, dan lowongan kerja diikuti di semua jaringan.",
        ],
      },
    ],
    paid: {
      label: "Paket berbayar, belum tersedia",
      title: "Tambahan dari paket berbayar",
      items: [
        { name: "Aplikasi web", text: "Menulis, menjadwalkan, dan melihat antrean di peramban." },
        { name: "Aplikasi iPhone dan iPad", text: "Mengirim dari kamera, mendapat pemberitahuan, serta memantau dan mengendalikan Kongkow di komputer." },
        { name: "Kongkow Cloud", text: "Penjadwal terkelola yang tetap mengirim saat komputer mati, sinkronisasi antarperangkat, dan persetujuan untuk tim." },
      ],
      free: "Baris perintahnya tetap gratis dan bersumber terbuka.",
      watch: "Pantau rilis di GitHub untuk tahu kapan bagian berikutnya terbit.",
    },
  },
  today: {
    title: "Satu sesi di terminal",
    lede: "Dijalankan dengan tujuan berupa map dan kiriman contoh. Setiap blok adalah keluaran asli perintah.",
    steps: [
      {
        title: "Tentukan tujuan, lalu jadwalkan",
        body: "Tambahkan setiap tujuan sekali; map tidak perlu token. Pilih waktu atau slot kosong berikutnya, lalu `kongkow post status --run --every 1m` mengirim yang sudah waktunya.",
        runs: ["destAdd", "status"],
      },
      {
        title: "Periksa sebelum waktunya",
        body: "`doctor` menguji token setiap tujuan yang punya kiriman menunggu.",
        runs: ["doctor"],
      },
      {
        title: "Serahkan ke agen Anda",
        body: "Perintah ini menulis skill Kongkow di tempat agen mencari skill. `--dry-run` hanya menunjukkan tempatnya.",
        runs: ["guide"],
      },
    ],
  },
  destinations: {
    title: "Tujuan kiriman",
    head: { name: "Tujuan", target: "Mengirim ke", needs: "Perlu", images: "Gambar" },
    rows: [
      { name: "Telegram", target: "Obrolan atau kanal, lewat ID", needs: "Token bot", images: "Sebagai jalur berkas" },
      { name: "Mastodon", target: "Akun Anda di peladen Anda", needs: "Token akses dengan izin `write:statuses`", images: "Sampai 4, dengan teks alternatif" },
      { name: "Bluesky", target: "Handle Anda", needs: "Kata sandi aplikasi", images: "Sampai 4, dengan teks alternatif" },
      { name: "Map", target: "Satu berkas Markdown per kiriman", needs: "Tidak ada", images: "Dicantumkan di berkas" },
    ],
    note: "Token disimpan di brankas terenkripsi di `~/.kongkow`, disegel dengan kunci di komputer ini.",
  },
  install: {
    title: "Pasang baris perintahnya",
    label: "Perintah pemasangan untuk macOS dan Linux",
    scrollHint: "Geser ke samping untuk melihat seluruh baris.",
    windows: "Di Windows, unduh berkas zip dari",
    releases: "GitHub Releases",
    check: "Lalu periksa:",
  },
  faq: {
    title: "Tiga jawaban lagi",
    items: [
      {
        q: "Apakah berbayar?",
        a: "Baris perintahnya gratis dan bersumber terbuka (AGPL-3.0), dengan lisensi komersial jika AGPL tidak cocok. Aplikasi dan Kongkow Cloud akan menjadi paket berbayar; harganya belum ada.",
        proofs: ["license", "commercial"],
      },
      {
        q: "Apakah saya perlu akun?",
        a: "Tidak. Baris perintahnya tidak mengirim data pemakaian. Kongkow hanya menghubungi jaringan untuk mengirim kiriman yang Anda minta atau menguji token.",
        proofs: ["noTelemetry"],
      },
      {
        q: "Bagaimana nasib Kongkow lama yang punya feed dan pesan?",
        a: "Layanan itu sudah dihentikan, dan situs ini tidak lagi punya fitur masuk. Halaman ketentuan dan privasi masih menjelaskannya, dengan catatan di bagian atas.",
        proofs: [],
      },
    ],
  },
  footer: {
    tag: "Kongkow dibuat oleh Efolusi di Indonesia.",
    links: [
      { label: "Kode sumber", href: REPO_URL },
      { label: "Rilis", href: RELEASES_URL },
      { label: "Lisensi", href: LICENSE_URL },
      { label: "Efolusi", href: EFOLUSI_URL },
      { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    ],
    legal: [
      { label: "Ketentuan", href: "/terms" },
      { label: "Privasi", href: "/privacy" },
      { label: "Penghapusan data", href: "/data-deletion" },
      { label: "Tantangan keamanan", href: "/security-challenge" },
    ],
    rights: "Seluruh hak dilindungi. Halaman legal tersedia dalam bahasa Inggris.",
  },
  notFound: {
    title: "Halaman ini tidak ada.",
    body: "Tautannya mungkin sudah lama, atau halamannya sudah pindah.",
    home: "Ke beranda Kongkow",
  },
}

export const COPY: Record<Lang, Copy> = { en, id }
