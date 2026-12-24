import { describe, expect, it } from "vitest";
import { DEFAULT_DATAKU, type DatakuState } from "./dataku-store";
import {
  DEFECT_COUNT,
  PRIORITY_DATA_QUESTION,
  RETURNED_PACKAGE,
  RETURN_FLOW_QUESTION,
  SUMMARY_RULE_TEXT,
  judgePackage,
  reviewOwnPackage,
} from "./kelas-8-1";

const COMPLETE: DatakuState = {
  ...DEFAULT_DATAKU,
  schedule: "Bulanan",
  daftarDataFilled: true,
  standarData: { konsep: "a", definisi: "b", klasifikasi: "c", ukuran: "d", satuan: "e" },
  metadataVariabel: {
    namaVariabel: "jumlah_balita",
    referensiWaktu: "Bulan pelaporan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: "Nilai >= 0",
    aksesUmum: "Ya",
  },
  qualityCheck: {
    akurasiChecked: true,
    kelengkapanChecked: true,
    kerahasiaanChecked: true,
    formatTerbukaChecked: true,
  },
};

describe("8.1 the returned package", () => {
  it("hides three defects among parts that are fine", () => {
    expect(DEFECT_COUNT).toBe(3);
    expect(RETURNED_PACKAGE.length).toBeGreaterThan(DEFECT_COUNT);
    expect(RETURNED_PACKAGE[0].repair).toBeUndefined();
  });

  it("offers four options whose right one is neither first nor the longest", () => {
    for (const question of [RETURN_FLOW_QUESTION, PRIORITY_DATA_QUESTION]) {
      const index = question.options.findIndex((option) => option.id === question.correctOptionId);
      expect(index, question.id).toBeGreaterThan(0);
      const longest = Math.max(...question.options.map((option) => option.label.length));
      expect(question.options[index].label.length, question.id).toBeLessThan(longest);
    }
  });

  it("keeps the official wording of the rule", () => {
    expect(SUMMARY_RULE_TEXT).toContain("Walidata memeriksa kesesuaian prinsip SDI");
  });
});

describe("8.1 the learner's own package (K8-1)", () => {
  it("is ready only when every part is stored", () => {
    const items = reviewOwnPackage(COMPLETE);
    expect(items.every((item) => item.complete)).toBe(true);
    expect(judgePackage(items, "siap").isCorrect).toBe(true);
    expect(judgePackage(items, "belum").isCorrect).toBe(false);
  });

  it("is not ready with an empty Dataku, and names where to go back to", () => {
    const items = reviewOwnPackage(DEFAULT_DATAKU);
    expect(items.some((item) => item.complete)).toBe(false);
    expect(judgePackage(items, "siap").isCorrect).toBe(false);
    const verdict = judgePackage(items, "belum");
    expect(verdict.isCorrect).toBe(true);
    for (const langkah of ["4.4", "5.3", "6.3", "7.1"]) expect(verdict.whyText).toContain(langkah);
  });

  it("points to the first check that is still open", () => {
    const items = reviewOwnPackage({
      ...COMPLETE,
      qualityCheck: { ...COMPLETE.qualityCheck, kerahasiaanChecked: false },
    });
    const check = items.find((item) => item.id === "pemeriksaan")!;
    expect(check.complete).toBe(false);
    expect(check.detail).toContain("kerahasiaan");
    expect(check.langkah).toBe("7.3");
    expect(judgePackage(items, "siap").isCorrect).toBe(false);
  });

  it("does not count a blank as filled", () => {
    const items = reviewOwnPackage({ ...COMPLETE, standarData: { ...COMPLETE.standarData, satuan: "  " } });
    expect(items.find((item) => item.id === "standar-data")!.complete).toBe(false);
  });
});
