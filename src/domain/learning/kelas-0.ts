// Content and answer checks for Kelas 0 Langkah 0.1 to 0.3
// (docs/content/kelas-0/langkah-1.md to langkah-3.md). Numbers are illustrative.

import { parseIdNumber } from "@/domain/learning/id-number";

/* ---------- Langkah 0.1: Data atau statistik? ---------- */

export type SortTray = "mentah" | "olah";

export const SORT_CARDS: { text: string; tray: SortTray; preview: string[] }[] = [
  {
    text: "Buku register kunjungan Puskesmas Sangir hari ini",
    tray: "mentah",
    preview: ["08.10 | Ny. S | Periksa hamil", "08.25 | An. F | Imunisasi", "08.40 | Tn. H | Berobat umum", "..."],
  },
  { text: "Jumlah kunjungan Puskesmas Sangir bulan Desember: 412", tray: "olah", preview: ["412 kunjungan"] },
  {
    text: "Formulir pendaftaran pasien Ny. S",
    tray: "mentah",
    preview: ["Nama: Ny. S", "Umur: 27", "Kecamatan: Sangir", "Layanan: Periksa hamil"],
  },
  { text: "Persentase balita yang sudah diimunisasi di Sangir: 92%", tray: "olah", preview: ["92% balita"] },
  {
    text: "Catatan kehadiran posyandu, satu baris per ibu",
    tray: "mentah",
    preview: ["Ny. A | hadir", "Ny. B | hadir", "Ny. C | tidak hadir", "..."],
  },
  { text: "Rata-rata umur ibu hamil yang periksa bulan ini: 27 tahun", tray: "olah", preview: ["27 tahun"] },
];

export function sortFeedback(cardIndex: number, tray: SortTray): string | null {
  if (SORT_CARDS[cardIndex].tray === tray) return null;
  return tray === "olah"
    ? "Ini masih catatan satu per satu. Belum ada yang dihitung atau diringkas."
    : "Ini sudah satu angka ringkas. Catatan aslinya sudah dihitung.";
}

/** Screen 3 check: "Mana yang menjawab 'Berapa kunjungan bulan ini?' paling cepat?" */
export const FASTEST_ANSWER = { choices: ["Buku register", "Angka 412"], answer: "Angka 412" } as const;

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

/** Illustrative recap of a month of 412 visits, shown after the daily recap is done. */
export const MONTH_RECAP = [236, 58, 61, 57] as const;
export const MONTH_ROWS = MONTH_RECAP.reduce((a, b) => a + b, 0);

// Counted by eye and typed as a number: this Langkah teaches processing, not spreadsheet formulas.
export function checkRecapEntry(index: number, input: string): { value: number | null; ok: boolean } {
  const value = parseIdNumber(input);
  return { value, ok: value === RECAP_EXPECTED[index] };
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
    text: "BPS ingin mendatangi dan mencatat setiap penduduk Solok Selatan, tanpa terkecuali.",
    method: "A",
    wrong: {
      B: "Hanya sebagian yang ditanya, padahal BPS ingin setiap penduduk tercatat.",
      C: "BPS ingin mendatangi setiap penduduk, bukan mengambil angka dari catatan.",
    },
  },
  {
    text: "Dinas Kesehatan ingin tahu kebiasaan cuci tangan ibu balita, tapi hanya sempat menanyai 150 ibu.",
    method: "B",
    wrong: {
      A: "Mendatangi semua ibu balita tidak mungkin dengan waktu yang ada.",
      C: "Kebiasaan cuci tangan tidak dicatat di mana pun. Harus ada yang ditanya.",
    },
  },
  {
    text: "Dinas Kesehatan butuh jumlah ibu hamil bulan ini. Bidan desa sudah mencatat setiap ibu hamil di laporan bulanan.",
    method: "C",
    wrong: {
      A: "Tidak perlu mendatangi siapa pun. Bidan desa sudah mencatat setiap ibu hamil.",
      B: "Tidak perlu mendatangi siapa pun. Bidan desa sudah mencatat setiap ibu hamil.",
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
