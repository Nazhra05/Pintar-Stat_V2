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

export const TOTAL_STEPS = 4;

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
      "Menyusun Daftar Data, Standar Data, konsep, definisi, serta menyiapkan instrumen kerja sebelum data dicatat.",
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
    id: "cek-lonjakan-nik",
    label: "Mengecek lonjakan angka dan menghapus NIK sebelum terbit",
    correctBandId: "pemeriksaan",
    rightWhy:
      "Validasi lonjakan angka dan perlindungan kerahasiaan dilakukan di Fase Proses dan Analisis sebelum data boleh dirilis.",
    wrongHint:
      "Tugas ini terjadi sesudah data masuk, tetapi sebelum data dibuka ke publik. Fokusnya memastikan isi tabel akurat dan aman.",
  },
  {
    id: "terbit-reviu-tahunan",
    label: "Menerbitkan data terbuka di portal dan mereviu tahunan",
    correctBandId: "penyebarluasan",
    rightWhy:
      "Publikasi ke portal SDI dan reviu berkala menutup rangkaian kerja di Fase Diseminasi dan Evaluasi.",
    wrongHint:
      "Aktivitas ini baru berjalan setelah data selesai diolah dan siap diakses pengguna sekaligus dinilai untuk siklus berikutnya.",
  },
  {
    id: "daftar-standar-data",
    label: "Menyusun Daftar Data dan Standar Data",
    correctBandId: "perencanaan",
    rightWhy:
      "Kesepakatan Daftar Data dan Standar Data disiapkan di awal pada Fase Identifikasi Kebutuhan sampai Pembangunan.",
    wrongHint:
      "Langkah ini menjadi fondasi sebelum satu pun formulir diisi atau angka dikumpulkan dari lapangan.",
  },
  {
    id: "kompromin-puskesmas",
    label: "Mengumpulkan catatan rutin Puskesmas (Kompromin)",
    correctBandId: "pengumpulan",
    rightWhy:
      "Menghimpun catatan administrasi rutin dari unit layanan adalah inti kerja Fase Pengumpulan.",
    wrongHint:
      "Kegiatan ini berfokus pada mengambil data mentah dari sumber layanan sesuai rancangan yang sudah disiapkan.",
  },
] as const;

export const S3_QUESTION: ExplicitQuestion = {
  prompt: "Mengapa BPS dan OPD memakai GSBPM bersama empat tahapan SDI?",
  subprompt: "Pilih satu alasan yang paling tepat.",
  correctOptionId: "peta-baku",
  rightWhy:
    "GSBPM menghubungkan standar data, metadata, serta kendali kualitas secara berurutan dari perencanaan sampai evaluasi, sehingga selaras dengan keempat tahapan SDI.",
  options: [
    {
      id: "ganti-rumus",
      label: "Untuk mengganti rumus Excel agar laporan tahunan otomatis terhitung",
      whyText:
        "GSBPM bukan perangkat pengolah angka otomatis, melainkan kerangka alur kerja agar setiap tahap pengelolaan data terdokumentasi dengan jelas.",
    },
    {
      id: "peta-baku",
      label:
        "Sebagai peta kerja baku dari perencanaan sampai evaluasi agar standar, metadata, dan kualitas terhubung di setiap tahap",
      whyText:
        "Peta ini menjaga standar, metadata, dan kualitas tetap konsisten sejak perencanaan hingga data diterbitkan dan ditinjau ulang.",
    },
    {
      id: "sensus-bps",
      label: "Karena GSBPM hanya berlaku bagi sensus nasional yang dijalankan BPS",
      whyText:
        "OPD juga memakai kerangka ini karena tahapan SDI selaras dengan seluruh fase GSBPM untuk statistik sektoral.",
    },
    {
      id: "hafal-kode",
      label:
        "Agar seluruh staf OPD wajib menghafal kode subproses sebelum mengelola data",
      whyText:
        "Bagi pengelola data OPD, yang dibutuhkan adalah memahami alur besar dan keterkaitan tiap tahap, bukan menghafal deretan kode.",
    },
  ],
} as const;

export const S4_QUESTION: ExplicitQuestion = {
  prompt:
    "Setelah data tahunan terbit di Portal SDI bulan September, fase GSBPM mana yang menutup siklus agar data tahun berikutnya lebih baik?",
  subprompt: "Pilih satu fase penutup siklus.",
  correctOptionId: "evaluasi",
  rightWhy:
    "Fase 8: Evaluasi menghimpun masukan dari pelaksanaan tahun ini dan merumuskan rencana perbaikan agar siklus tahun berikutnya lebih tajam.",
  options: [
    {
      id: "identifikasi",
      label: "Fase 1: Identifikasi Kebutuhan",
      whyText:
        "Fase ini membuka siklus baru di awal kerja untuk merumuskan kebutuhan data, bukan menutup dan menilai hasil yang baru saja terbit.",
    },
    {
      id: "pengumpulan",
      label: "Fase 4: Pengumpulan",
      whyText:
        "Pengambilan data sudah lama selesai sebelum rilis September, sehingga tidak dipakai untuk meninjau mutu keseluruhan proses.",
    },
    {
      id: "evaluasi",
      label: "Fase 8: Evaluasi",
      whyText:
        "Fase terakhir ini mengumpulkan masukan dan menyusun rencana aksi perbaikan sebelum kembali ke perencanaan berikutnya.",
    },
    {
      id: "analisis",
      label: "Fase 6: Analisis",
      whyText:
        "Analisis dilakukan sebelum data dipublikasikan agar isi output valid dan aman, bukan sesudah rilis untuk memperbaiki siklus tahun depan.",
    },
  ],
} as const;

export const SUMMARY_CARD = {
  conceptTitle: "Peta Besar Proses Bisnis Statistik (GSBPM)",
  ruleText:
    "Delapan fase GSBPM memetakan perjalanan data dari identifikasi kebutuhan hingga evaluasi dan selaras dengan empat tahapan Satu Data Indonesia.",
  conceptNote:
    "Anda sudah menyambungkan seluruh keterampilan OPD ke dalam peta delapan fase GSBPM dari perencanaan sampai evaluasi tahunan.",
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
    showWhy: nextWrongAttempts >= 2,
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
    showWhy: nextWrongAttempts >= 2,
    whyText: chosenOption?.whyText ?? "",
    nextWrongAttempts,
  };
}
