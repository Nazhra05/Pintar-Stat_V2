import { describe, expect, it } from "vitest";
import { DATAKU_SEEDS, getSectorStandarPresets, type DatakuSector } from "./dataku-store";
import {
  LESSON_5_3_TOTAL_STEPS,
  LOOKUP_ACTIONS,
  LOOKUP_CASES,
  MISSING_ACTIONS,
  MISSING_CASES,
  PRODUCER_ROLE_SCENARIO,
  STANDAR_COMPONENTS,
  SUMMARY_5_3,
  areAllComponentsInspected,
  canAdvanceStandarBuilder,
  countFilledStandarFields,
  evaluateBoardCase,
  evaluateProducerRole,
  getStandarExample,
  isStandarCardComplete,
  validateStandarField,
  type StandarComponentKey,
} from "./kelas-5-3";

const SECTORS = Object.keys(DATAKU_SEEDS) as DatakuSector[];

describe("kelas-5-3 domain model", () => {
  it("defines 5 interactive steps and the 5 official Standar Data components", () => {
    expect(LESSON_5_3_TOTAL_STEPS).toBe(5);
    expect(STANDAR_COMPONENTS.map((item) => item.id)).toEqual([
      "konsep",
      "definisi",
      "klasifikasi",
      "ukuran",
      "satuan",
    ]);
    expect(STANDAR_COMPONENTS.map((item) => item.label)).toEqual([
      "Konsep",
      "Definisi",
      "Klasifikasi",
      "Ukuran",
      "Satuan",
    ]);
    for (const item of STANDAR_COMPONENTS) {
      expect(item.officialMeaning.trim().length).toBeGreaterThan(20);
      expect(item.exampleValue.trim().length).toBeGreaterThan(5);
    }
  });

  it("requires all 5 components to be opened before Screen 1 advances", () => {
    const partial: StandarComponentKey[] = ["konsep", "definisi", "klasifikasi", "ukuran"];
    expect(areAllComponentsInspected([])).toBe(false);
    expect(areAllComponentsInspected(partial)).toBe(false);
    expect(areAllComponentsInspected([...partial, "satuan"])).toBe(true);
    expect(areAllComponentsInspected(new Set<StandarComponentKey>([...partial, "satuan"]))).toBe(
      true
    );
  });

  it("validates completeness of the 5-field Standar Data card ignoring whitespace", () => {
    expect(
      isStandarCardComplete({
        konsep: "Jalan rusak",
        definisi: "Ruas jalan dengan kerusakan permukaan",
        klasifikasi: "Ringan, Berat",
        ukuran: "Panjang",
        satuan: "   ",
      })
    ).toBe(false);

    expect(
      countFilledStandarFields({
        konsep: "Jalan rusak",
        definisi: "  ",
        klasifikasi: "Ringan, Berat",
        ukuran: "",
        satuan: "km",
      })
    ).toBe(3);

    expect(
      isStandarCardComplete({
        konsep: "Jalan rusak",
        definisi: "Ruas jalan dengan kerusakan permukaan",
        klasifikasi: "Ringan, Berat",
        ukuran: "Panjang",
        satuan: "km",
      })
    ).toBe(true);
  });

  it("uses a standard that exists, and asks Diskominfo when there is none (K5-2)", () => {
    for (const item of LOOKUP_CASES) {
      const found = item.searchResult!.startsWith("Ada:");
      expect(item.answer, item.id).toBe(found ? "pakai" : "tanya");
      expect(evaluateBoardCase(LOOKUP_CASES, item.id, "tulis").correct, item.id).toBe(false);
      expect(evaluateBoardCase(LOOKUP_CASES, item.id, item.answer).correct, item.id).toBe(true);
    }
  });

  it("asks for a different missing component each time, without naming it after a mistake (K5-4)", () => {
    expect(MISSING_CASES.map((item) => item.answer).sort()).toEqual(MISSING_ACTIONS.map((a) => a.id).sort());
    for (const item of MISSING_CASES) {
      const wrong = MISSING_ACTIONS.find((action) => action.id !== item.answer)!;
      const result = evaluateBoardCase(MISSING_CASES, item.id, wrong.id);
      expect(result.correct).toBe(false);
      expect(result.whyText.toLowerCase()).not.toContain(item.answer);
    }
  });

  it("evaluates Screen 4 producer role transfer per modul-01 line 481", () => {
    expect(PRODUCER_ROLE_SCENARIO.options.length).toBe(4);
    const right = evaluateProducerRole(PRODUCER_ROLE_SCENARIO.correctOptionId);
    expect(right.correct).toBe(true);
    expect(right.whyText.toLowerCase()).toContain("pembina data");

    const correctOpt = PRODUCER_ROLE_SCENARIO.options.find(
      (opt) => opt.id === PRODUCER_ROLE_SCENARIO.correctOptionId
    );
    expect(correctOpt?.label.toLowerCase()).toContain("masukan");
    expect(correctOpt?.label.toLowerCase()).toContain("interoperabilitas");

    for (const opt of PRODUCER_ROLE_SCENARIO.options) {
      if (opt.id !== PRODUCER_ROLE_SCENARIO.correctOptionId) {
        expect(evaluateProducerRole(opt.id).correct).toBe(false);
      }
    }
  });

  it("keeps Summary Card copy grounded and free of forbidden tokens", () => {
    expect(SUMMARY_5_3.conceptTitle).toBe("Standar Data Statistik");
    const forbidden = [
      "Yang perlu diingat",
      "Kartu Saku",
      "Progres tersimpan",
      "Pelajari lebih lanjut",
      "Selesai",
      "·",
      "✓",
      "✕",
      "—",
    ];

    const allStrings = [
      SUMMARY_5_3.conceptTitle,
      SUMMARY_5_3.ruleText,
      SUMMARY_5_3.conceptNote,
      ...[...LOOKUP_CASES, ...MISSING_CASES].flatMap((item) => [
        item.text,
        item.searchResult ?? "",
        item.whyRight,
        item.whyWrong,
      ]),
      PRODUCER_ROLE_SCENARIO.prompt,
      PRODUCER_ROLE_SCENARIO.scenarioText,
      PRODUCER_ROLE_SCENARIO.wrongFeedback,
      PRODUCER_ROLE_SCENARIO.rightFeedback,
      PRODUCER_ROLE_SCENARIO.whyText,
      ...STANDAR_COMPONENTS.flatMap((c) => [
        c.label,
        c.officialMeaning,
        c.exampleLabel,
        c.exampleValue,
      ]),
      ...[...LOOKUP_ACTIONS, ...MISSING_ACTIONS].map((action) => action.label),
      ...PRODUCER_ROLE_SCENARIO.options.map((o) => o.label),
    ];

    for (const text of allStrings) {
      for (const token of forbidden) {
        expect(text).not.toContain(token);
      }
    }
  });

  it("rejects 1-char gibberish, unverified preset pass-through, and Ukuran conflation", () => {
    // 1-char gibberish rejected across every field including satuan
    expect(
      isStandarCardComplete({
        konsep: "a",
        definisi: "b",
        klasifikasi: "c",
        ukuran: "d",
        satuan: "e",
      })
    ).toBe(false);
    expect(validateStandarField("satuan", "1").valid).toBe(false);
    expect(validateStandarField("definisi", "Pendek saja").valid).toBe(false);
    expect(validateStandarField("konsep", "aaaa").valid).toBe(false);

    // Every complete card waits for the learner's own check of the Definisi
    const preset = getSectorStandarPresets("kesehatan");
    expect(canAdvanceStandarBuilder(preset, null)).toBe(false);
    expect(canAdvanceStandarBuilder(preset, "belum")).toBe(false);
    expect(canAdvanceStandarBuilder(preset, "sama")).toBe(true);

    // Distractor-specific first-miss feedback on the producer role
    const wrongS4 = PRODUCER_ROLE_SCENARIO.options.filter(
      (o) => o.id !== PRODUCER_ROLE_SCENARIO.correctOptionId
    );
    expect(evaluateProducerRole(wrongS4[0].id).feedback).not.toBe(
      evaluateProducerRole(wrongS4[1].id).feedback
    );
  });

  it("refuses a unit as Ukuran and a measure as Satuan, with the reason (R-10)", () => {
    for (const unit of ["orang", "orang.", "Km", "hektar", "anak", "meter persegi", "ekor"]) {
      const result = validateStandarField("ukuran", unit);
      expect(result.valid, unit).toBe(false);
      expect(result.reason).toContain("satuan");
    }
    for (const measure of ["Jumlah", "Jumlah.", "panjang", "Luas", "Jumlah orang"]) {
      const result = validateStandarField("satuan", measure);
      expect(result.valid, measure).toBe(false);
      expect(result.reason).toContain("ukuran");
    }
    for (const unit of ["m", "m2", "%"]) {
      expect(validateStandarField("satuan", unit).valid, unit).toBe(true);
    }
    const swapped = { ...getSectorStandarPresets("kesehatan"), ukuran: "orang", satuan: "Jumlah" };
    expect(canAdvanceStandarBuilder(swapped, "sama")).toBe(false);
  });

  it("knows the wording of the national standards (SDSN 2025)", () => {
    for (const ukuran of ["total", "proporsi", "frekuensi", "tingkat", "waktu", "nilai", "jarak"]) {
      expect(validateStandarField("ukuran", ukuran).valid, ukuran).toBe(true);
      expect(validateStandarField("satuan", ukuran).valid, ukuran).toBe(false);
    }
    for (const satuan of ["dokumen", "ribu rupiah"]) {
      expect(validateStandarField("satuan", satuan).valid, satuan).toBe(true);
      expect(validateStandarField("ukuran", satuan).valid, satuan).toBe(false);
    }
    expect(validateStandarField("klasifikasi", "wilayah").valid).toBe(true);
    expect(validateStandarField("klasifikasi", "abcdefg").valid).toBe(false);
  });

  it("accepts a finished card for every sector", () => {
    for (const sector of SECTORS) {
      const preset = getSectorStandarPresets(sector);
      expect(isStandarCardComplete(preset), sector).toBe(true);
      expect(validateStandarField("ukuran", preset.ukuran).valid, sector).toBe(true);
      expect(validateStandarField("satuan", preset.satuan).valid, sector).toBe(true);
    }
  });

  it("shows an example from another dataset, so it cannot be copied as the answer", () => {
    for (const sector of SECTORS) {
      const example = getStandarExample(sector);
      expect(example.name).not.toBe(DATAKU_SEEDS[sector].name);
      const own = getSectorStandarPresets(sector);
      expect(example.fields.ukuran.toLowerCase(), sector).not.toBe(own.ukuran.toLowerCase());
      expect(example.fields.satuan, sector).not.toBe(own.satuan);
    }
  });
});
