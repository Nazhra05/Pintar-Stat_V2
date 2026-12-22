export type MetadataKind = "kegiatan" | "variabel" | "indikator";

export const TOTAL_STEPS = 4;

export interface MetadataKindMeta {
  readonly id: MetadataKind;
  readonly label: string;
  readonly tableRef: string;
  readonly summary: string;
}

export interface AnatomyLayer {
  readonly kind: MetadataKind;
  readonly layerTitle: string;
  readonly sampleLabel: string;
  readonly sampleValue: string;
  readonly detailSentence: string;
  readonly attributes: readonly string[];
}

export interface SortQuestion {
  readonly id: string;
  readonly text: string;
  readonly correctKind: MetadataKind;
  readonly whyRight: string;
  readonly whyWrong: string;
}

export interface CommitOption {
  readonly id: MetadataKind;
  readonly label: string;
}

export interface CommitChallenge {
  readonly id: string;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly CommitOption[];
  readonly correctKind: MetadataKind;
  readonly whyRight: string;
  readonly whyWrongByOption: Partial<Record<MetadataKind, string>>;
}

export interface SortAttemptResult {
  readonly isCorrect: boolean;
  readonly misses: number;
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export interface CommitAttemptResult {
  readonly isCorrect: boolean;
  readonly attempts: number;
  readonly label: string;
  readonly showWhy: boolean;
  readonly whyText: string;
  readonly primaryAction: "retry" | "continue";
}

export const LESSON_SUMMARY = {
  conceptTitle: "Tiga Jenis Metadata Statistik",
  ruleText:
    "Metadata kegiatan menjelaskan penyelenggaraan, metadata variabel menjelaskan kolom data, dan metadata indikator menjelaskan cara membaca serta rumus angka ringkasan.",
  conceptNote:
    "Kamu sudah membedah ketiga lapisan keterangan, mengelompokkan enam pertanyaan kerja OPD, dan memilih dokumen yang tepat untuk dua kasus berbeda.",
} as const;

export const METADATA_KINDS: readonly MetadataKindMeta[] = [
  {
    id: "kegiatan",
    label: "Metadata Kegiatan",
    tableRef: "Tabel 1, PerBPS 5/2020",
    summary: "Mendokumentasikan penyelenggaraan kegiatan statistik secara keseluruhan.",
  },
  {
    id: "variabel",
    label: "Metadata Variabel",
    tableRef: "Tabel 2, PerBPS 5/2020",
    summary: "Mendokumentasikan penyusunan, aturan isian, dan pertanyaan satu kolom data.",
  },
  {
    id: "indikator",
    label: "Metadata Indikator",
    tableRef: "Tabel 3, PerBPS 5/2020",
    summary: "Mendokumentasikan rumus, variabel pembentuk, dan cara membaca angka ringkasan.",
  },
];

export const ANATOMY_LAYERS: readonly AnatomyLayer[] = [
  {
    kind: "kegiatan",
    layerTitle: "Penyelenggaraan kegiatan",
    sampleLabel: "Dinas Kesehatan Kabupaten Solok Selatan",
    sampleValue: "Semester I 2026, seluruh kecamatan",
    detailSentence:
      "Metadata kegiatan mencatat siapa penyelenggara, tujuan, jadwal, wilayah cakupan, dan rancangan pengumpulan serta pengolahan data.",
    attributes: [
      "Tujuan pelaksanaan",
      "Periode pelaksanaan",
      "Cakupan wilayah",
      "Rancangan pengumpulan data",
    ],
  },
  {
    kind: "variabel",
    layerTitle: "Satu kolom variabel",
    sampleLabel: "Kolom jml_imunisasi_idl",
    sampleValue: "Sangir 412, Sungai Pagu 285, KPGD 198",
    detailSentence:
      "Metadata variabel mencatat tipe data, klasifikasi isian yang diizinkan, aturan validasi, dan kalimat pertanyaan untuk satu kolom tabel.",
    attributes: [
      "Tipe data",
      "Domain value / klasifikasi isian",
      "Aturan validasi",
      "Kalimat pertanyaan",
    ],
  },
  {
    kind: "indikator",
    layerTitle: "Angka indikator dan rumus",
    sampleLabel: "Cakupan Imunisasi Dasar Lengkap",
    sampleValue: "86,4%",
    detailSentence:
      "Metadata indikator mencatat metode atau rumus penghitungan, satuan, variabel pembangun, serta interpretasi agar angka tidak salah dibaca.",
    attributes: [
      "Metode/rumus penghitungan",
      "Interpretasi",
      "Nama variabel pembangun",
      "Satuan",
    ],
  },
];

export const SORT_QUESTIONS: readonly SortQuestion[] = [
  {
    id: "q-jadwal",
    text: "Kapan pendataan dilakukan dan wilayah mana saja yang dicakup?",
    correctKind: "kegiatan",
    whyRight:
      "Jadwal dan cakupan wilayah menjelaskan penyelenggaraan pendataan secara keseluruhan, sehingga masuk metadata kegiatan.",
    whyWrong:
      "Pertanyaan ini membahas kapan dan di mana satu pendataan dilaksanakan, bukan isi satu kolom atau rumus angka ringkasan.",
  },
  {
    id: "q-validasi",
    text: "Apa tipe data dan aturan validasi agar isian kolom tidak keliru?",
    correctKind: "variabel",
    whyRight:
      "Tipe data dan aturan validasi mengatur mutu pengisian satu kolom data, sehingga masuk metadata variabel.",
    whyWrong:
      "Aturan ini hanya mengontrol isian satu kolom sebelum diolah, bukan jadwal pelaksanaan atau rumus angka ringkasan.",
  },
  {
    id: "q-rumus",
    text: "Bagaimana rumus penghitungan untuk memperoleh angka persentase akhir?",
    correctKind: "indikator",
    whyRight:
      "Rumus penghitungan menjelaskan cara membentuk angka ringkasan dari variabel pembangun, sehingga masuk metadata indikator.",
    whyWrong:
      "Pertanyaan ini menyangkut cara menghitung angka ringkasan dari data yang sudah terkumpul, bukan aturan satu kolom mentah.",
  },
  {
    id: "q-tujuan",
    text: "Apa tujuan pelaksanaan pendataan dan siapa instansi penyelenggaranya?",
    correctKind: "kegiatan",
    whyRight:
      "Tujuan pelaksanaan dan identifikasi penyelenggara menggambarkan konteks kegiatan statistik, sehingga masuk metadata kegiatan.",
    whyWrong:
      "Informasi ini menerangkan alasan dan pelaksana suatu pendataan, bukan format isian kolom atau cara membaca indeks.",
  },
  {
    id: "q-pertanyaan",
    text: "Kalimat pertanyaan apa yang dibacakan petugas saat mengisi kolom ini?",
    correctKind: "variabel",
    whyRight:
      "Kalimat pertanyaan mendokumentasikan cara memperoleh nilai untuk satu kolom formulir, sehingga masuk metadata variabel.",
    whyWrong:
      "Kalimat ini dipakai untuk menangkap satu jenis isian pada formulir, bukan tujuan seluruh pendataan atau interpretasi angka jadi.",
  },
  {
    id: "q-interpretasi",
    text: "Bagaimana interpretasi yang tepat jika angka ini naik dibanding tahun lalu?",
    correctKind: "indikator",
    whyRight:
      "Interpretasi membantu pengguna data membaca makna perubahan angka ringkasan secara tepat, sehingga masuk metadata indikator.",
    whyWrong:
      "Pertanyaan ini berfokus pada makna perubahan angka ringkasan bagi pengguna data, bukan rancangan pengumpulan lapangan.",
  },
];

export const S3_CASE: CommitChallenge = {
  id: "s3-apk-sd",
  prompt:
    "Walidata meminta rumus dan interpretasi Angka Partisipasi Kasar SD. Bagian metadata mana yang perlu dibuka?",
  subprompt: "Pilih satu jawaban, lalu periksa.",
  options: [
    { id: "variabel", label: "Metadata Variabel" },
    { id: "kegiatan", label: "Metadata Kegiatan" },
    { id: "indikator", label: "Metadata Indikator" },
  ],
  correctKind: "indikator",
  whyRight:
    "Rumus penghitungan, satuan, variabel pembangun, dan interpretasi didokumentasikan pada metadata indikator.",
  whyWrongByOption: {
    variabel:
      "Bagian itu mendokumentasikan aturan isian satu kolom data mentah, sehingga belum memuat rumus maupun cara membaca angka gabungan.",
    kegiatan:
      "Bagian itu mencatat tujuan, jadwal, dan penyelenggaraan pendataan, sehingga belum menjawab rumus penghitungan atau arti perubahan angkanya.",
  },
};

export const S4_CASE: CommitChallenge = {
  id: "s4-status-bantuan",
  prompt:
    "Dinas Sosial perlu mendokumentasikan nilai yang boleh diisi dan aturan validasi pada kolom status_bantuan. Bagian metadata mana yang harus diisi?",
  subprompt: "Pilih satu jawaban, lalu periksa.",
  options: [
    { id: "indikator", label: "Metadata Indikator" },
    { id: "variabel", label: "Metadata Variabel" },
    { id: "kegiatan", label: "Metadata Kegiatan" },
  ],
  correctKind: "variabel",
  whyRight:
    "Daftar klasifikasi isian dan aturan validasi untuk satu kolom data didokumentasikan pada metadata variabel.",
  whyWrongByOption: {
    indikator:
      "Bagian itu menjelaskan rumus dan penafsiran angka ringkasan, bukan daftar nilai yang diizinkan pada satu kolom formulir.",
    kegiatan:
      "Bagian itu merangkum penyelenggaraan kegiatan secara umum, sehingga belum merinci batasan pengisian kolom tersebut.",
  },
};

export function hasInspectedAllLayers(inspected: readonly MetadataKind[]): boolean {
  const unique = new Set<MetadataKind>(inspected);
  return ANATOMY_LAYERS.every((layer) => unique.has(layer.kind));
}

export function evaluateSortAttempt(
  questionId: string,
  targetSlot: MetadataKind,
  previousMisses: number
): SortAttemptResult {
  const question = SORT_QUESTIONS.find((item) => item.id === questionId);
  if (!question) {
    throw new Error(`Unknown sort question: ${questionId}`);
  }

  if (question.correctKind === targetSlot) {
    return {
      isCorrect: true,
      misses: previousMisses,
      label: "Tepat!",
      showWhy: true,
      whyText: question.whyRight,
    };
  }

  const nextMisses = previousMisses + 1;
  return {
    isCorrect: false,
    misses: nextMisses,
    label: "Belum tepat.",
    showWhy: nextMisses >= 2,
    whyText: question.whyWrong,
  };
}

export function countPlacedInSlot(
  placed: Partial<Record<string, MetadataKind>>,
  slot: MetadataKind
): number {
  let count = 0;
  for (const question of SORT_QUESTIONS) {
    if (placed[question.id] === slot) {
      count += 1;
    }
  }
  return count;
}

export function isSortComplete(placed: Partial<Record<string, MetadataKind>>): boolean {
  return SORT_QUESTIONS.every((question) => placed[question.id] === question.correctKind);
}

export function getNextUnplacedQuestionId(
  placed: Partial<Record<string, MetadataKind>>
): string | null {
  const next = SORT_QUESTIONS.find((question) => placed[question.id] === undefined);
  return next ? next.id : null;
}

export function evaluateCommitChoice(
  challenge: CommitChallenge,
  selected: MetadataKind,
  previousAttempts: number
): CommitAttemptResult {
  const attempts = previousAttempts + 1;

  if (selected === challenge.correctKind) {
    return {
      isCorrect: true,
      attempts,
      label: "Tepat!",
      showWhy: true,
      whyText: challenge.whyRight,
      primaryAction: "continue",
    };
  }

  return {
    isCorrect: false,
    attempts,
    label: "Belum tepat.",
    showWhy: attempts >= 2,
    whyText: challenge.whyWrongByOption[selected] ?? "",
    primaryAction: "retry",
  };
}
