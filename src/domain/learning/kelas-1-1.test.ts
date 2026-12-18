import { describe, expect, it } from "vitest";
import {
  C_MERGE,
  C_SHEETS,
  FIXED_ROWS,
  POSYANDU_ROWS,
  SKIPPED_LINE,
  SPLIT_ROWS,
  START_ROWS,
  cellReason,
  checkSkipped,
  isPureNumber,
  shuffled,
  skippedIndexes,
  sumOf,
} from "@/domain/learning/kelas-1-1";

describe("Langkah 1.1 sheet", () => {
  it("counts only a cell that is a pure number", () => {
    expect(isPureNumber("13")).toBe(true);
    expect(isPureNumber("28 sekolah")).toBe(false);
    expect(isPureNumber("13 dan 18")).toBe(false);
    expect(isPureNumber("")).toBe(false);
  });

  it("sums to 68 as it arrives, 125 once every cell is a number, and still 125 after the split", () => {
    expect(sumOf(START_ROWS)).toBe(68);
    expect(sumOf(FIXED_ROWS)).toBe(125);
    expect(sumOf(SPLIT_ROWS)).toBe(125);
    expect(SPLIT_ROWS).toHaveLength(7);
  });

  it("skips the three word cells, and the two text cells of the health table", () => {
    expect(skippedIndexes(START_ROWS)).toEqual([0, 1, 3]);
    expect(skippedIndexes(FIXED_ROWS)).toEqual([]);
    expect(skippedIndexes(POSYANDU_ROWS)).toEqual([1, 3]);
    expect(sumOf(POSYANDU_ROWS)).toBe(25);
  });

  it("the merged row 7 text makes the total fall to 94", () => {
    const merged = [...FIXED_ROWS.slice(0, -1), C_SHEETS[C_MERGE][0]];
    expect(sumOf(merged)).toBe(94);
  });
});

describe("Langkah 1.1 cell answers", () => {
  it("is right only when exactly the skipped cells are marked", () => {
    expect(checkSkipped(START_ROWS, [3, 0, 1]).right).toBe(true);
    expect(checkSkipped(START_ROWS, [0, 1]).right).toBe(false);
    expect(checkSkipped(START_ROWS, [0, 1, 2, 3]).right).toBe(false);
  });

  it("names a number cell that was tapped and a text cell that was missed", () => {
    const check = checkSkipped(START_ROWS, [0, 2]);
    expect(check).toEqual({ right: false, numbersTapped: [2], textMissed: true });
    expect(cellReason(START_ROWS, check)).toBe(`'13' murni angka, rumus sudah menghitungnya. ${SKIPPED_LINE}`);
  });

  it("gives only the missed line when just a text cell was missed, and the same line when right", () => {
    expect(cellReason(START_ROWS, checkSkipped(START_ROWS, [0, 1]))).toBe(SKIPPED_LINE);
    expect(cellReason(START_ROWS, checkSkipped(START_ROWS, [0, 1, 3]))).toBe(SKIPPED_LINE);
  });
});

describe("shuffled", () => {
  it("keeps every item and does not change the input", () => {
    const items = ["a", "b", "c"];
    expect(shuffled(items, () => 0).sort()).toEqual(["a", "b", "c"]);
    expect(items).toEqual(["a", "b", "c"]);
  });
});
