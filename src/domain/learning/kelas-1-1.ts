/**
 * Kelas 1 Langkah 1: "Satu sel, satu nilai"
 * Focused on data structure and its impact on totals and charts (no Excel formula drill).
 */

export interface CountTableRow {
  readonly id: string;
  readonly region: string;
  readonly rawText: string;
  readonly cleanNumber: number;
  readonly isSkippedByTotal: boolean;
}

export interface CountTableProjection {
  readonly header: string;
  readonly rows: readonly {
    readonly id: string;
    readonly region: string;
    readonly displayText: string;
    readonly chartValue: number;
    readonly counted: boolean;
  }[];
  readonly total: number;
  readonly barCount: number;
}

export interface SplitChartBar {
  readonly id: string;
  readonly label: string;
  readonly value: number;
}

export interface StepEvalResult {
  readonly correct: boolean;
  readonly whyText: string;
}

export const SD_ROWS: readonly CountTableRow[] = [
  {
    id: "sangir",
    region: "Sangir",
    rawText: "28 sekolah",
    cleanNumber: 28,
    isSkippedByTotal: true,
  },
  {
    id: "sangir-jujuan",
    region: "Sangir Jujuan",
    rawText: "14 sekolah",
    cleanNumber: 14,
    isSkippedByTotal: true,
  },
  {
    id: "sangir-balai-janggo",
    region: "Sangir Balai Janggo",
    rawText: "13",
    cleanNumber: 13,
    isSkippedByTotal: false,
  },
  {
    id: "sangir-batang-hari",
    region: "Sangir Batang Hari",
    rawText: "15 sekolah",
    cleanNumber: 15,
    isSkippedByTotal: true,
  },
  {
    id: "sungai-pagu",
    region: "Sungai Pagu",
    rawText: "24",
    cleanNumber: 24,
    isSkippedByTotal: false,
  },
  {
    id: "combined-pd-kpgd",
    region: "Pauh Duo dan Koto Parik G. D.",
    rawText: "31",
    cleanNumber: 31,
    isSkippedByTotal: false,
  },
] as const;

export function projectSdTable(cleaned: boolean): CountTableProjection {
  const rows = SD_ROWS.map((row) => {
    const counted = cleaned || !row.isSkippedByTotal;
    return {
      id: row.id,
      region: row.region,
      displayText: cleaned ? String(row.cleanNumber) : row.rawText,
      chartValue: counted ? row.cleanNumber : 0,
      counted,
    };
  });
  return {
    header: cleaned ? "Jumlah SD negeri (unit)" : "Jumlah SD negeri",
    rows,
    total: rows.reduce((sum, r) => sum + r.chartValue, 0),
    barCount: rows.filter((r) => r.counted).length,
  };
}

function evaluateSkippedCellPick(
  rows: readonly CountTableRow[],
  selectedIds: readonly string[],
  rightWhy: string
): StepEvalResult {
  const selectedSet = new Set(selectedIds);
  const pickedPureNumber = rows.some(
    (r) => !r.isSkippedByTotal && selectedSet.has(r.id)
  );
  if (pickedPureNumber) {
    return {
      correct: false,
      whyText:
        "Ada sel yang hanya berisi angka ikut kamu pilih. Sel angka murni sudah otomatis dihitung dalam total.",
    };
  }
  const expectedIds = rows.filter((r) => r.isSkippedByTotal).map((r) => r.id);
  const allPicked = expectedIds.every((id) => selectedSet.has(id));
  if (!allPicked) {
    return {
      correct: false,
      whyText:
        "Pilihanmu belum lengkap. Selama masih ada sel yang mencampur angka dengan kata, sel itu tetap dilewati sehingga totalnya kurang.",
    };
  }
  return {
    correct: true,
    whyText: rightWhy,
  };
}

export function evaluateStep11Screen1(selectedIds: readonly string[]): StepEvalResult {
  return evaluateSkippedCellPick(
    SD_ROWS,
    selectedIds,
    "Sel yang mencampur angka dengan kata 'sekolah' tidak dianggap angka, jadi dilewati tanpa peringatan. Setelah kata dipindahkan ke judul kolom, totalnya naik dari 68 menjadi 125."
  );
}

export type SplitChoiceId = "keep" | "split" | "inline";

export interface SplitChoiceOption {
  readonly id: SplitChoiceId;
  readonly caption: string;
  readonly previewRows: readonly { readonly region: string; readonly value: string }[];
}

export const SPLIT_CHOICE_OPTIONS: readonly SplitChoiceOption[] = [
  {
    id: "keep",
    caption: "Biarkan satu baris karena totalnya sudah 31",
    previewRows: [{ region: "Pauh Duo dan Koto Parik G. D.", value: "31" }],
  },
  {
    id: "split",
    caption: "Pisahkan jadi dua baris berbeda",
    previewRows: [
      { region: "Pauh Duo", value: "13" },
      { region: "Koto Parik G. D.", value: "18" },
    ],
  },
  {
    id: "inline",
    caption: "Tulis kedua angkanya dalam satu sel",
    previewRows: [{ region: "Pauh Duo dan Koto Parik G. D.", value: "13 dan 18" }],
  },
] as const;

export function evaluateStep11Screen2(choiceId: SplitChoiceId): StepEvalResult {
  if (choiceId === "split") {
    return {
      correct: true,
      whyText:
        "Dengan satu baris untuk satu kecamatan, grafik bisa menampilkan Pauh Duo (13) dan Koto Parik G. D. (18) secara terpisah, sementara total tetap 125.",
    };
  }
  if (choiceId === "keep") {
    return {
      correct: false,
      whyText:
        "Satu baris gabungan membuat grafik hanya menggambar satu batang bernilai 31, sehingga kedua kecamatan tidak bisa dibandingkan satu sama lain.",
    };
  }
  return {
    correct: false,
    whyText:
      "Isi '13 dan 18' kembali mencampur kata ke dalam sel angka. Sel itu akan dilewati sehingga totalnya turun menjadi 94.",
  };
}

/** The chart as the chosen way of writing the row would draw it. `null` is the table as it is now. */
export function projectSplitChart(choice: SplitChoiceId | null): {
  readonly bars: readonly SplitChartBar[];
  readonly total: number;
} {
  const base: SplitChartBar[] = [
    { id: "sangir", label: "Sangir", value: 28 },
    { id: "sangir-jujuan", label: "Sangir Jujuan", value: 14 },
    { id: "sangir-balai-janggo", label: "Sangir Balai Janggo", value: 13 },
    { id: "sangir-batang-hari", label: "Sangir Batang Hari", value: 15 },
    { id: "sungai-pagu", label: "Sungai Pagu", value: 24 },
  ];
  // A cell with words in it is skipped by the total, so its bar disappears.
  const tail: SplitChartBar[] =
    choice === "split"
      ? [
          { id: "pauh-duo", label: "Pauh Duo", value: 13 },
          { id: "kpgd", label: "Koto Parik G. D.", value: 18 },
        ]
      : [{ id: "combined-pd-kpgd", label: "Pauh Duo & Koto P.", value: choice === "inline" ? 0 : 31 }];

  const bars = [...base, ...tail];
  return {
    bars,
    total: bars.reduce((sum, b) => sum + b.value, 0),
  };
}

export const POSYANDU_ROWS: readonly CountTableRow[] = [
  {
    id: "sangir",
    region: "Sangir",
    rawText: "12",
    cleanNumber: 12,
    isSkippedByTotal: false,
  },
  {
    id: "sungai-pagu",
    region: "Sungai Pagu",
    rawText: "9 pos",
    cleanNumber: 9,
    isSkippedByTotal: true,
  },
  {
    id: "sangir-jujuan",
    region: "Sangir Jujuan",
    rawText: "7",
    cleanNumber: 7,
    isSkippedByTotal: false,
  },
  {
    id: "pauh-duo",
    region: "Pauh Duo",
    rawText: "8 pos",
    cleanNumber: 8,
    isSkippedByTotal: true,
  },
  {
    id: "kpgd",
    region: "Koto Parik G. D.",
    rawText: "6",
    cleanNumber: 6,
    isSkippedByTotal: false,
  },
] as const;

export function projectPosyanduTable(cleaned: boolean): CountTableProjection {
  const rows = POSYANDU_ROWS.map((row) => {
    const counted = cleaned || !row.isSkippedByTotal;
    return {
      id: row.id,
      region: row.region,
      displayText: cleaned ? String(row.cleanNumber) : row.rawText,
      chartValue: counted ? row.cleanNumber : 0,
      counted,
    };
  });
  return {
    header: cleaned ? "Jumlah posyandu aktif (pos)" : "Jumlah posyandu aktif",
    rows,
    total: rows.reduce((sum, r) => sum + r.chartValue, 0),
    barCount: rows.filter((r) => r.counted).length,
  };
}

export function evaluateStep11Screen3(selectedIds: readonly string[]): StepEvalResult {
  return evaluateSkippedCellPick(
    POSYANDU_ROWS,
    selectedIds,
    "Kedua sel itu berisi kata 'pos' sehingga tidak ikut dijumlahkan. Setelah dirapikan menjadi angka saja, total posyandu berubah dari 25 menjadi 42."
  );
}
