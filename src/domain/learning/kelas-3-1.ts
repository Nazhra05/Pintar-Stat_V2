import { shuffled } from "./practice-queue";

export type ChartKind = "bar" | "line" | "pie";

export type ChartQuestionId = "trend" | "regions" | "budget";

export interface ChartDataPoint {
  readonly label: string;
  readonly shortLabel?: string;
  readonly value: number;
}

export interface ExplorerChartSpec {
  readonly kind: ChartKind;
  readonly buttonLabel: string;
  readonly chartTitle: string;
  readonly unitLabel: string;
  readonly year: string;
  readonly source: string;
  readonly caption: string;
  readonly points: readonly ChartDataPoint[];
}

export interface ChartChoiceOption {
  readonly kind: ChartKind;
  readonly label: string;
}

export interface ChartChoiceQuestion {
  readonly id: ChartQuestionId;
  readonly prompt: string;
  readonly subprompt: string;
  readonly correct: ChartKind;
  readonly rightWhy: string;
  readonly wrongWhy: Partial<Record<ChartKind, string>>;
  readonly nextCtaLabel: string;
}

export interface BudgetRow {
  readonly label: string;
  readonly percent: number;
  readonly color: string;
}

export interface PieArcSegment {
  readonly label: string;
  readonly value: number;
  readonly startAngle: number;
  readonly endAngle: number;
}

export interface ChartChoiceEvaluation {
  readonly isRight: boolean;
  readonly attempts: number;
  readonly locked: boolean;
  readonly showWhy: boolean;
  readonly feedbackLabel: string;
  readonly whyText?: string;
}

export const KELAS_3_1_TOTAL_STEPS = 4;

export const BUDGET_META = {
  title: "Alokasi Belanja Daerah Solok Selatan",
  year: "2025",
  unit: "%",
  source: "BPKD Solok Selatan",
} as const;

export const CHART_CHOICE_OPTIONS: readonly ChartChoiceOption[] = [
  { kind: "bar", label: "Grafik batang" },
  { kind: "line", label: "Grafik garis" },
  { kind: "pie", label: "Grafik lingkaran" },
];

export const EXPLORER_CHARTS: readonly ExplorerChartSpec[] = [
  {
    kind: "bar",
    buttonLabel: "Batang",
    chartTitle: "Kelompok tani aktif menurut kecamatan",
    unitLabel: "kelompok",
    year: "2025",
    source: "Dinas Pertanian Solok Selatan",
    caption:
      "Grafik batang paling mudah dipakai untuk membandingkan besar angka antar wilayah atau kategori.",
    points: [
      { label: "Sangir", value: 42 },
      { label: "Sungai Pagu", value: 35 },
      { label: "Pauh Duo", value: 29 },
      { label: "Sangir Jujuan", value: 24 },
      { label: "Koto Parik Gadang Diateh", shortLabel: "Koto Parik G.D.", value: 21 },
      { label: "Sangir Batang Hari", shortLabel: "Sangir Batang H.", value: 18 },
      { label: "Sangir Balai Janggo", shortLabel: "Sangir Balai J.", value: 14 },
    ],
  },
  {
    kind: "line",
    buttonLabel: "Garis",
    chartTitle: "Kunjungan layanan publik per bulan",
    unitLabel: "kunjungan",
    year: "2025",
    source: "Dinas Kominfo Solok Selatan",
    caption:
      "Grafik garis paling mudah dipakai untuk melihat pola naik, turun, atau stabil dari waktu ke waktu.",
    points: [
      { label: "Jan", value: 180 },
      { label: "Feb", value: 195 },
      { label: "Mar", value: 175 },
      { label: "Apr", value: 220 },
      { label: "Mei", value: 245 },
      { label: "Jun", value: 235 },
      { label: "Jul", value: 260 },
      { label: "Agu", value: 280 },
      { label: "Sep", value: 270 },
      { label: "Okt", value: 305 },
      { label: "Nov", value: 320 },
      { label: "Des", value: 350 },
    ],
  },
  {
    kind: "pie",
    buttonLabel: "Lingkaran",
    chartTitle: "Porsi jenis layanan Puskesmas",
    unitLabel: "%",
    year: "2025",
    source: "Dinas Kesehatan Solok Selatan",
    caption:
      "Grafik lingkaran paling mudah dipakai untuk melihat porsi tiap bagian dari satu keseluruhan 100%.",
    points: [
      { label: "Rawat jalan", value: 60 },
      { label: "Layanan KIA", value: 25 },
      { label: "Imunisasi", value: 15 },
    ],
  },
];

export const BUDGET_ROWS: readonly BudgetRow[] = [
  { label: "Pendidikan", percent: 55, color: "#0073a8" },
  { label: "Kesehatan", percent: 30, color: "#f59e0b" },
  { label: "Infrastruktur", percent: 15, color: "#009fe3" },
];

export const CHART_QUESTIONS: readonly ChartChoiceQuestion[] = [
  {
    id: "trend",
    prompt:
      "Kepala Puskesmas ingin memantau perkembangan jumlah pasien setiap bulan sepanjang 2025, dari Januari sampai Desember. Jenis grafik mana yang paling tepat?",
    subprompt: "Pilih satu jenis grafik yang paling sesuai dengan pertanyaan pimpinan.",
    correct: "line",
    rightWhy:
      "Garis menghubungkan angka dari Januari hingga Desember secara berurutan, jadi kenaikan atau penurunan langsung terlihat dalam sekali pandang.",
    wrongWhy: {
      bar: "Untuk dua belas bulan berurutan, mata harus melompat dari ujung satu batang ke batang berikutnya sehingga arah perubahannya terasa terputus.",
      pie: "Dua belas bulan akan terpecah menjadi potongan tanpa urutan waktu yang jelas, sehingga arah perubahannya sulit dibaca.",
    },
    nextCtaLabel: "Lanjut",
  },
  {
    id: "regions",
    prompt:
      "Dinas Pendidikan mendata jumlah ruang kelas rusak di 7 kecamatan Solok Selatan tahun 2025 untuk menentukan prioritas perbaikan. Grafik mana yang paling tepat?",
    subprompt: "Pilih satu jenis grafik yang paling sesuai dengan kebutuhan tersebut.",
    correct: "bar",
    rightWhy:
      "Panjang batang yang berjajar membuat selisih jumlah ruang kelas rusak di 7 kecamatan langsung terlihat dan mudah diurutkan.",
    wrongWhy: {
      line: "Ketujuh kecamatan bukan urutan waktu, jadi garis penghubung memberi kesan seolah angka satu kecamatan berubah menjadi kecamatan berikutnya.",
      pie: "Tujuh potongan lingkaran sulit dibaca selisih besarnya secara cepat, terutama saat beberapa kecamatan punya angka berdekatan.",
    },
    nextCtaLabel: "Lanjut",
  },
  {
    id: "budget",
    prompt:
      "Satu kasus lagi dari alokasi belanja daerah 2025. Jenis grafik mana yang paling jelas menampilkan pembagian tiga pos anggaran ini?",
    subprompt: "Pilih satu jenis grafik yang paling sesuai dengan pertanyaan tersebut.",
    correct: "pie",
    rightWhy:
      "Lingkaran mewakili satu keseluruhan 100%. Tiga potongan besar (55%, 30%, dan 15%) langsung menunjukkan pembagian tiap sektor dalam sekali lihat.",
    wrongWhy: {
      bar: "Tinggi batang hanya menjejerkan tiap pos satu sama lain, sehingga pembaca masih harus membayangkan pembagiannya terhadap total 100%.",
      line: "Ketiga pos anggaran ini bukan urutan waktu, jadi garis penghubung tidak menggambarkan pembagian terhadap total 100%.",
    },
    nextCtaLabel: "Lihat ringkasan",
  },
];

function seededRandom(seed: number): () => number {
  let s = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0) || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return ((s ^ (s >>> 15)) >>> 0) / 4294967296;
  };
}

const QUESTION_SEED_OFFSET: Readonly<Record<ChartQuestionId, number>> = {
  trend: 3101,
  regions: 3137,
  budget: 3191,
};

export function getChartChoiceOptions(
  questionId: ChartQuestionId,
  seedOffset = 0
): readonly ChartChoiceOption[] {
  return shuffled(
    CHART_CHOICE_OPTIONS,
    seededRandom(QUESTION_SEED_OFFSET[questionId] + seedOffset)
  );
}

export function recordExplorerVisit(
  visited: readonly ChartKind[],
  chart: ChartKind
): readonly ChartKind[] {
  if (visited.includes(chart)) {
    return visited;
  }
  return [...visited, chart];
}

export function isExplorerComplete(visited: readonly ChartKind[]): boolean {
  return EXPLORER_CHARTS.every((spec) => visited.includes(spec.kind));
}

export function getChartQuestion(questionId: ChartQuestionId): ChartChoiceQuestion {
  const question = CHART_QUESTIONS.find((item) => item.id === questionId);
  if (!question) {
    throw new Error(`Unknown chart question: ${questionId}`);
  }
  return question;
}

export function evaluateChartChoice(
  questionId: ChartQuestionId,
  selected: ChartKind,
  previousAttempts: number
): ChartChoiceEvaluation {
  const question = getChartQuestion(questionId);
  const attempts = previousAttempts + 1;
  const isRight = selected === question.correct;

  if (isRight) {
    return {
      isRight: true,
      attempts,
      locked: true,
      showWhy: true,
      feedbackLabel: "Tepat!",
      whyText: question.rightWhy,
    };
  }

  return {
    isRight: false,
    attempts,
    locked: true,
    showWhy: true,
    feedbackLabel: "Belum tepat.",
    whyText: question.wrongWhy[selected],
  };
}

export function computePieArcs(
  items: readonly { readonly label: string; readonly value: number }[]
): readonly PieArcSegment[] {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (total <= 0) {
    return [];
  }

  let cursor = 0;
  return items.map((item) => {
    const startAngle = cursor;
    const sweep = (item.value / total) * 360;
    const endAngle = startAngle + sweep;
    cursor = endAngle;
    return {
      label: item.label,
      value: item.value,
      startAngle,
      endAngle,
    };
  });
}
