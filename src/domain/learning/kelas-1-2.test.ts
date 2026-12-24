import { describe, expect, it } from "vitest";
import {
  SCREEN_3_OPTIONS,
  evaluateStep12Screen1,
  evaluateStep12Screen2,
  evaluateStep12Screen3,
  evaluateStep12Screen4,
  evaluateStep12Screen5,
  projectPuskesmasChart,
  projectRoadChart,
  projectRoadUnitView,
} from "@/domain/learning/kelas-1-2";

describe("Langkah 1.2 domain logic", () => {
  it("accepts any prediction on Screen 1 and reveals the unit mismatch", () => {
    for (const id of ["short", "unit", "incomplete"] as const) {
      const res = evaluateStep12Screen1(id);
      expect(res.revealText).toMatch(/52,6/);
      expect(res.revealText).toMatch(/km|kilometer/i);
    }
  });

  it("evaluates Screen 2 road fix and updates total & chart scale", () => {
    expect(evaluateStep12Screen2("52600").correct).toBe(true);
    expect(evaluateStep12Screen2("52.6").correct).toBe(false);
    expect(evaluateStep12Screen2("5260").correct).toBe(false);

    const before = projectRoadChart(null);
    expect(before.total).toBeCloseTo(326652.6, 2);
    expect(before.rows.find((r) => r.id === "pauh-duo")?.value).toBeCloseTo(52.6, 2);

    const after = projectRoadChart("52600");
    expect(after.total).toBeCloseTo(379200, 2);
    expect(after.rows.find((r) => r.id === "pauh-duo")?.value).toBe(52600);
  });

  it("evaluates Screen 3 healthy trap where small km value must stay unchanged", () => {
    expect(SCREEN_3_OPTIONS.find((o) => o.id === "0.8")?.label).toBe("Tetap 0,8, tidak perlu diubah");
    expect(evaluateStep12Screen3("0.8").correct).toBe(true);
    expect(evaluateStep12Screen3("800").correct).toBe(false);
    const tinyWrong = evaluateStep12Screen3("0.0008");
    expect(tinyWrong.correct).toBe(false);
    expect(tinyWrong.whyText).not.toMatch(/grafik/i);
  });

  it("evaluates Screen 4 unit-change rule and preserves chart proportions without em dashes", () => {
    expect(evaluateStep12Screen4("all").correct).toBe(true);
    const headerOnly = evaluateStep12Screen4("header-only");
    expect(headerOnly.correct).toBe(false);
    expect(headerOnly.whyText).not.toContain("\u2014");
    expect(evaluateStep12Screen4("one-row").correct).toBe(false);

    const inM = projectRoadUnitView(null);
    const inKm = projectRoadUnitView("all");
    expect(inM.total).toBeCloseTo(379200, 2);
    expect(inKm.total).toBeCloseTo(379.2, 2);

    const ratioM = (inM.rows[0]?.value ?? 0) / inM.maxValue;
    const ratioKm = (inKm.rows[0]?.value ?? 0) / inKm.maxValue;
    expect(ratioM).toBeCloseTo(ratioKm, 6);
  });

  it("evaluates Screen 5 health transfer and rescales Puskesmas chart", () => {
    expect(evaluateStep12Screen5("0.85").correct).toBe(true);
    expect(evaluateStep12Screen5("850").correct).toBe(false);
    expect(evaluateStep12Screen5("850000").correct).toBe(false);

    const before = projectPuskesmasChart(null);
    expect(before.maxValue).toBe(850);

    const after = projectPuskesmasChart("0.85");
    expect(after.maxValue).toBeCloseTo(3.1, 2);
    expect(after.rows.find((r) => r.id === "pauh-duo")?.value).toBeCloseTo(0.85, 2);
  });

  it("draws a wrong choice in the table and chart, not only the right one", () => {
    const pauhDuo = (rows: readonly { id: string; value: number }[]) =>
      rows.find((r) => r.id === "pauh-duo")?.value;
    expect(pauhDuo(projectRoadChart("5260").rows)).toBe(5260);
    expect(pauhDuo(projectPuskesmasChart("850000").rows)).toBe(850000);

    const headerOnly = projectRoadUnitView("header-only");
    expect(headerOnly.header).toContain("(km)");
    expect(headerOnly.rows[0]?.value).toBe(118400);

    const oneRow = projectRoadUnitView("one-row");
    expect(oneRow.rows.filter((r) => r.value < 1000).map((r) => r.id)).toEqual(["kpgd"]);
  });
});
