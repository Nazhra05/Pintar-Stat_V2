import { describe, expect, it } from "vitest";
import {
  DAFTAR_DATA_COLUMNS,
  DAFTAR_DATA_SAMPLE_ROWS,
  MISSING_ATTRIBUTE_OPTIONS,
  SCHEDULE_CHIPS,
  SCHEDULE_FIT_OPTIONS,
  evaluateMissingAttributeAnswer,
  evaluateScheduleFitAnswer,
  getMissingDaftarDataFields,
  isDaftarDataRowComplete,
  isDiscoveryComplete,
  toggleInspectedColumn,
  truncateBlueprintLabel,
} from "./kelas-4-4";

describe("kelas-4-4 Daftar Data domain", () => {
  it("defines the three minimal Daftar Data columns and sample rows with one incomplete row", () => {
    expect(DAFTAR_DATA_COLUMNS.map((c) => c.key)).toEqual(["nama", "produsen", "jadwal"]);
    expect(DAFTAR_DATA_SAMPLE_ROWS).toHaveLength(3);
    expect(DAFTAR_DATA_SAMPLE_ROWS.filter((r) => r.incomplete)).toHaveLength(1);
    expect(SCHEDULE_CHIPS).toEqual(["Bulanan", "Triwulanan", "Semesteran", "Tahunan"]);
  });

  it("tracks open discovery until all three columns are inspected", () => {
    let inspected = toggleInspectedColumn([], "nama");
    expect(inspected).toEqual(["nama"]);
    expect(isDiscoveryComplete(inspected)).toBe(false);

    // Re-clicking an inspected column keeps it unique and does not drop progress.
    inspected = toggleInspectedColumn(inspected, "nama");
    expect(inspected).toEqual(["nama"]);

    inspected = toggleInspectedColumn(inspected, "produsen");
    expect(isDiscoveryComplete(inspected)).toBe(false);

    inspected = toggleInspectedColumn(inspected, "jadwal");
    expect(isDiscoveryComplete(inspected)).toBe(true);
  });

  it("validates completeness of a Daftar Data row and reports missing attributes", () => {
    expect(
      isDaftarDataRowComplete({
        name: "Jumlah Balita dengan Berat Badan Kurang per Kecamatan",
        producer: "Dinas Kesehatan Kabupaten Solok Selatan",
        schedule: "Bulanan",
      })
    ).toBe(true);

    expect(
      getMissingDaftarDataFields({
        name: "  ",
        producer: "Di",
        schedule: "",
      })
    ).toEqual(["nama", "produsen", "jadwal"]);

    expect(
      isDaftarDataRowComplete({
        name: "Data Kunjungan",
        producer: "Dinas Kesehatan",
        schedule: "   ",
      })
    ).toBe(false);
  });

  it("evaluates the missing attribute check and reveals why on attempt 2+", () => {
    const right = MISSING_ATTRIBUTE_OPTIONS.find((o) => o.isCorrect);
    const wrong = MISSING_ATTRIBUTE_OPTIONS.find((o) => !o.isCorrect);
    expect(right).toBeDefined();
    expect(wrong).toBeDefined();

    const firstWrong = evaluateMissingAttributeAnswer(wrong!.id, 1);
    expect(firstWrong.isCorrect).toBe(false);
    expect(firstWrong.showWhy).toBe(false);

    const secondWrong = evaluateMissingAttributeAnswer(wrong!.id, 2);
    expect(secondWrong.isCorrect).toBe(false);
    expect(secondWrong.showWhy).toBe(true);

    const correct = evaluateMissingAttributeAnswer(right!.id, 1);
    expect(correct.isCorrect).toBe(true);
    expect(correct.showWhy).toBe(true);
  });

  it("evaluates the schedule fit transfer with Triwulanan as the right answer", () => {
    const right = SCHEDULE_FIT_OPTIONS.find((o) => o.isCorrect);
    const wrong = SCHEDULE_FIT_OPTIONS.find((o) => !o.isCorrect);
    expect(right?.label).toBe("Triwulanan");
    expect(wrong).toBeDefined();

    expect(evaluateScheduleFitAnswer(wrong!.id, 1)).toMatchObject({
      isCorrect: false,
      showWhy: false,
    });
    expect(evaluateScheduleFitAnswer(wrong!.id, 2)).toMatchObject({
      isCorrect: false,
      showWhy: true,
    });
    expect(evaluateScheduleFitAnswer(right!.id, 1)).toMatchObject({
      isCorrect: true,
      showWhy: true,
    });
  });

  it("truncates blueprint SVG labels cleanly without overflowing", () => {
    expect(truncateBlueprintLabel("Bulanan", 20)).toBe("Bulanan");
    expect(truncateBlueprintLabel("Jumlah Balita dengan Berat Badan Kurang per Kecamatan", 24)).toBe(
      "Jumlah Balita dengan..."
    );
    expect(truncateBlueprintLabel("   ", 16)).toBe("Belum diisi");
  });
});
