import { describe, expect, it } from "vitest";
import {
  SCREEN1_BASELINE_MAX,
  SCREEN1_BASELINE_MIN,
  SCREEN1_BASELINE_START,
  SCREEN1_CHART_MAX,
  SCREEN1_DATA,
  SCREEN1_META,
  SCREEN1_SNAP_BASELINES,
  SCREEN2_CHARTS,
  SCREEN2_QUESTION,
  SCREEN2_REASONS,
  evaluateScreen2,
  SCREEN3_CHART,
  SCREEN3_QUESTION,
  SCREEN4_CHART,
  SCREEN4_QUESTION,
  SUMMARY_CONTENT,
  TOTAL_INTERACTIVE_STEPS,
  clampBaseline,
  computeAxisTicks,
  computeBarHeightPercent,
  computeSummaryBarRect,
  computeVisualRatio,
  evaluateChoice,
  getScreen2Charts,
  getShuffledOptions,
  isScreen1Complete,
} from "./kelas-3-2";

describe("kelas-3-2 domain", () => {
  it("defines 4 interactive steps and the immunization Screen 1 dataset with year and source", () => {
    expect(TOTAL_INTERACTIVE_STEPS).toBe(4);
    expect(SCREEN1_BASELINE_MIN).toBe(0);
    expect(SCREEN1_BASELINE_MAX).toBe(90);
    expect(SCREEN1_BASELINE_START).toBe(90);
    expect(SCREEN1_SNAP_BASELINES).toEqual([90, 50, 0]);
    expect(SCREEN1_DATA.map((d) => [d.label, d.value])).toEqual([
      ["Sangir", 92],
      ["Sungai Pagu", 96],
    ]);
    expect(SCREEN1_META.year).toBeTruthy();
    expect(SCREEN1_META.source).toBeTruthy();
  });

  it("scales SummaryAxisSvg left-frame 92% and 96% bars accurately across the 46px span", () => {
    const bar92 = computeSummaryBarRect(92, 90, 100, 114, 68);
    const bar96 = computeSummaryBarRect(96, 90, 100, 114, 68);

    expect(bar92.height).toBeCloseTo(9.2, 4);
    expect(bar92.y).toBeCloseTo(104.8, 4);
    expect(bar96.height).toBeCloseTo(27.6, 4);
    expect(bar96.y).toBeCloseTo(86.4, 4);
    expect(bar96.height / bar92.height).toBeCloseTo(3, 4);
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

  it("configures Screen 2 side-by-side charts with topic title, year, source, and deterministic shuffling", () => {
    expect(SCREEN2_CHARTS).toHaveLength(2);
    const [chartA, chartB] = SCREEN2_CHARTS;
    expect(chartA.baseline).toBe(80);
    expect(chartB.baseline).toBe(0);
    expect(chartA.topicTitle).toBeTruthy();
    expect(chartA.year).toBeTruthy();
    expect(chartA.source).toBeTruthy();
    expect(chartB.topicTitle).toBe(chartA.topicTitle);
    expect(chartA.bars.map((b) => [b.label, b.value])).toEqual(
      chartB.bars.map((b) => [b.label, b.value])
    );
    expect(chartA.bars.map((b) => b.value)).toEqual([82, 86]);
    expect(SCREEN2_QUESTION.correctOptionId).toBe(chartB.id);

    const seenFirstIds = new Set([0, 1, 2, 3].map((seed) => getScreen2Charts(seed)[0]?.id));
    expect(seenFirstIds.size).toBe(2);
  });

  it("configures Screen 3 truncated chart with plain wording and weaker distractors", () => {
    expect(SCREEN3_CHART.baseline).toBe(80);
    expect(SCREEN3_CHART.year).toBeTruthy();
    expect(SCREEN3_CHART.source).toBeTruthy();
    expect(SCREEN3_CHART.bars.map((b) => b.value)).toEqual([82, 86]);
    expect(SCREEN3_QUESTION.rightWhy).not.toContain("poin persen");

    const labels = SCREEN3_QUESTION.options.map((opt) => opt.label.toLowerCase());
    expect(labels.some((l) => l.includes("hilang dari tabel"))).toBe(false);
    expect(labels.some((l) => l.includes("nilai 0"))).toBe(false);

    const correctOption = SCREEN3_QUESTION.options.find(
      (opt) => opt.id === SCREEN3_QUESTION.correctOptionId
    );
    expect(correctOption?.label).toBe(
      "Mengira Sungai Pagu jauh mengungguli Sangir"
    );
  });

  it("configures Screen 4 as a non-percentage variant with an honest-chart decoy distractor", () => {
    expect(SCREEN4_CHART.unit.trim()).not.toBe("%");
    expect(SCREEN4_CHART.baseline).toBeGreaterThan(0);
    expect(SCREEN4_CHART.year).toBeTruthy();
    expect(SCREEN4_CHART.source).toBeTruthy();
    expect(
      computeVisualRatio(SCREEN4_CHART.bars, SCREEN4_CHART.baseline, SCREEN4_CHART.max)
    ).toBeGreaterThanOrEqual(3);

    const hasHonestChartDecoy = SCREEN4_QUESTION.options.some(
      (opt) =>
        opt.id !== SCREEN4_QUESTION.correctOptionId &&
        opt.label.toLowerCase().includes("sudah jujur")
    );
    expect(hasHonestChartDecoy).toBe(true);

    const correctOption = SCREEN4_QUESTION.options.find(
      (opt) => opt.id === SCREEN4_QUESTION.correctOptionId
    );
    expect(correctOption?.label).toBe(
      "Mulai sumbu tegak dari 0 agar perbandingannya proporsional"
    );
  });

  it("shuffles S3/S4 options deterministically across seeds", () => {
    const orders = new Set(
      [0, 1, 2, 3].map((seed) =>
        getShuffledOptions(SCREEN3_QUESTION.options, 3203 + seed)
          .map((o) => o.id)
          .join(",")
      )
    );
    expect(orders.size).toBeGreaterThan(1);
  });

  it("shows option-specific diagnostic feedback immediately on wrong attempt #1 (including 2-option S2)", () => {
    const idle = evaluateChoice(SCREEN2_QUESTION, null, 0);
    expect(idle.status).toBe("idle");
    expect(idle.showWhy).toBe(false);

    const wrongFirstS2 = evaluateChoice(SCREEN2_QUESTION, "chart-a", 0);
    expect(wrongFirstS2.status).toBe("wrong");
    expect(wrongFirstS2.nextWrongAttempts).toBe(1);
    expect(wrongFirstS2.feedbackLabel).toBe("Belum tepat.");
    expect(wrongFirstS2.showWhy).toBe(true);
    expect(wrongFirstS2.whyText.length).toBeGreaterThan(10);

    const wrongS4OptA = evaluateChoice(SCREEN4_QUESTION, "already-honest", 0);
    const wrongS4OptB = evaluateChoice(SCREEN4_QUESTION, "tighter-ticks", 0);
    expect(wrongS4OptA.showWhy).toBe(true);
    expect(wrongS4OptB.showWhy).toBe(true);
    expect(wrongS4OptA.whyText).not.toBe(wrongS4OptB.whyText);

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

describe("kelas-3-2 screen 2 asks for the reason with the choice", () => {
  it("is right only with the honest chart and the right reason", () => {
    expect(evaluateScreen2("chart-b", "proportional", 0).status).toBe("right");
    expect(evaluateScreen2("chart-b", null, 0).status).toBe("idle");
    expect(evaluateScreen2("chart-a", "proportional", 0).status).toBe("wrong");
    for (const reason of SCREEN2_REASONS.filter((item) => item.whyWrong)) {
      const result = evaluateScreen2("chart-b", reason.id, 0);
      expect(result.status).toBe("wrong");
      expect(result.whyText).toBe(reason.whyWrong);
    }
  });
});
