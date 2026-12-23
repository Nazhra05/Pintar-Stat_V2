import { describe, expect, it } from "vitest";
import { hasAnswerPattern, practiceOrder, requeueFirst, shuffled, seededRandom } from "./practice-queue";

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

describe("seededRandom", () => {
  it("gives the same order for the same seed, so server and browser agree", () => {
    expect(shuffled(["a", "b", "c"], seededRandom(2201))).toEqual(
      shuffled(["a", "b", "c"], seededRandom(2201)),
    );
  });

  it("moves every option through every position on neighbouring seeds (R-13)", () => {
    for (const base of [1202, 2201, 2301, 2401, 4103, 5304]) {
      const orders = Array.from({ length: 21 }, (_, replay) =>
        shuffled(["a", "b", "c"], seededRandom(base + replay)),
      );
      for (const option of ["a", "b", "c"]) {
        const positions = new Set(orders.map((order) => order.indexOf(option)));
        expect(positions.size, `${option} from seed ${base}`).toBe(3);
      }
    }
  });
});
