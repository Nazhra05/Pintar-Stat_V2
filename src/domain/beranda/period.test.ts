import { describe, expect, it } from "vitest";
import { monthNameOf } from "@/domain/beranda/period";

describe("monthNameOf", () => {
  it("uses Asia/Jakarta, not UTC: 17:00Z on 30 Nov is already 1 Dec", () => {
    expect(monthNameOf(new Date("2026-11-30T16:59:00Z"))).toBe("November");
    expect(monthNameOf(new Date("2026-11-30T17:00:00Z"))).toBe("Desember");
  });
});
