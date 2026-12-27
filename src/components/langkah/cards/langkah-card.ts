import type { ReactNode } from "react";
import type { IlaHint } from "@/components/langkah/ila/ila-shell";

/** Words the learner puts back into the rule before "Lanjut" opens. */
export interface RuleFillTask {
  /**
   * Three words, two or all three of them from the rule, so that one order in six is right. In the
   * order in which they lie below the rule: never that of the rule or the title.
   */
  readonly words: readonly string[];
  readonly hint: IlaHint;
}

/** The card of a Langkah: shown at its end, and again in Pustaka. */
export interface LangkahCard {
  readonly title: string;
  readonly art: ReactNode;
  readonly rule: string;
  readonly note: ReactNode;
  readonly fill?: RuleFillTask;
}
