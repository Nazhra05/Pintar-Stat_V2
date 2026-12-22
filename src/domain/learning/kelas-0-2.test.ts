import { describe, expect, it } from "vitest";
import {
  ANNUAL_SCALE_RECAP,
  ANNUAL_SCALE_TOTAL,
  FERTILIZER_REQUESTS,
  IRRIGATION_REPORTS,
  KECAMATAN_LIST,
  TRANSFER_TARGET_KECAMATAN,
  applyGroupingChoice,
  buildGroupingWhyText,
  countByKecamatan,
  evaluateScaleChoice,
  evaluateTransferCount,
  getInitialGroupingState,
  getTransferExpectedCount,
  getTransferWrongWhy,
} from "./kelas-0-2";

describe("kelas-0-2 domain data integrity", () => {
  it("defines 7 irrigation damage reports with counts 4, 2, 1", () => {
    expect(IRRIGATION_REPORTS).toHaveLength(7);
    const counts = countByKecamatan(IRRIGATION_REPORTS);
    expect(counts).toEqual({
      sangir: 4,
      "sungai-pagu": 2,
      "pauh-duo": 1,
    });
    expect(KECAMATAN_LIST.map((item) => item.id)).toEqual([
      "sangir",
      "sungai-pagu",
      "pauh-duo",
    ]);
  });

  it("defines annual scale recap summing to 360 across 3 kecamatan rows", () => {
    expect(ANNUAL_SCALE_TOTAL).toBe(360);
    expect(ANNUAL_SCALE_RECAP).toHaveLength(3);
    const sum = ANNUAL_SCALE_RECAP.reduce((acc, row) => acc + row.count, 0);
    expect(sum).toBe(360);
    expect(ANNUAL_SCALE_RECAP).toEqual([
      { id: "sangir", label: "Sangir", count: 195 },
      { id: "sungai-pagu", label: "Sungai Pagu", count: 102 },
      { id: "pauh-duo", label: "Pauh Duo", count: 63 },
    ]);
  });

  it("defines 6 fertilizer aid requests with Pauh Duo appearing 3 times", () => {
    expect(FERTILIZER_REQUESTS).toHaveLength(6);
    const counts = countByKecamatan(FERTILIZER_REQUESTS);
    expect(counts).toEqual({
      "pauh-duo": 3,
      sangir: 2,
      "sungai-pagu": 1,
    });
    expect(TRANSFER_TARGET_KECAMATAN).toBe("pauh-duo");
    expect(getTransferExpectedCount()).toBe(3);
  });
});

describe("direct_instant grouping evaluation", () => {
  it("accepts a matching bucket immediately, grows count by 1, and advances slip", () => {
    const start = getInitialGroupingState();
    const firstSlip = IRRIGATION_REPORTS[0];
    const result = applyGroupingChoice(start, firstSlip.kecamatanId);

    expect(result.outcome).toBe("right");
    expect(result.completedNow).toBe(false);
    expect(result.state.currentIndex).toBe(1);
    expect(result.state.counts[firstSlip.kecamatanId]).toBe(1);
    expect(result.showWhy).toBe(true);
  });

  it("rejects a mismatch without advancing and unlocks why clue only from the 2nd miss", () => {
    const start = getInitialGroupingState();
    const firstSlip = IRRIGATION_REPORTS[0];
    const wrongTarget = firstSlip.kecamatanId === "sangir" ? "pauh-duo" : "sangir";

    const miss1 = applyGroupingChoice(start, wrongTarget);
    expect(miss1.outcome).toBe("wrong");
    expect(miss1.missCount).toBe(1);
    expect(miss1.showWhy).toBe(false);
    expect(miss1.state.currentIndex).toBe(0);
    expect(miss1.state.counts[wrongTarget]).toBe(0);

    const miss2 = applyGroupingChoice(miss1.state, wrongTarget);
    expect(miss2.outcome).toBe("wrong");
    expect(miss2.missCount).toBe(2);
    expect(miss2.showWhy).toBe(true);
    expect(miss2.state.currentIndex).toBe(0);
    expect(miss2.state.counts[wrongTarget]).toBe(0);

    const clue = buildGroupingWhyText("wrong", wrongTarget, false, "sangir");
    expect(clue.toLowerCase()).not.toContain("sangir");
    expect(clue.toLowerCase()).not.toContain("pauh duo");
    expect(clue.toLowerCase()).not.toContain("sungai pagu");
  });

  it("completes all 7 slips with exact final bar totals and proves Screen 1 prediction", () => {
    let state = getInitialGroupingState();
    let lastResult = null;

    for (const report of IRRIGATION_REPORTS) {
      lastResult = applyGroupingChoice(state, report.kecamatanId);
      state = lastResult.state;
    }

    expect(state.completed).toBe(true);
    expect(state.currentIndex).toBe(7);
    expect(state.counts).toEqual({
      sangir: 4,
      "sungai-pagu": 2,
      "pauh-duo": 1,
    });
    expect(lastResult?.completedNow).toBe(true);

    const rightPredictionWhy = buildGroupingWhyText("right", "pauh-duo", true, "sangir");
    expect(rightPredictionWhy.toLowerCase()).toContain("tebakan awalmu tepat");
    expect(rightPredictionWhy).toContain("Sangir");
    expect(rightPredictionWhy).toContain("4");

    const otherPredictionWhy = buildGroupingWhyText("right", "pauh-duo", true, "pauh-duo");
    expect(otherPredictionWhy).toContain("Pauh Duo");
    expect(otherPredictionWhy).toContain("Sangir");
    expect(otherPredictionWhy).toContain("4");

    const idleAfterComplete = applyGroupingChoice(state, "sangir");
    expect(idleAfterComplete.state).toEqual(state);
    expect(idleAfterComplete.completedNow).toBe(false);
  });
});

describe("explicit_commit scale compression & transfer checks", () => {
  it("evaluates scale compression and surfaces why on first wrong attempt", () => {
    const wrong1 = evaluateScaleChoice("360-rows", 0);
    expect(wrong1).toEqual({
      correct: false,
      wrongAttempts: 1,
      showWhy: true,
      locked: true,
    });

    const right = evaluateScaleChoice("three-rows", wrong1.wrongAttempts);
    expect(right).toEqual({
      correct: true,
      wrongAttempts: 1,
      showWhy: true,
      locked: true,
    });
  });

  it("evaluates transfer fertilizer count on first miss with distractor-aware feedback", () => {
    const wrong0 = evaluateTransferCount(0, 0);
    expect(wrong0).toEqual({
      correct: false,
      wrongAttempts: 1,
      showWhy: true,
      locked: true,
    });

    const wrong2 = evaluateTransferCount(2, wrong0.wrongAttempts);
    expect(wrong2).toEqual({
      correct: false,
      wrongAttempts: 2,
      showWhy: true,
      locked: true,
    });

    const why0 = getTransferWrongWhy(0);
    const why2 = getTransferWrongWhy(2);
    const why6 = getTransferWrongWhy(6);
    expect(why0).not.toBe(why2);
    expect(why2).not.toBe(why6);
    expect(why6).toContain("6");

    const right = evaluateTransferCount(3, wrong2.wrongAttempts);
    expect(right).toEqual({
      correct: true,
      wrongAttempts: 2,
      showWhy: true,
      locked: true,
    });
  });
});
