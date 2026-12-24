import { describe, expect, it } from "vitest";
import {
  POSYANDU_ROWS,
  SD_ROWS,
  SPLIT_CHOICE_OPTIONS,
  evaluateStep11Screen1,
  evaluateStep11Screen2,
  evaluateStep11Screen3,
  projectPosyanduTable,
  projectSdTable,
  projectSplitChart,
} from "@/domain/learning/kelas-1-1";
import { shuffled } from "@/domain/learning/practice-queue";

describe("Langkah 1.1 domain logic", () => {
  it("projects SD table before and after cleaning text cells", () => {
    const before = projectSdTable(false);
    expect(before.total).toBe(68);
    expect(before.rows).toHaveLength(6);
    expect(before.barCount).toBe(3);

    const after = projectSdTable(true);
    expect(after.total).toBe(125);
    expect(after.barCount).toBe(6);
    expect(after.header).toBe("Jumlah SD negeri (unit)");
    expect(SD_ROWS).toHaveLength(6);
  });

  it("evaluates Screen 1 cell detection without spoiling exact answers on error", () => {
    const pass = evaluateStep11Screen1([
      "sangir",
      "sangir-jujuan",
      "sangir-batang-hari",
    ]);
    expect(pass.correct).toBe(true);
    expect(pass.whyText.length).toBeGreaterThan(10);

    const wrongPureNumber = evaluateStep11Screen1([
      "sangir",
      "sangir-jujuan",
      "sangir-batang-hari",
      "sangir-balai-janggo",
    ]);
    expect(wrongPureNumber.correct).toBe(false);
    expect(wrongPureNumber.whyText).toMatch(/angka/i);

    const wrongMissing = evaluateStep11Screen1(["sangir"]);
    expect(wrongMissing.correct).toBe(false);
    expect(wrongMissing.whyText).toMatch(/terlewat|dilewati|belum lengkap/i);
  });

  it("evaluates Screen 2 combined row rewrite and projects split chart", () => {
    expect(evaluateStep11Screen2("split").correct).toBe(true);
    expect(evaluateStep11Screen2("keep").correct).toBe(false);
    expect(evaluateStep11Screen2("inline").correct).toBe(false);
    expect(evaluateStep11Screen2("inline").whyText).toMatch(/94/);

    const beforeSplit = projectSplitChart(null);
    expect(beforeSplit.bars).toHaveLength(6);
    expect(beforeSplit.total).toBe(125);

    const afterSplit = projectSplitChart("split");
    expect(afterSplit.bars).toHaveLength(7);
    expect(afterSplit.total).toBe(125);
    expect(afterSplit.bars.find((b) => b.id === "pauh-duo")?.value).toBe(13);
    expect(afterSplit.bars.find((b) => b.id === "kpgd")?.value).toBe(18);

    // A wrong choice is drawn too: the mixed cell drops out of the total.
    const inline = projectSplitChart("inline");
    expect(inline.total).toBe(94);
    expect(projectSplitChart("keep").total).toBe(125);
  });

  it("evaluates Screen 3 health transfer detection and projects totals", () => {
    expect(POSYANDU_ROWS).toHaveLength(5);
    expect(projectPosyanduTable(false).total).toBe(25);
    expect(projectPosyanduTable(true).total).toBe(42);

    const pass = evaluateStep11Screen3(["sungai-pagu", "pauh-duo"]);
    expect(pass.correct).toBe(true);

    const wrongPure = evaluateStep11Screen3(["sungai-pagu", "pauh-duo", "sangir"]);
    expect(wrongPure.correct).toBe(false);

    const wrongMissed = evaluateStep11Screen3(["sungai-pagu"]);
    expect(wrongMissed.correct).toBe(false);
    expect(wrongMissed.whyText.length).toBeGreaterThan(10);
    expect(wrongMissed.whyText).not.toMatch(/pauh duo/i);
  });

  it("provides diagnostic first-miss feedback for all Screen 2 choices and supports deterministic shuffling", () => {
    expect(SPLIT_CHOICE_OPTIONS).toHaveLength(3);
    for (const opt of SPLIT_CHOICE_OPTIONS) {
      const res = evaluateStep11Screen2(opt.id);
      expect(res.whyText.length).toBeGreaterThan(10);
    }
    const order = shuffled(SPLIT_CHOICE_OPTIONS, () => 0.25);
    expect(order).toHaveLength(3);
  });
});
