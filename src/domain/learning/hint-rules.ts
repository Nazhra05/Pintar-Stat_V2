import { expect } from "vitest";
import type { IlaHint } from "./hint";

/** For tests only: what every hint keeps to (D-65, ticket C-14). */

const words = (text: string) => text.split(/\s+/).filter((word) => /[\p{L}\d]/u.test(word)).length;
const sentences = (text: string) => text.match(/[.!?][”"]?(?=\s|$)/g)?.length ?? 0;

/** Thousands of wrong answers lead to the same text, which has to be judged only once. */
const clear = new Set<string>();

/** `where` tells which case failed. */
export function expectClearHint({ explain, ask }: IlaHint, where: string): void {
  const text = `${explain} ${ask}`;
  if (clear.has(text)) return;
  expect(words(explain), `${where}: at most 40 words\n${explain}`).toBeLessThanOrEqual(40);
  expect(sentences(explain), `${where}: at most three sentences\n${explain}`).toBeLessThanOrEqual(3);
  expect(ask, `${where}: one question`).toMatch(/^[^?]*\?$/);
  // It is read again during the next case, so it names things; the other words never appear on a screen
  expect(text, where).not.toMatch(/\b((layar|tabel|kasus|soal|tamu) ini|di sini|hint|level|patokan|undefined|null|NaN)\b|[—·]/i);
  clear.add(text);
}
