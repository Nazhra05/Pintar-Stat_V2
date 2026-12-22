import { describe, expect, it } from "vitest";
import {
  ABSOLUTE_CHANGE_QUESTION,
  HARVEST_DROP_QUESTION,
  KELAS_2_4_ID,
  KELAS_2_4_TOTAL_STEPS,
  RELATIVE_GROWTH_QUESTION,
  SLOPE_EXPLORER_ROWS,
  computeAbsoluteChange,
  computePercentChange,
  computeSlopeGeometry,
  createInitialChoiceState,
  hasViewedBothSlopeModes,
  recordSlopeView,
  retryChoice,
  selectChoice,
  shouldShowChoiceWhy,
  submitChoice,
  toggleChoiceWhy,
} from "./kelas-2-4";

describe("kelas-2-4 domain logic", () => {
  it("exports expected lesson identity and step count", () => {
    expect(KELAS_2_4_ID).toBe("kelas-2-4");
    expect(KELAS_2_4_TOTAL_STEPS).toBe(4);
  });

  it("computes absolute change and percent change accurately", () => {
    expect(computeAbsoluteChange(10, 20)).toBe(10);
    expect(computePercentChange(10, 20)).toBe(100);

    expect(computeAbsoluteChange(100, 110)).toBe(10);
    expect(computePercentChange(100, 110)).toBe(10);

    expect(computeAbsoluteChange(200, 250)).toBe(50);
    expect(computePercentChange(200, 250)).toBe(25);

    expect(computeAbsoluteChange(20, 40)).toBe(20);
    expect(computePercentChange(20, 40)).toBe(100);

    expect(computeAbsoluteChange(80, 60)).toBe(-20);
    expect(computePercentChange(80, 60)).toBe(-25);

    expect(computePercentChange(0, 10)).toBeNull();
  });

  it("tracks both slope explorer view modes idempotently", () => {
    expect(hasViewedBothSlopeModes(["absolute"])).toBe(false);
    expect(hasViewedBothSlopeModes(["percent"])).toBe(false);

    const once = recordSlopeView(["absolute"], "absolute");
    expect(once).toEqual(["absolute"]);
    expect(hasViewedBothSlopeModes(once)).toBe(false);

    const both = recordSlopeView(once, "percent");
    expect(both).toEqual(["absolute", "percent"]);
    expect(hasViewedBothSlopeModes(both)).toBe(true);
  });

  it("gives both kecamatan identical vertical rise in absolute mode and sharp divergence in percent mode", () => {
    const absGeom = computeSlopeGeometry(SLOPE_EXPLORER_ROWS, "absolute");
    const absA = absGeom.find((item) => item.id === "kec-a");
    const absB = absGeom.find((item) => item.id === "kec-b");
    expect(absA).toBeDefined();
    expect(absB).toBeDefined();

    const riseA = absA!.yStart - absA!.yEnd;
    const riseB = absB!.yStart - absB!.yEnd;
    expect(riseA).toBeGreaterThan(0);
    expect(Math.abs(riseA - riseB)).toBeLessThan(0.001);
    expect(absA!.yStart).not.toBe(absB!.yStart);

    const pctGeom = computeSlopeGeometry(SLOPE_EXPLORER_ROWS, "percent");
    const pctA = pctGeom.find((item) => item.id === "kec-a");
    const pctB = pctGeom.find((item) => item.id === "kec-b");
    expect(pctA).toBeDefined();
    expect(pctB).toBeDefined();

    expect(pctA!.yStart).toBe(pctB!.yStart);
    const pctRiseA = pctA!.yStart - pctA!.yEnd;
    const pctRiseB = pctB!.yStart - pctB!.yEnd;
    expect(pctRiseA).toBeGreaterThan(pctRiseB * 5);
    expect(pctRiseB).toBeGreaterThan(0);
  });

  it("locks choices on wrong attempts and unlocks Kenapa? only from attempt 2 or right answer", () => {
    let state = createInitialChoiceState();
    expect(shouldShowChoiceWhy(state)).toBe(false);

    state = selectChoice(state, "pauh-duo-20");
    expect(state.selectedId).toBe("pauh-duo-20");

    state = submitChoice(state, ABSOLUTE_CHANGE_QUESTION);
    expect(state.status).toBe("wrong");
    expect(state.attempts).toBe(1);
    expect(shouldShowChoiceWhy(state)).toBe(false);

    // Selection is locked while wrong.
    state = selectChoice(state, "sangir-50");
    expect(state.selectedId).toBe("pauh-duo-20");

    state = retryChoice(state);
    expect(state.status).toBe("idle");
    expect(state.selectedId).toBeNull();
    expect(state.attempts).toBe(1);

    state = selectChoice(state, "same");
    state = submitChoice(state, ABSOLUTE_CHANGE_QUESTION);
    expect(state.status).toBe("wrong");
    expect(state.attempts).toBe(2);
    expect(shouldShowChoiceWhy(state)).toBe(true);

    state = toggleChoiceWhy(state);
    expect(state.whyOpen).toBe(true);

    state = retryChoice(state);
    expect(state.whyOpen).toBe(false);

    state = selectChoice(state, "sangir-50");
    state = submitChoice(state, ABSOLUTE_CHANGE_QUESTION);
    expect(state.status).toBe("right");
    expect(state.attempts).toBe(3);
    expect(shouldShowChoiceWhy(state)).toBe(true);
  });

  it("uses exact required correct options and non-spoiling wrong explanations", () => {
    expect(ABSOLUTE_CHANGE_QUESTION.correctId).toBe("sangir-50");
    expect(RELATIVE_GROWTH_QUESTION.correctId).toBe("pauh-duo-100");
    expect(HARVEST_DROP_QUESTION.correctId).toBe("both-change-percent");

    expect(ABSOLUTE_CHANGE_QUESTION.wrongWhy.toLowerCase()).not.toContain("sangir");
    expect(RELATIVE_GROWTH_QUESTION.wrongWhy.toLowerCase()).not.toContain("pauh duo");
    expect(HARVEST_DROP_QUESTION.wrongWhy.toLowerCase()).not.toContain("25%");

    for (const q of [
      ABSOLUTE_CHANGE_QUESTION,
      RELATIVE_GROWTH_QUESTION,
      HARVEST_DROP_QUESTION,
    ]) {
      expect(q.choices).toHaveLength(3);
      for (const c of q.choices) {
        expect(c.label).not.toContain("·");
        expect(c.label).not.toContain("✓");
        expect(c.label).not.toContain("✕");
      }
      expect(q.wrongWhy).not.toContain("·");
      expect(q.rightWhy).not.toContain("·");
    }
  });
});
