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

  it("knows the built Langkah 0.1 to 8.3 and their takeaway cards", () => {
    expect(builtLangkah(0, 1)?.takeaway.title).toBe("Data dan Statistik");
    expect(builtLangkah(0, 2)?.takeaway.title).toBe("Mengolah Data");
    expect(builtLangkah(0, 3)?.takeaway.title).toBe("Sensus, Survei, Kompromin");
    expect(builtLangkah(0, 4)?.takeaway.title).toBe("Statistik Dasar, Sektoral, Khusus");
    expect(builtLangkah(1, 1)?.takeaway.title).toBe("Tabel Rapi");
    expect(builtLangkah(0, 5)).toBeNull();
    expect(builtLangkah(1, 2)?.takeaway.title).toBe("Satuan");
    expect(builtLangkah(1, 3)?.takeaway.title).toBe("Kode Referensi");
    expect(builtLangkah(1, 4)?.takeaway.title).toBe("Data Kosong dan Nol");
    expect(builtLangkah(1, 5)).toBeNull();
    expect(builtLangkah(2, 1)?.takeaway.title).toBe("Konsistensi Total");
    expect(builtLangkah(2, 2)?.takeaway.title).toBe("Persentase");
    expect(builtLangkah(2, 3)?.takeaway.title).toBe("Rata-rata dan Median");
    expect(builtLangkah(2, 4)?.takeaway.title).toBe("Pertumbuhan");
    expect(builtLangkah(2, 5)).toBeNull();
    expect(builtLangkah(3, 1)?.takeaway.title).toBe("Jenis Grafik");
    expect(builtLangkah(3, 2)?.takeaway.title).toBe("Sumbu Grafik");
    expect(builtLangkah(3, 3)?.takeaway.title).toBe("Keterangan Tabel");
    expect(builtLangkah(3, 4)).toBeNull();
    expect(builtLangkah(4, 1)?.takeaway.title).toBe("Produsen Data dan Walidata");
    expect(builtLangkah(4, 2)?.takeaway.title).toBe("Daftar Data");
    expect(builtLangkah(4, 3)).toBeNull();
    expect(builtLangkah(5, 1)?.takeaway.title).toBe("Definisi");
    expect(builtLangkah(5, 2)?.takeaway.title).toBe("Klasifikasi");
    expect(builtLangkah(5, 3)?.takeaway.title).toBe("Standar Data");
    expect(builtLangkah(5, 4)).toBeNull();
    expect(builtLangkah(6, 1)?.takeaway.title).toBe("Jenis Metadata");
    expect(builtLangkah(6, 2)?.takeaway.title).toBe("Metadata Variabel");
    expect(builtLangkah(6, 3)).toBeNull();
    expect(builtLangkah(7, 1)?.takeaway.title).toBe("Akurasi");
    expect(builtLangkah(7, 2)?.takeaway.title).toBe("Kerahasiaan");
    expect(builtLangkah(7, 3)?.takeaway.title).toBe("Format Terbuka");
    expect(builtLangkah(7, 4)?.takeaway.title).toBe("Relevansi dan Aktualitas");
    expect(builtLangkah(7, 5)?.takeaway.title).toBe("Objektivitas");
    expect(builtLangkah(7, 6)).toBeNull();
    expect(builtLangkah(8, 1)?.takeaway.title).toBe("Rekomendasi Kegiatan Statistik dan ROMANTIK");
    expect(builtLangkah(8, 2)?.takeaway.title).toBe("Kualitas Berkelanjutan dalam EPSS");
    expect(builtLangkah(8, 3)?.takeaway.title).toBe("Peta Besar Proses Bisnis Statistik (GSBPM)");
    expect(builtLangkah(8, 4)).toBeNull();
  });
});
