import { parseIdNumber } from "./id-number";

export const LESSON_2_2_ID = "kelas-2-2";
export const TOTAL_STEPS_2_2 = 4;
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

export interface DiagnosticChoiceEvaluation extends ExplicitChoiceEvaluation {
  readonly whyText: string;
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
    showWhy: true,
  };
}

export const SCREEN_2_CONTEXT = {
  scholarshipCount: 30,
  kecamatanStudents: 150,
  kabupatenStudents: 600,
} as const;

/** The learner works out the percentage. Null while the text is not a number. */
export function evaluateScreen2Answer(
  text: string
): { readonly correct: boolean; readonly percent: number; readonly whyText: string } | null {
  const percent = parseIdNumber(text.replace(/%\s*$/, ""));
  if (percent === null) return null;
  const { scholarshipCount, kecamatanStudents, kabupatenStudents } = SCREEN_2_CONTEXT;
  const near = (value: number) => Math.abs(percent - value) <= 0.5;

  if (near(calculatePercentage(scholarshipCount, kecamatanStudents))) {
    return { correct: true, percent, whyText: FEEDBACK_COPY_2_2.screen2RightWhy };
  }
  let whyText: string = FEEDBACK_COPY_2_2.screen2WrongOther;
  if (near(calculatePercentage(scholarshipCount, kabupatenStudents))) {
    whyText = FEEDBACK_COPY_2_2.screen2WrongBase;
  } else if (near(scholarshipCount)) {
    whyText = FEEDBACK_COPY_2_2.screen2WrongCount;
  }
  return { correct: false, percent, whyText };
}

export type Screen3ChoiceId = "missing-base" | "half-kabupaten" | "year-only";

export const SCREEN_3_CHOICES: readonly ChoiceOption<Screen3ChoiceId>[] = [
  {
    id: "missing-base",
    label: "Karena tanpa jumlah pembandingnya, skala dampak di lapangan sulit ditakar",
  },
  {
    id: "half-kabupaten",
    label: "Karena angka 50% selalu berarti hampir separuh wilayah kabupaten terdampak",
  },
  {
    id: "year-only",
    label: "Karena angka 50% hanya sah dipakai jika dibandingkan tahun sebelumnya",
  },
];

export const SCREEN_3_CORRECT_ID: Screen3ChoiceId = "missing-base";

export function evaluateScreen3Choice(
  selectedId: Screen3ChoiceId | null,
  previousAttempts: number
): DiagnosticChoiceEvaluation {
  const base = evaluateExplicitChoice(selectedId, SCREEN_3_CORRECT_ID, previousAttempts);
  if (base.kind === "right") {
    return { ...base, whyText: FEEDBACK_COPY_2_2.screen3RightWhy };
  }
  if (selectedId === "half-kabupaten") {
    return { ...base, whyText: FEEDBACK_COPY_2_2.screen3WrongHalfKabupaten };
  }
  if (selectedId === "year-only") {
    return { ...base, whyText: FEEDBACK_COPY_2_2.screen3WrongYearOnly };
  }
  return { ...base, whyText: "" };
}

export type Screen4ChoiceId = "90" | "9" | "45";

export const SCREEN_4_CONTEXT = {
  immunizedCount: 45,
  targetToddlers: 50,
  totalResidents: 500,
} as const;

export const SCREEN_4_CHOICES: readonly ChoiceOption<Screen4ChoiceId>[] = [
  { id: "90", label: "90%", previewPercent: 90 },
  { id: "9", label: "9%", previewPercent: 9 },
  { id: "45", label: "45%", previewPercent: 45 },
];

export const SCREEN_4_CORRECT_ID: Screen4ChoiceId = "90";

export function evaluateScreen4Choice(
  selectedId: Screen4ChoiceId | null,
  previousAttempts: number
): DiagnosticChoiceEvaluation {
  const base = evaluateExplicitChoice(selectedId, SCREEN_4_CORRECT_ID, previousAttempts);
  if (base.kind === "right") {
    return { ...base, whyText: FEEDBACK_COPY_2_2.screen4RightWhy };
  }
  if (selectedId === "9") {
    return { ...base, whyText: FEEDBACK_COPY_2_2.screen4Wrong9 };
  }
  if (selectedId === "45") {
    return { ...base, whyText: FEEDBACK_COPY_2_2.screen4Wrong45 };
  }
  return { ...base, whyText: "" };
}

export const FEEDBACK_COPY_2_2 = {
  screen1Info: "Jumlah posyandu aktif tetap 20, hanya angka pembandingnya yang berganti.",
  screen2WrongBase:
    "5% memakai 600 siswa se-kabupaten sebagai pembanding. Pimpinan menanyakan cakupan di kecamatan itu, bukan seluruh kabupaten.",
  screen2WrongCount:
    "30 adalah jumlah penerimanya, belum persentase. Kalau ditulis 30%, pimpinan mengira hampir sepertiga siswa menerima.",
  screen2WrongOther:
    "Angka itu tidak cocok dengan 30 penerima. Lihat lagi siapa yang ditanyakan pimpinan, lalu hitung dari setiap 100 siswa.",
  screen2RightWhy:
    "Pertanyaan pimpinan menyorot siswa di kecamatan itu, jadi 30 penerima beasiswa dibandingkan dengan 150 siswa di kecamatan sehingga hasilnya 20%, bukan dibandingkan dengan 600 siswa se-kabupaten.",
  screen3WrongHalfKabupaten:
    "50% hanya mengukur porsi di dalam Kecamatan X, bukan seluruh kabupaten. Tanpa menyebut jumlah desanya, pembaca mudah keliru menaksir skala dampaknya.",
  screen3WrongYearOnly:
    "Persentase tetap sah dipakai untuk satu periode saja asalkan jumlah pembandingnya disertakan agar pembaca tahu berapa desa yang dihitung.",
  screen3RightWhy:
    "Persentase selalu perlu pasangan jumlah pembandingnya. Di kecamatan yang hanya berisi 2 desa, 50% hanya berarti 1 desa, berbeda jauh dari kecamatan yang memiliki 20 desa.",
  screen4Wrong9:
    "9% memakai 500 seluruh penduduk nagari sebagai pembanding. Cakupan imunisasi balita hanya membandingkan balita terlayani terhadap balita sasarannya.",
  screen4Wrong45:
    "45 adalah jumlah balita yang sudah diimunisasi, belum dibandingkan terhadap seluruh balita sasaran di nagari itu.",
  screen4RightWhy:
    "Cakupan imunisasi balita membandingkan 45 balita terlayani dengan 50 balita sasaran sehingga hasilnya 90%, bukan dibandingkan dengan 500 seluruh penduduk nagari.",
} as const;
