import { describe, expect, it } from "vitest";
import {
  buildDatakuRenamed,
  buildDatakuSelection,
  DATAKU_SECTOR_ORDER,
  describeScheduleMismatch,
  findOwnSector,
  hasDatakuWork,
  isValidDatakuName,
} from "./dataku-choice";
import {
  DATAKU_SEEDS,
  EMPTY_METADATA_VARIABEL,
  EMPTY_QUALITY_CHECK,
  EMPTY_STANDAR_DATA,
} from "./dataku-store";

describe("choosing a Dataku", () => {
  it("offers every dataset exactly once", () => {
    expect([...DATAKU_SECTOR_ORDER].sort()).toEqual(Object.keys(DATAKU_SEEDS).sort());
  });

  it("finds the dataset of the agent's own OPD by its registered name", () => {
    expect(findOwnSector("Badan Pengelolaan Keuangan Daerah Kabupaten Solok Selatan")).toBe("keuangan");
    expect(findOwnSector("Dinas Perhubungan Kabupaten Solok Selatan")).toBeNull();
    expect(findOwnSector(null)).toBeNull();
  });

  it("rejects names that say nothing", () => {
    for (const name of ["", "    ", "data", "  abc  ", "aaaaa", "Data Laporan"]) {
      expect(isValidDatakuName(name), name).toBe(false);
    }
    expect(isValidDatakuName("Jumlah Siswa SD per Kecamatan")).toBe(true);
  });

  it("starts from the seed, without a schedule and with nothing left of the old one", () => {
    expect(buildDatakuSelection("pertanian")).toEqual({
      ...DATAKU_SEEDS.pertanian,
      schedule: "",
      daftarDataFilled: false,
      standarData: EMPTY_STANDAR_DATA,
      metadataVariabel: EMPTY_METADATA_VARIABEL,
      qualityCheck: EMPTY_QUALITY_CHECK,
    });
  });

  it("knows when choosing another dataset would erase the learner's work", () => {
    const fresh = buildDatakuSelection("umkm");
    expect(hasDatakuWork(fresh)).toBe(false);
    expect(hasDatakuWork(buildDatakuRenamed(fresh, "Jumlah Usaha Kopi Menurut Nagari"))).toBe(true);
    expect(hasDatakuWork({ ...fresh, daftarDataFilled: true })).toBe(true);
    expect(hasDatakuWork({ ...fresh, standarData: { ...EMPTY_STANDAR_DATA, konsep: "Usaha" } })).toBe(true);
    expect(hasDatakuWork({ ...fresh, metadataVariabel: { ...EMPTY_METADATA_VARIABEL, aksesUmum: "Ya" } })).toBe(true);
    expect(hasDatakuWork({ ...fresh, qualityCheck: { ...EMPTY_QUALITY_CHECK, akurasiChecked: true } })).toBe(true);
  });

  it("renames without touching anything else", () => {
    const base = buildDatakuSelection("pendidikan");
    expect(buildDatakuRenamed(base, "Jumlah Guru SD")).toEqual({ ...base, name: "Jumlah Guru SD" });
  });

  it("names what goes wrong when the schedule does not follow the work", () => {
    expect(describeScheduleMismatch("Bulanan", "Bulanan")).toBeNull();
    expect(describeScheduleMismatch(null, "Bulanan")).toBeNull();
    expect(describeScheduleMismatch("Tahunan", "Bulanan")).toContain("lebih sering");
    expect(describeScheduleMismatch("Harian", "Triwulanan")).toContain("lebih jarang");
    expect(describeScheduleMismatch("Sesuai permintaan", "Bulanan")).toContain("saat diminta");
    expect(describeScheduleMismatch("Bulanan", "Sesuai permintaan")).toContain("rutin");
  });
});
