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
    action: "OPD mengisi templat, memeriksanya, lalu mengembalikannya ke Walidata.",
    detail:
      "Untuk Daerah Dalam Angka, templat tabel datang dari BPS lewat Diskominfo. OPD mengisinya sesuai kewenangannya, melampirkan metadata, lalu mengembalikannya ke Diskominfo. Bila standarnya kurang cocok, OPD memberi masukan kepada Pembina Data.",
  },
  {
    id: "walidata",
    order: 2,
    title: "Walidata",
    actor: "Diskominfo Solok Selatan",
    shortLabel: "Periksa",
    action: "Diskominfo memeriksa kesesuaian prinsip SDI sebelum data tayang.",
    detail:
      "Setiap pemda memiliki satu Walidata yang memeriksa kelengkapan data dari OPD. Jika belum sesuai prinsip SDI, Walidata mengembalikan data ke Produsen Data untuk diperbaiki sebelum disebarluaskan.",
  },
  {
    id: "portal",
    order: 3,
    title: "Portal Satu Data",
    actor: "Masyarakat dan Pimpinan",
    shortLabel: "Sebarluaskan",
    action: "Walidata menyebarluaskan data lolos periksa ke Portal SDI.",
    detail:
      "Data dan metadata yang sudah lolos pemeriksaan Walidata (serta pemeriksaan ulang Pembina Data untuk data prioritas) dibuka melalui Portal SDI agar dapat dipercaya pimpinan dan publik.",
  },
  {
    id: "pembina",
    order: 4,
    title: "Pembina Data",
    actor: "BPS (Daerah & Pusat)",
    shortLabel: "Bina",
    action: "BPS daerah membina OPD; BPS pusat menetapkan standar & memeriksa ulang data prioritas.",
    detail:
      "Di tingkat daerah, BPS memberi rekomendasi perencanaan pengumpulan data dan membina penyelenggaraan SDI. Di tingkat pusat, Pembina Data menetapkan standar data, format baku metadata, serta memeriksa ulang data prioritas dan mengembalikan temuan lewat Walidata.",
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
    actor: "BPS Pusat / Daerah",
  },
] as const;

const ROLE_BRIEF: Record<SdiRoleId, string> = {
  produsen: "menghasilkan data dan metadata serta memberi masukan teknis",
  walidata: "memeriksa kesesuaian data OPD dan menyebarluaskannya di portal",
  pembina: "membina, memberi rekomendasi perencanaan, dan (di pusat) menetapkan standar",
};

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
    text: "Menetapkan standar data dan format baku metadata (tingkat pusat)",
    roleId: "pembina",
    whyText:
      "Pembina Data tingkat pusat (BPS) menetapkan standar data dan format baku metadata lintas instansi, sementara BPS daerah membina penerapannya di OPD.",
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
      "Pembina Data (pusat maupun daerah) memberikan rekomendasi dalam proses perencanaan pengumpulan data agar kegiatan statistik tepat sasaran.",
  },
] as const;

export interface MatcherState {
  readonly selectedDutyId: string | null;
  readonly matched: Readonly<Record<string, SdiRoleId>>;
  readonly missCounts: Readonly<Record<string, number>>;
  readonly lastDutyId: string | null;
  readonly lastOutcome: "idle" | "matched" | "missed";
  readonly lastRoleLabel: string | null;
  readonly lastFeedbackLabel: string | null;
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
    lastFeedbackLabel: null,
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
    const feedbackLabel = `Tepat. Tugas ini memang dijalankan ${roleLabel}.`;
    return {
      state: {
        ...state,
        selectedDutyId: null,
        matched: nextMatched,
        lastDutyId: duty.id,
        lastOutcome: "matched",
        lastRoleLabel: roleLabel,
        lastFeedbackLabel: feedbackLabel,
      },
      outcome: "matched",
      showWhy: true,
      whyText: duty.whyText,
    };
  }

  const nextMissCount = (state.missCounts[duty.id] ?? 0) + 1;
  const feedbackLabel = `Bukan ${roleLabel} (fokusnya ${ROLE_BRIEF[targetRoleId]}).`;
  return {
    state: {
      ...state,
      selectedDutyId: null,
      missCounts: { ...state.missCounts, [duty.id]: nextMissCount },
      lastDutyId: duty.id,
      lastOutcome: "missed",
      lastRoleLabel: roleLabel,
      lastFeedbackLabel: feedbackLabel,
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
  readonly wrongFeedback?: string;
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
      id: "kembalikan-opd",
      label: "Walidata mengembalikan data ke Produsen Data untuk diperbaiki",
    },
    {
      id: "walidata-tebak",
      label: "Walidata mengisi satuannya sendiri lalu menerbitkan tabel ke portal",
      wrongFeedback: "Walidata memeriksa kesesuaian data, bukan menebak atau mengisi isi data OPD.",
    },
    {
      id: "terbit-sementara",
      label: "Data tetap tayang di Portal SDI sambil menunggu susulan perbaikan",
      wrongFeedback: "Data yang belum memenuhi prinsip SDI tidak boleh tayang sebelum diperbaiki.",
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
      label: "Menyesuaikan definisi kolom sendiri agar sesuai data di unit kerja",
      wrongFeedback: "Mengubah definisi sendiri memecah keseragaman standar antar OPD.",
    },
    {
      id: "tunggu-portal",
      label: "Mengisi apa adanya dan menunggu koreksi saat tayang di Portal SDI",
      wrongFeedback: "Kesalahan definisi harus dicegah sebelum pengumpulan dan pemeriksaan berjalan.",
    },
    {
      id: "masukan-pembina",
      label: "Memberikan masukan kepada Pembina Data tentang standar dan metadata",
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
  readonly feedbackLabel: string | null;
}

export function createInitialQuizState(): QuizState {
  return {
    selectedOptionId: null,
    status: "idle",
    attempts: 0,
    showWhy: false,
    feedbackLabel: null,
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
      feedbackLabel: question.rightFeedback,
    };
  }
  const picked = question.options.find((opt) => opt.id === state.selectedOptionId);
  return {
    ...state,
    status: "wrong",
    attempts: nextAttempts,
    showWhy: nextAttempts >= 2,
    feedbackLabel: picked?.wrongFeedback ?? question.wrongFeedback,
  };
}

export function retryQuizQuestion(state: QuizState): QuizState {
  if (state.status !== "wrong") return state;
  return {
    ...state,
    selectedOptionId: null,
    status: "idle",
    showWhy: false,
    feedbackLabel: null,
  };
}

export const SUMMARY_COPY = {
  conceptTitle: "Penyelenggara Satu Data Indonesia",
  ruleText:
    "Produsen Data menghasilkan, Walidata memeriksa dan menyebarluaskan, Pembina Data menjaga standar dan membina.",
  conceptNote:
    "Setiap tabel dari meja OPD melewati peran yang jelas agar data di Portal Satu Data Indonesia tetap rapi dan dapat dipercaya.",
} as const;
