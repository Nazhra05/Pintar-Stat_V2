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
    "Kamu sudah membedah ketiga lapisan keterangan, mengelompokkan enam pertanyaan kerja OPD, dan menyusun interpretasi satu indikator.",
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
    id: "q-bulan",
    text: "Atasan bertanya bulan apa pendataan stunting kemarin berlangsung dan daerah mana yang didatangi.",
    correctKind: "kegiatan",
    whyRight:
      "Waktu dan daerah pendataan menjelaskan kegiatannya secara utuh, sehingga masuk metadata kegiatan.",
  },
  {
    id: "q-huruf",
    text: "Petugas baru bertanya apakah kotak umur boleh diisi huruf.",
    correctKind: "variabel",
    whyRight: "Umur adalah satu kolom. Aturan isinya dicatat di metadata variabel.",
  },
  {
    id: "q-bagi",
    text: "Rekan bertanya angka cakupan imunisasi 86,4% itu hasil membagi apa dengan apa.",
    correctKind: "indikator",
    whyRight:
      "Cakupan dalam persen adalah hasil hitungan dari data lain, sehingga masuk metadata indikator.",
  },
  {
    id: "q-untuk-apa",
    text: "Dinas lain ingin tahu untuk apa pendataan itu diadakan dan kantor mana yang mengerjakannya.",
    correctKind: "kegiatan",
    whyRight:
      "Alasan dan penyelenggara pendataan adalah keterangan tentang kegiatannya, sehingga masuk metadata kegiatan.",
  },
  {
    id: "q-jumlah",
    text: "Rekan bertanya apa yang dicatat di kolom jumlah balita tiap kecamatan.",
    correctKind: "variabel",
    whyRight:
      "Jumlah balita per kecamatan adalah isian satu kolom, bukan hasil hitungan dari angka lain, sehingga masuk metadata variabel.",
  },
  {
    id: "q-naik",
    text: "Pimpinan bertanya apa arti cakupan yang naik dari 80% menjadi 86% bagi warga.",
    correctKind: "indikator",
    whyRight:
      "Arti naik turunnya angka hasil hitungan dicatat di metadata indikator.",
  },
];

/** What the reader gets when a question is answered from the wrong kind of description. */
const SORT_CONSEQUENCE: Record<MetadataKind, string> = {
  kegiatan: "Di sana yang ditemukan hanya cerita tentang pendataannya, jadi pertanyaan ini belum terjawab.",
  variabel: "Di sana yang ditemukan hanya aturan isian satu kolom, jadi pertanyaan ini belum terjawab.",
  indikator: "Di sana yang ditemukan hanya cara membaca angka hasil hitungan, jadi pertanyaan ini belum terjawab.",
};

export const S3_CASE: CommitChallenge = {
  id: "s3-apk-sd",
  prompt:
    "Rekan dari Bappeda bertanya: Angka Partisipasi Kasar SD naik. Angka itu hasil membagi apa, dan boleh dibaca bagaimana?",
  subprompt: "Pilih keterangan yang akan kamu buka untuk menjawabnya.",
  options: [
    { id: "variabel", label: "Metadata Variabel" },
    { id: "kegiatan", label: "Metadata Kegiatan" },
    { id: "indikator", label: "Metadata Indikator" },
  ],
  correctKind: "indikator",
  whyRight:
    "Angka itu hasil hitungan dari data lain, jadi cara menghitung dan membacanya ada di metadata indikator.",
  whyWrongByOption: {
    variabel:
      "Kamu hanya menemukan aturan isian satu kolom mentah. Rekanmu masih belum tahu cara angkanya dibentuk.",
    kegiatan:
      "Kamu hanya menemukan tujuan dan jadwal pendataan. Rekanmu masih belum tahu arti angka yang naik.",
  },
};

export type InterpretationPartId = "arti" | "perubahan" | "batasan";

export interface InterpretationOption {
  readonly id: string;
  readonly text: string;
  /** Why the sentence misleads the reader; absent on the right one. */
  readonly whyWrong?: string;
}

export interface InterpretationPart {
  readonly id: InterpretationPartId;
  readonly label: string;
  readonly options: readonly InterpretationOption[];
}

export type InterpretationPicks = Partial<Record<InterpretationPartId, string>>;

export const INTERPRETATION_CASE = {
  prompt: "Susun isian Interpretasi agar pembaca tidak salah membaca angka ini.",
  subprompt: "Pilih satu kalimat di setiap bagian, lalu periksa.",
  indicator: "Cakupan Kepemilikan Akta Kelahiran Anak",
  value: "92%",
  formula: "Anak yang punya akta kelahiran, dibagi semua anak usia 0 sampai 17 tahun, dikali 100",
  whyRight:
    "Pembaca kini tahu siapa yang dihitung, apa arti kenaikannya, dan apa yang belum terlihat dari angka ini.",
} as const;

export const INTERPRETATION_PARTS: readonly InterpretationPart[] = [
  {
    id: "arti",
    label: "Arti angkanya",
    options: [
      {
        id: "jumlah",
        text: "Ada 92 anak yang sudah punya akta kelahiran.",
        whyWrong: "Lihat rumusnya: hasil pembagian dikali 100 adalah persen, bukan jumlah anak.",
      },
      { id: "per-anak", text: "Dari 100 anak, 92 sudah punya akta kelahiran." },
      {
        id: "per-penduduk",
        text: "Dari 100 penduduk, 92 sudah punya akta kelahiran.",
        whyWrong: "Lihat pembaginya: siapa saja yang masuk hitungan?",
      },
    ],
  },
  {
    id: "perubahan",
    label: "Arti kenaikannya",
    options: [
      {
        id: "kelahiran",
        text: "Bila naik, makin banyak bayi yang lahir.",
        whyWrong: "Banyaknya kelahiran tidak dihitung di rumus ini. Yang dihitung kepemilikan aktanya.",
      },
      {
        id: "kecepatan",
        text: "Bila naik, makin cepat akta diterbitkan.",
        whyWrong: "Rumusnya tidak memuat lama pengurusan, jadi angka ini tidak bisa menjawab soal kecepatan.",
      },
      { id: "bagian", text: "Bila naik, makin besar bagian anak yang punya akta." },
    ],
  },
  {
    id: "batasan",
    label: "Batas bacanya",
    options: [
      { id: "wilayah", text: "Angka ini belum menunjukkan kecamatan mana yang tertinggal." },
      {
        id: "merata",
        text: "Angka ini berarti semua kecamatan sudah di atas 90%.",
        whyWrong: "Satu angka kabupaten bisa menutupi kecamatan yang jauh lebih rendah.",
      },
      {
        id: "tahun",
        text: "Angka ini tidak bisa dibandingkan dengan tahun lalu.",
        whyWrong: "Selama rumusnya sama, angka dua tahun justru bisa dibandingkan.",
      },
    ],
  },
];

/** The parts whose picked sentence would mislead a reader, in the order they are shown. */
export function findMisleadingParts(picks: InterpretationPicks): readonly InterpretationPart[] {
  return INTERPRETATION_PARTS.filter(
    (part) => part.options.find((option) => option.id === picks[part.id])?.whyWrong !== undefined
  );
}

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
    label: `Belum tepat. ${SORT_CONSEQUENCE[targetSlot]}`,
    showWhy: false,
    whyText: "",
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
    label: `Belum tepat. ${challenge.whyWrongByOption[selected]}`,
    showWhy: false,
    whyText: "",
    primaryAction: "retry",
  };
}
