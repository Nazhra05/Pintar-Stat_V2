import { describe, expect, it } from "vitest";
import {
  ALL_STEP_KEYS,
  getKelasMeta,
  getKelasTheme,
  kelasButtonVars,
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

  it("returns metadata for Kelas 0 through 8 with all 34 steps covered", () => {
    const collected: string[] = [];
    for (let i = 0; i <= 8; i += 1) {
      const meta = getKelasMeta(i);
      expect(meta).not.toBeNull();
      expect(meta!.position).toBe(i);
      expect(meta!.goal.length).toBeGreaterThan(20);
      expect(meta!.jalur.title).toBe(
        i === 0 ? "Kenal Data" : i <= 3 ? "Olah dan Sajikan Data" : "Kerjaku sebagai Agen",
      );
      collected.push(...meta!.stepKeys);
    }
    expect(collected).toEqual(ALL_STEP_KEYS);
    expect(ALL_STEP_KEYS.length).toBe(34);
    expect(getKelasMeta(9)).toBeNull();
    expect(getKelasMeta(-1)).toBeNull();
  });

  it("creates valid StepKeys only for the 34 built steps", () => {
    expect(makeStepKey(0, 1)).toBe("0.1");
    expect(makeStepKey(3, 3)).toBe("3.3");
    expect(makeStepKey(5, 4)).toBe("5.4");
    expect(makeStepKey(6, 1)).toBe("6.1");
    expect(makeStepKey(6, 3)).toBe("6.3");
    expect(makeStepKey(6, 4)).toBeNull();
    expect(makeStepKey(7, 1)).toBe("7.1");
    expect(makeStepKey(7, 4)).toBe("7.4");
    expect(makeStepKey(7, 5)).toBeNull();
    expect(makeStepKey(8, 1)).toBe("8.1");
    expect(makeStepKey(8, 4)).toBe("8.4");
    expect(makeStepKey(8, 5)).toBeNull();
    expect(makeStepKey(3, 4)).toBeNull();
    expect(makeStepKey(9, 1)).toBeNull();
  });

  it("maps all 34 seeded step titles back to their StepKey", () => {
    const cases: [string, string][] = [
      ["Data atau statistik?", "0.1"],
      ["Mengolah data jadi statistik", "0.2"],
      ["Sensus, Survei, Kompromin", "0.3"],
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
      ["Tabel tanpa keterangan", "6.1"],
      ["Tiga jenis keterangan", "6.2"],
      ["Metadata variabel Dataku", "6.3"],
      ["Wajar atau tidak", "7.1"],
      ["Ada yang hilang", "7.2"],
      ["Nama dan NIK tidak ikut terbit", "7.3"],
      ["Format yang bisa dipakai", "7.4"],
      ["Kirim paket Dataku", "8.1"],
      ["Kalau OPD membuat survei", "8.2"],
      ["Catat, bakukan, reviu, perbarui", "8.3"],
      ["Peta besar", "8.4"],
    ];

    for (const [title, expected] of cases) {
      expect(stepKeyByTitle(title)).toBe(expected);
    }
    expect(stepKeyByTitle("Judul tidak dikenal")).toBeNull();
  });

  it("provides distinct visual themes and illustration paths for Kelas 0 through 8", () => {
    const keys = new Set<string>();
    const accents = new Set<string>();
    for (let i = 0; i <= 8; i += 1) {
      const theme = getKelasTheme(i);
      expect(theme.accent).toMatch(/^#[0-9A-F]{6}$/);
      expect(theme.deep).toMatch(/^#[0-9A-F]{6}$/);
      expect(theme.soft).toMatch(/^#[0-9A-F]{6}$/);
      expect(theme.border).toMatch(/^#[0-9A-F]{6}$/);
      expect(kelasIllustrationSrc(i)).toBe(`/illustrations/kelas/kelas-${i}.svg`);
      keys.add(theme.key);
      accents.add(theme.accent);
    }
    expect(keys.size).toBe(9);
    expect(accents.size).toBe(9);
    expect(getKelasTheme(99).key).toBe("sky");
  });
});

// WCAG 2.x relative luminance and contrast ratio.
function contrast(a: string, b: string): number {
  const [hi, lo] = [a, b]
    .map((hex) => {
      const [r, g, bl] = [1, 3, 5]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    })
    .sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("Kelas button color", () => {
  // Kelas 7 stays under 4.5: its buttons use large bold text, where 3:1 is enough.
  const RATIOS = [5.9, 7.2, 5.1, 6.8, 4.6, 11.4, 7.3, 4.4, 5.2];

  it.each(RATIOS.map((ratio, position) => ({ position, ratio })))(
    "Kelas $position: accent background, the higher-contrast text, $ratio:1",
    ({ position, ratio }) => {
      const theme = getKelasTheme(position);
      const vars = kelasButtonVars(theme);
      const text = vars["--kelas-btn-fg"];
      const other = text === "#FFFFFF" ? "#0E1A2B" : "#FFFFFF";

      expect(vars["--kelas-btn-bg"]).toBe(theme.accent);
      expect(contrast(theme.accent, text)).toBeGreaterThan(contrast(theme.accent, other));
      expect(contrast(theme.accent, text)).toBeCloseTo(ratio, 1);
    },
  );
});
