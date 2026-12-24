/**
 * Pure domain model and state transitions for Kelas 5, Langkah 1:
 * "Definisi dalam Standar Data" (one register, two definitions of a patient: 412 vs 389).
 */

export const TOTAL_STEPS = 4;

export const DEFINITION_IDS = ["with_referral", "without_referral"] as const;
export type DefinitionId = (typeof DEFINITION_IDS)[number];

export interface DefinitionOption {
  readonly id: DefinitionId;
  readonly shortLabel: string;
  readonly label: string;
  readonly count: number;
}

export const REGISTER_BREAKDOWN = {
  direct: 389,
  referral: 23,
  total: 412,
} as const;

export const DEFINITION_OPTIONS: readonly DefinitionOption[] = [
  {
    id: "with_referral",
    shortLabel: "Definisi A",
    label: "Semua pasien yang berobat, termasuk yang dirujuk dari tempat lain",
    count: REGISTER_BREAKDOWN.total,
  },
  {
    id: "without_referral",
    shortLabel: "Definisi B",
    label: "Pasien yang datang sendiri, tanpa surat rujukan",
    count: REGISTER_BREAKDOWN.direct,
  },
] as const;

export interface RegisterSampleRow {
  readonly id: string;
  readonly code: string;
  readonly patientLabel: string;
  readonly visitType: "direct" | "referral";
  readonly visitTypeLabel: string;
}

export const REGISTER_SAMPLE_ROWS: readonly RegisterSampleRow[] = (
  ["direct", "direct", "referral", "direct", "referral"] as const
).map((visitType, index) => ({
  id: `r${index + 1}`,
  code: `R-10${index + 1}`,
  patientLabel: `Pasien ${"ABCDE"[index]}`,
  visitType,
  visitTypeLabel: visitType === "direct" ? "Datang sendiri" : "Dirujuk",
}));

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
        label: "Ada 23 nama pasien yang terhapus saat catatan dipindahkan ke rekap",
      },
      {
        id: "scope_boundary",
        label: "Batas tentang siapa yang ikut dihitung sudah berbeda",
      },
      {
        id: "manual_sum_error",
        label: "Petugas salah menjumlahkan baris saat menyusun buku catatan pasien",
      },
    ],
    correctOptionId: "scope_boundary",
    wrongLabel: "Belum tepat. Isi catatannya tidak berubah.",
    wrongFeedbackByOption: {
      deleted_rows:
        "Tidak ada baris yang terhapus. Ke-23 pasien rujukan tetap ada di catatan.",
      manual_sum_error:
        "Hitungan 412 dan 389 keduanya benar menurut definisi masing-masing, bukan salah jumlah.",
    },
    rightLabel: "Tepat. Definisi menentukan siapa yang dihitung.",
    whyText:
      "Selisih 23 adalah pasien rujukan: Definisi A menghitungnya, Definisi B tidak. Keduanya berguna. Angka A menunjukkan beban layanan. Angka B menunjukkan warga yang datang langsung. Satuannya sama, yaitu pasien.",
  },
  misledLeader: {
    id: "misledLeader",
    prompt:
      "Pimpinan menyimpulkan Kecamatan A melayani jauh lebih banyak pasien. Kenapa kesimpulan itu belum bisa dipercaya?",
    subprompt: "Lihat definisi yang dipakai masing-masing kecamatan pada kartu contoh.",
    options: [
      {
        id: "mixed_definitions",
        label: "Kedua kecamatan menghitung pasien dengan batas berbeda",
      },
      {
        id: "incomplete_recap",
        label: "Rekap pasien Kecamatan B belum lengkap sampai akhir bulan",
      },
      {
        id: "needs_percentage",
        label: "Angka 274 dan 231 seharusnya diubah dulu ke persentase",
      },
    ],
    correctOptionId: "mixed_definitions",
    wrongLabel: "Belum tepat. Perhatikan definisi di kedua laporan.",
    wrongFeedbackByOption: {
      incomplete_recap:
        "Menunggu rekap tambahan tidak mengubah apa pun. Kartu B tidak menyebut ada data yang belum masuk.",
      needs_percentage:
        "Persentase dari definisi yang berbeda tetap tidak sepadan untuk dibandingkan langsung.",
    },
    rightLabel: "Tepat. Beda definisi membuat perbandingan tidak sepadan.",
    whyText:
      "Kecamatan A menghitung pasien rujukan, Kecamatan B tidak. Selama definisinya belum disamakan, angka 274 dan 231 tidak bisa dibandingkan.",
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
    activeDefinition: "with_referral",
    visitedDefinitions: ["with_referral"],
    questions: {
      sameRegister: createEmptyQuestionState(),
      misledLeader: createEmptyQuestionState(),
      educationTransfer: createEmptyQuestionState(),
    },
  };
}

export function getActiveCount(definitionId: DefinitionId): number {
  return definitionId === "with_referral" ? REGISTER_BREAKDOWN.total : REGISTER_BREAKDOWN.direct;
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
