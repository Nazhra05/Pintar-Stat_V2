export const TOTAL_STEPS = 4;

export const OUTLIER_SLIDER_BASE = [2, 3, 3, 4] as const;
export const OUTLIER_SLIDER_MIN = 4;
export const OUTLIER_SLIDER_MAX = 40;
export const OUTLIER_SLIDER_INITIAL = 4;
export const OUTLIER_UNLOCK_THRESHOLD = 15;

export interface SliderStats {
  readonly fifthValue: number;
  readonly values: readonly number[];
  readonly sum: number;
  readonly mean: number;
  readonly median: number;
  readonly gap: number;
}

export interface DotStripDataset {
  readonly id: string;
  readonly unit: string;
  readonly caption: string;
  readonly values: readonly number[];
  readonly min: number;
  readonly max: number;
  readonly ticks: readonly number[];
  readonly outlierIndex?: number;
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: string;
}

export type ChoiceScreenKey = "stalls" | "puskesmas" | "road";

export interface ChoiceScreenConfig {
  readonly prompt: string;
  readonly options: readonly ChoiceOption[];
  readonly correctId: string;
  readonly wrongHint: string;
  readonly wrongHints: Readonly<Record<string, string>>;
  readonly rightExplanation: string;
}

export type ChoiceStatus = "idle" | "wrong_locked" | "right";

export interface ChoiceScreenState {
  readonly selectedId: string | null;
  readonly status: ChoiceStatus;
  readonly attempts: number;
  readonly showWhy: boolean;
}

export const SKEWED_STALLS_DATA: DotStripDataset = {
  id: "stalls",
  unit: "juta rupiah",
  caption: "Omzet per bulan (juta rupiah)",
  values: [2, 2, 2, 2, 50],
  min: 0,
  max: 52,
  ticks: [0, 10, 20, 30, 40, 50],
  outlierIndex: 4,
};

export const BALANCED_PUSKESMAS_DATA: DotStripDataset = {
  id: "puskesmas",
  unit: "kunjungan",
  caption: "Kunjungan harian di 5 puskesmas",
  values: [22, 24, 25, 26, 28],
  min: 20,
  max: 30,
  ticks: [20, 22, 24, 26, 28, 30],
};

export const ROAD_REPAIR_DATA: DotStripDataset = {
  id: "road",
  unit: "hari",
  caption: "Lama perbaikan 5 ruas jalan (hari)",
  values: [4, 5, 5, 6, 45],
  min: 0,
  max: 50,
  ticks: [0, 10, 20, 30, 40, 50],
  outlierIndex: 4,
};

export const SCREEN_CHOICES: Record<ChoiceScreenKey, ChoiceScreenConfig> = {
  stalls: {
    prompt:
      "Untuk menggambarkan omzet yang mewakili warung kebanyakan di pasar ini, angka mana yang lebih jujur?",
    options: [
      { id: "median", label: "Median (nilai tengah)" },
      { id: "mean", label: "Rata-rata" },
      { id: "total", label: "Total omzet semua toko" },
    ],
    correctId: "median",
    wrongHint:
      "Satu toko Rp 50 juta ikut mendorong hitungan yang menjumlahkan seluruh angka hingga jauh dari Rp 2 juta.",
    wrongHints: {
      mean: "Rata-rata ikut tertarik naik oleh satu toko Rp 50 juta menjadi Rp 11,6 juta, jauh di atas omzet empat warung lainnya.",
      total: "Total omzet menjumlahkan semua toko menjadi satu angka besar, bukan menggambarkan omzet satu warung kebanyakan.",
    },
    rightExplanation:
      "Median hanya melihat posisi tengah saat data berurut (Rp 2 juta), jadi tidak ikut melonjak oleh satu toko besar Rp 50 juta. Rata-rata menjadi Rp 11,6 juta dan jauh di atas empat warung lainnya.",
  },
  puskesmas: {
    prompt:
      "Lihat sebaran kunjungan harian di 5 puskesmas ini. Apakah rata-rata di sini adil untuk dipakai?",
    options: [
      { id: "yes", label: "Adil dipakai karena seluruh nilai berdekatan di kisaran 25" },
      { id: "no-not-identical", label: "Kurang adil karena angka tiap puskesmas masih berbeda-beda" },
      { id: "no-median-only", label: "Kurang adil karena data layanan harus selalu memakai median" },
    ],
    correctId: "yes",
    wrongHint:
      "Amati jarak antarangka 22 sampai 28. Saat semua nilai saling berdekatan, tidak ada satu titik yang menarik hitungan menjauh dari kelompoknya.",
    wrongHints: {
      "no-not-identical":
        "Data tidak harus sama persis agar rata-rata adil. Di sini semua angka berdekatan (22 sampai 28), sehingga rata-rata dan median sama-sama 25.",
      "no-median-only":
        "Median bukan satu-satunya pilihan. Saat sebaran nilai berdekatan tanpa lonjakan jauh, rata-rata tetap mewakili kondisi kelompok secara adil.",
    },
    rightExplanation:
      "Rata-rata dan median sama-sama jatuh di 25 kunjungan per hari. Tanpa nilai yang melonjak jauh, rata-rata tetap mewakili kondisi kelima puskesmas secara adil.",
  },
  road: {
    prompt:
      "Satu kasus lagi dari perbaikan jalan. Angka mana yang paling mewakili lama perbaikan yang biasa terjadi?",
    options: [
      { id: "median", label: "Median (nilai tengah)" },
      { id: "mean", label: "Rata-rata semua ruas" },
      { id: "total", label: "Total hari semua ruas" },
    ],
    correctId: "median",
    wrongHint:
      "Empat ruas rampung dalam 4 sampai 6 hari. Satu ruas terdampak longsor (45 hari) menarik hitungan penjumlahan jauh ke atas.",
    wrongHints: {
      mean: "Satu ruas longsor 45 hari menarik rata-rata menjadi 13 hari, lebih dari dua kali lipat lama pengerjaan empat ruas lainnya.",
      total: "Total hari menjumlahkan seluruh ruas menjadi 65 hari, bukan menggambarkan lama pengerjaan satu ruas pada umumnya.",
    },
    rightExplanation:
      "Empat ruas jalan rampung dalam 4 sampai 6 hari. Angka 45 hari akibat longsor menjadi pencilan yang menarik rata-rata ke 13 hari, sedangkan median tetap di 5 hari.",
  },
};

export function getChoiceWrongHint(
  screenKey: ChoiceScreenKey,
  selectedId: string | null
): string {
  const config = SCREEN_CHOICES[screenKey];
  if (selectedId && config.wrongHints[selectedId]) {
    return config.wrongHints[selectedId];
  }
  return config.wrongHint;
}

export function computeMean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  let total = 0;
  for (const value of values) {
    total += value;
  }
  return total / values.length;
}

export function computeMedian(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function clampFifthIncome(raw: number): number {
  if (!Number.isFinite(raw)) return OUTLIER_SLIDER_INITIAL;
  return Math.min(OUTLIER_SLIDER_MAX, Math.max(OUTLIER_SLIDER_MIN, Math.round(raw)));
}

export function computeSliderStats(rawFifthIncome: number): SliderStats {
  const fifthValue = clampFifthIncome(rawFifthIncome);
  const values = [...OUTLIER_SLIDER_BASE, fifthValue];
  const sum = values.reduce((acc, item) => acc + item, 0);
  const mean = computeMean(values);
  const median = computeMedian(values);
  return {
    fifthValue,
    values,
    sum,
    mean,
    median,
    gap: Math.abs(mean - median),
  };
}

export function hasUnlockedOutlierSlider(rawFifthIncome: number): boolean {
  return clampFifthIncome(rawFifthIncome) > OUTLIER_UNLOCK_THRESHOLD;
}

export function createInitialChoiceState(): ChoiceScreenState {
  return {
    selectedId: null,
    status: "idle",
    attempts: 0,
    showWhy: false,
  };
}

export function selectChoiceOption(
  state: ChoiceScreenState,
  optionId: string
): ChoiceScreenState {
  if (state.status !== "idle") return state;
  return {
    ...state,
    selectedId: optionId,
  };
}

export function evaluateChoice(
  state: ChoiceScreenState,
  screenKey: ChoiceScreenKey
): ChoiceScreenState {
  if (state.status !== "idle" || state.selectedId === null) {
    return state;
  }
  const config = SCREEN_CHOICES[screenKey];
  if (state.selectedId === config.correctId) {
    return {
      ...state,
      status: "right",
      attempts: state.attempts + 1,
      showWhy: true,
    };
  }
  return {
    ...state,
    status: "wrong_locked",
    attempts: state.attempts + 1,
    showWhy: true,
  };
}

export function resetChoiceForRetry(state: ChoiceScreenState): ChoiceScreenState {
  if (state.status !== "wrong_locked") return state;
  return {
    ...state,
    selectedId: null,
    status: "idle",
  };
}
