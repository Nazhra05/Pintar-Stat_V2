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

  it("knows the built Langkah 0.1 to 5.4 and their takeaway cards", () => {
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
    expect(builtLangkah(2, 1)?.takeaway.title).toBe("Total yang cocok");
    expect(builtLangkah(2, 2)?.takeaway.title).toBe("Persen dari apa?");
    expect(builtLangkah(2, 3)?.takeaway.title).toBe("Rata-rata atau median");
    expect(builtLangkah(2, 4)?.takeaway.title).toBe("Naik berapa?");
    expect(builtLangkah(2, 5)).toBeNull();
    expect(builtLangkah(3, 1)?.takeaway.title).toBe("Grafik untuk pertanyaan");
    expect(builtLangkah(3, 2)?.takeaway.title).toBe("Grafik yang menipu");
    expect(builtLangkah(3, 3)?.takeaway.title).toBe("Judul, satuan, tahun, sumber");
    expect(builtLangkah(3, 4)).toBeNull();
    expect(builtLangkah(4, 1)?.takeaway.title).toBe("Penyelenggara Satu Data Indonesia");
    expect(builtLangkah(4, 2)?.takeaway.title).toBe("Empat Tahapan Satu Data Indonesia");
    expect(builtLangkah(4, 3)?.takeaway.title).toBe("Daftar Data");
    expect(builtLangkah(4, 4)?.takeaway.title).toBe("Format Daftar Data");
    expect(builtLangkah(4, 5)).toBeNull();
    expect(builtLangkah(5, 1)?.takeaway.title).toBe("Definisi dalam Standar Data");
    expect(builtLangkah(5, 2)?.takeaway.title).toBe("Klasifikasi dalam Standar Data");
    expect(builtLangkah(5, 3)?.takeaway.title).toBe("Standar Data Statistik");
    expect(builtLangkah(5, 4)?.takeaway.title).toBe("Penggabungan dengan Kode Referensi");
    expect(builtLangkah(5, 5)).toBeNull();
  });
});
