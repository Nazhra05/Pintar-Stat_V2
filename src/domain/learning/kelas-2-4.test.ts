import { describe, expect, it } from "vitest";
import { shuffled } from "./practice-queue";
import {
  ABSOLUTE_CHANGE_QUESTION,
  HARVEST_DROP_QUESTION,
  KELAS_2_4_ID,
  KELAS_2_4_TOTAL_STEPS,
  SLOPE_EXPLORER_ROWS,
  computeAbsoluteChange,
  computePercentChange,
  computeSlopeGeometry,
  createInitialChoiceState,
  evaluatePercentChangeAnswer,
  getQuestionWrongWhy,
  hasViewedBothSlopeModes,
  recordSlopeView,
  retryChoice,
  selectChoice,
  shouldShowChoiceWhy,
  submitChoice,
  submitPercentChange,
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

  it("locks choices on wrong attempts and unlocks diagnostic why on first miss", () => {
    let state = createInitialChoiceState();
    expect(shouldShowChoiceWhy(state)).toBe(false);

    state = selectChoice(state, "pauh-duo-20");
    expect(state.selectedId).toBe("pauh-duo-20");

    state = submitChoice(state, ABSOLUTE_CHANGE_QUESTION);
    expect(state.status).toBe("wrong");
    expect(state.attempts).toBe(1);
    expect(shouldShowChoiceWhy(state)).toBe(true);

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

  it("removes pre-computed giveaways, adds plausible equal-length distractors, and supports shuffling", () => {
    expect(ABSOLUTE_CHANGE_QUESTION.correctId).toBe("sangir-50");
    expect(HARVEST_DROP_QUESTION.correctId).toBe("both-change-percent");

    for (const c of ABSOLUTE_CHANGE_QUESTION.choices) {
      expect(c.label).not.toContain("bertambah 50");
      expect(c.label).not.toContain("bertambah 20");
    }
    const s4Lengths = HARVEST_DROP_QUESTION.choices.map((c) => c.label.length);
    expect(Math.max(...s4Lengths) / Math.min(...s4Lengths)).toBeLessThan(1.2);
    expect(HARVEST_DROP_QUESTION.choices.map((c) => c.label)).toContain(
      "Turun 20 ton (33,3%) dibanding tahun lalu"
    );
    expect(HARVEST_DROP_QUESTION.choices.map((c) => c.label)).toContain(
      "Turun 20 ton (20%) dibanding tahun lalu"
    );

    for (const q of [
      ABSOLUTE_CHANGE_QUESTION,
      HARVEST_DROP_QUESTION,
    ]) {
      expect(q.choices).toHaveLength(3);
      const reordered = shuffled(q.choices, () => 0.1);
      expect(reordered[0].id).not.toBe(q.correctId);
      for (const c of q.choices) {
        expect(c.label).not.toContain("·");
        expect(c.label).not.toContain("✓");
        expect(c.label).not.toContain("✕");
      }
      expect(q.wrongWhy).not.toContain("·");
      expect(q.rightWhy).not.toContain("·");
    }
  });

  it("provides distractor-specific wrong explanations without spoiling the right answer", () => {
    const s2a = getQuestionWrongWhy(ABSOLUTE_CHANGE_QUESTION, "pauh-duo-20");
    const s2b = getQuestionWrongWhy(ABSOLUTE_CHANGE_QUESTION, "same");
    expect(s2a).not.toBe(s2b);
    expect(s2a.toLowerCase()).not.toContain("sangir");
    expect(s2a).not.toContain("satunya");

    const s4a = getQuestionWrongWhy(HARVEST_DROP_QUESTION, "wrong-base-current");
    const s4b = getQuestionWrongWhy(HARVEST_DROP_QUESTION, "wrong-percent-delta");
    expect(s4a).not.toBe(s4b);
    expect(s4a).toContain("60");
    expect(s4b).toContain("20");
    expect(s4a).not.toContain("25%");
    expect(s4b).not.toContain("25%");
  });
});

describe("kelas-2-4 percent change the learner works out", () => {
  it("accepts 25 and names the points, wrong base and ratio slips", () => {
    expect(evaluatePercentChangeAnswer("25%")?.correct).toBe(true);
    expect(evaluatePercentChangeAnswer("50")?.whyText).toContain("belum persen");
    expect(evaluatePercentChangeAnswer("20")?.whyText).toContain("tahun ini");
    expect(evaluatePercentChangeAnswer("125")?.whyText).toContain("bertambah");
    expect(evaluatePercentChangeAnswer("10")?.correct).toBe(false);
  });

  it("locks a checked number and waits for a number", () => {
    const empty = createInitialChoiceState();
    expect(submitPercentChange(empty)).toBe(empty);
    const wrong = submitPercentChange(selectChoice(empty, "50"));
    expect(wrong.status).toBe("wrong");
    expect(retryChoice(wrong).selectedId).toBeNull();
    expect(submitPercentChange(selectChoice(empty, "25")).status).toBe("right");
  });
});
