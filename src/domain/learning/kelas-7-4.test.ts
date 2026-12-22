import { describe, expect, it } from "vitest";
import { DEFAULT_DATAKU } from "./dataku-store";
import {
  DIAGNOSTIC_OPTIONS,
  KELAS_7_4_TOTAL_STEPS,
  PARSER_FILES,
  REQUIRED_TRAY_COUNT,
  SOLSEL_KECAMATAN_ROWS,
  SUMMARY_CONTENT,
  TRANSFER_OPTIONS,
  TRAY_FILES,
  computeCsvSum,
  createExplicitCommitState,
  createTrayState,
  evaluateExplicitCommit,
  evaluateTrayTap,
  isParserExplorationComplete,
  isTrayComplete,
  markFormatTerbukaChecked,
  parseSampleFile,
  resetExplicitCommitAttempt,
} from "./kelas-7-4";

describe("kelas-7-4 domain", () => {
  it("defines 4 interactive steps", () => {
    expect(KELAS_7_4_TOTAL_STEPS).toBe(4);
  });

  describe("S1 Walidata parser exploration", () => {
    it("contains 3 sample files covering scanned PDF, JPG photo, and CSV", () => {
      const ids = PARSER_FILES.map((file) => file.id);
      expect(ids).toEqual([
        "rekap_scan_ttd.pdf",
        "foto_tabel_wa.jpg",
        "rekap_data.csv",
      ]);
      for (const file of PARSER_FILES) {
        expect(file.label).not.toMatch(/\b(benar|salah)\b/i);
        expect(file.formatLabel).not.toContain("·");
      }
    });

    it("fails machine parsing for scanned PDF and JPG photo with 0 readable rows", () => {
      const pdf = parseSampleFile("rekap_scan_ttd.pdf");
      const jpg = parseSampleFile("foto_tabel_wa.jpg");

      expect(pdf.machineReadable).toBe(false);
      expect(pdf.rowCount).toBe(0);
      expect(pdf.total).toBeNull();

      expect(jpg.machineReadable).toBe(false);
      expect(jpg.rowCount).toBe(0);
      expect(jpg.total).toBeNull();
    });

    it("parses all 7 Solok Selatan kecamatan rows and computes exact sum for CSV", () => {
      expect(SOLSEL_KECAMATAN_ROWS).toHaveLength(7);
      const expectedSum = SOLSEL_KECAMATAN_ROWS.reduce((acc, row) => acc + row.value, 0);
      expect(computeCsvSum(SOLSEL_KECAMATAN_ROWS)).toBe(expectedSum);

      const csv = parseSampleFile("rekap_data.csv");
      expect(csv.machineReadable).toBe(true);
      expect(csv.rowCount).toBe(7);
      expect(csv.total).toBe(expectedSum);
    });

    it("unlocks Lanjut only after testing at least one non-open file and the CSV file", () => {
      expect(isParserExplorationComplete([])).toBe(false);
      expect(isParserExplorationComplete(["rekap_scan_ttd.pdf"])).toBe(false);
      expect(isParserExplorationComplete(["foto_tabel_wa.jpg"])).toBe(false);
      expect(isParserExplorationComplete(["rekap_data.csv"])).toBe(false);
      expect(isParserExplorationComplete(["rekap_scan_ttd.pdf", "foto_tabel_wa.jpg"])).toBe(false);
      expect(isParserExplorationComplete(["rekap_scan_ttd.pdf", "rekap_data.csv"])).toBe(true);
      expect(isParserExplorationComplete(["foto_tabel_wa.jpg", "rekap_data.csv"])).toBe(true);
    });
  });

  describe("S2 and S4 explicit commit state machine", () => {
    it("places correct answers outside index 0 on both S2 and S4", () => {
      const s2CorrectIndex = DIAGNOSTIC_OPTIONS.findIndex((option) => option.correct);
      const s4CorrectIndex = TRANSFER_OPTIONS.findIndex((option) => option.correct);

      expect(s2CorrectIndex).toBeGreaterThan(0);
      expect(s4CorrectIndex).toBeGreaterThan(0);
    });

    it("locks choices without Kenapa? on wrong attempt #1, then unlocks Kenapa? on wrong attempt #2+", () => {
      const initial = createExplicitCommitState();
      const firstWrong = evaluateExplicitCommit(initial, DIAGNOSTIC_OPTIONS, "a");

      expect(firstWrong.status).toBe("wrong");
      expect(firstWrong.locked).toBe(true);
      expect(firstWrong.wrongAttempts).toBe(1);
      expect(firstWrong.showWhy).toBe(false);

      const retry = resetExplicitCommitAttempt(firstWrong);
      expect(retry.status).toBe("idle");
      expect(retry.locked).toBe(false);
      expect(retry.selectedId).toBeNull();
      expect(retry.wrongAttempts).toBe(1);

      const secondWrong = evaluateExplicitCommit(retry, DIAGNOSTIC_OPTIONS, "c");
      expect(secondWrong.status).toBe("wrong");
      expect(secondWrong.locked).toBe(true);
      expect(secondWrong.wrongAttempts).toBe(2);
      expect(secondWrong.showWhy).toBe(true);
      expect(secondWrong.whyText).toBeTruthy();
    });

    it("marks right answer with Kenapa? unlocked", () => {
      const initial = createExplicitCommitState();
      const right = evaluateExplicitCommit(initial, TRANSFER_OPTIONS, "c");

      expect(right.status).toBe("right");
      expect(right.locked).toBe(true);
      expect(right.showWhy).toBe(true);
      expect(right.whyText).toMatch(/interoperabilitas/i);
    });
  });

  describe("S3 direct instant Walidata handover tray", () => {
    it("includes 2 compliant open files and 2 non-open files", () => {
      expect(REQUIRED_TRAY_COUNT).toBe(2);
      const openFiles = TRAY_FILES.filter((file) => file.isOpenFormat).map((file) => file.id);
      const nonOpenFiles = TRAY_FILES.filter((file) => !file.isOpenFormat).map((file) => file.id);

      expect(openFiles).toEqual(["dataku_2026.csv", "metadata_variabel.xlsx"]);
      expect(nonOpenFiles).toEqual(["foto_tabel_wa.jpg", "scan_angka_saja.pdf"]);
    });

    it("packs compliant files immediately and completes at 2/2", () => {
      let state = createTrayState();
      expect(isTrayComplete(state.packedIds)).toBe(false);

      state = evaluateTrayTap(state, "dataku_2026.csv");
      expect(state.lastOutcome).toBe("packed");
      expect(state.packedIds).toEqual(["dataku_2026.csv"]);
      expect(state.showWhy).toBe(true);
      expect(isTrayComplete(state.packedIds)).toBe(false);

      state = evaluateTrayTap(state, "metadata_variabel.xlsx");
      expect(state.lastOutcome).toBe("packed");
      expect(state.packedIds).toEqual(["dataku_2026.csv", "metadata_variabel.xlsx"]);
      expect(isTrayComplete(state.packedIds)).toBe(true);
    });

    it("rejects non-open files without Kenapa? on miss #1 and unlocks Kenapa? on miss #2 on the same file", () => {
      let state = createTrayState();

      state = evaluateTrayTap(state, "foto_tabel_wa.jpg");
      expect(state.lastOutcome).toBe("rejected");
      expect(state.packedIds).toEqual([]);
      expect(state.missCounts["foto_tabel_wa.jpg"]).toBe(1);
      expect(state.showWhy).toBe(false);

      state = evaluateTrayTap(state, "scan_angka_saja.pdf");
      expect(state.lastOutcome).toBe("rejected");
      expect(state.missCounts["scan_angka_saja.pdf"]).toBe(1);
      expect(state.showWhy).toBe(false);

      state = evaluateTrayTap(state, "foto_tabel_wa.jpg");
      expect(state.lastOutcome).toBe("rejected");
      expect(state.missCounts["foto_tabel_wa.jpg"]).toBe(2);
      expect(state.showWhy).toBe(true);
      expect(state.whyText).toBeTruthy();
    });
  });

  describe("dataku persistence and summary copy", () => {
    it("marks qualityCheck.formatTerbukaChecked true without mutating other flags", () => {
      const updated = markFormatTerbukaChecked({
        ...DEFAULT_DATAKU,
        qualityCheck: {
          akurasiChecked: true,
          kelengkapanChecked: true,
          kerahasiaanChecked: true,
          formatTerbukaChecked: false,
        },
      });

      expect(updated.qualityCheck).toEqual({
        akurasiChecked: true,
        kelengkapanChecked: true,
        kerahasiaanChecked: true,
        formatTerbukaChecked: true,
      });
    });

    it("provides clean summary card copy without forbidden separators or badges", () => {
      expect(SUMMARY_CONTENT.conceptTitle).toBe("Format Terbuka dan Interoperabilitas");
      expect(SUMMARY_CONTENT.ruleText).toBe(
        "Simpan dan kirim data dalam format terbuka yang terbaca mesin seperti CSV atau XLSX, bukan hasil pindai PDF atau foto tabel."
      );
      expect(SUMMARY_CONTENT.conceptTitle).not.toContain("·");
      expect(SUMMARY_CONTENT.ruleText).not.toContain("·");
      expect(SUMMARY_CONTENT.conceptNote).not.toContain("·");
    });
  });
});
