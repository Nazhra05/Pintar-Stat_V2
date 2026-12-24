import { describe, expect, it } from "vitest";
import {
  BALANCE_STEPPER_CONFIG,
  DISCOVERY_QUESTION,
  DISCOVERY_TABLE,
  HARVEST_MATRIX,
  RECIPIENT_MATRIX,
  SCREEN_PROMPTS_2_1,
  TOTAL_ROW_ID,
  computeBalanceTotal,
  evaluateBalanceValue,
  evaluateDiscoveryChoice,
  evaluateMatrixCell,
  stepBalanceValue,
  type MatrixTable,
} from "./kelas-2-1";

const brokenRows = (table: MatrixTable) =>
  table.rows.filter((row) => row.colA + row.colB !== row.jumlah).map((row) => row.id);
const brokenColumns = (table: MatrixTable) =>
  (["colA", "colB", "jumlah"] as const).filter(
    (column) => table.rows.reduce((sum, row) => sum + row[column], 0) !== table.total[column]
  );

describe("kelas-2-1 domain logic", () => {
  it("does not tell the mismatch on screen 1 and lets the learner find the row", () => {
    expect(SCREEN_PROMPTS_2_1.s1).not.toMatch(/\d|Sungai Pagu/);
    expect(brokenRows(DISCOVERY_TABLE)).toEqual([DISCOVERY_QUESTION.correctId]);
    expect(brokenColumns(DISCOVERY_TABLE)).toEqual([]);
    expect(evaluateDiscoveryChoice("sungai-pagu").correct).toBe(true);
    expect(evaluateDiscoveryChoice("semua-pas").correct).toBe(false);
  });

  it("screen 2: a detail cell is wrong and changing the total is the near miss", () => {
    expect(brokenRows(RECIPIENT_MATRIX)).toEqual(["sungai-pagu"]);
    expect(evaluateMatrixCell(RECIPIENT_MATRIX, RECIPIENT_MATRIX.wrongCell).correct).toBe(true);
    const near = evaluateMatrixCell(RECIPIENT_MATRIX, { rowId: "sungai-pagu", column: "jumlah" });
    expect(near.correct).toBe(false);
    expect(near.whyText).toBe(RECIPIENT_MATRIX.nearMissWhyText);
  });

  it("screen 4: a different kind of fault, in the Total row", () => {
    expect(brokenRows(HARVEST_MATRIX)).toEqual([]);
    expect(brokenColumns(HARVEST_MATRIX)).toEqual(["colB"]);
    expect(HARVEST_MATRIX.wrongCell).toEqual({ rowId: TOTAL_ROW_ID, column: "colB" });
    expect(evaluateMatrixCell(HARVEST_MATRIX, { rowId: "sangir", column: "colB" }).correct).toBe(false);
    expect(evaluateMatrixCell(HARVEST_MATRIX, HARVEST_MATRIX.wrongCell).correct).toBe(true);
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
    expect(tooLow.whyText).toContain("belum punya tujuan");
    expect(tooLow.whyText).not.toContain("25");

    const tooHigh = evaluateBalanceValue(30);
    expect(tooHigh.correct).toBe(false);
    expect(tooHigh.showWhy).toBe(true);
    expect(tooHigh.whyText).toContain("lebih banyak");
    expect(tooHigh.whyText).not.toContain("25");

    const right = evaluateBalanceValue(25);
    expect(right.correct).toBe(true);
    expect(right.showWhy).toBe(true);
    expect(right.total).toBe(100);
  });
});
