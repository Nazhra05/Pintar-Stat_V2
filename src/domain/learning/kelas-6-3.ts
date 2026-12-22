import type { MetadataVariabelFields } from "./dataku-store";

export const TOTAL_STEPS = 3;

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

export const TIPE_DATA_OPTIONS: readonly string[] = [
  "Numerik (bilangan bulat)",
  "Numerik (desimal)",
  "Teks / Kategori",
] as const;

export const ATURAN_VALIDASI_OPTIONS: readonly string[] = [
  "Nilai >= 0, sel kosong wajib diberi catatan",
  "Rentang 0 sampai 100 persen",
  "Mengikuti kode wilayah resmi",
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
      "Kerapian nama berkas membantu penyimpanan arsip, tetapi belum mencegah angka yang menyimpang atau sel kosong masuk tanpa keterangan saat berkas digabung.",
  },
  {
    id: "free-format",
    label:
      "Agar setiap kecamatan boleh memakai satuan dan format angka sesuai kebiasaan sendiri.",
    isCorrect: false,
    whyText:
      "Jika tiap kecamatan bebas memakai format berbeda, kolom angka tidak bisa dibandingkan atau dijumlahkan secara akurat dalam satu tabel kabupaten.",
  },
  {
    id: "catch-invalid",
    label:
      "Agar angka mustahil dan sel kosong tanpa keterangan bisa langsung tertahan sebelum dihitung.",
    isCorrect: true,
    whyText:
      "Dengan Aturan Validasi yang jelas sejak awal, petugas bisa memeriksa nilai negatif, rentang yang janggal, atau sel kosong sebelum file dari 7 kecamatan digabung.",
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
    "Setiap variabel perlu dilengkapi nama, referensi waktu, tipe data, aturan validasi, dan status akses umum sesuai struktur baku BPS.",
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

export function isMetadataFormFilled(form: MetadataVariabelFields): boolean {
  return countFilledMetadataFields(form) === 5;
}

export interface MetadataFormEvaluation {
  readonly status: "right" | "wrong";
  readonly invalidField: keyof MetadataVariabelFields | null;
  readonly whyText: string;
  readonly normalized: MetadataVariabelFields | null;
}

export function evaluateMetadataForm(
  form: MetadataVariabelFields
): MetadataFormEvaluation {
  const nameCheck = validateNamaVariabel(form.namaVariabel);
  if (!nameCheck.valid) {
    return {
      status: "wrong",
      invalidField: "namaVariabel",
      whyText: nameCheck.reason ?? "Periksa kembali nama variabel yang kamu tulis.",
      normalized: null,
    };
  }

  if (form.referensiWaktu.trim().length === 0) {
    return {
      status: "wrong",
      invalidField: "referensiWaktu",
      whyText: "Pilih referensi waktu agar pembaca tahu periode pencatatan angka.",
      normalized: null,
    };
  }

  if (form.tipeData.trim().length === 0) {
    return {
      status: "wrong",
      invalidField: "tipeData",
      whyText: "Pilih tipe data agar sistem tidak salah memperlakukan angka sebagai teks.",
      normalized: null,
    };
  }

  if (form.aturanValidasi.trim().length === 0) {
    return {
      status: "wrong",
      invalidField: "aturanValidasi",
      whyText: "Pilih aturan validasi supaya nilai yang janggal bisa tertahan sejak awal.",
      normalized: null,
    };
  }

  if (form.aksesUmum !== "Ya") {
    return {
      status: "wrong",
      invalidField: "aksesUmum",
      whyText:
        "Dataku ini merupakan rekap agregat per kecamatan tanpa nama atau NIK perorangan. Sebelum menutup aksesnya, periksa lagi apakah benar ada data pribadi yang wajib dilindungi.",
      normalized: null,
    };
  }

  return {
    status: "right",
    invalidField: null,
    whyText:
      "Kelima atribut metadata variabel Dataku sudah lengkap sehingga pembaca baru bisa langsung memahami isi kolom, waktu pencatatan, tipe data, aturan validasi, dan status akses umumnya.",
    normalized: {
      namaVariabel: nameCheck.trimmed,
      referensiWaktu: form.referensiWaktu.trim(),
      tipeData: form.tipeData.trim(),
      aturanValidasi: form.aturanValidasi.trim(),
      aksesUmum: form.aksesUmum,
    },
  };
}

export interface ExplicitCommitFeedback {
  readonly kind: "right" | "wrong";
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export function resolveExplicitCommitFeedback(input: {
  readonly verdict: "idle" | "right" | "wrong";
  readonly wrongAttempts: number;
  readonly rightWhy: string;
  readonly wrongWhy: string;
}): ExplicitCommitFeedback | null {
  if (input.verdict === "idle") {
    return null;
  }
  if (input.verdict === "right") {
    return {
      kind: "right",
      label: "Tepat!",
      showWhy: true,
      whyText: input.rightWhy,
    };
  }
  return {
    kind: "wrong",
    label: "Belum tepat.",
    showWhy: input.wrongAttempts >= 2,
    whyText: input.wrongWhy,
  };
}
