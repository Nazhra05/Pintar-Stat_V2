import { seededRandom, shuffled } from "./practice-queue";

export interface ChartBarDatum {
  readonly id: string;
  readonly label: string;
  readonly value: number;
}

export interface AxisChartConfig {
  readonly id: string;
  readonly caption: string;
  readonly topicTitle?: string;
  readonly unit: string;
  readonly year: string;
  readonly source: string;
  readonly baseline: number;
  readonly max: number;
  readonly ticks: readonly number[];
  readonly bars: readonly ChartBarDatum[];
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export interface ChoiceQuestion {
  readonly prompt: string;
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
  readonly rightWhy: string;
  readonly wrongWhy: string;
  readonly wrongWhyByOption?: Partial<Record<string, string>>;
}

export interface ChoiceEvalResult {
  readonly status: "idle" | "right" | "wrong";
  readonly nextWrongAttempts: number;
  readonly feedbackLabel: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export interface SummaryBarRect {
  readonly y: number;
  readonly height: number;
}

export const TOTAL_INTERACTIVE_STEPS = 4;

export const SCREEN1_PROMPT =
  "Geser titik awal sumbu tegak dari 90% menuju 0%. Amati bagaimana tinggi kedua batang berubah.";

export const SCREEN1_BASELINE_MIN = 0;
export const SCREEN1_BASELINE_MAX = 90;
export const SCREEN1_BASELINE_START = 90;
export const SCREEN1_SNAP_BASELINES: readonly number[] = [90, 50, 0];
export const SCREEN1_CHART_MAX = 100;

export const SCREEN1_META = {
  title: "Cakupan Imunisasi (%)",
  year: "2025",
  source: "Dinas Kesehatan Solok Selatan",
} as const;

export const SCREEN1_DATA: readonly ChartBarDatum[] = [
  { id: "sangir", label: "Sangir", value: 92 },
  { id: "sungai-pagu", label: "Sungai Pagu", value: 96 },
];

export const SCREEN1_DONE_FEEDBACK =
  "Titik awal sumbu sudah di 0%. Tinggi kedua batang kini sebanding dengan angkanya.";

export const SCREEN2_CHARTS: readonly AxisChartConfig[] = [
  {
    id: "chart-a",
    caption: "Grafik A",
    topicTitle: "Cakupan Imunisasi Dasar (%)",
    unit: "%",
    year: "2025",
    source: "Dinas Kesehatan Solok Selatan",
    baseline: 80,
    max: 90,
    ticks: [80, 85, 90],
    bars: [
      { id: "sangir", label: "Sangir", value: 82 },
      { id: "sungai-pagu", label: "Sungai Pagu", value: 86 },
    ],
  },
  {
    id: "chart-b",
    caption: "Grafik B",
    topicTitle: "Cakupan Imunisasi Dasar (%)",
    unit: "%",
    year: "2025",
    source: "Dinas Kesehatan Solok Selatan",
    baseline: 0,
    max: 100,
    ticks: [0, 50, 100],
    bars: [
      { id: "sangir", label: "Sangir", value: 82 },
      { id: "sungai-pagu", label: "Sungai Pagu", value: 86 },
    ],
  },
];

export const SCREEN2_QUESTION: ChoiceQuestion = {
  prompt:
    "Kedua grafik ini memakai data yang sama persis (82% dan 86%). Grafik mana yang jujur, dan apa alasanmu?",
  options: [
    { id: "chart-a", label: "Grafik A" },
    { id: "chart-b", label: "Grafik B" },
  ],
  correctOptionId: "chart-b",
  rightWhy:
    "Grafik dengan sumbu mulai 0% membuat tinggi batang 86% dan 82% sebanding dengan nilai sebenarnya.",
  wrongWhy:
    "Periksa angka paling bawah pada sumbu tegak grafik ini. Karena titik awalnya dipotong di 80%, selisih tipis tampak jauh lebih besar dari angkanya.",
};

export const SCREEN2_REASONS: readonly (ChoiceOption & { readonly whyWrong?: string })[] = [
  {
    id: "stands-out",
    label: "Selisih keduanya paling mudah terlihat",
    whyWrong:
      "Kalau tujuannya membuat selisih menonjol, sumbu yang dipotong akan selalu menang. Pembaca lalu salah menaksir jaraknya.",
  },
  { id: "proportional", label: "Tinggi batang sesuai dengan angkanya" },
  {
    id: "labelled",
    label: "Setiap batang sudah diberi angka",
    whyWrong: "Kedua grafik sama-sama bisa diberi angka. Angka di batang tidak mengubah kesan dari tingginya.",
  },
];

/** Screen 2 asks for the chart and the reason; a wrong chart is explained first. */
export function evaluateScreen2(
  chartId: string | null,
  reasonId: string | null,
  wrongAttempts: number
): ChoiceEvalResult {
  if (!chartId || !reasonId) return evaluateChoice(SCREEN2_QUESTION, null, wrongAttempts);
  const chartResult = evaluateChoice(SCREEN2_QUESTION, chartId, wrongAttempts);
  const whyWrong = SCREEN2_REASONS.find((reason) => reason.id === reasonId)?.whyWrong;
  if (chartResult.status !== "right" || !whyWrong) return chartResult;
  return {
    status: "wrong",
    nextWrongAttempts: wrongAttempts + 1,
    feedbackLabel: "Belum tepat.",
    showWhy: true,
    whyText: whyWrong,
  };
}

export const SCREEN3_CHART: AxisChartConfig = {
  id: "screen3-truncated",
  caption: "Capaian Cakupan Imunisasi (%)",
  unit: "%",
  year: "2025",
  source: "Dinas Kesehatan Solok Selatan",
  baseline: 80,
  max: 90,
  ticks: [80, 85, 90],
  bars: [
    { id: "sangir", label: "Sangir", value: 82 },
    { id: "sungai-pagu", label: "Sungai Pagu", value: 86 },
  ],
};

export const SCREEN3_QUESTION: ChoiceQuestion = {
  prompt:
    "Pimpinan hanya melihat sekilas grafik batang yang sumbu tegaknya dimulai dari 80 (bukan 0). Kesimpulan keliru apa yang paling mungkin muncul?",
  options: [
    { id: "target-met", label: "Mengira Sungai Pagu sudah mencapai 100%" },
    { id: "far-gap", label: "Mengira Sungai Pagu jauh mengungguli Sangir" },
    { id: "same", label: "Mengira capaian kedua kecamatan hampir sama" },
  ],
  correctOptionId: "far-gap",
  rightWhy:
    "Di gambar, batang Sungai Pagu tiga kali setinggi Sangir, padahal angkanya hanya 86% dan 82%. Pembaca mengira kesenjangannya sangat jauh.",
  wrongWhy:
    "Bandingkan tinggi kedua batang satu sama lain, lalu bandingkan dengan angkanya.",
  wrongWhyByOption: {
    "target-met":
      "Angka paling atas di sumbu hanya 90%, dan batang Sungai Pagu belum mencapainya. Lihat apa yang terjadi di antara dua batang.",
    same: "Di gambar, tinggi kedua batang sangat berbeda. Pembaca sekilas tidak akan melihatnya sama.",
  },
};

export const SCREEN4_CHART: AxisChartConfig = {
  id: "screen4-rice-production",
  caption: "Produksi Padi Kecamatan (ton)",
  unit: " ton",
  year: "2025",
  source: "Dinas Pertanian Solok Selatan",
  baseline: 400,
  max: 440,
  ticks: [400, 420, 440],
  bars: [
    { id: "pauh-duo", label: "Pauh Duo", value: 408 },
    { id: "sangir-jujuan", label: "Sangir Jujuan", value: 424 },
  ],
};

export const SCREEN4_QUESTION: ChoiceQuestion = {
  prompt:
    "Satu kasus lagi dari produksi padi. Apakah grafik ini sudah layak masuk paparan pimpinan, atau ada yang perlu diperbaiki?",
  options: [
    {
      id: "already-honest",
      label: "Sudah jujur karena setiap batang mencantumkan angka dan satuan ton",
    },
    {
      id: "tighter-ticks",
      label: "Perkecil jarak angka sumbu menjadi tiap 5 ton agar lebih rinci",
    },
    {
      id: "start-at-zero",
      label: "Mulai sumbu tegak dari 0 agar perbandingannya proporsional",
    },
  ],
  correctOptionId: "start-at-zero",
  rightWhy:
    "Aturan sumbu 0 berlaku juga untuk satuan ton. Menurunkan titik awal sumbu ke 0 mengembalikan perbandingan tinggi batang 408 ton dan 424 ton yang proporsional.",
  wrongWhy:
    "Periksa angka paling bawah pada sumbu tegak. Karena dimulai dari 400 ton, batang 424 ton tampak tiga kali lebih tinggi daripada 408 ton.",
  wrongWhyByOption: {
    "already-honest":
      "Label angka memang membantu, tetapi mata pimpinan tetap membaca tinggi batang lebih dulu. Dengan sumbu mulai 400, 424 ton tampak tiga kali tinggi 408 ton.",
    "tighter-ticks":
      "Mengubah kerapatan angka sumbu tidak mengubah tinggi batang. Selama titik awalnya masih di 400 ton, selisih 16 ton tetap terlihat berlipat ganda.",
  },
};

export const SUMMARY_CONTENT = {
  conceptTitle: "Sumbu dan Interpretasi Grafik",
  ruleText:
    "Mulai sumbu tegak grafik batang dari 0 agar tinggi batang selalu sebanding dengan angkanya.",
  conceptNotePrefix:
    "Saat tadi kamu menggeser titik awal sumbu tegak dari 90% ke 0%, selisih semu langsung menghilang dan ",
  conceptNoteHighlight: "sumbu grafik",
  conceptNoteMiddle: " mendukung ",
  conceptNoteEnd: "interpretasi yang jujur.",
  conceptNote:
    "Saat tadi kamu menggeser titik awal sumbu tegak dari 90% ke 0%, selisih semu langsung menghilang sehingga sumbu grafik mendukung interpretasi yang jujur.",
} as const;

export function getShuffledOptions(
  options: readonly ChoiceOption[],
  seed: number
): readonly ChoiceOption[] {
  return shuffled(options, seededRandom(seed));
}

export function getScreen2Charts(seedOffset = 0): readonly AxisChartConfig[] {
  const ordered = shuffled(SCREEN2_CHARTS, seededRandom(3211 + seedOffset * 97));
  return ordered.map((chart, index) => ({
    ...chart,
    caption: index === 0 ? "Grafik A" : "Grafik B",
  }));
}

export function computeSummaryBarRect(
  value: number,
  baseline: number,
  max: number,
  axisBottomY: number,
  axisTopY: number
): SummaryBarRect {
  const axisSpan = axisBottomY - axisTopY;
  const pct = computeBarHeightPercent(value, baseline, max);
  const height = Number(((pct / 100) * axisSpan).toFixed(2));
  const y = Number((axisBottomY - height).toFixed(2));
  return { y, height };
}

export function clampBaseline(baseline: number): number {
  if (!Number.isFinite(baseline)) {
    return SCREEN1_BASELINE_START;
  }
  return Math.min(SCREEN1_BASELINE_MAX, Math.max(SCREEN1_BASELINE_MIN, Math.round(baseline)));
}

export function computeBarHeightPercent(value: number, baseline: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(baseline) || !Number.isFinite(max)) {
    return 0;
  }
  const span = max - baseline;
  if (span <= 0) {
    return 0;
  }
  const ratio = (value - baseline) / span;
  return Math.min(100, Math.max(0, ratio * 100));
}

export function computeAxisTicks(baseline: number, max: number): readonly number[] {
  const safeBase = Math.round(baseline);
  const safeMax = Math.round(max);
  if (safeMax <= safeBase) {
    return [safeBase];
  }
  if (safeBase === 0 && safeMax === 100) {
    return [0, 25, 50, 75, 100];
  }
  const mid = Math.round((safeBase + safeMax) / 2);
  if (mid > safeBase && mid < safeMax) {
    return [safeBase, mid, safeMax];
  }
  return [safeBase, safeMax];
}

export function computeVisualRatio(
  bars: readonly ChartBarDatum[],
  baseline: number,
  max: number
): number {
  if (bars.length < 2) {
    return 1;
  }
  const heights = bars.map((bar) => computeBarHeightPercent(bar.value, baseline, max));
  const minHeight = Math.min(...heights);
  const maxHeight = Math.max(...heights);
  if (minHeight <= 0) {
    return 1;
  }
  return Number((maxHeight / minHeight).toFixed(2));
}

export function isScreen1Complete(baseline: number): boolean {
  return clampBaseline(baseline) === SCREEN1_BASELINE_MIN;
}

export function evaluateChoice(
  question: ChoiceQuestion,
  selectedOptionId: string | null,
  wrongAttempts: number
): ChoiceEvalResult {
  if (!selectedOptionId) {
    return {
      status: "idle",
      nextWrongAttempts: wrongAttempts,
      feedbackLabel: "",
      showWhy: false,
      whyText: "",
    };
  }

  if (selectedOptionId === question.correctOptionId) {
    return {
      status: "right",
      nextWrongAttempts: wrongAttempts,
      feedbackLabel: "Tepat!",
      showWhy: true,
      whyText: question.rightWhy,
    };
  }

  const nextWrongAttempts = wrongAttempts + 1;
  const diagnosticWhy =
    question.wrongWhyByOption?.[selectedOptionId] ?? question.wrongWhy;
  return {
    status: "wrong",
    nextWrongAttempts,
    feedbackLabel: "Belum tepat.",
    showWhy: true,
    whyText: diagnosticWhy,
  };
}
