import { describe, expect, it } from "vitest";
import { hasAnswerPattern, practiceOrder, requeueFirst, shuffled } from "./practice-queue";

// Deterministic stand-in for Math.random.
function seq(...values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}

describe("hasAnswerPattern", () => {
  it("flags strict alternation", () => {
    expect(hasAnswerPattern(["a", "b", "a", "b", "a"])).toBe(true);
  });

  it("flags three of the same answer in a row", () => {
    expect(hasAnswerPattern(["a", "a", "a", "b"])).toBe(true);
  });

  it("flags answers grouped in order", () => {
    expect(hasAnswerPattern(["a", "b", "c"])).toBe(true);
  });

  it("accepts a mixed order", () => {
    expect(hasAnswerPattern(["a", "a", "b", "a", "b", "b"])).toBe(false);
  });
});

describe("practiceOrder", () => {
  const items = ["m1", "o1", "m2", "o2", "m3", "o3"];
  const answer = (id: string) => id[0];

  it("returns every item once", () => {
    const order = practiceOrder(items, answer, seq(0.1, 0.7, 0.3, 0.9, 0.5));
    expect([...order].sort()).toEqual([...items].sort());
  });

  it("never returns an order whose answers form a pattern", () => {
    for (let s = 1; s <= 50; s++) {
      // Small linear congruential generator, seeded per run.
      let state = s;
      const rnd = () => (state = (state * 48271) % 2147483647) / 2147483647;
      expect(hasAnswerPattern(practiceOrder(items, answer, rnd).map(answer))).toBe(false);
    }
  });

  it("keeps items listed as fixed at the end, in place", () => {
    const order = practiceOrder(items, answer, seq(0.4, 0.2, 0.8), ["o3"]);
    expect(order.at(-1)).toBe("o3");
  });
});

describe("requeueFirst", () => {
  it("moves the missed item to the end", () => {
    expect(requeueFirst(["a", "b", "c"])).toEqual(["b", "c", "a"]);
  });

  it("keeps fixed items last, so a missed item comes back before the transfer", () => {
    expect(requeueFirst(["a", "b", "t"], ["t"])).toEqual(["b", "a", "t"]);
  });

  it("leaves a single item where it is", () => {
    expect(requeueFirst(["a"])).toEqual(["a"]);
  });
});

describe("shuffled", () => {
  it("keeps every item and does not change the input", () => {
    const items = ["a", "b", "c"];
    expect(shuffled(items, () => 0).sort()).toEqual(["a", "b", "c"]);
    expect(items).toEqual(["a", "b", "c"]);
  });
});
