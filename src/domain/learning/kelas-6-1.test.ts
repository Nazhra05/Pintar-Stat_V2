import { describe, expect, it } from "vitest";
import {
  BARE_TABLE_ROWS,
  S1_HOTSPOTS,
  S2_QUESTION,
  S3_CHIPS,
  S3_VALID_CHIP_COUNT,
  S4_QUESTION,
  S4_ROAD_ROWS,
  SUMMARY_CONTENT,
  TOTAL_STEPS,
  attachMetadataChip,
  checkExplicitOption,
  computeBareTableTotals,
  createInitialCommitState,
  inspectHotspot,
  retryExplicitOption,
  selectExplicitOption,
} from "./kelas-6-1";

describe("kelas-6-1 domain", () => {
  it("keeps four learning screens and balanced Solok Selatan table totals", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(BARE_TABLE_ROWS).toHaveLength(4);

    for (const row of BARE_TABLE_ROWS) {
      expect(row.a + row.b).toBe(row.total);
    }

    const totals = computeBareTableTotals(BARE_TABLE_ROWS);
    expect(totals.totalA).toBe(122);
    expect(totals.totalB).toBe(52);
    expect(totals.totalAll).toBe(174);
    expect(totals.totalA + totals.totalB).toBe(totals.totalAll);
  });

  it("evaluates S1 hotspots immediately and unlocks next only after all 3 are inspected", () => {
    expect(S1_HOTSPOTS).toHaveLength(3);

    const first = inspectHotspot([], "periode");
    expect(first.inspectedIds).toEqual(["periode"]);
    expect(first.allInspected).toBe(false);
    expect(first.feedback.kind).toBe("right");
    expect(first.feedback.label).toBe("Tepat!");
    expect(first.feedback.showWhy).toBe(true);

    // Re-tapping an already inspected hotspot does not duplicate it.
    const duplicate = inspectHotspot(first.inspectedIds, "periode");
    expect(duplicate.inspectedIds).toEqual(["periode"]);
    expect(duplicate.allInspected).toBe(false);

    const second = inspectHotspot(first.inspectedIds, "kolomA");
    expect(second.inspectedIds).toEqual(["periode", "kolomA"]);
    expect(second.allInspected).toBe(false);

    const third = inspectHotspot(second.inspectedIds, "satuanSumber");
    expect(third.inspectedIds).toEqual(["periode", "kolomA", "satuanSumber"]);
    expect(third.allInspected).toBe(true);
    expect(third.feedback.kind).toBe("right");
  });

  it("handles S3 metadata attachment and unlocks distractor Kenapa? only on 2nd miss", () => {
    const validChips = S3_CHIPS.filter((chip) => chip.targetSlot !== null);
    const distractors = S3_CHIPS.filter((chip) => chip.targetSlot === null);

    expect(validChips).toHaveLength(S3_VALID_CHIP_COUNT);
    expect(S3_VALID_CHIP_COUNT).toBe(3);
    expect(distractors).toHaveLength(1);

    const distractor = distractors[0];

    // 1st distractor miss: Warm Amber wrong verdict, no Kenapa? yet.
    const miss1 = attachMetadataChip([], 0, distractor.id);
    expect(miss1.isValid).toBe(false);
    expect(miss1.attachedIds).toEqual([]);
    expect(miss1.distractorMissCount).toBe(1);
    expect(miss1.feedback.kind).toBe("wrong");
    expect(miss1.feedback.label).toBe("Belum tepat.");
    expect(miss1.feedback.showWhy).toBe(false);

    // 2nd distractor miss: keeps wrong verdict and unlocks Kenapa? without spoiling.
    const miss2 = attachMetadataChip(miss1.attachedIds, miss1.distractorMissCount, distractor.id);
    expect(miss2.isValid).toBe(false);
    expect(miss2.distractorMissCount).toBe(2);
    expect(miss2.feedback.kind).toBe("wrong");
    expect(miss2.feedback.showWhy).toBe(true);
    expect(miss2.feedback.whyText.toLowerCase()).not.toContain("triwulan");
    expect(miss2.feedback.whyText.toLowerCase()).not.toContain("fasilitas aktif");

    // Attaching all 3 valid chips fills clarity to 3/3.
    const ok1 = attachMetadataChip([], miss2.distractorMissCount, "periode");
    expect(ok1.isValid).toBe(true);
    expect(ok1.attachedIds).toEqual(["periode"]);
    expect(ok1.complete).toBe(false);
    expect(ok1.feedback.kind).toBe("right");

    const ok2 = attachMetadataChip(ok1.attachedIds, ok1.distractorMissCount, "kolomA");
    expect(ok2.complete).toBe(false);

    const ok3 = attachMetadataChip(ok2.attachedIds, ok2.distractorMissCount, "satuanSumber");
    expect(ok3.attachedIds).toHaveLength(3);
    expect(ok3.complete).toBe(true);
    expect(ok3.feedback.kind).toBe("right");
  });

  it("applies explicit_commit lock-on-wrong physics with delayed Kenapa? on S2 and S4", () => {
    for (const question of [S2_QUESTION, S4_QUESTION]) {
      const correctIndex = question.options.findIndex((o) => o.id === question.correctOptionId);
      expect(correctIndex).toBeGreaterThan(0);

      const wrongOption = question.options.find((o) => o.id !== question.correctOptionId)!;
      const initial = createInitialCommitState();
      expect(initial.locked).toBe(false);
      expect(initial.missCount).toBe(0);

      // Selecting before checking leaves state unlocked.
      const picked1 = selectExplicitOption(initial, wrongOption.id);
      expect(picked1.selectedId).toBe(wrongOption.id);
      expect(picked1.locked).toBe(false);

      // Wrong attempt #1: locks choices, hides Kenapa?.
      const wrong1 = checkExplicitOption(picked1, question);
      expect(wrong1.isCorrect).toBe(false);
      expect(wrong1.state.locked).toBe(true);
      expect(wrong1.state.status).toBe("wrong");
      expect(wrong1.state.missCount).toBe(1);
      expect(wrong1.feedback.kind).toBe("wrong");
      expect(wrong1.feedback.label).toBe("Belum tepat.");
      expect(wrong1.feedback.showWhy).toBe(false);

      // Cannot change selection while locked.
      expect(selectExplicitOption(wrong1.state, question.correctOptionId)).toEqual(wrong1.state);

      // Retry unlocks choices while preserving missCount.
      const retried = retryExplicitOption(wrong1.state);
      expect(retried.locked).toBe(false);
      expect(retried.status).toBe("idle");
      expect(retried.selectedId).toBeNull();
      expect(retried.missCount).toBe(1);

      // Wrong attempt #2: locks choices and unlocks Kenapa? without spoiling answer.
      const picked2 = selectExplicitOption(retried, wrongOption.id);
      const wrong2 = checkExplicitOption(picked2, question);
      expect(wrong2.isCorrect).toBe(false);
      expect(wrong2.state.locked).toBe(true);
      expect(wrong2.state.missCount).toBe(2);
      expect(wrong2.feedback.showWhy).toBe(true);
      expect(wrong2.feedback.whyText.length).toBeGreaterThan(10);
      expect(wrong2.feedback.whyText.toLowerCase()).not.toContain(
        question.options[correctIndex].label.toLowerCase()
      );

      // Right attempt after retry.
      const retried2 = retryExplicitOption(wrong2.state);
      const pickedCorrect = selectExplicitOption(retried2, question.correctOptionId);
      const right = checkExplicitOption(pickedCorrect, question);
      expect(right.isCorrect).toBe(true);
      expect(right.state.locked).toBe(true);
      expect(right.state.status).toBe("right");
      expect(right.feedback.kind).toBe("right");
      expect(right.feedback.label).toBe("Tepat!");
      expect(right.feedback.showWhy).toBe(true);
    }
  });

  it("uses official Metadata Statistik term and clean copy without forbidden symbols", () => {
    expect(SUMMARY_CONTENT.conceptTitle).toBe("Metadata Statistik");
    expect(S4_ROAD_ROWS.length).toBeGreaterThanOrEqual(3);

    const s4Correct = S4_QUESTION.options.find((o) => o.id === S4_QUESTION.correctOptionId);
    expect(s4Correct?.label).toBe("Metadata Statistik");

    const allStrings = [
      SUMMARY_CONTENT.conceptTitle,
      SUMMARY_CONTENT.ruleText,
      SUMMARY_CONTENT.conceptNote,
      ...S1_HOTSPOTS.flatMap((h) => [h.label, h.missingQuestion, h.whyText]),
      S2_QUESTION.prompt,
      S2_QUESTION.subprompt,
      S2_QUESTION.wrongWhyText,
      S2_QUESTION.rightWhyText,
      ...S2_QUESTION.options.map((o) => o.label),
      ...S3_CHIPS.flatMap((c) => [c.label, c.value, c.whyText]),
      S4_QUESTION.prompt,
      S4_QUESTION.subprompt,
      S4_QUESTION.wrongWhyText,
      S4_QUESTION.rightWhyText,
      ...S4_QUESTION.options.map((o) => o.label),
    ];

    for (const text of allStrings) {
      expect(text).not.toContain("✓");
      expect(text).not.toContain("✕");
      expect(text).not.toContain("·");
      expect(text).not.toContain("—");
    }
  });
});
