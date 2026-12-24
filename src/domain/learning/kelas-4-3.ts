import {
  DATAKU_SEEDS,
  EMPTY_METADATA_VARIABEL,
  EMPTY_QUALITY_CHECK,
  EMPTY_STANDAR_DATA,
  type DatakuSector,
  type DatakuState,
} from "./dataku-store";

export type DeskItemKind = "dataset" | "memo" | "note" | "other_opd";

export interface DeskItem {
  readonly id: string;
  readonly kind: DeskItemKind;
  readonly title: string;
  readonly subtitle: string;
  readonly sourceTag: string;
  readonly belongsInDaftarData: boolean;
  readonly verdictLabel: string;
  readonly explanation: string;
}

export interface QuizOption {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly isCorrect: boolean;
  readonly wrongFeedback: string;
}

export interface AttemptEvaluation {
  readonly kind: "right" | "wrong";
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export interface TriageEvaluation {
  readonly itemId: string;
  readonly isCorrect: boolean;
  readonly feedbackLabel: string;
  readonly explanation: string;
}

const REJECTED_NAME_PHRASES = new Set([
  "data laporan",
  "data sekolah",
  "laporan",
  "belum diisi",
  "kosong",
  "tidak ada",
]);

function hasRepeatingCharsOnly(text: string): boolean {
  const letters = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (letters.length === 0) return true;
  return new Set(letters).size < 2;
}

export const TOTAL_STEPS = 4;
export const MIN_DATAKU_NAME_LENGTH = 5;
export const CONCEPT_TITLE = "Daftar Data";

export const SUMMARY_RULE_TEXT =
  "Daftar Data memuat data yang akan dikumpulkan unit sesuai tugas dan fungsinya, lalu diserahkan Produsen Data ke Walidata.";

export const DATAKU_SECTOR_ORDER: readonly DatakuSector[] = [
  "kesehatan",
  "pendidikan",
  "sosial",
  "kependudukan",
  "pertanian",
  "pupr",
  "kominfo",
  "keluarga-berencana",
  "perizinan",
  "ketenagakerjaan",
  "keuangan",
  "perencanaan",
  "umkm",
];

export const SECTOR_LABELS: Record<DatakuSector, string> = {
  kesehatan: "Kesehatan",
  pendidikan: "Pendidikan",
  sosial: "Sosial",
  kependudukan: "Kependudukan",
  pertanian: "Pertanian",
  pupr: "PUPR",
  kominfo: "Komunikasi dan Informatika",
  "keluarga-berencana": "Keluarga Berencana",
  perizinan: "Perizinan Usaha",
  ketenagakerjaan: "Tenaga Kerja",
  keuangan: "Keuangan Daerah",
  perencanaan: "Perencanaan Daerah",
  umkm: "UMKM",
};

/** The dataset of the agent's own OPD, or null when that OPD has none. */
export function findOwnSector(opdName: string): DatakuSector | null {
  return DATAKU_SECTOR_ORDER.find((sector) => DATAKU_SEEDS[sector].producer === opdName) ?? null;
}

export const DESK_ITEMS: readonly DeskItem[] = [
  {
    id: "balita-bb-kurang",
    kind: "dataset",
    title: "Jumlah Balita dengan Berat Badan Kurang per Kecamatan",
    subtitle: "Rekap rutin bulanan layanan gizi",
    sourceTag: "Unit Gizi Dinkes",
    belongsInDaftarData: true,
    verdictLabel: "Masuk Daftar Data",
    explanation:
      "Data ini diproduksi rutin oleh Dinas Kesehatan sesuai tugas dan fungsinya, punya jadwal pemutakhiran bulanan, dan relevan direncanakan untuk pengumpulan tahun depan.",
  },
  {
    id: "notulen-rapat",
    kind: "memo",
    title: "Notulen rapat koordinasi mingguan",
    subtitle: "Ringkasan diskusi dan daftar hadir",
    sourceTag: "Arsip internal",
    belongsInDaftarData: false,
    verdictLabel: "Tidak masuk Daftar Data",
    explanation:
      "Notulen adalah dokumen administrasi internal rapat, bukan data statistik terencana yang dijadwalkan untuk dikumpulkan dan dirilis tahun depan.",
  },
  {
    id: "catatan-tempel",
    kind: "note",
    title: "Catatan tempel sementara petugas",
    subtitle: "Pengingat telepon di sudut meja",
    sourceTag: "Draf pribadi",
    belongsInDaftarData: false,
    verdictLabel: "Tidak masuk Daftar Data",
    explanation:
      "Catatan lepas belum menjadi data resmi dengan produsen dan jadwal rilis yang jelas, jadi tidak dimasukkan ke Daftar Data instansi.",
  },
  {
    id: "jembatan-pupr",
    kind: "other_opd",
    title: "Daftar jembatan milik PUPR",
    subtitle: "Salinan data infrastruktur lintas OPD",
    sourceTag: "Dinas PUPR",
    belongsInDaftarData: false,
    verdictLabel: "Tidak masuk Daftar Data Dinkes",
    explanation:
      "Setiap Produsen Data hanya mengidentifikasi data sesuai tugas dan fungsi unit kerjanya sendiri. Daftar jembatan menjadi tanggung jawab Dinas PUPR.",
  },
];

export const CRITERIA_OPTIONS: readonly QuizOption[] = [
  {
    id: "memo-piket",
    label: "Draf memo internal pembagian jadwal piket",
    detail: "Dokumen pengaturan kerja harian internal",
    isCorrect: false,
    wrongFeedback: "Memo jadwal piket adalah urusan administrasi internal, bukan data untuk Daftar Data.",
  },
  {
    id: "imunisasi-dasar",
    label: "Cakupan imunisasi dasar lengkap per kecamatan",
    detail: "Dihitung dari layanan di Puskesmas",
    isCorrect: true,
    wrongFeedback: "",
  },
  {
    id: "jalan-pupr",
    label: "Data panjang jalan kabupaten yang dirawat PUPR",
    detail: "Diproduksi oleh unit infrastruktur jalan",
    isCorrect: false,
    wrongFeedback: "Itu tugas dan fungsi Dinas PUPR, jadi masuk ke Daftar Data PUPR, bukan Dinkes.",
  },
  {
    id: "hadir-posyandu",
    label: "Daftar hadir orang tua di posyandu imunisasi",
    detail: "Tanda tangan saat kegiatan berlangsung",
    isCorrect: false,
    wrongFeedback: "Daftar hadir hanya bukti kegiatan hari itu. Tidak ada angka yang direncanakan untuk dikumpulkan dan dirilis tahun depan.",
  },
];

const CRITERIA_WHY_TEXT =
  "Daftar Data memuat data yang akan dikumpulkan tahun depan beserta produsen dan jadwal rilisnya. Produsen Data memilih data sesuai tugas dan fungsinya sendiri, sehingga cakupan imunisasi dasar lengkap masuk ke Daftar Data Dinas Kesehatan.";

export const HANDOVER_OPTIONS: readonly QuizOption[] = [
  {
    id: "kepala-daerah",
    label: "Langsung ke Kepala Daerah untuk ditandatangani",
    detail: "Ditetapkan oleh pimpinan daerah",
    isCorrect: false,
    wrongFeedback: "Penetapan Kepala Daerah dilakukan belakangan, setelah daftar diperiksa dan disesuaikan formatnya.",
  },
  {
    id: "opd-lain",
    label: "OPD lain sebagai bahan pembanding antar dinas",
    detail: "Berbagi pakai draf di level unit kerja",
    isCorrect: false,
    wrongFeedback: "OPD lain bertemu di Forum Satu Data, tetapi tidak bertugas memeriksa Daftar Data milikmu.",
  },
  {
    id: "walidata",
    label: "Walidata, dibantu Walidata Pendukung, untuk diperiksa dan disesuaikan formatnya",
    detail: "Pemeriksaan kesesuaian format resmi daerah",
    isCorrect: true,
    wrongFeedback: "",
  },
  {
    id: "portal-sdi",
    label: "Langsung diunggah ke Portal SDI oleh unit pengusul",
    detail: "Pengisian langsung pada laman portal",
    isCorrect: false,
    wrongFeedback: "Daftar Data harus diperiksa dan ditetapkan resmi dulu sebelum masuk ke portal.",
  },
];

const HANDOVER_WHY_TEXT =
  "Pada mekanisme pemerintah daerah, Produsen Data menyampaikan Daftar Data ke Walidata. Walidata bersama Walidata Pendukung (unit di dalam OPD yang ditunjuk membantu Walidata) memeriksa dan menyesuaikannya dengan format resmi, lalu ditetapkan melalui Keputusan Kepala Daerah sebelum diteruskan ke Forum SDI tingkat pusat.";

export function getDeskItem(id: string): DeskItem | undefined {
  return DESK_ITEMS.find((item) => item.id === id);
}

export function evaluateDeskTriage(
  itemId: string,
  choiceBelongsInDaftarData: boolean
): TriageEvaluation {
  const item = getDeskItem(itemId);
  if (!item) {
    return {
      itemId,
      isCorrect: false,
      feedbackLabel: "Berkas tidak ditemukan.",
      explanation: "",
    };
  }
  const isCorrect = item.belongsInDaftarData === choiceBelongsInDaftarData;
  if (isCorrect) {
    return {
      itemId,
      isCorrect: true,
      feedbackLabel: `Tepat. ${item.verdictLabel}.`,
      explanation: item.explanation,
    };
  }
  return {
    itemId,
    isCorrect: false,
    feedbackLabel: choiceBelongsInDaftarData
      ? "Belum tepat. Berkas ini bukan data rutin unit untuk Daftar Data."
      : "Belum tepat. Data rutin unit ini justru perlu masuk Daftar Data.",
    explanation: item.explanation,
  };
}

export function allDeskItemsTriaged(triagedIds: readonly string[]): boolean {
  const unique = new Set(triagedIds);
  return DESK_ITEMS.every((item) => unique.has(item.id));
}

export function checkCriteriaAnswer(optionId: string): boolean {
  return CRITERIA_OPTIONS.some((opt) => opt.id === optionId && opt.isCorrect);
}

export function evaluateCriteriaAttempt(
  optionId: string,
  attemptCount: number
): AttemptEvaluation {
  const option = CRITERIA_OPTIONS.find((opt) => opt.id === optionId);
  if (option?.isCorrect) {
    return {
      kind: "right",
      label: "Tepat. Data ini sesuai tugas dan fungsi Dinas Kesehatan.",
      showWhy: true,
      whyText: CRITERIA_WHY_TEXT,
    };
  }
  return {
    kind: "wrong",
    label: option?.wrongFeedback ?? "Belum tepat. Coba periksa kembali tugas dan fungsi Dinkes.",
    showWhy: attemptCount >= 2,
    whyText: CRITERIA_WHY_TEXT,
  };
}

export function checkHandoverAnswer(optionId: string): boolean {
  return HANDOVER_OPTIONS.some((opt) => opt.id === optionId && opt.isCorrect);
}

export function evaluateHandoverAttempt(
  optionId: string,
  attemptCount: number
): AttemptEvaluation {
  const option = HANDOVER_OPTIONS.find((opt) => opt.id === optionId);
  if (option?.isCorrect) {
    return {
      kind: "right",
      label: "Tepat. Walidata menjadi penerima pertama Daftar Data.",
      showWhy: true,
      whyText: HANDOVER_WHY_TEXT,
    };
  }
  return {
    kind: "wrong",
    label: option?.wrongFeedback ?? "Belum tepat. Coba ingat alur pemeriksaan di pemerintah daerah.",
    showWhy: attemptCount >= 2,
    whyText: HANDOVER_WHY_TEXT,
  };
}

export function isValidDatakuName(name: string): boolean {
  const normalized = name.trim().replace(/\s+/g, " ");
  if (normalized.length < MIN_DATAKU_NAME_LENGTH) return false;
  if (hasRepeatingCharsOnly(normalized)) return false;
  if (REJECTED_NAME_PHRASES.has(normalized.toLowerCase())) return false;
  return true;
}

/** A fresh Dataku. It replaces everything the learner filled in before (see hasDatakuWork). */
export function buildDatakuSelection(sector: DatakuSector): DatakuState {
  return {
    ...DATAKU_SEEDS[sector],
    schedule: "",
    daftarDataFilled: false,
    standarData: EMPTY_STANDAR_DATA,
    metadataVariabel: EMPTY_METADATA_VARIABEL,
    qualityCheck: EMPTY_QUALITY_CHECK,
    packageSubmitted: false,
  };
}

/** True when choosing another dataset would erase something the learner wrote. */
export function hasDatakuWork(dataku: DatakuState): boolean {
  const written = [...Object.values(dataku.standarData), ...Object.values(dataku.metadataVariabel)];
  return (
    dataku.daftarDataFilled ||
    dataku.name.trim() !== DATAKU_SEEDS[dataku.sector].name ||
    written.some((value) => value.trim().length > 0) ||
    Object.values(dataku.qualityCheck).some(Boolean) ||
    dataku.packageSubmitted
  );
}

export function buildDatakuRenamed(
  current: DatakuState,
  name: string
): DatakuState {
  return {
    ...current,
    name,
  };
}

export function truncateTabLabel(name: string, maxChars = 26): string {
  const cleaned = name.trim();
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, Math.max(0, maxChars - 3)).trimEnd()}...`;
}
