import { describe, expect, it } from "vitest";
import {
  DATA_INDUK_QUESTION,
  JOIN_KEY_QUESTION,
  MISMATCHED_KECAMATAN_CODES,
  PROBLEM_ROWS,
  SOLOK_SELATAN_KECAMATAN,
  TOTAL_STEPS_5_4,
  applyDiscoveryTap,
  describeCodeMistake,
  evaluateChoice,
  hasCodedAllRows,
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

  it("asks a code for the three problem rows and joins only when all are right", () => {
    expect(PROBLEM_ROWS.map((row) => row.code)).toEqual([...MISMATCHED_KECAMATAN_CODES]);
    expect(describeCodeMistake("13.11.02", "13.11.02")).toBeNull();
    expect(describeCodeMistake("13.11.02", "13.11.04")).toContain("Sangir Jujuan");
    expect(describeCodeMistake("13.11.02", "13.11.04")).not.toContain("13.11.02");
    expect(hasCodedAllRows({ "13.11.02": "13.11.02", "13.11.03": "13.11.03" })).toBe(false);
    expect(hasCodedAllRows({ "13.11.02": "13.11.02", "13.11.03": "13.11.03", "13.11.07": "13.11.01" })).toBe(false);
    expect(hasCodedAllRows({ "13.11.02": "13.11.02", "13.11.03": "13.11.03", "13.11.07": "13.11.07" })).toBe(true);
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

    const wrongAttempt = evaluateChoice(DATA_INDUK_QUESTION, "rapi", 1);
    expect(wrongAttempt.isCorrect).toBe(false);
    expect(wrongAttempt.showWhy).toBe(false);

    const secondWrong = evaluateChoice(DATA_INDUK_QUESTION, "kode_sendiri", 2);
    expect(secondWrong.isCorrect).toBe(false);
    expect(secondWrong.showWhy).toBe(true);

    const rightAttempt = evaluateChoice(DATA_INDUK_QUESTION, "identitas_unik", 1);
    expect(rightAttempt.isCorrect).toBe(true);
    expect(rightAttempt.showWhy).toBe(true);
  });

  it("keeps the pairs already found after taps on rows that are written the same", () => {
    let found = applyDiscoveryTap([], "13.11.02");
    for (const code of ["13.11.01", "13.11.04", "13.11.05", "13.11.06", "13.11.02"]) {
      found = applyDiscoveryTap(found, code);
    }
    expect(found).toEqual(["13.11.02"]);
  });

  it("returns distractor-specific feedback with options of similar length", () => {
    // Distractor-specific first-miss feedback
    expect(evaluateChoice(JOIN_KEY_QUESTION, "nama", 1).feedback).not.toBe(
      evaluateChoice(JOIN_KEY_QUESTION, "alamat", 1).feedback
    );
    expect(evaluateChoice(DATA_INDUK_QUESTION, "rapi", 1).feedback).not.toBe(
      evaluateChoice(DATA_INDUK_QUESTION, "kode_sendiri", 1).feedback
    );

    const optLens = DATA_INDUK_QUESTION.options.map((o) => o.label.length);
    expect(Math.max(...optLens) - Math.min(...optLens)).toBeLessThanOrEqual(20);
  });
});
