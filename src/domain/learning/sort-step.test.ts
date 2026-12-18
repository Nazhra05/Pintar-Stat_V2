import { describe, expect, it } from "vitest";
import { startSort, sortStep } from "./sort-step";

const trays = ["mentah", "olah", "mentah", "olah"] as const;
const trayOf = (card: number) => trays[card];

describe("sortStep", () => {
  it("places a card answered right on the first try", () => {
    const { state, result } = sortStep(startSort([0, 1, 3]), trayOf, "mentah", [3]);
    expect(result).toBe("right");
    expect(state.placed).toEqual([{ card: 0, tray: "mentah" }]);
    expect(state.queue).toEqual([1, 3]);
  });

  it("keeps a missed card in front so the learner can try again", () => {
    const { state, result } = sortStep(startSort([0, 1, 3]), trayOf, "olah", [3]);
    expect(result).toBe("wrong");
    expect(state.queue).toEqual([0, 1, 3]);
    expect(state.misses[0]).toBe(1);
    expect(state.placed).toEqual([]);
  });

  it("sends a card right after a miss to the end once, before the transfer card", () => {
    const missed = sortStep(startSort([0, 1, 3]), trayOf, "olah", [3]).state;
    const { state, result } = sortStep(missed, trayOf, "mentah", [3]);
    expect(result).toBe("again-later");
    expect(state.queue).toEqual([1, 0, 3]);
    expect(state.placed).toEqual([]);
  });

  it("places the card when it comes back and is answered right", () => {
    let s = sortStep(startSort([0, 1, 3]), trayOf, "olah", [3]).state;
    s = sortStep(s, trayOf, "mentah", [3]).state; // again later
    s = sortStep(s, trayOf, "olah", [3]).state; // card 1 right
    const { state, result } = sortStep(s, trayOf, "mentah", [3]); // card 0 back
    expect(result).toBe("right");
    expect(state.placed.map((p) => p.card)).toEqual([1, 0]);
  });

  it("does not send a card back a second time", () => {
    let s = sortStep(startSort([0, 1, 3]), trayOf, "olah", [3]).state;
    s = sortStep(s, trayOf, "mentah", [3]).state; // card 0 sent back: [1, 0, 3]
    s = sortStep(s, trayOf, "olah", [3]).state; // card 1 right: [0, 3]
    s = sortStep(s, trayOf, "olah", [3]).state; // card 0 missed again
    const { result } = sortStep(s, trayOf, "mentah", [3]);
    expect(result).toBe("right");
  });

  it("places a card right after a miss when only the transfer card is left behind it", () => {
    const missed = sortStep(startSort([0, 3]), trayOf, "olah", [3]).state;
    expect(sortStep(missed, trayOf, "mentah", [3]).result).toBe("right");
  });
});
