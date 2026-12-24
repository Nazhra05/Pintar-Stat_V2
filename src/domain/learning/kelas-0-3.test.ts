import { describe, expect, it } from "vitest";
import {
  COLLECTION_METHODS,
  LESSON_03_CASES,
  LESSON_03_TOTAL_STEPS,
  METHOD_ROLE_TABLE,
  NAMING_ITEMS,
  RECORDED_DOT_INDICES,
  SAMPLE_DOT_INDICES,
  TOTAL_HOUSEHOLDS,
  createInitialCaseState,
  createInitialExplorerState,
  exploreMethod,
  findWrongNames,
  getCaseWhyText,
  getMethodBridgeLabel,
  getMethodCounterValue,
  getNamingWhy,
  isDotActive,
  isExplorerReady,
  retryCase,
  selectCaseMethod,
  shouldShowWhyButton,
  submitCaseAnswer,
  toggleCaseWhy,
} from "./kelas-0-3";

describe("kelas-0-3 domain", () => {
  it("defines 36 households and 9 unique deterministic sample indices", () => {
    expect(TOTAL_HOUSEHOLDS).toBe(36);
    expect(SAMPLE_DOT_INDICES).toHaveLength(9);
    expect(new Set(SAMPLE_DOT_INDICES).size).toBe(9);
    for (const index of SAMPLE_DOT_INDICES) {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(TOTAL_HOUSEHOLDS);
    }
  });

  it("uses plain-language labels for the three collection methods and exact official role table", () => {
    expect(COLLECTION_METHODS.map((item) => [item.id, item.label, item.officialName])).toEqual([
      ["all", "Datangi semua", "Sensus"],
      ["sample", "Tanya sebagian", "Survei"],
      ["records", "Ambil dari arsip", "Kompromin"],
    ]);

    expect(METHOD_ROLE_TABLE).toEqual([
      { method: "Sensus", users: "BPS" },
      { method: "Survei", users: "BPS dan OPD" },
      { method: "Kompromin", users: "BPS dan OPD" },
    ]);
  });

  it("configures 6 interactive steps with expected answers and the role table before the naming screen", () => {
    expect(LESSON_03_TOTAL_STEPS).toBe(6);
    expect(LESSON_03_CASES).toHaveLength(4);
    expect(LESSON_03_CASES.map((item) => item.answer)).toEqual([
      "all",
      "sample",
      "records",
      "sample",
    ]);
    expect(LESSON_03_CASES[3].showsRoleTable).toBe(true);
    expect(LESSON_03_CASES[3].primaryNextLabel).toBe("Lanjut");
    // The last case is an incomplete register, so the archive alone is not enough.
    expect(LESSON_03_CASES[3].prompt).toContain("hanya mencatat balita yang pernah datang");
    expect(LESSON_03_CASES[0].prompt).not.toMatch(/datangi semua|tanpa.*terlewat/i);
    expect(LESSON_03_CASES[2].prompt).not.toMatch(/di buku layanan/i);
    expect(COLLECTION_METHODS[2].explorerCaption).not.toContain("Seluruh 36 catatan");

    // Bridges informal labels to official terms in role table and summary
    expect(getMethodBridgeLabel("Sensus")).toBe("Sensus (Datangi semua)");
    expect(getMethodBridgeLabel("Survei")).toBe("Survei (Tanya sebagian)");
    expect(getMethodBridgeLabel("Kompromin")).toBe("Kompromin (Ambil dari arsip)");
  });

  it("unlocks the explorer only after all three methods have been tapped", () => {
    let state = createInitialExplorerState();
    expect(isExplorerReady(state)).toBe(false);
    expect(state.activeMethod).toBeNull();

    state = exploreMethod(state, "all");
    expect(state.activeMethod).toBe("all");
    expect(isExplorerReady(state)).toBe(false);

    state = exploreMethod(state, "all");
    expect(state.explored).toHaveLength(1);

    state = exploreMethod(state, "sample");
    expect(isExplorerReady(state)).toBe(false);

    state = exploreMethod(state, "records");
    expect(state.activeMethod).toBe("records");
    expect(isExplorerReady(state)).toBe(true);
  });

  it("evaluates dot activation and counter values per mode", () => {
    expect(getMethodCounterValue(null)).toBe(0);
    expect(getMethodCounterValue("all")).toBe(36);
    expect(getMethodCounterValue("sample")).toBe(9);
    expect(getMethodCounterValue("records")).toBeLessThan(TOTAL_HOUSEHOLDS);
    expect(getMethodCounterValue("records")).toBe(RECORDED_DOT_INDICES.length);

    for (let i = 0; i < TOTAL_HOUSEHOLDS; i += 1) {
      expect(isDotActive(i, null)).toBe(false);
      expect(isDotActive(i, "all")).toBe(true);
      expect(isDotActive(i, "records")).toBe(RECORDED_DOT_INDICES.includes(i));
      expect(isDotActive(i, "sample")).toBe(SAMPLE_DOT_INDICES.includes(i));
    }
  });

  it("locks choices on wrong commit and shows distractor-specific why on attempt #1", () => {
    const caseOne = LESSON_03_CASES[0];
    let state = createInitialCaseState();

    // Selecting nothing does not submit.
    state = submitCaseAnswer(state, caseOne);
    expect(state.status).toBe("idle");
    expect(state.attempts).toBe(0);

    // Wrong attempt #1 immediately unlocks distractor-specific why
    state = selectCaseMethod(state, "sample");
    state = submitCaseAnswer(state, caseOne);
    expect(state.status).toBe("wrong");
    expect(state.attempts).toBe(1);
    expect(state.checkedMethod).toBe("sample");
    expect(shouldShowWhyButton(state)).toBe(true);
    const firstWrongWhy = getCaseWhyText(state, caseOne);
    expect(firstWrongWhy).toBe(caseOne.wrongWhy.sample);
    expect(firstWrongWhy).not.toMatch(/datangi semua|sensus/i);

    // Locked while wrong.
    const ignoredChange = selectCaseMethod(state, "all");
    expect(ignoredChange.selected).toBe("sample");

    state = toggleCaseWhy(state, caseOne);
    expect(state.whyOpen).toBe(true);

    // Retry keeps attempt count and clears current selection.
    state = retryCase(state);
    expect(state.status).toBe("idle");
    expect(state.selected).toBeNull();
    expect(state.attempts).toBe(1);
    expect(state.whyOpen).toBe(false);

    // Wrong attempt #2 shows its own distractor-specific why
    state = selectCaseMethod(state, "records");
    state = submitCaseAnswer(state, caseOne);
    expect(state.status).toBe("wrong");
    expect(state.attempts).toBe(2);
    expect(state.checkedMethod).toBe("records");
    expect(shouldShowWhyButton(state)).toBe(true);
    expect(getCaseWhyText(state, caseOne)).toBe(caseOne.wrongWhy.records);

    // Retry then right answer.
    state = retryCase(state);
    state = selectCaseMethod(state, "all");
    state = submitCaseAnswer(state, caseOne);
    expect(state.status).toBe("right");
    expect(shouldShowWhyButton(state)).toBe(true);
    expect(getCaseWhyText(state, caseOne)).toBe(caseOne.rightWhy);

    // Retry is a no-op once right.
    expect(retryCase(state).status).toBe("right");
  });

  it("keeps copy free of banned tokens and unsourced percentages", () => {
    const allCopy = [
      ...COLLECTION_METHODS.flatMap((m) => [m.label, m.officialName, m.explorerCaption, m.counterLabel]),
      ...METHOD_ROLE_TABLE.flatMap((r) => [r.method, r.users]),
      ...LESSON_03_CASES.flatMap((c) => [
        c.sector,
        c.prompt,
        c.rightWhy,
        ...Object.values(c.wrongWhy),
        c.primaryNextLabel,
      ]),
    ].join(" ");

    expect(allCopy).not.toContain("·");
    expect(allCopy).not.toContain("✓");
    expect(allCopy).not.toContain("✕");
    expect(allCopy).not.toContain("90%");
    expect(allCopy).not.toMatch(/kartu saku|progres tersimpan|\bselesai\b/i);
  });

  it("asks for the official name of three kinds of work without naming it in the text", () => {
    expect(NAMING_ITEMS.map((item) => item.answer).sort()).toEqual(["all", "records", "sample"]);
    for (const item of NAMING_ITEMS) {
      expect(item.text).not.toMatch(/sensus|survei|kompromin/i);
    }
    expect(NAMING_ITEMS.find((item) => item.text.includes("Puskesmas"))?.answer).toBe("records");
  });

  it("explains the chosen term of the first wrong work without naming the right one", () => {
    const right = { puskesmas: "records", penduduk: "all", umkm: "sample" } as const;
    expect(findWrongNames(right)).toEqual([]);

    const picks = { ...right, puskesmas: "sample" } as const;
    expect(findWrongNames(picks).map((item) => item.id)).toEqual(["puskesmas"]);
    expect(getNamingWhy(picks)).toMatch(/^Survei .*rekap Puskesmas/);
    expect(getNamingWhy(picks)).not.toContain("Kompromin");
  });
});
