import { describe, expect, it } from "vitest";
import {
  DISCOVERY_CHOICES,
  DISCOVERY_ROWS,
  MISSING_SOURCE_CASE,
  MISSING_UNIT_CASE,
  STAMP_CHIPS,
  STAMP_DISPLAY_ORDER,
  STAMP_ROWS,
  STAMP_SLOTS,
  SUMMARY_CONTENT,
  TOTAL_SCREENS,
  evaluateDiscoveryChoice,
  evaluateMissingLabelAttempt,
  evaluateStampPlacement,
  getStampMissFeedback,
  isStampBuilderComplete,
  type StampPlacementMap,
} from "./kelas-3-3";

describe("kelas-3-3 domain", () => {
  it("defines a 5-screen arc with complete 3-row OPD tables", () => {
    expect(TOTAL_SCREENS).toBe(5);
    expect(DISCOVERY_ROWS).toHaveLength(3);
    expect(STAMP_ROWS).toHaveLength(3);
    expect(MISSING_SOURCE_CASE.rows).toHaveLength(3);
    expect(MISSING_UNIT_CASE.rows).toHaveLength(3);
    expect(DISCOVERY_CHOICES).toHaveLength(2);
    expect(STAMP_SLOTS).toHaveLength(4);
    expect(STAMP_CHIPS).toHaveLength(4);
  });

  it("displays stamp chips out of slot order to avoid positional spoilers", () => {
    const slotOrder = STAMP_SLOTS.map((slot) => slot.id);
    expect(STAMP_DISPLAY_ORDER).not.toEqual(slotOrder);
    expect([...STAMP_DISPLAY_ORDER].sort()).toEqual([...slotOrder].sort());
  });

  it("accepts either choice in Screen 1 open discovery with calm info reveal naming 4 labels", () => {
    for (const choice of DISCOVERY_CHOICES) {
      const result = evaluateDiscoveryChoice(choice.id);
      expect(result.kind).toBe("info");
      expect(result.showWhy).toBe(true);
      expect(result.whyText.length).toBeGreaterThan(10);
      expect(result.label).toContain("Judul");
      expect(result.label).toContain("Satuan");
      expect(result.label).toContain("Tahun");
      expect(result.label).toContain("Sumber");
    }
  });

  it("evaluates Screen 2 direct_instant stamp placements immediately", () => {
    const hit = evaluateStampPlacement("judul", "judul");
    expect(hit.matched).toBe(true);
    expect(hit.feedbackLabel).toBe("Tepat!");
    expect(hit.showWhy).toBe(true);
    expect(hit.whyText).toBeTruthy();
    expect(hit.whyText!.length).toBeGreaterThan(10);

    const firstMiss = evaluateStampPlacement("tahun", "sumber", 1);
    expect(firstMiss.matched).toBe(false);
    expect(firstMiss.feedbackLabel).toBe("Belum tepat.");
    expect(firstMiss.showWhy).toBe(false);
    expect(firstMiss.whyText).toBeUndefined();

    const secondMiss = evaluateStampPlacement("tahun", "sumber", 2);
    expect(secondMiss.matched).toBe(false);
    expect(secondMiss.feedbackLabel).toBe("Belum tepat.");
    expect(secondMiss.showWhy).toBe(true);
    expect(secondMiss.whyText).toBeTruthy();
  });

  it("keeps Screen 2 2nd-miss hints non-spoiling for every stamp chip", () => {
    for (const chip of STAMP_CHIPS) {
      const first = getStampMissFeedback(chip.id, 1);
      expect(first.showWhy).toBe(false);

      const second = getStampMissFeedback(chip.id, 2);
      expect(second.showWhy).toBe(true);
      expect(second.whyText).toBeTruthy();
      expect(second.whyText!.toLowerCase()).not.toContain(chip.id);
    }
  });

  it("detects when all four table blueprint stamps are correctly placed", () => {
    const partial: StampPlacementMap = {
      judul: "judul",
      satuan: "satuan",
    };
    expect(isStampBuilderComplete(partial)).toBe(false);

    const complete: StampPlacementMap = {
      judul: "judul",
      satuan: "satuan",
      tahun: "tahun",
      sumber: "sumber",
    };
    expect(isStampBuilderComplete(complete)).toBe(true);
  });

  it("locks choices on wrong attempts and unlocks Kenapa? on attempt 2+ for Screen 3 and 4", () => {
    const cases = [
      { config: MISSING_SOURCE_CASE, wrongId: "satuan" as const, spoilerWord: "sumber" },
      { config: MISSING_UNIT_CASE, wrongId: "judul" as const, spoilerWord: "satuan" },
    ];

    for (const { config, wrongId, spoilerWord } of cases) {
      const attempt1 = evaluateMissingLabelAttempt(config, wrongId, 0);
      expect(attempt1.isCorrect).toBe(false);
      expect(attempt1.locked).toBe(true);
      expect(attempt1.attempts).toBe(1);
      expect(attempt1.feedbackLabel).toBe("Belum tepat.");
      expect(attempt1.showWhy).toBe(false);
      expect(attempt1.whyText).toBeUndefined();

      const attempt2 = evaluateMissingLabelAttempt(config, wrongId, 1);
      expect(attempt2.isCorrect).toBe(false);
      expect(attempt2.locked).toBe(true);
      expect(attempt2.attempts).toBe(2);
      expect(attempt2.feedbackLabel).toBe("Belum tepat.");
      expect(attempt2.showWhy).toBe(true);
      expect(attempt2.whyText).toBeTruthy();
      expect(attempt2.whyText!.toLowerCase()).not.toContain(spoilerWord);

      const solved = evaluateMissingLabelAttempt(config, config.correctId, 2);
      expect(solved.isCorrect).toBe(true);
      expect(solved.locked).toBe(true);
      expect(solved.feedbackLabel).toBe("Tepat!");
      expect(solved.showWhy).toBe(true);
      expect(solved.whyText).toBe(config.whyOnRight);
    }
  });

  it("keeps summary copy anchored on Interpretabilitas Data with clean typography", () => {
    expect(SUMMARY_CONTENT.conceptTitle).toBe("Interpretabilitas Data");
    expect(SUMMARY_CONTENT.ruleText).toContain("Judul");
    expect(SUMMARY_CONTENT.ruleText).toContain("Satuan");
    expect(SUMMARY_CONTENT.ruleText).toContain("Tahun");
    expect(SUMMARY_CONTENT.ruleText).toContain("Sumber");
    expect(SUMMARY_CONTENT.conceptNote.toLowerCase()).toContain("interpretabilitas data");
    expect(SUMMARY_CONTENT.ruleText).not.toContain("\u00b7");
    expect(SUMMARY_CONTENT.conceptNote).not.toContain("\u00b7");
  });
});
