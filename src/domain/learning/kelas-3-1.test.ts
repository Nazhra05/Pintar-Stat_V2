import { describe, expect, it } from "vitest";
import {
  BUDGET_ROWS,
  CHART_QUESTIONS,
  EXPLORER_CHARTS,
  KELAS_3_1_TOTAL_STEPS,
  computePieArcs,
  evaluateChartChoice,
  isExplorerComplete,
  recordExplorerVisit,
} from "./kelas-3-1";

describe("kelas-3-1 domain", () => {
  it("defines 4 active screens plus summary and 3 distinct chart explorer specs", () => {
    expect(KELAS_3_1_TOTAL_STEPS).toBe(4);
    expect(EXPLORER_CHARTS.map((c) => c.kind)).toEqual(["bar", "line", "pie"]);

    const barChart = EXPLORER_CHARTS.find((c) => c.kind === "bar");
    const lineChart = EXPLORER_CHARTS.find((c) => c.kind === "line");
    const pieChart = EXPLORER_CHARTS.find((c) => c.kind === "pie");

    expect(barChart?.points).toHaveLength(7);
    expect(lineChart?.points).toHaveLength(12);
    expect(pieChart?.points.reduce((sum, p) => sum + p.value, 0)).toBe(100);
    expect(BUDGET_ROWS.reduce((sum, r) => sum + r.percent, 0)).toBe(100);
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

  it("evaluates wrong attempt #1 as locked without Kenapa, then reveals Kenapa at attempt #2+", () => {
    const first = evaluateChartChoice("trend", "bar", 0);
    expect(first.isRight).toBe(false);
    expect(first.attempts).toBe(1);
    expect(first.locked).toBe(true);
    expect(first.showWhy).toBe(false);
    expect(first.whyText).toBeUndefined();
    expect(first.feedbackLabel).toBe("Belum tepat.");

    const second = evaluateChartChoice("trend", "pie", first.attempts);
    expect(second.isRight).toBe(false);
    expect(second.attempts).toBe(2);
    expect(second.locked).toBe(true);
    expect(second.showWhy).toBe(true);
    expect(second.whyText).toBeTruthy();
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
