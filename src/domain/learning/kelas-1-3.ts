// Content and checks for Kelas 1 Langkah 1.3 (docs/content/kelas-1/langkah-3.md). Numbers are illustrative.
// Codes: Kepmendagri 100.1.1-6117 Tahun 2022, via docs/content/README.md shared rules.

export type Code = { code: string; name: string };

export const CODES: Code[] = [
  { code: "13.11.01", name: "Sangir" },
  { code: "13.11.02", name: "Sungai Pagu" },
  { code: "13.11.03", name: "Koto Parik Gadang Diateh" },
  { code: "13.11.04", name: "Sangir Jujuan" },
  { code: "13.11.05", name: "Sangir Batang Hari" },
  { code: "13.11.06", name: "Pauh Duo" },
  { code: "13.11.07", name: "Sangir Balai Janggo" },
];

export function nameOfCode(code: string): string {
  return CODES.find((c) => c.code === code)!.name;
}

export type WrittenRow = { written: string; count: number; code: string };

export const MAIN_TITLE = "Penerima bantuan sembako (keluarga), laporan operator, Desember";
export const MAIN_HEAD = "Kecamatan";
export const VALUE_HEAD = "Penerima";
export const CODE_HEAD = "Kode";

/** The sheet as the operator typed it (rows 2 to 7). */
export const MAIN_ROWS: WrittenRow[] = [
  { written: "Sangir", count: 120, code: "13.11.01" },
  { written: "Sungai Pagu", count: 150, code: "13.11.02" },
  { written: "Kec. Sangir", count: 85, code: "13.11.01" },
  { written: "Pauh Duo", count: 90, code: "13.11.06" },
  { written: "SANGIR", count: 40, code: "13.11.01" },
  { written: "Sangir Jujuan", count: 70, code: "13.11.04" },
];

export const MAIN_TOTAL = 555;

/** The linked chart groups by the typed text: six bars, highest first. */
export const CHART_ROWS: WrittenRow[] = [...MAIN_ROWS].sort((a, b) => b.count - a.count);

/** Bars are drawn from 0 to the merged Sangir count in every state of the chart. */
export const BAR_MAX = 245;

export type MergedRow = { name: string; count: number };

/** Groups rows that share a code and ranks them, highest first. */
export function mergeByCode(rows: WrittenRow[]): MergedRow[] {
  const sums = new Map<string, number>();
  for (const r of rows) sums.set(r.code, (sums.get(r.code) ?? 0) + r.count);
  return [...sums.entries()].map(([code, count]) => ({ name: nameOfCode(code), count })).sort((a, b) => b.count - a.count);
}

export const KASUS_13 = {
  situation: "Grafik ini punya enam batang, dan kabupaten punya tujuh kecamatan.",
  question: "Apakah keenam batang ini keenam kecamatan yang berbeda?",
  choices: ["Ya, enam kecamatan berbeda", "Tidak, ada yang sama"],
  answer: "Tidak, ada yang sama",
  reveal:
    "Tidak. Sangir muncul tiga kali: 'Sangir', 'Kec. Sangir' dan 'SANGIR'. Tabel tidak bisa menggabungkannya otomatis.",
} as const;

export type CobaItem = {
  id: string;
  written: string;
  count: number;
  code: string;
  /** The reason behind the right code. A wrong code gets `wrongLine` instead, which never states the right code. */
  line: string;
};

/** What a wrong code does to the count, without saying which code is right. */
export function wrongLine(item: CobaItem): string {
  const unit = TRANSFER_ITEMS.includes(item) ? "kasus" : "keluarga";
  return `Kode itu milik kecamatan lain, jadi ${item.count} ${unit} ini masuk ke kecamatan yang salah.`;
}

export const COBA_QUESTION = "Beri tiap tulisan nama wilayahnya kode yang benar.";
export const TRANSFER_CAPTION = "Satu lagi, dari kesehatan:";

export const COBA_ITEMS: CobaItem[] = [
  {
    id: "sangir",
    written: "Sangir",
    count: 120,
    code: "13.11.01",
    line: "Sangir adalah 13.11.01. Kalau kodenya lain, 120 keluarga ini masuk ke kecamatan yang salah.",
  },
  {
    id: "kec-sangir",
    written: "Kec. Sangir",
    count: 85,
    code: "13.11.01",
    line: "'Kec.' hanya awalan. Ini Sangir juga, jadi 85 keluarga ini harus ikut dihitung di 13.11.01.",
  },
  {
    id: "sangir-caps",
    written: "SANGIR",
    count: 40,
    code: "13.11.01",
    line: "Huruf besar tidak mengubah tempatnya. Ini Sangir juga, 13.11.01, dan 40 keluarga ini ikut dihitung di sana.",
  },
  {
    id: "sangir-jujuan",
    written: "Sangir Jujuan",
    count: 70,
    code: "13.11.04",
    line: "Sangir Jujuan kecamatan lain. Kalau diberi kode Sangir, 70 keluarganya terhitung di Sangir.",
  },
  {
    id: "pauh-duo",
    written: "Pauh Duo",
    count: 90,
    code: "13.11.06",
    line: "Pauh Duo adalah 13.11.06. Kode lain memindahkan 90 keluarga ke kecamatan yang salah.",
  },
  {
    id: "sungai-pagu",
    written: "Sungai Pagu",
    count: 150,
    code: "13.11.02",
    line: "Sungai Pagu adalah 13.11.02. Kode lain memindahkan 150 keluarga ke kecamatan yang salah.",
  },
];

export const TRANSFER_TITLE = "Kasus diare menurut kecamatan";
export const TRANSFER_VALUE_HEAD = "Kasus";

/** The health table: always last, in this order. */
export const TRANSFER_ITEMS: CobaItem[] = [
  {
    id: "t-sungai-pagu",
    written: "Kec. Sungai Pagu",
    count: 22,
    code: "13.11.02",
    line: "'Kec.' hanya awalan. Ini Sungai Pagu, 13.11.02. Kode lain memindahkan 22 kasus ke kecamatan yang salah.",
  },
  {
    id: "t-batang-hari",
    written: "Sangir Batang Hari",
    count: 17,
    code: "13.11.05",
    line: "Sangir Batang Hari adalah 13.11.05, bukan Sangir. Kode lain memindahkan 17 kasus ke kecamatan yang salah.",
  },
  {
    id: "t-pauh-duo",
    written: "PAUH DUO",
    count: 9,
    code: "13.11.06",
    line: "Huruf besar tidak mengubah tempatnya. Ini Pauh Duo, 13.11.06. Kode lain memindahkan 9 kasus ke kecamatan yang salah.",
  },
];

export const LIHAT = {
  question: "Kalau tiga tulisan Sangir digabung, kecamatan mana yang paling banyak penerimanya?",
  choices: ["Sungai Pagu, 150", "Sangir, 205", "Sangir, 245"],
  answer: "Sangir, 245",
  wrong: {
    "Sungai Pagu, 150": "Itu peringkat tadi, saat Sangir terpecah menjadi tiga batang.",
    "Sangir, 205": "Itu belum semua tulisan Sangir yang ada di tabel.",
  } as Record<string, string>,
  right: "Tepat! Jumlah seluruhnya tetap 555, tapi gambaran tiap kecamatan berubah total.",
} as const;

export type Term13 = "Kode referensi" | "Data induk";

/** Namai: wording follows the card (modul-01:421, :425). `lead` ends before "disebut". */
export const DEFINITIONS_13: { term: Term13; lead: string; mistake: string }[] = [
  {
    term: "Kode referensi",
    lead: "Tanda berisi karakter yang menjadi rujukan identitas data yang unik, seperti 13.11.01 untuk Sangir",
    mistake: "Itu data yang dipakai bersama, bukan tanda pengenalnya.",
  },
  {
    term: "Data induk",
    lead: "Data yang disepakati untuk dipakai bersama oleh instansi pemerintah, seperti peta dasar Rupa Bumi Indonesia",
    mistake: "Itu tanda pengenal yang unik, bukan data yang dipakai bersama.",
  },
];
