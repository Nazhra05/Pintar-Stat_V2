import { describe, expect, it } from "vitest";
import { isAdminEmail } from "@/domain/account/admin";

describe("isAdminEmail", () => {
  it("matches the configured address regardless of case and spaces", () => {
    expect(isAdminEmail("admin@example.go.id", " Admin@Example.go.id ")).toBe(true);
  });

  it("refuses any other address", () => {
    expect(isAdminEmail("agen@example.go.id", "admin@example.go.id")).toBe(false);
  });

  it("has no admin while the address is not configured", () => {
    expect(isAdminEmail("", undefined)).toBe(false);
    expect(isAdminEmail("", "")).toBe(false);
    expect(isAdminEmail("agen@example.go.id", undefined)).toBe(false);
  });
});
