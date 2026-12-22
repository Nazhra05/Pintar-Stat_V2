import { describe, expect, it } from "vitest";
import {
  DEFINITION_OPTIONS,
  QUIZ_QUESTIONS,
  REGISTER_BREAKDOWN,
  REGISTER_SAMPLE_ROWS,
  TOTAL_STEPS,
  canAdvanceFromStep,
  createInitialKelas51State,
  getActiveCount,
  getDefinitionBreakdown,
  getWrongFeedback,
  goToNextStep,
  goToPreviousStep,
  hasExploredBothDefinitions,
  retryChoice,
  selectChoice,
  selectDefinition,
  submitChoice,
  toggleWhy,
} from "./kelas-5-1";

describe("kelas-5-1 domain logic", () => {
  it("defines 4 interactive steps and consistent 412 vs 389 breakdown", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(REGISTER_BREAKDOWN.uniquePatients + REGISTER_BREAKDOWN.repeatAndReferral).toBe(
      REGISTER_BREAKDOWN.totalVisits
    );
    expect(REGISTER_BREAKDOWN.uniquePatients).toBe(389);
    expect(REGISTER_BREAKDOWN.repeatAndReferral).toBe(23);
    expect(REGISTER_BREAKDOWN.totalVisits).toBe(412);
    expect(DEFINITION_OPTIONS).toHaveLength(2);
    expect(REGISTER_SAMPLE_ROWS.length).toBeGreaterThanOrEqual(4);
  });

  it("computes counts and breakdown per definition", () => {
    expect(getActiveCount("all_visits")).toBe(412);
    expect(getActiveCount("unique_patients")).toBe(389);

    expect(getDefinitionBreakdown("all_visits")).toEqual({
      includedUnique: 389,
      includedRepeat: 23,
      excludedRepeat: 0,
      total: 412,
    });

    expect(getDefinitionBreakdown("unique_patients")).toEqual({
      includedUnique: 389,
      includedRepeat: 0,
      excludedRepeat: 23,
      total: 389,
    });
  });

  it("requires exploring both definitions before advancing from step 0", () => {
    let state = createInitialKelas51State();
    expect(state.currentStep).toBe(0);
    expect(state.activeDefinition).toBe("all_visits");
    expect(state.visitedDefinitions).toEqual(["all_visits"]);
    expect(hasExploredBothDefinitions(state)).toBe(false);
    expect(canAdvanceFromStep(state, 0)).toBe(false);

    // Selecting the same definition again does not unlock advancement
    state = selectDefinition(state, "all_visits");
    expect(hasExploredBothDefinitions(state)).toBe(false);
    expect(goToNextStep(state).currentStep).toBe(0);

    // Exploring the second definition unlocks step 0
    state = selectDefinition(state, "unique_patients");
    expect(hasExploredBothDefinitions(state)).toBe(true);
    expect(canAdvanceFromStep(state, 0)).toBe(true);

    // Switching back keeps both visited
    state = selectDefinition(state, "all_visits");
    expect(hasExploredBothDefinitions(state)).toBe(true);
    expect(goToNextStep(state).currentStep).toBe(1);
  });

  it("locks wrong choices, tracks attempts, and reveals Kenapa only at attempt 2+", () => {
    const q2 = QUIZ_QUESTIONS.sameRegister;
    const wrongOptions = q2.options.filter((o) => o.id !== q2.correctOptionId);
    expect(wrongOptions.length).toBeGreaterThanOrEqual(2);

    let state = goToNextStep(
      selectDefinition(createInitialKelas51State(), "unique_patients")
    );
    expect(state.currentStep).toBe(1);

    // Cannot submit with no selection
    expect(submitChoice(state, "sameRegister")).toEqual(state);

    // First wrong attempt
    state = selectChoice(state, "sameRegister", wrongOptions[0].id);
    state = submitChoice(state, "sameRegister");
    let qState = state.questions.sameRegister;
    expect(qState.status).toBe("wrong");
    expect(qState.attempts).toBe(1);
    expect(qState.lockedWrongIds).toEqual([wrongOptions[0].id]);
    expect(canAdvanceFromStep(state, 1)).toBe(false);

    // Cannot toggle why on attempt #1 when wrong
    state = toggleWhy(state, "sameRegister");
    expect(state.questions.sameRegister.whyOpen).toBe(false);

    // Retry resets selection and status while keeping lockedWrongIds and attempts
    state = retryChoice(state, "sameRegister");
    qState = state.questions.sameRegister;
    expect(qState.status).toBe("idle");
    expect(qState.selectedId).toBeNull();
    expect(qState.attempts).toBe(1);
    expect(qState.lockedWrongIds).toEqual([wrongOptions[0].id]);

    // Cannot re-select a locked wrong option
    state = selectChoice(state, "sameRegister", wrongOptions[0].id);
    expect(state.questions.sameRegister.selectedId).toBeNull();

    // Second wrong attempt unlocks Kenapa
    state = selectChoice(state, "sameRegister", wrongOptions[1].id);
    state = submitChoice(state, "sameRegister");
    qState = state.questions.sameRegister;
    expect(qState.status).toBe("wrong");
    expect(qState.attempts).toBe(2);
    expect(qState.lockedWrongIds).toEqual([wrongOptions[0].id, wrongOptions[1].id]);

    state = toggleWhy(state, "sameRegister");
    expect(state.questions.sameRegister.whyOpen).toBe(true);

    // Retry then select correct answer
    state = retryChoice(state, "sameRegister");
    state = selectChoice(state, "sameRegister", q2.correctOptionId);
    state = submitChoice(state, "sameRegister");
    expect(state.questions.sameRegister.status).toBe("right");
    expect(state.questions.sameRegister.attempts).toBe(3);
    expect(canAdvanceFromStep(state, 1)).toBe(true);

    // Locked after right
    state = selectChoice(state, "sameRegister", wrongOptions[0].id);
    expect(state.questions.sameRegister.selectedId).toBe(q2.correctOptionId);
  });

  it("preserves state across Kembali and forward navigation for all quiz steps", () => {
    let state = createInitialKelas51State();
    state = selectDefinition(state, "unique_patients");
    state = goToNextStep(state);

    // Solve step 1 (sameRegister)
    state = selectChoice(state, "sameRegister", QUIZ_QUESTIONS.sameRegister.correctOptionId);
    state = submitChoice(state, "sameRegister");
    state = goToNextStep(state);
    expect(state.currentStep).toBe(2);

    // Partially interact on step 2 (misledLeader), go back, and come forward again
    const wrongLeader = QUIZ_QUESTIONS.misledLeader.options.find(
      (o) => o.id !== QUIZ_QUESTIONS.misledLeader.correctOptionId
    )!;
    state = selectChoice(state, "misledLeader", wrongLeader.id);
    state = submitChoice(state, "misledLeader");
    state = goToPreviousStep(state);
    expect(state.currentStep).toBe(1);
    expect(state.questions.sameRegister.status).toBe("right");

    state = goToNextStep(state);
    expect(state.currentStep).toBe(2);
    expect(state.questions.misledLeader.lockedWrongIds).toEqual([wrongLeader.id]);
    expect(state.questions.misledLeader.attempts).toBe(1);

    // Complete step 2
    state = retryChoice(state, "misledLeader");
    state = selectChoice(state, "misledLeader", QUIZ_QUESTIONS.misledLeader.correctOptionId);
    state = submitChoice(state, "misledLeader");
    state = goToNextStep(state);
    expect(state.currentStep).toBe(3);

    // Complete step 3 (educationTransfer)
    state = selectChoice(
      state,
      "educationTransfer",
      QUIZ_QUESTIONS.educationTransfer.correctOptionId
    );
    state = submitChoice(state, "educationTransfer");
    expect(canAdvanceFromStep(state, 3)).toBe(true);

    // Going forward from final step does not overflow step index
    expect(goToNextStep(state).currentStep).toBe(3);
    // Going back from step 0 stays at 0
    expect(goToPreviousStep(createInitialKelas51State()).currentStep).toBe(0);
  });

  it("provides distractor-specific first-miss feedback and balanced option lengths", () => {
    const footnoteFeedback = getWrongFeedback("educationTransfer", "sum_with_footnote");
    const avgFeedback = getWrongFeedback("educationTransfer", "take_average");
    expect(footnoteFeedback.toLowerCase()).toContain("catatan kaki");
    expect(footnoteFeedback).not.toBe(avgFeedback);

    expect(getWrongFeedback("sameRegister", "deleted_rows")).not.toBe(
      getWrongFeedback("sameRegister", "manual_sum_error")
    );
    expect(getWrongFeedback("misledLeader", "incomplete_recap")).not.toBe(
      getWrongFeedback("misledLeader", "needs_percentage")
    );

    for (const q of Object.values(QUIZ_QUESTIONS)) {
      const lengths = q.options.map((o) => o.label.length);
      expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(20);
    }
  });
});
