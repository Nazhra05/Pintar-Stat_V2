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
  WRONG_TITLE_CASE,
  evaluateDiscoveryChoice,
  evaluateMissingLabelAttempt,
  evaluateStampPlacement,
  getDiscoveryChoices,
  getMissingLabelChoices,
  getStampMissFeedback,
  isStampBuilderComplete,
  type StampPlacementMap,
} from "./kelas-3-3";

describe("kelas-3-3 domain", () => {
  it("defines 5 interactive steps (summary tracked separately) and complete 3-row OPD tables", () => {
    expect(TOTAL_SCREENS).toBe(5);
    expect(DISCOVERY_ROWS).toHaveLength(3);
    expect(STAMP_ROWS).toHaveLength(3);
    expect(MISSING_SOURCE_CASE.rows).toHaveLength(3);
    expect(MISSING_UNIT_CASE.rows).toHaveLength(3);
    expect(DISCOVERY_CHOICES).toHaveLength(2);
    expect(STAMP_SLOTS).toHaveLength(4);
    expect(STAMP_CHIPS).toHaveLength(4);
  });

  it("uses neutral Screen 2 slot placeholders without metadata-name spoilers", () => {
    for (const slot of STAMP_SLOTS) {
      const lower = slot.placeholder.toLowerCase();
      expect(lower).not.toContain("judul");
      expect(lower).not.toContain("satuan");
      expect(lower).not.toContain("tahun");
      expect(lower).not.toContain("sumber");
    }
  });

  it("displays stamp chips out of slot order to avoid positional spoilers", () => {
    const slotOrder = STAMP_SLOTS.map((slot) => slot.id);
    expect(STAMP_DISPLAY_ORDER).not.toEqual(slotOrder);
    expect([...STAMP_DISPLAY_ORDER].sort()).toEqual([...slotOrder].sort());
  });

  it("shuffles S1/S3/S4 options deterministically and breaks 100% index-0 bias", () => {
    const s1Choices = getDiscoveryChoices(0);
    const s3Choices = getMissingLabelChoices(MISSING_SOURCE_CASE, 0);
    const s4Choices = getMissingLabelChoices(MISSING_UNIT_CASE, 0);

    expect(s1Choices).toHaveLength(2);
    expect(s3Choices).toHaveLength(3);
    expect(s4Choices).toHaveLength(3);

    const allIndex0 = [
      s1Choices[0]?.id === "incomplete",
      s3Choices[0]?.id === MISSING_SOURCE_CASE.correctId,
      s4Choices[0]?.id === MISSING_UNIT_CASE.correctId,
    ];
    expect(allIndex0.every(Boolean)).toBe(false);
  });

  it("rewrites S3 and S4 prompts so learners inspect the table instead of reading the answer", () => {
    const s3Prompt = MISSING_SOURCE_CASE.prompt.toLowerCase();
    expect(s3Prompt).not.toContain("asal data");
    expect(s3Prompt).not.toContain("instansi");

    const s4Prompt = MISSING_UNIT_CASE.prompt.toLowerCase();
    expect(s4Prompt).not.toContain("ribu orang");
    expect(s4Prompt).not.toContain("kali kunjungan");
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

  it("evaluates Screen 2 direct_instant stamp placements with immediate first-miss feedback", () => {
    const hit = evaluateStampPlacement("judul", "judul");
    expect(hit.matched).toBe(true);
    expect(hit.feedbackLabel).toBe("Tepat!");
    expect(hit.showWhy).toBe(true);
    expect(hit.whyText).toBeTruthy();
    expect(hit.whyText!.length).toBeGreaterThan(10);

    const firstMiss = evaluateStampPlacement("tahun", "sumber", 1);
    expect(firstMiss.matched).toBe(false);
    expect(firstMiss.feedbackLabel).toBe("Belum tepat.");
    expect(firstMiss.showWhy).toBe(true);
    expect(firstMiss.whyText).toBeTruthy();
    expect(firstMiss.whyText).not.toContain("topik utama");
  });

  it("keeps Screen 2 miss hints non-spoiling for every stamp chip", () => {
    for (const chip of STAMP_CHIPS) {
      const first = getStampMissFeedback(chip.id, 1);
      expect(first.showWhy).toBe(true);
      expect(first.whyText).toBeTruthy();
      expect(first.whyText!.toLowerCase()).not.toContain(chip.id);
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

  it("locks choices on wrong attempts and shows diagnostic feedback immediately on attempt #1 for Screen 3 to 5", () => {
    const cases = [
      { config: MISSING_SOURCE_CASE, wrongId: "satuan" as const, spoilerWord: "sumber" },
      { config: MISSING_UNIT_CASE, wrongId: "judul" as const, spoilerWord: "satuan" },
      { config: WRONG_TITLE_CASE, wrongId: "tahun" as const, spoilerWord: "judul" },
    ];

    for (const { config, wrongId, spoilerWord } of cases) {
      const attempt1 = evaluateMissingLabelAttempt(config, wrongId, 0);
      expect(attempt1.isCorrect).toBe(false);
      expect(attempt1.locked).toBe(true);
      expect(attempt1.attempts).toBe(1);
      expect(attempt1.feedbackLabel).toBe("Belum tepat.");
      expect(attempt1.showWhy).toBe(true);
      expect(attempt1.whyText).toBeTruthy();
      expect(attempt1.whyText!.toLowerCase()).not.toContain(spoilerWord);

      const solved = evaluateMissingLabelAttempt(config, config.correctId, 1);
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

describe("kelas-3-3 slots and summary", () => {
  it("each empty slot asks a question the stamp answers", () => {
    expect(STAMP_SLOTS.map((slot) => slot.placeholder)).toEqual([
      "Tentang apa?",
      "Dihitung dalam apa?",
      "Kapan?",
      "Dari siapa?",
    ]);
  });

  it("calls the four labels the minimum and names metadata as the next layer", () => {
    expect(SUMMARY_CONTENT.ruleText).toContain("minimal");
    expect(SUMMARY_CONTENT.conceptNote).toContain("metadata");
  });
});
