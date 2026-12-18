// Content and checks for Kelas 1 Langkah 1.1 (docs/content/kelas-1/langkah-1.md). Numbers are illustrative.

export type SheetRow = { kecamatan: string; text: string };

/** A sum counts only a cell that holds a pure number; a cell with a word beside the digits is skipped. */
export function isPureNumber(text: string): boolean {
  return /^\d+$/.test(text.trim());
}

/** What a live SUM shows: the pure numbers only. */
export function sumOf(rows: SheetRow[]): number {
  return rows.reduce((total, r) => (isPureNumber(r.text) ? total + Number(r.text) : total), 0);
}

/** Indexes of the cells the sum skips. */
export function skippedIndexes(rows: SheetRow[]): number[] {
  return rows.flatMap((r, i) => (isPureNumber(r.text) ? [] : [i]));
}

export type CellCheck = { right: boolean; numbersTapped: number[]; textMissed: boolean };

/** Marking cells is right only when exactly the skipped cells are marked. */
export function checkSkipped(rows: SheetRow[], picked: number[]): CellCheck {
  const skipped = skippedIndexes(rows);
  const numbersTapped = picked.filter((i) => !skipped.includes(i)).sort((a, b) => a - b);
  const textMissed = skipped.some((i) => !picked.includes(i));
  return { right: numbersTapped.length === 0 && !textMissed, numbersTapped, textMissed };
}

export const SHEET_TITLE = "Jumlah SD negeri menurut kecamatan, 2025";

const PAUH_DUO_KOTO = "Pauh Duo dan Koto Parik Gadang Diateh";

/** The sheet as it arrives: three cells hold a word beside the digits, and row 7 holds two kecamatan. */
export const START_ROWS: SheetRow[] = [
  { kecamatan: "Sangir", text: "28 sekolah" },
  { kecamatan: "Sangir Jujuan", text: "14 sekolah" },
  { kecamatan: "Sangir Balai Janggo", text: "13" },
  { kecamatan: "Sangir Batang Hari", text: "15 sekolah" },
  { kecamatan: "Sungai Pagu", text: "24" },
  { kecamatan: PAUH_DUO_KOTO, text: "31" },
];

/** Every cell a pure number; row 7 still holds two kecamatan. */
export const FIXED_ROWS: SheetRow[] = START_ROWS.map((r) => ({ ...r, text: String(parseInt(r.text, 10)) }));

/** Row 7 split into one row per kecamatan. */
export const SPLIT_ROWS: SheetRow[] = [
  ...FIXED_ROWS.slice(0, -1),
  { kecamatan: "Pauh Duo", text: "13" },
  { kecamatan: "Koto Parik Gadang Diateh", text: "18" },
];

/** Bars are drawn from 0 to this value in every state of the chart. */
export const BAR_SCALE_MAX = 31;

export const POSYANDU_TITLE = "Jumlah posyandu aktif menurut kecamatan";
export const POSYANDU_ROWS: SheetRow[] = [
  { kecamatan: "Sangir", text: "12" },
  { kecamatan: "Sungai Pagu", text: "9 pos" },
  { kecamatan: "Sangir Jujuan", text: "7" },
  { kecamatan: "Pauh Duo", text: "8 pos" },
  { kecamatan: "Koto Parik Gadang Diateh", text: "6" },
];

export const KASUS_11 = {
  question: "Total di bawah tabel tertulis 68. Apakah rumus sudah menjumlah keenam baris?",
  choices: ["Sudah, keenamnya", "Belum, ada yang terlewat"],
  reveal: "Belum. Rumus hanya menjumlah 13, 24 dan 31, jadi 68. Tiga sel yang berisi tulisan dilewati tanpa peringatan.",
} as const;

export type Beat = "A" | "B" | "C" | "D";
/** Beat D is the transfer item and always comes last. */
export const BEATS: Beat[] = ["A", "B", "C", "D"];
export const TRANSFER_BEAT: Beat = "D";

export const BEAT_QUESTION: Record<Beat, string> = {
  A: "Ketuk sel di kolom B yang tidak ikut dijumlahkan rumus.",
  B: "Ketiga sel itu dijadikan angka saja: 28, 14 dan 15. Berapa total barunya?",
  C: "Kabid ingin grafik yang membandingkan kecamatan. Bagaimana baris 7 ditulis ulang?",
  D: "Satu lagi, dari kesehatan: ketuk sel di kolom B yang tidak ikut dijumlahkan.",
};

export const SKIPPED_LINE = "Sel dengan tulisan setelah angka dilewati rumus. Selama ada satu, totalnya masih kurang.";

export function numberTappedLine(text: string): string {
  return `'${text}' murni angka, rumus sudah menghitungnya.`;
}

/** The consequence lines behind "Kenapa?" after a cell beat (A or D). */
export function cellReason(rows: SheetRow[], check: CellCheck): string {
  if (check.right) return SKIPPED_LINE;
  return [...check.numbersTapped.map((i) => numberTappedLine(rows[i].text)), ...(check.textMissed ? [SKIPPED_LINE] : [])].join(" ");
}

export const B_CHOICES = ["57", "68", "125"] as const;
export const B_ANSWER = "125";
export const B_TOTAL = 125;
export const B_REASON: Record<string, string> = {
  "57": "57 hanya menjumlah tiga sel yang baru diperbaiki. Total harus ikut menjumlah 13, 24 dan 31 yang sudah terhitung.",
  "68": "68 adalah total saat sel bertulisan masih dilewati.",
  "125": "Keenam angka kini ikut dijumlahkan: 28 + 14 + 13 + 15 + 24 + 31 = 125.",
};

export const C_NOTE = "Dari laporan: Pauh Duo 13 sekolah, Koto Parik Gadang Diateh 18 sekolah.";
export const C_KEEP = "Biarkan, total 31 sudah benar";
export const C_SPLIT = "Dua baris: Pauh Duo 13 dan Koto Parik Gadang Diateh 18";
export const C_MERGE = "Satu baris: sel B berisi '13 dan 18'";
export const C_CHOICES = [C_KEEP, C_SPLIT, C_MERGE] as const;
export const C_ANSWER = C_SPLIT;
export const C_REASON: Record<string, string> = {
  [C_KEEP]: "Grafik menggambar satu batang 31 untuk dua kecamatan, jadi keduanya tidak bisa dibandingkan dengan kecamatan lain.",
  [C_MERGE]: "Sel '13 dan 18' berisi tulisan, rumus melewatinya dan total turun jadi 94.",
  [C_SPLIT]: "Setiap kecamatan punya barisnya sendiri, jadi grafik menggambar satu batang untuk masing-masing.",
};

/** The small sheet drawn inside each beat C choice: the rows that hold Pauh Duo and Koto Parik Gadang Diateh. */
export const C_SHEETS: Record<string, SheetRow[]> = {
  [C_KEEP]: [{ kecamatan: PAUH_DUO_KOTO, text: "31" }],
  [C_SPLIT]: [
    { kecamatan: "Pauh Duo", text: "13" },
    { kecamatan: "Koto Parik Gadang Diateh", text: "18" },
  ],
  [C_MERGE]: [{ kecamatan: PAUH_DUO_KOTO, text: "13 dan 18" }],
};

export const LIHAT_11 = {
  question: "Sekarang semua sel berisi satu nilai. Berapa batang yang digambar grafik?",
  choices: ["3", "6", "7"],
  answer: "7",
  wrong: {
    "3": "Tiga batang adalah grafik tadi: hanya tiga sel yang berisi angka murni.",
    "6": "Baris 7 sudah dipecah menjadi dua baris, jadi ada tujuh kecamatan dan tujuh batang.",
  } as Record<string, string>,
  right: "Tepat! Totalnya 125, dan sekarang setiap kecamatan terlihat sendiri.",
} as const;

export type Term11 = "Tabel rapi" | "Interoperabilitas data";

/** Namai: wording follows the card (modul-01:413,415); only "disebut" is added in the sentence. */
export const DEFINITIONS_11: { term: Term11; text: string; mistake: string }[] = [
  {
    term: "Tabel rapi",
    text: "Tabel yang setiap selnya berisi satu nilai, setiap kolomnya satu hal, dan setiap barisnya satu unit.",
    mistake: "Itu menyebut kemampuan data dipakai antar sistem, bukan bentuk tabelnya.",
  },
  {
    term: "Interoperabilitas data",
    text: "Kemampuan data untuk dibagipakaikan antar sistem elektronik, yang syaratnya antara lain data konsisten dalam bentuk dan susunannya.",
    mistake: "Itu menyebut tabelnya, bukan kemampuan data dipakai antar sistem.",
  },
];

/** The items in random order, so the position of an answer option gives nothing away. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
