import { describe, expect, it } from "vitest";
import {
  BALANCE_STEPPER_CONFIG,
  DISCOVERY_CHOICES,
  DISCOVERY_TABLE,
  HARVEST_MATRIX,
  LESSON_2_1_ID,
  LESSON_2_1_TOTAL_STEPS,
  RECIPIENT_MATRIX,
  SCREEN_PROMPTS_2_1,
  computeBalanceTotal,
  computeMatrixTotals,
  evaluateBalanceValue,
  evaluateDiscoveryChoice,
  evaluateMatrixCell,
  stepBalanceValue,
} from "./kelas-2-1";

describe("kelas-2-1 domain logic", () => {
  it("defines a 4-screen interactive lesson arc with standardized id", () => {
    expect(LESSON_2_1_ID).toBe("kelas-2-1");
    expect(LESSON_2_1_TOTAL_STEPS).toBe(4);
  });

  it("models Screen 1 discovery table with 100 horizontal vs 110 vertical mismatch", () => {
    const totals = computeMatrixTotals(DISCOVERY_TABLE.rows);
    expect(totals.colA).toBe(55);
    expect(totals.colB).toBe(45);
    expect(totals.horizontalTotal).toBe(100);
    expect(totals.verticalTotal).toBe(110);
    expect(totals.isConsistent).toBe(false);
  });

  it("distinguishes right and wrong stances on Screen 1 instead of silent info chrome", () => {
    expect(DISCOVERY_CHOICES).toHaveLength(2);
    const right = evaluateDiscoveryChoice("belum");
    expect(right.correct).toBe(true);
    expect(right.kind).toBe("right");
    expect(right.whyText.length).toBeGreaterThan(20);

    const wrong = evaluateDiscoveryChoice("sudah");
    expect(wrong.correct).toBe(false);
    expect(wrong.kind).toBe("wrong");
    expect(wrong.whyText.length).toBeGreaterThan(20);
  });

  it("models Screen 2 recipient matrix with 90 horizontal vs 88 vertical mismatch", () => {
    const before = computeMatrixTotals(RECIPIENT_MATRIX.rows);
    expect(before.colA).toBe(42);
    expect(before.colB).toBe(48);
    expect(before.horizontalTotal).toBe(90);
    expect(before.verticalTotal).toBe(88);
    expect(before.isConsistent).toBe(false);

    const fixed = computeMatrixTotals(RECIPIENT_MATRIX.rows, {
      rowId: RECIPIENT_MATRIX.wrongCell.rowId,
      value: RECIPIENT_MATRIX.correctedValue,
    });
    expect(fixed.verticalTotal).toBe(90);
    expect(fixed.horizontalTotal).toBe(90);
    expect(fixed.isConsistent).toBe(true);
  });

  it("shows diagnostic first-miss feedback for matrix cells without spoiling the target", () => {
    const wrongSourceCol = evaluateMatrixCell(RECIPIENT_MATRIX, "sungai-pagu", "colA");
    expect(wrongSourceCol.correct).toBe(false);
    expect(wrongSourceCol.showWhy).toBe(true);
    expect(wrongSourceCol.whyText).toContain("terverifikasi");
    expect(wrongSourceCol.whyText).not.toContain("28");

    const wrongOtherRow = evaluateMatrixCell(RECIPIENT_MATRIX, "sangir", "jumlah");
    expect(wrongOtherRow.correct).toBe(false);
    expect(wrongOtherRow.showWhy).toBe(true);
    expect(wrongOtherRow.whyText).not.toBe(wrongSourceCol.whyText);
    expect(wrongOtherRow.whyText).not.toContain("Sungai Pagu");
    expect(wrongOtherRow.whyText).not.toContain("28");

    const right = evaluateMatrixCell(RECIPIENT_MATRIX, "sungai-pagu", "jumlah");
    expect(right.correct).toBe(true);
    expect(right.showWhy).toBe(true);
    expect(right.correctedValue).toBe(30);
  });

  it("clamps and steps Screen 3 balance stepper and shows directional first-miss feedback", () => {
    expect(BALANCE_STEPPER_CONFIG.targetTotal).toBe(100);
    expect(BALANCE_STEPPER_CONFIG.fixedRows.reduce((sum, r) => sum + r.value, 0)).toBe(75);
    expect(stepBalanceValue(10, -1)).toBe(10);
    expect(stepBalanceValue(40, 1)).toBe(40);
    expect(stepBalanceValue(15, 1)).toBe(20);
    expect(stepBalanceValue(20, -1)).toBe(15);

    expect(computeBalanceTotal(15)).toBe(90);
    expect(computeBalanceTotal(25)).toBe(100);
    expect(computeBalanceTotal(35)).toBe(110);

    const tooLow = evaluateBalanceValue(20);
    expect(tooLow.correct).toBe(false);
    expect(tooLow.showWhy).toBe(true);
    expect(tooLow.whyText).toContain("kurang");
    expect(tooLow.whyText).not.toContain("25");

    const tooHigh = evaluateBalanceValue(30);
    expect(tooHigh.correct).toBe(false);
    expect(tooHigh.showWhy).toBe(true);
    expect(tooHigh.whyText).toContain("melebihi");
    expect(tooHigh.whyText).not.toContain("25");

    const right = evaluateBalanceValue(25);
    expect(right.correct).toBe(true);
    expect(right.showWhy).toBe(true);
    expect(right.total).toBe(100);
  });

  it("models Screen 4 harvest matrix without 'sel jumlah' prompt giveaway", () => {
    expect(SCREEN_PROMPTS_2_1.s4.toLowerCase()).not.toContain("sel jumlah");

    const before = computeMatrixTotals(HARVEST_MATRIX.rows);
    expect(before.colA).toBe(100);
    expect(before.colB).toBe(45);
    expect(before.horizontalTotal).toBe(145);
    expect(before.verticalTotal).toBe(150);
    expect(before.isConsistent).toBe(false);

    const fixed = computeMatrixTotals(HARVEST_MATRIX.rows, {
      rowId: HARVEST_MATRIX.wrongCell.rowId,
      value: HARVEST_MATRIX.correctedValue,
    });
    expect(fixed.horizontalTotal).toBe(145);
    expect(fixed.verticalTotal).toBe(145);
    expect(fixed.isConsistent).toBe(true);

    const wrong = evaluateMatrixCell(HARVEST_MATRIX, "sangir", "jumlah");
    expect(wrong.correct).toBe(false);
    expect(wrong.showWhy).toBe(true);
    expect(wrong.whyText).not.toContain("Pauh Duo");
    expect(wrong.whyText).not.toContain("40");

    const right = evaluateMatrixCell(HARVEST_MATRIX, "pauh-duo", "jumlah");
    expect(right.correct).toBe(true);
    expect(right.correctedValue).toBe(35);
  });
});
