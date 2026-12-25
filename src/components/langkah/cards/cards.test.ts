import { describe, expect, it } from "vitest";
import { ALL_STEP_KEYS, stepKeyByTitle } from "@/domain/learning/kelas-meta";
import { LANGKAH_CARDS } from "./index";

describe("the cards of Pustaka", () => {
  it("has the card of every Langkah in its own place", () => {
    expect(ALL_STEP_KEYS.map((key) => stepKeyByTitle(LANGKAH_CARDS[key].title))).toEqual(ALL_STEP_KEYS);
  });
});
