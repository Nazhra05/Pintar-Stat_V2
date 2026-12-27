import { describe, expect, it } from "vitest";
import { ALL_STEP_KEYS, stepKeyByTitle } from "@/domain/learning/kelas-meta";
import { cutRule, ruleHolds } from "@/domain/learning/rule-fill";
import { LANGKAH_CARDS } from "./index";

describe("the cards of Pustaka", () => {
  it("has the card of every Langkah in its own place", () => {
    expect(ALL_STEP_KEYS.map((key) => stepKeyByTitle(LANGKAH_CARDS[key].title))).toEqual(ALL_STEP_KEYS);
  });
});

const FILLED = Object.values(LANGKAH_CARDS).flatMap(({ title, rule, fill }) => (fill ? [{ title, rule, ...fill }] : []));
const MAX_WORD = 18;

describe("the gaps of a card", () => {
  it.each(FILLED)("$title: one order in six is right, and neither the words nor the title give it away", ({ title, rule, words, hint }) => {
    expect(words).toHaveLength(3);
    for (const word of words) expect(rule.split(word).length - 1, `"${word}" stands in the rule at most once`).toBeLessThanOrEqual(1);

    const parts = cutRule(rule, words);
    const gaps = parts.filter((part) => "gap" in part).length;
    expect(gaps).toBeGreaterThanOrEqual(2);
    const orders = words.flatMap((a) => words.flatMap((b) => words.map((c) => [a, b, c]))).filter((order) => new Set(order).size === 3);
    expect(orders.filter((order) => ruleHolds(parts, order.slice(0, gaps)))).toHaveLength(1);
    expect(ruleHolds(parts, words.slice(0, gaps)), "tapped from left to right").toBe(false);

    const at = (word: string) => title.toLowerCase().indexOf(word.toLowerCase());
    const named = words.filter((word) => at(word) >= 0).sort((a, b) => at(a) - at(b));
    if (named.length >= gaps) expect(ruleHolds(parts, named.slice(0, gaps)), "in the order of the title").toBe(false);

    const capital = words.map((word) => word[0] !== word[0].toLowerCase());
    expect(new Set(capital).size, "a capital would tell which word begins the sentence").toBe(1);
    expect(Math.max(...words.map((word) => word.length))).toBeLessThanOrEqual(MAX_WORD);
    for (const word of words) expect(`${hint.explain} ${hint.ask}`.toLowerCase(), "the hint does not say the word").not.toContain(word.toLowerCase());
  });
});
