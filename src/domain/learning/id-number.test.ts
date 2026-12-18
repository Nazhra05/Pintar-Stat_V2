import { describe, expect, it } from "vitest";
import { parseIdNumber } from "@/domain/learning/id-number";

describe("parseIdNumber", () => {
  it("reads Indonesian number format", () => {
    expect(parseIdNumber("8")).toBe(8);
    expect(parseIdNumber(" 1.880 ")).toBe(1880);
    expect(parseIdNumber("52,6")).toBe(52.6);
    expect(parseIdNumber("1.234.567,5")).toBe(1234567.5);
  });

  it("rejects text and malformed numbers", () => {
    expect(parseIdNumber("")).toBeNull();
    expect(parseIdNumber("lima")).toBeNull();
    expect(parseIdNumber("1.88")).toBeNull();
    expect(parseIdNumber("12 orang")).toBeNull();
  });
});
