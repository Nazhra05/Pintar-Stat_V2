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
  resolveExplicitCommitFeedback,
  validateNamaVariabel,
} from "./kelas-6-3";
import type { MetadataVariabelFields } from "./dataku-store";

describe("Langkah 6.3 domain (Metadata variabel Dataku)", () => {
  it("defines 3 interactive screens and the 4 missing slots on Screen 1", () => {
    expect(TOTAL_STEPS).toBe(3);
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
    const badNameEval = evaluateMetadataForm(invalidName);
    expect(badNameEval.status).toBe("wrong");
    expect(badNameEval.invalidField).toBe("namaVariabel");

    const closedAggregate: MetadataVariabelFields = {
      ...invalidName,
      namaVariabel: "jumlah_balita_bb_kurang",
      aksesUmum: "Tidak",
    };
    const closedEval = evaluateMetadataForm(closedAggregate);
    expect(closedEval.status).toBe("wrong");
    expect(closedEval.invalidField).toBe("aksesUmum");

    const validForm: MetadataVariabelFields = {
      ...closedAggregate,
      namaVariabel: "  jumlah_balita_bb_kurang  ",
      aksesUmum: "Ya",
    };
    const validEval = evaluateMetadataForm(validForm);
    expect(validEval.status).toBe("right");
    expect(validEval.invalidField).toBeNull();
    expect(validEval.normalized?.namaVariabel).toBe("jumlah_balita_bb_kurang");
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
