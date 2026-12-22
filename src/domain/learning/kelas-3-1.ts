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
      "Pimpinan ingin melihat apakah jumlah pasien Puskesmas naik atau turun dari Januari sampai Desember. Jenis grafik mana yang paling mudah dibaca?",
    subprompt: "Pilih satu jenis grafik yang paling sesuai dengan pertanyaan pimpinan.",
    correct: "line",
    rightWhy:
      "Garis menghubungkan angka dari Januari hingga Desember secara berurutan, jadi kenaikan atau penurunan langsung terlihat dalam sekali pandang.",
    wrongWhy: {
      bar: "Untuk dua belas bulan berurutan, mata harus melompat dari ujung satu batang ke batang berikutnya sehingga arah naik atau turunnya terasa terputus.",
      pie: "Dua belas bulan akan terpecah menjadi potongan tanpa urutan waktu yang jelas, sehingga arah naik atau turunnya sulit dibaca.",
    },
    nextCtaLabel: "Lanjut",
  },
  {
    id: "regions",
    prompt:
      "Pimpinan ingin membandingkan jumlah ruang kelas rusak antar 7 kecamatan di Solok Selatan. Jenis grafik mana yang paling jelas?",
    subprompt: "Pilih satu jenis grafik yang paling sesuai dengan pertanyaan pimpinan.",
    correct: "bar",
    rightWhy:
      "Panjang batang yang berjajar membuat perbedaan jumlah ruang kelas rusak antar 7 kecamatan langsung terlihat dan mudah diurutkan.",
    wrongWhy: {
      line: "Ketujuh kecamatan bukan urutan waktu, jadi garis penghubung memberi kesan seolah angka satu wilayah berubah menjadi wilayah berikutnya.",
      pie: "Tujuh potongan lingkaran sulit dibandingkan selisih besarnya secara cepat, terutama saat beberapa kecamatan punya angka berdekatan.",
    },
    nextCtaLabel: "Lanjut",
  },
  {
    id: "budget",
    prompt:
      "Satu kasus lagi dari porsi anggaran. Jenis grafik mana yang paling langsung memperlihatkan bagian masing-masing dari keseluruhan 100%?",
    subprompt: "Pilih satu jenis grafik yang paling sesuai dengan pertanyaan tersebut.",
    correct: "pie",
    rightWhy:
      "Lingkaran mewakili satu keseluruhan 100%. Tiga potongan besar (55%, 30%, dan 15%) langsung menunjukkan porsi tiap sektor dalam sekali lihat.",
    wrongWhy: {
      bar: "Tinggi batang hanya membandingkan tiap pos satu sama lain, sehingga pembaca masih harus membayangkan porsinya dari total 100%.",
      line: "Ketiga pos anggaran ini bukan urutan waktu, jadi garis penghubung tidak menggambarkan bagian dari keseluruhan 100%.",
    },
    nextCtaLabel: "Lihat ringkasan",
  },
];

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

  const showWhy = attempts >= 2;
  return {
    isRight: false,
    attempts,
    locked: true,
    showWhy,
    feedbackLabel: "Belum tepat.",
    whyText: showWhy ? question.wrongWhy[selected] : undefined,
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
