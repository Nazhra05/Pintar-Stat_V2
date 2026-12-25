export type GsbpmBandId =
  | "perencanaan"
  | "pengumpulan"
  | "pemeriksaan"
  | "penyebarluasan";

export interface GsbpmPhase {
  readonly number: number;
  readonly name: string;
}

export interface GsbpmBand {
  readonly id: GsbpmBandId;
  readonly sdiLabel: string;
  readonly slotLabel: string;
  readonly phaseRange: string;
  readonly accent: string;
  readonly soft: string;
  readonly border: string;
  readonly phases: readonly GsbpmPhase[];
  readonly skillTieIn: string;
}

export interface PlacementTask {
  readonly id: string;
  readonly label: string;
  readonly correctBandId: GsbpmBandId;
  readonly rightWhy: string;
  readonly wrongHint: string;
}

export interface ExplicitOption {
  readonly id: string;
  readonly label: string;
  readonly whyText: string;
}

export interface ExplicitQuestion {
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly ExplicitOption[];
  readonly correctOptionId: string;
  readonly rightWhy: string;
}

export interface EvaluationResult {
  readonly isCorrect: boolean;
  readonly label: "Tepat!" | "Belum tepat.";
  readonly showWhy: boolean;
  readonly whyText: string;
  readonly nextWrongAttempts: number;
}

export const TOTAL_STEPS = 7;

export const GSBPM_BANDS: readonly GsbpmBand[] = [
  {
    id: "perencanaan",
    sdiLabel: "Perencanaan",
    slotLabel: "Perencanaan",
    phaseRange: "Fase 1–3",
    accent: "#2563EB",
    soft: "#EFF6FF",
    border: "#BFDBFE",
    phases: [
      { number: 1, name: "Identifikasi Kebutuhan" },
      { number: 2, name: "Perancangan" },
      { number: 3, name: "Pembangunan" },
    ],
    skillTieIn:
      "Menyusun Daftar Data dan Standar Data. Pembangunan di sini berarti menyiapkan formulir dan aplikasinya, bukan mendirikan bangunan.",
  },
  {
    id: "pengumpulan",
    sdiLabel: "Pengumpulan",
    slotLabel: "Pengumpulan",
    phaseRange: "Fase 4",
    accent: "#009FE3",
    soft: "#EBF8FE",
    border: "#BAE6FD",
    phases: [{ number: 4, name: "Pengumpulan" }],
    skillTieIn:
      "Menjalankan pencatatan rutin (Kompromin) serta survei di lapangan atau unit layanan sesuai rancangan.",
  },
  {
    id: "pemeriksaan",
    sdiLabel: "Pemeriksaan",
    slotLabel: "Pemeriksaan",
    phaseRange: "Fase 5–6",
    accent: "#36B9A0",
    soft: "#ECFAF7",
    border: "#A7E6D8",
    phases: [
      { number: 5, name: "Proses" },
      { number: 6, name: "Analisis" },
    ],
    skillTieIn:
      "Merapikan tabel, mengecek akurasi dan lonjakan angka, serta menjaga kerahasiaan data sebelum dirilis.",
  },
  {
    id: "penyebarluasan",
    sdiLabel: "Penyebarluasan",
    slotLabel: "Penyebarluasan & Evaluasi",
    phaseRange: "Fase 7–8",
    accent: "#5869E8",
    soft: "#EEF0FD",
    border: "#C7CEFA",
    phases: [
      { number: 7, name: "Diseminasi" },
      { number: 8, name: "Evaluasi" },
    ],
    skillTieIn:
      "Menerbitkan data terbuka di portal SDI, membantu pengguna memahami data, dan melakukan reviu tahunan.",
  },
] as const;

export const GSBPM_TOTAL_PHASES = GSBPM_BANDS.reduce(
  (sum, band) => sum + band.phases.length,
  0
);

export const S2_TASKS: readonly PlacementTask[] = [
  {
    id: "telepon-puskesmas",
    label: "Menelepon Puskesmas karena kunjungannya naik tiga kali lipat",
    correctBandId: "pemeriksaan",
    rightWhy: "Angka yang janggal ditanyakan dulu ke sumbernya sebelum datanya dibuka.",
    wrongHint: "Angkanya sudah masuk, tetapi belum boleh dibaca orang luar.",
  },
  {
    id: "jawab-kecamatan",
    label: "Menjawab pertanyaan camat tentang tabel yang sudah terbit",
    correctBandId: "penyebarluasan",
    rightWhy: "Membantu orang memahami data adalah bagian dari menyebarkannya.",
    wrongHint: "Tabelnya sudah dibaca orang lain. Tahap apa yang sedang berjalan?",
  },
  {
    id: "sepakat-lansia",
    label: "Menyepakati mulai umur berapa seseorang dihitung lansia",
    correctBandId: "perencanaan",
    rightWhy: "Definisi harus disepakati lebih dulu, supaya semua petugas menghitung orang yang sama.",
    wrongHint: "Kalau baru disepakati setelah petugas turun, catatan mereka sudah telanjur berbeda.",
  },
  {
    id: "minta-rekap",
    label: "Meminta rekap bulan ini dari semua Puskesmas",
    correctBandId: "pengumpulan",
    rightWhy: "Rekap itu catatan rutin yang sudah ada. Mengambilnya termasuk mengumpulkan data (Kompromin).",
    wrongHint: "Angkanya belum ada di mejamu. Apa yang sedang kamu lakukan?",
  },
] as const;

export const S3_QUESTION: ExplicitQuestion = {
  prompt:
    "Data sudah terbit. Kamu mencatat apa yang membingungkan pembaca, supaya tahun depan formulirnya lebih baik. Fase mana yang sedang kamu jalankan?",
  subprompt: "Pilih satu fase.",
  correctOptionId: "evaluasi",
  rightWhy:
    "Evaluasi melihat kembali seluruh pekerjaan tahun ini. Hasilnya menjadi bahan untuk merencanakan tahun berikutnya.",
  options: [
    { id: "analisis", label: "Analisis", whyText: "Analisis membaca angkanya sebelum terbit. Yang kamu catat sekarang adalah pengalaman pembacanya." },
    { id: "diseminasi", label: "Diseminasi", whyText: "Diseminasi membuat datanya sampai ke pembaca. Itu sudah selesai." },
    { id: "evaluasi", label: "Evaluasi", whyText: "" },
    { id: "perancangan", label: "Perancangan", whyText: "Formulir baru memang akan dirancang, tetapi catatanmu ini baru bahannya." },
  ],
};

export interface CaseTable {
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
  readonly caption: string;
}

/** The last case: one request, from choosing the data to the decision before sending. Invented figures. */
export const CASE_TABLE: CaseTable = {
  caption: "Penerima Bantuan Pangan menurut Kecamatan, 2025. Sumber: Dinas Sosial.",
  head: ["Kecamatan", "2024", "2025"],
  rows: [
    ["Sangir", "402", "415"],
    ["Sungai Pagu", "377", "368"],
    ["Pauh Duo", "131", "1.290"],
    ["Koto Parik Gadang Diateh", "254", "261"],
  ],
};

export interface CaseQuestion extends ExplicitQuestion {
  readonly showTable: boolean;
}

export const CASE_QUESTIONS: readonly CaseQuestion[] = [
  {
    prompt:
      "Bupati bertanya: “Di kecamatan mana penerima bantuan pangan paling banyak tahun 2025?” Berkas mana yang kamu buka?",
    subprompt: "Keempatnya ada di komputer Dinas Sosial.",
    showTable: false,
    correctOptionId: "rekap",
    rightWhy: "Rekap ini menjawab persis yang ditanyakan: bantuan pangan, per kecamatan, tahun 2025.",
    options: [
      { id: "daftar-nama", label: "Daftar nama dan NIK penerima bantuan pangan 2025", whyText: "Isinya data pribadi, dan kamu masih harus menghitungnya satu per satu." },
      { id: "miskin", label: "Jumlah penduduk miskin per kecamatan 2025", whyText: "Penduduk miskin belum tentu semuanya menerima bantuan pangan." },
      { id: "rekap", label: "Rekap penerima bantuan pangan per kecamatan 2025", whyText: "" },
      { id: "kabupaten", label: "Total penerima bantuan pangan se-kabupaten 2021 sampai 2025", whyText: "Tahunnya ada, tetapi kecamatannya tidak bisa dibandingkan." },
    ],
  },
  {
    prompt: "Ini rekapnya. Baris mana yang harus kamu tanyakan dulu sebelum menjawab?",
    subprompt: "Bandingkan dengan tahun sebelumnya.",
    showTable: true,
    correctOptionId: "pauh-duo",
    rightWhy:
      "Dari 131 menjadi 1.290 hampir sepuluh kali lipat, sedangkan kecamatan lain hampir tetap. Bisa jadi salah ketik, bisa jadi benar. Kamu baru tahu setelah bertanya.",
    options: [
      { id: "sangir", label: "Sangir", whyText: "Naik 13 dari 402. Perubahan sekecil ini juga ada di kecamatan lain." },
      { id: "sungai-pagu", label: "Sungai Pagu", whyText: "Turun 9 dari 377. Turun sedikit bukan tanda ada yang keliru." },
      { id: "pauh-duo", label: "Pauh Duo", whyText: "" },
      { id: "kpgd", label: "Koto Parik Gadang Diateh", whyText: "Naik 7 dari 254. Coba cari perubahan yang jauh lebih besar." },
    ],
  },
  {
    prompt: "Seorang staf Bupati membaca tabel ini sendirian. Keterangan apa yang masih harus kamu tambahkan?",
    subprompt: "Baca judul, kepala kolom, dan sumbernya.",
    showTable: true,
    correctOptionId: "satuan",
    rightWhy:
      "Bantuan pangan bisa dihitung per orang atau per keluarga. Tanpa Satuan, 415 bisa dibaca dengan dua arti.",
    options: [
      { id: "tahun", label: "Tahun datanya", whyText: "Tahunnya sudah ada di judul dan di kepala kolom." },
      { id: "satuan", label: "Yang dihitung itu orang atau keluarga", whyText: "" },
      { id: "instansi", label: "Dinas yang membuat tabelnya", whyText: "Sumbernya sudah tertulis di bawah judul." },
      { id: "wilayah", label: "Wilayah yang dibandingkan", whyText: "Judulnya sudah menyebut kecamatan." },
    ],
  },
  {
    prompt: "Jawaban ditunggu sore ini, dan Pauh Duo belum bisa dihubungi. Apa yang kamu kirim?",
    subprompt: "Pilih yang paling bisa kamu pertanggungjawabkan.",
    showTable: true,
    correctOptionId: "catatan",
    rightWhy:
      "Pembaca mendapat jawaban tepat waktu dan tahu angka mana yang belum pasti. Setelah Pauh Duo menjawab, kamu kirim perbaikannya.",
    options: [
      { id: "ganti", label: "Tabelnya, dengan Pauh Duo diubah menjadi 129 supaya wajar", whyText: "Angka itu tebakanmu sendiri. Kalau 1.290 ternyata benar, bantuan mereka hilang dari catatan." },
      { id: "catatan", label: "Tabelnya, dengan catatan bahwa angka Pauh Duo masih diperiksa", whyText: "" },
      { id: "hapus", label: "Tabelnya tanpa baris Pauh Duo", whyText: "Pembaca akan mengira Pauh Duo tidak menerima bantuan sama sekali." },
      { id: "apa-adanya", label: "Tabelnya apa adanya, karena sumbernya sudah resmi", whyText: "Bupati akan menyebut Pauh Duo yang terbanyak, padahal kamu sendiri belum yakin." },
    ],
  },
];

export const SUMMARY_CARD = {
  conceptTitle: "Peta Besar Proses Bisnis Statistik (GSBPM)",
  ruleText:
    "Delapan fase GSBPM memetakan perjalanan data dari identifikasi kebutuhan hingga evaluasi dan selaras dengan empat tahapan Satu Data Indonesia.",
  conceptNote:
    "Tadi kamu memilih data, menemukan angka yang janggal, melengkapi keterangannya, dan memutuskan apa yang dikirim. Peta ini menunjukkan tempat setiap pekerjaan itu.",
} as const;

export function getBandById(id: GsbpmBandId): GsbpmBand | undefined {
  return GSBPM_BANDS.find((band) => band.id === id);
}

export function allBandsExplored(exploredIds: readonly GsbpmBandId[]): boolean {
  const unique = new Set(exploredIds);
  return GSBPM_BANDS.every((band) => unique.has(band.id));
}

export function getPhaseCountForBands(
  exploredIds: readonly GsbpmBandId[]
): number {
  const unique = new Set(exploredIds);
  return GSBPM_BANDS.reduce(
    (sum, band) => (unique.has(band.id) ? sum + band.phases.length : sum),
    0
  );
}

export function isValidS2TaskOrder(tasks: readonly PlacementTask[]): boolean {
  const canonicalOrder = GSBPM_BANDS.map((band) => band.id);
  const actualOrder = tasks.map((task) => task.correctBandId);
  if (actualOrder.length !== canonicalOrder.length) return false;
  return actualOrder.some((bandId, idx) => bandId !== canonicalOrder[idx]);
}

export function allTasksPlaced(
  placedByTaskId: Readonly<Record<string, GsbpmBandId>>
): boolean {
  return S2_TASKS.every((task) => placedByTaskId[task.id] === task.correctBandId);
}

export function evaluateTaskPlacement(
  taskId: string,
  targetBandId: GsbpmBandId,
  previousWrongAttempts: number
): EvaluationResult {
  const task = S2_TASKS.find((item) => item.id === taskId);
  if (!task) {
    return {
      isCorrect: false,
      label: "Belum tepat.",
      showWhy: false,
      whyText: "",
      nextWrongAttempts: previousWrongAttempts + 1,
    };
  }

  if (task.correctBandId === targetBandId) {
    return {
      isCorrect: true,
      label: "Tepat!",
      showWhy: true,
      whyText: task.rightWhy,
      nextWrongAttempts: previousWrongAttempts,
    };
  }

  const nextWrongAttempts = previousWrongAttempts + 1;
  return {
    isCorrect: false,
    label: "Belum tepat.",
    showWhy: true,
    whyText: task.wrongHint,
    nextWrongAttempts,
  };
}

export function evaluateExplicitQuestion(
  question: ExplicitQuestion,
  selectedOptionId: string,
  previousWrongAttempts: number
): EvaluationResult {
  if (selectedOptionId === question.correctOptionId) {
    return {
      isCorrect: true,
      label: "Tepat!",
      showWhy: true,
      whyText: question.rightWhy,
      nextWrongAttempts: previousWrongAttempts,
    };
  }

  const chosenOption = question.options.find(
    (option) => option.id === selectedOptionId
  );
  const nextWrongAttempts = previousWrongAttempts + 1;
  return {
    isCorrect: false,
    label: "Belum tepat.",
    showWhy: true,
    whyText: chosenOption?.whyText ?? "",
    nextWrongAttempts,
  };
}
