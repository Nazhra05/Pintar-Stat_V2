// Content and checks for Kelas 1 Langkah 1.2 (docs/content/kelas-1/langkah-2.md). Numbers are illustrative.

/** 1 km = 1.000 m. */
const METERS_PER_KM = 1000;

/** Indonesian number format: dot for thousands, comma for decimals (118400 -> "118.400", 52.6 -> "52,6"). */
export function formatNumber(n: number): string {
  const [whole, fraction] = String(n).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return fraction ? `${grouped},${fraction}` : grouped;
}

/** Rounds away the binary noise of a sum such as 457000 + 52.6. */
function tidy(n: number): number {
  return Math.round(n * 10) / 10;
}

export function toKm(meters: number): number {
  return tidy(meters / METERS_PER_KM);
}

export type RoadRow = { kecamatan: string; meters: number };

export const MAIN_TITLE = "Panjang jalan kabupaten kondisi baik menurut kecamatan, 2025";
export const HEAD_M = "Panjang (m)";
export const HEAD_KM = "Panjang (km)";
export const ODD_KECAMATAN = "Pauh Duo";

/** The main sheet as it arrives: Pauh Duo holds 52,6, which was written in kilometers. */
export const ROAD_ROWS_START: RoadRow[] = [
  { kecamatan: "Sangir", meters: 118400 },
  { kecamatan: "Sungai Pagu", meters: 96700 },
  { kecamatan: "Sangir Balai Janggo", meters: 71500 },
  { kecamatan: "Sangir Jujuan", meters: 64200 },
  { kecamatan: "Sangir Batang Hari", meters: 58900 },
  { kecamatan: ODD_KECAMATAN, meters: 52.6 },
  { kecamatan: "Koto Parik Gadang Diateh", meters: 47300 },
];

/** Pauh Duo converted: 52,6 km is 52.600 m. */
export const ROAD_ROWS_FIXED: RoadRow[] = ROAD_ROWS_START.map((r) =>
  r.kecamatan === ODD_KECAMATAN ? { ...r, meters: 52600 } : r,
);

export function totalOf(rows: RoadRow[]): number {
  return tidy(rows.reduce((sum, r) => sum + r.meters, 0));
}

/** Bars are drawn from 0 to the longest road in every state of the chart. */
export const BAR_MAX_METERS = 118400;

export type CaseRowData = { kecamatan: string; text: string; odd?: true };
export type CaseId = "A" | "C" | "B";

export type CobaCase = {
  id: CaseId;
  title: string;
  head: string;
  rows: CaseRowData[];
  note: string;
  options: string[];
  answer: string;
  /** What each wrong option does to the bar, the ranking or the total. */
  wrong: Record<string, string>;
  /** The reason behind the right option. */
  right: string;
};

export const TRANSFER_CAPTION = "Satu lagi, dari kesehatan:";

export const CASES: Record<CaseId, CobaCase> = {
  A: {
    id: "A",
    title: MAIN_TITLE,
    head: HEAD_M,
    rows: ROAD_ROWS_START.map((r) => ({
      kecamatan: r.kecamatan,
      text: formatNumber(r.meters),
      ...(r.kecamatan === ODD_KECAMATAN ? { odd: true as const } : {}),
    })),
    note: "Catatan operator: Pauh Duo 52,6 km",
    options: ["52,6", "5.260", "52.600"],
    answer: "52.600",
    wrong: {
      "52,6": "Itu terbaca 52,6 meter. Batang Pauh Duo tetap hampir hilang dan total kurang sekitar 52,5 km.",
      "5.260": "Itu 5,26 km, bukan 52,6 km. Pauh Duo masih tampak terlalu pendek dan total kurang 47.340 m.",
    },
    right: "52,6 km sama dengan 52.600 m.",
  },
  C: {
    id: "C",
    title: "Panjang jalan kabupaten rusak ringan menurut kecamatan (km)",
    head: "Panjang (km)",
    rows: [
      { kecamatan: "Sangir", text: "14,2" },
      { kecamatan: "Sungai Pagu", text: "9,6" },
      { kecamatan: "Sangir Jujuan", text: "6,1" },
      { kecamatan: "Sangir Balai Janggo", text: "0,8", odd: true },
    ],
    note: "Catatan operator: Sangir Balai Janggo 0,8 km",
    options: ["0,8", "800", "0,0008"],
    answer: "0,8",
    wrong: {
      "800": "Itu terbaca 800 km, lebih panjang dari ketiga kecamatan lain digabung (29,9 km).",
      "0,0008": "Itu 0,8 meter, jadi batang Sangir Balai Janggo hilang dari grafik.",
    },
    right: "Kolomnya sudah dalam km dan 0,8 memang 0,8 km, jadi tidak perlu diubah.",
  },
  B: {
    id: "B",
    title: "Jarak rata-rata rumah ke Puskesmas menurut kecamatan (km)",
    head: "Jarak (km)",
    rows: [
      { kecamatan: "Sangir", text: "2,4" },
      { kecamatan: "Sungai Pagu", text: "3,1" },
      { kecamatan: "Sangir Jujuan", text: "1,8" },
      { kecamatan: "Pauh Duo", text: "850", odd: true },
    ],
    note: "Catatan operator: Pauh Duo 850 m",
    options: ["0,85", "850", "850.000"],
    answer: "0,85",
    wrong: {
      "850": "Itu terbaca 850 km, ratusan kali lebih jauh dari kecamatan lain; Pauh Duo tampak paling terpencil.",
      "850.000": "Itu 850.000 km: angkanya malah diperbesar seribu kali.",
    },
    right: "850 m sama dengan 0,85 km.",
  },
};

/** The instruction of a case: one sentence that names the cell, so it does not depend on the row's color. */
export function caseQuestion(c: CobaCase): string {
  const ask = `berapa nilai yang benar untuk sel ${c.rows.find((r) => r.odd)!.kecamatan}?`;
  return c.id === TRANSFER_CASE ? `${TRANSFER_CAPTION} ${ask}` : `${ask[0].toUpperCase()}${ask.slice(1)}`;
}

/** Cases A and C are shuffled once per visit; B is the transfer case and always comes last. */
export const SHUFFLED_CASES: CaseId[] = ["A", "C"];
export const TRANSFER_CASE: CaseId = "B";

export const KASUS_12 = {
  question: "Menurut grafik ini, Pauh Duo hampir tidak punya jalan kabupaten yang baik. Apa yang paling mungkin terjadi?",
  choices: ["Jalannya memang pendek sekali", "Angkanya salah ketik", "Angkanya ditulis dengan ukuran yang beda dari baris lain"],
  reveal: "Angkanya 52,6, ditulis dalam kilometer, sedangkan kolom ini meter. Batang Pauh Duo jadi hampir tak terlihat.",
} as const;

export type LihatBeat = {
  question: string;
  choices: string[];
  answer: string;
  wrong: Record<string, string>;
  right: string;
};

export const LIHAT_BEATS: [LihatBeat, LihatBeat] = [
  {
    question: "Setelah Pauh Duo dibetulkan menjadi 52.600, berapa total panjang jalan baik?",
    choices: ["457.052,6", "509.600", "509.652,6"],
    answer: "509.600",
    wrong: {
      "457.052,6": "Itu total sebelum dibetulkan, saat 52,6 dihitung seperti 52,6 meter.",
      "509.652,6": "Itu menjumlah 52,6 dan 52.600 sekaligus, jadi Pauh Duo terhitung dua kali.",
    },
    right: "Tepat! Satu sel dengan satuan lain membuat Pauh Duo hampir hilang dari grafik dan total kurang sekitar 52 km.",
  },
  {
    question: "Kabid minta tabel ini ditulis dalam km. Apa yang harus berubah?",
    choices: [
      "Hanya judul kolomnya, jadi (km)",
      "Semua angka dibagi 1.000 dan judul kolomnya jadi (km)",
      "Hanya angka Pauh Duo",
    ],
    answer: "Semua angka dibagi 1.000 dan judul kolomnya jadi (km)",
    wrong: {
      "Hanya judul kolomnya, jadi (km)": "Sangir akan tertulis 118.400 km, seribu kali lebih panjang dari yang sebenarnya (118,4 km).",
      "Hanya angka Pauh Duo": "Enam baris lain masih dalam meter, jadi satuannya kembali campur.",
    },
    right: "Tepat! Semua angka ikut berubah, supaya satu kolom tetap satu satuan.",
  },
];

export type Term12 = "Satuan" | "Ukuran";

/** Namai: wording follows the card (modul-01:361, :359); only "disebut" is added in the sentence. */
export const DEFINITIONS_12: { term: Term12; text: string; mistake: string }[] = [
  {
    term: "Satuan",
    text: "Besaran tertentu dalam data yang dipakai sebagai standar untuk mengukur, seperti meter atau kilometer.",
    mistake: "Itu menyebut unit pengukurannya, bukan besaran standar seperti meter.",
  },
  {
    term: "Ukuran",
    text: "Unit yang dipakai untuk mengukur jumlah, kadar, atau cakupan.",
    mistake: "Itu menyebut besaran standar seperti meter, bukan unit untuk mengukur jumlah, kadar, atau cakupan.",
  },
];
