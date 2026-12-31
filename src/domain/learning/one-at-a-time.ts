/**
 * Requests that come one at a time (D-67), on the last screen of a Langkah. What came of an answer is
 * told at once, so the next request always needs another answer: no answer can be used twice, and what
 * is still left does not give the answer.
 */

export interface Asked<A extends string> {
  readonly id: string;
  readonly answer: A;
}

export interface Queue<A extends string, T extends Asked<A>> {
  readonly current: T;
  /** The answers that still have to be given rightly, that of `current` first; no two alike after each other. */
  readonly left: readonly A[];
  readonly seen: readonly string[];
}

export function queueOf<A extends string, T extends Asked<A>>(
  pool: readonly T[],
  left: readonly A[],
  seen: readonly string[] = []
): Queue<A, T> {
  // The one with this answer who has not come yet, or who came longest ago
  const current = pool
    .filter((item) => item.answer === left[0])
    .reduce((first, item) => (seen.lastIndexOf(item.id) < seen.lastIndexOf(first.id) ? item : first));
  return { current, left, seen: [...seen, current.id] };
}

/** Null once everything has been answered rightly. A miss comes back later, as another request. */
export function nextInQueue<A extends string, T extends Asked<A>>(
  pool: readonly T[],
  { current, left, seen }: Queue<A, T>,
  pick: A
): Queue<A, T> | null {
  const rest = left.slice(1);
  if (pick === current.answer) return rest.length > 0 ? queueOf(pool, rest, seen) : null;
  if (rest.length === 0 || rest.at(-1) === current.answer) {
    rest.push(pool.find(({ answer }) => answer !== current.answer && answer !== pick)!.answer);
  }
  return queueOf(pool, [...rest, current.answer], seen);
}
