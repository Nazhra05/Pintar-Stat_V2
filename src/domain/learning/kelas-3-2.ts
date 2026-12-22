export interface ChartBarDatum {
  readonly id: string;
  readonly label: string;
  readonly value: number;
}

export interface AxisChartConfig {
  readonly id: string;
  readonly caption: string;
  readonly unit: string;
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
}

export interface ChoiceEvalResult {
  readonly status: "idle" | "right" | "wrong";
  readonly nextWrongAttempts: number;
  readonly feedbackLabel: string;
  readonly showWhy: boolean;
  readonly whyText: string;
}

export const TOTAL_INTERACTIVE_STEPS = 4;

export const SCREEN1_PROMPT =
  "Geser titik awal sumbu tegak dari 90% menuju 0%. Amati bagaimana tinggi kedua batang berubah.";

export const SCREEN1_BASELINE_MIN = 0;
export const SCREEN1_BASELINE_MAX = 90;
export const SCREEN1_BASELINE_START = 90;
export const SCREEN1_SNAP_BASELINES: readonly number[] = [90, 50, 0];
export const SCREEN1_CHART_MAX = 100;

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
    unit: "%",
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
    unit: "%",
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
    "Kedua grafik ini memakai data yang sama persis (82% dan 86%). Grafik mana yang menyajikan perbandingan secara jujur?",
  options: [
    { id: "chart-a", label: "Grafik A" },
    { id: "chart-b", label: "Grafik B" },
  ],
  correctOptionId: "chart-b",
  rightWhy:
    "Grafik B memulai sumbu tegak dari 0%, sehingga tinggi batang 86% dan 82% sebanding dengan nilai sebenarnya.",
  wrongWhy:
    "Periksa angka paling bawah pada sumbu tegak. Jika titik awalnya dipotong di atas nol, selisih tipis jadi tampak jauh lebih besar dari angkanya.",
};

export const SCREEN3_CHART: AxisChartConfig = {
  id: "screen3-truncated",
  caption: "Capaian Cakupan Imunisasi (%)",
  unit: "%",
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
    {
      id: "zero-value",
      label: "Mengira kedua kecamatan punya nilai 0",
    },
    {
      id: "far-gap",
      label: "Mengira perbedaan antar kecamatan sangat jauh padahal tipis",
    },
    {
      id: "missing-table",
      label: "Mengira angkanya hilang dari tabel",
    },
  ],
  correctOptionId: "far-gap",
  rightWhy:
    "Pada sumbu mulai 80, selisih 4 persen membuat batang Sungai Pagu tampak tiga kali lebih tinggi daripada Sangir sehingga pembaca mengira kesenjangannya sangat jauh.",
  wrongWhy:
    "Bayangkan kesan mata saat melihat satu batang jauh lebih tinggi dari batang sebelahnya tanpa sempat membaca angka di sumbu tegak.",
};

export const SCREEN4_CHART: AxisChartConfig = {
  id: "screen4-graduation",
  caption: "Angka Kelulusan Siswa (%)",
  unit: "%",
  baseline: 94,
  max: 100,
  ticks: [94, 97, 100],
  bars: [
    { id: "pauh-duo", label: "Pauh Duo", value: 95 },
    { id: "sangir-jujuan", label: "Sangir Jujuan", value: 98 },
  ],
};

export const SCREEN4_QUESTION: ChoiceQuestion = {
  prompt:
    "Satu kasus lagi dari angka kelulusan siswa. Apa yang perlu diperbaiki pada grafik ini sebelum masuk ke paparan pimpinan?",
  options: [
    {
      id: "remove-labels",
      label: "Hapus angka persen di atas batang",
    },
    {
      id: "raise-baseline",
      label: "Naikkan titik awal sumbu menjadi 95%",
    },
    {
      id: "start-at-zero",
      label: "Mulai sumbu tegak dari 0 agar perbandingannya proporsional",
    },
  ],
  correctOptionId: "start-at-zero",
  rightWhy:
    "Menurunkan titik awal sumbu tegak ke 0% mengembalikan perbandingan visual yang jujur, karena selisih 95% dan 98% sebenarnya sangat tipis.",
  wrongWhy:
    "Lihat kembali seberapa besar bagian batang yang terpotong di bawah angka 94%. Perbaikannya perlu membuat panjang batang sebanding dengan nilai aslinya.",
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
  return {
    status: "wrong",
    nextWrongAttempts,
    feedbackLabel: "Belum tepat.",
    showWhy: nextWrongAttempts >= 2,
    whyText: nextWrongAttempts >= 2 ? question.wrongWhy : "",
  };
}
