export const LESSON_2_1_ID = "kelas-2-1";
export const LESSON_2_1_TOTAL_STEPS = 5;

export type MatrixColumnKey = "colA" | "colB" | "jumlah";

export interface MatrixRow {
  readonly id: string;
  readonly label: string;
  readonly colA: number;
  readonly colB: number;
  readonly jumlah: number;
}

export interface ConsistencyMatrixConfig {
  readonly id: string;
  readonly caption: string;
  readonly unit: string;
  readonly rowHeader: string;
  readonly colALabel: string;
  readonly colBLabel: string;
  readonly totalLabel: string;
  readonly rows: readonly MatrixRow[];
  readonly wrongCell: {
    readonly rowId: string;
    readonly column: MatrixColumnKey;
  };
  readonly correctedValue: number;
  readonly wrongWhyText: string;
  readonly rightWhyText: string;
}

export interface DiscoveryChoice {
  readonly id: "belum" | "sudah";
  readonly label: string;
}

export interface MatrixTotals {
  readonly colA: number;
  readonly colB: number;
  readonly horizontalTotal: number;
  readonly verticalTotal: number;
  readonly isConsistent: boolean;
}

export interface MatrixCellRef {
  readonly rowId: string;
  readonly column: MatrixColumnKey;
}

export const DISCOVERY_TABLE = {
  caption: "Rekap penerima bantuan (orang)",
  rowHeader: "Kecamatan",
  colALabel: "Laki-laki",
  colBLabel: "Perempuan",
  totalLabel: "Jumlah",
  rows: [
    { id: "sangir", label: "Sangir", colA: 25, colB: 15, jumlah: 40 },
    { id: "sungai-pagu", label: "Sungai Pagu", colA: 18, colB: 17, jumlah: 45 },
    { id: "pauh-duo", label: "Pauh Duo", colA: 12, colB: 13, jumlah: 25 },
  ] as readonly MatrixRow[],
} as const;

export const DISCOVERY_CHOICES: readonly DiscoveryChoice[] = [
  { id: "belum", label: "Belum, ada angka yang tidak cocok" },
  { id: "sudah", label: "Sudah, salah satu pasti benar" },
];

export function evaluateDiscoveryChoice(choiceId: DiscoveryChoice["id"]): {
  readonly accepted: true;
  readonly reveal: string;
} {
  if (choiceId === "belum") {
    return {
      accepted: true,
      reveal:
        "Tepat diamati. Total baris dan total kolom harus selalu cocok sebelum tabel dikirim ke walidata agar tidak menimbulkan selisih saat digabung.",
    };
  }
  return {
    accepted: true,
    reveal:
      "Total baris dan total kolom harus selalu cocok sebelum dikirim ke walidata. Jika keduanya berbeda, tabel belum boleh dipakai karena ada angka yang tidak selaras.",
  };
}

export const RECIPIENT_MATRIX: ConsistencyMatrixConfig = {
  id: "recipient-matrix",
  caption: "Penerima bantuan per kecamatan (orang)",
  unit: "orang",
  rowHeader: "Kecamatan",
  colALabel: "Laki-laki",
  colBLabel: "Perempuan",
  totalLabel: "Jumlah",
  rows: [
    { id: "sangir", label: "Sangir", colA: 20, colB: 15, jumlah: 35 },
    { id: "sungai-pagu", label: "Sungai Pagu", colA: 12, colB: 18, jumlah: 28 },
    { id: "pauh-duo", label: "Pauh Duo", colA: 10, colB: 15, jumlah: 25 },
  ],
  wrongCell: { rowId: "sungai-pagu", column: "jumlah" },
  correctedValue: 30,
  wrongWhyText:
    "Coba jumlahkan dua kolom pertama pada tiap baris lalu bandingkan dengan angka di kolom Jumlah. Selisihnya sebesar 2.",
  rightWhyText:
    "Pada baris Sungai Pagu, 12 + 18 = 30, bukan 28. Setelah diperbaiki, total mendatar dan menurun sama-sama 90.",
};

export const HARVEST_MATRIX: ConsistencyMatrixConfig = {
  id: "harvest-matrix",
  caption: "Hasil panen padi per kecamatan (ton)",
  unit: "ton",
  rowHeader: "Kecamatan",
  colALabel: "Padi Sawah",
  colBLabel: "Padi Ladang",
  totalLabel: "Jumlah",
  rows: [
    { id: "sangir", label: "Sangir", colA: 45, colB: 15, jumlah: 60 },
    { id: "sungai-pagu", label: "Sungai Pagu", colA: 30, colB: 20, jumlah: 50 },
    { id: "pauh-duo", label: "Pauh Duo", colA: 25, colB: 10, jumlah: 40 },
  ],
  wrongCell: { rowId: "pauh-duo", column: "jumlah" },
  correctedValue: 35,
  wrongWhyText:
    "Tambahkan angka Padi Sawah dan Padi Ladang di setiap baris, lalu cari baris yang kolom Jumlah-nya berbeda sebesar 5 ton.",
  rightWhyText:
    "Pada baris Pauh Duo, 25 + 10 = 35, bukan 40. Setelah disesuaikan, total mendatar dan menurun sama-sama 145 ton.",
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
  wrongWhyText:
    "Jumlahkan dua kecamatan yang sudah pasti terlebih dahulu, lalu cari selisihnya terhadap kuota 100 paket.",
  rightWhyText:
    "Sangir (40) + Sungai Pagu (35) = 75 paket. Supaya cocok dengan kuota 100 paket, Pauh Duo harus menerima 25 paket.",
} as const;

export function computeMatrixTotals(
  rows: readonly MatrixRow[],
  override?: { readonly rowId: string; readonly value: number }
): MatrixTotals {
  let colA = 0;
  let colB = 0;
  let verticalTotal = 0;

  for (const row of rows) {
    colA += row.colA;
    colB += row.colB;
    verticalTotal += override && row.id === override.rowId ? override.value : row.jumlah;
  }

  const horizontalTotal = colA + colB;
  return {
    colA,
    colB,
    horizontalTotal,
    verticalTotal,
    isConsistent: horizontalTotal === verticalTotal,
  };
}

export function evaluateMatrixCell(
  config: ConsistencyMatrixConfig,
  rowId: string,
  column: MatrixColumnKey,
  attempts: number
): {
  readonly correct: boolean;
  readonly showWhy: boolean;
  readonly whyText: string;
  readonly correctedValue?: number;
} {
  const isRight = rowId === config.wrongCell.rowId && column === config.wrongCell.column;
  if (isRight) {
    return {
      correct: true,
      showWhy: true,
      whyText: config.rightWhyText,
      correctedValue: config.correctedValue,
    };
  }
  return {
    correct: false,
    showWhy: attempts >= 2,
    whyText: config.wrongWhyText,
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
  adjustableValue: number,
  attempts: number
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
    showWhy: attempts >= 2,
    whyText: BALANCE_STEPPER_CONFIG.wrongWhyText,
  };
}
