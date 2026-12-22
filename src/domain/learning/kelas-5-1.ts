/**
 * Pure domain model and state transitions for Kelas 5, Langkah 1:
 * "Definisi dalam Standar Data" (one register, two definitions: 412 vs 389).
 */

export const TOTAL_STEPS = 4;

export const DEFINITION_IDS = ["all_visits", "unique_patients"] as const;
export type DefinitionId = (typeof DEFINITION_IDS)[number];

export interface DefinitionOption {
  readonly id: DefinitionId;
  readonly shortLabel: string;
  readonly label: string;
  readonly count: number;
  readonly caption: string;
}

export const REGISTER_BREAKDOWN = {
  uniquePatients: 389,
  repeatAndReferral: 23,
  totalVisits: 412,
} as const;

export const DEFINITION_OPTIONS: readonly DefinitionOption[] = [
  {
    id: "all_visits",
    shortLabel: "Definisi A",
    label: "Semua kunjungan termasuk kontrol ulang dan rujukan",
    count: REGISTER_BREAKDOWN.totalVisits,
    caption: "Menghitung seluruh baris kunjungan pada catatan layanan",
  },
  {
    id: "unique_patients",
    shortLabel: "Definisi B",
    label: "Pasien unik yang tercatat pertama kali (tanpa kontrol ulang)",
    count: REGISTER_BREAKDOWN.uniquePatients,
    caption: "Hanya menghitung orang berbeda, tanpa kunjungan ulang atau rujukan",
  },
] as const;

export interface RegisterSampleRow {
  readonly id: string;
  readonly code: string;
  readonly patientLabel: string;
  readonly visitType: "first" | "repeat" | "referral";
  readonly visitTypeLabel: string;
}

export const REGISTER_SAMPLE_ROWS: readonly RegisterSampleRow[] = [
  {
    id: "r1",
    code: "R-101",
    patientLabel: "Pasien A",
    visitType: "first",
    visitTypeLabel: "Kunjungan pertama",
  },
  {
    id: "r2",
    code: "R-102",
    patientLabel: "Pasien B",
    visitType: "first",
    visitTypeLabel: "Kunjungan pertama",
  },
  {
    id: "r3",
    code: "R-103",
    patientLabel: "Pasien A",
    visitType: "repeat",
    visitTypeLabel: "Kontrol ulang",
  },
  {
    id: "r4",
    code: "R-104",
    patientLabel: "Pasien C",
    visitType: "first",
    visitTypeLabel: "Kunjungan pertama",
  },
  {
    id: "r5",
    code: "R-105",
    patientLabel: "Pasien B",
    visitType: "referral",
    visitTypeLabel: "Rujukan lanjutan",
  },
] as const;

export type QuestionId = "sameRegister" | "misledLeader" | "educationTransfer";

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export interface QuizQuestion {
  readonly id: QuestionId;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
  readonly wrongLabel: string;
  readonly wrongFeedbackByOption: Readonly<Record<string, string>>;
  readonly rightLabel: string;
  readonly whyText: string;
}

export const QUIZ_QUESTIONS: Record<QuestionId, QuizQuestion> = {
  sameRegister: {
    id: "sameRegister",
    prompt: "Dari catatan yang sama, kenapa angkanya berubah dari 412 menjadi 389?",
    subprompt: "Pilih alasan yang paling tepat berdasarkan percobaan sebelumnya.",
    options: [
      {
        id: "deleted_rows",
        label: "Ada 23 catatan pasien yang terhapus saat laporan dipindahkan ke rekap",
      },
      {
        id: "scope_boundary",
        label: "Batas cakupan berubah sehingga catatan yang ikut dihitung ikut bergeser",
      },
      {
        id: "manual_sum_error",
        label: "Petugas salah menjumlahkan baris kunjungan saat menyusun buku catatan",
      },
    ],
    correctOptionId: "scope_boundary",
    wrongLabel: "Belum tepat. Isi catatannya tidak berubah.",
    wrongFeedbackByOption: {
      deleted_rows:
        "Tidak ada baris yang terhapus; ke-23 kontrol ulang dan rujukan tetap ada di catatan.",
      manual_sum_error:
        "Hitungan 412 dan 389 keduanya benar menurut definisi masing-masing, bukan salah jumlah.",
    },
    rightLabel: "Tepat. Batas cakupan menentukan isi hitungan.",
    whyText:
      "Tidak ada baris yang dihapus atau salah hitung. Selisih 23 muncul karena Definisi A ikut menghitung kontrol ulang dan rujukan, sedangkan Definisi B hanya menghitung pasien unik yang pertama kali tercatat.",
  },
  misledLeader: {
    id: "misledLeader",
    prompt:
      "Pimpinan menyimpulkan layanan Kecamatan A jauh lebih sibuk. Apa penyebab utama kesimpulan itu meleset?",
    subprompt: "Lihat definisi yang dipakai masing-masing kecamatan pada kartu contoh.",
    options: [
      {
        id: "mixed_definitions",
        label: "Angka Kecamatan A dan B memakai definisi berbeda sehingga tidak sepadan",
      },
      {
        id: "incomplete_recap",
        label: "Rekap kunjungan Kecamatan B belum lengkap sampai akhir bulan pelaporan",
      },
      {
        id: "needs_percentage",
        label: "Angka 412 dan 389 seharusnya diubah dulu ke persentase sebelum dibaca",
      },
    ],
    correctOptionId: "mixed_definitions",
    wrongLabel: "Belum tepat. Perhatikan definisi di kedua laporan.",
    wrongFeedbackByOption: {
      incomplete_recap:
        "Laporan Kecamatan B sudah lengkap; angkanya lebih kecil karena tidak menghitung kontrol ulang.",
      needs_percentage:
        "Persentase dari definisi yang berbeda tetap tidak sepadan untuk dibandingkan langsung.",
    },
    rightLabel: "Tepat. Beda definisi membuat perbandingan tidak sepadan.",
    whyText:
      "Kecamatan A menghitung semua kunjungan termasuk kontrol ulang dan rujukan (Definisi A), sedangkan Kecamatan B hanya menghitung pasien unik (Definisi B). Tanpa menyamakan definisi, angka 412 dan 389 tidak bisa dibandingkan langsung.",
  },
  educationTransfer: {
    id: "educationTransfer",
    prompt:
      "Apa yang harus dilakukan sebelum angka siswa aktif dari kedua sekolah ini digabungkan?",
    subprompt: "Terapkan prinsip yang sama pada laporan Dinas Pendidikan.",
    options: [
      {
        id: "take_average",
        label: "Ambil nilai rata-rata kedua angka agar selisih sekolah tidak terlalu jauh",
      },
      {
        id: "sum_with_footnote",
        label: "Langsung jumlahkan kedua angka lalu beri catatan kaki di bagian bawah tabel",
      },
      {
        id: "align_definition",
        label: "Samakan dulu definisi \"siswa aktif\" kedua sekolah sebelum angka digabungkan",
      },
    ],
    correctOptionId: "align_definition",
    wrongLabel: "Belum tepat. Masalahnya ada pada batas yang berbeda.",
    wrongFeedbackByOption: {
      take_average:
        "Rata-rata dari dua definisi yang berbeda tetap menghasilkan angka campuran yang kabur.",
      sum_with_footnote:
        "Catatan kaki tidak membetulkan penjumlahan dua definisi berbeda; totalnya tetap bias.",
    },
    rightLabel: "Tepat. Satukan definisi sebelum angka digabung.",
    whyText:
      "Menjumlahkan atau merata-rata dua angka dengan cakupan berbeda tetap menghasilkan angka yang tidak akurat. Kedua sekolah harus memakai definisi \"siswa aktif\" yang sama terlebih dulu sebelum laporan digabungkan.",
  },
};

export function getWrongFeedback(questionId: QuestionId, optionId: string | null): string {
  const question = QUIZ_QUESTIONS[questionId];
  if (optionId && question.wrongFeedbackByOption[optionId]) {
    return question.wrongFeedbackByOption[optionId];
  }
  return question.wrongLabel;
}

export interface QuestionState {
  readonly selectedId: string | null;
  readonly lockedWrongIds: readonly string[];
  readonly attempts: number;
  readonly status: "idle" | "wrong" | "right";
  readonly whyOpen: boolean;
}

export interface Kelas51State {
  readonly currentStep: number;
  readonly activeDefinition: DefinitionId;
  readonly visitedDefinitions: readonly DefinitionId[];
  readonly questions: Record<QuestionId, QuestionState>;
}

const STEP_QUESTION_MAP: Record<number, QuestionId | undefined> = {
  1: "sameRegister",
  2: "misledLeader",
  3: "educationTransfer",
};

function createEmptyQuestionState(): QuestionState {
  return {
    selectedId: null,
    lockedWrongIds: [],
    attempts: 0,
    status: "idle",
    whyOpen: false,
  };
}

export function createInitialKelas51State(): Kelas51State {
  return {
    currentStep: 0,
    activeDefinition: "all_visits",
    visitedDefinitions: ["all_visits"],
    questions: {
      sameRegister: createEmptyQuestionState(),
      misledLeader: createEmptyQuestionState(),
      educationTransfer: createEmptyQuestionState(),
    },
  };
}

export function getActiveCount(definitionId: DefinitionId): number {
  return definitionId === "all_visits"
    ? REGISTER_BREAKDOWN.totalVisits
    : REGISTER_BREAKDOWN.uniquePatients;
}

export interface DefinitionBreakdown {
  readonly includedUnique: number;
  readonly includedRepeat: number;
  readonly excludedRepeat: number;
  readonly total: number;
}

export function getDefinitionBreakdown(definitionId: DefinitionId): DefinitionBreakdown {
  if (definitionId === "all_visits") {
    return {
      includedUnique: REGISTER_BREAKDOWN.uniquePatients,
      includedRepeat: REGISTER_BREAKDOWN.repeatAndReferral,
      excludedRepeat: 0,
      total: REGISTER_BREAKDOWN.totalVisits,
    };
  }
  return {
    includedUnique: REGISTER_BREAKDOWN.uniquePatients,
    includedRepeat: 0,
    excludedRepeat: REGISTER_BREAKDOWN.repeatAndReferral,
    total: REGISTER_BREAKDOWN.uniquePatients,
  };
}

export function selectDefinition(
  state: Kelas51State,
  definitionId: DefinitionId
): Kelas51State {
  const alreadyVisited = state.visitedDefinitions.includes(definitionId);
  return {
    ...state,
    activeDefinition: definitionId,
    visitedDefinitions: alreadyVisited
      ? state.visitedDefinitions
      : [...state.visitedDefinitions, definitionId],
  };
}

export function hasExploredBothDefinitions(state: Kelas51State): boolean {
  return DEFINITION_IDS.every((id) => state.visitedDefinitions.includes(id));
}

export function selectChoice(
  state: Kelas51State,
  questionId: QuestionId,
  optionId: string
): Kelas51State {
  const qState = state.questions[questionId];
  if (qState.status !== "idle") return state;
  if (qState.lockedWrongIds.includes(optionId)) return state;
  return {
    ...state,
    questions: {
      ...state.questions,
      [questionId]: {
        ...qState,
        selectedId: optionId,
      },
    },
  };
}

export function submitChoice(state: Kelas51State, questionId: QuestionId): Kelas51State {
  const qState = state.questions[questionId];
  if (qState.status !== "idle" || !qState.selectedId) return state;

  const isCorrect = qState.selectedId === QUIZ_QUESTIONS[questionId].correctOptionId;
  const nextAttempts = qState.attempts + 1;

  return {
    ...state,
    questions: {
      ...state.questions,
      [questionId]: {
        ...qState,
        attempts: nextAttempts,
        status: isCorrect ? "right" : "wrong",
        lockedWrongIds: isCorrect
          ? qState.lockedWrongIds
          : [...qState.lockedWrongIds, qState.selectedId],
        whyOpen: isCorrect ? qState.whyOpen : nextAttempts >= 2 ? qState.whyOpen : false,
      },
    },
  };
}

export function retryChoice(state: Kelas51State, questionId: QuestionId): Kelas51State {
  const qState = state.questions[questionId];
  if (qState.status !== "wrong") return state;

  return {
    ...state,
    questions: {
      ...state.questions,
      [questionId]: {
        ...qState,
        selectedId: null,
        status: "idle",
        whyOpen: false,
      },
    },
  };
}

export function canShowWhy(qState: QuestionState): boolean {
  return qState.status === "right" || (qState.status === "wrong" && qState.attempts >= 2);
}

export function toggleWhy(state: Kelas51State, questionId: QuestionId): Kelas51State {
  const qState = state.questions[questionId];
  if (!canShowWhy(qState)) return state;

  return {
    ...state,
    questions: {
      ...state.questions,
      [questionId]: {
        ...qState,
        whyOpen: !qState.whyOpen,
      },
    },
  };
}

export function canAdvanceFromStep(state: Kelas51State, stepIndex: number): boolean {
  if (stepIndex === 0) {
    return hasExploredBothDefinitions(state);
  }
  const questionId = STEP_QUESTION_MAP[stepIndex];
  if (!questionId) return false;
  return state.questions[questionId].status === "right";
}

export function goToNextStep(state: Kelas51State): Kelas51State {
  if (!canAdvanceFromStep(state, state.currentStep)) return state;
  if (state.currentStep >= TOTAL_STEPS - 1) return state;
  return {
    ...state,
    currentStep: state.currentStep + 1,
  };
}

export function goToPreviousStep(state: Kelas51State): Kelas51State {
  if (state.currentStep <= 0) return state;
  return {
    ...state,
    currentStep: state.currentStep - 1,
  };
}
