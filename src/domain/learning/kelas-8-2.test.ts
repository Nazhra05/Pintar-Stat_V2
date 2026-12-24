import { describe, expect, it } from "vitest";
import {
  ACTIVITY_CARDS,
  DOCUMENT_CARDS,
  ROMANTIK_STAGES,
  SUMMARY_CONTENT,
  TERRITORY_OPTIONS,
  TIMING_OPTIONS,
  TOTAL_STEPS,
  evaluateRoute,
  evaluateSequencePick,
  evaluateTerritoryChoice,
  evaluateTimingChoice,
  getScrambledRomantikStages,
  shouldUnlockWhy,
} from "./kelas-8-2";

describe("kelas-8-2 domain logic", () => {
  it("defines 5 interactive steps and official summary copy", () => {
    expect(TOTAL_STEPS).toBe(5);
    expect(SUMMARY_CONTENT.conceptTitle).toBe("Rekomendasi Kegiatan Statistik dan ROMANTIK");
    expect(SUMMARY_CONTENT.ruleText).toContain("ROMANTIK");
    expect(SUMMARY_CONTENT.ruleText).toContain("sebelum pengumpulan data");
    expect(SUMMARY_CONTENT.conceptNote).not.toContain("·");
  });

  it("classifies the 4 OPD activity cards accurately on S1", () => {
    expect(ACTIVITY_CARDS).toHaveLength(4);
    const bpsCount = ACTIVITY_CARDS.filter((card) => card.correctRoute === "bps").length;
    const internalCount = ACTIVITY_CARDS.filter((card) => card.correctRoute === "internal").length;
    expect(bpsCount).toBe(2);
    expect(internalCount).toBe(2);

    // Ensure cards are not grouped into all-bps then all-internal
    expect(ACTIVITY_CARDS[0].correctRoute).not.toBe(ACTIVITY_CARDS[1].correctRoute);

    // Correct routes
    expect(evaluateRoute(ACTIVITY_CARDS, "survei-puskesmas", "bps").isCorrect).toBe(true);
    expect(evaluateRoute(ACTIVITY_CARDS, "survei-kopi", "bps").isCorrect).toBe(true);
    expect(evaluateRoute(ACTIVITY_CARDS, "daftar-hadir", "internal").isCorrect).toBe(true);
    expect(evaluateRoute(ACTIVITY_CARDS, "inventaris-kursi", "internal").isCorrect).toBe(true);

    // Wrong routes return calm hint without throwing
    const wrongResult = evaluateRoute(ACTIVITY_CARDS, "survei-puskesmas", "internal");
    expect(wrongResult.isCorrect).toBe(false);
    expect(wrongResult.feedbackText.length).toBeGreaterThan(10);
  });

  it("keeps S2 correct answer deterministic and not at index 0", () => {
    expect(TIMING_OPTIONS).toHaveLength(4);
    const correctIndex = TIMING_OPTIONS.findIndex((option) => option.isCorrect);
    expect(correctIndex).toBeGreaterThan(0);

    const correctOption = TIMING_OPTIONS[correctIndex];
    expect(evaluateTimingChoice(correctOption.id).isCorrect).toBe(true);
    expect(correctOption.label.toLowerCase()).toContain("sebelum pengumpulan data");

    const wrongOption = TIMING_OPTIONS[0];
    expect(evaluateTimingChoice(wrongOption.id).isCorrect).toBe(false);
    expect(evaluateTimingChoice(wrongOption.id).explanation.length).toBeGreaterThan(10);
  });

  it("scrambles S3 ROMANTIK stages and validates sequential order strictly", () => {
    expect(ROMANTIK_STAGES).toHaveLength(4);
    expect(ROMANTIK_STAGES.map((stage) => stage.order)).toEqual([1, 2, 3, 4]);

    const scrambled = getScrambledRomantikStages();
    expect(scrambled).toHaveLength(4);
    // Must not already be in 1,2,3,4 order
    expect(scrambled.map((stage) => stage.order)).not.toEqual([1, 2, 3, 4]);
    // First visible option must not already be step 1
    expect(scrambled[0].order).not.toBe(1);

    // Wrong first tap
    const wrongFirst = evaluateSequencePick(0, ROMANTIK_STAGES[1].id);
    expect(wrongFirst.isCorrect).toBe(false);
    expect(wrongFirst.nextPlacedCount).toBe(0);
    expect(wrongFirst.expectedOrder).toBe(1);

    // Valid sequential walk 0 -> 1 -> 2 -> 3 -> 4
    let placed = 0;
    for (const stage of ROMANTIK_STAGES) {
      const result = evaluateSequencePick(placed, stage.id);
      expect(result.isCorrect).toBe(true);
      placed = result.nextPlacedCount;
    }
    expect(placed).toBe(4);
  });

  it("keeps S4 territorial transfer answer deterministic and not at index 0", () => {
    expect(TERRITORY_OPTIONS).toHaveLength(4);
    const correctIndex = TERRITORY_OPTIONS.findIndex((option) => option.isCorrect);
    expect(correctIndex).toBeGreaterThan(0);

    const correctOption = TERRITORY_OPTIONS[correctIndex];
    expect(correctOption.label).toBe("BPS Kabupaten Solok Selatan");
    expect(evaluateTerritoryChoice(correctOption.id).isCorrect).toBe(true);

    const wrongOption = TERRITORY_OPTIONS[0];
    expect(evaluateTerritoryChoice(wrongOption.id).isCorrect).toBe(false);
  });

  it("unlocks Kenapa? on wrong attempts only from the second miss onward", () => {
    expect(shouldUnlockWhy(0)).toBe(false);
    expect(shouldUnlockWhy(1)).toBe(false);
    expect(shouldUnlockWhy(2)).toBe(true);
    expect(shouldUnlockWhy(3)).toBe(true);
  });
});

describe("ROMANTIK beside metadata (S5)", () => {
  it("puts what happens before the survey in ROMANTIK and what reports it in metadata", () => {
    const route = (id: string, to: string) => evaluateRoute(DOCUMENT_CARDS, id, to).isCorrect;
    expect(route("periksa-metode", "romantik")).toBe(true);
    expect(route("cek-serupa", "romantik")).toBe(true);
    expect(route("jadwal-nyata", "metadata")).toBe(true);
    expect(route("arti-kolom", "metadata")).toBe(true);
    expect(route("jadwal-nyata", "romantik")).toBe(false);
    expect(route("periksa-metode", "metadata")).toBe(false);
  });
});
