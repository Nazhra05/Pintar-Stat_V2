import { describe, expect, it } from "vitest";
import {
  DATAKU_SEEDS,
  DEFAULT_DATAKU,
  getSectorStandarPresets,
  parseDataku,
  serializeDataku,
  type DatakuSector,
  type DatakuState,
} from "./dataku-store";

const ALL_SECTORS: readonly DatakuSector[] = [
  "kesehatan",
  "pendidikan",
  "sosial",
  "kependudukan",
  "pertanian",
  "pupr",
];

describe("dataku-store", () => {
  it("provides seeds for all six OPD sectors", () => {
    for (const sector of ALL_SECTORS) {
      const seed = DATAKU_SEEDS[sector];
      expect(seed.sector).toBe(sector);
      expect(seed.name.length).toBeGreaterThan(5);
      expect(seed.producer.length).toBeGreaterThan(3);
      expect(seed.schedule.length).toBeGreaterThan(3);
      expect(seed.sampleUnit.length).toBeGreaterThan(0);
    }
  });

  it("falls back to DEFAULT_DATAKU for empty, malformed, or invalid JSON", () => {
    expect(parseDataku(null)).toEqual(DEFAULT_DATAKU);
    expect(parseDataku("")).toEqual(DEFAULT_DATAKU);
    expect(parseDataku("{not json")).toEqual(DEFAULT_DATAKU);
    expect(parseDataku(JSON.stringify({ sector: "tidak-ada", name: "" }))).toEqual(
      DEFAULT_DATAKU
    );
  });

  it("round-trips a full custom DatakuState including daftarDataFilled and 5-field standarData", () => {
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
    };

    const raw = serializeDataku(custom);
    expect(parseDataku(raw)).toEqual(custom);
  });

  it("merges partial valid JSON onto DEFAULT_DATAKU safely", () => {
    const parsed = parseDataku(
      JSON.stringify({
        sector: "pendidikan",
        name: "Jumlah Ruang Kelas SD",
        daftarDataFilled: true,
      })
    );

    expect(parsed.sector).toBe("pendidikan");
    expect(parsed.name).toBe("Jumlah Ruang Kelas SD");
    expect(parsed.daftarDataFilled).toBe(true);
    expect(parsed.producer).toBe(DEFAULT_DATAKU.producer);
    expect(parsed.standarData).toEqual(DEFAULT_DATAKU.standarData);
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
