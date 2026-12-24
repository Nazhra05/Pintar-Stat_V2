/**
 * Domain data and pure evaluation logic for Langkah 4.4:
 * "Isi satu baris Daftar Data" (official concept: "Format Daftar Data").
 * Grounded in Modul 01 Satu Data Indonesia, Bab 4.1 & Bab 5.1.5.
 */

import { isValidDatakuName } from "./kelas-4-3";

export type DaftarDataColumnKey = "nama" | "produsen" | "jadwal";

export interface DaftarDataColumnSpec {
  readonly key: DaftarDataColumnKey;
  readonly label: string;
  readonly shortLabel: string;
  readonly whyTitle: string;
  readonly whyText: string;
  readonly issueNote: string;
}

export interface DaftarDataSampleRow {
  readonly id: string;
  readonly nama: string;
  readonly produsen: string;
  readonly jadwal: string;
  readonly incomplete: boolean;
}

export interface DaftarDataRowInput {
  readonly name: string;
  readonly producer: string;
  readonly schedule: string;
}

export interface DaftarDataOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongFeedback?: string;
}

export interface DaftarDataCheckResult {
  readonly isCorrect: boolean;
  readonly feedbackLabel: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export const KELAS_4_4_TOTAL_STEPS = 4;

/** Real update frequencies, most frequent first. The last one has no period. */
export const SCHEDULE_CHIPS = [
  "Harian",
  "Mingguan",
  "Bulanan",
  "Triwulanan",
  "Semesteran",
  "Tahunan",
  "Sesuai permintaan",
] as const;

export type ScheduleChip = (typeof SCHEDULE_CHIPS)[number];

/** How the figures of a dataset come into being, said as work and not as a frequency. */
export const DATA_SOURCE_OPTIONS: readonly { readonly schedule: ScheduleChip; readonly label: string }[] = [
  { schedule: "Tahunan", label: "Dikumpulkan sekali di akhir tahun" },
  { schedule: "Bulanan", label: "Direkap dari laporan yang masuk tiap akhir bulan" },
  { schedule: "Sesuai permintaan", label: "Baru dihitung kalau ada yang meminta" },
  { schedule: "Semesteran", label: "Didata dua kali setahun" },
  { schedule: "Harian", label: "Dicatat dan dijumlahkan tiap hari kerja" },
  { schedule: "Triwulanan", label: "Dihitung setelah kegiatan yang berjalan tiap tiga bulan" },
  { schedule: "Mingguan", label: "Direkap tiap akhir pekan kerja" },
];

/** What goes wrong when the chosen schedule does not follow how the figures are made, or null when it fits. */
export function describeScheduleMismatch(madeEvery: ScheduleChip | null, schedule: string): string | null {
  const chosen = SCHEDULE_CHIPS.find((chip) => chip === schedule);
  if (!madeEvery || !chosen || chosen === madeEvery) return null;
  if (madeEvery === "Sesuai permintaan") {
    return "Angka ini baru ada saat diminta. Pada jadwal tetap, kamu akan sering tidak punya angka baru untuk dikirim.";
  }
  if (chosen === "Sesuai permintaan") {
    return "Angka barumu datang secara rutin. Dengan jadwal ini, angkanya baru diperbarui kalau ada yang meminta.";
  }
  return SCHEDULE_CHIPS.indexOf(chosen) < SCHEDULE_CHIPS.indexOf(madeEvery)
    ? "Jadwal ini lebih sering daripada angka barunya ada. Sebagian pembaruan hanya akan berisi angka lama."
    : "Jadwal ini lebih jarang daripada angka barunya ada. Angka yang sudah jadi akan tertahan lama.";
}

export const DAFTAR_DATA_COLUMNS: readonly DaftarDataColumnSpec[] = [
  {
    key: "nama",
    label: "Nama data",
    shortLabel: "Nama",
    whyTitle: "Mencegah data ganda",
    whyText:
      "Nama yang jelas membantu Walidata memeriksa apakah data serupa sudah tersedia di Portal SDI sehingga OPD tidak mengumpulkan data yang sama dua kali.",
    issueNote: "Baris ketiga hanya menulis \"Data Laporan\", terlalu kabur untuk dicari dan dibedakan.",
  },
  {
    key: "produsen",
    label: "Produsen Data",
    shortLabel: "Produsen",
    whyTitle: "Kepemilikan data jelas",
    whyText:
      "Produsen Data menandai OPD yang bertanggung jawab mengumpulkan dan memverifikasi data sesuai tugas dan fungsinya.",
    issueNote: "Kolom Produsen Data pada baris ketiga kosong sehingga penanggung jawabnya tidak diketahui.",
  },
  {
    key: "jadwal",
    label: "Jadwal pemutakhiran",
    shortLabel: "Jadwal",
    whyTitle: "Frekuensi pembaruan vs waktu rilis",
    whyText:
      "Pada format resmi Daftar Data, Jadwal Pemutakhiran mencatat frekuensi pembaruan (Bulanan, Triwulanan, Semesteran, Tahunan), sedangkan Jadwal Rilis mencatat waktu penerbitan resmi (misalnya bulan Desember).",
    issueNote: "Jadwal pada baris ketiga kosong sehingga siklus pembaruan data tidak bisa dijadwalkan.",
  },
];

export const DAFTAR_DATA_SAMPLE_ROWS: readonly DaftarDataSampleRow[] = [
  {
    id: "row-kesehatan",
    nama: "Jumlah Balita dengan Berat Badan Kurang per Kecamatan",
    produsen: "Dinas Kesehatan",
    jadwal: "Bulanan",
    incomplete: false,
  },
  {
    id: "row-pendidikan",
    nama: "Jumlah Siswa SD per Kecamatan",
    produsen: "Dinas Pendidikan",
    jadwal: "Semesteran",
    incomplete: false,
  },
  {
    id: "row-incomplete",
    nama: "Data Laporan",
    produsen: "",
    jadwal: "",
    incomplete: true,
  },
];

export const MISSING_ATTRIBUTE_SCENARIO = {
  nama: "Jumlah Ruang Kelas SD per Kecamatan",
  produsen: "Dinas Pendidikan Kabupaten Solok Selatan",
  jadwal: "",
  prompt: "Masalah nyata apa yang langsung dihadapi Walidata dari baris ini?",
  whyText:
    "Tanpa jadwal pemutakhiran dan rilis, Walidata tidak punya acuan waktu kapan data harus dikumpulkan, diperiksa, dan diperbarui di Portal SDI.",
};

export const MISSING_ATTRIBUTE_OPTIONS: readonly DaftarDataOption[] = [
  {
    id: "missing-schedule-cycle",
    label: "Walidata tidak punya acuan kapan data ini harus ditagih.",
    isCorrect: true,
  },
  {
    id: "missing-authority",
    label: "Produsen data otomatis kehilangan kewenangan atas kegiatan pengumpulan datanya.",
    isCorrect: false,
    wrongFeedback: "Kewenangan Produsen Data diatur peraturan, tidak gugur otomatis karena sel jadwal kosong.",
  },
  {
    id: "missing-guess-schedule",
    label: "Walidata cukup memakai jadwal yang sama dengan data siswa Dinas Pendidikan.",
    isCorrect: false,
    wrongFeedback: "Data ruang kelas dan data siswa dibuat pada waktu yang berbeda. Jadwal pinjaman bisa membuat angkanya ditagih sebelum ada.",
  },
  {
    id: "missing-fill-later",
    label: "Jadwal cukup ditambahkan belakangan setelah data selesai diunggah ke Portal SDI.",
    isCorrect: false,
    wrongFeedback: "Daftar Data disusun saat perencanaan untuk memandu pengumpulan dan pemeriksaan sebelum rilis.",
  },
];

export const SCHEDULE_FIT_SCENARIO = {
  agency: "Dinas Sosial Kabupaten Solok Selatan",
  dataset: "Jumlah Penyaluran Bantuan Paket Sembako Daerah per Kecamatan",
  context:
    "Dinas Sosial menyalurkan paket sembako setiap tiga bulan sekali dan memerlukan pemutakhiran data pada setiap periode penyaluran.",
  prompt: "Jadwal pemutakhiran mana yang paling sesuai ditulis pada Daftar Data?",
  whyText:
    "Penyaluran berlangsung setiap tiga bulan sekali, artinya empat kali dalam setahun. Jadwal pemutakhiran Triwulanan membuat pembaruan data selaras dengan setiap periode penyaluran (sementara Jadwal Rilis mencatat bulan terbit resminya).",
};

export const SCHEDULE_FIT_OPTIONS: readonly DaftarDataOption[] = [
  {
    id: "sched-bulanan",
    label: "Bulanan",
    isCorrect: false,
    wrongFeedback: "Bulanan berarti setiap 1 bulan sekali (12 kali setahun), lebih rapat dari siklus 3 bulan.",
  },
  {
    id: "sched-triwulanan",
    label: "Triwulanan",
    isCorrect: true,
  },
  {
    id: "sched-semesteran",
    label: "Semesteran",
    isCorrect: false,
    wrongFeedback: "Semesteran berarti setiap 6 bulan sekali (2 kali setahun), terlalu jarang untuk siklus 3 bulan.",
  },
  {
    id: "sched-tahunan",
    label: "Tahunan",
    isCorrect: false,
    wrongFeedback: "Tahunan berarti hanya diperbarui setahun sekali, sehingga melewatkan 3 periode penyaluran lain.",
  },
];

const MIN_FIELD_LENGTH = 5;

const REJECTED_PRODUCER_TOKENS = new Set([
  "disdik",
  "dinkes",
  "dinsos",
  "dukcapil",
  "pupr",
  "opd",
  "dinas",
  "instansi",
  "kantor",
]);

function hasRepeatingCharsOnly(text: string): boolean {
  const letters = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (letters.length === 0) return true;
  return new Set(letters).size < 2;
}

function isSubstantiveProducer(value: string): boolean {
  const normalized = value.trim().replace(/\s+/g, " ");
  if (normalized.length < MIN_FIELD_LENGTH) return false;
  if (hasRepeatingCharsOnly(normalized)) return false;
  if (REJECTED_PRODUCER_TOKENS.has(normalized.toLowerCase())) return false;
  return true;
}

export function toggleInspectedColumn(
  inspected: readonly DaftarDataColumnKey[],
  key: DaftarDataColumnKey
): DaftarDataColumnKey[] {
  if (inspected.includes(key)) {
    return [...inspected];
  }
  return [...inspected, key];
}

export function isDiscoveryComplete(inspected: readonly DaftarDataColumnKey[]): boolean {
  return DAFTAR_DATA_COLUMNS.every((col) => inspected.includes(col.key));
}

export function getMissingDaftarDataFields(row: DaftarDataRowInput): DaftarDataColumnKey[] {
  const missing: DaftarDataColumnKey[] = [];
  if (!isValidDatakuName(row.name)) {
    missing.push("nama");
  }
  if (!isSubstantiveProducer(row.producer)) {
    missing.push("produsen");
  }
  if (!SCHEDULE_CHIPS.some((chip) => chip === row.schedule)) {
    missing.push("jadwal");
  }
  return missing;
}

export function isDaftarDataRowComplete(row: DaftarDataRowInput): boolean {
  return getMissingDaftarDataFields(row).length === 0;
}

function evaluateOption(
  options: readonly DaftarDataOption[],
  optionId: string,
  attemptCount: number,
  whyText: string,
  rightLabel: string,
  wrongLabel: string
): DaftarDataCheckResult {
  const picked = options.find((item) => item.id === optionId);
  const isCorrect = Boolean(picked?.isCorrect);

  if (isCorrect) {
    return {
      isCorrect: true,
      feedbackLabel: rightLabel,
      showWhy: true,
      whyText,
    };
  }

  return {
    isCorrect: false,
    feedbackLabel: picked?.wrongFeedback ?? wrongLabel,
    showWhy: attemptCount >= 2,
    whyText,
  };
}

export function evaluateMissingAttributeAnswer(
  optionId: string,
  attemptCount: number
): DaftarDataCheckResult {
  return evaluateOption(
    MISSING_ATTRIBUTE_OPTIONS,
    optionId,
    attemptCount,
    MISSING_ATTRIBUTE_SCENARIO.whyText,
    "Tepat. Jadwal menjadi pegangan waktu pemeriksaan Walidata.",
    "Belum tepat. Perhatikan dampak hilangnya kolom jadwal bagi alur kerja Walidata."
  );
}

export function evaluateScheduleFitAnswer(
  optionId: string,
  attemptCount: number
): DaftarDataCheckResult {
  return evaluateOption(
    SCHEDULE_FIT_OPTIONS,
    optionId,
    attemptCount,
    SCHEDULE_FIT_SCENARIO.whyText,
    "Tepat. Triwulanan mengikuti siklus penyaluran tiga bulan sekali.",
    "Belum tepat. Cocokkan frekuensi rilis dengan jarak waktu penyaluran bantuan."
  );
}

export function truncateBlueprintLabel(text: string, maxLength: number): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length === 0) {
    return "Belum diisi";
  }
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(1, maxLength - 3)).trimEnd()}...`;
}
