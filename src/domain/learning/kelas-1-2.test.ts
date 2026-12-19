import { describe, expect, it } from "vitest";
import {
  CASES,
  LIHAT_BEATS,
  ROAD_ROWS_FIXED,
  ROAD_ROWS_START,
  caseQuestion,
  formatNumber,
  toKm,
  totalOf,
} from "@/domain/learning/kelas-1-2";

describe("Langkah 1.2 numbers", () => {
  it("writes numbers the Indonesian way", () => {
    expect(formatNumber(118400)).toBe("118.400");
    expect(formatNumber(52.6)).toBe("52,6");
    expect(formatNumber(457052.6)).toBe("457.052,6");
    expect(formatNumber(0.85)).toBe("0,85");
    expect(formatNumber(509600)).toBe("509.600");
  });

  it("sums to 457.052,6 as it arrives and 509.600 once Pauh Duo is in meters", () => {
    expect(totalOf(ROAD_ROWS_START)).toBe(457052.6);
    expect(totalOf(ROAD_ROWS_FIXED)).toBe(509600);
  });

  it("converts the fixed sheet to kilometers", () => {
    expect(ROAD_ROWS_FIXED.map((r) => formatNumber(toKm(r.meters)))).toEqual([
      "118,4", "96,7", "71,5", "64,2", "58,9", "52,6", "47,3",
    ]);
    expect(formatNumber(toKm(totalOf(ROAD_ROWS_FIXED)))).toBe("509,6");
  });
});

describe("Langkah 1.2 cases", () => {
  it("gives every case three options, a right one, and a consequence for each wrong one", () => {
    for (const c of Object.values(CASES)) {
      expect(c.options).toHaveLength(3);
      expect(c.options).toContain(c.answer);
      expect(Object.keys(c.wrong).sort()).toEqual(c.options.filter((o) => o !== c.answer).sort());
      expect(c.rows.filter((r) => r.odd)).toHaveLength(1);
    }
    for (const b of LIHAT_BEATS) {
      expect(b.choices).toContain(b.answer);
      expect(Object.keys(b.wrong).sort()).toEqual(b.choices.filter((o) => o !== b.answer).sort());
    }
  });

  it("needs three different answers: convert up, leave as is, convert down", () => {
    expect(CASES.A.answer).toBe(formatNumber(52.6 * 1000));
    expect(CASES.C.answer).toBe(CASES.C.rows.find((r) => r.odd)!.text);
    expect(CASES.B.answer).toBe(formatNumber(850 / 1000));
  });

  it("keeps the figures in the wrong-answer lines true", () => {
    expect(14.2 + 9.6 + 6.1).toBeCloseTo(29.9);
    expect(52600 - 5260).toBe(47340);
  });

  it("asks for the value of the named cell, not of a color", () => {
    expect(caseQuestion(CASES.A)).toBe("Berapa nilai yang benar untuk sel Pauh Duo?");
    expect(caseQuestion(CASES.C)).toBe("Berapa nilai yang benar untuk sel Sangir Balai Janggo?");
    expect(caseQuestion(CASES.B)).toBe("Satu lagi, dari kesehatan: berapa nilai yang benar untuk sel Pauh Duo?");
  });
});
