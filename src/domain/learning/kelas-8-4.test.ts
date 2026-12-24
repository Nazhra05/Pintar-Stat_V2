import { describe, expect, it } from "vitest";
import {
  CASE_QUESTIONS,
  CASE_TABLE,
  GSBPM_BANDS,
  GSBPM_TOTAL_PHASES,
  TOTAL_STEPS,
  S2_TASKS,
  S3_QUESTION,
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
  it("defines 7 interactive screens before the summary card", () => {
    expect(TOTAL_STEPS).toBe(7);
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

  it("gives the hint of a mistake at once, without naming the stage", () => {
    for (const task of S2_TASKS) {
      const wrong = GSBPM_BANDS.find((band) => band.id !== task.correctBandId)!;
      const miss = evaluateTaskPlacement(task.id, wrong.id, 0);
      expect(miss.isCorrect).toBe(false);
      expect(miss.showWhy).toBe(true);
      expect(miss.whyText).toBe(task.wrongHint);
      expect(miss.whyText.toLowerCase()).not.toContain(task.correctBandId);
    }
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

describe("the evaluation question and the last case (K8-5)", () => {
  const questions = [S3_QUESTION, ...CASE_QUESTIONS];

  it("never has the right answer first, and explains every mistake", () => {
    for (const question of questions) {
      const right = question.options.findIndex((option) => option.id === question.correctOptionId);
      expect(right, question.prompt).toBeGreaterThan(0);
      for (const option of question.options) {
        const result = evaluateExplicitQuestion(question, option.id, 0);
        expect(result.isCorrect).toBe(option.id === question.correctOptionId);
        expect(result.showWhy).toBe(true);
        expect(result.whyText.length, option.id).toBeGreaterThan(10);
      }
    }
  });

  it("asks about the only row of the table that changes strongly", () => {
    const number = (cell: string) => Number(cell.replace(/\./g, ""));
    const jumps = CASE_TABLE.rows.filter(([, before, after]) => {
      const ratio = number(after) / number(before);
      return ratio > 1.3 || ratio < 0.7;
    });
    expect(jumps.map(([name]) => name)).toEqual(["Pauh Duo"]);
    expect(CASE_QUESTIONS[1].correctOptionId).toBe("pauh-duo");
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
