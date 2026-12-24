import {
  getSectorStandarPresets,
  type DatakuSector,
  type StandarDataFields,
} from "./dataku-store";

export type StandarComponentKey =
  | "konsep"
  | "definisi"
  | "klasifikasi"
  | "ukuran"
  | "satuan";

export interface StandarComponentSpec {
  readonly id: StandarComponentKey;
  readonly label: string;
  readonly shortHint: string;
  readonly officialMeaning: string;
  readonly exampleLabel: string;
  readonly exampleValue: string;
  readonly multiline?: boolean;
}

export interface QuizOption {
  readonly id: string;
  readonly label: string;
}

export interface EvaluationResult {
  readonly correct: boolean;
  readonly feedback: string;
  readonly whyText: string;
}

export const LESSON_5_3_TOTAL_STEPS = 5;

export const STANDAR_COMPONENTS: readonly StandarComponentSpec[] = [
  {
    id: "konsep",
    label: "Konsep",
    shortHint: "Ide yang mendasari data dan tujuan data diproduksi",
    officialMeaning:
      "Ide yang mendasari data dan tujuan data tersebut diproduksi.",
    exampleLabel: "Contoh Jumlah Balita",
    exampleValue: "Balita sebagai kelompok sasaran pemantauan gizi daerah",
  },
  {
    id: "definisi",
    label: "Definisi",
    shortHint: "Batas yang membedakan arti dan cakupan data dengan data lain",
    officialMeaning:
      "Penjelasan tentang data yang memberi batas atau membedakan secara jelas arti dan cakupan data tertentu dengan data yang lain, sehingga memudahkan pengumpulan di lapangan.",
    exampleLabel: "Contoh Jumlah Balita",
    exampleValue:
      "Anak usia 0 sampai 59 bulan dengan berat badan menurut umur di bawah ambang standar gizi pada bulan pelaporan",
    multiline: true,
  },
  {
    id: "klasifikasi",
    label: "Klasifikasi",
    shortHint: "Penggolongan data ke kelompok atau kategori baku",
    officialMeaning:
      "Penggolongan data secara sistematis ke dalam kelompok atau kategori berdasarkan kriteria yang ditetapkan oleh Pembina Data atau dibakukan secara luas.",
    exampleLabel: "Contoh Jalan Rusak",
    exampleValue: "Kondisi jalan: Baik, Sedang, Rusak Ringan, Rusak Berat",
  },
  {
    id: "ukuran",
    label: "Ukuran",
    shortHint: "Unit pengukuran jumlah, kadar, atau cakupan",
    officialMeaning:
      "Unit yang digunakan dalam pengukuran jumlah, kadar, atau cakupan.",
    exampleLabel: "Contoh Jalan Rusak",
    exampleValue: "Panjang (berbeda dari Total untuk hitungan balita)",
  },
  {
    id: "satuan",
    label: "Satuan",
    shortHint: "Besaran standar untuk mengukur atau menakar",
    officialMeaning:
      "Besaran tertentu dalam data yang digunakan sebagai standar untuk mengukur atau menakar sebagai sebuah keseluruhan.",
    exampleLabel: "Contoh Jalan Rusak",
    exampleValue: "km (berbeda dari anak untuk hitungan balita)",
  },
];

/** A case that is answered with one of the actions under it. */
export interface BoardCase {
  readonly id: string;
  readonly text: string;
  /** What the search in the standards of BPS returns; the case is answered after the search. */
  readonly searchResult?: string;
  readonly answer: string;
  readonly whyRight: string;
  readonly whyWrong: string;
}

export interface BoardAction {
  readonly id: string;
  readonly label: string;
}

export const STANDAR_SEARCH_URL = "https://ms-sds.apps.bps.go.id/sds";

export const LOOKUP_ACTIONS: readonly BoardAction[] = [
  { id: "tulis", label: "Tulis definisi sendiri" },
  { id: "pakai", label: "Pakai standar ini" },
  { id: "tanya", label: "Tanya Diskominfo" },
];

// Search results as read on 2026-12-23; the two standards are entries of the SDSN 2025.
export const LOOKUP_CASES: readonly BoardCase[] = [
  {
    id: "pencari-kerja",
    text: "Jumlah pencari kerja terdaftar",
    searchResult:
      "Ada: orang yang mencari pekerjaan atau ingin pindah kerja, dan mendaftarkan diri. Satuan: orang.",
    answer: "pakai",
    whyRight: "Standarnya sudah ada. Dengan definisi yang sama, angkamu bisa dibandingkan dengan daerah lain.",
    whyWrong: "Lihat hasil pencariannya. Apakah masih ada yang perlu ditulis atau ditanyakan?",
  },
  {
    id: "menara",
    text: "Jumlah menara telekomunikasi",
    searchResult: "Tidak ada hasil untuk “menara telekomunikasi”.",
    answer: "tanya",
    whyRight:
      "Diskominfo adalah walidata. Bila mereka juga belum tahu, pertanyaanmu diteruskan ke BPS, jadi semua OPD mendapat jawaban yang sama.",
    whyWrong: "Belum ada standar yang bisa dipakai. Kalau tiap OPD membuat artinya sendiri, apa akibatnya?",
  },
  {
    id: "luas-panen",
    text: "Luas panen",
    searchResult: "Ada: luas tanaman yang sudah diambil hasilnya setelah cukup umur. Satuan: meter persegi.",
    answer: "pakai",
    whyRight:
      "Pakai artinya apa adanya. Catatanmu yang memakai hektare perlu disamakan dulu satuannya.",
    whyWrong: "Standarnya sudah ada. Yang mungkin berbeda hanya satuan di catatanmu.",
  },
];

export const MISSING_ACTIONS: readonly BoardAction[] = [
  { id: "definisi", label: "Definisi" },
  { id: "klasifikasi", label: "Klasifikasi" },
  { id: "satuan", label: "Satuan" },
];

export const MISSING_CASES: readonly BoardCase[] = [
  {
    id: "jalan-lainnya",
    text: "Jalan rusak 12 km, jalan lainnya 40 km",
    answer: "klasifikasi",
    whyRight: "“Lainnya” bisa berisi apa saja. Klasifikasi baku memakai Baik, Sedang, Rusak Ringan, dan Rusak Berat.",
    whyWrong: "Angka dan takarannya sudah ada. Perhatikan cara jalan-jalan ini dikelompokkan.",
  },
  {
    id: "balita",
    text: "Balita kurang gizi: 214 anak",
    answer: "definisi",
    whyRight: "Definisi menetapkan umur dan batas berat badannya, sehingga semua petugas menghitung anak yang sama.",
    whyWrong: "Angkanya bisa dibaca. Tetapi, apakah dua petugas akan menghitung anak yang sama?",
  },
  {
    id: "jalan-18",
    text: "Panjang jalan rusak ringan: 18",
    answer: "satuan",
    whyRight: "Tanpa Satuan, 18 bisa berarti 18 km atau 18 meter.",
    whyWrong: "Objeknya jelas dan tidak dibagi kelompok. Coba baca angkanya keras-keras: 18 apa?",
  },
];

export function evaluateBoardCase(
  cases: readonly BoardCase[],
  caseId: string,
  actionId: string
): { readonly correct: boolean; readonly whyText: string } {
  const item = cases.find((entry) => entry.id === caseId);
  if (!item) throw new Error(`Unknown case: ${caseId}`);
  const correct = item.answer === actionId;
  return { correct, whyText: correct ? item.whyRight : item.whyWrong };
}

export const PRODUCER_ROLE_SCENARIO = {
  prompt: "Apa tugas resmi Produsen Data dalam situasi ini?",
  scenarioText:
    "Saat menyusun rancangan laporan, seorang Produsen Data di OPD menemukan Standar Data atau metadata yang kurang sesuai dengan kondisi lapangan.",
  options: [
    {
      id: "give-feedback",
      label:
        "Memberikan masukan kepada Pembina Data mengenai standar data, metadata, dan interoperabilitas data",
    },
    {
      id: "ask-walidata-change",
      label:
        "Meminta Walidata mengganti standar data nasional secara langsung agar sesuai dengan format laporan OPD",
    },
    {
      id: "keep-local-note",
      label:
        "Tetap memakai standar versi lokal OPD sambil melampirkan catatan penjelas saat menyerahkan data ke Walidata",
    },
    {
      id: "wait-next-year",
      label:
        "Menunda pengiriman seluruh data OPD sampai tahun anggaran berikutnya agar standar baru terbit lebih dulu",
    },
  ] satisfies readonly QuizOption[],
  correctOptionId: "give-feedback",
  wrongFeedback: "Belum tepat. Cek peran resmi Produsen Data dalam Satu Data Indonesia.",
  wrongFeedbackByOption: {
    "ask-walidata-change":
      "Walidata memeriksa kesesuaian data, sedangkan penetapan dan pembinaan Standar Data merupakan kewenangan Pembina Data.",
    "keep-local-note":
      "Catatan lokal tidak menggantikan Standar Data resmi; masukan perbaikan tetap harus disampaikan kepada Pembina Data.",
    "wait-next-year":
      "Menunda pengumpulan menghambat ketersediaan data daerah; Produsen Data perlu menyampaikan masukan kepada Pembina Data.",
  } as Readonly<Record<string, string>>,
  rightFeedback: "Tepat. Produsen Data berperan memberi masukan kepada Pembina Data.",
  whyText:
    "Dalam Satu Data Indonesia tingkat daerah, Produsen Data bertugas memberikan masukan kepada Pembina Data mengenai standar data, metadata, dan interoperabilitas data, lalu menerapkan Standar Data tersebut dan menyampaikannya beserta metadata kepada Walidata.",
} as const;

export const SUMMARY_5_3 = {
  conceptTitle: "Standar Data Statistik",
  ruleText:
    "Cari dulu standar yang sudah ada. Isinya lima komponen: Konsep, Definisi, Klasifikasi, Ukuran, dan Satuan.",
  conceptNote:
    "Kartu Standar Data untuk Datakumu tersimpan di perangkat ini. Bila standarnya belum ada atau belum jelas, tanyakan ke Diskominfo.",
} as const;

export interface StandarFieldValidation {
  readonly valid: boolean;
  readonly reason: string | null;
}

function hasRepeatedSingleChar(trimmed: string): boolean {
  const compact = trimmed.replace(/\s+/g, "").toLowerCase();
  if (compact.length < 2) return false;
  return new Set(compact).size === 1;
}

function countLetterWords(trimmed: string): number {
  return trimmed
    .split(/[\s,/;-]+/)
    .filter((token) => /[a-zA-Z]{2,}/.test(token)).length;
}

// Ukuran says what is measured, Satuan says in which unit. Mixing them up is the likely mistake.
const UKURAN_WORDS = new Set([
  "total", "jumlah", "banyaknya", "nilai", "panjang", "lebar", "tinggi", "jarak", "luas", "berat",
  "volume", "persentase", "proporsi", "rasio", "tingkat", "frekuensi", "waktu", "kadar",
]);
// National standards often name only the breakdown, for example "wilayah".
const KLASIFIKASI_WORDS = new Set(["wilayah", "kecamatan", "nagari", "umur", "usia"]);
const SATUAN_WORDS = new Set([
  "km", "kilometer", "m", "meter", "cm", "hektar", "hektare", "ha", "kg", "kilogram", "ton",
  "liter", "orang", "anak", "balita", "siswa", "jiwa", "keluarga", "kunjungan", "unit", "paket",
  "buah", "ekor", "kasus", "persen", "rupiah", "ribu", "juta", "dokumen",
]);

function firstWord(trimmed: string): string {
  return trimmed.toLowerCase().match(/[a-z]+/)?.[0] ?? "";
}

export function validateStandarField(
  key: StandarComponentKey,
  value: string
): StandarFieldValidation {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { valid: false, reason: "Belum diisi." };
  }
  if (hasRepeatedSingleChar(trimmed)) {
    return { valid: false, reason: "Isi dengan istilah nyata, bukan huruf berulang." };
  }

  switch (key) {
    case "konsep": {
      if (trimmed.length < 4 || !/[a-zA-Z]{2,}/.test(trimmed)) {
        return {
          valid: false,
          reason: "Tulis nama konsep minimal 4 huruf agar jelas sasarannya.",
        };
      }
      return { valid: true, reason: null };
    }
    case "definisi": {
      if (trimmed.length < 15 || countLetterWords(trimmed) < 3) {
        return {
          valid: false,
          reason: "Tulis batasan definisi minimal 3 kata (15 huruf) agar tidak multitafsir.",
        };
      }
      return { valid: true, reason: null };
    }
    case "klasifikasi": {
      if (KLASIFIKASI_WORDS.has(trimmed.toLowerCase())) return { valid: true, reason: null };
      if (trimmed.length < 5 || countLetterWords(trimmed) < 2) {
        return {
          valid: false,
          reason: "Sebutkan dasar pengelompokannya (misal: wilayah; jenis kelamin) atau minimal 2 kategori (misal: Baik, Sedang).",
        };
      }
      return { valid: true, reason: null };
    }
    case "ukuran": {
      if (SATUAN_WORDS.has(firstWord(trimmed))) {
        return {
          valid: false,
          reason: `"${trimmed}" adalah satuan. Ukuran menyebut apa yang diukur, misalnya Total, Panjang, atau Luas.`,
        };
      }
      if (trimmed.length < 4 || !/[a-zA-Z]{3,}/.test(trimmed)) {
        return {
          valid: false,
          reason: "Tulis unit ukuran yang jelas seperti Total, Panjang, atau Luas.",
        };
      }
      return { valid: true, reason: null };
    }
    case "satuan": {
      if (trimmed === "%" || SATUAN_WORDS.has(firstWord(trimmed))) {
        return { valid: true, reason: null };
      }
      if (trimmed.length < 2 || !/[a-zA-Z]{2,}/.test(trimmed)) {
        return {
          valid: false,
          reason: "Tulis satuan standar minimal 2 huruf seperti km, anak, jiwa, atau persen.",
        };
      }
      if (UKURAN_WORDS.has(firstWord(trimmed))) {
        return {
          valid: false,
          reason: `"${trimmed}" adalah ukuran. Satuan menyebut takaran angkanya, misalnya anak, siswa, atau km.`,
        };
      }
      return { valid: true, reason: null };
    }
  }
}

export function areAllComponentsInspected(
  opened: ReadonlySet<StandarComponentKey> | readonly StandarComponentKey[]
): boolean {
  const openedSet = opened instanceof Set ? opened : new Set(opened);
  return STANDAR_COMPONENTS.every((component) => openedSet.has(component.id));
}

export function countFilledStandarFields(fields: StandarDataFields): number {
  return STANDAR_COMPONENTS.reduce(
    (count, component) =>
      validateStandarField(component.id, fields[component.id]).valid ? count + 1 : count,
    0
  );
}

export function isStandarCardComplete(fields: StandarDataFields): boolean {
  return countFilledStandarFields(fields) === STANDAR_COMPONENTS.length;
}

/** A national standard with another Ukuran and Satuan: something to compare with, never the learner's own answer. */
export function getStandarExample(sector: DatakuSector): {
  readonly name: string;
  readonly fields: StandarDataFields;
} {
  const isCount = getSectorStandarPresets(sector).ukuran.toLowerCase() === "total";
  return isCount
    ? { name: "luas panen", fields: getSectorStandarPresets("pertanian") }
    : { name: "jumlah pencari kerja terdaftar", fields: getSectorStandarPresets("ketenagakerjaan") };
}

export type DefinisiCheckAnswer = "sama" | "belum";

export const DEFINISI_CHECK = {
  question:
    "Dua petugas di kantor yang berbeda hanya membaca definisimu. Apakah keduanya akan menghitung hal yang sama?",
  options: [
    { id: "sama", label: "Ya, batasnya sudah jelas bagi keduanya" },
    { id: "belum", label: "Belum tentu, masih bisa ditafsirkan berbeda" },
  ],
  repairHint:
    "Perjelas Definisi: siapa atau apa yang dihitung, mana yang tidak ikut, dan pada periode mana. Setelah itu jawab lagi.",
} as const;

export function canAdvanceStandarBuilder(
  fields: StandarDataFields,
  definisiCheck: DefinisiCheckAnswer | null
): boolean {
  return isStandarCardComplete(fields) && definisiCheck === "sama";
}

export function evaluateProducerRole(optionId: string): EvaluationResult {
  const correct = optionId === PRODUCER_ROLE_SCENARIO.correctOptionId;
  return {
    correct,
    feedback: correct
      ? PRODUCER_ROLE_SCENARIO.rightFeedback
      : (PRODUCER_ROLE_SCENARIO.wrongFeedbackByOption[optionId] ??
        PRODUCER_ROLE_SCENARIO.wrongFeedback),
    whyText: PRODUCER_ROLE_SCENARIO.whyText,
  };
}
