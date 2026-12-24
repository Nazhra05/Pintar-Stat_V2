import { parseIdNumber } from "./id-number";

export type KecamatanId = "sangir" | "sungai-pagu" | "pauh-duo";

export interface KecamatanOption {
  readonly id: KecamatanId;
  readonly label: string;
}

export interface RawRecord {
  readonly id: string;
  readonly item: string;
  readonly kecamatanId: KecamatanId;
}

export interface RecapRow {
  readonly id: KecamatanId;
  readonly label: string;
  readonly count: number;
}

export type ScaleChoiceId = "three-rows" | "360-rows";

export interface ScaleChoice {
  readonly id: ScaleChoiceId;
  readonly label: string;
}

export interface GroupingState {
  readonly currentIndex: number;
  readonly counts: Readonly<Record<KecamatanId, number>>;
  readonly missesBySlipId: Readonly<Record<string, number>>;
  readonly completed: boolean;
}

export interface GroupingEvaluation {
  readonly state: GroupingState;
  readonly outcome: "right" | "wrong" | "idle";
  readonly slip: RawRecord | null;
  readonly targetKecamatanId: KecamatanId;
  readonly missCount: number;
  readonly showWhy: boolean;
  readonly completedNow: boolean;
}

export interface ExplicitCommitEvaluation {
  readonly correct: boolean;
  readonly wrongAttempts: number;
  readonly showWhy: boolean;
  readonly locked: boolean;
}

export const LESSON_ID = "kelas-0-2";
export const TOTAL_INTERACTIVE_STEPS = 4;

export const KECAMATAN_LIST: readonly KecamatanOption[] = [
  { id: "sangir", label: "Sangir" },
  { id: "sungai-pagu", label: "Sungai Pagu" },
  { id: "pauh-duo", label: "Pauh Duo" },
] as const;

export const IRRIGATION_REPORTS: readonly RawRecord[] = [
  { id: "ir-1", item: "Saluran Nagari A", kecamatanId: "sangir" },
  { id: "ir-2", item: "Pintu air rusak", kecamatanId: "sungai-pagu" },
  { id: "ir-3", item: "Tanggul retak", kecamatanId: "sangir" },
  { id: "ir-4", item: "Saluran tersumbat", kecamatanId: "pauh-duo" },
  { id: "ir-5", item: "Irigasi bocor", kecamatanId: "sangir" },
  { id: "ir-6", item: "Parit meluap", kecamatanId: "sungai-pagu" },
  { id: "ir-7", item: "Pipa patah", kecamatanId: "sangir" },
] as const;

/** The learner only sorts a few slips; the recap of all reports is theirs to count. */
export const GROUPING_SLIPS: readonly RawRecord[] = IRRIGATION_REPORTS.slice(0, 4);

export type RecapInput = Readonly<Record<KecamatanId, string>>;

export const EMPTY_RECAP_INPUT: RecapInput = { sangir: "", "sungai-pagu": "", "pauh-duo": "" };

export function isRecapRight(input: RecapInput): boolean {
  const counts = countByKecamatan(IRRIGATION_REPORTS);
  return KECAMATAN_LIST.every(({ id }) => parseIdNumber(input[id]) === counts[id]);
}

export function getRecapWhy(input: RecapInput, prediction: KecamatanId | null): string {
  if (!isRecapRight(input)) {
    const total = KECAMATAN_LIST.reduce((sum, { id }) => sum + (parseIdNumber(input[id]) ?? 0), 0);
    return total === IRRIGATION_REPORTS.length
      ? "Totalnya cocok, tetapi ada laporan yang masuk ke baris kecamatan lain."
      : `Rekapmu memuat ${total} laporan, padahal yang masuk ${IRRIGATION_REPORTS.length}. Ada yang terlewat atau terhitung dua kali.`;
  }
  const summary = "Tujuh catatan sekarang menjadi tiga angka: Sangir paling banyak melapor.";
  if (!prediction) return summary;
  return prediction === "sangir"
    ? `Tebakan awalmu tepat. ${summary}`
    : `Tebakan awalmu (${getKecamatanLabel(prediction)}) belum sesuai dengan hitungan. ${summary}`;
}

export const ANNUAL_SCALE_TOTAL = 360;

export const ANNUAL_SCALE_RECAP: readonly RecapRow[] = [
  { id: "sangir", label: "Sangir", count: 195 },
  { id: "sungai-pagu", label: "Sungai Pagu", count: 102 },
  { id: "pauh-duo", label: "Pauh Duo", count: 63 },
] as const;

export const SCALE_CHOICES: readonly ScaleChoice[] = [
  { id: "three-rows", label: "Tetap 3 baris kecamatan" },
  { id: "360-rows", label: "Ikut memanjang jadi 360 baris" },
] as const;

export const CORRECT_SCALE_CHOICE: ScaleChoiceId = "three-rows";

export const FERTILIZER_REQUESTS: readonly RawRecord[] = [
  { id: "pp-1", item: "Pupuk urea kelompok tani", kecamatanId: "sangir" },
  { id: "pp-2", item: "Pupuk NPK sawah bawah", kecamatanId: "pauh-duo" },
  { id: "pp-3", item: "Pupuk organik kebun", kecamatanId: "sungai-pagu" },
  { id: "pp-4", item: "Pupuk urea lahan bukit", kecamatanId: "pauh-duo" },
  { id: "pp-5", item: "Pupuk NPK kelompok muda", kecamatanId: "sangir" },
  { id: "pp-6", item: "Pupuk organik lereng", kecamatanId: "pauh-duo" },
] as const;

export const TRANSFER_TARGET_KECAMATAN: KecamatanId = "pauh-duo";
export const TRANSFER_MIN_COUNT = 0;
export const TRANSFER_MAX_COUNT = FERTILIZER_REQUESTS.length;

export function getKecamatanLabel(id: KecamatanId): string {
  const found = KECAMATAN_LIST.find((entry) => entry.id === id);
  return found ? found.label : id;
}

export function countByKecamatan(
  records: readonly RawRecord[]
): Record<KecamatanId, number> {
  const counts: Record<KecamatanId, number> = {
    sangir: 0,
    "sungai-pagu": 0,
    "pauh-duo": 0,
  };
  for (const record of records) {
    counts[record.kecamatanId] += 1;
  }
  return counts;
}

export function getTransferExpectedCount(): number {
  return countByKecamatan(FERTILIZER_REQUESTS)[TRANSFER_TARGET_KECAMATAN];
}

export function getInitialGroupingState(): GroupingState {
  return {
    currentIndex: 0,
    counts: {
      sangir: 0,
      "sungai-pagu": 0,
      "pauh-duo": 0,
    },
    missesBySlipId: {},
    completed: false,
  };
}

export function applyGroupingChoice(
  state: GroupingState,
  targetKecamatanId: KecamatanId
): GroupingEvaluation {
  if (state.completed || state.currentIndex >= GROUPING_SLIPS.length) {
    return {
      state,
      outcome: "idle",
      slip: null,
      targetKecamatanId,
      missCount: 0,
      showWhy: false,
      completedNow: false,
    };
  }

  const slip = GROUPING_SLIPS[state.currentIndex];
  if (slip.kecamatanId === targetKecamatanId) {
    const nextIndex = state.currentIndex + 1;
    const completedNow = nextIndex >= GROUPING_SLIPS.length;
    const nextState: GroupingState = {
      currentIndex: nextIndex,
      counts: {
        ...state.counts,
        [targetKecamatanId]: state.counts[targetKecamatanId] + 1,
      },
      missesBySlipId: state.missesBySlipId,
      completed: completedNow,
    };

    return {
      state: nextState,
      outcome: "right",
      slip,
      targetKecamatanId,
      missCount: state.missesBySlipId[slip.id] ?? 0,
      showWhy: true,
      completedNow,
    };
  }

  const nextMissCount = (state.missesBySlipId[slip.id] ?? 0) + 1;
  const nextState: GroupingState = {
    ...state,
    missesBySlipId: {
      ...state.missesBySlipId,
      [slip.id]: nextMissCount,
    },
  };

  return {
    state: nextState,
    outcome: "wrong",
    slip,
    targetKecamatanId,
    missCount: nextMissCount,
    showWhy: nextMissCount >= 2,
    completedNow: false,
  };
}

export function buildGroupingWhyText(
  outcome: "right" | "wrong",
  targetKecamatanId: KecamatanId
): string {
  if (outcome === "wrong") {
    return "Cocokkan nama kecamatan yang tertulis pada catatan laporan dengan baris tujuan yang sama.";
  }
  return `Catatan ini masuk ke hitungan ${getKecamatanLabel(targetKecamatanId)} sehingga jumlahnya bertambah 1.`;
}

export function evaluateScaleChoice(
  choiceId: ScaleChoiceId,
  previousWrongAttempts: number
): ExplicitCommitEvaluation {
  if (choiceId === CORRECT_SCALE_CHOICE) {
    return {
      correct: true,
      wrongAttempts: previousWrongAttempts,
      showWhy: true,
      locked: true,
    };
  }

  const wrongAttempts = previousWrongAttempts + 1;
  return {
    correct: false,
    wrongAttempts,
    showWhy: true,
    locked: true,
  };
}

export function evaluateTransferCount(
  selectedCount: number,
  previousWrongAttempts: number
): ExplicitCommitEvaluation {
  const expected = getTransferExpectedCount();
  if (selectedCount === expected) {
    return {
      correct: true,
      wrongAttempts: previousWrongAttempts,
      showWhy: true,
      locked: true,
    };
  }

  const wrongAttempts = previousWrongAttempts + 1;
  return {
    correct: false,
    wrongAttempts,
    showWhy: true,
    locked: true,
  };
}

export function getTransferWrongWhy(selectedCount: number): string {
  if (selectedCount === 0) {
    return "Kamu belum mengubah angka penghitung dari 0. Hitung kembali baris yang berasal dari Pauh Duo pada daftar di atas.";
  }
  if (selectedCount === 2) {
    return "Dengan angka 2, ada pengajuan Pauh Duo yang tidak ikut terekap. Periksa seluruh 6 baris dari atas sampai bawah.";
  }
  if (selectedCount === 6) {
    return "Angka 6 adalah jumlah seluruh pengajuan dari semua kecamatan, bukan khusus Pauh Duo saja.";
  }
  return TRANSFER_WHY_WRONG;
}

export const SCALE_WHY_WRONG =
  "Yang menentukan jumlah baris pada tabel rekap adalah banyaknya kelompok kecamatan yang dibandingkan, bukan banyaknya catatan yang masuk.";

export const SCALE_WHY_RIGHT =
  "Walau catatan masuk bertambah jadi 360, kelompok kecamatannya tetap 3. Hasil olahan tetap ringkas menjadi 3 baris: Sangir 195, Sungai Pagu 102, dan Pauh Duo 63.";

export const TRANSFER_WHY_WRONG =
  "Tandai setiap baris yang menyebutkan Pauh Duo satu per satu pada daftar di atas, lalu hitung jumlah baris yang bertanda.";

export const TRANSFER_WHY_RIGHT =
  "Dari 6 pengajuan minggu ini, 3 berasal dari Pauh Duo. Angka ini hanya menunjukkan banyaknya pengajuan, bukan banyaknya pupuk yang dibutuhkan.";
