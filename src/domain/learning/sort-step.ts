// One sorting move (docs/content/README.md, rejection test 7; DESIGN.md section 4).
// A wrong tray keeps the card in front so the learner can look at a hint and try
// again. With only two trays a right answer after a miss proves little, so that
// card goes to the end of the queue once, before the transfer card, and must be
// sorted again later.

import { requeueFirst } from "./practice-queue";

export type SortState<T extends string> = {
  queue: number[];
  placed: { card: number; tray: T }[];
  /** Wrong attempts per card, across its appearances. */
  misses: Record<number, number>;
  /** The card in front was missed during this appearance. */
  missedNow: boolean;
  /** Cards already sent back once. */
  sentBack: number[];
};

export type SortResult = "right" | "wrong" | "again-later";

export function startSort<T extends string>(queue: number[]): SortState<T> {
  return { queue, placed: [], misses: {}, missedNow: false, sentBack: [] };
}

export function sortStep<T extends string>(
  state: SortState<T>,
  trayOf: (card: number) => T,
  tray: T,
  fixedEnd: number[] = [],
): { state: SortState<T>; result: SortResult } {
  const card = state.queue[0];
  if (card === undefined) return { state, result: "right" };

  if (trayOf(card) !== tray) {
    return {
      state: { ...state, misses: { ...state.misses, [card]: (state.misses[card] ?? 0) + 1 }, missedNow: true },
      result: "wrong",
    };
  }

  // Sent back only when another non-fixed card can come first; otherwise it would reappear at once.
  const requeued = requeueFirst(state.queue, fixedEnd);
  if (state.missedNow && !state.sentBack.includes(card) && requeued[0] !== card) {
    return {
      state: {
        ...state,
        queue: requeued,
        missedNow: false,
        sentBack: [...state.sentBack, card],
      },
      result: "again-later",
    };
  }

  return {
    state: { ...state, queue: state.queue.slice(1), placed: [...state.placed, { card, tray }], missedNow: false },
    result: "right",
  };
}
