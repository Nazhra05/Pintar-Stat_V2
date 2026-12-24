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

  it("evaluates S1 hotspots immediately and unlocks next only after all 4 are inspected", () => {
    expect(S1_HOTSPOTS.map((h) => h.id)).toContain("kolomB");
    expect(S1_HOTSPOTS).toHaveLength(4);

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

    const third = inspectHotspot(second.inspectedIds, "kolomB");
    expect(third.allInspected).toBe(false);

    const fourth = inspectHotspot(third.inspectedIds, "satuanSumber");
    expect(fourth.allInspected).toBe(true);
    expect(fourth.feedback.kind).toBe("right");
  });

  it("keeps column B open until it is described, and shows the consequence of the distractor", () => {
    const validChips = S3_CHIPS.filter((chip) => chip.targetSlot !== null);
    const distractors = S3_CHIPS.filter((chip) => chip.targetSlot === null);

    expect(validChips).toHaveLength(S3_VALID_CHIP_COUNT);
    expect(S3_VALID_CHIP_COUNT).toBe(4);
    expect(validChips.map((c) => c.targetSlot)).toContain("kolomB");
    expect(distractors).toHaveLength(1);

    const distractor = distractors[0];

    // 1st distractor miss: Warm Amber wrong verdict, no Kenapa? yet.
    const miss1 = attachMetadataChip([], 0, distractor.id);
    expect(miss1.isValid).toBe(false);
    expect(miss1.attachedIds).toEqual([]);
    expect(miss1.distractorMissCount).toBe(1);
    expect(miss1.feedback.kind).toBe("wrong");
    expect(miss1.feedback.label).toContain("Warna header tidak memberi tahu");
    expect(miss1.feedback.showWhy).toBe(false);

    // 2nd distractor miss: keeps wrong verdict and unlocks Kenapa? without spoiling.
    const miss2 = attachMetadataChip(miss1.attachedIds, miss1.distractorMissCount, distractor.id);
    expect(miss2.isValid).toBe(false);
    expect(miss2.distractorMissCount).toBe(2);
    expect(miss2.feedback.kind).toBe("wrong");
    expect(miss2.feedback.showWhy).toBe(false);
    expect(miss2.feedback.label.toLowerCase()).not.toContain("triwulan");
    expect(miss2.feedback.label.toLowerCase()).not.toContain("fasilitas aktif");

    // Three of the four chips still leave column B or another part open.
    const three = (["periode", "kolomA", "satuanSumber"] as const).reduce(
      (state, id) => attachMetadataChip(state.attachedIds, 0, id),
      attachMetadataChip([], 0, "periode")
    );
    expect(three.complete).toBe(false);
    const all = attachMetadataChip(three.attachedIds, 0, "kolomB");
    expect(all.complete).toBe(true);
  });

  it("shows the consequence of the wrong option at once, and the reason only when right", () => {
    for (const question of [S2_QUESTION, S4_QUESTION]) {
      const right = question.options.find((o) => o.id === question.correctOptionId)!;
      for (const option of question.options.filter((o) => o !== right)) {
        const wrong = checkExplicitOption(selectExplicitOption(createInitialCommitState(), option.id), question);
        expect(wrong.state.status).toBe("wrong");
        expect(wrong.feedback.showWhy).toBe(false);
        expect(wrong.feedback.label).toBe(`Belum tepat. ${question.wrongByOption[option.id]}`);
        expect(question.wrongByOption[option.id]).toBeTruthy();
        expect(wrong.feedback.label.toLowerCase()).not.toContain(right.label.toLowerCase());
        expect(selectExplicitOption(wrong.state, right.id)).toEqual(wrong.state);
        expect(retryExplicitOption(wrong.state)).toEqual(createInitialCommitState());
      }
      const solved = checkExplicitOption(selectExplicitOption(createInitialCommitState(), right.id), question);
      expect(solved.feedback).toMatchObject({ label: "Tepat!", showWhy: true });
      expect(right.label.length).toBeLessThan(Math.max(...question.options.map((o) => o.label.length)));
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
      ...Object.values(S2_QUESTION.wrongByOption),
      S2_QUESTION.rightWhyText,
      ...S2_QUESTION.options.map((o) => o.label),
      ...S3_CHIPS.flatMap((c) => [c.label, c.value, c.whyText]),
      S4_QUESTION.prompt,
      S4_QUESTION.subprompt,
      ...Object.values(S4_QUESTION.wrongByOption),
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
