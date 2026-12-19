// Content and checks for Kelas 1 Langkah 1.4 (docs/content/kelas-1/langkah-4.md). Numbers are illustrative.

export type Unit = { name: string; ha: number | null; note?: string };

export const SHEET_TITLE = "Luas tanam padi menurut kecamatan, November (ha)";
export const SHEET_HEADS = { unit: "Kecamatan", value: "Luas tanam (ha)", note: "Catatan" } as const;

/** The November sheet as the operator typed it: Sangir Batang Hari holds a 0 for a report that never came. */
export const NOVEMBER: Unit[] = [
  { name: "Sangir", ha: 410 },
  { name: "Sangir Jujuan", ha: 220 },
  { name: "Sangir Balai Janggo", ha: 180 },
  { name: "Sangir Batang Hari", ha: 0 },
  { name: "Sungai Pagu", ha: 520 },
  { name: "Pauh Duo", ha: 300 },
  { name: "Koto Parik Gadang Diateh", ha: 250 },
];

export const UNREPORTED = "Sangir Batang Hari";
export const NOTE_UNREPORTED = "belum lapor";
export const LATE_HA = 190;

export type SheetStats = { total: number; average: number; reported: number; of: number };

/** What `=SUM`, `=AVERAGE` and `=COUNT` over the value column give: an empty cell is skipped, a 0 is counted. */
export function sheetStats(units: Unit[]): SheetStats {
  const values = units.map((u) => u.ha).filter((v): v is number => v !== null);
  const total = values.reduce((s, v) => s + v, 0);
  return { total, average: total / values.length, reported: values.length, of: units.length };
}

/** Indonesian number format: a dot for thousands, a comma for decimals. */
export function formatId(n: number, decimals = 0): string {
  const [int, frac] = n.toFixed(decimals).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return frac ? `${grouped},${frac}` : grouped;
}

/** The sheet with Sangir Batang Hari emptied (and noted), or with its late report filled in. */
export function novemberWith(batangHari: "zero" | "empty" | "late"): Unit[] {
  return NOVEMBER.map((u) => {
    if (u.name !== UNREPORTED) return u;
    if (batangHari === "zero") return u;
    if (batangHari === "empty") return { ...u, ha: null, note: NOTE_UNREPORTED };
    return { ...u, ha: LATE_HA };
  });
}

export const KASUS_14 = {
  question:
    "Penyuluh Sangir Batang Hari belum mengirim laporan. Operator mengetik 0 supaya tabelnya penuh. Apakah 0 itu berarti tidak ada sawah yang ditanam?",
  choices: ["Ya, tidak ada yang tanam", "Belum tahu, laporannya belum masuk"],
  answer: "Belum tahu, laporannya belum masuk",
  reveal:
    "Belum tahu. Penyuluhnya belum melapor, jadi 0 itu hanya tebakan operator. Rata-rata 268,6 dibagi 7 kecamatan, padahal baru 6 yang melapor.",
} as const;

export type CobaChoice = "Ketik 0" | "Kosongkan, tulis alasannya di catatan";
export const ZERO: CobaChoice = "Ketik 0";
export const EMPTY: CobaChoice = "Kosongkan, tulis alasannya di catatan";
export const COBA_CHOICES: CobaChoice[] = [ZERO, EMPTY];

export type CobaCase = {
  id: string;
  unit: string;
  situation: string;
  answer: CobaChoice;
  /** One line that serves as the reason for a right choice and as the consequence of a wrong one. */
  line: string;
};

export const DECEMBER_TITLE = "Luas tanam padi menurut kecamatan, Desember (ha)";

export const COBA_CASES: CobaCase[] = [
  {
    id: "sungai-pagu",
    unit: "Sungai Pagu",
    situation: "Laporan penyuluhnya belum sampai ke Dinas.",
    answer: EMPTY,
    line: "Dengan 0, tabel berkata Sungai Pagu tidak menanam, padahal belum ada yang tahu. Rata-rata juga ikut tertarik turun.",
  },
  {
    id: "pauh-duo",
    unit: "Pauh Duo",
    situation: "Penyuluh melapor: tidak ada sawah yang ditanam padi bulan ini.",
    answer: ZERO,
    line: "Pauh Duo sudah melapor dan jawabannya nol. Dikosongkan, tabel berkata 'belum tahu', dan orang menagih laporan yang sudah ada.",
  },
  {
    id: "sangir-jujuan",
    unit: "Sangir Jujuan",
    situation: "Penyuluh mengirim laporan, tetapi isian luas tanamnya tidak diisi dan tanpa keterangan.",
    answer: EMPTY,
    line: "Penyuluh tidak menulis angka, jadi tidak ada yang tahu luasnya. Mengetik 0 mengarang angka yang tidak pernah dilaporkan.",
  },
  {
    id: "koto-parik",
    unit: "Koto Parik Gadang Diateh",
    situation: "Penyuluh melapor: sawah terendam banjir, tidak ada yang ditanam.",
    answer: ZERO,
    line: "Koto Parik Gadang Diateh sudah melapor nol karena banjir. Dikosongkan, angka nol itu hilang dari tabel.",
  },
];

export const COBA_QUESTION_PREFIX = "Sel luas tanam";
export const TRANSFER_CAPTION = "Satu lagi, dari kesehatan:";
export const TRANSFER_TITLE = "Jumlah persalinan di Puskesmas, bulan ini";
export const TRANSFER_VALUE_HEAD = "Persalinan";

/** The health case: always last, and the right answer is again 0. */
export const TRANSFER_CASE: CobaCase = {
  id: "puskesmas-pauh-duo",
  unit: "Puskesmas Pauh Duo",
  situation: "Puskesmas Pauh Duo melapor: tidak ada persalinan bulan ini.",
  answer: ZERO,
  line: "Puskesmas Pauh Duo sudah melapor nol persalinan. Dikosongkan, tabel menyebutnya belum lapor.",
};

export const cobaQuestion = (c: CobaCase) => `${COBA_QUESTION_PREFIX} ${c.unit} diisi apa?`;

export type LihatBeat = {
  question: string;
  choices: string[];
  answer: string;
  wrong: Record<string, string>;
};

export const LIHAT_BEATS: LihatBeat[] = [
  {
    question: "Sangir Batang Hari dikosongkan. Berapa rata-rata luas tanam per kecamatan yang sudah melapor?",
    choices: ["268,6", "313,3", "376,0"],
    answer: "313,3",
    wrong: {
      "268,6": "Itu rata-rata dengan 0 tadi, dibagi 7. Sekarang hanya 6 kecamatan yang melapor, jadi total 1.880 dibagi 6.",
      "376,0": "Itu membagi dengan 5. Hanya satu kecamatan yang belum melapor, jadi pembaginya 6.",
    },
  },
  {
    question: "Setelah angka itu diisi, berapa total luas tanam?",
    choices: ["1.880", "2.070", "2.260"],
    answer: "2.070",
    wrong: {
      "1.880": "Itu total saat 0 masih dihitung. Dengan 190 ha, totalnya bertambah 190.",
      "2.260": "Itu menjumlah 190 dua kali. Totalnya 1.880 ditambah 190.",
    },
  },
];

export const SLIP = "Sangir Batang Hari, November: 190 ha.";
export const LIHAT_RIGHT_1 =
  "Tepat! Angka 0 berkata 'tidak ada yang tanam'. Sel kosong berkata 'belum tahu'. Itu dua hal berbeda.";
export const LIHAT_RIGHT_2 = "Tepat!";
export const LATE_LINE = "Dengan 0 tadi, total kurang 190 ha.";

export type Term14 = "Missing value" | "Response rate";

/** Namai: `lead` ends before "disebut". The wording is the project's (modul-02:291, :579). */
export const DEFINITIONS_14: { term: Term14; lead: string; mistake: string }[] = [
  {
    term: "Missing value",
    lead: "Nilai yang tidak ada untuk suatu unit karena laporannya belum masuk, dan tidak boleh diganti 0",
    mistake: "Itu menghitung unit yang melapor, bukan nilai yang kosong.",
  },
  {
    term: "Response rate",
    lead: "Perbandingan unit yang sudah menyampaikan data dengan seluruh unit yang diminta, misalnya 6 dari 7",
    mistake: "Itu nilai yang kosong untuk satu unit, bukan perbandingan unit yang melapor.",
  },
];
