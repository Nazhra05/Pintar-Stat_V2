import { describe, expect, it } from "vitest";
import {
  SCREEN1_BASELINE_MAX,
  SCREEN1_BASELINE_MIN,
  SCREEN1_BASELINE_START,
  SCREEN1_CHART_MAX,
  SCREEN1_DATA,
  SCREEN1_SNAP_BASELINES,
  SCREEN2_CHARTS,
  SCREEN2_QUESTION,
  SCREEN3_CHART,
  SCREEN3_QUESTION,
  SCREEN4_CHART,
  SCREEN4_QUESTION,
  SUMMARY_CONTENT,
  TOTAL_INTERACTIVE_STEPS,
  clampBaseline,
  computeAxisTicks,
  computeBarHeightPercent,
  computeVisualRatio,
  evaluateChoice,
  isScreen1Complete,
} from "./kelas-3-2";

describe("kelas-3-2 domain", () => {
  it("defines 4 interactive steps and the immunization Screen 1 dataset", () => {
    expect(TOTAL_INTERACTIVE_STEPS).toBe(4);
    expect(SCREEN1_BASELINE_MIN).toBe(0);
    expect(SCREEN1_BASELINE_MAX).toBe(90);
    expect(SCREEN1_BASELINE_START).toBe(90);
    expect(SCREEN1_SNAP_BASELINES).toEqual([90, 50, 0]);
    expect(SCREEN1_DATA.map((d) => [d.label, d.value])).toEqual([
      ["Sangir", 92],
      ["Sungai Pagu", 96],
    ]);
  });

  it("clamps baseline safely into [0, 90]", () => {
    expect(clampBaseline(-12)).toBe(0);
    expect(clampBaseline(0)).toBe(0);
    expect(clampBaseline(45.6)).toBe(46);
    expect(clampBaseline(95)).toBe(90);
    expect(clampBaseline(Number.NaN)).toBe(90);
  });

  it("shows 3x visual distortion at baseline 90% and proportional bars at 0%", () => {
    const sangirAt90 = computeBarHeightPercent(92, 90, SCREEN1_CHART_MAX);
    const sungaiPaguAt90 = computeBarHeightPercent(96, 90, SCREEN1_CHART_MAX);
    expect(sangirAt90).toBeCloseTo(20, 4);
    expect(sungaiPaguAt90).toBeCloseTo(60, 4);
    expect(computeVisualRatio(SCREEN1_DATA, 90, SCREEN1_CHART_MAX)).toBeCloseTo(3, 2);

    const sangirAt0 = computeBarHeightPercent(92, 0, SCREEN1_CHART_MAX);
    const sungaiPaguAt0 = computeBarHeightPercent(96, 0, SCREEN1_CHART_MAX);
    expect(sangirAt0).toBeCloseTo(92, 4);
    expect(sungaiPaguAt0).toBeCloseTo(96, 4);
    expect(computeVisualRatio(SCREEN1_DATA, 0, SCREEN1_CHART_MAX)).toBeCloseTo(1.04, 2);
  });

  it("guards bar height calculation against out-of-range values", () => {
    expect(computeBarHeightPercent(80, 90, 100)).toBe(0);
    expect(computeBarHeightPercent(120, 0, 100)).toBe(100);
    expect(computeBarHeightPercent(50, 100, 100)).toBe(0);
  });

  it("builds ascending integer Y-axis ticks for the live stretcher", () => {
    expect(computeAxisTicks(90, 100)).toEqual([90, 95, 100]);
    expect(computeAxisTicks(50, 100)).toEqual([50, 75, 100]);
    expect(computeAxisTicks(0, 100)).toEqual([0, 25, 50, 75, 100]);
  });

  it("unlocks Screen 1 only when baseline reaches 0%", () => {
    expect(isScreen1Complete(90)).toBe(false);
    expect(isScreen1Complete(50)).toBe(false);
    expect(isScreen1Complete(1)).toBe(false);
    expect(isScreen1Complete(0)).toBe(true);
    expect(isScreen1Complete(-5)).toBe(true);
  });

  it("configures Screen 2 side-by-side charts with identical 82% and 86% values", () => {
    expect(SCREEN2_CHARTS).toHaveLength(2);
    const [chartA, chartB] = SCREEN2_CHARTS;
    expect(chartA.baseline).toBe(80);
    expect(chartB.baseline).toBe(0);
    expect(chartA.bars.map((b) => [b.label, b.value])).toEqual(
      chartB.bars.map((b) => [b.label, b.value])
    );
    expect(chartA.bars.map((b) => b.value)).toEqual([82, 86]);
    expect(SCREEN2_QUESTION.correctOptionId).toBe(chartB.id);
  });

  it("configures Screen 3 truncated chart and misled-leader question", () => {
    expect(SCREEN3_CHART.baseline).toBe(80);
    expect(SCREEN3_CHART.bars.map((b) => b.value)).toEqual([82, 86]);
    const correctOption = SCREEN3_QUESTION.options.find(
      (opt) => opt.id === SCREEN3_QUESTION.correctOptionId
    );
    expect(correctOption?.label).toBe(
      "Mengira perbedaan antar kecamatan sangat jauh padahal tipis"
    );
  });

  it("configures Screen 4 graduation rate transfer case", () => {
    expect(SCREEN4_CHART.baseline).toBe(94);
    expect(SCREEN4_CHART.bars.map((b) => b.value)).toEqual([95, 98]);
    expect(computeVisualRatio(SCREEN4_CHART.bars, 94, SCREEN4_CHART.max)).toBeCloseTo(4, 2);
    const correctOption = SCREEN4_QUESTION.options.find(
      (opt) => opt.id === SCREEN4_QUESTION.correctOptionId
    );
    expect(correctOption?.label).toBe(
      "Mulai sumbu tegak dari 0 agar perbandingannya proporsional"
    );
  });

  it("applies explicit_commit evaluation physics with delayed Kenapa? on wrong attempt #2+", () => {
    const idle = evaluateChoice(SCREEN2_QUESTION, null, 0);
    expect(idle.status).toBe("idle");
    expect(idle.showWhy).toBe(false);

    const wrongFirst = evaluateChoice(SCREEN2_QUESTION, "chart-a", 0);
    expect(wrongFirst.status).toBe("wrong");
    expect(wrongFirst.nextWrongAttempts).toBe(1);
    expect(wrongFirst.feedbackLabel).toBe("Belum tepat.");
    expect(wrongFirst.showWhy).toBe(false);

    const wrongSecond = evaluateChoice(SCREEN2_QUESTION, "chart-a", wrongFirst.nextWrongAttempts);
    expect(wrongSecond.status).toBe("wrong");
    expect(wrongSecond.nextWrongAttempts).toBe(2);
    expect(wrongSecond.feedbackLabel).toBe("Belum tepat.");
    expect(wrongSecond.showWhy).toBe(true);
    expect(wrongSecond.whyText.length).toBeGreaterThan(10);

    const right = evaluateChoice(SCREEN2_QUESTION, "chart-b", 1);
    expect(right.status).toBe("right");
    expect(right.feedbackLabel).toBe("Tepat!");
    expect(right.showWhy).toBe(true);
    expect(right.whyText.length).toBeGreaterThan(10);
  });

  it("provides clean summary content with the official concept title and no forbidden tokens", () => {
    expect(SUMMARY_CONTENT.conceptTitle).toBe("Sumbu dan Interpretasi Grafik");
    const combined = `${SUMMARY_CONTENT.conceptTitle} ${SUMMARY_CONTENT.ruleText} ${SUMMARY_CONTENT.conceptNote}`;
    expect(combined).not.toMatch(/[·✓✕]/);
    expect(combined).not.toMatch(/Selesai|Kartu Saku|Progres tersimpan/i);
  });
});
