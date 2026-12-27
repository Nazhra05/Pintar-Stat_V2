import { expect } from "vitest";
import type { IlaHint } from "./hint";

/** For tests only: what every hint keeps to (D-65, ticket C-14). */

const words = (text: string) => text.split(/\s+/).filter((word) => /[\p{L}\d]/u.test(word)).length;
const sentences = (text: string) => text.match(/[.!?][”"]?(?=\s|$)/g)?.length ?? 0;

/** `where` tells which case failed. */
export function expectClearHint({ explain, ask }: IlaHint, where: string): void {
  expect(words(explain), `${where}: at most 40 words\n${explain}`).toBeLessThanOrEqual(40);
  expect(sentences(explain), `${where}: at most three sentences\n${explain}`).toBeLessThanOrEqual(3);
  expect(ask, `${where}: one question`).toMatch(/^[^?]*\?$/);
  const text = `${explain} ${ask}`;
  // It is read again during the next case, so it names things; the other words never appear on a screen
  expect(text, where).not.toMatch(/\b((layar|tabel|kasus|soal|tamu) ini|di sini|hint|level|patokan|undefined|null|NaN)\b|[—·]/i);
}
