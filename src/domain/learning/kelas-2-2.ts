export const TOTAL_STEPS_2_2 = 5;
export const SCREEN_1_ACTIVE_POSYANDU = 20;

export type DenominatorBaseId = "sangir" | "kabupaten";

export interface DenominatorBaseOption {
  readonly id: DenominatorBaseId;
  readonly label: string;
  readonly shortLabel: string;
  readonly denominator: number;
  readonly percent: number;
  readonly caption: string;
}

export interface ChoiceOption<TId extends string = string> {
  readonly id: TId;
  readonly label: string;
  readonly previewPercent?: number;
}

export type ExplicitChoiceKind = "idle" | "wrong" | "right";

export interface ExplicitChoiceEvaluation {
  readonly kind: ExplicitChoiceKind;
  readonly nextAttempts: number;
  readonly locked: boolean;
  readonly showWhy: boolean;
}

export interface ExplorationStatus {
  readonly allTried: boolean;
  readonly count: number;
  readonly required: number;
}

export function calculatePercentage(part: number, denominator: number): number {
  if (denominator <= 0) {
    return 0;
  }
  const raw = (part / denominator) * 100;
  return Math.round(raw * 10) / 10;
}

export const SCREEN_1_BASES: readonly DenominatorBaseOption[] = [
  {
    id: "sangir",
    label: "Dari 25 posyandu di Sangir",
    shortLabel: "25 posyandu di Sangir",
    denominator: 25,
    percent: calculatePercentage(SCREEN_1_ACTIVE_POSYANDU, 25),
    caption:
      "Dibandingkan 25 posyandu di Sangir, 20 posyandu aktif mengisi hampir seluruh bar.",
  },
  {
    id: "kabupaten",
    label: "Dari 100 posyandu se-Solok Selatan",
    shortLabel: "100 posyandu se-Solok Selatan",
    denominator: 100,
    percent: calculatePercentage(SCREEN_1_ACTIVE_POSYANDU, 100),
    caption:
      "Dibandingkan 100 posyandu se-Solok Selatan, 20 posyandu aktif yang sama tampak jauh lebih kecil.",
  },
];

export function getDenominatorCaption(baseId: DenominatorBaseId): string {
  const found = SCREEN_1_BASES.find((item) => item.id === baseId);
  return found ? found.caption : "";
}

export function evaluateScreen1Exploration(
  visitedBases: readonly DenominatorBaseId[]
): ExplorationStatus {
  const validIds = new Set<DenominatorBaseId>(SCREEN_1_BASES.map((item) => item.id));
  const uniqueVisited = new Set(visitedBases.filter((id) => validIds.has(id)));
  const required = SCREEN_1_BASES.length;
  return {
    allTried: uniqueVisited.size >= required,
    count: uniqueVisited.size,
    required,
  };
}

export function evaluateExplicitChoice<TId extends string>(
  selectedId: TId | null,
  correctId: TId,
  previousAttempts: number
): ExplicitChoiceEvaluation {
  if (selectedId === null) {
    return {
      kind: "idle",
      nextAttempts: previousAttempts,
      locked: false,
      showWhy: false,
    };
  }

  const nextAttempts = previousAttempts + 1;
  if (selectedId === correctId) {
    return {
      kind: "right",
      nextAttempts,
      locked: true,
      showWhy: true,
    };
  }

  return {
    kind: "wrong",
    nextAttempts,
    locked: true,
    showWhy: nextAttempts >= 2,
  };
}

export type Screen2ChoiceId = "20" | "5" | "30";

export const SCREEN_2_CONTEXT = {
  scholarshipCount: 30,
  kecamatanStudents: 150,
  kabupatenStudents: 600,
} as const;

export const SCREEN_2_CHOICES: readonly ChoiceOption<Screen2ChoiceId>[] = [
  { id: "20", label: "20%", previewPercent: 20 },
  { id: "5", label: "5%", previewPercent: 5 },
  { id: "30", label: "30%", previewPercent: 30 },
];

export const SCREEN_2_CORRECT_ID: Screen2ChoiceId = "20";

export function evaluateScreen2Choice(
  selectedId: Screen2ChoiceId | null,
  previousAttempts: number
): ExplicitChoiceEvaluation {
  return evaluateExplicitChoice(selectedId, SCREEN_2_CORRECT_ID, previousAttempts);
}

export type Screen3ChoiceId = "pie-chart" | "missing-base" | "over-100";

export const SCREEN_3_CHOICES: readonly ChoiceOption<Screen3ChoiceId>[] = [
  {
    id: "pie-chart",
    label: "Karena angkanya belum dibuat grafik lingkaran",
  },
  {
    id: "missing-base",
    label: "Karena tanpa jumlah pembanding, 1 desa terdampak bisa dikira puluhan desa",
  },
  {
    id: "over-100",
    label: "Karena persentase hanya berlaku untuk angka di atas 100",
  },
];

export const SCREEN_3_CORRECT_ID: Screen3ChoiceId = "missing-base";

export function evaluateScreen3Choice(
  selectedId: Screen3ChoiceId | null,
  previousAttempts: number
): ExplicitChoiceEvaluation {
  return evaluateExplicitChoice(selectedId, SCREEN_3_CORRECT_ID, previousAttempts);
}

export type Screen4ChoiceId = "target-50" | "residents-500" | "immunized-45";

export const SCREEN_4_CONTEXT = {
  immunizedCount: 45,
  targetToddlers: 50,
  totalResidents: 500,
} as const;

export const SCREEN_4_CHOICES: readonly ChoiceOption<Screen4ChoiceId>[] = [
  { id: "target-50", label: "50 balita sasaran" },
  { id: "residents-500", label: "500 penduduk nagari" },
  { id: "immunized-45", label: "45 balita sudah diimunisasi" },
];

export const SCREEN_4_CORRECT_ID: Screen4ChoiceId = "target-50";

export function evaluateScreen4Choice(
  selectedId: Screen4ChoiceId | null,
  previousAttempts: number
): ExplicitChoiceEvaluation {
  return evaluateExplicitChoice(selectedId, SCREEN_4_CORRECT_ID, previousAttempts);
}

export const FEEDBACK_COPY_2_2 = {
  screen1Info: "Jumlah posyandu aktif tetap 20, hanya angka pembandingnya yang berganti.",
  screen2WrongWhy:
    "Jika pembandingnya meleset dari kelompok yang ditanya, pimpinan bisa menilai capaian beasiswa terlalu kecil atau keliru membaca jumlah orang sebagai persen.",
  screen2RightWhy:
    "Pertanyaan pimpinan menyorot siswa di kecamatan itu, jadi 30 penerima beasiswa dibandingkan dengan 150 siswa di kecamatan sehingga hasilnya 20%, bukan dibandingkan dengan 600 siswa se-kabupaten.",
  screen3WrongWhy:
    "Saat jumlah pembandingnya tidak disebut, pimpinan tidak bisa menakar besar kecilnya dampak di lapangan sehingga berisiko salah mengarahkan bantuan.",
  screen3RightWhy:
    "Persentase selalu perlu pasangan jumlah pembandingnya. Di kecamatan yang hanya berisi 2 desa, 50% hanya berarti 1 desa, berbeda jauh dari kecamatan yang memiliki 20 desa.",
  screen4WrongWhy:
    "Memakai pembanding yang bukan kelompok sasaran imunisasi akan membuat cakupan tampak jauh lebih rendah dari kondisi nyata atau selalu mentok di angka penuh.",
  screen4RightWhy:
    "Cakupan imunisasi balita mengukur bagian dari seluruh balita sasaran yang sudah terlayani, sehingga pembanding yang tepat adalah 50 balita sasaran (90%).",
} as const;
