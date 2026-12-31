import { describe, expect, it } from "vitest";
import { shuffled, seededRandom } from "./practice-queue";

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
