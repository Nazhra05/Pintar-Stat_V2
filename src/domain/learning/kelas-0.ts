// Content and answer checks for Kelas 0 Langkah 0.1 to 0.3
// (docs/content/kelas-0/langkah-1.md to langkah-3.md). Numbers are illustrative.

import { parseIdNumber } from "@/domain/learning/id-number";

/* ---------- Langkah 0.1: Data atau statistik? ---------- */

export type SortTray = "mentah" | "olah";

export type SortCard = {
  text: string;
  /** Chip label once the card sits in a tray; never truncated. */
  short: string;
  tray: SortTray;
  preview: string[];
  /** Shown on request after a wrong tray ("Kenapa?"): explains the mistake in thinking. */
  mistake: string;
  /** Shown on request after a right tray ("Kenapa?"). */
  why: string;
  /** Card 4 shows a small bar chart instead of text lines. */
  chart?: { label: string; value: number }[];
};

export const SORT_CARDS: SortCard[] = [
  {
    text: "Buku register kunjungan Puskesmas Sangir hari ini", short: "Buku register", mistake: "Buku ini memang berisi angka jam dan nama, tapi tiap baris masih satu pasien. Belum ada yang dihitung.", why: "Buku ini mencatat pasien satu per satu. Belum ada yang dihitung.",
    tray: "mentah",
    preview: ["08.10 | Ny. S | Periksa hamil", "08.25 | An. F | Imunisasi", "08.40 | Tn. H | Berobat umum", "..."],
  },
  { text: "Jumlah kunjungan Puskesmas Sangir bulan Desember", short: "Jumlah kunjungan", mistake: "412 memang berasal dari catatan, tapi angka ini sudah hasil menghitung semua kunjungan. Catatannya sudah diolah.", why: "412 adalah jumlah semua kunjungan sebulan. Sudah dihitung, jadi sudah diolah.", tray: "olah", preview: ["412 kunjungan"] },
  {
    text: "Formulir pendaftaran pasien Ny. S", short: "Formulir pasien", mistake: "Formulir ini memang punya angka (umur 27), tapi isinya data satu pasien apa adanya. Belum ada yang dihitung.", why: "Formulir mencatat satu pasien apa adanya. Belum ada yang dihitung.",
    tray: "mentah",
    preview: ["Nama: Ny. S", "Umur: 27", "Kecamatan: Sangir", "Layanan: Periksa hamil"],
  },
  {
    text: "Grafik kunjungan Puskesmas Sangir per kecamatan bulan ini", short: "Grafik kunjungan", mistake: "Grafik ini memang tidak menampilkan angka, tapi tiap batangnya adalah jumlah kunjungan yang sudah dihitung.", why: "Tiap batang adalah jumlah kunjungan satu kecamatan. Sudah dihitung, jadi sudah diolah.",
    tray: "olah",
    preview: [],
    chart: [
      { label: "Sangir", value: 236 },
      { label: "Sangir Jujuan", value: 58 },
      { label: "Sangir Balai Janggo", value: 61 },
      { label: "Sangir Batang Hari", value: 57 },
    ],
  },
  {
    text: "Berat badan balita di posyandu", short: "Berat balita", mistake: "Ini memang deretan angka, tapi tiap angka masih milik satu balita. Belum ada yang dihitung dari semuanya.", why: "Ini berat tiap balita, satu per satu. Belum diringkas.",
    tray: "mentah",
    preview: ["A. | 12,1 kg", "B. | 9,8 kg", "C. | 11,4 kg", "D. | 10,6 kg", "E. | 13,0 kg", "F. | 9,2 kg"],
  },
  { text: "Rata-rata umur ibu hamil yang periksa bulan ini", short: "Rata-rata umur", mistake: "27 tahun memang terlihat seperti umur satu orang, tapi ini rata-rata dari banyak ibu hamil. Sudah dihitung.", why: "27 tahun adalah rata-rata umur banyak ibu hamil. Sudah dihitung, jadi sudah diolah.", tray: "olah", preview: ["27 tahun"] },
  {
    text: "Daftar nilai ujian 30 siswa kelas 6", short: "Nilai siswa", mistake: "Ini memang daftar nilai, tapi tiap nilai masih milik satu siswa. Belum ada yang dihitung dari semuanya.", why: "Ini nilai tiap siswa, satu per satu. Belum diringkas.",
    tray: "mentah",
    preview: ["R. | 78", "S. | 85", "T. | 64", "U. | 90", "V. | 72", "W. | 81"],
  },
];

/** Caption shown above the transfer card (the last one). */
export const SORT_TRANSFER_CAPTION = "Satu lagi, dari sekolah:";

/**
 * Screen 1 (Kasus) prediction: any answer moves on, then the reveal explains it.
 * Card 1 is the worked example that lands in "Belum diolah".
 */
export const KASUS_01 = {
  question: "Dari buku ini, bisakah kamu langsung tahu jumlah pasien hari ini?",
  choices: ["Bisa, tinggal lihat", "Belum, harus dihitung dulu"],
  answer: "Belum, harus dihitung dulu",
  right: "Betul, harus dihitung dulu. Buku ini masih catatan per pasien, jadi masuk Belum diolah.",
  wrong: "Belum bisa. Buku ini masih catatan per pasien, harus dihitung dulu. Jadi masuk Belum diolah.",
} as const;

/** Screen 3 check: "Mana yang menjawab 'Berapa kunjungan bulan ini?' paling cepat?" */
export const FASTEST_ANSWER = {
  choices: ["Buku register", "Angka 412"],
  answer: "Angka 412",
  mistake: "Buku register memang bisa menjawab, tapi kamu harus menghitung 412 baris dulu. Angka 412 sudah jadi jawabannya.",
  why: "Satu angka ringkas langsung menjawab, tanpa menghitung lagi.",
} as const;

/**
 * Screen 4 (Namai): the learner names each definition (retrieval practice), shown one at
 * a time. Definition wording follows the source and must not be paraphrased (rejection test 6).
 */
export const DEFINITIONS_01: { term: "Data" | "Statistik"; text: string; mistake: string }[] = [
  {
    term: "Data",
    text: "Kumpulan fakta atau catatan yang masih mentah, belum diolah.",
    mistake: "Statistik adalah hasil olahan. Definisi ini menyebut 'masih mentah, belum diolah'.",
  },
  {
    term: "Statistik",
    text: "Data yang sudah diolah menjadi ringkasan, misalnya jumlah, persentase, atau rata-rata.",
    mistake: "Data masih mentah. Definisi ini menyebut 'sudah diolah menjadi ringkasan'.",
  },
];

/* ---------- Langkah 0.2: Mengolah data jadi statistik ---------- */

export type RegisterRow = { nama: string; kecamatan: string; layanan: string };

export const REGISTER_TITLE = "Register Kunjungan Puskesmas Sangir, 16 Desember";

export const REGISTER: RegisterRow[] = [
  { nama: "Ny. S", kecamatan: "Sangir", layanan: "Periksa hamil" },
  { nama: "An. F", kecamatan: "Sangir", layanan: "Imunisasi" },
  { nama: "Tn. H", kecamatan: "Sangir Jujuan", layanan: "Berobat umum" },
  { nama: "Ny. R", kecamatan: "Sangir", layanan: "KB" },
  { nama: "An. D", kecamatan: "Sangir", layanan: "Imunisasi" },
  { nama: "Tn. A", kecamatan: "Sangir Balai Janggo", layanan: "Berobat umum" },
  { nama: "Ny. M", kecamatan: "Sangir Batang Hari", layanan: "Periksa hamil" },
  { nama: "An. K", kecamatan: "Sangir", layanan: "Berobat umum" },
];

export const RECAP_KECAMATAN = ["Sangir", "Sangir Jujuan", "Sangir Balai Janggo", "Sangir Batang Hari"] as const;

export const RECAP_EXPECTED = RECAP_KECAMATAN.map((k) => REGISTER.filter((r) => r.kecamatan === k).length);

/** Illustrative recap of a month of 412 visits, shown on the Lihat screen. */
export const MONTH_RECAP = [236, 58, 61, 57] as const;
export const MONTH_ROWS = MONTH_RECAP.reduce((a, b) => a + b, 0);

// Counted by eye and typed as a number: this Langkah teaches processing, not spreadsheet formulas.
export function checkRecapEntry(index: number, input: string): { value: number | null; ok: boolean } {
  const value = parseIdNumber(input);
  return { value, ok: value === RECAP_EXPECTED[index] };
}

export function recapEntryFeedback(index: number): string {
  return `Kalau angka ini salah, kepala Puskesmas salah membaca dari kecamatan mana pasien paling banyak. Hitung lagi pasien dari ${RECAP_KECAMATAN[index]}.`;
}

export const RECAP_ENTRY_WHY = "Setiap baris di buku adalah satu pasien, jadi angkanya adalah jumlah baris dengan kecamatan yang sama.";

export const RECAP_TOTAL_WRONG =
  "Kalau totalnya salah, rekap tidak cocok dengan isi buku. Jumlahkan lagi angka di rekap.";

export const RECAP_TOTAL_WHY = "Buku punya 8 baris dan rekapmu juga berjumlah 8, jadi tidak ada pasien yang terlewat atau terhitung dua kali.";

/** Screen 1 (Kasus) prediction, checked against the recap once the total is right. */
export const KASUS_02_QUESTION = "Kepala Puskesmas bertanya: dari kecamatan mana pasien terbanyak hari ini? Tebak dulu.";

export function kasus02Reveal(guess: string): string {
  const top = RECAP_KECAMATAN[RECAP_EXPECTED.indexOf(Math.max(...RECAP_EXPECTED))];
  const most = Math.max(...RECAP_EXPECTED);
  return guess === top
    ? `Tebakanmu ${guess}, dan rekapmu membuktikannya: ${most} pasien.`
    : `Tebakanmu ${guess}. Rekapmu menunjukkan ${top} paling banyak: ${most} pasien.`;
}

/** Screen 4 predict question, answered before the 412-row animation plays. */
export const PREDICT_RECAP = {
  question: "Sebulan nanti bukunya 412 baris. Rekapnya jadi berapa baris?",
  choices: ["Tetap 4 baris", "412 baris"],
  answer: "Tetap 4 baris",
  wrong: "Rekap tetap satu baris per kecamatan. Yang bertambah hanya angkanya.",
  why: "Rekap punya satu baris per kecamatan, jadi panjangnya tetap meski bukunya makin panjang.",
} as const;

export const BANSOS_TITLE = "Daftar penerima bansos";
export const BANSOS = [
  { nama: "Tn. B", kecamatan: "Sangir" },
  { nama: "Ny. L", kecamatan: "Pauh Duo" },
  { nama: "Tn. J", kecamatan: "Sangir" },
  { nama: "Ny. W", kecamatan: "Sungai Pagu" },
  { nama: "Tn. Y", kecamatan: "Sangir" },
];
export const BANSOS_QUESTION = "Berapa penerima dari Sangir?";
export const BANSOS_WRONG =
  "Kalau salah, bantuan untuk Sangir ikut salah hitung. Hitung lagi baris yang kecamatannya Sangir.";
export const BANSOS_WHY = "Hanya tiga baris yang kecamatannya Sangir: Tn. B, Tn. J, dan Tn. Y.";

export function checkBansosCount(input: string): { value: number | null; ok: boolean } {
  const value = parseIdNumber(input);
  return { value, ok: value === BANSOS.filter((r) => r.kecamatan === "Sangir").length };
}

export function checkRecapTotal(input: string): { value: number | null; ok: boolean } {
  const value = parseIdNumber(input);
  return { value, ok: value === REGISTER.length };
}

/* ---------- Langkah 0.3: Dari mana datanya? ---------- */

export type Method = "A" | "B" | "C";

export const METHODS: { id: Method; caption: string; result: string }[] = [
  { id: "A", caption: "Datangi semua", result: "Semua didatangi. Hasilnya lengkap, tapi pekerjaannya sangat besar." },
  { id: "B", caption: "Tanya sebagian", result: "Hanya sebagian yang ditanya. Hasilnya perkiraan untuk semua." },
  { id: "C", caption: "Ambil dari catatan", result: "Tidak ada yang didatangi. Angkanya dari catatan yang sudah ada." },
];

export const NEEDS: { text: string; method: Method; wrong: Partial<Record<Method, string>> }[] = [
  {
    text: "BPS butuh data setiap penduduk Solok Selatan, langsung dari tiap rumah tangga. Tidak boleh ada yang terlewat.",
    method: "A",
    wrong: {
      B: "Hanya sebagian yang ditanya, padahal tidak boleh ada yang terlewat.",
      C: "BPS butuh data langsung dari tiap rumah tangga, bukan dari catatan yang sudah ada.",
    },
  },
  {
    text: "Dinas Kesehatan ingin tahu kebiasaan cuci tangan ibu balita. Ibu balita ada ribuan, waktunya hanya seminggu.",
    method: "B",
    wrong: {
      A: "Ribuan ibu balita tidak terjangkau semua dalam seminggu.",
      C: "Kebiasaan cuci tangan tidak tercatat di laporan mana pun. Harus ada yang ditanya.",
    },
  },
  {
    text: "Dinas Kesehatan butuh jumlah ibu hamil bulan ini. Setiap bidan desa sudah punya laporan bulanan.",
    method: "C",
    wrong: {
      A: "Tidak perlu mendatangi siapa pun. Laporan bidan desa sudah memuat setiap ibu hamil.",
      B: "Tidak perlu mendatangi siapa pun. Laporan bidan desa sudah memuat setiap ibu hamil.",
    },
  },
  {
    text: "Dinas Pertanian butuh luas tanam bulan ini. Setiap penyuluh sudah mengirim laporan bulanan.",
    method: "C",
    wrong: {
      A: "Tidak perlu mendatangi siapa pun. Laporan penyuluh sudah memuat luas tanam.",
      B: "Tidak perlu mendatangi siapa pun. Laporan penyuluh sudah memuat luas tanam.",
    },
  },
];

export function methodFeedback(needIndex: number, method: Method): string | null {
  const need = NEEDS[needIndex];
  return need.method === method ? null : (need.wrong[method] ?? null);
}

/** Screen 3 check: "Rekap kunjungan di Langkah 0.2 tadi didapat dengan cara apa?" */
export const RECAP_METHOD = {
  answer: "C" as Method,
  wrong: "Kamu tidak mendatangi atau menanyai siapa pun. Kamu menghitung dari buku register.",
};
