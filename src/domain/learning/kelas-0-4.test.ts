import { describe, expect, it } from "vitest";
import {
  CHOICE_SAME,
  CHOICE_SHIFT,
  COVERAGE,
  TYPO_CASES,
  TRANSFER_CASE,
  isRightChoice,
  recipientOf,
  typoRows,
  typoShiftsDecision,
} from "@/domain/learning/kelas-0-4";

describe("Langkah 0.4 typo cases", () => {
  it("picks the lowest or the highest by the fixed rule", () => {
    expect(recipientOf(COVERAGE.rows, "lowest")).toBe("Sangir Batang Hari");
    expect(recipientOf(TYPO_CASES[TRANSFER_CASE].dataset.rows, "highest")).toBe("Pauh Duo");
  });

  it("replaces only the typo'd value and keeps the true rows intact", () => {
    const rows = typoRows(TYPO_CASES[0]);
    expect(rows.find((r) => r.label === "Sangir Batang Hari")?.value).toBe(86);
    expect(COVERAGE.rows.find((r) => r.label === "Sangir Batang Hari")?.value).toBe(68);
    expect(rows).toHaveLength(COVERAGE.rows.length);
  });

  it("moves the target when the typo makes another kecamatan the lowest", () => {
    // 68 typed as 86: Sangir Balai Janggo (79) becomes the lowest.
    expect(typoShiftsDecision(TYPO_CASES[0])).toBe(true);
    expect(recipientOf(typoRows(TYPO_CASES[0]), "lowest")).toBe("Sangir Balai Janggo");
    // 84 typed as 48: Pauh Duo itself becomes the lowest.
    expect(typoShiftsDecision(TYPO_CASES[2])).toBe(true);
    expect(recipientOf(typoRows(TYPO_CASES[2]), "lowest")).toBe("Pauh Duo");
  });

  it("keeps the target when the typo does not reach the extreme", () => {
    expect(typoShiftsDecision(TYPO_CASES[1])).toBe(false);
    expect(typoShiftsDecision(TYPO_CASES[TRANSFER_CASE])).toBe(false);
  });

  it("has two cases that shift and two that do not, the transfer last", () => {
    expect(TYPO_CASES.map(typoShiftsDecision)).toEqual([true, false, true, false]);
    expect(TRANSFER_CASE).toBe(3);
  });

  it("judges the learner's choice from the data, not from a stored answer", () => {
    expect(isRightChoice(TYPO_CASES[0], CHOICE_SHIFT)).toBe(true);
    expect(isRightChoice(TYPO_CASES[0], CHOICE_SAME)).toBe(false);
    expect(isRightChoice(TYPO_CASES[1], CHOICE_SAME)).toBe(true);
  });
});
