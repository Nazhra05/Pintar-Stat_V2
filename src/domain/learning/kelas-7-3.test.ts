import { describe, expect, it } from "vitest";
import { DEFAULT_DATAKU } from "./dataku-store";
import {
  KELAS_7_3_SAFE_THRESHOLD,
  KELAS_7_3_TOTAL_STEPS,
  S1_COLUMNS,
  S1_ROWS,
  S2_OPTIONS,
  S2_ROWS,
  S2_WHY_RIGHT,
  S2_WHY_WRONG_HINT,
  S3_INITIAL_SELECTION,
  S4_OPTIONS,
  S4_PREVIEW_ROWS,
  S4_WHY_RIGHT,
  S4_WHY_WRONG_HINT,
  SUMMARY_CONCEPT_TITLE,
  SUMMARY_RULE_TEXT,
  evaluateExplicitChoice,
  evaluateS1ColumnTap,
  getS3AggregationResult,
  isS3SafeToPublish,
  markKerahasiaanChecked,
} from "./kelas-7-3";

describe("kelas-7-3 domain logic", () => {
  it("defines 4 interactive steps and threshold 10 for safe aggregation", () => {
    expect(KELAS_7_3_TOTAL_STEPS).toBe(4);
    expect(KELAS_7_3_SAFE_THRESHOLD).toBe(10);
  });

  describe("S1 direct identifier redaction", () => {
    it("contains 5 columns with Nama Penerima and NIK as direct identifiers", () => {
      expect(S1_COLUMNS).toHaveLength(5);
      const identifiers = S1_COLUMNS.filter((col) => col.isDirectIdentifier).map((col) => col.id);
      expect(identifiers).toEqual(["nama", "nik"]);
    });

    it("uses fictional or masked personal values in draft rows", () => {
      expect(S1_ROWS.length).toBeGreaterThanOrEqual(3);
      for (const row of S1_ROWS) {
        expect(row.nama).toContain("(contoh)");
        expect(row.nik).toMatch(/\*+$/);
      }
    });

    it("redacts first direct identifier column and updates progress to 1/2", () => {
      const result = evaluateS1ColumnTap("nama", []);
      expect(result.isDirectIdentifier).toBe(true);
      expect(result.nextRedacted).toEqual(["nama"]);
      expect(result.isComplete).toBe(false);
      expect(result.progressText).toBe("1/2 identitas langsung dihapus");
      expect(result.feedbackKind).toBe("right");
      expect(result.feedbackLabel).not.toMatch(/[✓✕]/);
    });

    it("completes S1 once both Nama Penerima and NIK are redacted", () => {
      const result = evaluateS1ColumnTap("nik", ["nama"]);
      expect(result.isDirectIdentifier).toBe(true);
      expect(result.nextRedacted).toEqual(["nama", "nik"]);
      expect(result.isComplete).toBe(true);
      expect(result.progressText).toBe("2/2 identitas langsung dihapus");
      expect(result.feedbackKind).toBe("right");
    });

    it("does not duplicate an already redacted column", () => {
      const result = evaluateS1ColumnTap("nama", ["nama"]);
      expect(result.nextRedacted).toEqual(["nama"]);
      expect(result.isComplete).toBe(false);
    });

    it("returns calm Warm Amber feedback with safe explanation when tapping aggregate columns", () => {
      const result = evaluateS1ColumnTap("kecamatan", ["nama"]);
      expect(result.isDirectIdentifier).toBe(false);
      expect(result.nextRedacted).toEqual(["nama"]);
      expect(result.isComplete).toBe(false);
      expect(result.feedbackKind).toBe("wrong");
      expect(result.feedbackLabel).toBe("Belum tepat.");
      expect(result.feedbackLabel).not.toMatch(/[✓✕]/);
      expect(result.feedbackWhy.length).toBeGreaterThan(10);
    });
  });

  describe("S2 small-cell indirect identification check", () => {
    it("places the correct answer at a non-zero index", () => {
      const correctIndex = S2_OPTIONS.findIndex((option) => option.isCorrect);
      expect(correctIndex).toBeGreaterThan(0);
    });

    it("includes the single-person rare-condition row in Nagari Lubuk Gadang", () => {
      const riskyRow = S2_ROWS.find((row) => row.count === 1);
      expect(riskyRow).toBeDefined();
      expect(riskyRow?.wilayah).toBe("Nagari Lubuk Gadang");
      expect(riskyRow?.kondisi).toBe("Kondisi Langka");
    });

    it("locks choices without Kenapa? on wrong attempt #1", () => {
      const wrongOption = S2_OPTIONS.find((option) => !option.isCorrect)!;
      const result = evaluateExplicitChoice(
        S2_OPTIONS,
        wrongOption.id,
        1,
        S2_WHY_WRONG_HINT,
        S2_WHY_RIGHT
      );
      expect(result.isCorrect).toBe(false);
      expect(result.shouldLock).toBe(true);
      expect(result.showWhy).toBe(false);
      expect(result.feedbackKind).toBe("wrong");
      expect(result.feedbackLabel).toBe("Belum tepat.");
      expect(result.primaryActionLabel).toBe("Coba lagi");
    });

    it("unlocks Kenapa? while keeping choices locked on wrong attempt #2", () => {
      const wrongOption = S2_OPTIONS.find((option) => !option.isCorrect)!;
      const result = evaluateExplicitChoice(
        S2_OPTIONS,
        wrongOption.id,
        2,
        S2_WHY_WRONG_HINT,
        S2_WHY_RIGHT
      );
      expect(result.isCorrect).toBe(false);
      expect(result.shouldLock).toBe(true);
      expect(result.showWhy).toBe(true);
      expect(result.whyText).toBe(S2_WHY_WRONG_HINT);
      expect(result.primaryActionLabel).toBe("Coba lagi");
    });

    it("returns right feedback with Kenapa? and Lanjut when correct option is selected", () => {
      const correctOption = S2_OPTIONS.find((option) => option.isCorrect)!;
      const result = evaluateExplicitChoice(
        S2_OPTIONS,
        correctOption.id,
        1,
        S2_WHY_WRONG_HINT,
        S2_WHY_RIGHT
      );
      expect(result.isCorrect).toBe(true);
      expect(result.shouldLock).toBe(true);
      expect(result.showWhy).toBe(true);
      expect(result.feedbackKind).toBe("right");
      expect(result.feedbackLabel).toBe("Tepat!");
      expect(result.whyText).toBe(S2_WHY_RIGHT);
      expect(result.primaryActionLabel).toBe("Lanjut");
    });
  });

  describe("S3 interactive aggregation toy", () => {
    it("starts in an unsafe small cell (1 orang)", () => {
      const initial = getS3AggregationResult(
        S3_INITIAL_SELECTION.ageGroup,
        S3_INITIAL_SELECTION.areaLevel
      );
      expect(initial.count).toBe(1);
      expect(initial.isSafe).toBe(false);
      expect(initial.statusLabel).toBe("Belum aman untuk terbit");
    });

    it("keeps cell unsafe when count is 5 orang (60+ at Nagari level)", () => {
      const result = getS3AggregationResult("60+", "nagari");
      expect(result.count).toBe(5);
      expect(result.isSafe).toBe(false);
      expect(isS3SafeToPublish(result.count)).toBe(false);
    });

    it("marks cell safe when grouped to Kecamatan level (11 orang or 19 orang)", () => {
      const byAreaOnly = getS3AggregationResult("80+", "kecamatan");
      expect(byAreaOnly.count).toBeGreaterThanOrEqual(KELAS_7_3_SAFE_THRESHOLD);
      expect(byAreaOnly.isSafe).toBe(true);
      expect(byAreaOnly.statusLabel).toBe("Aman untuk terbit");

      const broadenedBoth = getS3AggregationResult("60+", "kecamatan");
      expect(broadenedBoth.count).toBe(19);
      expect(broadenedBoth.isSafe).toBe(true);
      expect(broadenedBoth.statusLabel).toBe("Aman untuk terbit");
    });
  });

  describe("S4 transfer case and Dataku persistence helper", () => {
    it("places the correct transfer option at a non-zero index", () => {
      const correctIndex = S4_OPTIONS.findIndex((option) => option.isCorrect);
      expect(correctIndex).toBeGreaterThan(0);
    });

    it("uses fictional/masked Dinas Pendidikan preview rows", () => {
      expect(S4_PREVIEW_ROWS.length).toBeGreaterThanOrEqual(2);
      for (const row of S4_PREVIEW_ROWS) {
        expect(row.namaSiswa).toContain("(contoh)");
        expect(row.nisn).toMatch(/\*+$/);
      }
    });

    it("marks kerahasiaanChecked true without mutating other quality flags", () => {
      const base = {
        ...DEFAULT_DATAKU,
        qualityCheck: {
          ...DEFAULT_DATAKU.qualityCheck,
          akurasiChecked: true,
          kelengkapanChecked: false,
          kerahasiaanChecked: false,
          formatTerbukaChecked: false,
        },
      };
      const updated = markKerahasiaanChecked(base);
      expect(updated.qualityCheck.kerahasiaanChecked).toBe(true);
      expect(updated.qualityCheck.akurasiChecked).toBe(true);
      expect(updated.qualityCheck.kelengkapanChecked).toBe(false);
      expect(base.qualityCheck.kerahasiaanChecked).toBe(false);
    });

    it("provides summary metadata with official concept title and clean wording", () => {
      expect(SUMMARY_CONCEPT_TITLE).toBe("Kerahasiaan Data Statistik");
      expect(SUMMARY_RULE_TEXT).toContain("nama atau NIK");
      expect(SUMMARY_RULE_TEXT).toContain("sel kecil");
      expect(S4_WHY_WRONG_HINT.length).toBeGreaterThan(10);
      expect(S4_WHY_RIGHT.length).toBeGreaterThan(10);
    });
  });
});
