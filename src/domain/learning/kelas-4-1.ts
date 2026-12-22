export const TOTAL_STEPS = 4;

export type SdiRoleId = "produsen" | "walidata" | "pembina";
export type HandoverStopId = SdiRoleId | "portal";

export interface HandoverStop {
  readonly id: HandoverStopId;
  readonly order: number;
  readonly title: string;
  readonly actor: string;
  readonly shortLabel: string;
  readonly action: string;
  readonly detail: string;
}

export const HANDOVER_STOPS: readonly HandoverStop[] = [
  {
    id: "produsen",
    order: 1,
    title: "Produsen Data",
    actor: "OPD Solok Selatan",
    shortLabel: "Hasilkan",
    action: "OPD menghasilkan data dan metadata sesuai standar.",
    detail:
      "Unit di OPD mengumpulkan data sesuai kewenangannya, melampirkan metadata, lalu menyampaikannya kepada Walidata.",
  },
  {
    id: "walidata",
    order: 2,
    title: "Walidata",
    actor: "Diskominfo Solok Selatan",
    shortLabel: "Periksa",
    action: "Diskominfo Solok Selatan memeriksa kesesuaian prinsip SDI.",
    detail:
      "Setiap pemerintah daerah memiliki satu instansi Walidata yang memeriksa kelengkapan data dari OPD dan menyebarluaskannya.",
  },
  {
    id: "pembina",
    order: 3,
    title: "Pembina Data",
    actor: "BPS",
    shortLabel: "Bina",
    action: "BPS membina standar, metadata, dan memeriksa ulang data prioritas.",
    detail:
      "Pembina Data menjaga kaidah statistik, memberi rekomendasi perencanaan pengumpulan data, serta membina penyelenggaraan SDI.",
  },
  {
    id: "portal",
    order: 4,
    title: "Portal Satu Data",
    actor: "Masyarakat dan Pimpinan",
    shortLabel: "Pakai",
    action: "Masyarakat dan pimpinan memakai data melalui Portal SDI.",
    detail:
      "Data yang telah lolos pemeriksaan disebarluaskan oleh Walidata bersama metadata agar mudah diakses dan dapat dipercaya.",
  },
] as const;

export function markStopVisited(
  visited: readonly string[],
  stopId: HandoverStopId
): readonly string[] {
  if (visited.includes(stopId)) return visited;
  return [...visited, stopId];
}

export function isHandoverComplete(visited: readonly string[]): boolean {
  return HANDOVER_STOPS.every((stop) => visited.includes(stop.id));
}

export interface MatcherRole {
  readonly id: SdiRoleId;
  readonly label: string;
  readonly actor: string;
}

export const MATCHER_ROLES: readonly MatcherRole[] = [
  {
    id: "produsen",
    label: "Produsen Data",
    actor: "OPD",
  },
  {
    id: "walidata",
    label: "Walidata",
    actor: "Diskominfo",
  },
  {
    id: "pembina",
    label: "Pembina Data",
    actor: "BPS",
  },
] as const;

export interface MatcherDuty {
  readonly id: string;
  readonly text: string;
  readonly roleId: SdiRoleId;
  readonly whyText: string;
}

export const MATCHER_DUTIES: readonly MatcherDuty[] = [
  {
    id: "periksa-opd",
    text: "Memeriksa kesesuaian data dari OPD",
    roleId: "walidata",
    whyText:
      "Walidata tingkat daerah bertugas memeriksa kesesuaian data yang disampaikan oleh Produsen Data sesuai prinsip Satu Data Indonesia.",
  },
  {
    id: "hasilkan-data",
    text: "Menghasilkan data sesuai prinsip SDI",
    roleId: "produsen",
    whyText:
      "Produsen Data adalah unit pada OPD yang menghasilkan data berdasarkan kewenangannya sesuai prinsip Satu Data Indonesia.",
  },
  {
    id: "std-meta",
    text: "Menetapkan standar data dan format baku metadata",
    roleId: "pembina",
    whyText:
      "Pembina Data berwenang menetapkan standar data serta struktur dan format baku metadata yang berlaku lintas instansi.",
  },
  {
    id: "kirim-walidata",
    text: "Menyampaikan data beserta metadata ke Walidata",
    roleId: "produsen",
    whyText:
      "Setelah data terkumpul, Produsen Data wajib menyampaikannya beserta metadata kepada Walidata.",
  },
  {
    id: "sebar-portal",
    text: "Menyebarluaskan data dan metadata di Portal SDI",
    roleId: "walidata",
    whyText:
      "Walidata menyebarluaskan data dan metadata yang sudah diperiksa melalui Portal Satu Data Indonesia.",
  },
  {
    id: "rekom-rencana",
    text: "Memberikan rekomendasi perencanaan pengumpulan data",
    roleId: "pembina",
    whyText:
      "Pembina Data memberikan rekomendasi dalam proses perencanaan pengumpulan data agar kegiatan statistik tepat sasaran.",
  },
] as const;

export interface MatcherState {
  readonly selectedDutyId: string | null;
  readonly matched: Readonly<Record<string, SdiRoleId>>;
  readonly missCounts: Readonly<Record<string, number>>;
  readonly lastDutyId: string | null;
  readonly lastOutcome: "idle" | "matched" | "missed";
  readonly lastRoleLabel: string | null;
  readonly shakeNonce: number;
}

export interface MatcherEvaluation {
  readonly state: MatcherState;
  readonly outcome: "noop" | "matched" | "missed";
  readonly showWhy: boolean;
  readonly whyText: string | null;
}

export function createInitialMatcherState(): MatcherState {
  return {
    selectedDutyId: null,
    matched: {},
    missCounts: {},
    lastDutyId: null,
    lastOutcome: "idle",
    lastRoleLabel: null,
    shakeNonce: 0,
  };
}

export function isMatcherComplete(matched: Readonly<Record<string, SdiRoleId>>): boolean {
  return MATCHER_DUTIES.every((duty) => matched[duty.id] === duty.roleId);
}

export function evaluateDutyMatch(
  state: MatcherState,
  dutyId: string,
  targetRoleId: SdiRoleId
): MatcherEvaluation {
  const duty = MATCHER_DUTIES.find((item) => item.id === dutyId);
  if (!duty || state.matched[duty.id]) {
    return {
      state,
      outcome: "noop",
      showWhy: false,
      whyText: null,
    };
  }

  const targetRole = MATCHER_ROLES.find((role) => role.id === targetRoleId);
  const roleLabel = targetRole?.label ?? targetRoleId;

  if (duty.roleId === targetRoleId) {
    const nextMatched = { ...state.matched, [duty.id]: targetRoleId };
    return {
      state: {
        ...state,
        selectedDutyId: null,
        matched: nextMatched,
        lastDutyId: duty.id,
        lastOutcome: "matched",
        lastRoleLabel: roleLabel,
      },
      outcome: "matched",
      showWhy: true,
      whyText: duty.whyText,
    };
  }

  const nextMissCount = (state.missCounts[duty.id] ?? 0) + 1;
  return {
    state: {
      ...state,
      selectedDutyId: null,
      missCounts: { ...state.missCounts, [duty.id]: nextMissCount },
      lastDutyId: duty.id,
      lastOutcome: "missed",
      lastRoleLabel: roleLabel,
      shakeNonce: state.shakeNonce + 1,
    },
    outcome: "missed",
    showWhy: nextMissCount >= 2,
    whyText: duty.whyText,
  };
}

export interface QuizOption {
  readonly id: string;
  readonly label: string;
}

export interface QuizQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly QuizOption[];
  readonly correctOptionId: string;
  readonly rightFeedback: string;
  readonly wrongFeedback: string;
  readonly whyText: string;
}

export const RETURN_LOOP_QUESTION: QuizQuestion = {
  id: "walidata-return-loop",
  prompt:
    "Tabel ini dikirim tanpa satuan dan metadata ke Diskominfo. Menurut aturan SDI, apa langkah berikutnya?",
  subprompt: "Pilih satu langkah yang sesuai dengan alur pemeriksaan data.",
  options: [
    {
      id: "walidata-tebak",
      label: "Walidata mengisi satuannya sendiri lalu langsung menerbitkan tabel",
    },
    {
      id: "kembalikan-opd",
      label: "Walidata mengembalikan data ke Produsen Data untuk diperbaiki",
    },
    {
      id: "terbit-sementara",
      label: "Data langsung tayang di Portal SDI sambil menunggu susulan perbaikan",
    },
  ],
  correctOptionId: "kembalikan-opd",
  rightFeedback: "Tepat. Data dikembalikan ke OPD untuk dilengkapi.",
  wrongFeedback: "Belum tepat. Data yang belum lengkap tidak boleh langsung tayang.",
  whyText:
    "Apabila data dari Produsen Data belum sesuai prinsip SDI, Walidata mengembalikan data tersebut kepada Produsen Data untuk diperbaiki. Untuk data prioritas, Pembina Data juga memeriksa ulang dan mengembalikan temuan lewat Walidata.",
};

export const TRANSFER_QUESTION: QuizQuestion = {
  id: "producer-duty-transfer",
  prompt:
    "Definisi kolom pada templat kabupaten terasa membingungkan. Sebagai Produsen Data, tindakan mana yang sesuai tugas resminya?",
  subprompt: "Pilih langkah yang menjaga keselarasan standar di tingkat daerah.",
  options: [
    {
      id: "ganti-diam",
      label: "Mengubah definisi kolom sendiri tanpa memberi tahu pihak lain",
    },
    {
      id: "masukan-pembina",
      label:
        "Memberikan masukan kepada Pembina Data terkait standar data, metadata, atau interoperabilitas",
    },
    {
      id: "tunggu-portal",
      label: "Tetap mengisi apa adanya dan menunggu data dikoreksi di Portal SDI",
    },
  ],
  correctOptionId: "masukan-pembina",
  rightFeedback: "Tepat. Masukan disampaikan ke Pembina Data.",
  wrongFeedback: "Belum tepat. Peran Produsen Data bukan diam atau mengubah standar sendiri.",
  whyText:
    "Produsen Data tingkat daerah bertugas memberikan masukan kepada Pembina Data tingkat daerah mengenai standar data, metadata, dan interoperabilitas data, agar templat tetap jelas bagi semua OPD.",
};

export interface QuizState {
  readonly selectedOptionId: string | null;
  readonly status: "idle" | "wrong" | "right";
  readonly attempts: number;
  readonly showWhy: boolean;
}

export function createInitialQuizState(): QuizState {
  return {
    selectedOptionId: null,
    status: "idle",
    attempts: 0,
    showWhy: false,
  };
}

export function selectQuizOption(state: QuizState, optionId: string): QuizState {
  if (state.status !== "idle") return state;
  return { ...state, selectedOptionId: optionId };
}

export function evaluateQuizAnswer(state: QuizState, question: QuizQuestion): QuizState {
  if (state.status !== "idle" || !state.selectedOptionId) return state;
  const nextAttempts = state.attempts + 1;
  if (state.selectedOptionId === question.correctOptionId) {
    return {
      ...state,
      status: "right",
      attempts: nextAttempts,
      showWhy: true,
    };
  }
  return {
    ...state,
    status: "wrong",
    attempts: nextAttempts,
    showWhy: nextAttempts >= 2,
  };
}

export function retryQuizQuestion(state: QuizState): QuizState {
  if (state.status !== "wrong") return state;
  return {
    ...state,
    selectedOptionId: null,
    status: "idle",
    showWhy: false,
  };
}

export const SUMMARY_COPY = {
  conceptTitle: "Penyelenggara Satu Data Indonesia",
  ruleText:
    "Produsen Data menghasilkan, Walidata memeriksa dan menyebarluaskan, Pembina Data menjaga standar dan membina.",
  conceptNote:
    "Setiap tabel dari meja OPD melewati peran yang jelas agar data di Portal Satu Data Indonesia tetap rapi dan dapat dipercaya.",
} as const;
