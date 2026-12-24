import { describe, expect, it } from "vitest";
import {
  PARSER_FILES,
  REQUIRED_TRAY_COUNT,
  SOLSEL_KECAMATAN_ROWS,
  buildTrayFiles,
  computeCsvSum,
  evaluateTrayTap,
  isParserExplorationComplete,
  parseSampleFile,
} from "./kelas-7-3";

describe("kelas-7-3 domain", () => {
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

  describe("files that can be combined", () => {
    const files = buildTrayFiles("Jumlah Siswa SD per Kecamatan");

    it("names one file after the learner's Dataku", () => {
      expect(files.find((file) => file.id === "dataku")?.label).toBe(
        "jumlah_siswa_sd_per_kecamatan.csv"
      );
    });

    it("rejects a CSV with other names and a PDF exported from Excel", () => {
      expect(files.filter((file) => !file.canCombine).map((file) => file.id)).toEqual([
        "excel-pdf",
        "short-names",
      ]);
      const miss = evaluateTrayTap(files, [], "short-names");
      expect(miss.isCorrect).toBe(false);
      expect(miss.packedIds).toEqual([]);
    });

    it("packs each usable file once", () => {
      const first = evaluateTrayTap(files, [], "dataku");
      expect(evaluateTrayTap(files, first.packedIds, "dataku").packedIds).toEqual(["dataku"]);
      expect(evaluateTrayTap(files, first.packedIds, "other-xlsx").packedIds).toHaveLength(
        REQUIRED_TRAY_COUNT
      );
    });
  });
});
