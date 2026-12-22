import { describe, expect, it } from "vitest";
import {
  NOVEMBER_SCENARIO,
  SDI_STAGES,
  SKIP_EXAM_SCENARIO,
  SUMMARY_CONTENT,
  TIMELINE_MONTHS,
  TIMELINE_SLOTS,
  evaluateScenarioAnswer,
  evaluateWindowPlacement,
  getStageById,
  getStagesInMonth,
  isAllStagesExplored,
  isAllWindowsMatched,
  shouldShowWhy,
  type SdiStageId,
  type SdiWindowId,
} from "./kelas-4-2";

describe("kelas-4-2 domain model", () => {
  it("defines the 4 official SDI stages in sequential order", () => {
    expect(SDI_STAGES.map((stage) => stage.id)).toEqual([
      "perencanaan",
      "pengumpulan",
      "pemeriksaan",
      "penyebarluasan",
    ]);
    expect(SDI_STAGES.map((stage) => stage.name)).toEqual([
      "Perencanaan Data",
      "Pengumpulan Data",
      "Pemeriksaan Data",
      "Penyebarluasan Data",
    ]);
  });

  it("maps timeline months from Okt T-1 through Okt T", () => {
    expect(TIMELINE_MONTHS).toHaveLength(13);
    expect(TIMELINE_MONTHS[0]?.shortLabel).toBe("Okt T-1");
    expect(TIMELINE_MONTHS[1]?.shortLabel).toBe("Nov");
    expect(TIMELINE_MONTHS[3]?.shortLabel).toBe("Jan");
    expect(TIMELINE_MONTHS[8]?.shortLabel).toBe("Jun");
    expect(TIMELINE_MONTHS[9]?.shortLabel).toBe("Jul");
    expect(TIMELINE_MONTHS[12]?.shortLabel).toBe("Okt");
  });

  it("captures the official stage windows, overlaps, and SK milestone", () => {
    // November (index 1) is strictly Perencanaan Data.
    expect(getStagesInMonth(1)).toEqual(["perencanaan"]);

    // January (index 3) holds the SK penetapan milestone.
    const perencanaan = getStageById("perencanaan");
    expect(perencanaan.milestoneMonthIndex).toBe(3);
    expect(perencanaan.milestoneLabel?.toLowerCase()).toContain("sk");

    // February (index 4) is Pengumpulan Data.
    expect(getStagesInMonth(4)).toEqual(["pengumpulan"]);

    // June (index 8) overlaps Pengumpulan, Pemeriksaan, and Penyebarluasan.
    expect(getStagesInMonth(8)).toEqual([
      "pengumpulan",
      "pemeriksaan",
      "penyebarluasan",
    ]);

    // July (index 9) overlaps Pemeriksaan and Penyebarluasan.
    expect(getStagesInMonth(9)).toEqual(["pemeriksaan", "penyebarluasan"]);

    // October T (index 12) is Penyebarluasan Data.
    expect(getStagesInMonth(12)).toEqual(["penyebarluasan"]);
  });

  it("tracks open discovery completion only when all 4 stages are explored", () => {
    expect(isAllStagesExplored([])).toBe(false);
    expect(isAllStagesExplored(["perencanaan", "pengumpulan"])).toBe(false);
    expect(
      isAllStagesExplored([
        "perencanaan",
        "perencanaan",
        "pengumpulan",
        "pemeriksaan",
      ])
    ).toBe(false);
    expect(
      isAllStagesExplored([
        "perencanaan",
        "pengumpulan",
        "pemeriksaan",
        "penyebarluasan",
      ])
    ).toBe(true);
  });

  it("evaluates direct instant timeline window placement accurately", () => {
    expect(TIMELINE_SLOTS.map((slot) => slot.windowId)).toEqual([
      "okt-jan",
      "feb-jun",
      "jun-jul",
      "jun-okt",
    ]);

    const rightResult = evaluateWindowPlacement("okt-jan", "perencanaan");
    expect(rightResult.correct).toBe(true);
    expect(rightResult.message.length).toBeGreaterThan(0);

    const wrongResult = evaluateWindowPlacement("jun-jul", "pengumpulan");
    expect(wrongResult.correct).toBe(false);
    expect(wrongResult.whyText.length).toBeGreaterThan(0);

    const partial: Partial<Record<SdiWindowId, SdiStageId>> = {
      "okt-jan": "perencanaan",
      "feb-jun": "pengumpulan",
      "jun-jul": "pemeriksaan",
    };
    expect(isAllWindowsMatched(partial)).toBe(false);

    const complete: Partial<Record<SdiWindowId, SdiStageId>> = {
      "okt-jan": "perencanaan",
      "feb-jun": "pengumpulan",
      "jun-jul": "pemeriksaan",
      "jun-okt": "penyebarluasan",
    };
    expect(isAllWindowsMatched(complete)).toBe(true);

    const wrongComplete: Partial<Record<SdiWindowId, SdiStageId>> = {
      "okt-jan": "perencanaan",
      "feb-jun": "pengumpulan",
      "jun-jul": "penyebarluasan",
      "jun-okt": "pemeriksaan",
    };
    expect(isAllWindowsMatched(wrongComplete)).toBe(false);
  });

  it("evaluates Screen 3 (November scenario) without echoing the prompt phrase verbatim", () => {
    expect(NOVEMBER_SCENARIO.correctId).toBe("perencanaan");
    expect(NOVEMBER_SCENARIO.options).toHaveLength(4);
    expect(NOVEMBER_SCENARIO.prompt.toLowerCase()).not.toContain("daftar data tahun depan");
    for (const opt of NOVEMBER_SCENARIO.options) {
      expect((opt.detail ?? "").toLowerCase()).not.toContain("daftar data tahun berikutnya");
    }

    expect(evaluateScenarioAnswer(NOVEMBER_SCENARIO, "perencanaan").correct).toBe(true);
    const wrongRes = evaluateScenarioAnswer(NOVEMBER_SCENARIO, "penyebarluasan");
    expect(wrongRes.correct).toBe(false);
    expect(wrongRes.message.toLowerCase()).toContain("penyebarluasan");
  });

  it("evaluates Screen 4 (skipping examination transfer) with non-strawman options", () => {
    const right = evaluateScenarioAnswer(SKIP_EXAM_SCENARIO, SKIP_EXAM_SCENARIO.correctId);
    expect(right.correct).toBe(true);
    for (const opt of SKIP_EXAM_SCENARIO.options) {
      expect(opt.label.toLowerCase()).not.toContain("menghapus seluruh daftar data");
    }

    const wrongOption = SKIP_EXAM_SCENARIO.options.find(
      (opt) => opt.id !== SKIP_EXAM_SCENARIO.correctId
    );
    expect(wrongOption).toBeDefined();
    expect(evaluateScenarioAnswer(SKIP_EXAM_SCENARIO, wrongOption!.id).correct).toBe(false);
  });

  it("reveals the Kenapa diagnostic explanation immediately from attempt #1", () => {
    expect(shouldShowWhy(0)).toBe(false);
    expect(shouldShowWhy(1)).toBe(true);
    expect(shouldShowWhy(2)).toBe(true);
  });

  it("defines summary content matching the official concept title and overlap rule", () => {
    expect(SUMMARY_CONTENT.conceptTitle).toBe("Empat Tahapan Satu Data Indonesia");
    expect(SUMMARY_CONTENT.ruleText).toContain("Perencanaan Data");
    expect(SUMMARY_CONTENT.ruleText).toContain("Pengumpulan Data");
    expect(SUMMARY_CONTENT.ruleText).toContain("Pemeriksaan Data");
    expect(SUMMARY_CONTENT.ruleText).toContain("Penyebarluasan Data");
    expect(SUMMARY_CONTENT.conceptNote.toLowerCase()).toContain("juni");
    expect(SUMMARY_CONTENT.conceptNote.toLowerCase()).toContain("juli");
  });
});
