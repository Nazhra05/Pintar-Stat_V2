import { describe, expect, it } from "vitest";
import { isAdminEmail } from "@/domain/account/admin";

describe("isAdminEmail", () => {
  it("matches the configured address regardless of case and spaces", () => {
    expect(isAdminEmail("admin@example.go.id", " Admin@Example.go.id ")).toBe(true);
  });

  it("refuses any other address", () => {
    expect(isAdminEmail("agen@example.go.id", "admin@example.go.id")).toBe(false);
  });

  it("accepts every address in a comma-separated list, and only whole addresses", () => {
    const admins = "admin@example.go.id, Kedua@Example.go.id,";
    expect(isAdminEmail("admin@example.go.id", admins)).toBe(true);
    expect(isAdminEmail("kedua@example.go.id", admins)).toBe(true);
    expect(isAdminEmail("dua@example.go.id", admins)).toBe(false);
    expect(isAdminEmail("", admins)).toBe(false);
  });

  it("has no admin while the address is not configured", () => {
    expect(isAdminEmail("", undefined)).toBe(false);
    expect(isAdminEmail("", "")).toBe(false);
    expect(isAdminEmail("agen@example.go.id", undefined)).toBe(false);
  });
});
