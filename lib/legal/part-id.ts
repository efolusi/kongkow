import { CONTACT_EMAIL, SITE_HOST } from "../addresses"
import type { LegalPart } from "./part"

/**
 * The Kongkow part of the Terms of service and the Privacy notice, in
 * Indonesian. Same sections and the same facts as part-en.ts.
 */
const links = { terms: "/id/terms", privacy: "/id/privacy" }

export const termsPart: LegalPart = {
  links,
  meta: {
    title: "Ketentuan layanan · Kongkow",
    description: "Ketentuan untuk baris perintah Kongkow dan situs web ini.",
  },
  title: "Ketentuan layanan Kongkow",
  scope: [
    {
      ul: [
        "**Kongkow**, baris perintah yang berjalan di perangkat Anda. Lihat [Kongkow](#kongkow).",
        `**${SITE_HOST}**, situs web ini. Lihat [Situs web ini](#site).`,
      ],
    },
  ],
  sections: [
    {
      id: "kongkow",
      head: "Kongkow",
      blocks: [
        "Kongkow adalah baris perintah untuk menulis draf, menjadwalkan, dan menerbitkan kiriman Anda ke jejaring sosial yang Anda hubungkan. Kongkow berjalan di komputer atau server Anda sendiri, sehingga bagian [Perangkat lunak yang berjalan di perangkat Anda](#device) berlaku untuknya. Kami tidak menjalankan layanan Kongkow untuk Anda, dan Kongkow tidak memakai akun di tempat kami.",
        "Draf, jadwal, dan token Anda tetap berada di folder `~/.kongkow` di perangkat Anda. Kongkow mengirim kiriman hanya ke tujuan yang Anda sebut, pada waktu yang Anda tentukan. Untuk menghapus apa yang disimpan Kongkow, hapus folder itu.",
        "Kode sumbernya diterbitkan di bawah GNU Affero General Public License versi 3 (AGPL-3.0). Lisensi komersial tersedia untuk pemakaian yang tidak cocok dengan AGPL. Lihat [Lisensi open source](#licences).",
      ],
    },
    {
      id: "networks",
      head: "Jejaring tujuan kiriman Anda",
      blocks: [
        "Kongkow menerbitkan ke Telegram, Mastodon, dan Bluesky dengan akun dan token Anda sendiri. Masing-masing adalah layanan perusahaan atau komunitas lain, sehingga bagian [Layanan perusahaan lain](#third-party) berlaku.",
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
        `Laporkan masalah keamanan di Kongkow atau di situs web ini secara tertutup, ke ${CONTACT_EMAIL}. Jangan membuka isu publik untuk itu. Kami tidak menjalankan program hadiah temuan celah.`,
      ],
    },
  ],
}

export const privacyPart: LegalPart = {
  links,
  meta: {
    title: "Pemberitahuan privasi · Kongkow",
    description: "Data pribadi yang ditangani baris perintah Kongkow dan situs web ini.",
  },
  title: "Pemberitahuan privasi Kongkow",
  scope: [
    {
      ul: [
        "**Kongkow**, baris perintah yang berjalan di perangkat Anda. Lihat [Kongkow](#kongkow).",
        `**${SITE_HOST}**, situs web ini. Lihat [Situs web ini](#site).`,
      ],
    },
  ],
  sections: [
    {
      id: "kongkow",
      head: "Kongkow",
      blocks: [
        "Kongkow berjalan di perangkat Anda, sehingga bagian [Perangkat lunak di perangkat Anda](#device) berlaku untuknya. Kami tidak menerima data apa pun yang ditanganinya: draf, jadwal, token, maupun catatan kiriman yang Anda terbitkan.",
        "Kongkow tidak mengirim data pemakaian. Kongkow menghubungi sebuah jejaring hanya untuk menerbitkan apa yang Anda minta atau untuk menguji token yang Anda berikan.",
        "Token disimpan terenkripsi dalam brankas di dalam `~/.kongkow`. Kunci brankas itu tetap berada di perangkat Anda.",
      ],
    },
    {
      id: "networks",
      head: "Jejaring tujuan kiriman Anda",
      blocks: [
        "Saat Kongkow menerbitkan kiriman, perangkat Anda mengirim teks, gambar, dan token Anda langsung ke jejaring yang Anda pilih: Telegram, Mastodon, atau Bluesky. Jejaring itu memproses data tersebut menurut pemberitahuan privasinya sendiri. Kami tidak terlibat di dalamnya.",
      ],
    },
    {
      id: "deletion",
      head: "Menghapus data Anda",
      blocks: [
        "Kami tidak menyimpan data Kongkow tentang Anda, sehingga tidak ada yang perlu kami hapus. Untuk menghapus apa yang disimpan Kongkow, hapus folder `~/.kongkow` di perangkat Anda. Untuk menghapus kiriman yang sudah terbit, hapus di jejaring yang menyimpannya.",
        `Jika Anda pernah menulis kepada kami, Anda dapat meminta kami menghapus pesan itu: ${CONTACT_EMAIL}.`,
      ],
    },
    {
      id: "site",
      head: "Situs web ini",
      blocks: [
        "Situs web ini tidak memasang cookie dan tidak menjalankan skrip analitik. Situs ini menyimpan satu nilai di peramban Anda, yaitu pilihan tema terang atau gelap, yang tidak pernah keluar dari peramban Anda.",
        "Cloudflare menyajikan situs web ini untuk kami. Seperti situs web lain, Cloudflare memproses alamat asal perangkat Anda dan permintaan yang dibuatnya, untuk mengirim halaman dan menjaga keamanan situs. Dasar pemrosesan: kepentingan yang sah.",
      ],
    },
  ],
}
