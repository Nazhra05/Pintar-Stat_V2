export const LESSON_2_1_ID = "kelas-2-1";
export const LESSON_2_1_TOTAL_STEPS = 4;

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
  readonly wrongSourceColumnWhyText: string;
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

export const SCREEN_PROMPTS_2_1 = {
  s1: "Jumlah mendatar tertulis 100, sedangkan jumlah menurun di kolom Jumlah tertulis 110. Apakah tabel ini sudah siap dikirim ke walidata?",
  s2: "Total rincian Laki-laki dan Perempuan sudah terverifikasi 90 orang, tetapi penjumlahan ke bawah hanya 88. Ketuk satu sel yang nilainya tidak cocok dengan barisnya.",
  s3: "Total bantuan yang dibagikan tepat 100 paket. Atur angka Pauh Duo agar totalnya cocok dengan 100.",
  s4: "Satu kasus lagi dari data panen padi (total rincian Padi Sawah dan Padi Ladang sudah terverifikasi 145 ton). Ketuk satu sel angka yang keliru pada tabel.",
} as const;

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
  readonly correct: boolean;
  readonly kind: "right" | "wrong";
  readonly label: string;
  readonly whyText: string;
} {
  if (choiceId === "belum") {
    return {
      correct: true,
      kind: "right",
      label: "Tepat diamati.",
      whyText:
        "Total baris (100) dan total kolom (110) berbeda. Keduanya harus selalu cocok sebelum tabel dikirim ke walidata agar tidak menimbulkan selisih saat digabung.",
    };
  }
  return {
    correct: false,
    kind: "wrong",
    label: "Belum tepat.",
    whyText:
      "Total baris (100) dan total kolom (110) tidak cocok. Jika keduanya berbeda, tabel belum boleh dikirim karena ada angka yang tidak selaras.",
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
    "Pada baris yang kamu pilih, penjumlahan Laki-laki dan Perempuan sudah cocok. Periksa baris lain yang hasil penjumlahannya berselisih 2.",
  wrongSourceColumnWhyText:
    "Barisnya sudah tepat, tetapi angka rincian jenis kelamin sudah terverifikasi (total 90). Periksa hasil penjumlahan pada baris yang sama.",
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
    "Pada baris yang kamu pilih, penjumlahan dua kolom rincian sudah cocok. Periksa baris lain yang selisihnya 5 ton.",
  wrongSourceColumnWhyText:
    "Barisnya sudah tepat, tetapi angka rincian Padi Sawah dan Padi Ladang sudah terverifikasi (total 145 ton). Periksa hasil penjumlahannya.",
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
  wrongLowWhyText:
    "Totalnya masih kurang dari kuota 100 paket. Jumlahkan dua kecamatan yang sudah pasti (40 + 35), lalu cari kekurangannya.",
  wrongHighWhyText:
    "Totalnya melebihi kuota 100 paket. Kurangi angka Pauh Duo agar pas dengan sisa kuota setelah 40 + 35.",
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
  column: MatrixColumnKey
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
  const isRightRowWrongCol = rowId === config.wrongCell.rowId && column !== config.wrongCell.column;
  return {
    correct: false,
    showWhy: true,
    whyText: isRightRowWrongCol ? config.wrongSourceColumnWhyText : config.wrongWhyText,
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
