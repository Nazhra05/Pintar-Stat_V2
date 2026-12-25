import type { ReactNode } from "react";

/** The card of a Langkah: shown at its end, and again in Pustaka. */
export interface LangkahCard {
  readonly title: string;
  readonly art: ReactNode;
  readonly rule: string;
  readonly note: ReactNode;
}
