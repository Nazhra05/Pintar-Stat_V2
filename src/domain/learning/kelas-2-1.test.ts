import { describe, expect, it } from "vitest";
import {
  BALANCE_STEPPER_CONFIG,
  DISCOVERY_CHOICES,
  DISCOVERY_TABLE,
  HARVEST_MATRIX,
  LESSON_2_1_TOTAL_STEPS,
  RECIPIENT_MATRIX,
  computeBalanceTotal,
  computeMatrixTotals,
  evaluateBalanceValue,
  evaluateDiscoveryChoice,
  evaluateMatrixCell,
  stepBalanceValue,
} from "./kelas-2-1";

describe("kelas-2-1 domain logic", () => {
  it("defines a 5-screen lesson arc", () => {
    expect(LESSON_2_1_TOTAL_STEPS).toBe(5);
  });

  it("models Screen 1 discovery table with 100 horizontal vs 110 vertical mismatch", () => {
    const totals = computeMatrixTotals(DISCOVERY_TABLE.rows);
    expect(totals.colA).toBe(55);
    expect(totals.colB).toBe(45);
    expect(totals.horizontalTotal).toBe(100);
    expect(totals.verticalTotal).toBe(110);
    expect(totals.isConsistent).toBe(false);
  });

  it("accepts any Screen 1 discovery choice with a calm info reveal", () => {
    expect(DISCOVERY_CHOICES).toHaveLength(2);
    for (const choice of DISCOVERY_CHOICES) {
      const result = evaluateDiscoveryChoice(choice.id);
      expect(result.accepted).toBe(true);
      expect(result.reveal.length).toBeGreaterThan(20);
    }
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

  it("evaluates Screen 2 matrix cell spotter with delayed why hint and no spoiler", () => {
    const wrongFirst = evaluateMatrixCell(RECIPIENT_MATRIX, "sangir", "colA", 1);
    expect(wrongFirst.correct).toBe(false);
    expect(wrongFirst.showWhy).toBe(false);

    const wrongSecond = evaluateMatrixCell(RECIPIENT_MATRIX, "pauh-duo", "jumlah", 2);
    expect(wrongSecond.correct).toBe(false);
    expect(wrongSecond.showWhy).toBe(true);
    expect(wrongSecond.whyText).not.toContain("Sungai Pagu");
    expect(wrongSecond.whyText).not.toContain("28");

    const right = evaluateMatrixCell(RECIPIENT_MATRIX, "sungai-pagu", "jumlah", 2);
    expect(right.correct).toBe(true);
    expect(right.showWhy).toBe(true);
    expect(right.correctedValue).toBe(30);
  });

  it("clamps and steps Screen 3 balance stepper and checks target 100", () => {
    expect(BALANCE_STEPPER_CONFIG.targetTotal).toBe(100);
    expect(BALANCE_STEPPER_CONFIG.fixedRows.reduce((sum, r) => sum + r.value, 0)).toBe(75);
    expect(stepBalanceValue(10, -1)).toBe(10);
    expect(stepBalanceValue(40, 1)).toBe(40);
    expect(stepBalanceValue(15, 1)).toBe(20);
    expect(stepBalanceValue(20, -1)).toBe(15);

    expect(computeBalanceTotal(15)).toBe(90);
    expect(computeBalanceTotal(25)).toBe(100);
    expect(computeBalanceTotal(35)).toBe(110);

    const wrongFirst = evaluateBalanceValue(20, 1);
    expect(wrongFirst.correct).toBe(false);
    expect(wrongFirst.showWhy).toBe(false);

    const wrongSecond = evaluateBalanceValue(30, 2);
    expect(wrongSecond.correct).toBe(false);
    expect(wrongSecond.showWhy).toBe(true);
    expect(wrongSecond.whyText).not.toContain("25");

    const right = evaluateBalanceValue(25, 2);
    expect(right.correct).toBe(true);
    expect(right.showWhy).toBe(true);
    expect(right.total).toBe(100);
  });

  it("models Screen 4 harvest matrix with 145 horizontal vs 150 vertical mismatch", () => {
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

    const wrong = evaluateMatrixCell(HARVEST_MATRIX, "sangir", "jumlah", 2);
    expect(wrong.correct).toBe(false);
    expect(wrong.showWhy).toBe(true);
    expect(wrong.whyText).not.toContain("Pauh Duo");
    expect(wrong.whyText).not.toContain("40");

    const right = evaluateMatrixCell(HARVEST_MATRIX, "pauh-duo", "jumlah", 1);
    expect(right.correct).toBe(true);
    expect(right.correctedValue).toBe(35);
  });
});
