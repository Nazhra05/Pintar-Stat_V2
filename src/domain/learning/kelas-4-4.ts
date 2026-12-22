/**
 * Domain data and pure evaluation logic for Langkah 4.4:
 * "Isi satu baris Daftar Data" (official concept: "Format Daftar Data").
 * Grounded in Modul 01 Satu Data Indonesia, Bab 4.1 & Bab 5.1.1.
 */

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
}

export interface DaftarDataCheckResult {
  readonly isCorrect: boolean;
  readonly feedbackLabel: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export const KELAS_4_4_TOTAL_STEPS = 4;

export const SCHEDULE_CHIPS = [
  "Bulanan",
  "Triwulanan",
  "Semesteran",
  "Tahunan",
] as const;

export type ScheduleChip = (typeof SCHEDULE_CHIPS)[number];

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
    label: "Jadwal rilis dan pemutakhiran",
    shortLabel: "Jadwal",
    whyTitle: "Waktu pengumpulan terukur",
    whyText:
      "Jadwal rilis dan pemutakhiran memberi tahu Walidata kapan data harus dikumpulkan, diperiksa, dan diperbarui pada tahun berikutnya.",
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
  nama: "Data Sekolah",
  produsen: "Disdik",
  jadwal: "",
  prompt: "Masalah nyata apa yang langsung dihadapi Walidata dari baris ini?",
  whyText:
    "Tanpa jadwal rilis dan pemutakhiran, Walidata tidak punya acuan waktu kapan data harus dikumpulkan, diperiksa, dan diperbarui di Portal SDI.",
};

export const MISSING_ATTRIBUTE_OPTIONS: readonly DaftarDataOption[] = [
  {
    id: "missing-schedule-cycle",
    label: "Walidata tidak tahu kapan data harus dikumpulkan, diperiksa, atau diperbarui di Portal SDI.",
    isCorrect: true,
  },
  {
    id: "missing-authority",
    label: "Produsen data otomatis dianggap tidak memiliki kewenangan atas data tersebut.",
    isCorrect: false,
  },
  {
    id: "missing-ban-year",
    label: "Data tidak boleh dikumpulkan selama satu tahun penuh oleh instansi mana pun.",
    isCorrect: false,
  },
  {
    id: "missing-rename-table",
    label: "Pembina data harus mengganti seluruh nama tabel agar tidak memakai kata sekolah.",
    isCorrect: false,
  },
];

export const SCHEDULE_FIT_SCENARIO = {
  agency: "Dinas Sosial Kabupaten Solok Selatan",
  dataset: "Jumlah Keluarga Penerima Bantuan Pangan per Kecamatan",
  context:
    "Dinas Sosial menyalurkan bantuan pangan setiap tiga bulan sekali dan memerlukan laporan mutakhir pada setiap periode penyaluran.",
  prompt: "Jadwal rilis dan pemutakhiran mana yang paling sesuai ditulis pada Daftar Data?",
  whyText:
    "Penyaluran berlangsung setiap tiga bulan sekali, artinya empat kali dalam setahun. Jadwal Triwulanan membuat rilis data selaras dengan setiap periode penyaluran.",
};

export const SCHEDULE_FIT_OPTIONS: readonly DaftarDataOption[] = [
  {
    id: "sched-tahunan",
    label: "Tahunan",
    isCorrect: false,
  },
  {
    id: "sched-triwulanan",
    label: "Triwulanan",
    isCorrect: true,
  },
  {
    id: "sched-tidak-menentu",
    label: "Tidak menentu",
    isCorrect: false,
  },
  {
    id: "sched-sekali",
    label: "Sekali seumur hidup",
    isCorrect: false,
  },
];

const MIN_FIELD_LENGTH = 3;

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
  if (row.name.trim().length < MIN_FIELD_LENGTH) {
    missing.push("nama");
  }
  if (row.producer.trim().length < MIN_FIELD_LENGTH) {
    missing.push("produsen");
  }
  if (row.schedule.trim().length < MIN_FIELD_LENGTH) {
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
    feedbackLabel: wrongLabel,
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
