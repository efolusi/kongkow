/**
 * Words inside the pictures of the three art directions (design branch only).
 *
 * The page story stays in ./story.ts (copied unchanged from the site-vision
 * branch). This file holds only what the drawn interface says: the example
 * post, the network previews, the week board, the agent thread and the inbox.
 *
 * Rules for the pictures:
 * - The example post is Kongkow's own release note, so nothing is invented.
 * - Every command shown exists in the v0.2.0 command line (see ./cli.ts):
 *   `post schedule NAME --to --at`, `--yes` for a protected destination,
 *   `post status`, `doctor`.
 * - Anything the command line cannot do yet (the board, the inbox, the apps)
 *   carries the label `goingLabel`, so a picture never claims a feature.
 * - No invented people: the sender of a reply is a role ("A reader on
 *   Mastodon"), never a name or a face.
 */

import type { Lang } from "./story"

export type Network = "telegram" | "mastodon" | "bluesky" | "folder"

export type Scene = {
  directionLabel: string
  directions: { a: string; b: string; c: string }
  goingLabel: string
  todayLabel: string
  examplePost: string
  post: {
    draftLabel: string
    draftName: string
    body: string
    alt: string
    imageLabel: string
  }
  networks: Record<Network, { name: string; where: string; meta: string }>
  folderFile: string
  /** Direction A */
  fan: { heading: string; lede: string }
  /** Direction B */
  week: {
    days: readonly string[]
    today: number
    title: string
    nowLabel: string
    agendaLabel: string
    slots: readonly { day: number; time: string; post: string; net: Network }[]
    cliLabel: string
  }
  check: { title: string; lede: string; points: readonly string[] }
  /** Direction C */
  thread: {
    title: string
    you: string
    agent: string
    ask: string
    draftIntro: string
    toolNeedsYes: string
    confirmTitle: string
    confirmDesc: string
    approvedNote: string
    done: string
  }
  inbox: {
    title: string
    lede: string
    items: readonly { net: Network; from: string; text: string; suggested?: string }[]
    suggestLabel: string
    filters: readonly string[]
  }
}

const en: Scene = {
  directionLabel: "Art direction",
  directions: { a: "A: one post, every room", b: "B: the week, laid out", c: "C: the agent asks first" },
  goingLabel: "Where it is going",
  todayLabel: "Works today",
  examplePost: "Example post",
  post: {
    draftLabel: "Draft",
    draftName: "launch",
    body: "Kongkow 0.2 is out. Schedule posts from your terminal, and let your AI agent do it with you.",
    alt: "The Kongkow megaphone on a sand background",
    imageLabel: "1 image with alt text",
  },
  networks: {
    telegram: { name: "Telegram", where: "Channel", meta: "Image listed as a file path" },
    mastodon: { name: "Mastodon", where: "@you", meta: "Image with alt text" },
    bluesky: { name: "Bluesky", where: "@you", meta: "Image with alt text" },
    folder: { name: "Folder", where: "~/site/posts", meta: "One Markdown file" },
  },
  folderFile: "20261219T114828Z_launch.md",
  fan: {
    heading: "One draft, shaped for each network",
    lede: "Write it once. Kongkow checks every destination before it sends anything.",
  },
  week: {
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    today: 3,
    title: "This week",
    nowLabel: "Now",
    agendaLabel: "Next three days",
    slots: [
      { day: 0, time: "09:00", post: "weekly-notes", net: "folder" },
      { day: 1, time: "12:30", post: "release-0-2", net: "mastodon" },
      { day: 1, time: "12:30", post: "release-0-2", net: "bluesky" },
      { day: 2, time: "18:30", post: "launch", net: "telegram" },
      { day: 3, time: "09:00", post: "how-to-slots", net: "mastodon" },
      { day: 3, time: "18:30", post: "launch", net: "folder" },
      { day: 4, time: "09:00", post: "agent-guide", net: "bluesky" },
      { day: 4, time: "18:30", post: "agent-guide", net: "telegram" },
      { day: 5, time: "10:00", post: "weekend-tip", net: "mastodon" },
      { day: 6, time: "18:30", post: "weekly-notes", net: "folder" },
    ],
    cliLabel: "What runs today: the same queue in the terminal",
  },
  check: {
    title: "Checked before the hour",
    lede: "`doctor` tests every destination that has a post waiting, so a dead token shows up before the post is due, not after.",
    points: ["Every token tested", "Failed jobs listed", "A notice when a post fails"],
  },
  thread: {
    title: "Your agent, with your yes",
    you: "You",
    agent: "Your agent",
    ask: "Post the 0.2 release note to Mastodon and Bluesky tonight at 19:00.",
    draftIntro: "Here is the draft. Mastodon is a protected destination, so it needs your yes.",
    toolNeedsYes: "Needs a person's yes",
    confirmTitle: "Schedule launch to mastodon, bluesky at 19:00?",
    confirmDesc: "Protected destination: mastodon",
    approvedNote: "Approved by you",
    done: "Scheduled. Both posts go out at 19:00.",
  },
  inbox: {
    title: "Replies, in one place",
    lede: "Comments and direct messages from your networks, read in one place and answered by you or your agent.",
    items: [
      { net: "mastodon", from: "A reader on Mastodon", text: "Does the scheduler need my laptop to stay on?", suggested: "Today, yes: the scheduler runs on your computer or server. Kongkow Cloud is meant to keep posting while it is off." },
      { net: "bluesky", from: "A reader on Bluesky", text: "Which agents can use it?" },
      { net: "telegram", from: "Your channel", text: "3 new comments on the launch post" },
    ],
    suggestLabel: "Draft from your agent",
    filters: ["All", "Mastodon", "Bluesky", "Telegram"],
  },
}

const id: Scene = {
  directionLabel: "Arah visual",
  directions: { a: "A: satu kiriman, semua ruang", b: "B: seminggu dalam satu papan", c: "C: agen bertanya dulu" },
  goingLabel: "Arah berikutnya",
  todayLabel: "Sudah berjalan",
  examplePost: "Kiriman contoh",
  post: {
    draftLabel: "Draf",
    draftName: "launch",
    body: "Kongkow 0.2 sudah rilis. Jadwalkan kiriman dari terminal, dan biarkan agen AI Anda ikut mengerjakannya.",
    alt: "Megafon Kongkow di atas latar pasir",
    imageLabel: "1 gambar dengan teks alternatif",
  },
  networks: {
    telegram: { name: "Telegram", where: "Kanal", meta: "Gambar sebagai jalur berkas" },
    mastodon: { name: "Mastodon", where: "@you", meta: "Gambar dengan teks alternatif" },
    bluesky: { name: "Bluesky", where: "@you", meta: "Gambar dengan teks alternatif" },
    folder: { name: "Map", where: "~/site/posts", meta: "Satu berkas Markdown" },
  },
  folderFile: "20261219T114828Z_launch.md",
  fan: {
    heading: "Satu draf, disesuaikan untuk setiap jaringan",
    lede: "Tulis sekali. Kongkow memeriksa semua tujuan sebelum ada yang terkirim.",
  },
  week: {
    days: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    today: 3,
    title: "Minggu ini",
    nowLabel: "Sekarang",
    agendaLabel: "Tiga hari ke depan",
    slots: en.week.slots,
    cliLabel: "Yang sudah berjalan: antrean yang sama di terminal",
  },
  check: {
    title: "Diperiksa sebelum waktunya",
    lede: "`doctor` menguji setiap tujuan yang punya kiriman menunggu, jadi token mati ketahuan sebelum kiriman jatuh tempo, bukan sesudahnya.",
    points: ["Setiap token diuji", "Tugas gagal dicantumkan", "Pemberitahuan saat kiriman gagal"],
  },
  thread: {
    title: "Agen Anda, dengan persetujuan Anda",
    you: "Anda",
    agent: "Agen Anda",
    ask: "Kirim catatan rilis 0.2 ke Mastodon dan Bluesky malam ini pukul 19.00.",
    draftIntro: "Ini drafnya. Mastodon adalah tujuan yang dilindungi, jadi perlu persetujuan Anda.",
    toolNeedsYes: "Perlu persetujuan orang",
    confirmTitle: "Jadwalkan launch ke mastodon, bluesky pukul 19.00?",
    confirmDesc: "Tujuan dilindungi: mastodon",
    approvedNote: "Disetujui oleh Anda",
    done: "Terjadwal. Kedua kiriman terbit pukul 19.00.",
  },
  inbox: {
    title: "Balasan di satu tempat",
    lede: "Komentar dan pesan langsung dari jaringan Anda, dibaca di satu tempat dan dijawab oleh Anda atau agen Anda.",
    items: [
      { net: "mastodon", from: "Pembaca di Mastodon", text: "Apakah penjadwalnya butuh laptop saya tetap menyala?", suggested: "Saat ini ya: penjadwal berjalan di komputer atau peladen Anda. Kongkow Cloud dirancang agar tetap mengirim saat komputer mati." },
      { net: "bluesky", from: "Pembaca di Bluesky", text: "Agen apa saja yang bisa memakainya?" },
      { net: "telegram", from: "Kanal Anda", text: "3 komentar baru di kiriman peluncuran" },
    ],
    suggestLabel: "Draf dari agen Anda",
    filters: ["Semua", "Mastodon", "Bluesky", "Telegram"],
  },
}

export const SCENES: Record<Lang, Scene> = { en, id }

/** Each network keeps one card tone in every direction and both themes. */
export const NETWORK_TONE: Record<Network, "copper" | "cocoa" | "sand" | "olive"> = {
  telegram: "copper",
  mastodon: "cocoa",
  bluesky: "sand",
  folder: "olive",
}

export const NETWORK_ICON: Record<Network, string> = {
  telegram: "send",
  mastodon: "message-square",
  bluesky: "at-sign",
  folder: "folder",
}
