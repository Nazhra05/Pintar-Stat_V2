import { describe, expect, it } from "vitest";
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

  it("knows the built Langkah 0.1 to 0.4, 1.1 to 1.4 and their takeaway cards", () => {
    expect(builtLangkah(0, 1)?.takeaway.title).toBe("Data atau statistik?");
    expect(builtLangkah(0, 2)?.takeaway.title).toBe("Mengolah data jadi statistik");
    expect(builtLangkah(0, 3)?.takeaway.title).toBe("Tiga cara mendapat data");
    expect(builtLangkah(0, 4)?.takeaway.title).toBe("Angkamu dipakai orang lain");
    expect(builtLangkah(1, 1)?.takeaway.title).toBe("Satu sel, satu nilai");
    expect(builtLangkah(0, 5)).toBeNull();
    expect(builtLangkah(1, 2)?.takeaway.title).toBe("Satuan yang sama");
    expect(builtLangkah(1, 3)?.takeaway.title).toBe("Satu nama untuk satu wilayah");
    expect(builtLangkah(1, 4)?.takeaway.title).toBe("Tidak melapor bukan nol");
    expect(builtLangkah(1, 5)).toBeNull();
  });
});
