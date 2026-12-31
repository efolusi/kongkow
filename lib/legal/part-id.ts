import { CONTACT_EMAIL, SITE_HOST } from "../addresses"
import { SECURITY_EMAIL } from "./base/legal-base-en.js"
import { webAnalytics } from "./base/legal-base-id.js"
import { LEGAL_PATHS, type DeletionPage, type LegalPart } from "./part"

/**
 * The Kongkow part of the Terms of service and the Privacy notice, in
 * Indonesian. Same sections and the same facts as part-en.ts.
 */
const links = { terms: LEGAL_PATHS.terms.id, privacy: LEGAL_PATHS.privacy.id }

export const termsPart: LegalPart = {
  links,
  updated: "2026-12-26",
  meta: {
    title: "Ketentuan layanan · Kongkow",
    description: "Ketentuan untuk command line Kongkow dan situs web ini: lisensi, konten Anda, batas tanggung jawab kami, dan cara menghubungi kami.",
  },
  title: "Ketentuan layanan Kongkow",
  scope: [
    {
      ul: [
        "**Kongkow**, command line yang berjalan di perangkat Anda. Lihat [Kongkow](#kongkow).",
        `**${SITE_HOST}**, situs web ini. Lihat [Situs web ini](#site).`,
      ],
    },
  ],
  sections: [
    {
      id: "kongkow",
      head: "Kongkow",
      blocks: [
        "Kongkow adalah command line untuk menulis draf, menjadwalkan, dan menerbitkan kiriman Anda ke jejaring sosial yang Anda hubungkan. Kongkow berjalan di komputer atau server Anda sendiri sehingga bagian [Perangkat lunak yang berjalan di perangkat Anda](#device) berlaku untuknya. Kami tidak menjalankan layanan Kongkow untuk Anda, dan untuk memakai Kongkow, Anda tidak memerlukan akun di kami.",
        "Draf, jadwal, dan token Anda tetap berada di map `~/.kongkow` di perangkat Anda, atau di map yang ditetapkan `KONGKOW_HOME`. Kongkow mengirim kiriman hanya ke tujuan yang Anda sebut, pada waktu yang Anda tentukan. Untuk menghapus apa yang disimpan Kongkow, hapus map itu. Kiriman yang ditulis Kongkow ke tujuan berupa map tetap berada di map pilihan Anda sampai Anda menghapusnya.",
        "Kode sumbernya diterbitkan di bawah GNU Affero General Public License versi 3 (AGPL-3.0). Lisensi komersial tersedia untuk pemakaian yang tidak cocok dengan AGPL. Lihat [Lisensi open source](#licences).",
      ],
    },
    {
      id: "networks",
      head: "Jejaring tujuan kiriman Anda",
      blocks: [
        "Kongkow menerbitkan ke Telegram, Mastodon, dan Bluesky dengan akun dan token Anda sendiri. Masing-masing adalah layanan perusahaan atau komunitas lain sehingga bagian [Layanan perusahaan lain](#third-party) berlaku.",
        "Apa yang Anda terbitkan adalah konten Anda dan tanggung jawab Anda. Kiriman yang sudah terbit disimpan oleh jejaring yang menerimanya. Untuk menghapusnya, hapus di sana, menurut aturan jejaring itu.",
        "Kiriman terjadwal hanya terbit selama penjadwal Kongkow berjalan di perangkat Anda. Kami tidak menjanjikan bahwa sebuah jejaring menerima kiriman atau tidak mengubah antarmukanya.",
      ],
    },
    {
      id: "site",
      head: "Situs web ini",
      blocks: [
        `${SITE_HOST} menjelaskan Kongkow dan menautkan kode sumber serta rilisnya. Situs ini tidak punya halaman masuk, formulir, atau pembayaran.`,
      ],
    },
    {
      id: "reports",
      head: "Laporan keamanan",
      blocks: [
        `Untuk melaporkan masalah keamanan di Kongkow atau di situs web ini, kirim email ke ${SECURITY_EMAIL} secara pribadi beserta rinciannya. Kami tidak menjalankan program hadiah temuan celah.`,
      ],
    },
  ],
}

export const privacyPart: LegalPart = {
  links,
  updated: "2027-01-01",
  meta: {
    title: "Pemberitahuan privasi · Kongkow",
    description: "Data pribadi yang ditangani command line Kongkow dan situs web ini, tempat data itu disimpan, siapa yang menerimanya, dan hak Anda atasnya.",
  },
  title: "Pemberitahuan privasi Kongkow",
  scope: [
    {
      ul: [
        "**Kongkow**, command line yang berjalan di perangkat Anda. Lihat [Kongkow](#kongkow).",
        `**${SITE_HOST}**, situs web ini. Lihat [Situs web ini](#site).`,
      ],
    },
  ],
  sections: [
    {
      id: "kongkow",
      head: "Kongkow",
      blocks: [
        "Kongkow berjalan di perangkat Anda sehingga bagian [Perangkat lunak di perangkat Anda](#device) berlaku untuknya. Kami tidak menerima data apa pun yang ditanganinya: baik draf, jadwal, token, maupun catatan kiriman yang Anda terbitkan. Semuanya tetap berada di `~/.kongkow` di perangkat Anda, atau di map yang ditetapkan `KONGKOW_HOME`.",
        "Kongkow tidak mengirim data pemakaian. Kongkow menghubungi sebuah jejaring hanya untuk menerbitkan apa yang Anda minta, untuk menguji token yang Anda berikan, atau untuk membaca akun dan batasnya saat Anda memintanya.",
        "Token disimpan terenkripsi dalam brankas di dalam map itu. Kunci brankas itu tetap berada di perangkat Anda.",
      ],
    },
    {
      id: "networks",
      head: "Jejaring tujuan kiriman Anda",
      blocks: [
        "Saat Kongkow menerbitkan kiriman, perangkat Anda mengirim teks dan token Anda langsung ke jejaring yang Anda pilih: Telegram, Mastodon, atau Bluesky. Gambar dikirim ke Mastodon dan Bluesky. Jejaring itu memproses data tersebut menurut pemberitahuan privasinya sendiri. Kami tidak terlibat di dalamnya.",
      ],
    },
    {
      id: "deletion",
      head: "Menghapus data Anda",
      blocks: [
        "Command line Kongkow tidak memberi kami data tentang Anda sehingga tidak ada yang perlu kami hapus darinya. Untuk menghapus apa yang disimpan Kongkow, hapus map Kongkow di perangkat Anda: `~/.kongkow`, atau map yang ditetapkan `KONGKOW_HOME`. Untuk menghapus kiriman yang sudah terbit, hapus di jejaring yang menyimpannya.",
        `Bila Anda pernah menulis kepada kami, kami menyimpan pesan Anda selama diperlukan untuk menjawab Anda dan untuk mencatat surat-menyurat itu. Dasar pemrosesan: kepentingan yang sah. Anda dapat meminta kami menghapusnya: [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL}).`,
      ],
    },
    {
      id: "site",
      head: "Situs web ini",
      blocks: [
        "Situs web ini memasang paling banyak dua cookie sendiri. `lang` menyimpan bahasa halaman yang terakhir Anda baca: setiap halaman yang Anda buka menulisnya, dan halaman awal terbuka dalam bahasa itu. `efolusi_theme` menyimpan tema terang atau gelap, dan hanya ditulis saat Anda memilih tema dengan tombol tema. Situs web lain di bawah `efolusi.com` ikut memakainya: situs-situs itu dapat membaca tema yang Anda pilih di sini, dan situs web ini mengikuti tema yang Anda pilih di salah satunya sampai Anda memilih tema di sini. Tema yang Anda pilih di sini juga disimpan di penyimpanan browser Anda. Setiap cookie berlaku satu tahun dan tidak memuat hal lain tentang Anda. Browser Anda mengirimkannya kepada kami pada setiap permintaan.",
        "Cloudflare menyajikan situs web ini untuk kami. Seperti pada situs web mana pun, Cloudflare memproses alamat IP perangkat Anda dan permintaan yang dibuatnya, untuk mengirim halaman dan menjaga keamanan situs. Untuk melindungi situs, Cloudflare dapat memasang cookie miliknya sendiri. Dasar pemrosesan: kepentingan yang sah. Log permintaan tersimpan di akun Cloudflare kami paling lama 7 hari, dan kami tidak menyimpan salinan lain. Lihat [Berapa lama kami menyimpan data](#retention).",
        webAnalytics,
      ],
    },
  ],
}

/** The data deletion page, in Indonesian. Same sections as deletionPage in part-en.ts. */
export const deletionPage: DeletionPage = {
  meta: {
    title: "Penghapusan data · Kongkow",
    description: "Cara menghapus data yang disimpan Kongkow di perangkat Anda dan cara meminta kami menghapus data yang kami simpan.",
  },
  title: "Menghapus data Kongkow Anda",
  intro: [
    `Kongkow menyimpan datanya di perangkat Anda. Karena itu, Anda menghapusnya di sana. Halaman ini menghimpun isi [pemberitahuan privasi](${links.privacy}) tentang penghapusan data.`,
  ],
  sections: ["deletion", "device", "rights", "contact"],
}
