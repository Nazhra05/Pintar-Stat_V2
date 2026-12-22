import {
  DATAKU_SEEDS,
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
];

export const SECTOR_LABELS: Record<DatakuSector, string> = {
  kesehatan: "Kesehatan",
  pendidikan: "Pendidikan",
  sosial: "Sosial",
  kependudukan: "Kependudukan",
  pertanian: "Pertanian",
  pupr: "PUPR",
};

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
    detail: "Data layanan kesehatan rutin tahunan",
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
    id: "obrolan-lapangan",
    label: "Catatan obrolan singkat saat kunjungan lapangan",
    detail: "Pesan informal tanpa jadwal rilis tetap",
    isCorrect: false,
    wrongFeedback: "Catatan obrolan informal bukan data resmi yang direncanakan pengumpulannya.",
  },
];

const CRITERIA_WHY_TEXT =
  "Daftar Data memuat data yang akan dikumpulkan tahun depan beserta produsen dan jadwal rilisnya. Produsen Data memilih data sesuai tugas dan fungsinya sendiri, sehingga cakupan imunisasi dasar lengkap masuk ke Daftar Data Dinas Kesehatan.";

export const HANDOVER_OPTIONS: readonly QuizOption[] = [
  {
    id: "kepala-daerah",
    label: "Langsung ke Kepala Daerah untuk ditandatangani",
    detail: "Melewati tahap pemeriksaan format",
    isCorrect: false,
    wrongFeedback: "Penetapan Kepala Daerah dilakukan belakangan, setelah daftar diperiksa dan disesuaikan formatnya.",
  },
  {
    id: "opd-lain",
    label: "OPD lain sebagai pembanding sebelum disimpan sendiri",
    detail: "Pertukaran informal antar dinas",
    isCorrect: false,
    wrongFeedback: "Koordinasi dilakukan melalui Forum Satu Data dan diperiksa oleh Walidata, bukan disimpan sendiri.",
  },
  {
    id: "walidata",
    label: "Walidata, dibantu Walidata Pendukung, untuk diperiksa dan disesuaikan formatnya",
    detail: "Pemeriksaan sesuai format resmi Daftar Data",
    isCorrect: true,
    wrongFeedback: "",
  },
  {
    id: "portal-sdi",
    label: "Langsung diunggah sendiri ke Portal SDI tanpa pemeriksaan",
    detail: "Publikasi mandiri dari unit kerja",
    isCorrect: false,
    wrongFeedback: "Daftar Data harus diperiksa dulu dan ditetapkan resmi sebelum dikirim ke tingkat pusat.",
  },
];

const HANDOVER_WHY_TEXT =
  "Pada mekanisme pemerintah daerah, Produsen Data menyampaikan Daftar Data ke Walidata. Walidata bersama Walidata Pendukung memeriksa dan menyesuaikannya dengan format resmi, lalu ditetapkan melalui Keputusan Kepala Daerah sebelum diteruskan ke Forum SDI tingkat pusat.";

export function getDeskItem(id: string): DeskItem | undefined {
  return DESK_ITEMS.find((item) => item.id === id);
}

export function allDeskItemsInspected(openedIds: readonly string[]): boolean {
  const unique = new Set(openedIds);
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
  return name.trim().length >= MIN_DATAKU_NAME_LENGTH;
}

export function buildDatakuSelection(
  current: DatakuState,
  sector: DatakuSector
): DatakuState {
  const seed = DATAKU_SEEDS[sector];
  const sectorChanged = current.sector !== sector;
  return {
    sector: seed.sector,
    name: seed.name,
    producer: seed.producer,
    schedule: seed.schedule,
    sampleUnit: seed.sampleUnit,
    daftarDataFilled: false,
    standarData: sectorChanged ? EMPTY_STANDAR_DATA : current.standarData,
  };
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
