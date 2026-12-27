import { describe, expect, it } from "vitest";
import {
  checkDatakuPatch,
  DATAKU_SEEDS,
  DEFAULT_DATAKU,
  EMPTY_METADATA_VARIABEL,
  EMPTY_QUALITY_CHECK,
  getSectorMetadataPresets,
  getSectorStandarPresets,
  parseDataku,
  type DatakuSector,
  type DatakuState,
} from "./dataku-store";

const ALL_SECTORS = Object.keys(DATAKU_SEEDS) as DatakuSector[];

describe("dataku-store", () => {
  it("provides a seed for every sector", () => {
    for (const sector of ALL_SECTORS) {
      const seed = DATAKU_SEEDS[sector];
      expect(seed.sector).toBe(sector);
      expect(seed.name.length).toBeGreaterThan(5);
      expect(seed.producer.length).toBeGreaterThan(3);
      expect(seed.schedule.length).toBeGreaterThan(3);
      expect(seed.sampleUnit.length).toBeGreaterThan(0);
    }
  });

  it("reads nothing where no Dataku was chosen, or where it is not one", () => {
    for (const stored of [null, undefined, "", [], { sector: "tidak-ada", name: "" }]) expect(parseDataku(stored)).toBeNull();
  });

  it("round-trips a full custom DatakuState including daftarDataFilled, standarData, metadataVariabel, and qualityCheck", () => {
    const custom: DatakuState = {
      sector: "pupr",
      name: "Panjang Jalan Rusak Berat Kabupaten",
      producer: "Dinas Pekerjaan Umum dan Penataan Ruang",
      schedule: "Triwulanan",
      sampleUnit: "km",
      daftarDataFilled: true,
      standarData: {
        konsep: "Jalan rusak berat",
        definisi: "Ruas jalan kabupaten dengan kerusakan permukaan di atas 15 persen.",
        klasifikasi: "Kondisi jalan: Baik, Sedang, Rusak Ringan, Rusak Berat",
        ukuran: "Panjang",
        satuan: "km",
      },
      metadataVariabel: {
        namaVariabel: "panjang_jalan_rusak_berat",
        referensiWaktu: "Tahun berjalan",
        tipeData: "Numerik (desimal)",
        aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
        aksesUmum: "Ya",
      },
      qualityCheck: {
        akurasiChecked: true,
        kelengkapanChecked: true,
        kerahasiaanChecked: false,
        formatTerbukaChecked: true,
      },
    };

    expect(parseDataku(custom)).toEqual(custom);
  });

  it("defaults missing metadataVariabel and qualityCheck safely", () => {
    const parsed = parseDataku({
      sector: "kesehatan",
      name: "Jumlah Kunjungan Posyandu",
      daftarDataFilled: true,
    });

    expect(parsed?.metadataVariabel).toEqual(EMPTY_METADATA_VARIABEL);
    expect(parsed?.qualityCheck).toEqual(EMPTY_QUALITY_CHECK);
  });

  it("returns complete Metadata Variabel presets for every sector", () => {
    for (const sector of ALL_SECTORS) {
      const preset = getSectorMetadataPresets(sector);
      expect(preset.namaVariabel.length).toBeGreaterThan(3);
      expect(preset.referensiWaktu.length).toBeGreaterThan(3);
      expect(preset.tipeData.length).toBeGreaterThan(3);
      expect(preset.aturanValidasi.length).toBeGreaterThan(5);
      expect(preset.aksesUmum).toMatch(/^(Ya|Tidak)$/);
    }
  });

  it("defaults to empty schedule before Langkah 4.4 fills it", () => {
    expect(DEFAULT_DATAKU.schedule).toBe("");
    expect(DEFAULT_DATAKU.daftarDataFilled).toBe(false);
  });

  it("merges partial valid JSON onto DATAKU_SEEDS[sector] safely", () => {
    const parsed = parseDataku({
      sector: "pendidikan",
      name: "Jumlah Ruang Kelas SD",
      daftarDataFilled: true,
    });

    expect(parsed?.sector).toBe("pendidikan");
    expect(parsed?.name).toBe("Jumlah Ruang Kelas SD");
    expect(parsed?.daftarDataFilled).toBe(true);
    expect(parsed?.producer).toBe(DATAKU_SEEDS.pendidikan.producer);
    expect(parsed?.sampleUnit).toBe(DATAKU_SEEDS.pendidikan.sampleUnit);
    expect(parsed?.schedule).toBe(DATAKU_SEEDS.pendidikan.schedule);
    expect(parsed?.standarData).toEqual(DEFAULT_DATAKU.standarData);
  });

  it("preserves an empty schedule written by Langkah 4.3 before 4.4 completes", () => {
    const parsed = parseDataku({
      sector: "sosial",
      name: DATAKU_SEEDS.sosial.name,
      producer: DATAKU_SEEDS.sosial.producer,
      schedule: "",
      sampleUnit: DATAKU_SEEDS.sosial.sampleUnit,
      daftarDataFilled: false,
    });

    expect(parsed?.sector).toBe("sosial");
    expect(parsed?.producer).toBe(DATAKU_SEEDS.sosial.producer);
    expect(parsed?.schedule).toBe("");
    expect(parsed?.daftarDataFilled).toBe(false);
  });

  it("returns complete 5-component Standar Data presets for every sector", () => {
    for (const sector of ALL_SECTORS) {
      const preset = getSectorStandarPresets(sector);
      expect(preset.konsep.length).toBeGreaterThan(2);
      expect(preset.definisi.length).toBeGreaterThan(10);
      expect(preset.klasifikasi.length).toBeGreaterThan(5);
      expect(preset.ukuran.length).toBeGreaterThan(2);
      expect(preset.satuan.length).toBeGreaterThan(0);
    }
  });
});

describe("checkDatakuPatch, what a browser may write", () => {
  it("passes on only the parts that were sent", () => {
    expect(checkDatakuPatch({ name: "Jumlah Menara", schedule: "Bulanan" })).toEqual({ name: "Jumlah Menara", schedule: "Bulanan" });
    const qualityCheck = { ...EMPTY_QUALITY_CHECK, kerahasiaanChecked: true };
    expect(checkDatakuPatch({ qualityCheck })).toEqual({ qualityCheck });
  });

  it("drops what does not belong to a Dataku, and repairs a wrong type", () => {
    expect(checkDatakuPatch({ name: "Jumlah Menara", status: "approved" })).toEqual({ name: "Jumlah Menara" });
    expect(checkDatakuPatch({ standarData: { konsep: 7, satuan: "unit", lain: "x" } })).toEqual({
      standarData: { ...DEFAULT_DATAKU.standarData, satuan: "unit" },
    });
  });

  it("refuses what is no part of a Dataku, an unknown sector, and a text without end", () => {
    for (const input of [null, "teks", [], {}, { status: "approved" }, { sector: "tidak-ada" }]) {
      expect(checkDatakuPatch(input)).toBeNull();
    }
    expect(checkDatakuPatch({ name: "a".repeat(60_000) })).toBeNull();
  });
});
