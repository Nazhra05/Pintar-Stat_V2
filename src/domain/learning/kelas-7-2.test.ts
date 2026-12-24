import { describe, expect, it } from "vitest";
import {
  KECAMATAN_RECORDS,
  S4_ROWS,
  computeS3Records,
  evaluateS1Tap,
  judgeS4Pick,
  sumReportedKecamatan,
} from "./kelas-7-2";

describe("kelas-7-2 domain logic", () => {
  it("keeps the totals of screens 2 and 3", () => {
    expect(sumReportedKecamatan(KECAMATAN_RECORDS)).toBe(755);
    expect(sumReportedKecamatan(computeS3Records(KECAMATAN_RECORDS))).toBe(903);
  });

  it("finds the gap among the kecamatan that are not in the table", () => {
    const miss = evaluateS1Tap(KECAMATAN_RECORDS, [], "sangir");
    expect(miss.isCorrect).toBe(false);
    expect(miss.whyText).toContain("215");

    const first = evaluateS1Tap(KECAMATAN_RECORDS, [], "sangir-balai-janggo");
    expect(first.isComplete).toBe(false);
    expect(evaluateS1Tap(KECAMATAN_RECORDS, first.found, "sangir-balai-janggo").isComplete).toBe(
      false
    );
    expect(
      evaluateS1Tap(KECAMATAN_RECORDS, first.found, "koto-parik-gadang-diateh").isComplete
    ).toBe(true);
  });

  it("separates a real zero from a report that has not arrived", () => {
    expect(S4_ROWS.filter((row) => row.value === 0)).toHaveLength(2);
    expect(judgeS4Pick("sungai-pagu").isCorrect).toBe(true);
    const realZero = judgeS4Pick("pauh-duo");
    expect(realZero.isCorrect).toBe(false);
    expect(realZero.whyText).toContain("10 Januari");
    expect(realZero.whyText).not.toContain("Sungai Pagu");
  });
});
