import { describe, expect, it } from "vitest";
import { DATAKU_SEEDS, getSectorStandarPresets, type DatakuSector } from "./dataku-store";
import {
  COMPONENT_CHECK_SCENARIO,
  LESSON_5_3_TOTAL_STEPS,
  PRODUCER_ROLE_SCENARIO,
  STANDAR_COMPONENTS,
  SUMMARY_5_3,
  areAllComponentsInspected,
  canAdvanceStandarBuilder,
  countFilledStandarFields,
  evaluateComponentCheck,
  evaluateProducerRole,
  getStandarExample,
  isStandarCardComplete,
  validateStandarField,
  type StandarComponentKey,
} from "./kelas-5-3";

const SECTORS = Object.keys(DATAKU_SEEDS) as DatakuSector[];

describe("kelas-5-3 domain model", () => {
  it("defines 4 interactive steps and the 5 official Standar Data components", () => {
    expect(LESSON_5_3_TOTAL_STEPS).toBe(4);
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

  it("evaluates Screen 3 component role check with Satuan as the missing component", () => {
    expect(COMPONENT_CHECK_SCENARIO.correctOptionId).toBe("satuan");
    expect(COMPONENT_CHECK_SCENARIO.options.map((opt) => opt.id)).toContain("satuan");

    const right = evaluateComponentCheck("satuan");
    expect(right.correct).toBe(true);
    expect(right.whyText.toLowerCase()).toContain("satuan");

    for (const key of ["konsep", "definisi", "klasifikasi", "ukuran"] as const) {
      const wrong = evaluateComponentCheck(key);
      expect(wrong.correct).toBe(false);
      expect(wrong.feedback.length).toBeGreaterThan(0);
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
      COMPONENT_CHECK_SCENARIO.prompt,
      COMPONENT_CHECK_SCENARIO.scenarioText,
      COMPONENT_CHECK_SCENARIO.wrongFeedback,
      COMPONENT_CHECK_SCENARIO.rightFeedback,
      COMPONENT_CHECK_SCENARIO.whyText,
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
      ...COMPONENT_CHECK_SCENARIO.options.map((o) => o.label),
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

    // S3 explicitly states Ukuran so Satuan is uniquely missing
    expect(COMPONENT_CHECK_SCENARIO.scenarioText.toLowerCase()).toContain("ukuran");
    expect(COMPONENT_CHECK_SCENARIO.scenarioText.toLowerCase()).not.toContain("jumlah ruas");

    // Distractor-specific first-miss feedback on S3 and S4
    expect(evaluateComponentCheck("ukuran").feedback).not.toBe(
      evaluateComponentCheck("konsep").feedback
    );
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
