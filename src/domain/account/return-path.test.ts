import { describe, expect, it } from "vitest";
import { loginHref, safeReturnPath } from "@/domain/account/return-path";

describe("safeReturnPath", () => {
  it("keeps a path inside the app, with its query", () => {
    expect(safeReturnPath("/belajar/kelas-0/langkah-1")).toBe("/belajar/kelas-0/langkah-1");
    expect(safeReturnPath("/pustaka?tab=dataku")).toBe("/pustaka?tab=dataku");
  });

  it.each([
    undefined,
    "",
    "beranda",
    "https://evil.example/beranda",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
    ["/pustaka", "/profil"],
  ])("falls back to Beranda for %j", (value) => {
    expect(safeReturnPath(value)).toBe("/beranda");
  });

  it("round-trips through the login link", () => {
    const href = loginHref("/pustaka?tab=dataku");
    expect(href.startsWith("/masuk?")).toBe(true);
    expect(safeReturnPath(new URL(href, "http://app").searchParams.get("kembali") ?? undefined)).toBe(
      "/pustaka?tab=dataku",
    );
  });
});
