import { describe, expect, it } from "vitest";
import {
  ALL_STEP_KEYS,
  getKelasMeta,
  getKelasTheme,
  kelasHref,
  kelasIllustrationSrc,
  makeStepKey,
  parseKelasSlug,
  stepKeyByTitle,
} from "./kelas-meta";

describe("kelas-meta helpers", () => {
  it("parses valid kelas slugs and rejects invalid slugs", () => {
    expect(parseKelasSlug("kelas-0")).toBe(0);
    expect(parseKelasSlug("kelas-5")).toBe(5);
    expect(parseKelasSlug("kelas-12")).toBe(12);
    expect(parseKelasSlug("kelas-01")).toBeNull();
    expect(parseKelasSlug("kelas-x")).toBeNull();
    expect(parseKelasSlug("module-0")).toBeNull();
  });

  it("builds kelas route paths", () => {
    expect(kelasHref(0)).toBe("/belajar/kelas-0");
    expect(kelasHref(4)).toBe("/belajar/kelas-4");
  });

  it("returns metadata for Kelas 0 through 5 with all 23 steps covered", () => {
    const collected: string[] = [];
    for (let i = 0; i <= 5; i += 1) {
      const meta = getKelasMeta(i);
      expect(meta).not.toBeNull();
      expect(meta!.position).toBe(i);
      expect(meta!.goal.length).toBeGreaterThan(20);
      expect(meta!.partId).toBe(i <= 3 ? "part-a" : "part-b");
      collected.push(...meta!.stepKeys);
    }
    expect(collected).toEqual(ALL_STEP_KEYS);
    expect(getKelasMeta(6)).toBeNull();
    expect(getKelasMeta(-1)).toBeNull();
  });

  it("creates valid StepKeys only for the 23 built steps", () => {
    expect(makeStepKey(0, 1)).toBe("0.1");
    expect(makeStepKey(3, 3)).toBe("3.3");
    expect(makeStepKey(5, 4)).toBe("5.4");
    expect(makeStepKey(3, 4)).toBeNull();
    expect(makeStepKey(6, 1)).toBeNull();
  });

  it("maps all 23 seeded step titles back to their StepKey", () => {
    const cases: [string, string][] = [
      ["Data atau statistik?", "0.1"],
      ["Mengolah data jadi statistik", "0.2"],
      ["Dari mana datanya?", "0.3"],
      ["Siapa yang memakai angkamu", "0.4"],
      ["Satu sel, satu nilai", "1.1"],
      ["Satuan yang sama", "1.2"],
      ["Satu nama untuk satu wilayah", "1.3"],
      ["Tidak melapor bukan nol", "1.4"],
      ["Total yang cocok", "2.1"],
      ["Persen dari apa?", "2.2"],
      ["Rata-rata atau median", "2.3"],
      ["Naik berapa?", "2.4"],
      ["Grafik untuk pertanyaan", "3.1"],
      ["Grafik yang menipu", "3.2"],
      ["Judul, satuan, tahun, sumber", "3.3"],
      ["Dari mejamu ke portal", "4.1"],
      ["Kalender setahun", "4.2"],
      ["Pilih Dataku", "4.3"],
      ["Isi satu baris Daftar Data", "4.4"],
      ["Definisi mengubah angka", "5.1"],
      ["Kelompok mengubah cerita", "5.2"],
      ["Kartu Standar Data Dataku", "5.3"],
      ["Menggabung dengan kode", "5.4"],
    ];

    for (const [title, expected] of cases) {
      expect(stepKeyByTitle(title)).toBe(expected);
    }
    expect(stepKeyByTitle("Judul tidak dikenal")).toBeNull();
  });

  it("provides distinct visual themes and illustration paths for Kelas 0 through 5", () => {
    const keys = new Set<string>();
    const accents = new Set<string>();
    for (let i = 0; i <= 5; i += 1) {
      const theme = getKelasTheme(i);
      expect(theme.accent).toMatch(/^#[0-9A-F]{6}$/);
      expect(theme.deep).toMatch(/^#[0-9A-F]{6}$/);
      expect(theme.soft).toMatch(/^#[0-9A-F]{6}$/);
      expect(theme.border).toMatch(/^#[0-9A-F]{6}$/);
      expect(kelasIllustrationSrc(i)).toBe(`/illustrations/kelas/kelas-${i}.webp`);
      keys.add(theme.key);
      accents.add(theme.accent);
    }
    expect(keys.size).toBe(6);
    expect(accents.size).toBe(6);
    expect(getKelasTheme(99).key).toBe("sky");
  });
});
