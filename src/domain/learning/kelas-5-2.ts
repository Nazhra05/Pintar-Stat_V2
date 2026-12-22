/**
 * Domain model and pure state transitions for Langkah 5.2
 * ("Kelompok mengubah cerita" / official concept: "Klasifikasi dalam Standar Data").
 *
 * Grounded in Perpres Nomor 39 Tahun 2019 tentang Satu Data Indonesia
 * (Standar Data: Konsep, Definisi, Klasifikasi, Ukuran, Satuan).
 */

export const TOTAL_STEPS_5_2 = 4;
export const AGE_DATASET_TOTAL = 240;

export type AgeBracketMode = "broad" | "specific";

export interface AgeBracketRow {
  readonly id: string;
  readonly label: string;
  readonly count: number;
  readonly tone: "neutral" | "broad-child" | "spike" | "split-remainder";
}

export interface AgeBracketView {
  readonly mode: AgeBracketMode;
  readonly buttonLabel: string;
  readonly summaryCaption: string;
  readonly rows: readonly AgeBracketRow[];
}

export const AGE_BRACKET_VIEWS: Record<AgeBracketMode, AgeBracketView> = {
  broad: {
    mode: "broad",
    buttonLabel: "3 Kelompok Lebar",
    summaryCaption:
      "Terlihat cukup seimbang: kelompok 0-17 tahun hanya sedikit lebih besar daripada 18-59 tahun.",
    rows: [
      { id: "age-0-17", label: "0-17 tahun", count: 112, tone: "broad-child" },
      { id: "age-18-59", label: "18-59 tahun", count: 96, tone: "neutral" },
      { id: "age-60-plus", label: "60+ tahun", count: 32, tone: "neutral" },
    ],
  },
  specific: {
    mode: "specific",
    buttonLabel: "4 Kelompok Spesifik",
    summaryCaption:
      "Begitu 0-17 tahun dipecah, lonjakan 86 kasus pada balita (0-4 tahun) langsung terlihat jelas.",
    rows: [
      { id: "age-0-4", label: "0-4 tahun (balita)", count: 86, tone: "spike" },
      { id: "age-5-17", label: "5-17 tahun", count: 26, tone: "split-remainder" },
      { id: "age-18-59", label: "18-59 tahun", count: 96, tone: "neutral" },
      { id: "age-60-plus", label: "60+ tahun", count: 32, tone: "neutral" },
    ],
  },
};

export function sumAgeBrackets(mode: AgeBracketMode): number {
  return AGE_BRACKET_VIEWS[mode].rows.reduce((sum, row) => sum + row.count, 0);
}

export function getAgeBracketShare(count: number, total: number = AGE_DATASET_TOTAL): number {
  if (total <= 0 || count <= 0) return 0;
  return Math.min(1, count / total);
}

export function hasInspectedAllModes(
  visited: ReadonlySet<AgeBracketMode> | readonly AgeBracketMode[]
): boolean {
  const seen = visited instanceof Set ? visited : new Set(visited);
  return seen.has("broad") && seen.has("specific");
}

export interface DistrictBracketSpec {
  readonly id: string;
  readonly name: string;
  readonly brackets: readonly string[];
  readonly segments: readonly { readonly label: string; readonly flex: number; readonly overlap?: boolean }[];
}

export const MISMATCH_DISTRICTS: readonly DistrictBracketSpec[] = [
  {
    id: "kec-a",
    name: "Kecamatan A",
    brackets: ["0-5 tahun", "6-14 tahun", "15+ tahun"],
    segments: [
      { label: "0-5", flex: 6, overlap: true },
      { label: "6-14", flex: 9 },
      { label: "15+", flex: 10, overlap: true },
    ],
  },
  {
    id: "kec-b",
    name: "Kecamatan B",
    brackets: ["0-4 tahun", "5-17 tahun", "18+ tahun"],
    segments: [
      { label: "0-4", flex: 5 },
      { label: "5-17", flex: 13, overlap: true },
      { label: "18+", flex: 7 },
    ],
  },
];

export type QuestionStepId = "policy_fit" | "mismatch_merge" | "road_transfer";

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export interface QuestionConfig {
  readonly id: QuestionStepId;
  readonly stepIndex: 1 | 2 | 3;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
  readonly rightLabel: string;
  readonly wrongLabel: string;
  readonly wrongFeedbackByOption: Readonly<Record<string, string>>;
  readonly whyRight: string;
  readonly whyWrong: string;
}

export const QUESTIONS_5_2: Record<QuestionStepId, QuestionConfig> = {
  policy_fit: {
    id: "policy_fit",
    stepIndex: 1,
    prompt:
      "Jika Dinas Kesehatan ingin merancang program khusus balita dari angka tadi, pengelompokan mana yang lebih berguna?",
    subprompt: "Pilih satu jawaban berdasarkan dua mode yang baru kamu bandingkan.",
    options: [
      {
        id: "broad",
        label: "3 kelompok lebar, karena angkanya lebih ringkas untuk dibaca cepat.",
      },
      {
        id: "specific",
        label:
          "4 kelompok yang memisahkan 0-4 tahun, karena lonjakan balita langsung terlihat.",
      },
      {
        id: "total_only",
        label: "Cukup satu angka total 240 kunjungan, tanpa perlu dibagi menurut usia.",
      },
    ],
    correctOptionId: "specific",
    rightLabel: "Tepat, prioritas balita langsung terlihat.",
    wrongLabel: "Belum pas, cek lagi kebutuhan program balitanya.",
    wrongFeedbackByOption: {
      broad:
        "Rentang 0-17 tahun mencampur balita dan anak sekolah sehingga 86 kasus balita tidak tampak.",
      total_only:
        "Angka total 240 tidak menunjukkan kelompok usia mana yang mengalami lonjakan kasus.",
    },
    whyRight:
      "Memisahkan usia 0-4 tahun membuka 86 kasus balita yang sebelumnya tertutup di dalam gabungan 0-17 tahun (112 kasus). Program kesehatan bisa diarahkan tepat ke kelompok yang paling membutuhkan.",
    whyWrong:
      "Program khusus balita membutuhkan angka usia 0-4 tahun secara terpisah. Jika digabung ke rentang lebar 0-17 tahun atau dibiarkan sebagai total 240, lonjakan 86 kasus balita tidak tampak.",
  },
  mismatch_merge: {
    id: "mismatch_merge",
    stepIndex: 2,
    prompt:
      "Apa yang terjadi saat Diskominfo mencoba menggabungkan laporan Kecamatan A dan Kecamatan B ke satu grafik kabupaten?",
    subprompt: "Perhatikan batas usia kedua laporan di atas sebelum memilih.",
    options: [
      {
        id: "direct_sum",
        label: "Bisa langsung dijumlahkan per baris karena sama-sama punya tiga kelompok.",
      },
      {
        id: "overlap_conflict",
        label:
          "Angkanya tidak bisa digabung langsung karena batas usianya saling bersilang.",
      },
      {
        id: "average_fix",
        label: "Cukup dirata-ratakan batas usianya agar keduanya masuk satu grafik kabupaten.",
      },
    ],
    correctOptionId: "overlap_conflict",
    rightLabel: "Benar, batas berbeda menghambat penggabungan.",
    wrongLabel: "Belum tepat, bandingkan batas usia tiap barisnya.",
    wrongFeedbackByOption: {
      direct_sum:
        "Jumlah baris memang sama-sama tiga, tetapi usia 5 tahun dan 15-17 tahun jatuh di baris berbeda.",
      average_fix:
        "Merata-ratakan batas usia tidak dapat membagi ulang jumlah orang di dalam kelompok yang sudah terlanjur digabung.",
    },
    whyRight:
      "Usia 5 tahun masuk ke kelompok pertama di Kecamatan A (0-5), tetapi masuk ke kelompok kedua di Kecamatan B (5-17). Usia 15-17 tahun juga terbelah di rentang yang berbeda, sehingga penjumlahan langsung akan menyesatkan.",
    whyWrong:
      "Meskipun sama-sama terdiri dari tiga baris, batas usianya tidak sejajar. Anak usia 5 tahun dan remaja 15-17 tahun jatuh di kelompok yang berlainan, sehingga kedua tabel tidak dapat dijumlahkan langsung.",
  },
  road_transfer: {
    id: "road_transfer",
    stepIndex: 3,
    prompt:
      "Laporan jalan hanya dibagi Layak dan Tidak layak. Komponen Standar Data mana yang perlu disesuaikan?",
    subprompt:
      "Dinas PUPR perlu membedakan kondisi pemeliharaan dan rekonstruksi pada kategori jalan.",
    options: [
      {
        id: "definisi",
        label: "Definisi, yaitu penjelasan arti serta batasan umum dari cakupan data jalan.",
      },
      {
        id: "klasifikasi",
        label: "Klasifikasi, yaitu penggolongan data ke kategori baku menurut tingkatannya.",
      },
      {
        id: "ukuran",
        label: "Ukuran, yaitu unit perhitungan yang menyatakan jumlah, kadar, atau cakupan.",
      },
      {
        id: "satuan",
        label: "Satuan, yaitu besaran standar seperti kilometer atau meter untuk menakar data.",
      },
    ],
    correctOptionId: "klasifikasi",
    rightLabel: "Tepat, itulah peran Klasifikasi.",
    wrongLabel: "Belum tepat, cek komponen yang mengatur penggolongan.",
    wrongFeedbackByOption: {
      definisi:
        "Definisi menjelaskan apa itu jalan, bukan membagi tingkat kerusakannya ke beberapa kategori.",
      ukuran:
        "Ukuran menetapkan apa yang dihitung (panjang), bukan penggolongan tingkat kondisi jalan.",
      satuan:
        "Satuan menetapkan takaran seperti kilometer, bukan pembagian kategori kondisi jalan.",
    },
    whyRight:
      "Menurut Standar Data (Perpres 39 Tahun 2019), Klasifikasi menggolongkan data secara sistematis ke kategori baku berdasarkan kriteria yang ditetapkan Pembina Data. Pembagian tingkat kondisi membantu Dinas PUPR membedakan pemeliharaan dan rekonstruksi.",
    whyWrong:
      "Definisi, Ukuran, dan Satuan (seperti kilometer) tidak membagi kondisi jalan menjadi beberapa tingkat kerusakan. Penggolongan ke kategori baku diatur oleh komponen Klasifikasi.",
  },
};

export interface EvaluationResult {
  readonly isCorrect: boolean;
  readonly label: string;
  readonly whyText: string;
}

export function evaluateQuestionAnswer(
  questionId: QuestionStepId,
  optionId: string
): EvaluationResult {
  const config = QUESTIONS_5_2[questionId];
  const isCorrect = optionId === config.correctOptionId;
  return {
    isCorrect,
    label: isCorrect
      ? config.rightLabel
      : (config.wrongFeedbackByOption[optionId] ?? config.wrongLabel),
    whyText: isCorrect ? config.whyRight : config.whyWrong,
  };
}

export function shouldShowWhyButton(isCorrect: boolean, wrongAttempts: number): boolean {
  return isCorrect || wrongAttempts >= 2;
}

export interface QuestionAttemptState {
  readonly selectedId: string | null;
  readonly status: "idle" | "wrong" | "right";
  readonly attempts: number;
  readonly lockedWrongIds: readonly string[];
  readonly whyOpen: boolean;
}

export function createInitialQuestionState(): QuestionAttemptState {
  return {
    selectedId: null,
    status: "idle",
    attempts: 0,
    lockedWrongIds: [],
    whyOpen: false,
  };
}

export function selectOption(
  state: QuestionAttemptState,
  optionId: string
): QuestionAttemptState {
  if (state.status !== "idle") return state;
  if (state.lockedWrongIds.includes(optionId)) return state;
  return { ...state, selectedId: optionId };
}

export function submitAnswer(
  questionId: QuestionStepId,
  state: QuestionAttemptState
): QuestionAttemptState {
  if (state.status !== "idle" || !state.selectedId) return state;
  const result = evaluateQuestionAnswer(questionId, state.selectedId);
  const nextAttempts = state.attempts + 1;
  if (result.isCorrect) {
    return {
      ...state,
      status: "right",
      attempts: nextAttempts,
      whyOpen: false,
    };
  }
  const lockedWrongIds = state.lockedWrongIds.includes(state.selectedId)
    ? state.lockedWrongIds
    : [...state.lockedWrongIds, state.selectedId];
  return {
    ...state,
    status: "wrong",
    attempts: nextAttempts,
    lockedWrongIds,
  };
}

export function retryQuestion(state: QuestionAttemptState): QuestionAttemptState {
  if (state.status !== "wrong") return state;
  return {
    ...state,
    selectedId: null,
    status: "idle",
    whyOpen: false,
  };
}

export function toggleQuestionWhy(state: QuestionAttemptState): QuestionAttemptState {
  return { ...state, whyOpen: !state.whyOpen };
}

export const SUMMARY_CONTENT_5_2 = {
  conceptTitle: "Klasifikasi dalam Standar Data",
  ruleText:
    "Klasifikasi menggolongkan data secara sistematis ke dalam kategori baku berdasarkan kriteria yang disepakati.",
  conceptNote:
    "Saat semua OPD memakai batas kelompok yang seragam, tabel bisa digabung tanpa tumpang tindih dan prioritas tersembunyi langsung terlihat.",
} as const;
