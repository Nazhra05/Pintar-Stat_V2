import { describe, expect, it } from "vitest";
import {
  CHANGE_CASES,
  POSYANDU_ROWS,
  VERDICTS,
  computePercentChange,
  evaluateS1Pick,
  formatSignedPercent,
  judgeVerdict,
} from "./kelas-7-1";

describe("kelas-7-1 domain logic", () => {
  it("has a jump that cannot be missed and a quieter one of about 30%", () => {
    const changes = POSYANDU_ROWS.filter((r) => r.isUnusual).map((r) =>
      formatSignedPercent(computePercentChange(r.y2025, r.y2026))
    );
    expect(changes).toEqual(["+909,2%", "+30,2%"]);
    for (const row of POSYANDU_ROWS.filter((r) => !r.isUnusual)) {
      expect(Math.abs(computePercentChange(row.y2025, row.y2026))).toBeLessThanOrEqual(9);
    }
  });

  it("completes the first screen only when both changes are found", () => {
    const miss = evaluateS1Pick("sangir", []);
    expect(miss.isCorrect).toBe(false);
    expect(miss.whyText).toContain("+5,1%");
    expect(miss.whyText).not.toContain("Batang Hari");

    const first = evaluateS1Pick("sangir-jujuan", miss.found);
    expect(first.isComplete).toBe(false);
    expect(evaluateS1Pick("sangir-jujuan", first.found).isComplete).toBe(false);
    expect(evaluateS1Pick("sangir-batang-hari", first.found).isComplete).toBe(true);
  });

  it("asks for all three verdicts across the cases and explains each wrong one", () => {
    expect(new Set(CHANGE_CASES.map((c) => c.answer))).toEqual(
      new Set(["wajar", "tanyakan", "bukti"])
    );
    for (const item of CHANGE_CASES) {
      for (const verdict of VERDICTS) {
        const result = judgeVerdict(item.id, verdict.id);
        expect(result.isCorrect).toBe(verdict.id === item.answer);
        expect(result.whyText).not.toBe("");
      }
    }
  });
});
