import { describe, expect, it } from "vitest";
import {
  DATAKU_SEEDS,
  EMPTY_METADATA_VARIABEL,
  EMPTY_QUALITY_CHECK,
  EMPTY_STANDAR_DATA,
} from "./dataku-store";
import {
  CONCEPT_TITLE,
  CRITERIA_OPTIONS,
  DATAKU_SECTOR_ORDER,
  DESK_ITEMS,
  HANDOVER_OPTIONS,
  MIN_DATAKU_NAME_LENGTH,
  allDeskItemsTriaged,
  buildDatakuRenamed,
  buildDatakuSelection,
  checkCriteriaAnswer,
  checkHandoverAnswer,
  evaluateCriteriaAttempt,
  evaluateDeskTriage,
  evaluateHandoverAttempt,
  findOwnSector,
  getDeskItem,
  hasDatakuWork,
  isValidDatakuName,
  truncateTabLabel,
} from "./kelas-4-3";

describe("kelas-4-3 domain logic", () => {
  describe("Screen 1: OPD Desk Active Triage", () => {
    it("contains 4 concrete desk items with exactly 1 belonging in Daftar Data", () => {
      expect(DESK_ITEMS).toHaveLength(4);
      const belonging = DESK_ITEMS.filter((item) => item.belongsInDaftarData);
      expect(belonging).toHaveLength(1);
      expect(belonging[0]?.title).toBe("Jumlah Balita dengan Berat Badan Kurang per Kecamatan");
    });

    it("evaluates active triage choices and tracks completion only when all 4 items are triaged", () => {
      const ids = DESK_ITEMS.map((item) => item.id);
      expect(allDeskItemsTriaged([])).toBe(false);
      expect(allDeskItemsTriaged(ids.slice(0, 3))).toBe(false);
      expect(allDeskItemsTriaged(ids)).toBe(true);

      const yesItem = DESK_ITEMS.find((item) => item.belongsInDaftarData)!;
      expect(evaluateDeskTriage(yesItem.id, true).isCorrect).toBe(true);
      expect(evaluateDeskTriage(yesItem.id, false).isCorrect).toBe(false);

      const noItem = DESK_ITEMS.find((item) => !item.belongsInDaftarData)!;
      expect(evaluateDeskTriage(noItem.id, false).isCorrect).toBe(true);
      expect(evaluateDeskTriage(noItem.id, true).isCorrect).toBe(false);
    });

    it("finds a desk item by id and returns undefined for unknown ids", () => {
      const first = DESK_ITEMS[0]!;
      expect(getDeskItem(first.id)).toEqual(first);
      expect(getDeskItem("unknown-item")).toBeUndefined();
    });
  });

  describe("Screen 2: Dinkes Criteria", () => {
    it("has 4 options with exactly 1 correct recurring Dinkes dataset", () => {
      expect(CRITERIA_OPTIONS).toHaveLength(4);
      const correct = CRITERIA_OPTIONS.filter((opt) => opt.isCorrect);
      expect(correct).toHaveLength(1);
      expect(correct[0]?.label).toContain("imunisasi dasar lengkap");
      expect(checkCriteriaAnswer(correct[0]!.id)).toBe(true);
    });

    it("rejects wrong options and explains the right answer from attempt 2", () => {
      const wrong = CRITERIA_OPTIONS.find((opt) => !opt.isCorrect)!;
      expect(checkCriteriaAnswer(wrong.id)).toBe(false);

      const firstTry = evaluateCriteriaAttempt(wrong.id, 1);
      expect(firstTry.kind).toBe("wrong");
      expect(firstTry.showWhy).toBe(false);
      expect(evaluateCriteriaAttempt(wrong.id, 2).showWhy).toBe(true);
      expect(firstTry.whyText.length).toBeGreaterThan(20);
    });

    it("returns right verdict with explanation on correct choice", () => {
      const correct = CRITERIA_OPTIONS.find((opt) => opt.isCorrect)!;
      const result = evaluateCriteriaAttempt(correct.id, 1);
      expect(result.kind).toBe("right");
      expect(result.showWhy).toBe(true);
      expect(result.whyText.length).toBeGreaterThan(20);
    });
  });

  describe("Screen 3: Pilih Dataku Picker", () => {
    it("offers every dataset exactly once", () => {
      expect([...DATAKU_SECTOR_ORDER].sort()).toEqual(Object.keys(DATAKU_SEEDS).sort());
    });

    it("finds the dataset of the agent's own OPD by its registered name", () => {
      expect(findOwnSector("Badan Pengelolaan Keuangan Daerah Kabupaten Solok Selatan")).toBe("keuangan");
      expect(findOwnSector("Dinas Perhubungan Kabupaten Solok Selatan")).toBeNull();
    });

    it("validates minimum dataset name length and rejects junk strings", () => {
      expect(MIN_DATAKU_NAME_LENGTH).toBe(5);
      expect(isValidDatakuName("")).toBe(false);
      expect(isValidDatakuName("    ")).toBe(false);
      expect(isValidDatakuName("data")).toBe(false);
      expect(isValidDatakuName("  abc  ")).toBe(false);
      expect(isValidDatakuName("aaaaa")).toBe(false);
      expect(isValidDatakuName("Data Laporan")).toBe(false);
      expect(isValidDatakuName("Jumlah Siswa SD per Kecamatan")).toBe(true);
    });

    it("starts a chosen dataset from its seed, with an empty schedule for 4.4 and nothing left of the old one", () => {
      const switched = buildDatakuSelection("pertanian");
      expect(switched.sector).toBe("pertanian");
      expect(switched.name).toBe(DATAKU_SEEDS.pertanian.name);
      expect(switched.producer).toBe(DATAKU_SEEDS.pertanian.producer);
      expect(switched.schedule).toBe("");
      expect(switched.sampleUnit).toBe(DATAKU_SEEDS.pertanian.sampleUnit);
      expect(switched.daftarDataFilled).toBe(false);
      expect(switched.standarData).toEqual(EMPTY_STANDAR_DATA);
      expect(switched.metadataVariabel).toEqual(EMPTY_METADATA_VARIABEL);
      expect(switched.qualityCheck).toEqual(EMPTY_QUALITY_CHECK);
      expect(switched.packageSubmitted).toBe(false);
    });

    it("knows when choosing another dataset would erase the learner's work", () => {
      const fresh = buildDatakuSelection("umkm");
      expect(hasDatakuWork(fresh)).toBe(false);
      expect(hasDatakuWork(buildDatakuRenamed(fresh, "Jumlah Usaha Kopi Menurut Nagari"))).toBe(true);
      expect(hasDatakuWork({ ...fresh, daftarDataFilled: true })).toBe(true);
      expect(hasDatakuWork({ ...fresh, standarData: { ...EMPTY_STANDAR_DATA, konsep: "Usaha" } })).toBe(true);
      expect(
        hasDatakuWork({ ...fresh, metadataVariabel: { ...EMPTY_METADATA_VARIABEL, aksesUmum: "Ya" } })
      ).toBe(true);
      expect(hasDatakuWork({ ...fresh, qualityCheck: { ...EMPTY_QUALITY_CHECK, akurasiChecked: true } })).toBe(true);
      expect(hasDatakuWork({ ...fresh, packageSubmitted: true })).toBe(true);
    });

    it("renames dataset while preserving sector, producer, schedule, and sampleUnit", () => {
      const base = buildDatakuSelection("pendidikan");
      const renamed = buildDatakuRenamed(base, "Jumlah Guru SD Aktif per Kecamatan");
      expect(renamed.sector).toBe("pendidikan");
      expect(renamed.producer).toBe(DATAKU_SEEDS.pendidikan.producer);
      expect(renamed.schedule).toBe("");
      expect(renamed.sampleUnit).toBe(DATAKU_SEEDS.pendidikan.sampleUnit);
      expect(renamed.name).toBe("Jumlah Guru SD Aktif per Kecamatan");
    });

    it("truncates long dataset names gracefully for the summary folder tab", () => {
      expect(truncateTabLabel("Data Jalan")).toBe("Data Jalan");
      const truncated = truncateTabLabel(
        "Jumlah Balita dengan Berat Badan Kurang per Kecamatan",
        24
      );
      expect(truncated.length).toBeLessThanOrEqual(24);
      expect(truncated.endsWith("...")).toBe(true);
    });
  });

  describe("Screen 4: Handover Target Transfer", () => {
    it("identifies Walidata and Walidata Pendukung as the first recipient", () => {
      expect(HANDOVER_OPTIONS).toHaveLength(4);
      const correct = HANDOVER_OPTIONS.filter((opt) => opt.isCorrect);
      expect(correct).toHaveLength(1);
      expect(correct[0]?.label).toContain("Walidata");
      expect(checkHandoverAnswer(correct[0]!.id)).toBe(true);
    });

    it("explains the right answer from attempt 2 for wrong handover choices", () => {
      const wrong = HANDOVER_OPTIONS.find((opt) => !opt.isCorrect)!;
      expect(checkHandoverAnswer(wrong.id)).toBe(false);
      expect(evaluateHandoverAttempt(wrong.id, 1).showWhy).toBe(false);
      expect(evaluateHandoverAttempt(wrong.id, 2).showWhy).toBe(true);
      expect(evaluateHandoverAttempt(wrong.id, 2).whyText).toContain("Keputusan Kepala Daerah");
    });
  });

  describe("Summary contract", () => {
    it("uses official concept title Daftar Data without class or step numbers", () => {
      expect(CONCEPT_TITLE).toBe("Daftar Data");
    });
  });
});
