import { describe, expect, it } from "vitest";
import {
  BUDGET_META,
  BUDGET_ROWS,
  CHART_QUESTIONS,
  CLASSROOM_DATA,
  EXPLORER_CHARTS,
  KELAS_3_1_TOTAL_STEPS,
  computePieArcs,
  evaluateChartChoice,
  getChartChoiceOptions,
  isExplorerComplete,
  recordExplorerVisit,
} from "./kelas-3-1";

describe("kelas-3-1 domain", () => {
  it("defines 4 active screens plus summary and 3 distinct chart explorer specs with year and source", () => {
    expect(KELAS_3_1_TOTAL_STEPS).toBe(4);
    expect(EXPLORER_CHARTS.map((c) => c.kind)).toEqual(["bar", "line", "pie"]);

    for (const chart of EXPLORER_CHARTS) {
      expect(chart.year).toBeTruthy();
      expect(chart.source).toBeTruthy();
    }
    expect(BUDGET_META.year).toBeTruthy();
    expect(BUDGET_META.source).toBeTruthy();

    const barChart = EXPLORER_CHARTS.find((c) => c.kind === "bar");
    const lineChart = EXPLORER_CHARTS.find((c) => c.kind === "line");
    const pieChart = EXPLORER_CHARTS.find((c) => c.kind === "pie");

    expect(barChart?.points).toHaveLength(7);
    expect(lineChart?.points).toHaveLength(12);
    expect(pieChart?.points.reduce((sum, p) => sum + p.value, 0)).toBe(100);
    expect(BUDGET_ROWS.reduce((sum, r) => sum + r.percent, 0)).toBe(100);
  });

  it("gives every case data that any chart can draw", () => {
    for (const question of CHART_QUESTIONS) {
      expect(question.chart.points.length).toBeGreaterThan(2);
    }
    expect(CHART_QUESTIONS[0].chart.points).toHaveLength(12);
  });

  it("has a case where the wording alone does not decide: years in the data, one year asked", () => {
    const regions = CHART_QUESTIONS[1];
    expect(CLASSROOM_DATA.years).toHaveLength(3);
    expect(regions.prompt).toContain("tiga tahun");
    expect(regions.chart.points.map((p) => p.value)).toEqual(CLASSROOM_DATA.rows.map((r) => r.values[2]));
  });

  it("says that bars also work for three shares", () => {
    const budget = CHART_QUESTIONS[2];
    expect(budget.wrongWhy.bar).toContain("bisa dipakai");
    expect(budget.rightWhy).toContain("Batang juga bisa");
  });

  it("removes verbatim S1 caption keyword leaks from S2-S4 question prompts", () => {
    const trendPrompt = CHART_QUESTIONS.find((q) => q.id === "trend")?.prompt.toLowerCase() ?? "";
    expect(trendPrompt).not.toContain("naik atau turun");
    expect(trendPrompt).not.toContain("dari waktu ke waktu");

    const regionsPrompt = CHART_QUESTIONS.find((q) => q.id === "regions")?.prompt.toLowerCase() ?? "";
    expect(regionsPrompt).not.toContain("membandingkan");
    expect(regionsPrompt).not.toContain("antar wilayah");

    const budgetPrompt = CHART_QUESTIONS.find((q) => q.id === "budget")?.prompt.toLowerCase() ?? "";
    expect(budgetPrompt).not.toContain("porsi");
    expect(budgetPrompt).not.toContain("keseluruhan 100%");
  });

  it("shuffles chart choice options deterministically without keeping a single fixed order", () => {
    const trendOpts = getChartChoiceOptions("trend", 0).map((o) => o.kind);
    const regionsOpts = getChartChoiceOptions("regions", 0).map((o) => o.kind);
    const budgetOpts = getChartChoiceOptions("budget", 0).map((o) => o.kind);

    expect([...trendOpts].sort()).toEqual(["bar", "line", "pie"]);
    expect([...regionsOpts].sort()).toEqual(["bar", "line", "pie"]);
    expect([...budgetOpts].sort()).toEqual(["bar", "line", "pie"]);

    const uniqueOrders = new Set([
      trendOpts.join(","),
      regionsOpts.join(","),
      budgetOpts.join(","),
    ]);
    expect(uniqueOrders.size).toBeGreaterThan(1);
  });

  it("tracks visited chart types uniquely and unlocks only when all 3 are tried", () => {
    let visited = recordExplorerVisit([], "bar");
    expect(visited).toEqual(["bar"]);
    expect(isExplorerComplete(visited)).toBe(false);

    visited = recordExplorerVisit(visited, "bar");
    expect(visited).toEqual(["bar"]);
    expect(isExplorerComplete(visited)).toBe(false);

    visited = recordExplorerVisit(visited, "line");
    expect(visited).toEqual(["bar", "line"]);
    expect(isExplorerComplete(visited)).toBe(false);

    visited = recordExplorerVisit(visited, "pie");
    expect(visited).toEqual(["bar", "line", "pie"]);
    expect(isExplorerComplete(visited)).toBe(true);
  });

  it("shows option-specific diagnostic feedback immediately on wrong attempt #1", () => {
    const first = evaluateChartChoice("trend", "bar", 0);
    expect(first.isRight).toBe(false);
    expect(first.attempts).toBe(1);
    expect(first.locked).toBe(true);
    expect(first.showWhy).toBe(true);
    expect(first.whyText).toBeTruthy();
    expect(first.feedbackLabel).toBe("Belum tepat.");
    expect(first.whyText?.toLowerCase()).not.toContain("grafik garis");

    const second = evaluateChartChoice("trend", "pie", first.attempts);
    expect(second.isRight).toBe(false);
    expect(second.attempts).toBe(2);
    expect(second.locked).toBe(true);
    expect(second.showWhy).toBe(true);
    expect(second.whyText).toBeTruthy();
    expect(second.whyText).not.toBe(first.whyText);
    expect(second.whyText?.toLowerCase()).not.toContain("grafik garis");
  });

  it("evaluates right choices immediately with Soft Emerald feedback and explanation", () => {
    expect(CHART_QUESTIONS.map((q) => q.correct)).toEqual(["line", "bar", "pie"]);

    const trendRight = evaluateChartChoice("trend", "line", 0);
    expect(trendRight.isRight).toBe(true);
    expect(trendRight.showWhy).toBe(true);
    expect(trendRight.feedbackLabel).toBe("Tepat!");
    expect(trendRight.whyText).toBeTruthy();

    const regionsRight = evaluateChartChoice("regions", "bar", 1);
    expect(regionsRight.isRight).toBe(true);
    expect(regionsRight.showWhy).toBe(true);
    expect(regionsRight.feedbackLabel).toBe("Tepat!");

    const budgetRight = evaluateChartChoice("budget", "pie", 0);
    expect(budgetRight.isRight).toBe(true);
    expect(budgetRight.showWhy).toBe(true);
    expect(budgetRight.feedbackLabel).toBe("Tepat!");
  });

  it("never spoils the answer in wrong-choice consequences across all questions", () => {
    const answerLabels = {
      bar: "grafik batang",
      line: "grafik garis",
      pie: "grafik lingkaran",
    } as const;

    for (const question of CHART_QUESTIONS) {
      for (const wrongKind of Object.keys(question.wrongWhy) as Array<keyof typeof answerLabels>) {
        const result = evaluateChartChoice(question.id, wrongKind, 1);
        expect(result.showWhy).toBe(true);
        expect(result.whyText?.toLowerCase()).not.toContain(answerLabels[question.correct]);
      }
    }
  });

  it("computes contiguous pie arc spans covering 0 to 360 degrees", () => {
    const arcs = computePieArcs(BUDGET_ROWS.map((r) => ({ label: r.label, value: r.percent })));
    expect(arcs).toHaveLength(3);
    expect(arcs[0]?.startAngle).toBeCloseTo(0);
    expect(arcs[0]?.endAngle).toBeCloseTo(198);
    expect(arcs[1]?.startAngle).toBeCloseTo(198);
    expect(arcs[1]?.endAngle).toBeCloseTo(306);
    expect(arcs[2]?.startAngle).toBeCloseTo(306);
    expect(arcs[2]?.endAngle).toBeCloseTo(360);
  });
});
