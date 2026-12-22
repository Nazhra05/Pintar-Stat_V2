export const KELAS_2_4_ID = "kelas-2-4";
export const KELAS_2_4_TOTAL_STEPS = 4;

export type SlopeViewMode = "absolute" | "percent";

export interface SlopeExplorerRow {
  readonly id: "kec-a" | "kec-b";
  readonly name: string;
  readonly previousValue: number;
  readonly currentValue: number;
  readonly tone: "sky" | "amber";
}

export const SLOPE_EXPLORER_ROWS: readonly SlopeExplorerRow[] = [
  {
    id: "kec-a",
    name: "Kecamatan A",
    previousValue: 10,
    currentValue: 20,
    tone: "sky",
  },
  {
    id: "kec-b",
    name: "Kecamatan B",
    previousValue: 100,
    currentValue: 110,
    tone: "amber",
  },
] as const;

export interface SlopeGeometryPoint {
  readonly id: "kec-a" | "kec-b";
  readonly name: string;
  readonly tone: "sky" | "amber";
  readonly previousValue: number;
  readonly currentValue: number;
  readonly delta: number;
  readonly percentChange: number;
  readonly yStart: number;
  readonly yEnd: number;
  readonly leftLabel: string;
  readonly rightLabel: string;
  readonly deltaBadge: string;
}

export function computeAbsoluteChange(previousValue: number, currentValue: number): number {
  return currentValue - previousValue;
}

export function computePercentChange(
  previousValue: number,
  currentValue: number
): number | null {
  if (previousValue === 0) return null;
  const raw = ((currentValue - previousValue) / previousValue) * 100;
  return Math.round(raw * 10) / 10;
}

export function recordSlopeView(
  viewedModes: readonly SlopeViewMode[],
  nextMode: SlopeViewMode
): readonly SlopeViewMode[] {
  if (viewedModes.includes(nextMode)) return viewedModes;
  return [...viewedModes, nextMode];
}

export function hasViewedBothSlopeModes(viewedModes: readonly SlopeViewMode[]): boolean {
  return viewedModes.includes("absolute") && viewedModes.includes("percent");
}

/**
 * Computes SVG vertical coordinates inside a 270px-tall viewport.
 * - "absolute": separates baseline levels visually (B higher than A) while
 *   guaranteeing an exact identical vertical rise for identical +10 deltas.
 * - "percent": anchors both series at 0% on the left so growth rate slopes
 *   diverge proportionally to their percentage change.
 */
export function computeSlopeGeometry(
  rows: readonly SlopeExplorerRow[],
  mode: SlopeViewMode
): readonly SlopeGeometryPoint[] {
  const maxPercent = Math.max(
    1,
    ...rows.map((row) => Math.abs(computePercentChange(row.previousValue, row.currentValue) ?? 0))
  );
  const absRisePx = 56;
  const percentBaselineY = 204;
  const percentSpanPx = 148;

  return rows.map((row) => {
    const delta = computeAbsoluteChange(row.previousValue, row.currentValue);
    const percentChange = computePercentChange(row.previousValue, row.currentValue) ?? 0;

    if (mode === "absolute") {
      const yStart = row.id === "kec-b" ? 114 : 204;
      const yEnd = yStart - absRisePx;
      return {
        id: row.id,
        name: row.name,
        tone: row.tone,
        previousValue: row.previousValue,
        currentValue: row.currentValue,
        delta,
        percentChange,
        yStart,
        yEnd,
        leftLabel: `${row.previousValue}`,
        rightLabel: `${row.currentValue}`,
        deltaBadge: `+${delta}`,
      };
    }

    const yStart = percentBaselineY;
    const yEnd = percentBaselineY - (percentChange / maxPercent) * percentSpanPx;
    return {
      id: row.id,
      name: row.name,
      tone: row.tone,
      previousValue: row.previousValue,
      currentValue: row.currentValue,
      delta,
      percentChange,
      yStart,
      yEnd,
      leftLabel: "0%",
      rightLabel: `+${percentChange}%`,
      deltaBadge: `+${percentChange}%`,
    };
  });
}

export interface TwoYearVisitRow {
  readonly id: "sangir" | "pauh-duo";
  readonly name: string;
  readonly previousValue: number;
  readonly currentValue: number;
}

export const VISIT_COMPARISON_ROWS: readonly TwoYearVisitRow[] = [
  { id: "sangir", name: "Sangir", previousValue: 200, currentValue: 250 },
  { id: "pauh-duo", name: "Pauh Duo", previousValue: 20, currentValue: 40 },
] as const;

export const HARVEST_DROP_CASE = {
  commodity: "Panen jagung",
  previousValue: 80,
  currentValue: 60,
  unit: "ton",
} as const;

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export interface ChoiceQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly choices: readonly ChoiceOption[];
  readonly correctId: string;
  readonly wrongWhy: string;
  readonly rightWhy: string;
}

export const ABSOLUTE_CHANGE_QUESTION: ChoiceQuestion = {
  id: "absolute-change",
  prompt:
    "Dari dua kecamatan ini, mana yang mengalami pertambahan jumlah kunjungan lebih banyak?",
  choices: [
    { id: "sangir-50", label: "Sangir (bertambah 50)" },
    { id: "pauh-duo-20", label: "Pauh Duo (bertambah 20)" },
    { id: "same", label: "Keduanya sama banyak" },
  ],
  correctId: "sangir-50",
  wrongWhy:
    "Untuk mengetahui tambahan jumlah kunjungan, bandingkan selisih angka tahun ini dikurangi tahun lalu pada masing-masing kecamatan.",
  rightWhy:
    "Selisih Sangir adalah 250 dikurangi 200 (bertambah 50), sedangkan Pauh Duo adalah 40 dikurangi 20 (bertambah 20). Jika yang ditanya adalah jumlah orang atau kunjungan, gunakan selisihnya.",
};

export const RELATIVE_GROWTH_QUESTION: ChoiceQuestion = {
  id: "relative-growth",
  prompt:
    "Sekarang lihat laju perubahannya. Kecamatan mana yang pertumbuhannya lebih cepat dibanding kondisi awalnya sendiri?",
  choices: [
    { id: "pauh-duo-100", label: "Pauh Duo (naik 100%)" },
    { id: "sangir-25", label: "Sangir (naik 25%)" },
    { id: "cannot-compare", label: "Tidak bisa dibandingkan" },
  ],
  correctId: "pauh-duo-100",
  wrongWhy:
    "Untuk membaca laju pertumbuhan, bandingkan besarnya tambahan dengan angka awal tahun lalu pada tiap kecamatan. Tambahan kecil dari titik awal yang kecil bisa terasa jauh lebih besar secara porsi.",
  rightWhy:
    "Pauh Duo bertambah 20 dari awal 20, jadi porsi naiknya 100% (dua kali lipat). Sangir bertambah 50 dari awal 200, yaitu naik 25%. Persentase membuat laju kedua wilayah bisa dibandingkan secara adil.",
};

export const HARVEST_DROP_QUESTION: ChoiceQuestion = {
  id: "harvest-drop",
  prompt:
    "Satu kasus lagi dari data panen. Kalimat laporan mana yang paling lengkap dan tidak menyesatkan pimpinan?",
  choices: [
    { id: "both-change-percent", label: "Turun 20 ton (25%) dibanding tahun lalu" },
    { id: "percent-only", label: "Turun 20%" },
    { id: "value-only", label: "Berubah menjadi 60 ton saja" },
  ],
  correctId: "both-change-percent",
  wrongWhy:
    "Pimpinan membutuhkan dua gambaran sekaligus agar tidak salah menilai skala masalah: berapa besar perubahan fisiknya dan seberapa besar porsinya dari capaian tahun lalu. Pastikan juga angka persen dihitung dari tahun lalu.",
  rightWhy:
    "Penurunan dari 80 ton ke 60 ton adalah turun 20 ton, atau turun 25% dari 80 ton. Menulis selisih bersama persentase dan tahun pembanding menjaga laporan tetap akurat dan mudah ditindaklanjuti.",
};

export type ChoiceStatus = "idle" | "wrong" | "right";

export interface ChoiceStepState {
  readonly selectedId: string | null;
  readonly status: ChoiceStatus;
  readonly attempts: number;
  readonly whyOpen: boolean;
}

export function createInitialChoiceState(): ChoiceStepState {
  return {
    selectedId: null,
    status: "idle",
    attempts: 0,
    whyOpen: false,
  };
}

export function selectChoice(state: ChoiceStepState, choiceId: string): ChoiceStepState {
  if (state.status !== "idle") return state;
  return {
    ...state,
    selectedId: choiceId,
  };
}

export function submitChoice(
  state: ChoiceStepState,
  question: ChoiceQuestion
): ChoiceStepState {
  if (state.status !== "idle" || state.selectedId === null) return state;
  const isCorrect = state.selectedId === question.correctId;
  return {
    ...state,
    status: isCorrect ? "right" : "wrong",
    attempts: state.attempts + 1,
    whyOpen: false,
  };
}

export function retryChoice(state: ChoiceStepState): ChoiceStepState {
  if (state.status !== "wrong") return state;
  return {
    ...state,
    selectedId: null,
    status: "idle",
    whyOpen: false,
  };
}

export function toggleChoiceWhy(state: ChoiceStepState): ChoiceStepState {
  return {
    ...state,
    whyOpen: !state.whyOpen,
  };
}

export function shouldShowChoiceWhy(state: ChoiceStepState): boolean {
  return state.status === "right" || (state.status === "wrong" && state.attempts >= 2);
}
