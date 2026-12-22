import { describe, expect, it } from "vitest";
import {
  SCREEN_1_BASES,
  SCREEN_1_ACTIVE_POSYANDU,
  SCREEN_2_CONTEXT,
  SCREEN_2_CHOICES,
  SCREEN_3_CHOICES,
  SCREEN_4_CONTEXT,
  SCREEN_4_CHOICES,
  TOTAL_STEPS_2_2,
  calculatePercentage,
  evaluateScreen1Exploration,
  evaluateExplicitChoice,
  evaluateScreen2Choice,
  evaluateScreen3Choice,
  evaluateScreen4Choice,
  getDenominatorCaption,
} from "./kelas-2-2";

describe("kelas-2-2 domain logic", () => {
  it("defines 5 screens total (4 interactive + 1 summary)", () => {
    expect(TOTAL_STEPS_2_2).toBe(5);
  });

  describe("calculatePercentage", () => {
    it("computes exact percentages for the lesson scenarios", () => {
      expect(calculatePercentage(20, 25)).toBe(80);
      expect(calculatePercentage(20, 100)).toBe(20);
      expect(calculatePercentage(30, 150)).toBe(20);
      expect(calculatePercentage(45, 50)).toBe(90);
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

    it("marks wrong attempt #1 as locked without Kenapa?", () => {
      expect(evaluateExplicitChoice("b", "a", 0)).toEqual({
        kind: "wrong",
        nextAttempts: 1,
        locked: true,
        showWhy: false,
      });
    });

    it("marks wrong attempt #2+ as locked with Kenapa? unlocked", () => {
      expect(evaluateExplicitChoice("b", "a", 1)).toEqual({
        kind: "wrong",
        nextAttempts: 2,
        locked: true,
        showWhy: true,
      });
      expect(evaluateExplicitChoice("c", "a", 2)).toEqual({
        kind: "wrong",
        nextAttempts: 3,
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

  describe("Screen 2 scholarship percentage", () => {
    it("uses 30 scholarship students, 150 kecamatan students, and 600 kabupaten students", () => {
      expect(SCREEN_2_CONTEXT).toEqual({
        scholarshipCount: 30,
        kecamatanStudents: 150,
        kabupatenStudents: 600,
      });
      expect(SCREEN_2_CHOICES.map((c) => c.label)).toEqual(["20%", "5%", "30%"]);
    });

    it("accepts 20% and rejects 5% and 30%", () => {
      expect(evaluateScreen2Choice("20", 0).kind).toBe("right");
      expect(evaluateScreen2Choice("5", 0)).toMatchObject({
        kind: "wrong",
        locked: true,
        showWhy: false,
      });
      expect(evaluateScreen2Choice("30", 1)).toMatchObject({
        kind: "wrong",
        locked: true,
        showWhy: true,
      });
    });
  });

  describe("Screen 3 misleading percentage headline", () => {
    it("accepts only the denominator-context explanation", () => {
      expect(SCREEN_3_CHOICES).toHaveLength(3);
      expect(evaluateScreen3Choice("missing-base", 0).kind).toBe("right");
      expect(evaluateScreen3Choice("pie-chart", 0).kind).toBe("wrong");
      expect(evaluateScreen3Choice("over-100", 1)).toMatchObject({
        kind: "wrong",
        showWhy: true,
      });
    });
  });

  describe("Screen 4 immunization denominator transfer", () => {
    it("uses 45 immunized, 50 target toddlers, and 500 residents", () => {
      expect(SCREEN_4_CONTEXT).toEqual({
        immunizedCount: 45,
        targetToddlers: 50,
        totalResidents: 500,
      });
      expect(SCREEN_4_CHOICES.map((c) => c.label)).toEqual([
        "50 balita sasaran",
        "500 penduduk nagari",
        "45 balita sudah diimunisasi",
      ]);
    });

    it("accepts only 50 balita sasaran as the denominator", () => {
      expect(evaluateScreen4Choice("target-50", 0).kind).toBe("right");
      expect(evaluateScreen4Choice("residents-500", 0).kind).toBe("wrong");
      expect(evaluateScreen4Choice("immunized-45", 1)).toMatchObject({
        kind: "wrong",
        showWhy: true,
      });
    });
  });

  describe("copy hygiene", () => {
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
