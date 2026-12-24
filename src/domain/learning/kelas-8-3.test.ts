import { describe, expect, it } from "vitest";
import {
  MATURITY_RUNGS,
  S1_HABIT_CARDS,
  S2_OPTIONS,
  S3_EVIDENCE_ITEMS,
  S4_OPTIONS,
  SUMMARY_CONTENT,
  TOTAL_STEPS,
  evaluateExplicitChoice,
  evaluateS1HabitTap,
  evaluateS3Match,
} from "./kelas-8-3";

describe("kelas-8-3 metadata and anti-bias invariants", () => {
  it("names the five levels of Peraturan BPS 3/2022, article 5, in their order", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(MATURITY_RUNGS.map((r) => `${r.stepNumber} ${r.label}`)).toEqual([
      "1 Rintisan",
      "2 Terkelola",
      "3 Terdefinisi",
      "4 Terpadu dan Terukur",
      "5 Optimum",
    ]);
  });

  it("keeps correct answers off index 0 and interleaves evidence items", () => {
    expect(S2_OPTIONS[0]?.isCorrect).toBe(false);
    expect(S2_OPTIONS.filter((o) => o.isCorrect)).toHaveLength(1);

    expect(S4_OPTIONS[0]?.isCorrect).toBe(false);
    expect(S4_OPTIONS.filter((o) => o.isCorrect)).toHaveLength(1);

    const evidenceOrder = S3_EVIDENCE_ITEMS.map((item) => item.targetRungId);
    const levels = MATURITY_RUNGS.map((rung) => rung.id);
    expect(evidenceOrder).not.toEqual(levels);
    expect([...evidenceOrder].sort()).toEqual([...levels].sort());
  });

  it("keeps summary copy free of middle dots, completion badges, and symbols", () => {
    const combined = `${SUMMARY_CONTENT.conceptTitle} ${SUMMARY_CONTENT.ruleText} ${SUMMARY_CONTENT.conceptNote}`;
    expect(combined).not.toContain("·");
    expect(combined).not.toContain("✓");
    expect(combined).not.toContain("✕");
    expect(SUMMARY_CONTENT.conceptTitle).toBe("Kualitas Berkelanjutan dalam EPSS");
  });
});

describe("evaluateS1HabitTap (direct_instant staircase)", () => {
  it("contains 2 missing annual habits and 1 distractor", () => {
    expect(S1_HABIT_CARDS).toHaveLength(3);
    expect(S1_HABIT_CARDS.filter((c) => c.targetRungId !== null)).toHaveLength(2);
    expect(S1_HABIT_CARDS.filter((c) => c.targetRungId === null)).toHaveLength(1);
  });

  it("climbs from level 3 to 4 with the review, then to 5 with the update", () => {
    const first = evaluateS1HabitTap([], "reviu", 0);
    expect(first.ok).toBe(true);
    expect(first.nextPlacedIds).toEqual(["reviu"]);
    expect(first.reachedRung).toBe(4);
    expect(first.isComplete).toBe(false);
    expect(first.feedbackKind).toBe("right");
    expect(first.feedbackLabel).toBe("Tepat!");
    expect(first.showWhy).toBe(true);

    const second = evaluateS1HabitTap(first.nextPlacedIds, "perbarui", 0);
    expect(second.ok).toBe(true);
    expect(second.nextPlacedIds).toEqual(["reviu", "perbarui"]);
    expect(second.reachedRung).toBe(5);
    expect(second.isComplete).toBe(true);
    expect(second.feedbackLabel).toBe("Tepat!");
  });

  it("accepts the two right habits in reverse tap order without false error", () => {
    const first = evaluateS1HabitTap([], "perbarui", 0);
    expect(first.ok).toBe(true);
    expect(first.isComplete).toBe(false);
    expect(first.reachedRung).toBe(3);

    const second = evaluateS1HabitTap(first.nextPlacedIds, "reviu", 0);
    expect(second.ok).toBe(true);
    expect(second.reachedRung).toBe(5);
    expect(second.isComplete).toBe(true);
  });

  it("uses Warm Amber calm miss with Kenapa unlocking only on 2nd miss without spoiling", () => {
    const miss1 = evaluateS1HabitTap([], "diam", 0);
    expect(miss1.ok).toBe(false);
    expect(miss1.feedbackKind).toBe("wrong");
    expect(miss1.feedbackLabel).toBe("Belum tepat.");
    expect(miss1.showWhy).toBe(false);
    expect(miss1.nextMissCount).toBe(1);
    expect(miss1.nextPlacedIds).toEqual([]);

    const miss2 = evaluateS1HabitTap([], "diam", miss1.nextMissCount);
    expect(miss2.ok).toBe(false);
    expect(miss2.feedbackLabel).toBe("Belum tepat.");
    expect(miss2.showWhy).toBe(true);
    expect(miss2.nextMissCount).toBe(2);
    expect(miss2.whyText).toBeTruthy();
    expect(miss2.whyText.toLowerCase()).not.toContain("reviu dan evaluasi berkala");
  });
});

describe("evaluateExplicitChoice (S2 & S4 explicit_commit)", () => {
  it("locks and hides Kenapa on wrong attempt #1, unlocks Kenapa on attempt #2+ without spoiling", () => {
    const wrongOptionId = S2_OPTIONS.find((o) => !o.isCorrect)!.id;
    const correctOption = S2_OPTIONS.find((o) => o.isCorrect)!;

    const attempt1 = evaluateExplicitChoice(S2_OPTIONS, wrongOptionId, 0);
    expect(attempt1.ok).toBe(false);
    expect(attempt1.nextAttemptCount).toBe(1);
    expect(attempt1.feedbackKind).toBe("wrong");
    expect(attempt1.feedbackLabel).toBe("Belum tepat.");
    expect(attempt1.showWhy).toBe(false);

    const attempt2 = evaluateExplicitChoice(S2_OPTIONS, wrongOptionId, attempt1.nextAttemptCount);
    expect(attempt2.ok).toBe(false);
    expect(attempt2.nextAttemptCount).toBe(2);
    expect(attempt2.showWhy).toBe(true);
    expect(attempt2.whyText).not.toContain(correctOption.label);
  });

  it("evaluates the right answer on S4 (EPSS) immediately with explanation", () => {
    const rightS4 = evaluateExplicitChoice(S4_OPTIONS, "s4-epss", 0);
    expect(rightS4.ok).toBe(true);
    expect(rightS4.feedbackKind).toBe("right");
    expect(rightS4.feedbackLabel).toBe("Tepat!");
    expect(rightS4.showWhy).toBe(true);
    expect(rightS4.whyText).toContain("EPSS");
  });
});

describe("evaluateS3Match (direct_instant tap-to-match)", () => {
  it("snaps matching evidence items and completes once every level is filled", () => {
    let matches: Record<string, string> = {};
    let misses: Record<string, number> = {};

    for (const [idx, item] of S3_EVIDENCE_ITEMS.entries()) {
      const result = evaluateS3Match(matches, item.id, item.targetRungId, misses);
      expect(result.ok).toBe(true);
      expect(result.feedbackKind).toBe("right");
      expect(result.feedbackLabel).toBe("Tepat!");
      expect(result.showWhy).toBe(true);
      matches = result.nextMatches;
      misses = result.nextMissCounts;
      expect(result.isComplete).toBe(idx === S3_EVIDENCE_ITEMS.length - 1);
    }
  });

  it("tracks misses per evidence item and unlocks Kenapa after 2nd miss without spoiling", () => {
    const targetItem = S3_EVIDENCE_ITEMS[0]!;
    const wrongRungId = MATURITY_RUNGS.find((r) => r.id !== targetItem.targetRungId)!.id;

    const miss1 = evaluateS3Match({}, targetItem.id, wrongRungId, {});
    expect(miss1.ok).toBe(false);
    expect(miss1.feedbackKind).toBe("wrong");
    expect(miss1.feedbackLabel).toBe("Belum tepat.");
    expect(miss1.showWhy).toBe(false);
    expect(miss1.nextMissCounts[targetItem.id]).toBe(1);
    expect(miss1.nextMatches).toEqual({});

    const miss2 = evaluateS3Match({}, targetItem.id, wrongRungId, miss1.nextMissCounts);
    expect(miss2.ok).toBe(false);
    expect(miss2.showWhy).toBe(true);
    expect(miss2.nextMissCounts[targetItem.id]).toBe(2);
    const targetRungLabel = MATURITY_RUNGS.find((r) => r.id === targetItem.targetRungId)!.label;
    expect(miss2.whyText).not.toContain(targetRungLabel);
  });

  it("prevents re-matching an already filled rung", () => {
    const filled = { "ev-rintisan": "rintisan" };
    const result = evaluateS3Match(filled, "ev-terpadu", "rintisan", {});
    expect(result.ok).toBe(false);
    expect(result.nextMatches).toEqual(filled);
  });
});
