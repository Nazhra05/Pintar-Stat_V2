import type { StandarDataFields } from "./dataku-store";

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
  readonly placeholder: string;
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

export const LESSON_5_3_TOTAL_STEPS = 4;

export const STANDAR_COMPONENTS: readonly StandarComponentSpec[] = [
  {
    id: "konsep",
    label: "Konsep",
    shortHint: "Ide yang mendasari data dan tujuan data diproduksi",
    officialMeaning:
      "Ide yang mendasari data dan tujuan data tersebut diproduksi.",
    exampleLabel: "Contoh Jumlah Balita",
    exampleValue: "Balita sebagai kelompok sasaran pemantauan gizi daerah",
    placeholder: "Misalnya: Balita dengan berat badan kurang",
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
    placeholder: "Tulis batasan siapa atau apa yang dihitung dan kapan periodenya",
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
    placeholder: "Misalnya: Baik, Sedang, Rusak Ringan, Rusak Berat",
  },
  {
    id: "ukuran",
    label: "Ukuran",
    shortHint: "Unit pengukuran jumlah, kadar, atau cakupan",
    officialMeaning:
      "Unit yang digunakan dalam pengukuran jumlah, kadar, atau cakupan.",
    exampleLabel: "Contoh Jalan Rusak",
    exampleValue: "Panjang (berbeda dari Jumlah untuk hitungan balita)",
    placeholder: "Misalnya: Panjang, Jumlah, Luas, atau Persentase",
  },
  {
    id: "satuan",
    label: "Satuan",
    shortHint: "Besaran standar untuk mengukur atau menakar",
    officialMeaning:
      "Besaran tertentu dalam data yang digunakan sebagai standar untuk mengukur atau menakar sebagai sebuah keseluruhan.",
    exampleLabel: "Contoh Jalan Rusak",
    exampleValue: "km (berbeda dari anak untuk hitungan balita)",
    placeholder: "Misalnya: km, anak, siswa, jiwa, atau hektar",
  },
];

export const COMPONENT_CHECK_SCENARIO = {
  prompt: "Komponen Standar Data apa yang belum ada pada tabel ini?",
  scenarioText:
    "Sebuah tabel menulis angka 18 pada kolom Jalan rusak, tetapi pembaca tidak tahu apakah angka itu berarti km, meter, atau jumlah ruas.",
  tableHeader: "Indikator",
  tableValueHeader: "Nilai",
  tableRowLabel: "Jalan rusak",
  tableRowValue: "18",
  tableCaption: "Pembaca belum bisa memastikan apakah 18 berarti km, meter, atau jumlah ruas.",
  options: [
    { id: "konsep", label: "Konsep" },
    { id: "definisi", label: "Definisi" },
    { id: "klasifikasi", label: "Klasifikasi" },
    { id: "ukuran", label: "Ukuran" },
    { id: "satuan", label: "Satuan" },
  ] satisfies readonly QuizOption[],
  correctOptionId: "satuan",
  wrongFeedback: "Belum tepat. Perhatikan informasi yang membuat angka 18 jadi jelas maknanya.",
  rightFeedback: "Tepat. Satuan menjelaskan besaran standar dari angka 18.",
  whyText:
    "Satuan adalah besaran tertentu yang digunakan sebagai standar untuk mengukur atau menakar. Tanpa Satuan seperti km, meter, atau ruas, angka 18 bisa ditafsirkan berbeda oleh setiap pembaca.",
} as const;

export const PRODUCER_ROLE_SCENARIO = {
  prompt: "Apa tugas resmi Produsen Data dalam situasi ini?",
  scenarioText:
    "Saat menyiapkan laporan, seorang Produsen Data di OPD menemukan rancangan Standar Data atau metadata yang kurang sesuai dengan kondisi lapangan.",
  options: [
    {
      id: "give-feedback",
      label:
        "Memberikan masukan kepada Pembina Data mengenai standar data, metadata, dan interoperabilitas data",
    },
    {
      id: "set-own-standard",
      label: "Menetapkan sendiri standar data nasional baru agar segera dipakai di OPD",
    },
    {
      id: "drop-column",
      label: "Menghapus kolom tersebut dari laporan tanpa koordinasi dengan Pembina Data atau Walidata",
    },
    {
      id: "publish-directly",
      label: "Menyebarluaskan data mentah langsung ke Portal Satu Data tanpa pemeriksaan Walidata",
    },
  ] satisfies readonly QuizOption[],
  correctOptionId: "give-feedback",
  wrongFeedback: "Belum tepat. Cek peran resmi Produsen Data dalam Satu Data Indonesia.",
  rightFeedback: "Tepat. Produsen Data berperan memberi masukan kepada Pembina Data.",
  whyText:
    "Dalam Satu Data Indonesia tingkat daerah, Produsen Data bertugas memberikan masukan kepada Pembina Data mengenai standar data, metadata, dan interoperabilitas data, lalu menghasilkan data sesuai prinsip SDI dan menyampaikannya beserta metadata kepada Walidata.",
} as const;

export const SUMMARY_5_3 = {
  conceptTitle: "Standar Data Statistik",
  ruleText:
    "Standar Data Statistik menyamakan makna data lewat 5 komponen resmi: Konsep, Definisi, Klasifikasi, Ukuran, dan Satuan.",
  conceptNote:
    "Kartu 5 komponen Standar Data untuk Dataku Anda tersimpan di perangkat ini sebagai rujukan saat mengisi dokumen OPD.",
} as const;

export function areAllComponentsInspected(
  opened: ReadonlySet<StandarComponentKey> | readonly StandarComponentKey[]
): boolean {
  const openedSet = opened instanceof Set ? opened : new Set(opened);
  return STANDAR_COMPONENTS.every((component) => openedSet.has(component.id));
}

export function countFilledStandarFields(fields: StandarDataFields): number {
  return STANDAR_COMPONENTS.reduce(
    (count, component) => (fields[component.id].trim().length > 0 ? count + 1 : count),
    0
  );
}

export function isStandarCardComplete(fields: StandarDataFields): boolean {
  return countFilledStandarFields(fields) === STANDAR_COMPONENTS.length;
}

export function evaluateComponentCheck(optionId: string): EvaluationResult {
  const correct = optionId === COMPONENT_CHECK_SCENARIO.correctOptionId;
  return {
    correct,
    feedback: correct
      ? COMPONENT_CHECK_SCENARIO.rightFeedback
      : COMPONENT_CHECK_SCENARIO.wrongFeedback,
    whyText: COMPONENT_CHECK_SCENARIO.whyText,
  };
}

export function evaluateProducerRole(optionId: string): EvaluationResult {
  const correct = optionId === PRODUCER_ROLE_SCENARIO.correctOptionId;
  return {
    correct,
    feedback: correct
      ? PRODUCER_ROLE_SCENARIO.rightFeedback
      : PRODUCER_ROLE_SCENARIO.wrongFeedback,
    whyText: PRODUCER_ROLE_SCENARIO.whyText,
  };
}
