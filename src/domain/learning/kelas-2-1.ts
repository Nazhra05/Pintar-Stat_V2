export const LESSON_2_1_ID = "kelas-2-1";
export const LESSON_2_1_TOTAL_STEPS = 4;

/** The row id of the written "Total" row at the foot of a table. */
export const TOTAL_ROW_ID = "total";

export type MatrixColumnKey = "colA" | "colB" | "jumlah";

export type MatrixRow = Readonly<Record<MatrixColumnKey, number>> & {
  readonly id: string;
  readonly label: string;
};

export interface MatrixCellRef {
  readonly rowId: string;
  readonly column: MatrixColumnKey;
}

/** Every number is as written in the document, the Total row too, so it can be wrong. */
export interface MatrixTable {
  readonly caption: string;
  readonly unit: string;
  readonly rowHeader: string;
  readonly colALabel: string;
  readonly colBLabel: string;
  readonly totalLabel: string;
  readonly rows: readonly MatrixRow[];
  readonly total: Readonly<Record<MatrixColumnKey, number>>;
}

export interface ConsistencyMatrixConfig extends MatrixTable {
  readonly wrongCell: MatrixCellRef;
  readonly correctedValue: number;
  /** The cell a learner is likely to blame instead of the wrong one. */
  readonly nearMissCell: MatrixCellRef;
  readonly nearMissWhyText: string;
  readonly wrongWhyText: string;
  readonly rightWhyText: string;
}

export const SCREEN_PROMPTS_2_1 = {
  s1: "Rekap ini akan dikirim ke walidata. Hitung dulu setiap barisnya. Baris mana yang tidak pas?",
  s2: "Daftar penerima dari kecamatan: Sangir 20 laki-laki dan 15 perempuan, Sungai Pagu 12 dan 18, Pauh Duo 10 dan 15. Ketuk angka yang salah di rekap.",
  s3: "Ini rencana, belum dibagikan. Kuotanya 100 paket, Sangir 40 dan Sungai Pagu 35. Atur sisa kuota untuk Pauh Duo.",
  s4: "Angka tiap kecamatan sudah sama dengan laporan penyuluh. Masih ada satu angka yang salah. Ketuk angka itu.",
} as const;

export const DISCOVERY_TABLE: MatrixTable = {
  caption: "Rekap penerima bantuan (orang)",
  unit: "orang",
  rowHeader: "Kecamatan",
  colALabel: "Laki-laki",
  colBLabel: "Perempuan",
  totalLabel: "Jumlah",
  rows: [
    { id: "sangir", label: "Sangir", colA: 25, colB: 15, jumlah: 40 },
    { id: "sungai-pagu", label: "Sungai Pagu", colA: 18, colB: 17, jumlah: 45 },
    { id: "pauh-duo", label: "Pauh Duo", colA: 12, colB: 13, jumlah: 25 },
  ],
  total: { colA: 55, colB: 45, jumlah: 110 },
};

export const DISCOVERY_QUESTION = {
  correctId: "sungai-pagu",
  options: [
    {
      id: "sangir",
      label: "Sangir",
      whyText: "Di Sangir, 25 + 15 sama dengan angka di kolom Jumlah. Hitungan yang salah masih tersimpan di rekap.",
    },
    {
      id: "sungai-pagu",
      label: "Sungai Pagu",
      whyText: "18 + 17 = 35, tetapi tertulis 45. Cek daftar penerima di sumbernya untuk tahu angka mana yang salah.",
    },
    {
      id: "pauh-duo",
      label: "Pauh Duo",
      whyText: "Di Pauh Duo, 12 + 13 sama dengan angka di kolom Jumlah. Hitungan yang salah masih tersimpan di rekap.",
    },
    {
      id: "semua-pas",
      label: "Semua baris pas",
      whyText: "Kalau dikirim sekarang, walidata menerima total yang tidak sama dengan jumlah laki-laki dan perempuan.",
    },
  ],
} as const;

/** A detail cell was copied wrongly: only the source shows it. */
export const RECIPIENT_MATRIX: ConsistencyMatrixConfig = {
  caption: "Penerima bantuan per kecamatan (orang)",
  unit: "orang",
  rowHeader: "Kecamatan",
  colALabel: "Laki-laki",
  colBLabel: "Perempuan",
  totalLabel: "Jumlah",
  rows: [
    { id: "sangir", label: "Sangir", colA: 20, colB: 15, jumlah: 35 },
    { id: "sungai-pagu", label: "Sungai Pagu", colA: 12, colB: 16, jumlah: 30 },
    { id: "pauh-duo", label: "Pauh Duo", colA: 10, colB: 15, jumlah: 25 },
  ],
  total: { colA: 42, colB: 46, jumlah: 90 },
  wrongCell: { rowId: "sungai-pagu", column: "colB" },
  correctedValue: 18,
  nearMissCell: { rowId: "sungai-pagu", column: "jumlah" },
  nearMissWhyText:
    "Kalau angka itu diubah mengikuti rinciannya, barisnya terlihat pas. Tetapi jumlah penerimanya jadi berbeda dari daftar kecamatan.",
  wrongWhyText: "Angka itu sama dengan daftar dari kecamatan. Kalau diubah, rekap malah berbeda dari sumbernya.",
  rightWhyText:
    "Daftar kecamatan mencatat 18 perempuan di Sungai Pagu, bukan 16. Sumber yang menentukan angka mana yang benar.",
};

/** A written total is wrong while every row is right: only adding downwards shows it. */
export const HARVEST_MATRIX: ConsistencyMatrixConfig = {
  caption: "Hasil panen padi per kecamatan (ton)",
  unit: "ton",
  rowHeader: "Kecamatan",
  colALabel: "Padi Sawah",
  colBLabel: "Padi Ladang",
  totalLabel: "Jumlah",
  rows: [
    { id: "sangir", label: "Sangir", colA: 45, colB: 15, jumlah: 60 },
    { id: "sungai-pagu", label: "Sungai Pagu", colA: 30, colB: 20, jumlah: 50 },
    { id: "pauh-duo", label: "Pauh Duo", colA: 25, colB: 10, jumlah: 35 },
  ],
  total: { colA: 100, colB: 35, jumlah: 145 },
  wrongCell: { rowId: TOTAL_ROW_ID, column: "colB" },
  correctedValue: 45,
  nearMissCell: { rowId: TOTAL_ROW_ID, column: "jumlah" },
  nearMissWhyText:
    "Angka itu sama dengan jumlah ketiga kecamatan. Kalau diubah, total seluruh panen jadi salah.",
  wrongWhyText:
    "Angka itu sudah sama dengan laporan penyuluh. Coba juga jumlahkan setiap kolom dari atas ke bawah.",
  rightWhyText: "15 + 20 + 10 = 45, bukan 35. Semua baris benar, jadi periksa juga baris Total.",
};

export const BALANCE_STEPPER_CONFIG = {
  targetTotal: 100,
  unit: "paket",
  min: 10,
  max: 40,
  step: 5,
  initialValue: 15,
  answer: 25,
  fixedRows: [
    { id: "sangir", label: "Sangir", value: 40 },
    { id: "sungai-pagu", label: "Sungai Pagu", value: 35 },
  ],
  adjustableLabel: "Pauh Duo",
  wrongLowWhyText: "Dengan rencana ini, sebagian kuota belum punya tujuan.",
  wrongHighWhyText: "Dengan rencana ini, paket yang dijanjikan lebih banyak daripada kuota.",
  rightWhyText:
    "40 + 35 = 75, jadi sisa kuota untuk Pauh Duo 25 paket. Ini boleh diatur karena masih rencana.",
} as const;

export function evaluateDiscoveryChoice(choiceId: string): {
  readonly correct: boolean;
  readonly whyText: string;
} {
  const option = DISCOVERY_QUESTION.options.find((item) => item.id === choiceId);
  if (!option) throw new Error(`Unknown choice: ${choiceId}`);
  return { correct: choiceId === DISCOVERY_QUESTION.correctId, whyText: option.whyText };
}

function isSameCell(a: MatrixCellRef, b: MatrixCellRef): boolean {
  return a.rowId === b.rowId && a.column === b.column;
}

export function evaluateMatrixCell(
  config: ConsistencyMatrixConfig,
  cell: MatrixCellRef
): { readonly correct: boolean; readonly whyText: string } {
  if (isSameCell(cell, config.wrongCell)) return { correct: true, whyText: config.rightWhyText };
  return {
    correct: false,
    whyText: isSameCell(cell, config.nearMissCell) ? config.nearMissWhyText : config.wrongWhyText,
  };
}

export function stepBalanceValue(current: number, direction: -1 | 1): number {
  const next = current + direction * BALANCE_STEPPER_CONFIG.step;
  return Math.max(BALANCE_STEPPER_CONFIG.min, Math.min(BALANCE_STEPPER_CONFIG.max, next));
}

export function computeBalanceTotal(adjustableValue: number): number {
  const fixedSum = BALANCE_STEPPER_CONFIG.fixedRows.reduce((sum, row) => sum + row.value, 0);
  return fixedSum + adjustableValue;
}

export function evaluateBalanceValue(
  adjustableValue: number
): {
  readonly correct: boolean;
  readonly total: number;
  readonly showWhy: boolean;
  readonly whyText: string;
} {
  const total = computeBalanceTotal(adjustableValue);
  if (adjustableValue === BALANCE_STEPPER_CONFIG.answer && total === BALANCE_STEPPER_CONFIG.targetTotal) {
    return {
      correct: true,
      total,
      showWhy: true,
      whyText: BALANCE_STEPPER_CONFIG.rightWhyText,
    };
  }
  return {
    correct: false,
    total,
    showWhy: true,
    whyText:
      total < BALANCE_STEPPER_CONFIG.targetTotal
        ? BALANCE_STEPPER_CONFIG.wrongLowWhyText
        : BALANCE_STEPPER_CONFIG.wrongHighWhyText,
  };
}
