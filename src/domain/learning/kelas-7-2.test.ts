import { describe, expect, it } from "vitest";
import {
  S2_ROWS,
  S3_INITIAL_SELECTION,
  evaluateS1ColumnTap,
  getS3Table,
} from "./kelas-7-2";

describe("kelas-7-2 domain logic", () => {
  it("removes only the columns that point at one person", () => {
    const miss = evaluateS1ColumnTap("usia", []);
    expect(miss.isCorrect).toBe(false);
    expect(miss.redacted).toEqual([]);
    const first = evaluateS1ColumnTap("nama", []);
    expect(first.redacted).toEqual(["nama"]);
    expect(evaluateS1ColumnTap("nik", first.redacted).label).toBe("Tepat!");
  });

  it("is safe only when every cell reaches the limit of the exercise", () => {
    expect(getS3Table(S3_INITIAL_SELECTION).smallCells).toBe(4);
    expect(getS3Table({ ageGrouping: "gabung", areaLevel: "nagari" }).isSafe).toBe(false);
    expect(getS3Table({ ageGrouping: "rinci", areaLevel: "kecamatan" }).isSafe).toBe(false);
    expect(getS3Table({ ageGrouping: "gabung", areaLevel: "kecamatan" }).isSafe).toBe(true);
  });

  it("uses the cells of screen 2 again on screen 3", () => {
    const rows = getS3Table(S3_INITIAL_SELECTION).rows;
    const shown = S2_ROWS.filter((row) => row.wilayah === "Nagari Lubuk Gadang");
    expect(shown.map((row) => row.count)).toEqual([1, 24]);
    expect(rows.find((row) => row.usia === "80 tahun ke atas")?.langka).toBe(1);
    expect(rows.find((row) => row.usia === "60-69 tahun")?.umum).toBe(24);
  });
});
