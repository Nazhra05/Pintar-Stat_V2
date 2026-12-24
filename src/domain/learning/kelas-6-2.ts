import {
  DATAKU_SEEDS,
  getSectorMetadataPresets,
  type DatakuSector,
  type DatakuState,
  type MetadataVariabelFields,
} from "./dataku-store";

export const TOTAL_STEPS = 4;

const MIN_VARIABLE_NAME_LENGTH = 4;
const MIN_LETTER_COUNT = 3;
const DISALLOWED_VARIABLE_NAMES = new Set([
  "test",
  "testing",
  "abcd",
  "asdf",
  "qwerty",
  "qwer",
  "xxxx",
  "nama",
  "data",
  "variabel",
  "kolom",
  "contoh",
]);

export const MISSING_METADATA_SLOTS: readonly string[] = [
  "Referensi Waktu",
  "Tipe Data",
  "Aturan Validasi",
  "Akses Umum",
] as const;

export const REFERENSI_WAKTU_OPTIONS: readonly string[] = [
  "Bulan pelaporan",
  "Triwulan berjalan",
  "Akhir semester",
  "Tahun berjalan",
] as const;

const TIPE_TEKS = "Teks / Kategori";

export const TIPE_DATA_OPTIONS: readonly string[] = [
  "Numerik (bilangan bulat)",
  "Numerik (desimal)",
  TIPE_TEKS,
] as const;

const ATURAN_NON_NEGATIF = "Nilai >= 0, sel kosong wajib diberi catatan";
const ATURAN_PERSEN = "Rentang 0 sampai 100 persen";
const ATURAN_KODE_WILAYAH = "Mengikuti kode wilayah resmi";

export const ATURAN_VALIDASI_OPTIONS: readonly string[] = [
  ATURAN_NON_NEGATIF,
  ATURAN_PERSEN,
  ATURAN_KODE_WILAYAH,
  "Jumlah digit tetap, sel kosong wajib diberi catatan",
] as const;

export interface AksesUmumOption {
  readonly value: "Ya" | "Tidak";
  readonly label: string;
  readonly detail: string;
}

export const AKSES_UMUM_OPTIONS: readonly AksesUmumOption[] = [
  {
    value: "Ya",
    label: "Ya",
    detail: "Data agregat publik",
  },
  {
    value: "Tidak",
    label: "Tidak",
    detail: "Data terbatas atau individu",
  },
] as const;

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly whyText: string;
}

export const DISCOVERY_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "archive-name",
    label: "Agar nama berkas terlihat lebih rapi saat diarsipkan di folder dinas.",
    isCorrect: false,
    whyText:
      "Nama berkas yang rapi tidak mengubah isi sel di dalamnya. Masalahnya ikut terbawa saat berkas digabung.",
  },
  {
    id: "free-format",
    label:
      "Agar setiap petugas boleh memakai satuan dan format angka sesuai kebiasaan sendiri.",
    isCorrect: false,
    whyText:
      "Jika tiap petugas bebas memakai format berbeda, kolom angka tidak bisa dibandingkan atau dijumlahkan secara akurat dalam satu tabel kabupaten.",
  },
  {
    id: "catch-invalid",
    label:
      "Agar angka mustahil dan sel kosong tanpa keterangan bisa langsung tertahan sebelum dihitung.",
    isCorrect: true,
    whyText:
      "Dengan Aturan Validasi yang jelas sejak awal, petugas bisa memeriksa nilai negatif, rentang yang janggal, atau sel kosong sebelum berkas dari semua petugas digabung.",
  },
] as const;

export interface TransferSampleRow {
  readonly no: number;
  readonly nikMasked: string;
  readonly address: string;
  readonly status: string;
}

export const TRANSFER_SAMPLE_ROWS: readonly TransferSampleRow[] = [
  {
    no: 1,
    nikMasked: "131102**********",
    address: "Jorong Contoh A",
    status: "Aktif",
  },
  {
    no: 2,
    nikMasked: "131104**********",
    address: "Jorong Contoh B",
    status: "Aktif",
  },
  {
    no: 3,
    nikMasked: "131106**********",
    address: "Jorong Contoh C",
    status: "Selesai",
  },
] as const;

export const TRANSFER_OPTIONS: readonly ChoiceOption[] = [
  {
    id: "public-check",
    label: "Ya, agar masyarakat bisa ikut memeriksa daftar penerima secara langsung.",
    isCorrect: false,
    whyText:
      "Membuka kolom NIK dan alamat rumah ke publik berisiko menyebarkan identitas pribadi warga yang semestinya dilindungi dalam penyelenggaraan statistik.",
  },
  {
    id: "restricted-pii",
    label: "Tidak, karena tabel masih memuat identitas pribadi yang wajib dilindungi.",
    isCorrect: true,
    whyText:
      "Variabel yang berisi NIK dan alamat rumah termasuk data individu sehingga wajib ditandai tidak dapat diakses umum. Hanya rekap agregat tanpa identitas yang aman dipublikasikan.",
  },
  {
    id: "leave-blank",
    label: "Dikosongkan dulu sampai ada permintaan resmi dari pimpinan.",
    isCorrect: false,
    whyText:
      "Mengosongkan atribut akses justru menyulitkan pengelola portal berikutnya dan membuka celah salah tayang saat data berpindah tangan.",
  },
] as const;

export const SUMMARY_COPY = {
  conceptTitle: "Metadata Variabel Dataku",
  ruleText:
    "Lima isian tadi dan lima komponen Standar Data adalah 10 dari 13 isian metadata variabel di INDAH.",
} as const;

export type ChoiceEvaluation =
  | { readonly status: "idle"; readonly whyText: "" }
  | { readonly status: "right" | "wrong"; readonly whyText: string };

export function evaluateChoice(
  options: readonly ChoiceOption[],
  selectedId: string | null
): ChoiceEvaluation {
  if (!selectedId) {
    return { status: "idle", whyText: "" };
  }
  const found = options.find((opt) => opt.id === selectedId);
  if (!found) {
    return { status: "idle", whyText: "" };
  }
  return {
    status: found.isCorrect ? "right" : "wrong",
    whyText: found.whyText,
  };
}

export interface VariableNameValidation {
  readonly valid: boolean;
  readonly trimmed: string;
  readonly reason: string | null;
}

export function validateNamaVariabel(raw: string): VariableNameValidation {
  const trimmed = raw.trim();
  const compact = trimmed.replace(/\s+/g, "");

  if (compact.length < MIN_VARIABLE_NAME_LENGTH) {
    return {
      valid: false,
      trimmed,
      reason:
        "Nama variabel perlu diisi minimal 4 karakter yang menggambarkan isi kolom, misalnya memakai huruf dan garis bawah.",
    };
  }

  const letters = compact.match(/[a-zA-Z]/g) ?? [];
  if (letters.length < MIN_LETTER_COUNT) {
    return {
      valid: false,
      trimmed,
      reason:
        "Nama variabel sebaiknya memuat minimal 3 huruf agar mudah dipahami pembaca baru, bukan hanya angka atau simbol.",
    };
  }

  const lowerLetters = letters.map((ch) => ch.toLowerCase());
  const uniqueLetters = new Set(lowerLetters);
  if (uniqueLetters.size <= 1) {
    return {
      valid: false,
      trimmed,
      reason:
        "Hindari huruf yang berulang semua. Tulis nama variabel singkat yang langsung menjelaskan ukuran data OPD-mu.",
    };
  }

  if (DISALLOWED_VARIABLE_NAMES.has(compact.toLowerCase())) {
    return {
      valid: false,
      trimmed,
      reason:
        "Nama variabel masih terlalu umum. Sebutkan objek yang diukur agar petugas pengganti tidak salah membaca kolom.",
    };
  }

  return {
    valid: true,
    trimmed,
    reason: null,
  };
}

export function countFilledMetadataFields(form: MetadataVariabelFields): number {
  let count = 0;
  if (form.namaVariabel.trim().length > 0) count += 1;
  if (form.referensiWaktu.trim().length > 0) count += 1;
  if (form.tipeData.trim().length > 0) count += 1;
  if (form.aturanValidasi.trim().length > 0) count += 1;
  if (form.aksesUmum === "Ya" || form.aksesUmum === "Tidak") count += 1;
  return count;
}

export const METADATA_FIELD_LABELS: Record<keyof MetadataVariabelFields, string> = {
  namaVariabel: "Nama Variabel",
  referensiWaktu: "Referensi Waktu",
  tipeData: "Tipe Data",
  aturanValidasi: "Aturan Validasi",
  aksesUmum: "Akses Umum",
};

export function isMetadataFormFilled(form: MetadataVariabelFields): boolean {
  return countFilledMetadataFields(form) === 5;
}

export interface MetadataFormEvaluation {
  readonly status: "right" | "wrong" | "unjudged";
  readonly invalidField: keyof MetadataVariabelFields | null;
  readonly whyText: string;
  readonly normalized: MetadataVariabelFields | null;
}

type DatasetIdentity = Pick<DatakuState, "sector" | "name">;
export type PersonalDataAnswer = "ada" | "tidak-ada";

export const PERSONAL_DATA_CHECK = {
  question: "Apakah berkas ini memuat nama, NIK, atau alamat perorangan?",
  options: [
    { id: "ada", label: "Ada" },
    { id: "tidak-ada", label: "Tidak ada" },
  ],
} as const;

/** What one row of the dataset stands for; every other dataset has one row per kecamatan. */
const ROW_GROUPS: Partial<Record<DatakuSector, string>> = {
  perizinan: "jenis izin",
  ketenagakerjaan: "tingkat pendidikan",
  keuangan: "jenis pendapatan",
};

/** The app knows the content of its example datasets only; a renamed Dataku is the learner's own. */
function isKnownDataset(dataset: DatasetIdentity): boolean {
  return dataset.name.trim() === DATAKU_SEEDS[dataset.sector].name;
}

export function needsPersonalDataAnswer(
  form: MetadataVariabelFields,
  dataset: DatasetIdentity
): boolean {
  return form.aksesUmum === "Ya" && !isKnownDataset(dataset);
}

function wrongField(
  invalidField: keyof MetadataVariabelFields,
  whyText: string
): MetadataFormEvaluation {
  return { status: "wrong", invalidField, whyText, normalized: null };
}

function explainTipeData(tipeData: string, unit: string): string {
  if (tipeData === TIPE_TEKS) {
    return `Kalau dicatat sebagai teks, angka ${unit} tidak bisa dihitung atau dibandingkan.`;
  }
  if (tipeData === "Numerik (desimal)") {
    return `Tidak ada setengah ${unit}, jadi isian seperti 2,5 seharusnya tertahan.`;
  }
  return `Angka dalam ${unit} bisa berkoma, misalnya 12,5. Tipe ini akan memotong komanya.`;
}

function explainAturanValidasi(aturan: string, unit: string, rowGroup: string): string {
  if (aturan === ATURAN_PERSEN) {
    return `Batas 100 akan menolak ${rowGroup} yang mencatat lebih dari 100 ${unit}.`;
  }
  if (aturan === ATURAN_KODE_WILAYAH) {
    return "Kode wilayah hanya memeriksa kode kecamatan, jadi angka negatif di kolom ini tetap lolos.";
  }
  return `Jumlah digit cocok untuk kode seperti NIK, sedangkan angka ${unit} bisa satu atau tiga digit.`;
}

function findImpossiblePair(form: MetadataVariabelFields): string | null {
  const isText = form.tipeData === TIPE_TEKS;
  const isNumberRule =
    form.aturanValidasi === ATURAN_NON_NEGATIF || form.aturanValidasi === ATURAN_PERSEN;
  if (isText && isNumberRule) {
    return "Kolom teks tidak punya nilai lebih besar atau lebih kecil, jadi batas angka tidak bisa memeriksanya.";
  }
  if (!isText && form.aturanValidasi === ATURAN_KODE_WILAYAH) {
    return "Kode wilayah memeriksa daftar kode, bukan kolom yang berisi angka hitungan.";
  }
  return null;
}

export function evaluateMetadataForm(
  form: MetadataVariabelFields,
  dataset: DatasetIdentity,
  personalData: PersonalDataAnswer | null
): MetadataFormEvaluation {
  const nameCheck = validateNamaVariabel(form.namaVariabel);
  if (!nameCheck.valid) {
    return wrongField(
      "namaVariabel",
      nameCheck.reason ?? "Periksa kembali nama variabel yang kamu tulis."
    );
  }

  if (form.referensiWaktu.trim().length === 0) {
    return wrongField(
      "referensiWaktu",
      "Pilih referensi waktu agar pembaca tahu periode pencatatan angka."
    );
  }

  if (form.tipeData.trim().length === 0) {
    return wrongField(
      "tipeData",
      "Pilih tipe data agar sistem tidak salah memperlakukan angka sebagai teks."
    );
  }

  if (form.aturanValidasi.trim().length === 0) {
    return wrongField(
      "aturanValidasi",
      "Pilih aturan validasi supaya nilai yang janggal bisa tertahan sejak awal."
    );
  }

  const normalized: MetadataVariabelFields = { ...form, namaVariabel: nameCheck.trimmed };

  if (!isKnownDataset(dataset)) {
    const impossiblePair = findImpossiblePair(form);
    if (impossiblePair) return wrongField("aturanValidasi", impossiblePair);
    if (form.aksesUmum === "Ya" && personalData !== "tidak-ada") {
      return wrongField(
        "aksesUmum",
        "Berkas dengan nama, NIK, atau alamat perorangan wajib dilindungi. Kalau dibuka untuk umum, identitas warga ikut tersebar."
      );
    }
    return {
      status: "unjudged",
      invalidField: null,
      whyText:
        "Nama data ini kamu tulis sendiri, jadi hanya berkas aslimu yang bisa memastikan isiannya. Cocokkan pratinjau dengan satu berkas nyata di OPD.",
      normalized,
    };
  }

  const unit = DATAKU_SEEDS[dataset.sector].sampleUnit;
  const rowGroup = ROW_GROUPS[dataset.sector] ?? "kecamatan";
  const preset = getSectorMetadataPresets(dataset.sector);
  if (form.tipeData !== preset.tipeData) {
    return wrongField("tipeData", explainTipeData(form.tipeData, unit));
  }
  if (form.aturanValidasi !== preset.aturanValidasi) {
    return wrongField("aturanValidasi", explainAturanValidasi(form.aturanValidasi, unit, rowGroup));
  }
  if (form.aksesUmum !== "Ya") {
    return wrongField(
      "aksesUmum",
      `Dataku ini merupakan rekap agregat per ${rowGroup} tanpa nama atau NIK perorangan. Sebelum menutup aksesnya, periksa lagi apakah benar ada data pribadi yang wajib dilindungi.`
    );
  }

  return {
    status: "right",
    invalidField: null,
    whyText:
      `Tipe data dan aturan validasinya cocok dengan isi kolom, dan rekap per ${rowGroup} ini aman dibuka karena tidak memuat data perorangan.`,
    normalized,
  };
}

export interface ExplicitCommitFeedback {
  readonly kind: "right" | "wrong";
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export function resolveExplicitCommitFeedback(
  verdict: "idle" | "right" | "wrong",
  whyText: string
): ExplicitCommitFeedback | null {
  if (verdict === "idle") return null;
  if (verdict === "right") return { kind: "right", label: "Tepat!", showWhy: true, whyText };
  // A wrong choice shows what it leads to, at once; the full reason waits for the right answer
  return { kind: "wrong", label: `Belum tepat. ${whyText}`, showWhy: false, whyText: "" };
}

export type MetadataActor = "opd" | "walidata" | "bps";

export const METADATA_ACTORS: readonly { readonly id: MetadataActor; readonly label: string }[] = [
  { id: "opd", label: "OPD" },
  { id: "walidata", label: "Walidata" },
  { id: "bps", label: "BPS" },
];

export interface MetadataTask {
  readonly id: string;
  readonly label: string;
  readonly actor: MetadataActor;
  readonly whyRight: string;
  /** What happens when each of the other two takes the task. */
  readonly whyWrong: Partial<Record<MetadataActor, string>>;
}

// The flow as BPS Solok Selatan described it (2026-12-24): only the walidata and BPS have INDAH accounts.
export const METADATA_TASKS: readonly MetadataTask[] = [
  {
    id: "masukkan",
    label: "Memasukkan isian ke INDAH",
    actor: "walidata",
    whyRight: "Selain BPS, hanya walidata yang punya akun INDAH. Isiannya tetap berasal dari OPD.",
    whyWrong: {
      opd: "OPD tidak punya akun INDAH, jadi isiannya berhenti di meja OPD.",
      bps: "Pemeriksa jadi mengetik isian yang akan ia periksa sendiri, dan isiannya menunggu di luar kabupaten.",
    },
  },
  {
    id: "perbaiki",
    label: "Memperbaiki isian yang dikembalikan",
    actor: "opd",
    whyRight: "Catatan perbaikan kembali ke OPD, karena OPD yang tahu bagaimana datanya dikumpulkan.",
    whyWrong: {
      walidata: "Cara data itu dikumpulkan harus ditebak, sehingga perbaikannya bisa salah lagi.",
      bps: "Yang dilihat BPS hanya isiannya. Cara data itu dikumpulkan tidak ada di tangannya.",
    },
  },
  {
    id: "periksa",
    label: "Memeriksa isian sebagai Pembina Data",
    actor: "bps",
    whyRight: "BPS memeriksa isian di INDAH dan mengembalikan yang masih perlu diperbaiki.",
    whyWrong: {
      opd: "Pembuat isian memeriksa isiannya sendiri, sehingga kekeliruan yang sama mudah lolos.",
      walidata: "Isian dianggap selesai tanpa pernah dilihat pembina statistik.",
    },
  },
  {
    id: "tulis",
    label: "Menulis arti, satuan, dan aturan setiap kolom",
    actor: "opd",
    whyRight:
      "Hanya OPD yang tahu arti kolomnya. Bila isian ini siap, walidata tinggal memasukkannya ke INDAH.",
    whyWrong: {
      walidata: "Arti kolom yang tidak ia buat harus ditebak, dan tebakan itu yang tercatat.",
      bps: "Tidak ada yang bisa diperiksa sebelum isiannya ditulis, dan BPS tidak tahu isi berkasmu.",
    },
  },
];

export function evaluateMetadataTask(
  taskId: string,
  actor: MetadataActor
): { readonly isCorrect: boolean; readonly whyText: string } {
  const task = METADATA_TASKS.find((item) => item.id === taskId);
  if (!task) throw new Error(`Unknown metadata task: ${taskId}`);
  const isCorrect = task.actor === actor;
  return { isCorrect, whyText: isCorrect ? task.whyRight : (task.whyWrong[actor] ?? "") };
}
