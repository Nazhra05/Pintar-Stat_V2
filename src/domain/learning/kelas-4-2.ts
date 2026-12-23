export type SdiStageId =
  | "perencanaan"
  | "pengumpulan"
  | "pemeriksaan"
  | "penyebarluasan";

export type SdiWindowId = "okt-jan" | "feb-jun" | "jun-jul" | "jun-okt";

export interface TimelineMonth {
  readonly index: number;
  readonly shortLabel: string;
  readonly fullLabel: string;
}

export interface SdiStageInfo {
  readonly id: SdiStageId;
  readonly name: string;
  readonly shortName: string;
  readonly windowId: SdiWindowId;
  readonly windowLabel: string;
  readonly startMonthIndex: number;
  readonly endMonthIndex: number;
  readonly milestoneMonthIndex?: number;
  readonly milestoneLabel?: string;
  readonly actorLabel: string;
  readonly description: string;
}

export interface TimelineSlot {
  readonly windowId: SdiWindowId;
  readonly windowLabel: string;
  readonly correctStageId: SdiStageId;
  readonly whyText: string;
}

export interface ScenarioOption {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly wrongFeedback?: string;
}

export interface ScenarioQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly ScenarioOption[];
  readonly correctId: string;
  readonly rightFeedback: string;
  readonly wrongFeedback: string;
  readonly whyText: string;
}

export interface EvaluationResult {
  readonly correct: boolean;
  readonly message: string;
  readonly whyText: string;
}

export const TOTAL_SCREENS = 4;

/**
 * Annual cycle of the national SDI guideline: columns spanning Oktober T-1 through Oktober T.
 * Using 13 discrete month ticks allows every boundary month (Okt T-1, Jan,
 * Feb, Jun, Jul, Okt) and the Jun-Jul overlap to render clearly.
 */
export const TIMELINE_MONTHS: readonly TimelineMonth[] = [
  { index: 0, shortLabel: "Okt T-1", fullLabel: "Oktober (T-1)" },
  { index: 1, shortLabel: "Nov", fullLabel: "November (T-1)" },
  { index: 2, shortLabel: "Des", fullLabel: "Desember (T-1)" },
  { index: 3, shortLabel: "Jan", fullLabel: "Januari (T)" },
  { index: 4, shortLabel: "Feb", fullLabel: "Februari (T)" },
  { index: 5, shortLabel: "Mar", fullLabel: "Maret (T)" },
  { index: 6, shortLabel: "Apr", fullLabel: "April (T)" },
  { index: 7, shortLabel: "Mei", fullLabel: "Mei (T)" },
  { index: 8, shortLabel: "Jun", fullLabel: "Juni (T)" },
  { index: 9, shortLabel: "Jul", fullLabel: "Juli (T)" },
  { index: 10, shortLabel: "Agu", fullLabel: "Agustus (T)" },
  { index: 11, shortLabel: "Sep", fullLabel: "September (T)" },
  { index: 12, shortLabel: "Okt", fullLabel: "Oktober (T)" },
];

export const SDI_STAGES: readonly SdiStageInfo[] = [
  {
    id: "perencanaan",
    name: "Perencanaan Data",
    shortName: "Perencanaan",
    windowId: "okt-jan",
    windowLabel: "Okt T-1 sampai Jan",
    startMonthIndex: 0,
    endMonthIndex: 3,
    milestoneMonthIndex: 3,
    milestoneLabel: "SK penetapan paling lambat minggu ke-2 Januari",
    actorLabel: "Produsen Data dan Walidata",
    description:
      "Produsen data mengidentifikasi daftar data tahun berikutnya lalu diserahkan kepada walidata hingga ditetapkan melalui Surat Keputusan paling lambat minggu ke-2 Januari.",
  },
  {
    id: "pengumpulan",
    name: "Pengumpulan Data",
    shortName: "Pengumpulan",
    windowId: "feb-jun",
    windowLabel: "Feb sampai Jun",
    startMonthIndex: 4,
    endMonthIndex: 8,
    actorLabel: "Produsen Data",
    description:
      "Produsen data memproduksi dan mengumpulkan data sesuai standar data, daftar data, serta jadwal rilis untuk disampaikan kepada walidata bersama metadatanya.",
  },
  {
    id: "pemeriksaan",
    name: "Pemeriksaan Data",
    shortName: "Pemeriksaan",
    windowId: "jun-jul",
    windowLabel: "Jun sampai Jul",
    startMonthIndex: 8,
    endMonthIndex: 9,
    actorLabel: "Walidata (dan Pembina Data untuk data prioritas)",
    description:
      "Walidata memeriksa kesesuaian data terhadap prinsip Satu Data Indonesia dan mengembalikan data yang belum sesuai kepada produsen data untuk diperbaiki.",
  },
  {
    id: "penyebarluasan",
    name: "Penyebarluasan Data",
    shortName: "Penyebarluasan",
    windowId: "jun-okt",
    windowLabel: "Jun sampai Okt",
    startMonthIndex: 8,
    endMonthIndex: 12,
    actorLabel: "Walidata",
    description:
      "Walidata membuka akses dan mendistribusikan data yang sudah sesuai prinsip Satu Data Indonesia melalui Portal SDI dan media resmi lainnya.",
  },
];

export const TIMELINE_SLOTS: readonly TimelineSlot[] = [
  {
    windowId: "okt-jan",
    windowLabel: "Okt T-1 sampai Jan",
    correctStageId: "perencanaan",
    whyText:
      "Perencanaan Data dimulai Oktober tahun sebelumnya sampai penetapan SK daftar data pada minggu ke-2 Januari.",
  },
  {
    windowId: "feb-jun",
    windowLabel: "Feb sampai Jun",
    correctStageId: "pengumpulan",
    whyText:
      "Setelah daftar data ditetapkan di Januari, produsen data memproduksi dan mengumpulkan data sepanjang Februari sampai Juni.",
  },
  {
    windowId: "jun-jul",
    windowLabel: "Jun sampai Jul",
    correctStageId: "pemeriksaan",
    whyText:
      "Pemeriksaan Data oleh walidata berlangsung Juni sampai Juli untuk memastikan data sesuai prinsip Satu Data Indonesia sebelum dibuka luas.",
  },
  {
    windowId: "jun-okt",
    windowLabel: "Jun sampai Okt",
    correctStageId: "penyebarluasan",
    whyText:
      "Penyebarluasan Data berjalan Juni sampai Oktober, beririsan dengan tahap pemeriksaan agar data yang lolos dapat segera diakses di portal.",
  },
];

/**
 * Intentionally non-sequential order for the Screen 2 card pool so learners
 * read each time window instead of matching top-to-bottom by position.
 */
export const PLACER_CARD_ORDER: readonly SdiStageId[] = [
  "pemeriksaan",
  "penyebarluasan",
  "perencanaan",
  "pengumpulan",
];

export const NOVEMBER_SCENARIO: ScenarioQuestion = {
  id: "november-cycle",
  prompt:
    "Sekarang bulan November. Pimpinan dinas meminta angka capaian terbaru langsung ditayangkan ke portal minggu ini, padahal tiap unit baru mulai menyusun inventaris usulan data untuk tahun anggaran berikutnya.",
  subprompt: "Menurut pedoman nasional Satu Data Indonesia, tahap apa yang sedang berlangsung?",
  options: [
    {
      id: "pengumpulan",
      label: "Pengumpulan Data",
      detail: "Produksi dan pengiriman himpunan data ke walidata",
      wrongFeedback: "Pengumpulan Data baru dimulai Februari setelah inventaris data ditetapkan.",
    },
    {
      id: "perencanaan",
      label: "Perencanaan Data",
      detail: "Penentuan cakupan data bersama produsen dan walidata",
    },
    {
      id: "pemeriksaan",
      label: "Pemeriksaan Data",
      detail: "Verifikasi kesesuaian prinsip SDI oleh walidata",
      wrongFeedback: "Pemeriksaan Data berlangsung pada Juni sampai Juli atas data yang sudah dikumpulkan.",
    },
    {
      id: "penyebarluasan",
      label: "Penyebarluasan Data",
      detail: "Pemberian akses data matang melalui Portal SDI",
      wrongFeedback: "Penyebarluasan Data berlangsung pada Juni sampai Oktober setelah tahap pengumpulan.",
    },
  ],
  correctId: "perencanaan",
  rightFeedback: "Tepat. November masuk masa Perencanaan Data.",
  wrongFeedback: "Belum tepat. Perhatikan posisi bulan November dalam siklus tahunan.",
  whyText:
    "Penyusunan dan identifikasi daftar data tahun berikutnya berlangsung Oktober (T-1) sampai Januari, sebelum masuk tahap pengumpulan dan penyebarluasan.",
};

export const SKIP_EXAM_SCENARIO: ScenarioQuestion = {
  id: "skip-examination",
  prompt:
    "Jadwal sudah mepet di akhir Juni. Ada usul untuk langsung menyebarluaskan data ke Portal SDI tanpa tahap Pemeriksaan Data oleh walidata.",
  subprompt: "Apa risiko paling nyata jika tahap pemeriksaan dilewati?",
  options: [
    {
      id: "auto-fix-portal",
      label:
        "Tidak masalah karena Portal SDI otomatis memperbaiki format standar dan metadata saat data diunggah.",
      wrongFeedback: "Portal SDI hanya menjadi kanal akses, bukan pemeriksa kesesuaian standar otomatis.",
    },
    {
      id: "unverified-public",
      label:
        "Data yang belum sesuai prinsip SDI bisa tersebar ke publik dan memicu perbaikan ulang atau salah keputusan.",
    },
    {
      id: "post-check-walidata",
      label:
        "Walidata cukup memeriksa kesesuaian prinsip SDI setelah seluruh laporan selesai dipakai pimpinan.",
      wrongFeedback: "Pemeriksaan sesudah dipakai tidak mencegah salah interpretasi atas data yang telanjur dirilis.",
    },
  ],
  correctId: "unverified-public",
  rightFeedback: "Benar. Pemeriksaan menjaga mutu sebelum data dibuka.",
  wrongFeedback: "Kurang tepat. Pikirkan akibatnya bagi pengguna data dan produsen.",
  whyText:
    "Tahap Pemeriksaan Data memastikan data memenuhi prinsip Satu Data Indonesia. Jika dilewati, kesalahan standar atau metadata dapat langsung tersebar ke publik dan merugikan pengambilan keputusan.",
};

export const SUMMARY_CONTENT = {
  conceptTitle: "Empat Tahapan Satu Data Indonesia",
  ruleText:
    "Perencanaan Data, Pengumpulan Data, Pemeriksaan Data, lalu Penyebarluasan Data.",
  conceptNote:
    "Jadwal bulanan di atas mengikuti pedoman nasional; Pemeriksaan dan Penyebarluasan beririsan pada Juni sampai Juli. Sebuah data bisa punya jadwalnya sendiri. Contohnya templat Daerah Dalam Angka (DDA) dari BPS: dikirim akhir Desember atau awal Januari, dan harus final 28 Februari.",
} as const;

export function getStageById(id: SdiStageId): SdiStageInfo {
  const found = SDI_STAGES.find((stage) => stage.id === id);
  if (!found) {
    throw new Error(`Unknown SDI stage: ${id}`);
  }
  return found;
}

export function getStagesInMonth(monthIndex: number): readonly SdiStageId[] {
  return SDI_STAGES.filter(
    (stage) => monthIndex >= stage.startMonthIndex && monthIndex <= stage.endMonthIndex
  ).map((stage) => stage.id);
}

export function isAllStagesExplored(exploredIds: readonly SdiStageId[]): boolean {
  const unique = new Set(exploredIds);
  return SDI_STAGES.every((stage) => unique.has(stage.id));
}

export function evaluateWindowPlacement(
  windowId: SdiWindowId,
  stageId: SdiStageId
): EvaluationResult {
  const slot = TIMELINE_SLOTS.find((item) => item.windowId === windowId);
  if (!slot) {
    throw new Error(`Unknown timeline window: ${windowId}`);
  }
  const stage = getStageById(stageId);
  const correct = slot.correctStageId === stageId;

  if (correct) {
    return {
      correct: true,
      message: `Cocok. ${stage.name} berlangsung ${slot.windowLabel}.`,
      whyText: slot.whyText,
    };
  }

  return {
    correct: false,
    message: `${stage.name} belum pas di ${slot.windowLabel}. Coba slot lain.`,
    whyText: slot.whyText,
  };
}

export function isAllWindowsMatched(
  matches: Partial<Record<SdiWindowId, SdiStageId>>
): boolean {
  return TIMELINE_SLOTS.every((slot) => matches[slot.windowId] === slot.correctStageId);
}

export function evaluateScenarioAnswer(
  scenario: ScenarioQuestion,
  selectedId: string
): EvaluationResult {
  const correct = selectedId === scenario.correctId;
  const picked = scenario.options.find((opt) => opt.id === selectedId);
  return {
    correct,
    message: correct
      ? scenario.rightFeedback
      : picked?.wrongFeedback ?? scenario.wrongFeedback,
    whyText: scenario.whyText,
  };
}

export function shouldShowWhy(attemptOrMissCount: number): boolean {
  return attemptOrMissCount >= 2;
}
