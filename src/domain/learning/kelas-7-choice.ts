import type { DatakuState, QualityCheckState } from "./dataku-store";

/** One `explicit_commit` question of Kelas 7. A wrong option carries its consequence. */
export interface ChoiceQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly subprompt: string;
  readonly options: readonly {
    readonly id: string;
    readonly label: string;
    readonly whyWrong?: string;
  }[];
  readonly correctId: string;
  readonly rightWhy: string;
}

export function judgeChoice(question: ChoiceQuestion, selectedId: string) {
  const isCorrect = selectedId === question.correctId;
  const whyText = isCorrect
    ? question.rightWhy
    : (question.options.find((option) => option.id === selectedId)?.whyWrong ?? "");
  return { isCorrect, whyText };
}

/** The last question of each Langkah, about the learner's own file. No answer is wrong. */
export interface SelfCheck {
  readonly flag: keyof QualityCheckState;
  readonly prompt: string;
  readonly options: readonly {
    readonly id: string;
    readonly label: string;
    readonly passes: boolean;
  }[];
}

export function passesSelfCheck(check: SelfCheck, selectedId: string): boolean {
  return check.options.some((option) => option.id === selectedId && option.passes);
}

/** The flag follows what the learner says now, so "belum" also takes an earlier "sudah" back. */
export function recordSelfCheck(
  dataku: DatakuState,
  check: SelfCheck,
  selectedId: string
): DatakuState {
  return {
    ...dataku,
    qualityCheck: { ...dataku.qualityCheck, [check.flag]: passesSelfCheck(check, selectedId) },
  };
}
