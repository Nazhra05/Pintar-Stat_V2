import { describe, expect, it } from "vitest";
import { shuffled } from "./practice-queue";
import {
  LESSON_2_2_ID,
  SCREEN_1_ACTIVE_POSYANDU,
  SCREEN_1_BASES,
  SCREEN_2_CHOICES,
  SCREEN_2_CONTEXT,
  SCREEN_2_CORRECT_ID,
  SCREEN_3_CHOICES,
  SCREEN_3_CORRECT_ID,
  SCREEN_4_CHOICES,
  SCREEN_4_CONTEXT,
  SCREEN_4_CORRECT_ID,
  TOTAL_STEPS_2_2,
  calculatePercentage,
  evaluateExplicitChoice,
  evaluateScreen1Exploration,
  evaluateScreen2Choice,
  evaluateScreen3Choice,
  evaluateScreen4Choice,
  getDenominatorCaption,
} from "./kelas-2-2";

describe("kelas-2-2 domain logic", () => {
  it("defines 4 interactive screens and standardized persistence key", () => {
    expect(LESSON_2_2_ID).toBe("kelas-2-2");
    expect(TOTAL_STEPS_2_2).toBe(4);
  });

  describe("calculatePercentage", () => {
    it("computes exact percentages for the lesson scenarios", () => {
      expect(calculatePercentage(20, 25)).toBe(80);
      expect(calculatePercentage(20, 100)).toBe(20);
      expect(calculatePercentage(30, 150)).toBe(20);
      expect(calculatePercentage(45, 50)).toBe(90);
      expect(calculatePercentage(45, 500)).toBe(9);
    });

    it("returns 0 when denominator is 0 or negative", () => {
      expect(calculatePercentage(20, 0)).toBe(0);
      expect(calculatePercentage(20, -10)).toBe(0);
    });

    it("rounds to one decimal when not an integer", () => {
      expect(calculatePercentage(1, 3)).toBe(33.3);
      expect(calculatePercentage(2, 3)).toBe(66.7);
    });
  });

  describe("Screen 1 live denominator switcher", () => {
    it("contains exactly the Sangir (25) and Solok Selatan (100) bases for 20 active posyandu", () => {
      expect(SCREEN_1_ACTIVE_POSYANDU).toBe(20);
      expect(SCREEN_1_BASES).toHaveLength(2);
      expect(SCREEN_1_BASES.map((b) => [b.id, b.denominator, b.percent])).toEqual([
        ["sangir", 25, 80],
        ["kabupaten", 100, 20],
      ]);
    });

    it("unlocks progression only after both bases have been tried", () => {
      expect(evaluateScreen1Exploration([])).toEqual({
        allTried: false,
        count: 0,
        required: 2,
      });
      expect(evaluateScreen1Exploration(["sangir"])).toEqual({
        allTried: false,
        count: 1,
        required: 2,
      });
      expect(evaluateScreen1Exploration(["sangir", "sangir"])).toEqual({
        allTried: false,
        count: 1,
        required: 2,
      });
      expect(evaluateScreen1Exploration(["sangir", "kabupaten"])).toEqual({
        allTried: true,
        count: 2,
        required: 2,
      });
    });

    it("provides distinct captions for each denominator base", () => {
      const sangirCaption = getDenominatorCaption("sangir");
      const kabupatenCaption = getDenominatorCaption("kabupaten");
      expect(sangirCaption.length).toBeGreaterThan(10);
      expect(kabupatenCaption.length).toBeGreaterThan(10);
      expect(sangirCaption).not.toBe(kabupatenCaption);
    });
  });

  describe("evaluateExplicitChoice physics", () => {
    it("returns idle when no choice is selected", () => {
      expect(evaluateExplicitChoice(null, "a", 0)).toEqual({
        kind: "idle",
        nextAttempts: 0,
        locked: false,
        showWhy: false,
      });
    });

    it("marks wrong attempt #1 as locked with diagnostic explanation shown immediately", () => {
      expect(evaluateExplicitChoice("b", "a", 0)).toEqual({
        kind: "wrong",
        nextAttempts: 1,
        locked: true,
        showWhy: true,
      });
    });

    it("marks correct choice as right, locked, and Kenapa? unlocked", () => {
      expect(evaluateExplicitChoice("a", "a", 0)).toEqual({
        kind: "right",
        nextAttempts: 1,
        locked: true,
        showWhy: true,
      });
    });
  });

  describe("Screen 2 scholarship percentage with distractor-specific first-miss feedback", () => {
    it("uses 30 scholarship students, 150 kecamatan students, and 600 kabupaten students", () => {
      expect(SCREEN_2_CONTEXT).toEqual({
        scholarshipCount: 30,
        kecamatanStudents: 150,
        kabupatenStudents: 600,
      });
      expect(SCREEN_2_CHOICES.map((c) => c.label)).toEqual(["20%", "5%", "30%"]);
    });

    it("gives distinct first-miss feedback for 5% wrong base vs 30% raw count", () => {
      expect(evaluateScreen2Choice("20", 0).kind).toBe("right");

      const wrongBase = evaluateScreen2Choice("5", 0);
      expect(wrongBase).toMatchObject({ kind: "wrong", locked: true, showWhy: true });
      expect(wrongBase.whyText).toContain("600");

      const rawCount = evaluateScreen2Choice("30", 0);
      expect(rawCount).toMatchObject({ kind: "wrong", locked: true, showWhy: true });
      expect(rawCount.whyText).toContain("30");
      expect(rawCount.whyText).not.toBe(wrongBase.whyText);
    });
  });

  describe("Screen 3 misleading percentage headline", () => {
    it("uses 3 plausible, length-balanced options without absurd strawmen", () => {
      expect(SCREEN_3_CHOICES).toHaveLength(3);
      const lengths = SCREEN_3_CHOICES.map((c) => c.label.length);
      expect(Math.max(...lengths) / Math.min(...lengths)).toBeLessThan(1.5);
      for (const c of SCREEN_3_CHOICES) {
        expect(c.label.toLowerCase()).not.toContain("grafik lingkaran");
        expect(c.label.toLowerCase()).not.toContain("di atas 100");
      }
    });

    it("returns distractor-specific first-miss feedback", () => {
      expect(evaluateScreen3Choice(SCREEN_3_CORRECT_ID, 0).kind).toBe("right");
      const wrong1 = evaluateScreen3Choice(SCREEN_3_CHOICES.find((c) => c.id !== SCREEN_3_CORRECT_ID)!.id, 0);
      const wrong2 = evaluateScreen3Choice(
        SCREEN_3_CHOICES.filter((c) => c.id !== SCREEN_3_CORRECT_ID)[1]!.id,
        0
      );
      expect(wrong1.showWhy).toBe(true);
      expect(wrong2.showWhy).toBe(true);
      expect(wrong1.whyText).not.toBe(wrong2.whyText);
    });
  });

  describe("Screen 4 immunization percentage transfer (45/50 = 90%)", () => {
    it("requires selecting computed percentage 90% instead of denominator label only", () => {
      expect(SCREEN_4_CONTEXT).toEqual({
        immunizedCount: 45,
        targetToddlers: 50,
        totalResidents: 500,
      });
      expect(SCREEN_4_CHOICES.map((c) => c.label)).toEqual(["90%", "9%", "45%"]);
      expect(SCREEN_4_CORRECT_ID).toBe("90");
    });

    it("gives distinct first-miss feedback for 500 wrong base (9%) vs 45 raw count (45%)", () => {
      expect(evaluateScreen4Choice("90", 0).kind).toBe("right");

      const wrongBase = evaluateScreen4Choice("9", 0);
      expect(wrongBase).toMatchObject({ kind: "wrong", locked: true, showWhy: true });
      expect(wrongBase.whyText).toContain("500");

      const rawCount = evaluateScreen4Choice("45", 0);
      expect(rawCount).toMatchObject({ kind: "wrong", locked: true, showWhy: true });
      expect(rawCount.whyText).toContain("45");
      expect(rawCount.whyText).not.toBe(wrongBase.whyText);
    });
  });

  describe("option shuffling and copy hygiene", () => {
    it("breaks index-0 answer bias when options are passed through shuffled", () => {
      const s2Order = shuffled(SCREEN_2_CHOICES, () => 0.1);
      const s4Order = shuffled(SCREEN_4_CHOICES, () => 0.1);
      expect(s2Order[0].id).not.toBe(SCREEN_2_CORRECT_ID);
      expect(s4Order[0].id).not.toBe(SCREEN_4_CORRECT_ID);
    });

    it("contains no formula cues or division operators on choice buttons", () => {
      const allLabels = [
        ...SCREEN_1_BASES.map((b) => b.label),
        ...SCREEN_2_CHOICES.map((c) => c.label),
        ...SCREEN_3_CHOICES.map((c) => c.label),
        ...SCREEN_4_CHOICES.map((c) => c.label),
      ];
      for (const label of allLabels) {
        expect(label).not.toMatch(/[÷/×=]/);
        expect(label).not.toMatch(/\bdibagi\b/i);
      }
    });
  });
});
