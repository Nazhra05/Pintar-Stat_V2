import { describe, expect, it } from "vitest";
import {
  DISCOVERY_CHOICES,
  DISCOVERY_ROWS,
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
  commitExplicitAnswer,
  computeReportedAverage,
  createInitialExplicitCommitState,
  createInitialTriageState,
  evaluateDiscoveryChoice,
  isTriageComplete,
  retryExplicitCommit,
  selectExplicitOption,
} from "@/domain/learning/kelas-1-4";

describe("kelas-1-4 domain", () => {
  it("defines a 5-screen lesson arc with official non-spoiler data", () => {
    expect(TOTAL_LESSON_STEPS).toBe(5);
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
    expect(TRANSFER_OPTIONS.filter((opt) => opt.isCorrect)).toHaveLength(1);
    expect(TRANSFER_OPTIONS.find((opt) => opt.isCorrect)?.id).toBe("accurate");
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

  it("runs direct_instant triage with delayed Kenapa after second miss and unlocks on 4 placements", () => {
    let state = createInitialTriageState();
    expect(isTriageComplete(state)).toBe(false);

    const firstCard = TRIAGE_CARDS[0];
    const miss1 = attemptTriagePlacement(state, firstCard.id, "nol");
    expect(miss1.result).toBe("wrong");
    expect(miss1.showWhy).toBe(false);
    expect(miss1.nextState.placements[firstCard.id]).toBeUndefined();
    expect(miss1.nextState.attempts[firstCard.id]).toBe(1);

    const miss2 = attemptTriagePlacement(miss1.nextState, firstCard.id, "nol");
    expect(miss2.result).toBe("wrong");
    expect(miss2.showWhy).toBe(true);
    expect(miss2.whyText).toBe(firstCard.wrongWhyNoSpoiler);
    expect(miss2.nextState.attempts[firstCard.id]).toBe(2);

    state = miss2.nextState;
    for (const card of TRIAGE_CARDS) {
      const hit = attemptTriagePlacement(state, card.id, card.expected);
      expect(hit.result).toBe("right");
      expect(hit.showWhy).toBe(true);
      expect(hit.whyText).toBe(card.rightWhy);
      state = hit.nextState;
    }

    expect(isTriageComplete(state)).toBe(true);
  });

  it("enforces explicit_commit lock on wrong, retry keeping attempt count, and Kenapa on 2nd miss", () => {
    let state = createInitialExplicitCommitState();
    expect(commitExplicitAnswer(state, "10", "Hint")).toMatchObject({
      result: "wrong",
      showWhy: false,
    });

    state = selectExplicitOption(state, "7,5");
    const firstCommit = commitExplicitAnswer(state, "10", "Consequence note");
    expect(firstCommit.result).toBe("wrong");
    expect(firstCommit.showWhy).toBe(false);
    expect(firstCommit.nextState.phase).toBe("wrong_locked");
    expect(firstCommit.nextState.attempts).toBe(1);

    // Selection is ignored while locked.
    expect(selectExplicitOption(firstCommit.nextState, "10").selectedId).toBe("7,5");

    const retried = retryExplicitCommit(firstCommit.nextState);
    expect(retried.phase).toBe("idle");
    expect(retried.selectedId).toBeNull();
    expect(retried.attempts).toBe(1);

    const secondTry = selectExplicitOption(retried, "30");
    const secondCommit = commitExplicitAnswer(secondTry, "10", "Consequence note");
    expect(secondCommit.result).toBe("wrong");
    expect(secondCommit.showWhy).toBe(true);
    expect(secondCommit.whyText).toBe("Consequence note");
    expect(secondCommit.nextState.phase).toBe("wrong_locked");
    expect(secondCommit.nextState.attempts).toBe(2);

    const retryAgain = retryExplicitCommit(secondCommit.nextState);
    const rightTry = selectExplicitOption(retryAgain, "10");
    const rightCommit = commitExplicitAnswer(rightTry, "10", "Consequence note");
    expect(rightCommit.result).toBe("right");
    expect(rightCommit.showWhy).toBe(true);
    expect(rightCommit.nextState.phase).toBe("right");
  });
});
