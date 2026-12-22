import { describe, expect, it } from "vitest";
import {
  CODE_BUCKETS,
  DISCOVERY_BARS,
  DISCOVERY_CHOICES,
  DISCOVERY_REVEAL_TOTAL,
  MATCHER_BASELINE_ROWS,
  MATCHER_ENTRIES,
  MISLED_CHOICES,
  MISLED_CORRECT_ID,
  TRANSFER_CHOICES,
  TRANSFER_CORRECT_ID,
  TRANSFER_RAW_ROWS,
  computeLiveChartRows,
  evaluateExplicitChoice,
  evaluateMatcherDrop,
  isMatcherComplete,
} from "./kelas-1-3";

describe("kelas-1-3 data integrity", () => {
  it("models three fragmented Sangir rows totaling 47 alongside Sungai Pagu 32", () => {
    const labels = DISCOVERY_BARS.map((row) => row.label);
    expect(labels).toEqual(["Sangir", "Kec. Sangir", "SANGIR", "Sungai Pagu"]);

    const sangirSum = DISCOVERY_BARS.filter((row) => row.group === "sangir").reduce(
      (sum, row) => sum + row.value,
      0
    );
    const sungaiPagu = DISCOVERY_BARS.find((row) => row.label === "Sungai Pagu")?.value;

    expect(sangirSum).toBe(47);
    expect(DISCOVERY_REVEAL_TOTAL).toBe(47);
    expect(sungaiPagu).toBe(32);
    expect(sangirSum).toBeGreaterThan(sungaiPagu ?? 0);
    expect(DISCOVERY_CHOICES).toHaveLength(3);
  });

  it("defines official Solok Selatan code buckets and five matcher entries", () => {
    expect(CODE_BUCKETS.map((b) => b.code)).toEqual([
      "13.11.01",
      "13.11.03",
      "13.11.04",
      "13.11.06",
    ]);

    expect(MATCHER_ENTRIES).toHaveLength(5);
    expect(MATCHER_BASELINE_ROWS.map((r) => [r.code, r.value])).toEqual([
      ["13.11.01", 18],
      ["13.11.02", 32],
    ]);

    const entryCodes = new Set(MATCHER_ENTRIES.map((e) => e.targetCode));
    const bucketCodes = new Set(CODE_BUCKETS.map((b) => b.code));
    for (const code of entryCodes) {
      expect(bucketCodes.has(code)).toBe(true);
    }
  });

  it("defines three choices for consequence and transfer screens with valid answer IDs", () => {
    expect(MISLED_CHOICES).toHaveLength(3);
    expect(MISLED_CHOICES.some((c) => c.id === MISLED_CORRECT_ID)).toBe(true);

    expect(TRANSFER_RAW_ROWS).toHaveLength(3);
    expect(TRANSFER_CHOICES).toHaveLength(3);
    expect(TRANSFER_CHOICES.some((c) => c.id === TRANSFER_CORRECT_ID)).toBe(true);
  });
});

describe("computeLiveChartRows", () => {
  it("starts with baseline Sangir 18 and Sungai Pagu 32", () => {
    const rows = computeLiveChartRows([]);
    const sangir = rows.find((r) => r.code === "13.11.01");
    const sungaiPagu = rows.find((r) => r.code === "13.11.02");

    expect(sangir?.value).toBe(18);
    expect(sungaiPagu?.value).toBe(32);
    expect(isMatcherComplete([])).toBe(false);
  });

  it("grows Sangir from 18 to 33 to 47 and overtakes Sungai Pagu immediately on first match", () => {
    const afterFirst = computeLiveChartRows(["sangir-upper"]);
    expect(afterFirst.find((r) => r.code === "13.11.01")?.value).toBe(33);
    expect(afterFirst.find((r) => r.code === "13.11.01")?.overtookBaseline).toBe(true);

    const afterSecond = computeLiveChartRows(["sangir-upper", "sangir-kec"]);
    expect(afterSecond.find((r) => r.code === "13.11.01")?.value).toBe(47);
  });

  it("computes final merged totals across all five entries", () => {
    const allIds = MATCHER_ENTRIES.map((e) => e.id);
    const rows = computeLiveChartRows(allIds);

    expect(rows.find((r) => r.code === "13.11.01")?.value).toBe(47);
    expect(rows.find((r) => r.code === "13.11.02")?.value).toBe(32);
    expect(rows.find((r) => r.code === "13.11.04")?.value).toBe(11);
    expect(rows.find((r) => r.code === "13.11.03")?.value).toBe(9);
    expect(rows.find((r) => r.code === "13.11.06")?.value).toBe(12);
    expect(isMatcherComplete(allIds)).toBe(true);
  });
});

describe("evaluateMatcherDrop", () => {
  it("accepts a correct bucket drop immediately with why text", () => {
    const result = evaluateMatcherDrop("kpgd-abbr", "13.11.03", {});
    expect(result.correct).toBe(true);
    expect(result.showWhy).toBe(true);
    expect(result.whyText).toBeTruthy();
  });

  it("hides why text on first miss for an item and reveals non-spoiling clue on second miss", () => {
    const firstMiss = evaluateMatcherDrop("kpgd-abbr", "13.11.01", {});
    expect(firstMiss.correct).toBe(false);
    expect(firstMiss.missCount).toBe(1);
    expect(firstMiss.showWhy).toBe(false);
    expect(firstMiss.whyText).toBeUndefined();

    const secondMiss = evaluateMatcherDrop("kpgd-abbr", "13.11.04", {
      "kpgd-abbr": 1,
    });
    expect(secondMiss.correct).toBe(false);
    expect(secondMiss.missCount).toBe(2);
    expect(secondMiss.showWhy).toBe(true);
    expect(secondMiss.whyText).toBeTruthy();
    expect(secondMiss.whyText).not.toContain("13.11.03");
  });
});

describe("evaluateExplicitChoice", () => {
  it("delays why text until the second wrong attempt and shows it when right", () => {
    const firstWrong = evaluateExplicitChoice("auto-merge", MISLED_CORRECT_ID, 0, "hint", "ok");
    expect(firstWrong).toEqual({
      status: "wrong",
      attempts: 1,
      showWhy: false,
      whyText: undefined,
    });

    const secondWrong = evaluateExplicitChoice("deleted", MISLED_CORRECT_ID, 1, "hint", "ok");
    expect(secondWrong).toEqual({
      status: "wrong",
      attempts: 2,
      showWhy: true,
      whyText: "hint",
    });

    const right = evaluateExplicitChoice(MISLED_CORRECT_ID, MISLED_CORRECT_ID, 2, "hint", "ok");
    expect(right).toEqual({
      status: "right",
      attempts: 3,
      showWhy: true,
      whyText: "ok",
    });
  });
});
