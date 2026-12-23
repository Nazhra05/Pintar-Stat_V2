// Practice order for sort and choose tasks (docs/content/README.md, rejection test 7):
// a learner must not pass by reading the answer order, or by flipping to the other
// option right after a wrong pick. A missed item goes to the end of the queue.

/** True when the answer sequence can be guessed without reading the items. */
export function hasAnswerPattern(answers: string[]): boolean {
  for (let i = 2; i < answers.length; i++) {
    if (answers[i] === answers[i - 1] && answers[i] === answers[i - 2]) return true;
  }
  const alternates =
    answers.length >= 4 &&
    new Set(answers).size === 2 &&
    answers.every((a, i) => i === 0 || a !== answers[i - 1]);
  if (alternates) return true;
  const distinct = new Set(answers).size === answers.length;
  return answers.length >= 3 && distinct && answers.every((a, i) => i === 0 || a > answers[i - 1]);
}

const MAX_SHUFFLES = 100;

/**
 * Shuffles items so their answers show no pattern. Items in `fixedEnd` keep their
 * place after the shuffled ones (a transfer item always comes last).
 */
export function practiceOrder<T>(
  items: T[],
  answerOf: (item: T) => string,
  random: () => number = Math.random,
  fixedEnd: T[] = [],
): T[] {
  const pool = items.filter((item) => !fixedEnd.includes(item));
  const tail = items.filter((item) => fixedEnd.includes(item));
  let order = pool;
  for (let attempt = 0; attempt < MAX_SHUFFLES; attempt++) {
    order = [...pool];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (!hasAnswerPattern([...order, ...tail].map(answerOf))) break;
  }
  return [...order, ...tail];
}

/**
 * After a wrong answer the current (first) item moves to the end of the queue,
 * but before the items in `fixedEnd` (the transfer item stays last).
 */
export function requeueFirst<T>(queue: T[], fixedEnd: T[] = []): T[] {
  if (queue.length <= 1) return queue;
  const [first, ...rest] = queue;
  const tail = rest.filter((item) => fixedEnd.includes(item));
  const body = rest.filter((item) => !fixedEnd.includes(item));
  return [...body, first, ...tail];
}

/** The items in random order, so the position of an answer option gives nothing away. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Deterministic per seed: the server and the browser must render the same option order.
 * The seed is mixed first, because neighbouring seeds (one per question or replay) would
 * otherwise start with almost the same value and leave the same option in the last place.
 */
export function seededRandom(seed: number): () => number {
  let s = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0) || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return ((s ^ (s >>> 15)) >>> 0) / 4294967296;
  };
}
