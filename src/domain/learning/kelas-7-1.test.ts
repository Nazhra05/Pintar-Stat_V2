import { describe, expect, it } from "vitest";
import { DEFAULT_DATAKU } from "./dataku-store";
import {
  POSYANDU_ROWS,
  S2_OPTIONS,
  S3_OPTIONS,
  S4_OPTIONS,
  SUMMARY_CONTENT,
  TOTAL_STEPS,
  buildS4Prompt,
  computePercentChange,
  evaluateExplicitCommit,
  evaluateS1Pick,
  formatSignedPercent,
  markAkurasiChecked,
} from "./kelas-7-1";

describe("kelas-7-1 domain logic", () => {
  it("defines 4 interactive screens and all 7 Solok Selatan kecamatan", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(POSYANDU_ROWS).toHaveLength(7);
    expect(POSYANDU_ROWS.map((r) => r.kecamatan)).toEqual([
      "Sangir",
      "Sangir Jujuan",
      "Sangir Balai Janggo",
      "Sangir Batang Hari",
      "Sungai Pagu",
      "Pauh Duo",
      "Koto Parik Gadang Diateh",
    ]);

    const outliers = POSYANDU_ROWS.filter((r) => r.isOutlier);
    expect(outliers).toHaveLength(1);
    expect(outliers[0]?.kecamatan).toBe("Sangir Jujuan");
    expect([outliers[0]?.y2024, outliers[0]?.y2025, outliers[0]?.y2026]).toEqual([
      310, 325, 3280,
    ]);
  });

  it("keeps non-outlier 2025->2026 changes within +/-2% to 9%", () => {
    for (const row of POSYANDU_ROWS.filter((r) => !r.isOutlier)) {
      const absPct = Math.abs(computePercentChange(row.y2025, row.y2026));
      expect(absPct).toBeGreaterThanOrEqual(2);
      expect(absPct).toBeLessThanOrEqual(9);
    }
  });

  it("formats signed percent changes using Indonesian comma decimals", () => {
    expect(formatSignedPercent(computePercentChange(645, 678))).toBe("+5,1%");
    expect(formatSignedPercent(computePercentChange(252, 244))).toBe("-3,2%");
    expect(formatSignedPercent(computePercentChange(325, 3280))).toBe("+909,2%");
  });

  it("evaluates S1 direct_instant taps with calm Amber info and delayed Kenapa?", () => {
    const firstMiss = evaluateS1Pick("sangir", 0);
    expect(firstMiss.isCorrect).toBe(false);
    expect(firstMiss.nextMissCount).toBe(1);
    expect(firstMiss.label).toContain("Belum tepat.");
    expect(firstMiss.label).toContain("Sangir");
    expect(firstMiss.label).toContain("+5,1%");
    expect(firstMiss.showWhy).toBe(false);

    const secondMiss = evaluateS1Pick("pauh-duo", firstMiss.nextMissCount);
    expect(secondMiss.isCorrect).toBe(false);
    expect(secondMiss.nextMissCount).toBe(2);
    expect(secondMiss.showWhy).toBe(true);
    expect(secondMiss.whyText).not.toContain("Sangir Jujuan");

    const hit = evaluateS1Pick("sangir-jujuan", secondMiss.nextMissCount);
    expect(hit.isCorrect).toBe(true);
    expect(hit.label).toBe("Tepat!");
    expect(hit.showWhy).toBe(true);
    expect(hit.whyText).toContain("Sangir Jujuan");
    expect(hit.label).not.toMatch(/[✓✕]/);
  });

  it("places correct options at non-index-0 across S2, S3, and S4", () => {
    for (const list of [S2_OPTIONS, S3_OPTIONS, S4_OPTIONS]) {
      expect(list.length).toBe(4);
      const correctIdx = list.findIndex((o) => o.isCorrect);
      expect(correctIdx).toBeGreaterThan(0);
      expect(list.filter((o) => o.isCorrect)).toHaveLength(1);
    }
  });

  it("enforces explicit_commit lock and delayed Kenapa? on wrong attempts #1 and #2+", () => {
    const wrongOption = S2_OPTIONS[0]!;
    const rightOption = S2_OPTIONS.find((o) => o.isCorrect)!;

    const miss1 = evaluateExplicitCommit(S2_OPTIONS, wrongOption.id, 0, "Benar.");
    expect(miss1.isCorrect).toBe(false);
    expect(miss1.locked).toBe(true);
    expect(miss1.label).toBe("Belum tepat.");
    expect(miss1.showWhy).toBe(false);
    expect(miss1.nextMissCount).toBe(1);

    const miss2 = evaluateExplicitCommit(S2_OPTIONS, wrongOption.id, miss1.nextMissCount, "Benar.");
    expect(miss2.isCorrect).toBe(false);
    expect(miss2.locked).toBe(true);
    expect(miss2.showWhy).toBe(true);
    expect(miss2.whyText).toBe(wrongOption.wrongWhy);
    expect(miss2.nextMissCount).toBe(2);

    const hit = evaluateExplicitCommit(S2_OPTIONS, rightOption.id, miss2.nextMissCount, "Benar.");
    expect(hit.isCorrect).toBe(true);
    expect(hit.locked).toBe(true);
    expect(hit.label).toBe("Tepat!");
    expect(hit.showWhy).toBe(true);
    expect(hit.whyText).toBe("Benar.");
  });

  it("builds S4 prompt from dataku.name and sets only akurasiChecked without mutating input", () => {
    const customName = "Jumlah Siswa SD per Kecamatan";
    expect(buildS4Prompt(customName)).toContain(customName);

    const base = {
      ...DEFAULT_DATAKU,
      qualityCheck: {
        akurasiChecked: false,
        kelengkapanChecked: true,
        kerahasiaanChecked: false,
        formatTerbukaChecked: true,
      },
    };
    const next = markAkurasiChecked(base);
    expect(base.qualityCheck.akurasiChecked).toBe(false);
    expect(next.qualityCheck).toEqual({
      akurasiChecked: true,
      kelengkapanChecked: true,
      kerahasiaanChecked: false,
      formatTerbukaChecked: true,
    });
  });

  it("provides clean summary content without middot separators or status chatter", () => {
    expect(SUMMARY_CONTENT.conceptTitle).toBe("Akurasi dan Validasi Data");
    expect(SUMMARY_CONTENT.ruleText).toBe(
      "Bandingkan angka terbaru dengan periode sebelumnya untuk mendeteksi lonjakan tidak wajar dan memvalidasinya sebelum dikirim ke walidata."
    );
    expect(SUMMARY_CONTENT.conceptNote).not.toContain("·");
    expect(SUMMARY_CONTENT.ruleText).not.toContain("·");
    expect(SUMMARY_CONTENT.conceptNote).not.toMatch(/Selesai|Kartu Saku|Progres tersimpan/i);
  });
});
