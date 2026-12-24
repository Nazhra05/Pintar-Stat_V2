import type { ChoiceQuestion, SelfCheck } from "./kelas-7-choice";

export const KELAS_7_2_TOTAL_STEPS = 5;
/** An example for this exercise only; the real limit is set by the OPD or the Pembina Data. */
export const KELAS_7_2_SAFE_THRESHOLD = 10;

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
      "Kolom Kecamatan memuat banyak orang sekaligus. Kalau dibuang, pembaca tidak tahu lagi wilayah mana yang dibantu.",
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
      "Kelompok Usia memuat banyak orang sekaligus. Kalau dibuang, pembaca tidak tahu umur siapa yang dibantu.",
    redactReason: "",
  },
  {
    id: "bantuan",
    label: "Jenis Bantuan",
    isDirectIdentifier: false,
    safeReason:
      "Jenis Bantuan adalah nama program, bukan nama orang. Kalau dibuang, tabelnya tidak lagi menjelaskan apa yang dibagikan.",
    redactReason: "",
  },
];

export const S1_ROWS: readonly S1Row[] = [
  {
    id: "r1",
    kecamatan: "Sangir",
    nama: "Siti R.",
    nik: "1311…",
    usia: "40-49 tahun",
    bantuan: "Beras",
  },
  {
    id: "r2",
    kecamatan: "Koto Parik",
    nama: "Budi S.",
    nik: "1311…",
    usia: "50-59 tahun",
    bantuan: "Paket Pangan",
  },
  {
    id: "r3",
    kecamatan: "Pauh Duo",
    nama: "Rini A.",
    nik: "1311…",
    usia: "60+ tahun",
    bantuan: "Beras",
  },
  {
    id: "r4",
    kecamatan: "Sungai Pagu",
    nama: "Dedi M.",
    nik: "1311…",
    usia: "30-39 tahun",
    bantuan: "Paket Pangan",
  },
];

export function evaluateS1ColumnTap(columnId: S1ColumnId, redacted: readonly S1ColumnId[]) {
  const column = S1_COLUMNS.find((col) => col.id === columnId)!;
  const required = S1_COLUMNS.filter((col) => col.isDirectIdentifier);

  if (!column.isDirectIdentifier) {
    return {
      isCorrect: false,
      redacted,
      label: "Belum tepat.",
      whyText: column.safeReason,
    };
  }

  const nextRedacted = redacted.includes(columnId) ? redacted : [...redacted, columnId];
  const isComplete = required.every((col) => nextRedacted.includes(col.id));
  return {
    isCorrect: true,
    redacted: nextRedacted,
    label: isComplete ? "Tepat!" : "Tepat! Masih ada kolom lain.",
    whyText: isComplete
      ? "Nama dan NIK menunjuk satu orang secara langsung, jadi keduanya tidak ikut terbit."
      : column.redactReason,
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
    usia: "80 tahun ke atas",
    kondisi: "Langka",
    count: 1,
  },
  {
    id: "s2-r2",
    wilayah: "Nagari Lubuk Gadang",
    usia: "60-69 tahun",
    kondisi: "Umum",
    count: 24,
  },
  {
    id: "s2-r3",
    wilayah: "Nagari Koto Baru",
    usia: "70-79 tahun",
    kondisi: "Umum",
    count: 18,
  },
];

export const S2_QUESTION: ChoiceQuestion = {
  id: "s2-indirect",
  prompt: "Nama dan NIK sudah dibuang. Mengapa tabel ini masih belum boleh terbit?",
  subprompt: "Bayangkan tetangga di nagari itu yang membacanya.",
  options: [
    {
      id: "typo",
      label: "Baris berisi satu orang pasti salah ketik waktu pendataan.",
      whyWrong:
        "Satu orang bisa saja angka yang benar. Yang perlu dipikirkan adalah siapa yang bisa ditebak pembaca.",
    },
    {
      id: "nagari",
      label: "Nama nagari tidak boleh muncul di tabel statistik mana pun.",
      whyWrong: "Baris berisi 24 orang di nagari yang sama tidak menunjuk siapa pun.",
    },
    {
      id: "coverage",
      label: "Tabelnya belum memuat semua nagari sehingga angkanya menyesatkan pembaca.",
      whyWrong: "Kalaupun semua nagari dimuat, baris berisi satu orang itu tetap ada.",
    },
    {
      id: "guessable",
      label: "Warga sekitar bisa menebak orangnya dari nagari, usia, dan kondisinya.",
    },
  ],
  correctId: "guessable",
  rightWhy: "Data tetap rahasia kalau satu orang masih bisa dikenali, walau tidak secara langsung.",
};

export type S3AgeGrouping = "rinci" | "gabung";
export type S3AreaLevel = "nagari" | "kecamatan";

export interface S3Selection {
  readonly ageGrouping: S3AgeGrouping;
  readonly areaLevel: S3AreaLevel;
}

export const S3_INITIAL_SELECTION: S3Selection = { ageGrouping: "rinci", areaLevel: "nagari" };

export const S3_AGE_OPTIONS: readonly { readonly id: S3AgeGrouping; readonly label: string }[] = [
  { id: "rinci", label: "Per 10 tahun" },
  { id: "gabung", label: "60 tahun ke atas" },
];

export const S3_AREA_OPTIONS: readonly { readonly id: S3AreaLevel; readonly label: string }[] = [
  { id: "nagari", label: "Nagari" },
  { id: "kecamatan", label: "Kecamatan" },
];

export const S3_AREA_NAMES: Record<S3AreaLevel, string> = {
  nagari: "Nagari Lubuk Gadang",
  kecamatan: "Kecamatan Sangir",
};

export interface S3Row {
  readonly usia: string;
  readonly umum: number;
  readonly langka: number;
}

const S3_TABLES: Record<S3AreaLevel, Record<S3AgeGrouping, readonly S3Row[]>> = {
  nagari: {
    rinci: [
      { usia: "60-69 tahun", umum: 24, langka: 5 },
      { usia: "70-79 tahun", umum: 13, langka: 3 },
      { usia: "80 tahun ke atas", umum: 7, langka: 1 },
    ],
    gabung: [{ usia: "60 tahun ke atas", umum: 44, langka: 9 }],
  },
  kecamatan: {
    rinci: [
      { usia: "60-69 tahun", umum: 96, langka: 21 },
      { usia: "70-79 tahun", umum: 58, langka: 12 },
      { usia: "80 tahun ke atas", umum: 27, langka: 4 },
    ],
    gabung: [{ usia: "60 tahun ke atas", umum: 181, langka: 37 }],
  },
};

export function isS3SafeToPublish(count: number): boolean {
  return count >= KELAS_7_2_SAFE_THRESHOLD;
}

/** The table of the chosen grouping; it is safe only when every cell is. */
export function getS3Table({ ageGrouping, areaLevel }: S3Selection) {
  const rows = S3_TABLES[areaLevel][ageGrouping];
  const smallCells = rows
    .flatMap((row) => [row.umum, row.langka])
    .filter((count) => !isS3SafeToPublish(count)).length;
  return { rows, smallCells, isSafe: smallCells === 0 };
}

export const S3_SAFE_WHY =
  "Setiap sel kini berisi 10 orang atau lebih, jadi tidak ada warga yang mudah ditunjuk. Periksa semua sel, bukan hanya satu.";

export const S4_QUESTION: ChoiceQuestion = {
  id: "s4-package",
  prompt: "Dinas Pendidikan akan menerbitkan data penerima beasiswa. Paket mana yang boleh terbit?",
  subprompt: "Tabel aslinya memuat nama, NISN, penghasilan orang tua, jenjang, dan kecamatan.",
  options: [
    { id: "aggregate", label: "Jumlah penerima per kecamatan dan jenjang, sel kecil digabung." },
    {
      id: "keep-nisn",
      label: "Daftar per siswa tanpa nama, tetapi NISN dan penghasilan orang tua tetap ada.",
      whyWrong: "NISN milik satu siswa saja, jadi barisnya bisa dicocokkan kembali dengan orangnya.",
    },
    {
      id: "initials",
      label: "Daftar per siswa dengan nama diganti inisial, dikelompokkan per sekolah.",
      whyWrong: "Inisial ditambah nama sekolah masih cukup untuk menebak siswanya.",
    },
    {
      id: "note",
      label: "Seluruh baris asli dengan catatan bahwa datanya hanya untuk penelitian.",
      whyWrong: "Catatan tidak menyembunyikan apa pun. Siapa pun yang membuka berkas melihat siswanya.",
    },
  ],
  correctId: "aggregate",
  rightWhy:
    "Jumlah per kelompok tidak memuat identitas siswa, dan sel kecil yang digabung tidak lagi menunjuk satu keluarga.",
};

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
    namaSiswa: "Alya N.",
    nisn: "0098…",
    penghasilanOrtu: "Rp1.500.000",
  },
  {
    id: "p2",
    kecamatan: "Pauh Duo",
    jenjang: "SD",
    namaSiswa: "Rafi K.",
    nisn: "0104…",
    penghasilanOrtu: "Rp1.200.000",
  },
];

export const SELF_CHECK: SelfCheck = {
  flag: "kerahasiaanChecked",
  prompt: "Adakah kolom nama atau NIK di Dataku?",
  options: [
    { id: "present", label: "Masih ada, harus kubuang dulu sebelum terbit.", passes: false },
    { id: "not-yet", label: "Belum kuperiksa.", passes: false },
    { id: "ok", label: "Tidak ada, sudah kuperiksa setiap kolomnya.", passes: true },
  ],
};

export const SUMMARY_CONCEPT_TITLE = "Kerahasiaan Data Statistik";
export const SUMMARY_RULE_TEXT =
  "Hapus identitas langsung seperti nama atau NIK dan kelompokkan sel kecil yang masih bisa menyingkap individu sebelum data dipublikasikan.";
export const SUMMARY_CONCEPT_NOTE =
  "Membuang nama belum cukup. Periksa apakah masih ada orang yang bisa ditebak dari gabungan kolom atau dari sel yang kecil.";
