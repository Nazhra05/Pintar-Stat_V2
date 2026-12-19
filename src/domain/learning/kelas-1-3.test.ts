import { describe, expect, it } from "vitest";
import {
  CHART_ROWS,
  CODES,
  COBA_ITEMS,
  LIHAT,
  MAIN_ROWS,
  MAIN_TOTAL,
  TRANSFER_ITEMS,
  mergeByCode,
  wrongLine,
} from "@/domain/learning/kelas-1-3";

describe("Langkah 1.3 data", () => {
  it("has seven codes, and every item's right code is one of them", () => {
    expect(CODES).toHaveLength(7);
    for (const item of [...COBA_ITEMS, ...TRANSFER_ITEMS]) {
      expect(CODES.map((c) => c.code)).toContain(item.code);
    }
  });

  it("totals 555 as typed and as merged", () => {
    expect(MAIN_ROWS.reduce((s, r) => s + r.count, 0)).toBe(MAIN_TOTAL);
    expect(MAIN_TOTAL).toBe(555);
    const merged = mergeByCode(MAIN_ROWS);
    expect(merged.reduce((s, r) => s + r.count, 0)).toBe(555);
  });

  it("shows six bars typed, highest first", () => {
    expect(CHART_ROWS.map((r) => [r.written, r.count])).toEqual([
      ["Sungai Pagu", 150],
      ["Sangir", 120],
      ["Pauh Duo", 90],
      ["Kec. Sangir", 85],
      ["Sangir Jujuan", 70],
      ["SANGIR", 40],
    ]);
  });

  it("merges the three Sangir spellings into 245, the highest", () => {
    expect(mergeByCode(MAIN_ROWS).map((r) => [r.name, r.count])).toEqual([
      ["Sangir", 245],
      ["Sungai Pagu", 150],
      ["Pauh Duo", 90],
      ["Sangir Jujuan", 70],
    ]);
  });

  it("does not let the code prefix decide: Sangir Jujuan and Pauh Duo differ from 13.11.01", () => {
    const code = (w: string) => COBA_ITEMS.find((i) => i.written === w)!.code;
    expect(code("Sangir")).toBe("13.11.01");
    expect(code("Kec. Sangir")).toBe("13.11.01");
    expect(code("SANGIR")).toBe("13.11.01");
    expect(code("Sangir Jujuan")).toBe("13.11.04");
    expect(code("Pauh Duo")).toBe("13.11.06");
  });

  it("gives every Lihat choice but the right one a cause, and the right one is 245", () => {
    expect(LIHAT.choices).toContain(LIHAT.answer);
    expect(LIHAT.answer).toBe("Sangir, 245");
    expect(Object.keys(LIHAT.wrong).sort()).toEqual(LIHAT.choices.filter((c) => c !== LIHAT.answer).sort());
    expect(120 + 85).toBe(205);
  });

  it("keeps the transfer items in a fixed order after the six", () => {
    expect(TRANSFER_ITEMS.map((i) => i.code)).toEqual(["13.11.02", "13.11.05", "13.11.06"]);
  });

  it("never states the right code in the line for a wrong code", () => {
    for (const item of [...COBA_ITEMS, ...TRANSFER_ITEMS]) {
      expect(wrongLine(item)).not.toContain(item.code);
      expect(wrongLine(item)).toContain(String(item.count));
    }
  });
});
