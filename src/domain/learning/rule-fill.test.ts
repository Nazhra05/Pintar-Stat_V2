import { describe, expect, it } from "vitest";
import { CARD } from "@/components/langkah/cards/card-0-3";
import { cutRule, putWord, ruleHolds, type Filled } from "./rule-fill";

const { rule, title } = CARD;
const words = CARD.fill!.words;
const parts = cutRule(rule, words);
const EMPTY: Filled = words.map(() => null);
const holds = (order: readonly string[]) => ruleHolds(parts, order);

describe("the rule of a card with gaps", () => {
  it("gives back the whole rule when the words are in place", () => {
    expect(parts.map((part) => ("gap" in part ? part.word : part.text)).join("")).toBe(rule);
  });

  it("says nothing before the last gap is filled, not even about a wrong word", () => {
    let filled = EMPTY;
    for (const word of words.slice(0, -1)) {
      filled = putWord(filled, word, null);
      expect(ruleHolds(parts, filled)).toBeNull();
    }
    expect(ruleHolds(parts, putWord(filled, words.at(-1)!, null))).not.toBeNull();
  });

  it("is right in one order out of six, and never in the order of the words or of the title", () => {
    const orders = words.flatMap((a) => words.flatMap((b) => words.map((c) => [a, b, c]))).filter((o) => new Set(o).size === 3);
    expect(orders).toHaveLength(6);
    expect(orders.filter((order) => holds(order))).toHaveLength(1);
    expect(holds(words)).toBe(false);
    expect(holds(title.split(", "))).toBe(false);
  });

  it("moves a word to another gap, and lets the one that lay there go", () => {
    const [a, b] = words;
    expect(putWord([a, b, null], a, 1)).toEqual([null, a, null]);
    expect(putWord([a, null, null], a, 2)).toEqual([null, null, a]);
  });
});
