import type { DatakuState } from "./dataku-store";

export const KELAS_7_3_TOTAL_STEPS = 4;
export const KELAS_7_3_SAFE_THRESHOLD = 10;

export type S1ColumnId = "kecamatan" | "nama" | "nik" | "usia" | "bantuan";

export interface S1ColumnDef {
  readonly id: S1ColumnId;
  readonly label: string;
  readonly isDirectIdentifier: boolean;
  readonly safeReason: string;
  readonly redactReason: string;
}

export interface S1Row {
  readonly id: string;
  readonly kecamatan: string;
  readonly nama: string;
  readonly nik: string;
  readonly usia: string;
  readonly bantuan: string;
}

export const S1_COLUMNS: readonly S1ColumnDef[] = [
  {
    id: "kecamatan",
    label: "Kecamatan",
    isDirectIdentifier: false,
    safeReason:
      "Kolom Kecamatan menunjukkan wilayah gabungan, bukan satu orang tertentu, sehingga aman untuk tabel statistik agregat.",
    redactReason: "",
  },
  {
    id: "nama",
    label: "Nama Penerima",
    isDirectIdentifier: true,
    safeReason: "",
    redactReason:
      "Nama Penerima langsung menunjuk individu tertentu sehingga wajib dihapus sebelum tabel diterbitkan.",
  },
  {
    id: "nik",
    label: "NIK",
    isDirectIdentifier: true,
    safeReason: "",
    redactReason:
      "NIK adalah nomor identitas unik tiap warga yang langsung menyingkap identitas pribadi bila ikut dipublikasikan.",
  },
  {
    id: "usia",
    label: "Kelompok Usia",
    isDirectIdentifier: false,
    safeReason:
      "Kelompok Usia mengelompokkan banyak warga dalam rentang umur, sehingga aman dipakai sebagai variabel agregat selama selnya cukup besar.",
    redactReason: "",
  },
  {
    id: "bantuan",
    label: "Jenis Bantuan",
    isDirectIdentifier: false,
    safeReason:
      "Jenis Bantuan adalah kategori program publik, bukan identitas pribadi, sehingga tetap dibutuhkan pembaca statistik.",
    redactReason: "",
  },
];

export const S1_ROWS: readonly S1Row[] = [
  {
    id: "r1",
    kecamatan: "Sangir",
    nama: "Siti R. (contoh)",
    nik: "1311************",
    usia: "40-49 tahun",
    bantuan: "Beras",
  },
  {
    id: "r2",
    kecamatan: "Koto Parik",
    nama: "Budi S. (contoh)",
    nik: "1311************",
    usia: "50-59 tahun",
    bantuan: "Paket Pangan",
  },
  {
    id: "r3",
    kecamatan: "Pauh Duo",
    nama: "Rini A. (contoh)",
    nik: "1311************",
    usia: "60+ tahun",
    bantuan: "Beras",
  },
  {
    id: "r4",
    kecamatan: "Sungai Pagu",
    nama: "Dedi M. (contoh)",
    nik: "1311************",
    usia: "30-39 tahun",
    bantuan: "Paket Pangan",
  },
];

export interface S1TapResult {
  readonly isDirectIdentifier: boolean;
  readonly nextRedacted: readonly S1ColumnId[];
  readonly isComplete: boolean;
  readonly progressText: string;
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: string;
  readonly feedbackWhy: string;
}

const S1_REQUIRED_REDACTIONS: readonly S1ColumnId[] = S1_COLUMNS.filter(
  (col) => col.isDirectIdentifier
).map((col) => col.id);

export function evaluateS1ColumnTap(
  columnId: S1ColumnId,
  currentRedacted: readonly S1ColumnId[]
): S1TapResult {
  const column = S1_COLUMNS.find((col) => col.id === columnId);
  if (!column) {
    return {
      isDirectIdentifier: false,
      nextRedacted: currentRedacted,
      isComplete: false,
      progressText: `${currentRedacted.length}/${S1_REQUIRED_REDACTIONS.length} identitas langsung dihapus`,
      feedbackKind: "wrong",
      feedbackLabel: "Belum tepat.",
      feedbackWhy: "Kolom ini aman dipertahankan untuk statistik agregat.",
    };
  }

  if (!column.isDirectIdentifier) {
    return {
      isDirectIdentifier: false,
      nextRedacted: currentRedacted,
      isComplete: currentRedacted.length >= S1_REQUIRED_REDACTIONS.length,
      progressText: `${currentRedacted.length}/${S1_REQUIRED_REDACTIONS.length} identitas langsung dihapus`,
      feedbackKind: "wrong",
      feedbackLabel: "Belum tepat.",
      feedbackWhy: column.safeReason,
    };
  }

  const nextRedacted = currentRedacted.includes(columnId)
    ? currentRedacted
    : [...currentRedacted, columnId];
  const isComplete = S1_REQUIRED_REDACTIONS.every((id) => nextRedacted.includes(id));

  return {
    isDirectIdentifier: true,
    nextRedacted,
    isComplete,
    progressText: `${nextRedacted.length}/${S1_REQUIRED_REDACTIONS.length} identitas langsung dihapus`,
    feedbackKind: "right",
    feedbackLabel: isComplete
      ? "Tepat! Semua identitas langsung dihapus."
      : "Tepat! Satu identitas langsung dihapus.",
    feedbackWhy: isComplete
      ? "Nama dan NIK dapat menunjuk satu orang secara langsung, sehingga keduanya tidak boleh ikut dalam tabel publik."
      : column.redactReason,
  };
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
}

export interface ExplicitChoiceEvaluation {
  readonly isCorrect: boolean;
  readonly shouldLock: boolean;
  readonly showWhy: boolean;
  readonly primaryActionLabel: "Coba lagi" | "Lanjut";
  readonly feedbackKind: "right" | "wrong";
  readonly feedbackLabel: "Tepat!" | "Belum tepat.";
  readonly whyText: string;
}

export function evaluateExplicitChoice(
  options: readonly ChoiceOption[],
  selectedId: string,
  wrongAttemptCount: number,
  wrongHint: string,
  rightWhy: string
): ExplicitChoiceEvaluation {
  const chosen = options.find((opt) => opt.id === selectedId);
  if (chosen?.isCorrect) {
    return {
      isCorrect: true,
      shouldLock: true,
      showWhy: true,
      primaryActionLabel: "Lanjut",
      feedbackKind: "right",
      feedbackLabel: "Tepat!",
      whyText: rightWhy,
    };
  }

  return {
    isCorrect: false,
    shouldLock: true,
    showWhy: wrongAttemptCount >= 2,
    primaryActionLabel: "Coba lagi",
    feedbackKind: "wrong",
    feedbackLabel: "Belum tepat.",
    whyText: wrongHint,
  };
}

export interface S2Row {
  readonly id: string;
  readonly wilayah: string;
  readonly usia: string;
  readonly kondisi: string;
  readonly count: number;
}

export const S2_ROWS: readonly S2Row[] = [
  {
    id: "s2-r1",
    wilayah: "Nagari Lubuk Gadang",
    usia: "Lebih dari 80 tahun",
    kondisi: "Kondisi Langka",
    count: 1,
  },
  {
    id: "s2-r2",
    wilayah: "Nagari Lubuk Gadang",
    usia: "60-69 tahun",
    kondisi: "Kondisi Umum",
    count: 24,
  },
  {
    id: "s2-r3",
    wilayah: "Nagari Koto Baru",
    usia: "70-79 tahun",
    kondisi: "Kondisi Umum",
    count: 18,
  },
];

export const S2_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "format",
    label: "Format angka pada kolom jumlah belum seragam karena belum memakai koma desimal.",
    isCorrect: false,
  },
  {
    id: "salah_ketik",
    label: "Baris yang berjumlah satu orang selalu menandakan salah ketik saat pendataan lapangan.",
    isCorrect: false,
  },
  {
    id: "tidak_langsung",
    label:
      "Pembaca tetap bisa mengenali satu warga secara tidak langsung dari gabungan wilayah, usia, dan kondisi langka.",
    isCorrect: true,
  },
  {
    id: "nama_nagari",
    label: "Nama nagari tidak boleh pernah dicantumkan dalam tabel statistik publik apa pun.",
    isCorrect: false,
  },
];

export const S2_WHY_WRONG_HINT =
  "Perhatikan baris dengan jumlah sangat kecil. Saat wilayah sempit, usia, dan kondisi langka digabung, warga setempat tetap bisa menebak siapa orangnya meski tanpa nama.";

export const S2_WHY_RIGHT =
  "Dalam kerahasiaan statistik, data tetap dianggap rahasia jika satu unit statistik masih dapat dikenali secara tidak langsung.";

export type S3AgeGroup = "80+" | "60+";
export type S3AreaLevel = "nagari" | "kecamatan";

export interface S3Selection {
  readonly ageGroup: S3AgeGroup;
  readonly areaLevel: S3AreaLevel;
}

export const S3_INITIAL_SELECTION: S3Selection = {
  ageGroup: "80+",
  areaLevel: "nagari",
};

export const S3_AGE_OPTIONS: readonly { readonly id: S3AgeGroup; readonly label: string }[] = [
  { id: "80+", label: "80+ tahun" },
  { id: "60+", label: "60+ tahun" },
];

export const S3_AREA_OPTIONS: readonly { readonly id: S3AreaLevel; readonly label: string }[] = [
  { id: "nagari", label: "Nagari" },
  { id: "kecamatan", label: "Kecamatan" },
];

const S3_CELL_COUNTS: Record<S3AreaLevel, Record<S3AgeGroup, number>> = {
  nagari: {
    "80+": 1,
    "60+": 5,
  },
  kecamatan: {
    "80+": 11,
    "60+": 19,
  },
};

export function isS3SafeToPublish(count: number): boolean {
  return count >= KELAS_7_3_SAFE_THRESHOLD;
}

export interface S3AggregationResult {
  readonly ageGroup: S3AgeGroup;
  readonly areaLevel: S3AreaLevel;
  readonly areaLabel: string;
  readonly ageLabel: string;
  readonly count: number;
  readonly isSafe: boolean;
  readonly statusLabel: "Aman untuk terbit" | "Belum aman untuk terbit";
  readonly progressHint: string;
}

export function getS3AggregationResult(
  ageGroup: S3AgeGroup,
  areaLevel: S3AreaLevel
): S3AggregationResult {
  const count = S3_CELL_COUNTS[areaLevel][ageGroup];
  const isSafe = isS3SafeToPublish(count);

  return {
    ageGroup,
    areaLevel,
    areaLabel: areaLevel === "nagari" ? "Nagari Lubuk Gadang" : "Kecamatan Sangir",
    ageLabel: ageGroup === "80+" ? "Usia lebih dari 80 tahun" : "Usia 60 tahun ke atas",
    count,
    isSafe,
    statusLabel: isSafe ? "Aman untuk terbit" : "Belum aman untuk terbit",
    progressHint: isSafe
      ? "Sel sudah cukup besar sehingga tidak menyingkap satu warga tertentu."
      : `Jumlah ${count} orang masih terlalu kecil. Coba perluas kelompok usia atau wilayah.`,
  };
}

export interface S4PreviewRow {
  readonly id: string;
  readonly kecamatan: string;
  readonly jenjang: string;
  readonly namaSiswa: string;
  readonly nisn: string;
  readonly penghasilanOrtu: string;
}

export const S4_PREVIEW_ROWS: readonly S4PreviewRow[] = [
  {
    id: "p1",
    kecamatan: "Sangir",
    jenjang: "SMP",
    namaSiswa: "Alya N. (contoh)",
    nisn: "0098******",
    penghasilanOrtu: "Rp1.500.000",
  },
  {
    id: "p2",
    kecamatan: "Pauh Duo",
    jenjang: "SD",
    namaSiswa: "Rafi K. (contoh)",
    nisn: "0104******",
    penghasilanOrtu: "Rp1.200.000",
  },
];

export const S4_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "hapus_nama_saja",
    label:
      "Hapus kolom Nama Siswa saja, lalu tetap terbitkan NISN dan penghasilan orang tua per baris agar tabel rinci.",
    isCorrect: false,
  },
  {
    id: "agregat_aman",
    label:
      "Terbitkan jumlah penerima beasiswa per kecamatan dan jenjang tanpa nama, NISN, maupun penghasilan per individu, lalu gabungkan sel kecil.",
    isCorrect: true,
  },
  {
    id: "inisial_kelas",
    label:
      "Ganti nama siswa menjadi inisial, lalu tetap tampilkan daftar penghasilan orang tua per kelas di tiap nagari.",
    isCorrect: false,
  },
  {
    id: "catatan_akademik",
    label:
      "Terbitkan seluruh baris mentah dengan catatan bahwa data hanya boleh dipakai untuk keperluan akademik.",
    isCorrect: false,
  },
];

export const S4_WHY_WRONG_HINT =
  "Periksa apakah masih ada nomor unik siswa atau rincian per baris yang bisa dipakai pembaca untuk mencocokkan kembali siapa siswanya.";

export const S4_WHY_RIGHT =
  "Paket agregat per kecamatan dan jenjang menghapus identitas langsung seperti nama dan NISN sekaligus mencegah penyingkapan individu dari rincian keluarga.";

export function markKerahasiaanChecked(dataku: DatakuState): DatakuState {
  return {
    ...dataku,
    qualityCheck: {
      ...dataku.qualityCheck,
      kerahasiaanChecked: true,
    },
  };
}

export const SUMMARY_CONCEPT_TITLE = "Kerahasiaan Data Statistik";
export const SUMMARY_RULE_TEXT =
  "Hapus identitas langsung seperti nama atau NIK dan kelompokkan sel kecil yang masih bisa menyingkap individu sebelum data dipublikasikan.";
export const SUMMARY_CONCEPT_NOTE =
  "Tadi kamu menghapus kolom identitas langsung, menggabungkan sel kecil menjadi kelompok yang aman, dan memilih paket publikasi agregat bebas data pribadi.";
