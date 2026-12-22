import { describe, expect, it } from "vitest";
import {
  AGE_BRACKET_VIEWS,
  AGE_DATASET_TOTAL,
  MISMATCH_DISTRICTS,
  QUESTIONS_5_2,
  SUMMARY_CONTENT_5_2,
  TOTAL_STEPS_5_2,
  createInitialQuestionState,
  evaluateQuestionAnswer,
  getAgeBracketShare,
  hasInspectedAllModes,
  retryQuestion,
  selectOption,
  shouldShowWhyButton,
  submitAnswer,
  sumAgeBrackets,
  toggleQuestionWhy,
} from "./kelas-5-2";

describe("kelas-5-2 domain model", () => {
  it("defines 4 interactive steps and consistent age-bracket totals of 240", () => {
    expect(TOTAL_STEPS_5_2).toBe(4);
    expect(AGE_DATASET_TOTAL).toBe(240);

    expect(sumAgeBrackets("broad")).toBe(240);
    expect(sumAgeBrackets("specific")).toBe(240);

    expect(AGE_BRACKET_VIEWS.broad.rows.map((row) => [row.label, row.count])).toEqual([
      ["0-17 tahun", 112],
      ["18-59 tahun", 96],
      ["60+ tahun", 32],
    ]);

    expect(AGE_BRACKET_VIEWS.specific.rows.map((row) => [row.label, row.count])).toEqual([
      ["0-4 tahun (balita)", 86],
      ["5-17 tahun", 26],
      ["18-59 tahun", 96],
      ["60+ tahun", 32],
    ]);

    // The split of 0-17 must preserve the exact count of 112.
    const broadChildCount = AGE_BRACKET_VIEWS.broad.rows[0].count;
    const toddlerCount = AGE_BRACKET_VIEWS.specific.rows[0].count;
    const schoolAgeCount = AGE_BRACKET_VIEWS.specific.rows[1].count;
    expect(toddlerCount + schoolAgeCount).toBe(broadChildCount);
  });

  it("computes normalized bar shares safely", () => {
    expect(getAgeBracketShare(112, 240)).toBeCloseTo(112 / 240, 5);
    expect(getAgeBracketShare(86, 112)).toBeCloseTo(86 / 112, 5);
    expect(getAgeBracketShare(10, 0)).toBe(0);
    expect(getAgeBracketShare(-5, 100)).toBe(0);
  });

  it("unlocks screen 1 progression only after both bracket modes are inspected", () => {
    expect(hasInspectedAllModes([])).toBe(false);
    expect(hasInspectedAllModes(["broad"])).toBe(false);
    expect(hasInspectedAllModes(["specific"])).toBe(false);
    expect(hasInspectedAllModes(["broad", "specific"])).toBe(true);
    expect(hasInspectedAllModes(new Set(["broad", "specific"]))).toBe(true);
  });

  it("includes mismatched district brackets for screen 3", () => {
    expect(MISMATCH_DISTRICTS).toHaveLength(2);
    expect(MISMATCH_DISTRICTS[0].brackets).toEqual(["0-5 tahun", "6-14 tahun", "15+ tahun"]);
    expect(MISMATCH_DISTRICTS[1].brackets).toEqual(["0-4 tahun", "5-17 tahun", "18+ tahun"]);
  });

  it("validates right answers and explanations across all three explicit_commit questions", () => {
    expect(evaluateQuestionAnswer("policy_fit", "specific").isCorrect).toBe(true);
    expect(evaluateQuestionAnswer("policy_fit", "broad").isCorrect).toBe(false);
    expect(evaluateQuestionAnswer("policy_fit", "total_only").isCorrect).toBe(false);

    expect(evaluateQuestionAnswer("mismatch_merge", "overlap_conflict").isCorrect).toBe(true);
    expect(evaluateQuestionAnswer("mismatch_merge", "direct_sum").isCorrect).toBe(false);
    expect(evaluateQuestionAnswer("mismatch_merge", "average_fix").isCorrect).toBe(false);

    expect(evaluateQuestionAnswer("road_transfer", "klasifikasi").isCorrect).toBe(true);
    expect(evaluateQuestionAnswer("road_transfer", "definisi").isCorrect).toBe(false);
    expect(evaluateQuestionAnswer("road_transfer", "ukuran").isCorrect).toBe(false);
    expect(evaluateQuestionAnswer("road_transfer", "satuan").isCorrect).toBe(false);

    // Every question exposes non-empty option lists and rationale copy.
    for (const config of Object.values(QUESTIONS_5_2)) {
      expect(config.options.length).toBeGreaterThanOrEqual(3);
      expect(config.options.some((opt) => opt.id === config.correctOptionId)).toBe(true);
      expect(config.whyRight.length).toBeGreaterThan(20);
      expect(config.whyWrong.length).toBeGreaterThan(20);
    }
  });

  it("shows Kenapa? only on right answer or starting at wrong attempt #2", () => {
    expect(shouldShowWhyButton(false, 0)).toBe(false);
    expect(shouldShowWhyButton(false, 1)).toBe(false);
    expect(shouldShowWhyButton(false, 2)).toBe(true);
    expect(shouldShowWhyButton(false, 3)).toBe(true);
    expect(shouldShowWhyButton(true, 1)).toBe(true);
    expect(shouldShowWhyButton(true, 0)).toBe(true);
  });

  it("transitions question attempt state cleanly with lock-on-wrong and retry", () => {
    let state = createInitialQuestionState();
    expect(state.status).toBe("idle");
    expect(state.attempts).toBe(0);

    // Submitting without selection is a no-op.
    expect(submitAnswer("policy_fit", state)).toEqual(state);

    // Attempt 1: wrong answer locks that option and increments attempts to 1.
    state = selectOption(state, "broad");
    state = submitAnswer("policy_fit", state);
    expect(state.status).toBe("wrong");
    expect(state.attempts).toBe(1);
    expect(state.lockedWrongIds).toEqual(["broad"]);
    expect(state.whyOpen).toBe(false);
    expect(shouldShowWhyButton(false, state.attempts)).toBe(false);

    // Selecting while locked in wrong status is ignored until retry.
    expect(selectOption(state, "specific")).toBe(state);

    // Retry clears selection and status while preserving attempt count and locked wrong ids.
    state = retryQuestion(state);
    expect(state.status).toBe("idle");
    expect(state.selectedId).toBeNull();
    expect(state.attempts).toBe(1);
    expect(state.lockedWrongIds).toEqual(["broad"]);

    // Previously locked wrong option cannot be re-selected.
    expect(selectOption(state, "broad")).toBe(state);

    // Attempt 2: wrong answer unlocks Kenapa?
    state = selectOption(state, "total_only");
    state = submitAnswer("policy_fit", state);
    expect(state.status).toBe("wrong");
    expect(state.attempts).toBe(2);
    expect(state.lockedWrongIds).toEqual(["broad", "total_only"]);
    expect(shouldShowWhyButton(false, state.attempts)).toBe(true);

    // Toggling why panel flips whyOpen.
    state = toggleQuestionWhy(state);
    expect(state.whyOpen).toBe(true);

    // Retry then pick correct option.
    state = retryQuestion(state);
    expect(state.whyOpen).toBe(false);
    state = selectOption(state, "specific");
    state = submitAnswer("policy_fit", state);
    expect(state.status).toBe("right");
    expect(state.attempts).toBe(3);
    expect(shouldShowWhyButton(true, state.attempts)).toBe(true);
  });

  it("provides distractor-specific first-miss feedback and avoids keyword leakage on road_transfer", () => {
    const broadFeedback = evaluateQuestionAnswer("policy_fit", "broad");
    const totalOnlyFeedback = evaluateQuestionAnswer("policy_fit", "total_only");
    expect(broadFeedback.label).not.toBe(totalOnlyFeedback.label);
    expect(broadFeedback.label.length).toBeGreaterThan(15);

    const directSumFeedback = evaluateQuestionAnswer("mismatch_merge", "direct_sum");
    const averageFeedback = evaluateQuestionAnswer("mismatch_merge", "average_fix");
    expect(directSumFeedback.label).not.toBe(averageFeedback.label);

    for (const opt of QUESTIONS_5_2.road_transfer.options) {
      const lower = opt.label.toLowerCase();
      expect(lower).not.toContain("rusak ringan");
      expect(lower).not.toContain("rusak berat");
    }

    const defFeedback = evaluateQuestionAnswer("road_transfer", "definisi");
    const satFeedback = evaluateQuestionAnswer("road_transfer", "satuan");
    expect(defFeedback.label).not.toBe(satFeedback.label);
  });

  it("exposes summary copy matching the official concept without forbidden strings", () => {
    expect(SUMMARY_CONTENT_5_2.conceptTitle).toBe("Klasifikasi dalam Standar Data");
    const combinedCopy = [
      SUMMARY_CONTENT_5_2.conceptTitle,
      SUMMARY_CONTENT_5_2.ruleText,
      SUMMARY_CONTENT_5_2.conceptNote,
      ...Object.values(QUESTIONS_5_2).flatMap((q) => [
        q.prompt,
        q.subprompt,
        q.rightLabel,
        q.wrongLabel,
        q.whyRight,
        q.whyWrong,
        ...q.options.map((o) => o.label),
      ]),
      ...Object.values(AGE_BRACKET_VIEWS).flatMap((v) => [
        v.buttonLabel,
        v.summaryCaption,
        ...v.rows.map((r) => r.label),
      ]),
    ].join(" ");

    for (const forbidden of [
      "·",
      "✓",
      "✕",
      "Kartu Saku",
      "Progres tersimpan",
      "Pelajari lebih lanjut",
      "Selesai",
      "Yang perlu diingat",
      "—",
      "–",
      "http://",
      "https://",
    ]) {
      expect(combinedCopy).not.toContain(forbidden);
    }
  });
});
