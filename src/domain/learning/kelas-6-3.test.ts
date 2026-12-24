import { describe, expect, it } from "vitest";
import {
  AKSES_UMUM_OPTIONS,
  ATURAN_VALIDASI_OPTIONS,
  DISCOVERY_OPTIONS,
  MISSING_METADATA_SLOTS,
  REFERENSI_WAKTU_OPTIONS,
  SUMMARY_COPY,
  TIPE_DATA_OPTIONS,
  TOTAL_STEPS,
  TRANSFER_OPTIONS,
  TRANSFER_SAMPLE_ROWS,
  countFilledMetadataFields,
  evaluateChoice,
  evaluateMetadataForm,
  isMetadataFormFilled,
  needsPersonalDataAnswer,
  resolveExplicitCommitFeedback,
  validateNamaVariabel,
  evaluateMetadataTask,
} from "./kelas-6-3";
import {
  DATAKU_SEEDS,
  getSectorMetadataPresets,
  type DatakuSector,
  type MetadataVariabelFields,
} from "./dataku-store";

const BALITA = DATAKU_SEEDS.kesehatan;
const RENAMED = { ...DATAKU_SEEDS.sosial, name: "Daftar Nama dan NIK Penerima Bantuan" };
const NON_NEGATIVE = "Nilai >= 0, sel kosong wajib diberi catatan";

describe("Langkah 6.3 domain (Metadata variabel Dataku)", () => {
  it("defines 3 interactive screens and the 4 missing slots on Screen 1", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(MISSING_METADATA_SLOTS).toEqual([
      "Referensi Waktu",
      "Tipe Data",
      "Aturan Validasi",
      "Akses Umum",
    ]);
  });

  it("places the correct answer outside index 0 for S1 and S3", () => {
    const s1RightIndex = DISCOVERY_OPTIONS.findIndex((opt) => opt.isCorrect);
    const s3RightIndex = TRANSFER_OPTIONS.findIndex((opt) => opt.isCorrect);

    expect(s1RightIndex).toBeGreaterThan(0);
    expect(s3RightIndex).toBeGreaterThan(0);
    expect(DISCOVERY_OPTIONS.filter((opt) => opt.isCorrect)).toHaveLength(1);
    expect(TRANSFER_OPTIONS.filter((opt) => opt.isCorrect)).toHaveLength(1);
    expect(TRANSFER_OPTIONS[s3RightIndex].label.startsWith("Tidak")).toBe(true);
  });

  it("keeps S1 and S3 feedback free of check/cross symbols and middot separators", () => {
    for (const option of [...DISCOVERY_OPTIONS, ...TRANSFER_OPTIONS]) {
      expect(option.label).not.toMatch(/[✓✕·]/);
      expect(option.whyText).not.toMatch(/[✓✕·]/);
    }
    expect(SUMMARY_COPY.conceptTitle).toBe("Metadata Variabel Dataku");
    expect(SUMMARY_COPY.ruleText).not.toMatch(/[✓✕·]/);
  });

  it("keeps transfer sample rows anonymized with masked NIK values", () => {
    expect(TRANSFER_SAMPLE_ROWS.length).toBeGreaterThanOrEqual(3);
    for (const row of TRANSFER_SAMPLE_ROWS) {
      expect(row.nikMasked).toContain("*");
    }
  });

  it("provides the exact curriculum chip options for S2", () => {
    expect(REFERENSI_WAKTU_OPTIONS).toEqual([
      "Bulan pelaporan",
      "Triwulan berjalan",
      "Akhir semester",
      "Tahun berjalan",
    ]);
    expect(TIPE_DATA_OPTIONS).toEqual([
      "Numerik (bilangan bulat)",
      "Numerik (desimal)",
      "Teks / Kategori",
    ]);
    expect(ATURAN_VALIDASI_OPTIONS).toEqual([
      "Nilai >= 0, sel kosong wajib diberi catatan",
      "Rentang 0 sampai 100 persen",
      "Mengikuti kode wilayah resmi",
      "Jumlah digit tetap, sel kosong wajib diberi catatan",
    ]);
    expect(AKSES_UMUM_OPTIONS.map((opt) => opt.value)).toEqual(["Ya", "Tidak"]);
  });

  it("evaluates choice questions cleanly", () => {
    expect(evaluateChoice(DISCOVERY_OPTIONS, null).status).toBe("idle");
    expect(evaluateChoice(DISCOVERY_OPTIONS, "missing-id").status).toBe("idle");

    const wrongOpt = DISCOVERY_OPTIONS.find((opt) => !opt.isCorrect)!;
    const rightOpt = DISCOVERY_OPTIONS.find((opt) => opt.isCorrect)!;

    expect(evaluateChoice(DISCOVERY_OPTIONS, wrongOpt.id)).toEqual({
      status: "wrong",
      whyText: wrongOpt.whyText,
    });
    expect(evaluateChoice(DISCOVERY_OPTIONS, rightOpt.id)).toEqual({
      status: "right",
      whyText: rightOpt.whyText,
    });
  });

  it("validates namaVariabel against short strings, repeated characters, and gibberish", () => {
    expect(validateNamaVariabel("").valid).toBe(false);
    expect(validateNamaVariabel("  ab  ").valid).toBe(false);
    expect(validateNamaVariabel("1234").valid).toBe(false);
    expect(validateNamaVariabel("aaaa").valid).toBe(false);
    expect(validateNamaVariabel("test").valid).toBe(false);
    expect(validateNamaVariabel("asdf").valid).toBe(false);
    expect(validateNamaVariabel("a1b2").valid).toBe(false);

    expect(validateNamaVariabel("jumlah_balita_bb_kurang")).toEqual({
      valid: true,
      trimmed: "jumlah_balita_bb_kurang",
      reason: null,
    });
    expect(validateNamaVariabel("  luas_panen  ")).toEqual({
      valid: true,
      trimmed: "luas_panen",
      reason: null,
    });
  });

  it("counts and evaluates Metadata Variabel form state accurately", () => {
    const empty: MetadataVariabelFields = {
      namaVariabel: "",
      referensiWaktu: "",
      tipeData: "",
      aturanValidasi: "",
      aksesUmum: "",
    };
    expect(countFilledMetadataFields(empty)).toBe(0);
    expect(isMetadataFormFilled(empty)).toBe(false);

    const partial: MetadataVariabelFields = {
      ...empty,
      namaVariabel: "jumlah_siswa_sd",
      referensiWaktu: "Akhir semester",
    };
    expect(countFilledMetadataFields(partial)).toBe(2);
    expect(isMetadataFormFilled(partial)).toBe(false);

    const invalidName: MetadataVariabelFields = {
      namaVariabel: "test",
      referensiWaktu: "Bulan pelaporan",
      tipeData: "Numerik (bilangan bulat)",
      aturanValidasi: "Nilai >= 0, sel kosong wajib diberi catatan",
      aksesUmum: "Ya",
    };
    expect(isMetadataFormFilled(invalidName)).toBe(true);
    const badNameEval = evaluateMetadataForm(invalidName, BALITA, null);
    expect(badNameEval.status).toBe("wrong");
    expect(badNameEval.invalidField).toBe("namaVariabel");

    const closedAggregate: MetadataVariabelFields = {
      ...invalidName,
      namaVariabel: "jumlah_balita_bb_kurang",
      aksesUmum: "Tidak",
    };
    const closedEval = evaluateMetadataForm(closedAggregate, BALITA, null);
    expect(closedEval.status).toBe("wrong");
    expect(closedEval.invalidField).toBe("aksesUmum");

    const validForm: MetadataVariabelFields = {
      ...closedAggregate,
      namaVariabel: "  jumlah_balita_bb_kurang  ",
      aksesUmum: "Ya",
    };
    const validEval = evaluateMetadataForm(validForm, BALITA, null);
    expect(validEval.status).toBe("right");
    expect(validEval.invalidField).toBeNull();
    expect(validEval.normalized?.namaVariabel).toBe("jumlah_balita_bb_kurang");
  });

  const balitaForm: MetadataVariabelFields = {
    namaVariabel: "jumlah_balita_bb_kurang",
    referensiWaktu: "Bulan pelaporan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: NON_NEGATIVE,
    aksesUmum: "Ya",
  };

  it("refuses a Tipe Data or Aturan Validasi that does not fit a known dataset (R-11)", () => {
    for (const tipeData of ["Teks / Kategori", "Numerik (desimal)"]) {
      const result = evaluateMetadataForm({ ...balitaForm, tipeData }, BALITA, null);
      expect(result.status, tipeData).toBe("wrong");
      expect(result.invalidField).toBe("tipeData");
      expect(result.whyText).toContain("anak");
    }
    for (const aturanValidasi of ATURAN_VALIDASI_OPTIONS.filter((o) => o !== NON_NEGATIVE)) {
      const result = evaluateMetadataForm({ ...balitaForm, aturanValidasi }, BALITA, null);
      expect(result.status, aturanValidasi).toBe("wrong");
      expect(result.invalidField).toBe("aturanValidasi");
    }
  });

  it("lets every known dataset be finished with its own Tipe Data", () => {
    for (const sector of Object.keys(DATAKU_SEEDS) as DatakuSector[]) {
      const preset = getSectorMetadataPresets(sector);
      expect(TIPE_DATA_OPTIONS, sector).toContain(preset.tipeData);
      expect(ATURAN_VALIDASI_OPTIONS, sector).toContain(preset.aturanValidasi);
      expect(evaluateMetadataForm(preset, DATAKU_SEEDS[sector], null).status, sector).toBe("right");
    }
    const jalan = { ...balitaForm, namaVariabel: "panjang_jalan" };
    expect(evaluateMetadataForm(jalan, DATAKU_SEEDS.pupr, null).invalidField).toBe("tipeData");
  });

  it("explains a mistake with the rows of the dataset, not always with kecamatan", () => {
    const closed = (sector: DatakuSector) =>
      evaluateMetadataForm(
        { ...getSectorMetadataPresets(sector), aksesUmum: "Tidak" },
        DATAKU_SEEDS[sector],
        null
      ).whyText;
    expect(closed("perizinan")).toContain("per jenis izin");
    expect(closed("ketenagakerjaan")).toContain("per tingkat pendidikan");
    expect(closed("keuangan")).toContain("per jenis pendapatan");
    expect(closed("kominfo")).toContain("per kecamatan");
  });

  it("never calls a renamed dataset right and never pushes personal data to public access (R-11)", () => {
    const nik: MetadataVariabelFields = {
      ...balitaForm,
      namaVariabel: "nik_penerima",
      tipeData: "Teks / Kategori",
      aturanValidasi: "Jumlah digit tetap, sel kosong wajib diberi catatan",
      aksesUmum: "Tidak",
    };
    const closed = evaluateMetadataForm(nik, RENAMED, null);
    expect(closed.status).toBe("unjudged");
    expect(closed.normalized?.aksesUmum).toBe("Tidak");

    const open = { ...nik, aksesUmum: "Ya" as const };
    expect(needsPersonalDataAnswer(open, RENAMED)).toBe(true);
    expect(needsPersonalDataAnswer(nik, RENAMED)).toBe(false);
    expect(needsPersonalDataAnswer(balitaForm, BALITA)).toBe(false);
    for (const answer of ["ada", null] as const) {
      const result = evaluateMetadataForm(open, RENAMED, answer);
      expect(result.status).toBe("wrong");
      expect(result.invalidField).toBe("aksesUmum");
    }
    expect(evaluateMetadataForm(open, RENAMED, "tidak-ada").status).toBe("unjudged");
  });

  it("refuses combinations that cannot be true, also for a renamed dataset", () => {
    const base = { ...balitaForm, namaVariabel: "kolom_sendiri", aksesUmum: "Tidak" as const };
    const impossible = [
      ["Teks / Kategori", NON_NEGATIVE],
      ["Teks / Kategori", "Rentang 0 sampai 100 persen"],
      ["Numerik (desimal)", "Mengikuti kode wilayah resmi"],
    ];
    for (const [tipeData, aturanValidasi] of impossible) {
      const result = evaluateMetadataForm({ ...base, tipeData, aturanValidasi }, RENAMED, null);
      expect(result.invalidField, `${tipeData} + ${aturanValidasi}`).toBe("aturanValidasi");
    }
  });

  it("applies explicit_commit feedback timing: no Kenapa? on wrong #1, unlocked on wrong #2+ and right", () => {
    expect(
      resolveExplicitCommitFeedback({
        verdict: "idle",
        wrongAttempts: 0,
        rightWhy: "Benar.",
        wrongWhy: "Salah.",
      })
    ).toBeNull();

    expect(
      resolveExplicitCommitFeedback({
        verdict: "wrong",
        wrongAttempts: 1,
        rightWhy: "Benar.",
        wrongWhy: "Salah.",
      })
    ).toEqual({
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: false,
      whyText: "Salah.",
    });

    expect(
      resolveExplicitCommitFeedback({
        verdict: "wrong",
        wrongAttempts: 2,
        rightWhy: "Benar.",
        wrongWhy: "Salah.",
      })
    ).toEqual({
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: true,
      whyText: "Salah.",
    });

    expect(
      resolveExplicitCommitFeedback({
        verdict: "right",
        wrongAttempts: 1,
        rightWhy: "Benar.",
        wrongWhy: "Salah.",
      })
    ).toEqual({
      kind: "right",
      label: "Tepat!",
      showWhy: true,
      whyText: "Benar.",
    });
  });
});

describe("evaluateMetadataTask (S4 path to INDAH)", () => {
  it("leaves writing and repairing with the OPD, entry with the walidata, checking with BPS", () => {
    expect(evaluateMetadataTask("tulis", "opd").isCorrect).toBe(true);
    expect(evaluateMetadataTask("perbaiki", "opd").isCorrect).toBe(true);
    expect(evaluateMetadataTask("masukkan", "walidata").isCorrect).toBe(true);
    expect(evaluateMetadataTask("periksa", "bps").isCorrect).toBe(true);
    expect(evaluateMetadataTask("tulis", "walidata").isCorrect).toBe(false);
    expect(evaluateMetadataTask("masukkan", "opd").isCorrect).toBe(false);
  });
});
