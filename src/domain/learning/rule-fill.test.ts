import { describe, expect, it } from "vitest";
import { CARD } from "@/components/langkah/cards/card-0-3";
import { cutRule, putWord, ruleHolds, type Filled } from "./rule-fill";

const { rule } = CARD;
const words = CARD.fill!.words;
const parts = cutRule(rule, words);
const EMPTY: Filled = words.map(() => null);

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

  it("leaves a word over that is not in the rule", () => {
    const two = cutRule("Jangan ganti totalnya. Cari barisnya.", ["barisnya", "judulnya", "totalnya"]);
    expect(two.filter((part) => "gap" in part)).toHaveLength(2);
    expect(ruleHolds(two, ["totalnya", "barisnya"])).toBe(true);
    expect(ruleHolds(two, ["totalnya", "judulnya"])).toBe(false);
  });

  it("moves a word to another gap, and lets the one that lay there go", () => {
    const [a, b] = words;
    expect(putWord([a, b, null], a, 1)).toEqual([null, a, null]);
    expect(putWord([a, null, null], a, 2)).toEqual([null, null, a]);
  });
});
