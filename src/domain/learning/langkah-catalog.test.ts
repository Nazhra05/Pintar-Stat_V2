import { describe, expect, it } from "vitest";
import { ALL_STEP_KEYS } from "@/domain/learning/kelas-meta";
import { builtLangkah, langkahHref, parseLangkahSlug } from "@/domain/learning/langkah-catalog";

describe("Langkah catalog", () => {
  it("parses route slugs and rejects anything else", () => {
    expect(parseLangkahSlug("kelas-0", "langkah-1")).toEqual({ kelas: 0, langkah: 1 });
    expect(parseLangkahSlug("kelas-12", "langkah-3")).toEqual({ kelas: 12, langkah: 3 });
    expect(parseLangkahSlug("kelas-0", "langkah-01")).toBeNull();
    expect(parseLangkahSlug("kelas-x", "langkah-1")).toBeNull();
    expect(parseLangkahSlug("MOD-01", "MOD-01-U1")).toBeNull();
  });

  it("builds the route of a Langkah", () => {
    expect(langkahHref(0, 2)).toBe("/belajar/kelas-0/langkah-2");
  });

  it("knows the built Langkah 0.1 to 8.3", () => {
    expect(ALL_STEP_KEYS.every((key) => builtLangkah(Number(key[0]), Number(key[2])))).toBe(true);
    expect(builtLangkah(8, 4)).toBeNull();
  });
});
