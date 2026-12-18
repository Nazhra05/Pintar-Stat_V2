import { describe, expect, it } from "vitest";
import {
  checkRecapEntry,
  checkRecapTotal,
  methodFeedback,
  NEEDS,
  RECAP_EXPECTED,
  SORT_CARDS,
  sortFeedback,
} from "@/domain/learning/kelas-0";

describe("Langkah 0.1: data or statistik", () => {
  it("holds three raw records and three summaries", () => {
    expect(SORT_CARDS.filter((c) => c.tray === "mentah")).toHaveLength(3);
    expect(SORT_CARDS.filter((c) => c.tray === "olah")).toHaveLength(3);
  });

  it("accepts the right tray and explains a wrong one", () => {
    expect(sortFeedback(0, "mentah")).toBeNull();
    expect(sortFeedback(1, "olah")).toBeNull();
    expect(sortFeedback(0, "olah")).toBe("Ini masih catatan satu per satu. Belum ada yang dihitung atau diringkas.");
    expect(sortFeedback(1, "mentah")).toBe("Ini sudah satu angka ringkas. Catatan aslinya sudah dihitung.");
  });
});

describe("Langkah 0.2: count rows per kecamatan by eye", () => {
  it("expects the counts of the register", () => {
    expect(RECAP_EXPECTED).toEqual([5, 1, 1, 1]);
  });

  it("accepts typed whole numbers only", () => {
    expect(checkRecapEntry(0, " 5 ")).toEqual({ value: 5, ok: true });
    expect(checkRecapEntry(1, "2")).toEqual({ value: 2, ok: false });
    expect(checkRecapEntry(0, '=COUNTIF(C2:C9;"Sangir")')).toEqual({ value: null, ok: false });
    expect(checkRecapEntry(1, "satu")).toEqual({ value: null, ok: false });
  });

  it("accepts a total equal to the number of rows", () => {
    expect(checkRecapTotal("8")).toEqual({ value: 8, ok: true });
    expect(checkRecapTotal("7")).toEqual({ value: 7, ok: false });
  });
});

describe("Langkah 0.3: choose the method for a need", () => {
  it("accepts the right method for each need", () => {
    NEEDS.forEach((need, i) => expect(methodFeedback(i, need.method)).toBeNull());
  });

  it("explains every wrong method", () => {
    NEEDS.forEach((need, i) => {
      for (const m of ["A", "B", "C"] as const) {
        if (m !== need.method) expect(methodFeedback(i, m)).toEqual(expect.any(String));
      }
    });
    expect(methodFeedback(2, "A")).toBe("Tidak perlu mendatangi siapa pun. Bidan desa sudah mencatat setiap ibu hamil.");
  });
});
