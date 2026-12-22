import { describe, expect, it } from "vitest";
import {
  KECAMATAN_RECORDS,
  S2_QUESTION,
  S3_LATE_SUBMISSION_VALUE,
  S3_QUESTION,
  S4_EDU_CASE,
  S4_QUESTION,
  TOTAL_STEPS,
  computeResponseRatePercent,
  computeS3Records,
  countReportedKecamatan,
  evaluateExplicitCommit,
  evaluateS1Tap,
  sumReportedKecamatan,
} from "./kelas-7-2";

const EXPECTED_KECAMATAN = [
  "Sangir",
  "Sangir Jujuan",
  "Sangir Balai Janggo",
  "Sangir Batang Hari",
  "Sungai Pagu",
  "Pauh Duo",
  "Koto Parik Gadang Diateh",
];

describe("kelas-7-2 domain", () => {
  it("defines 4 interactive steps and all 7 official Solok Selatan kecamatan", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(KECAMATAN_RECORDS).toHaveLength(7);
    expect(KECAMATAN_RECORDS.map((k) => k.name)).toEqual(EXPECTED_KECAMATAN);
  });

  it("has 5 reported kecamatan summing to 755 and 2 missing kecamatan on S1", () => {
    expect(countReportedKecamatan(KECAMATAN_RECORDS)).toBe(5);
    expect(sumReportedKecamatan(KECAMATAN_RECORDS)).toBe(755);

    const missing = KECAMATAN_RECORDS.filter((k) => k.reportedValue === null).map(
      (k) => k.name
    );
    expect(missing).toEqual([
      "Sangir Balai Janggo",
      "Koto Parik Gadang Diateh",
    ]);
  });

  it("handles S1 direct_instant taps with calm feedback and delayed Kenapa?", () => {
    // First wrong tap on a reported kecamatan: no Kenapa? yet
    const wrong1 = evaluateS1Tap(KECAMATAN_RECORDS, [], {}, "sangir");
    expect(wrong1.isCorrect).toBe(false);
    expect(wrong1.isComplete).toBe(false);
    expect(wrong1.flaggedIds).toEqual([]);
    expect(wrong1.missCounts.sangir).toBe(1);
    expect(wrong1.feedbackLabel).toBe("Belum tepat.");
    expect(wrong1.showWhy).toBe(false);
    expect(wrong1.whyText).toBeUndefined();

    // Second wrong tap on the same reported kecamatan: unlocks Kenapa? without spoiling missing names
    const wrong2 = evaluateS1Tap(
      KECAMATAN_RECORDS,
      wrong1.flaggedIds,
      wrong1.missCounts,
      "sangir"
    );
    expect(wrong2.isCorrect).toBe(false);
    expect(wrong2.missCounts.sangir).toBe(2);
    expect(wrong2.showWhy).toBe(true);
    expect(wrong2.whyText).toContain("Sangir");
    expect(wrong2.whyText).not.toContain("Sangir Balai Janggo");
    expect(wrong2.whyText).not.toContain("Koto Parik Gadang Diateh");

    // First missing kecamatan flagged: increments to 1/2, not complete yet
    const right1 = evaluateS1Tap(
      KECAMATAN_RECORDS,
      wrong2.flaggedIds,
      wrong2.missCounts,
      "sangir-balai-janggo"
    );
    expect(right1.isCorrect).toBe(true);
    expect(right1.isComplete).toBe(false);
    expect(right1.flaggedIds).toEqual(["sangir-balai-janggo"]);
    expect(right1.feedbackLabel).toBe("Tepat!");
    expect(right1.showWhy).toBe(true);

    // Re-tapping an already flagged missing kecamatan stays idempotent
    const repeat = evaluateS1Tap(
      KECAMATAN_RECORDS,
      right1.flaggedIds,
      right1.missCounts,
      "sangir-balai-janggo"
    );
    expect(repeat.flaggedIds).toEqual(["sangir-balai-janggo"]);
    expect(repeat.isComplete).toBe(false);

    // Second missing kecamatan flagged: unlocks completion (2/2)
    const right2 = evaluateS1Tap(
      KECAMATAN_RECORDS,
      right1.flaggedIds,
      right1.missCounts,
      "koto-parik-gadang-diateh"
    );
    expect(right2.isCorrect).toBe(true);
    expect(right2.isComplete).toBe(true);
    expect(right2.flaggedIds).toEqual([
      "sangir-balai-janggo",
      "koto-parik-gadang-diateh",
    ]);
    expect(right2.feedbackLabel).toBe("Tepat!");
  });

  it("places correct options at non-index-0 for S2, S3, and S4", () => {
    for (const q of [S2_QUESTION, S3_QUESTION, S4_QUESTION]) {
      const idx = q.options.findIndex((o) => o.id === q.correctId);
      expect(idx).toBeGreaterThan(0);
    }
  });

  it("enforces explicit_commit physics: locks on wrong, delays Kenapa? until attempt 2+", () => {
    const wrongOptionId = S2_QUESTION.options.find(
      (o) => o.id !== S2_QUESTION.correctId
    )!.id;

    const firstMiss = evaluateExplicitCommit(S2_QUESTION, wrongOptionId, 0);
    expect(firstMiss.isCorrect).toBe(false);
    expect(firstMiss.wrongAttempts).toBe(1);
    expect(firstMiss.locked).toBe(true);
    expect(firstMiss.feedbackKind).toBe("wrong");
    expect(firstMiss.feedbackLabel).toBe("Belum tepat.");
    expect(firstMiss.showWhy).toBe(false);

    const secondMiss = evaluateExplicitCommit(
      S2_QUESTION,
      wrongOptionId,
      firstMiss.wrongAttempts
    );
    expect(secondMiss.isCorrect).toBe(false);
    expect(secondMiss.wrongAttempts).toBe(2);
    expect(secondMiss.locked).toBe(true);
    expect(secondMiss.feedbackKind).toBe("wrong");
    expect(secondMiss.feedbackLabel).toBe("Belum tepat.");
    expect(secondMiss.showWhy).toBe(true);
    expect(secondMiss.whyText).toBeTruthy();

    const right = evaluateExplicitCommit(
      S2_QUESTION,
      S2_QUESTION.correctId,
      secondMiss.wrongAttempts
    );
    expect(right.isCorrect).toBe(true);
    expect(right.locked).toBe(true);
    expect(right.feedbackKind).toBe("right");
    expect(right.feedbackLabel).toBe("Tepat!");
    expect(right.showWhy).toBe(true);
    expect(right.whyText).toBe(S2_QUESTION.rightWhy);
  });

  it("computes S3 updated records with Sangir Balai Janggo at 148 and KPGD still null", () => {
    const s3 = computeS3Records(KECAMATAN_RECORDS);
    expect(countReportedKecamatan(s3)).toBe(6);
    expect(sumReportedKecamatan(s3)).toBe(755 + S3_LATE_SUBMISSION_VALUE);
    expect(S3_LATE_SUBMISSION_VALUE).toBe(148);

    const sbj = s3.find((k) => k.id === "sangir-balai-janggo");
    const kpgd = s3.find((k) => k.id === "koto-parik-gadang-diateh");
    expect(sbj?.reportedValue).toBe(148);
    expect(kpgd?.reportedValue).toBeNull();
  });

  it("computes S4 Dinas Pendidikan response rate accurately", () => {
    expect(S4_EDU_CASE.totalUnits).toBe(130);
    expect(S4_EDU_CASE.reportedUnits).toBe(124);
    expect(S4_EDU_CASE.missingUnits).toBe(6);
    expect(
      computeResponseRatePercent(S4_EDU_CASE.reportedUnits, S4_EDU_CASE.totalUnits)
    ).toBeCloseTo(95.4, 1);
  });

  it("never uses check/cross symbols in feedback labels or options", () => {
    const texts: string[] = [];
    for (const q of [S2_QUESTION, S3_QUESTION, S4_QUESTION]) {
      texts.push(q.prompt, q.rightWhy, ...q.options.map((o) => o.label));
    }
    for (const text of texts) {
      expect(text).not.toMatch(/[✓✕✔✖]/);
      expect(text).not.toContain("·");
    }
  });
});
