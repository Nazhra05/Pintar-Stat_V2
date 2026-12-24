import { describe, expect, it } from "vitest";
import { DATAKU_SEEDS } from "./dataku-store";
import {
  DAFTAR_DATA_COLUMNS,
  DAFTAR_DATA_SAMPLE_ROWS,
  DATA_SOURCE_OPTIONS,
  MISSING_ATTRIBUTE_OPTIONS,
  MISSING_ATTRIBUTE_SCENARIO,
  SCHEDULE_CHIPS,
  SCHEDULE_FIT_OPTIONS,
  SCHEDULE_FIT_SCENARIO,
  describeScheduleMismatch,
  evaluateMissingAttributeAnswer,
  evaluateScheduleFitAnswer,
  getMissingDaftarDataFields,
  isDaftarDataRowComplete,
  isDiscoveryComplete,
  toggleInspectedColumn,
  truncateBlueprintLabel,
} from "./kelas-4-4";

describe("kelas-4-4 Daftar Data domain", () => {
  it("defines the three columns filled in first and sample rows with one incomplete row", () => {
    expect(DAFTAR_DATA_COLUMNS.map((c) => c.key)).toEqual(["nama", "produsen", "jadwal"]);
    expect(DAFTAR_DATA_SAMPLE_ROWS).toHaveLength(3);
    expect(DAFTAR_DATA_SAMPLE_ROWS.filter((r) => r.incomplete)).toHaveLength(1);
    expect(SCHEDULE_CHIPS).toEqual([
      "Harian",
      "Mingguan",
      "Bulanan",
      "Triwulanan",
      "Semesteran",
      "Tahunan",
      "Sesuai permintaan",
    ]);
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

  it("validates substantiveness of a Daftar Data row and rejects junk or 3-char strings", () => {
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

    // Rejects junk strings, bare OPD acronyms, and vague placeholders
    expect(
      getMissingDaftarDataFields({
        name: "aaa",
        producer: "Disdik",
        schedule: "Tidak menentu",
      })
    ).toEqual(["nama", "produsen", "jadwal"]);

    expect(
      getMissingDaftarDataFields({
        name: "Data Laporan",
        producer: "aaaaa",
        schedule: "aaa",
      })
    ).toEqual(["nama", "produsen", "jadwal"]);

    expect(
      isDaftarDataRowComplete({
        name: "Jumlah Siswa SD",
        producer: "Dinas Pendidikan",
        schedule: "   ",
      })
    ).toBe(false);
  });

  it("avoids Disdik shorthand in S3 and avoids verbatim DATAKU_SEEDS.sosial leak in S4", () => {
    expect(MISSING_ATTRIBUTE_SCENARIO.produsen).not.toBe("Disdik");
    expect(SCHEDULE_FIT_SCENARIO.dataset).not.toBe(DATAKU_SEEDS.sosial.name);
    expect(SCHEDULE_FIT_OPTIONS.map((o) => o.label)).toEqual([
      "Bulanan",
      "Triwulanan",
      "Semesteran",
      "Tahunan",
    ]);
  });

  it("accepts only a real frequency or work on request as a schedule", () => {
    const row = {
      name: "Jumlah Menara Komunikasi Menurut Kecamatan",
      producer: "Dinas Komunikasi dan Informatika Kabupaten Solok Selatan",
    };
    for (const schedule of SCHEDULE_CHIPS) {
      expect(isDaftarDataRowComplete({ ...row, schedule }), schedule).toBe(true);
    }
    for (const schedule of ["kalau sempat saja", "kalau sempat tiap tahun", "bulan depan", "rutin"]) {
      expect(isDaftarDataRowComplete({ ...row, schedule }), schedule).toBe(false);
    }
  });

  it("asks the schedule to follow how the figures are made", () => {
    expect(DATA_SOURCE_OPTIONS.map((o) => o.schedule).sort()).toEqual([...SCHEDULE_CHIPS].sort());
    expect(describeScheduleMismatch("Bulanan", "Bulanan")).toBeNull();
    expect(describeScheduleMismatch(null, "Bulanan")).toBeNull();
    expect(describeScheduleMismatch("Tahunan", "Bulanan")).toContain("lebih sering");
    expect(describeScheduleMismatch("Harian", "Triwulanan")).toContain("lebih jarang");
    expect(describeScheduleMismatch("Sesuai permintaan", "Bulanan")).toContain("saat diminta");
    expect(describeScheduleMismatch("Bulanan", "Sesuai permintaan")).toContain("rutin");
  });

  it("evaluates the missing attribute check with option-specific feedback and the explanation from attempt 2", () => {
    const right = MISSING_ATTRIBUTE_OPTIONS.find((o) => o.isCorrect);
    const wrong = MISSING_ATTRIBUTE_OPTIONS.find((o) => !o.isCorrect);
    expect(right).toBeDefined();
    expect(wrong).toBeDefined();

    const firstWrong = evaluateMissingAttributeAnswer(wrong!.id, 1);
    expect(firstWrong.isCorrect).toBe(false);
    expect(firstWrong.showWhy).toBe(false);
    expect(evaluateMissingAttributeAnswer(wrong!.id, 2).showWhy).toBe(true);

    const correct = evaluateMissingAttributeAnswer(right!.id, 1);
    expect(correct.isCorrect).toBe(true);
    expect(correct.showWhy).toBe(true);
  });

  it("evaluates the schedule fit transfer with Triwulanan and the explanation from attempt 2", () => {
    const right = SCHEDULE_FIT_OPTIONS.find((o) => o.isCorrect);
    const wrong = SCHEDULE_FIT_OPTIONS.find((o) => !o.isCorrect);
    expect(right?.label).toBe("Triwulanan");
    expect(wrong).toBeDefined();

    expect(evaluateScheduleFitAnswer(wrong!.id, 1)).toMatchObject({
      isCorrect: false,
      showWhy: false,
    });
    expect(evaluateScheduleFitAnswer(wrong!.id, 2).showWhy).toBe(true);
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
