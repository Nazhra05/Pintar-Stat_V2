import { describe, expect, it } from "vitest";
import {
  DATA_INDUK_QUESTION,
  JOIN_KEY_QUESTION,
  MISMATCHED_KECAMATAN_CODES,
  SOLOK_SELATAN_KECAMATAN,
  TOTAL_STEPS_5_4,
  applyDiscoveryTap,
  evaluateChoice,
  evaluateJoinByMode,
  isDiscoveryComplete,
} from "./kelas-5-4";

describe("kelas-5-4 domain model", () => {
  it("defines 4 interactive steps and all 7 Solok Selatan kecamatan codes", () => {
    expect(TOTAL_STEPS_5_4).toBe(4);
    expect(SOLOK_SELATAN_KECAMATAN).toHaveLength(7);

    const codes = SOLOK_SELATAN_KECAMATAN.map((row) => row.code);
    expect(codes).toEqual([
      "13.11.01",
      "13.11.02",
      "13.11.03",
      "13.11.04",
      "13.11.05",
      "13.11.06",
      "13.11.07",
    ]);

    expect(MISMATCHED_KECAMATAN_CODES).toEqual([
      "13.11.02",
      "13.11.03",
      "13.11.07",
    ]);
  });

  it("tracks Screen 1 discovery completion only after all 3 mismatched pairs are inspected", () => {
    expect(isDiscoveryComplete([])).toBe(false);
    expect(isDiscoveryComplete(["13.11.02", "13.11.03"])).toBe(false);
    expect(isDiscoveryComplete(["13.11.01", "13.11.04", "13.11.05"])).toBe(false);
    expect(isDiscoveryComplete(["13.11.02", "13.11.03", "13.11.07"])).toBe(true);
    expect(isDiscoveryComplete(["13.11.07", "13.11.02", "13.11.03", "13.11.01"])).toBe(true);
  });

  it("joins only 4 of 7 kecamatan by exact free text and all 7 of 7 by official code", () => {
    const byName = evaluateJoinByMode("nama_bebas");
    expect(byName.totalCount).toBe(7);
    expect(byName.matchedCount).toBe(4);
    expect(byName.unmatchedCount).toBe(3);
    expect(byName.rows.filter((row) => !row.matched).map((row) => row.code)).toEqual([
      "13.11.02",
      "13.11.03",
      "13.11.07",
    ]);

    const byCode = evaluateJoinByMode("kode_wilayah");
    expect(byCode.totalCount).toBe(7);
    expect(byCode.matchedCount).toBe(7);
    expect(byCode.unmatchedCount).toBe(0);
    expect(byCode.rows.every((row) => row.matched)).toBe(true);
    expect(byCode.rows.every((row) => row.joinKeyUsed === row.code)).toBe(true);
  });

  it("evaluates Screen 3 join key choice and exposes explanation at attempt 2+", () => {
    expect(JOIN_KEY_QUESTION.correctOptionId).toBe("nik");

    const firstWrong = evaluateChoice(JOIN_KEY_QUESTION, "nama", 1);
    expect(firstWrong.isCorrect).toBe(false);
    expect(firstWrong.showWhy).toBe(false);

    const secondWrong = evaluateChoice(JOIN_KEY_QUESTION, "telepon", 2);
    expect(secondWrong.isCorrect).toBe(false);
    expect(secondWrong.showWhy).toBe(true);

    const right = evaluateChoice(JOIN_KEY_QUESTION, "nik", 1);
    expect(right.isCorrect).toBe(true);
    expect(right.showWhy).toBe(true);
  });

  it("evaluates Screen 4 data induk benefit choice accurately", () => {
    expect(DATA_INDUK_QUESTION.correctOptionId).toBe("identitas_unik");

    const wrongAttempt = evaluateChoice(DATA_INDUK_QUESTION, "bebas_singkat", 1);
    expect(wrongAttempt.isCorrect).toBe(false);
    expect(wrongAttempt.showWhy).toBe(false);

    const secondWrong = evaluateChoice(DATA_INDUK_QUESTION, "separate_server", 2);
    expect(secondWrong.isCorrect).toBe(false);
    expect(secondWrong.showWhy).toBe(true);

    const rightAttempt = evaluateChoice(DATA_INDUK_QUESTION, "identitas_unik", 1);
    expect(rightAttempt.isCorrect).toBe(true);
    expect(rightAttempt.showWhy).toBe(true);
  });

  it("models 10 outer-join rows in nama_bebas mode and 7 unified rows in kode_wilayah mode", () => {
    const byName = evaluateJoinByMode("nama_bebas");
    expect(byName.joinedRows).toHaveLength(10);
    expect(byName.joinedRows.filter((r) => r.matched)).toHaveLength(4);
    expect(byName.joinedRows.filter((r) => !r.matched)).toHaveLength(6);
    expect(
      byName.joinedRows.filter((r) => r.source === "dinkes_only" && r.sdCount === null)
    ).toHaveLength(3);
    expect(
      byName.joinedRows.filter((r) => r.source === "disdik_only" && r.posyanduCount === null)
    ).toHaveLength(3);

    const byCode = evaluateJoinByMode("kode_wilayah");
    expect(byCode.joinedRows).toHaveLength(7);
    expect(byCode.joinedRows.every((r) => r.matched && r.source === "both")).toBe(true);
  });

  it("prevents zero-penalty spam-clicking all 7 rows and returns distractor-specific feedback", () => {
    let discovery: {
      readonly inspectedCodes: readonly string[];
      readonly wrongTaps: number;
      readonly wasReset: boolean;
    } = { inspectedCodes: [], wrongTaps: 0, wasReset: false };
    discovery = applyDiscoveryTap(discovery, "13.11.02");
    expect(discovery.inspectedCodes).toEqual(["13.11.02"]);
    expect(discovery.wrongTaps).toBe(0);

    // Tapping exact-match rows increments wrongTaps and resets at 3 wrong taps
    discovery = applyDiscoveryTap(discovery, "13.11.01");
    discovery = applyDiscoveryTap(discovery, "13.11.04");
    expect(discovery.wrongTaps).toBe(2);
    expect(discovery.inspectedCodes).toEqual(["13.11.02"]);

    discovery = applyDiscoveryTap(discovery, "13.11.05");
    expect(discovery.wasReset).toBe(true);
    expect(discovery.inspectedCodes).toEqual([]);
    expect(discovery.wrongTaps).toBe(0);

    // Distractor-specific first-miss feedback
    expect(evaluateChoice(JOIN_KEY_QUESTION, "nama", 1).feedback).not.toBe(
      evaluateChoice(JOIN_KEY_QUESTION, "alamat", 1).feedback
    );
    expect(evaluateChoice(DATA_INDUK_QUESTION, "bebas_singkat", 1).feedback).not.toBe(
      evaluateChoice(DATA_INDUK_QUESTION, "separate_server", 1).feedback
    );

    const optLens = DATA_INDUK_QUESTION.options.map((o) => o.label.length);
    expect(Math.max(...optLens) - Math.min(...optLens)).toBeLessThanOrEqual(20);
  });
});
