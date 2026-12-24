/**
 * Domain model and pure state transitions for Kelas 1 Langkah 1.4:
 * "Tidak melapor bukan nol" (Missing Value dan Kelengkapan Data).
 *
 * Grounded solely in official curriculum modul-02-kualitas-data.md
 * (missing value, kelengkapan laporan, response rate).
 */

import { parseIdNumber } from "./id-number";

export const TOTAL_LESSON_STEPS = 6;

export type TriageBucket = "nol" | "kosong";

export interface DiscoveryRow {
  readonly id: string;
  readonly unit: string;
  readonly recordedValue: number;
  readonly didReport: boolean;
}

export interface DiscoveryChoice {
  readonly id: "lower" | "same" | "higher";
  readonly label: string;
}

export interface TriageCard {
  readonly id: string;
  readonly text: string;
  readonly chipLabel: string;
  readonly expected: TriageBucket;
  readonly rightWhy: string;
  readonly wrongWhyNoSpoiler: string;
}

export interface TriageState {
  readonly placements: Readonly<Record<string, TriageBucket>>;
  readonly attempts: Readonly<Record<string, number>>;
}

export interface MeanRow {
  readonly id: string;
  readonly unit: string;
  readonly value: number | null;
  readonly note?: string;
}

export interface MeanChoice {
  readonly id: "10" | "7,5" | "30";
  readonly label: string;
}

export interface TransferRow {
  readonly school: string;
  readonly display: string;
  readonly isBlank?: boolean;
  readonly hasNoteMark?: boolean;
}

export interface DiscoveryGateState {
  readonly choiceId: string | null;
  readonly revealed: boolean;
}

export interface MeanBeamVisualState {
  readonly fulcrumValue: number | null;
  readonly captionTone: "neutral" | "amber" | "right";
  readonly captionText: string;
}

export interface TransferOption {
  readonly id: "all-zero" | "accurate" | "all-blank";
  readonly rows: readonly TransferRow[];
  readonly footnote: string;
  readonly isCorrect: boolean;
}

export type ExplicitCommitPhase = "idle" | "wrong_locked" | "right";

export interface ExplicitCommitState {
  readonly selectedId: string | null;
  readonly phase: ExplicitCommitPhase;
  readonly attempts: number;
}

export interface ReportedAverageResult {
  readonly total: number;
  readonly reportedCount: number;
  readonly totalCount: number;
  readonly average: number | null;
}

// Screen 1: open_discovery
export const DISCOVERY_ROWS: readonly DiscoveryRow[] = [
  { id: "sangir", unit: "Sangir", recordedValue: 6, didReport: true },
  { id: "sungai-pagu", unit: "Sungai Pagu", recordedValue: 4, didReport: true },
  { id: "pauh-duo", unit: "Pauh Duo", recordedValue: 5, didReport: true },
  { id: "sangir-jujuan", unit: "Sangir Jujuan", recordedValue: 0, didReport: false },
  {
    id: "sangir-batang-hari",
    unit: "Sangir Batang Hari",
    recordedValue: 0,
    didReport: false,
  },
];

export const DISCOVERY_CHOICES: readonly DiscoveryChoice[] = [
  {
    id: "lower",
    label: "Rata-rata terlihat lebih rendah dari kondisi nyata",
  },
  {
    id: "same",
    label: "Rata-rata tidak berubah sama sekali",
  },
  {
    id: "higher",
    label: "Rata-rata terlihat lebih tinggi",
  },
];

export const DISCOVERY_TYPED_ZERO_AVG = 3;
export const DISCOVERY_REPORTED_ONLY_AVG = 5;

export function computeReportedAverage(
  values: readonly (number | null)[]
): ReportedAverageResult {
  let total = 0;
  let reportedCount = 0;

  for (const value of values) {
    if (value !== null) {
      total += value;
      reportedCount += 1;
    }
  }

  return {
    total,
    reportedCount,
    totalCount: values.length,
    average: reportedCount > 0 ? total / reportedCount : null,
  };
}

export function evaluateDiscoveryChoice(choiceId: string): {
  readonly choiceId: string;
  readonly feedbackLabel: string;
} {
  const lead =
    choiceId === "lower"
      ? "Tepat sekali."
      : "Justru terlihat lebih rendah.";

  return {
    choiceId,
    feedbackLabel: `${lead} Angka 0 ikut menjadi pembagi: 15 dibagi 5 = 3,0, padahal yang melapor hanya 3 kecamatan (15 dibagi 3 = 5,0).`,
  };
}

export function createInitialDiscoveryGateState(): DiscoveryGateState {
  return { choiceId: null, revealed: false };
}

export function selectDiscoveryGateChoice(
  state: DiscoveryGateState,
  choiceId: string
): DiscoveryGateState {
  if (state.revealed) return state;
  return { ...state, choiceId };
}

export function commitDiscoveryGate(state: DiscoveryGateState): DiscoveryGateState {
  if (!state.choiceId) return state;
  return { ...state, revealed: true };
}

// Screen 2: direct_instant triage (non-alternating: kosong, nol, nol, kosong)
export const TRIAGE_CARDS: readonly TriageCard[] = [
  {
    id: "kecamatan-belum-kirim",
    text: "Kecamatan belum mengirim laporan sampai batas waktu",
    chipLabel: "Kecamatan belum melapor",
    expected: "kosong",
    rightWhy:
      "Belum ada laporan bukan berarti kejadiannya nol. Biarkan kosong agar pembagi rata-rata tetap jujur.",
    wrongWhyNoSpoiler:
      "Bedakan apakah unit sudah memastikan tidak ada kejadian, atau datanya memang belum diterima.",
  },
  {
    id: "puskesmas-dbd-nol",
    text: "Laporan bulanan Puskesmas sudah masuk dan memastikan nihil kasus DBD bulan ini",
    chipLabel: "Puskesmas: 0 kasus DBD",
    expected: "nol",
    rightWhy:
      "Laporan resmi memastikan tidak ada kasus. Angka 0 di sini adalah fakta lapangan, bukan data hilang.",
    wrongWhyNoSpoiler:
      "Unit ini sudah mengirim konfirmasi resmi mengenai kondisi lapangan bulan ini.",
  },
  {
    id: "bpbd-longsor-nol",
    text: "Rekap mingguan BPBD telah diterima dengan keterangan bebas kejadian longsor",
    chipLabel: "BPBD: 0 kejadian longsor",
    expected: "nol",
    rightWhy:
      "Kejadian nol yang dikonfirmasi resmi dicatat 0 agar tetap ikut dihitung sebagai bukti pemantauan.",
    wrongWhyNoSpoiler:
      "Periksa apakah laporan minggu ini sudah diterima dan dikonfirmasi resmi oleh unit.",
  },
  {
    id: "file-laporan-rusak",
    text: "File laporan diterima tetapi rusak dan tidak bisa dibuka",
    chipLabel: "File laporan rusak",
    expected: "kosong",
    rightWhy:
      "File yang tidak terbaca belum memberi angka apa pun. Biarkan kosong sambil meminta kirim ulang.",
    wrongWhyNoSpoiler:
      "Tanyakan apakah kita sudah mengetahui jumlah kejadian sebenarnya dari file tersebut.",
  },
];

export function createInitialTriageState(): TriageState {
  return {
    placements: {},
    attempts: {},
  };
}

export function attemptTriagePlacement(
  state: TriageState,
  cardId: string,
  bucket: TriageBucket
): {
  readonly nextState: TriageState;
  readonly result: "right" | "wrong";
  readonly showWhy: boolean;
  readonly whyText?: string;
} {
  const card = TRIAGE_CARDS.find((item) => item.id === cardId);
  if (!card) {
    return {
      nextState: state,
      result: "wrong",
      showWhy: false,
    };
  }

  const nextAttempts = (state.attempts[cardId] ?? 0) + 1;
  const attemptsMap = { ...state.attempts, [cardId]: nextAttempts };

  if (card.expected === bucket) {
    return {
      nextState: {
        placements: { ...state.placements, [cardId]: bucket },
        attempts: attemptsMap,
      },
      result: "right",
      showWhy: true,
      whyText: card.rightWhy,
    };
  }

  return {
    nextState: {
      placements: state.placements,
      attempts: attemptsMap,
    },
    result: "wrong",
    showWhy: true,
    whyText: card.wrongWhyNoSpoiler,
  };
}

export function isTriageComplete(state: TriageState): boolean {
  return TRIAGE_CARDS.every((card) => state.placements[card.id] === card.expected);
}

// Screen 3: explicit_commit live mean comparison
export const MEAN_ROWS: readonly MeanRow[] = [
  { id: "sangir", unit: "Sangir", value: 12 },
  { id: "sungai-pagu", unit: "Sungai Pagu", value: 8 },
  { id: "pauh-duo", unit: "Pauh Duo", value: 10 },
  { id: "sangir-jujuan", unit: "Sangir Jujuan", value: null, note: "belum lapor" },
];

export const MEAN_CHOICES: readonly MeanChoice[] = [
  { id: "10", label: "10" },
  { id: "7,5", label: "7,5" },
  { id: "30", label: "30" },
];

export const MEAN_REPORTED_COUNT = 3;
export const MEAN_TOTAL_COUNT = 4;
export const MEAN_CORRECT_ID = "10";
export const MEAN_CORRECT_VALUE = 10;
export const MEAN_ZERO_FILLED_VALUE = 7.5;
export const MEAN_BEAM_AXIS_MAX = 30;

export const MEAN_WRONG_WHY =
  "Jika pembagi tetap 4, kecamatan yang belum melapor ikut dianggap nol. Hitung rata-rata hanya dari unit yang sudah melapor.";
export const MEAN_RIGHT_WHY =
  "Jumlah 12 + 8 + 10 = 30 dibagi 3 kecamatan pelapor menghasilkan 10. Sangir Jujuan tetap kosong sampai laporannya masuk.";

const MEAN_WRONG_BY_OPTION: Readonly<Record<string, string>> = {
  "7,5": "Angka 7,5 muncul jika Sangir Jujuan ikut diisi 0 sehingga pembaginya menjadi 4, padahal kecamatan itu belum melapor.",
  "30": "Angka 30 adalah jumlah total 3 kecamatan (12 + 8 + 10), bukan nilai rata-ratanya.",
};

export function getMeanWrongWhy(selectedId: string | null): string {
  return (selectedId && MEAN_WRONG_BY_OPTION[selectedId]) || MEAN_WRONG_WHY;
}

export function getMeanBeamState(
  phase: ExplicitCommitPhase,
  selectedId: string | null
): MeanBeamVisualState {
  if (phase === "right") {
    return {
      fulcrumValue: MEAN_CORRECT_VALUE,
      captionTone: "right",
      captionText: "Titik tumpu tepat di 10 karena hanya 3 unit yang melapor (30 dibagi 3).",
    };
  }
  if (phase === "wrong_locked" && selectedId === "30") {
    return {
      fulcrumValue: 30,
      captionTone: "amber",
      captionText: "Titik 30 adalah jumlah total 3 kecamatan, bukan nilai rata-rata.",
    };
  }
  if (phase === "wrong_locked" && selectedId === "7,5") {
    return {
      fulcrumValue: MEAN_ZERO_FILLED_VALUE,
      captionTone: "amber",
      captionText: "Titik tumpu 7,5 muncul bila Sangir Jujuan ikut diisi 0 (pembagi 4).",
    };
  }
  return {
    fulcrumValue: null,
    captionTone: "neutral",
    captionText: "Pilih jawabanmu lalu tekan Periksa untuk melihat posisi titik tumpu rata-rata.",
  };
}

// Screen 4: explicit_commit transfer (education sector)
export const TRANSFER_BRIEF_ROWS = [
  { school: "Sekolah A", report: "Melaporkan resmi tidak ada meja rusak" },
  { school: "Sekolah B", report: "Melaporkan 6 meja rusak" },
  { school: "Sekolah C", report: "Belum mengirim laporan" },
  { school: "Sekolah D", report: "Melaporkan 4 meja rusak" },
] as const;

export const TRANSFER_OPTIONS: readonly TransferOption[] = [
  {
    id: "all-zero",
    rows: [
      { school: "Sekolah A", display: "0" },
      { school: "Sekolah B", display: "6" },
      { school: "Sekolah C", display: "0" },
      { school: "Sekolah D", display: "4" },
    ],
    footnote: "4 unit terisi angka",
    isCorrect: false,
  },
  {
    id: "accurate",
    rows: [
      { school: "Sekolah A", display: "0" },
      { school: "Sekolah B", display: "6" },
      { school: "Sekolah C", display: "kosong", isBlank: true },
      { school: "Sekolah D", display: "4" },
    ],
    footnote: "3 unit terisi angka",
    isCorrect: true,
  },
  {
    id: "all-blank",
    rows: [
      { school: "Sekolah A", display: "kosong", isBlank: true },
      { school: "Sekolah B", display: "6" },
      { school: "Sekolah C", display: "kosong", isBlank: true },
      { school: "Sekolah D", display: "4" },
    ],
    footnote: "2 unit terisi angka",
    isCorrect: false,
  },
];

export const TRANSFER_CORRECT_ID = "accurate";
export const TRANSFER_WRONG_WHY =
  "Bedakan sekolah yang sudah melapor resmi tanpa kerusakan dengan sekolah yang sama sekali belum mengirim laporan.";
export const TRANSFER_RIGHT_WHY =
  "Sekolah A sudah melapor resmi sehingga diisi 0. Sekolah C belum melapor sehingga dibiarkan kosong dengan catatan agar kelengkapan laporan tetap jelas.";

const TRANSFER_WRONG_BY_OPTION: Readonly<Record<string, string>> = {
  "all-zero":
    "Sekolah C belum mengirim laporan, sehingga tidak boleh diisi 0 seolah tidak ada meja rusak.",
  "all-blank":
    "Sekolah A sudah melapor resmi bahwa tidak ada meja rusak, sehingga nilainya harus 0 dan bukan kosong.",
};

export function getTransferWrongWhy(selectedId: string | null): string {
  return (selectedId && TRANSFER_WRONG_BY_OPTION[selectedId]) || TRANSFER_WRONG_WHY;
}

// Screen 5: one table with faults from all of Kelas 1, none of them announced
export const FINAL_HEADERS = [
  "Kecamatan",
  "Posyandu aktif",
  "Jalan desa (km)",
  "Kasus DBD",
] as const;

export const FINAL_TABLE_NOTE = "Semua Puskesmas sudah mengirim laporan bulan ini.";

export const FINAL_ROWS: readonly { readonly id: string; readonly cells: readonly string[] }[] = [
  { id: "sangir", cells: ["Sangir", "12", "18,4", "3"] },
  { id: "sungai-pagu", cells: ["Sungai Pagu", "9 pos", "14,2", "1"] },
  { id: "pauh-duo", cells: ["Pauh Duo", "8", "9.600", "2"] },
  { id: "kpgd", cells: ["KPGD", "6", "11,5", "0"] },
  { id: "sangir-jujuan", cells: ["Sangir Jujuan", "7", "7,8", ""] },
];

/** Cell ids are `<row id>-<column index>`. */
export const FINAL_FAULT_CELLS: readonly string[] = [
  "sungai-pagu-1",
  "pauh-duo-2",
  "kpgd-0",
  "sangir-jujuan-3",
];

export const FINAL_PICK_PROMPT =
  "Tabel ini akan dikirim ke walidata. Sel mana saja yang harus diperbaiki dulu?";
export const FINAL_REPAIR_PROMPT = "Sekarang perbaiki satu sel: jalan desa di Pauh Duo.";

export function evaluateFinalPick(selected: readonly string[]): {
  readonly correct: boolean;
  readonly whyText: string;
} {
  if (selected.some((id) => !FINAL_FAULT_CELLS.includes(id))) {
    return {
      correct: false,
      whyText: "Ada sel pilihanmu yang sudah bisa dibaca dan dihitung apa adanya.",
    };
  }
  if (!FINAL_FAULT_CELLS.every((id) => selected.includes(id))) {
    return {
      correct: false,
      whyText: "Kalau tabel dikirim sekarang, masih ada sel yang membuat rekap keliru.",
    };
  }
  return { correct: true, whyText: "" };
}

export function evaluateFinalRepair(text: string): {
  readonly correct: boolean;
  readonly whyText: string;
} {
  const value = parseIdNumber(text);
  if (value === 9.6) {
    return {
      correct: true,
      whyText:
        "Judul kolomnya km, jadi 9.600 meter ditulis 9,6. Di sel lain, kata dibuang dari angka, KPGD ditulis lengkap, dan sel DBD yang kosong ditanyakan dulu: nol kasus atau lupa diisi?",
    };
  }
  if (value === null) {
    return { correct: false, whyText: "Sel angka hanya boleh berisi angka, tanpa kata atau satuan." };
  }
  if (value === 9600) {
    return {
      correct: false,
      whyText: "Dengan 9.600 di kolom ini, Pauh Duo terbaca punya jalan desa 9.600 kilometer.",
    };
  }
  return {
    correct: false,
    whyText: `Angka ${text.trim()} km tidak sama panjangnya dengan yang tercatat. Perhatikan satuan di judul kolom.`,
  };
}

// Shared explicit_commit FSM
export function createInitialExplicitCommitState(): ExplicitCommitState {
  return {
    selectedId: null,
    phase: "idle",
    attempts: 0,
  };
}

export function selectExplicitOption(
  state: ExplicitCommitState,
  optionId: string
): ExplicitCommitState {
  if (state.phase !== "idle") {
    return state;
  }
  return {
    ...state,
    selectedId: optionId,
  };
}

export function commitExplicitAnswer(
  state: ExplicitCommitState,
  correctOptionId: string,
  wrongWhyText: string
): {
  readonly nextState: ExplicitCommitState;
  readonly result: "right" | "wrong";
  readonly showWhy: boolean;
  readonly whyText?: string;
} {
  if (!state.selectedId) {
    return {
      nextState: state,
      result: "wrong",
      showWhy: false,
    };
  }

  const nextAttempts = state.attempts + 1;
  if (state.selectedId === correctOptionId) {
    return {
      nextState: {
        ...state,
        phase: "right",
        attempts: nextAttempts,
      },
      result: "right",
      showWhy: true,
    };
  }

  return {
    nextState: {
      ...state,
      phase: "wrong_locked",
      attempts: nextAttempts,
    },
    result: "wrong",
    showWhy: true,
    whyText: wrongWhyText,
  };
}

export function retryExplicitCommit(state: ExplicitCommitState): ExplicitCommitState {
  return {
    selectedId: null,
    phase: "idle",
    attempts: state.attempts,
  };
}
