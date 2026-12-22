import { describe, expect, it } from "vitest";
import {
  GSBPM_BANDS,
  GSBPM_TOTAL_PHASES,
  TOTAL_STEPS,
  S2_TASKS,
  S3_QUESTION,
  S4_QUESTION,
  SUMMARY_CARD,
  allBandsExplored,
  allTasksPlaced,
  evaluateTaskPlacement,
  evaluateExplicitQuestion,
  getBandById,
  getPhaseCountForBands,
  isValidS2TaskOrder,
} from "./kelas-8-4";

describe("kelas-8-4 domain data & alignment", () => {
  it("defines 4 interactive screens before the summary card", () => {
    expect(TOTAL_STEPS).toBe(4);
  });

  it("maps exactly 8 unique GSBPM phases across the 4 SDI bands", () => {
    expect(GSBPM_BANDS).toHaveLength(4);
    expect(GSBPM_TOTAL_PHASES).toBe(8);

    const bandIds = GSBPM_BANDS.map((band) => band.id);
    expect(bandIds).toEqual([
      "perencanaan",
      "pengumpulan",
      "pemeriksaan",
      "penyebarluasan",
    ]);

    const phaseNumbers = GSBPM_BANDS.flatMap((band) =>
      band.phases.map((phase) => phase.number)
    );
    expect(phaseNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);

    // Verify SDI band alignment counts: 3, 1, 2, 2
    expect(GSBPM_BANDS.map((band) => band.phases.length)).toEqual([3, 1, 2, 2]);
  });

  it("uses official Indonesian phase names without sub-process memorization codes", () => {
    const allNames = GSBPM_BANDS.flatMap((band) =>
      band.phases.map((phase) => phase.name)
    );
    expect(allNames).toEqual([
      "Identifikasi Kebutuhan",
      "Perancangan",
      "Pembangunan",
      "Pengumpulan",
      "Proses",
      "Analisis",
      "Diseminasi",
      "Evaluasi",
    ]);

    // Awareness only: no sub-process numbers like 1.1 or 5.3 in phase names or descriptions
    for (const band of GSBPM_BANDS) {
      expect(band.skillTieIn.length).toBeGreaterThan(10);
      expect(band.skillTieIn).not.toMatch(/\b[1-8]\.[1-8]\b/);
      for (const phase of band.phases) {
        expect(phase.name).not.toMatch(/\b[1-8]\.[1-8]\b/);
      }
    }
  });

  it("tracks band illumination progress and phase count accurately", () => {
    expect(allBandsExplored([])).toBe(false);
    expect(allBandsExplored(["perencanaan", "pengumpulan"])).toBe(false);
    expect(
      allBandsExplored([
        "perencanaan",
        "pengumpulan",
        "pemeriksaan",
        "penyebarluasan",
      ])
    ).toBe(true);

    expect(getPhaseCountForBands([])).toBe(0);
    expect(getPhaseCountForBands(["perencanaan"])).toBe(3);
    expect(getPhaseCountForBands(["perencanaan", "pengumpulan"])).toBe(4);
    expect(getPhaseCountForBands(["pemeriksaan", "penyebarluasan"])).toBe(4);
    expect(
      getPhaseCountForBands([
        "perencanaan",
        "pengumpulan",
        "pemeriksaan",
        "penyebarluasan",
      ])
    ).toBe(8);
  });

  it("returns band metadata by id", () => {
    const pemeriksaan = getBandById("pemeriksaan");
    expect(pemeriksaan?.sdiLabel).toBe("Pemeriksaan");
    expect(pemeriksaan?.phaseRange).toBe("Fase 5–6");
  });
});

describe("S2 direct_instant task placement", () => {
  it("lists 4 concrete OPD tasks in interleaved order (not matching band order)", () => {
    expect(S2_TASKS).toHaveLength(4);
    expect(isValidS2TaskOrder(S2_TASKS)).toBe(true);

    const expectedBands = new Set(S2_TASKS.map((task) => task.correctBandId));
    expect(expectedBands).toEqual(
      new Set(["perencanaan", "pengumpulan", "pemeriksaan", "penyebarluasan"])
    );

    const canonicalOrder = [
      "perencanaan",
      "pengumpulan",
      "pemeriksaan",
      "penyebarluasan",
    ];
    const actualOrder = S2_TASKS.map((task) => task.correctBandId);
    expect(actualOrder).not.toEqual(canonicalOrder);
  });

  it("evaluates right placement with immediate Soft Emerald whyText", () => {
    const task = S2_TASKS.find((item) => item.correctBandId === "perencanaan")!;
    const result = evaluateTaskPlacement(task.id, "perencanaan", 0);

    expect(result.isCorrect).toBe(true);
    expect(result.label).toBe("Tepat!");
    expect(result.showWhy).toBe(true);
    expect(result.whyText).toBe(task.rightWhy);
    expect(result.nextWrongAttempts).toBe(0);
    expect(result.label).not.toMatch(/[✓✕]/);
  });

  it("withholds Kenapa? on wrong attempt #1 and unlocks non-spoiling hint on #2+", () => {
    const task = S2_TASKS.find((item) => item.correctBandId === "pemeriksaan")!;

    const firstMiss = evaluateTaskPlacement(task.id, "pengumpulan", 0);
    expect(firstMiss.isCorrect).toBe(false);
    expect(firstMiss.label).toBe("Belum tepat.");
    expect(firstMiss.showWhy).toBe(false);
    expect(firstMiss.nextWrongAttempts).toBe(1);
    expect(firstMiss.label).not.toMatch(/[✓✕]/);

    const secondMiss = evaluateTaskPlacement(
      task.id,
      "penyebarluasan",
      firstMiss.nextWrongAttempts
    );
    expect(secondMiss.isCorrect).toBe(false);
    expect(secondMiss.label).toBe("Belum tepat.");
    expect(secondMiss.showWhy).toBe(true);
    expect(secondMiss.whyText).toBe(task.wrongHint);
    expect(secondMiss.nextWrongAttempts).toBe(2);
    // Must not spoil the target band name directly
    expect(secondMiss.whyText.toLowerCase()).not.toContain("pemeriksaan");
    expect(secondMiss.whyText.toLowerCase()).not.toContain("fase 5");
    expect(secondMiss.whyText.toLowerCase()).not.toContain("fase 6");
  });

  it("tracks completion only when all 4 tasks are placed", () => {
    expect(allTasksPlaced({})).toBe(false);
    expect(
      allTasksPlaced({
        [S2_TASKS[0].id]: S2_TASKS[0].correctBandId,
        [S2_TASKS[1].id]: S2_TASKS[1].correctBandId,
      })
    ).toBe(false);
    const allPlaced = Object.fromEntries(
      S2_TASKS.map((task) => [task.id, task.correctBandId])
    );
    expect(allTasksPlaced(allPlaced)).toBe(true);
  });
});

describe("S3 & S4 explicit_commit checks", () => {
  it("uses deterministic non-index-0 correct answers", () => {
    const s3CorrectIndex = S3_QUESTION.options.findIndex(
      (opt) => opt.id === S3_QUESTION.correctOptionId
    );
    const s4CorrectIndex = S4_QUESTION.options.findIndex(
      (opt) => opt.id === S4_QUESTION.correctOptionId
    );

    expect(s3CorrectIndex).toBeGreaterThan(0);
    expect(s4CorrectIndex).toBeGreaterThan(0);
    expect(S3_QUESTION.options).toHaveLength(4);
    expect(S4_QUESTION.options).toHaveLength(4);
  });

  it("evaluates S3 with delayed Kenapa? and no spoilers on wrong attempts", () => {
    const wrongOption = S3_QUESTION.options.find(
      (opt) => opt.id !== S3_QUESTION.correctOptionId
    )!;

    const miss1 = evaluateExplicitQuestion(S3_QUESTION, wrongOption.id, 0);
    expect(miss1.isCorrect).toBe(false);
    expect(miss1.label).toBe("Belum tepat.");
    expect(miss1.showWhy).toBe(false);
    expect(miss1.nextWrongAttempts).toBe(1);

    const miss2 = evaluateExplicitQuestion(
      S3_QUESTION,
      wrongOption.id,
      miss1.nextWrongAttempts
    );
    expect(miss2.isCorrect).toBe(false);
    expect(miss2.label).toBe("Belum tepat.");
    expect(miss2.showWhy).toBe(true);
    expect(miss2.whyText).toBe(wrongOption.whyText);

    const hit = evaluateExplicitQuestion(
      S3_QUESTION,
      S3_QUESTION.correctOptionId,
      miss2.nextWrongAttempts
    );
    expect(hit.isCorrect).toBe(true);
    expect(hit.label).toBe("Tepat!");
    expect(hit.showWhy).toBe(true);
    expect(hit.whyText).toBe(S3_QUESTION.rightWhy);
  });

  it("evaluates S4 closing phase as Fase 8: Evaluasi with non-spoiling wrong hints", () => {
    const correctOption = S4_QUESTION.options.find(
      (opt) => opt.id === S4_QUESTION.correctOptionId
    )!;
    expect(correctOption.label).toContain("Fase 8: Evaluasi");

    for (const opt of S4_QUESTION.options) {
      if (opt.id !== S4_QUESTION.correctOptionId) {
        expect(opt.whyText.toLowerCase()).not.toContain("fase 8");
        expect(opt.whyText.toLowerCase()).not.toContain("evaluasi");
      }
    }

    const miss1 = evaluateExplicitQuestion(
      S4_QUESTION,
      S4_QUESTION.options[0].id,
      0
    );
    expect(miss1.isCorrect).toBe(false);
    expect(miss1.showWhy).toBe(false);

    const miss2 = evaluateExplicitQuestion(
      S4_QUESTION,
      S4_QUESTION.options[0].id,
      miss1.nextWrongAttempts
    );
    expect(miss2.isCorrect).toBe(false);
    expect(miss2.showWhy).toBe(true);
  });
});

describe("Summary card copy invariants", () => {
  it("matches official concept title and omits forbidden separators or badges", () => {
    expect(SUMMARY_CARD.conceptTitle).toBe(
      "Peta Besar Proses Bisnis Statistik (GSBPM)"
    );
    expect(SUMMARY_CARD.ruleText).toBe(
      "Delapan fase GSBPM memetakan perjalanan data dari identifikasi kebutuhan hingga evaluasi dan selaras dengan empat tahapan Satu Data Indonesia."
    );
    expect(SUMMARY_CARD.conceptTitle).not.toContain("·");
    expect(SUMMARY_CARD.ruleText).not.toContain("·");
    expect(SUMMARY_CARD.conceptNote).not.toContain("·");
    expect(SUMMARY_CARD.conceptNote).not.toMatch(/Selesai|Progres tersimpan|Kartu Saku/i);
  });
});
