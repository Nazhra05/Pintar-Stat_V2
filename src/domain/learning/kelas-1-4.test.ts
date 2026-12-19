import { describe, expect, it } from "vitest";
import {
  COBA_CASES,
  DEFINITIONS_14,
  EMPTY,
  LIHAT_BEATS,
  NOVEMBER,
  TRANSFER_CASE,
  ZERO,
  formatId,
  novemberWith,
  sheetStats,
} from "@/domain/learning/kelas-1-4";

describe("Langkah 1.4 data", () => {
  it("counts the typed 0 as a report: 1.880 over 7 kecamatan is 268,6", () => {
    const s = sheetStats(NOVEMBER);
    expect([s.total, s.reported, s.of]).toEqual([1880, 7, 7]);
    expect(formatId(s.average, 1)).toBe("268,6");
  });

  it("skips the emptied cell: the total stays 1.880 and the average is 313,3 over 6", () => {
    const s = sheetStats(novemberWith("empty"));
    expect([s.total, s.reported, s.of]).toEqual([1880, 6, 7]);
    expect(formatId(s.average, 1)).toBe("313,3");
  });

  it("adds the late report of 190 ha: total 2.070, average 295,7 over 7", () => {
    const s = sheetStats(novemberWith("late"));
    expect([s.total, s.reported, s.of]).toEqual([2070, 7, 7]);
    expect(formatId(s.average, 1)).toBe("295,7");
  });

  it("formats with a dot for thousands and a comma for decimals", () => {
    expect(formatId(2070)).toBe("2.070");
    expect(formatId(376, 1)).toBe("376,0");
    expect(formatId(190)).toBe("190");
  });

  it("makes the Lihat answers follow from the data", () => {
    const [b1, b2] = LIHAT_BEATS;
    expect(b1.answer).toBe(formatId(sheetStats(novemberWith("empty")).average, 1));
    expect(b1.choices).toContain(formatId(1880 / 5, 1));
    expect(b2.answer).toBe(formatId(sheetStats(novemberWith("late")).total));
    expect(b2.choices).toContain(formatId(1880 + 190 * 2));
    for (const b of LIHAT_BEATS) {
      expect(Object.keys(b.wrong).sort()).toEqual(b.choices.filter((c) => c !== b.answer).sort());
    }
  });

  it("has two blank cases and two true zeros, then a true-zero transfer case", () => {
    expect(COBA_CASES.filter((c) => c.answer === EMPTY)).toHaveLength(2);
    expect(COBA_CASES.filter((c) => c.answer === ZERO)).toHaveLength(2);
    expect(TRANSFER_CASE.answer).toBe(ZERO);
  });

  it("does not put its own answer term in a definition", () => {
    for (const d of DEFINITIONS_14) expect(d.lead.toLowerCase()).not.toContain(d.term.toLowerCase());
  });
});
