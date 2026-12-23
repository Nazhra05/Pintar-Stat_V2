import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DATAKU_SEEDS,
  DEFAULT_DATAKU,
  EMPTY_METADATA_VARIABEL,
  EMPTY_QUALITY_CHECK,
  getSectorMetadataPresets,
  getSectorStandarPresets,
  parseDataku,
  readDataku,
  serializeDataku,
  type DatakuSector,
  type DatakuState,
  writeDataku,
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

  it("falls back to DEFAULT_DATAKU for empty, malformed, or invalid JSON", () => {
    expect(parseDataku(null)).toEqual(DEFAULT_DATAKU);
    expect(parseDataku("")).toEqual(DEFAULT_DATAKU);
    expect(parseDataku("{not json")).toEqual(DEFAULT_DATAKU);
    expect(parseDataku(JSON.stringify({ sector: "tidak-ada", name: "" }))).toEqual(
      DEFAULT_DATAKU
    );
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
      packageSubmitted: true,
    };

    const raw = serializeDataku(custom);
    expect(parseDataku(raw)).toEqual(custom);
  });

  it("defaults missing metadataVariabel, qualityCheck, and packageSubmitted safely for legacy stored JSON", () => {
    const parsed = parseDataku(
      JSON.stringify({
        sector: "kesehatan",
        name: "Jumlah Kunjungan Posyandu",
        daftarDataFilled: true,
      })
    );

    expect(parsed.metadataVariabel).toEqual(EMPTY_METADATA_VARIABEL);
    expect(parsed.qualityCheck).toEqual(EMPTY_QUALITY_CHECK);
    expect(parsed.packageSubmitted).toBe(false);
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
    expect(parsed.producer).toBe(DATAKU_SEEDS.pendidikan.producer);
    expect(parsed.sampleUnit).toBe(DATAKU_SEEDS.pendidikan.sampleUnit);
    expect(parsed.schedule).toBe(DATAKU_SEEDS.pendidikan.schedule);
    expect(parsed.standarData).toEqual(DEFAULT_DATAKU.standarData);
  });

  it("preserves an empty schedule written by Langkah 4.3 before 4.4 completes", () => {
    const parsed = parseDataku(
      JSON.stringify({
        sector: "sosial",
        name: DATAKU_SEEDS.sosial.name,
        producer: DATAKU_SEEDS.sosial.producer,
        schedule: "",
        sampleUnit: DATAKU_SEEDS.sosial.sampleUnit,
        daftarDataFilled: false,
      })
    );

    expect(parsed.sector).toBe("sosial");
    expect(parsed.producer).toBe(DATAKU_SEEDS.sosial.producer);
    expect(parsed.schedule).toBe("");
    expect(parsed.daftarDataFilled).toBe(false);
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

describe("Dataku when the browser refuses to store anything", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the choice for this visit, so 4.3 can go on", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => null,
        setItem: () => {
          throw new Error("blocked");
        },
      },
    });
    const chosen: DatakuState = { ...DEFAULT_DATAKU, ...DATAKU_SEEDS.umkm };
    writeDataku(chosen);
    expect(readDataku()).toBe(chosen);
  });
});
