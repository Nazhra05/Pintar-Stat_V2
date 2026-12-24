import { describe, expect, it } from "vitest";
import {
  DISCOVERY_CHOICES,
  DISCOVERY_ROWS,
  FINAL_FAULT_CELLS,
  FINAL_PICK_PROMPT,
  FINAL_ROWS,
  evaluateFinalPick,
  evaluateFinalRepair,
  MEAN_BEAM_AXIS_MAX,
  MEAN_CHOICES,
  MEAN_CORRECT_VALUE,
  MEAN_REPORTED_COUNT,
  MEAN_ROWS,
  MEAN_TOTAL_COUNT,
  MEAN_ZERO_FILLED_VALUE,
  TOTAL_LESSON_STEPS,
  TRANSFER_OPTIONS,
  TRIAGE_CARDS,
  attemptTriagePlacement,
  commitDiscoveryGate,
  commitExplicitAnswer,
  computeReportedAverage,
  createInitialDiscoveryGateState,
  createInitialExplicitCommitState,
  createInitialTriageState,
  evaluateDiscoveryChoice,
  getMeanBeamState,
  getMeanWrongWhy,
  getTransferWrongWhy,
  isTriageComplete,
  retryExplicitCommit,
  selectDiscoveryGateChoice,
  selectExplicitOption,
} from "@/domain/learning/kelas-1-4";
import { requeueFirst } from "@/domain/learning/practice-queue";

describe("kelas-1-4 domain", () => {
  it("defines a 6-screen lesson arc with official non-spoiler data", () => {
    expect(TOTAL_LESSON_STEPS).toBe(6);
    expect(DISCOVERY_ROWS).toHaveLength(5);
    expect(DISCOVERY_CHOICES).toHaveLength(3);
    expect(TRIAGE_CARDS.map((card) => card.expected)).toEqual([
      "kosong",
      "nol",
      "nol",
      "kosong",
    ]);
    expect(MEAN_ROWS).toHaveLength(4);
    expect(MEAN_REPORTED_COUNT).toBe(3);
    expect(MEAN_TOTAL_COUNT).toBe(4);
    expect(MEAN_CORRECT_VALUE).toBe(10);
    expect(MEAN_ZERO_FILLED_VALUE).toBe(7.5);
    expect(MEAN_CHOICES.map((c) => c.id)).toEqual(["10", "7,5", "30"]);
    expect(MEAN_BEAM_AXIS_MAX).toBeGreaterThanOrEqual(30);
    expect(TRANSFER_OPTIONS.filter((opt) => opt.isCorrect)).toHaveLength(1);
    expect(TRANSFER_OPTIONS.find((opt) => opt.isCorrect)?.id).toBe("accurate");
    for (const card of TRIAGE_CARDS) {
      expect(card.text).not.toMatch(/melapor resmi: tidak ada/i);
    }
    for (const opt of TRANSFER_OPTIONS) {
      expect(opt.footnote).not.toMatch(/^\*/);
      expect(opt.rows.some((r) => r.hasNoteMark)).toBe(false);
    }
  });

  it("computes reported-only average without treating null as zero", () => {
    expect(computeReportedAverage([6, 4, 5, null, null])).toEqual({
      total: 15,
      reportedCount: 3,
      totalCount: 5,
      average: 5,
    });
    expect(computeReportedAverage([6, 4, 5, 0, 0])).toEqual({
      total: 15,
      reportedCount: 5,
      totalCount: 5,
      average: 3,
    });
    expect(computeReportedAverage([12, 8, 10, null])).toEqual({
      total: 30,
      reportedCount: 3,
      totalCount: 4,
      average: 10,
    });
    expect(computeReportedAverage([12, 8, 10, 0])).toEqual({
      total: 30,
      reportedCount: 4,
      totalCount: 4,
      average: 7.5,
    });
    expect(computeReportedAverage([null, null])).toEqual({
      total: 0,
      reportedCount: 0,
      totalCount: 2,
      average: null,
    });
  });

  it("accepts every discovery choice and explains both 3,0 and 5,0 averages", () => {
    for (const choice of DISCOVERY_CHOICES) {
      const result = evaluateDiscoveryChoice(choice.id);
      expect(result.choiceId).toBe(choice.id);
      expect(result.feedbackLabel).toContain("3,0");
      expect(result.feedbackLabel).toContain("5,0");
      expect(result.feedbackLabel).toContain("3 kecamatan");
    }
  });

  it("gates Screen 1 discovery reveal behind explicit Periksa commit", () => {
    let gate = createInitialDiscoveryGateState();
    expect(gate.revealed).toBe(false);
    gate = selectDiscoveryGateChoice(gate, "lower");
    expect(gate.choiceId).toBe("lower");
    expect(gate.revealed).toBe(false);
    gate = commitDiscoveryGate(gate);
    expect(gate.revealed).toBe(true);
    // Selection is locked after reveal
    gate = selectDiscoveryGateChoice(gate, "higher");
    expect(gate.choiceId).toBe("lower");
  });

  it("keeps MeanBeamVisual spoiler-free before Periksa and allows 30 on axis", () => {
    const idleBeam = getMeanBeamState("idle", null);
    expect(idleBeam.fulcrumValue).toBeNull();
    expect(idleBeam.captionText).not.toContain("7,5");
    expect(idleBeam.captionText).not.toContain("10");

    const wrong30 = getMeanBeamState("wrong_locked", "30");
    expect(wrong30.fulcrumValue).toBe(30);

    const rightBeam = getMeanBeamState("right", "10");
    expect(rightBeam.fulcrumValue).toBe(10);
  });

  it("runs direct_instant triage with first-miss wrongWhyNoSpoiler and requeue support", () => {
    let state = createInitialTriageState();
    expect(isTriageComplete(state)).toBe(false);

    const firstCard = TRIAGE_CARDS[0];
    const miss1 = attemptTriagePlacement(state, firstCard.id, "nol");
    expect(miss1.result).toBe("wrong");
    expect(miss1.showWhy).toBe(true);
    expect(miss1.whyText).toBe(firstCard.wrongWhyNoSpoiler);
    expect(miss1.nextState.placements[firstCard.id]).toBeUndefined();
    expect(miss1.nextState.attempts[firstCard.id]).toBe(1);

    const requeued = requeueFirst([...TRIAGE_CARDS]);
    expect(requeued[requeued.length - 1]?.id).toBe(firstCard.id);

    state = miss1.nextState;
    for (const card of TRIAGE_CARDS) {
      const hit = attemptTriagePlacement(state, card.id, card.expected);
      expect(hit.result).toBe("right");
      expect(hit.showWhy).toBe(true);
      expect(hit.whyText).toBe(card.rightWhy);
      state = hit.nextState;
    }

    expect(isTriageComplete(state)).toBe(true);
  });

  it("enforces explicit_commit lock on wrong and shows option-specific diagnostic feedback on 1st miss", () => {
    let state = createInitialExplicitCommitState();
    expect(commitExplicitAnswer(state, "10", "Hint")).toMatchObject({
      result: "wrong",
      showWhy: false,
    });

    state = selectExplicitOption(state, "7,5");
    const firstCommit = commitExplicitAnswer(state, "10", getMeanWrongWhy("7,5"));
    expect(firstCommit.result).toBe("wrong");
    expect(firstCommit.showWhy).toBe(true);
    expect(firstCommit.whyText).toBe(getMeanWrongWhy("7,5"));
    expect(firstCommit.nextState.phase).toBe("wrong_locked");
    expect(firstCommit.nextState.attempts).toBe(1);

    // Selection is ignored while locked.
    expect(selectExplicitOption(firstCommit.nextState, "10").selectedId).toBe("7,5");

    const retried = retryExplicitCommit(firstCommit.nextState);
    expect(retried.phase).toBe("idle");
    expect(retried.selectedId).toBeNull();
    expect(retried.attempts).toBe(1);

    const secondTry = selectExplicitOption(retried, "30");
    const secondCommit = commitExplicitAnswer(secondTry, "10", getMeanWrongWhy("30"));
    expect(secondCommit.result).toBe("wrong");
    expect(secondCommit.showWhy).toBe(true);
    expect(secondCommit.whyText).toBe(getMeanWrongWhy("30"));
    expect(secondCommit.whyText).not.toBe(getMeanWrongWhy("7,5"));
    expect(getTransferWrongWhy("all-zero")).not.toBe(getTransferWrongWhy("all-blank"));

    const retryAgain = retryExplicitCommit(secondCommit.nextState);
    const rightTry = selectExplicitOption(retryAgain, "10");
    const rightCommit = commitExplicitAnswer(rightTry, "10", getMeanWrongWhy("7,5"));
    expect(rightCommit.result).toBe("right");
    expect(rightCommit.showWhy).toBe(true);
    expect(rightCommit.nextState.phase).toBe("right");
  });
});

describe("the closing table with unannounced faults", () => {
  const cellText = (id: string) => {
    const split = id.lastIndexOf("-");
    return FINAL_ROWS.find((row) => row.id === id.slice(0, split))?.cells[Number(id.slice(split + 1))];
  };

  it("holds one fault of each kind and does not announce them", () => {
    expect(FINAL_FAULT_CELLS.map(cellText)).toEqual(["9 pos", "9.600", "KPGD", ""]);
    expect(FINAL_PICK_PROMPT).not.toMatch(/satuan|kosong|singkatan|kata/i);
  });

  it("accepts exactly the cells that must be repaired", () => {
    expect(evaluateFinalPick(FINAL_FAULT_CELLS).correct).toBe(true);
    expect(evaluateFinalPick(FINAL_FAULT_CELLS.slice(1)).correct).toBe(false);
    expect(evaluateFinalPick([...FINAL_FAULT_CELLS, "sangir-1"]).correct).toBe(false);
  });

  it("accepts the repair in the unit of the column and names the likely slips", () => {
    expect(evaluateFinalRepair("9,6").correct).toBe(true);
    expect(evaluateFinalRepair("9.600").whyText).toContain("9.600 kilometer");
    expect(evaluateFinalRepair("9,6 km").whyText).toContain("hanya boleh berisi angka");
    expect(evaluateFinalRepair("96").correct).toBe(false);
  });
});
