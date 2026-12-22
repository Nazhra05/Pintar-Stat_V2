import { describe, expect, it } from "vitest";
import type { CourseOverview } from "@/domain/learning/learner-path";
import {
  BERANDA_CLASS_ACCENTS,
  LOCKED_GLOW,
  buildBerandaSlides,
  findInitialSlideIndex,
  getBerandaAccent,
} from "./beranda-carousel";

function makeCourse(
  position: number,
  name: string,
  statuses: readonly ("done" | "current" | "upcoming")[],
): CourseOverview[number] {
  return {
    position,
    name,
    title: `Gelar ${position}`,
    steps: statuses.map((status, idx) => ({
      position: idx + 1,
      name: `Langkah ${position}.${idx + 1}`,
      status,
    })),
  };
}

describe("BERANDA_CLASS_ACCENTS & getBerandaAccent", () => {
  it("defines accents for all 9 classes (0-8) with glow colors", () => {
    for (let pos = 0; pos <= 8; pos += 1) {
      const accent = BERANDA_CLASS_ACCENTS[pos];
      expect(accent).toBeDefined();
      expect(accent.bg).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(accent.lip).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(accent.fg).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(accent.fill).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(accent.label).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(accent.glow).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it("falls back to class 0 accent for unknown positions", () => {
    expect(getBerandaAccent(99)).toEqual(BERANDA_CLASS_ACCENTS[0]);
    expect(getBerandaAccent(-1)).toEqual(BERANDA_CLASS_ACCENTS[0]);
  });
});

describe("buildBerandaSlides", () => {
  it("sorts slides by course position and maps part labels", () => {
    const overview: CourseOverview = [
      makeCourse(4, "Peran & Kalender", ["upcoming", "upcoming", "upcoming", "upcoming"]),
      makeCourse(0, "Kenal Data", ["current", "upcoming", "upcoming", "upcoming"]),
      makeCourse(99, "Ekstra", ["upcoming"]),
    ];

    const slides = buildBerandaSlides(overview);
    expect(slides.map((s) => s.position)).toEqual([0, 4, 99]);
    expect(slides[0].partLabel).toBe("KENAL DATA");
    expect(slides[1].partLabel).toBe("KERJAKU SEBAGAI AGEN");
    expect(slides[2].partLabel).toBeNull();
  });

  it("marks locked classes with null href, Terkunci copy, and neutral slate glow", () => {
    const overview: CourseOverview = [
      makeCourse(0, "Kenal Data", ["current", "upcoming", "upcoming", "upcoming"]),
      makeCourse(1, "Tabel Rapi", ["upcoming", "upcoming", "upcoming", "upcoming"]),
    ];

    const [, locked] = buildBerandaSlides(overview);
    expect(locked.status).toBe("locked");
    expect(locked.href).toBeNull();
    expect(locked.targetStepName).toBeNull();
    expect(locked.ctaLabel).toBe("Terkunci");
    expect(locked.topLabel).toBe("Terkunci");
    expect(locked.progressPct).toBe(0);
    expect(locked.glowColor).toBe(LOCKED_GLOW);
  });

  it("targets step 3 (not step 1) when active class has steps 1-2 done", () => {
    const overview: CourseOverview = [
      makeCourse(0, "Kenal Data", ["done", "done", "current", "upcoming"]),
    ];

    const [active] = buildBerandaSlides(overview);
    expect(active.status).toBe("active");
    expect(active.topLabel).toBe("Lanjutkan belajar");
    expect(active.ctaLabel).toBe("Lanjutkan");
    expect(active.targetStepName).toBe("Langkah 0.3");
    expect(active.href).toBe("/belajar/kelas-0/langkah-3");
    expect(active.progressPct).toBe(50);
    expect(active.glowColor).toBe(BERANDA_CLASS_ACCENTS[0].glow);
  });

  it("uses Mulai copy when active class has 0 completed steps", () => {
    const overview: CourseOverview = [
      makeCourse(0, "Kenal Data", ["current", "upcoming", "upcoming", "upcoming"]),
    ];

    const [active] = buildBerandaSlides(overview);
    expect(active.status).toBe("active");
    expect(active.topLabel).toBe("Mulai belajar");
    expect(active.ctaLabel).toBe("Mulai");
    expect(active.targetStepName).toBe("Langkah 0.1");
    expect(active.href).toBe("/belajar/kelas-0/langkah-1");
    expect(active.progressPct).toBe(0);
  });

  it("handles unbuilt active step safely without broken href", () => {
    const overview: CourseOverview = [
      makeCourse(99, "Belum Ada", ["current"]),
    ];

    const [active] = buildBerandaSlides(overview);
    expect(active.status).toBe("active");
    expect(active.href).toBeNull();
    expect(active.targetStepName).toBeNull();
    expect(active.ctaLabel).toBe("Terkunci");
    expect(active.topLabel).toBe("Terkunci");
  });

  it("targets last built step (not step 1) when class is done", () => {
    const overview: CourseOverview = [
      makeCourse(0, "Kenal Data", ["done", "done", "done", "done"]),
      makeCourse(3, "Grafik Jujur", ["done", "done", "done"]),
    ];

    const [k0, k3] = buildBerandaSlides(overview);
    expect(k0.status).toBe("done");
    expect(k0.href).toBe("/belajar/kelas-0/langkah-4");
    expect(k0.targetStepName).toBe("Langkah 0.4");
    expect(k0.ctaLabel).toBe("Buka lagi");
    expect(k0.topLabel).toBe("Kelas selesai");
    expect(k0.progressPct).toBe(100);
    expect(k0.glowColor).toBe(BERANDA_CLASS_ACCENTS[0].glow);

    expect(k3.href).toBe("/belajar/kelas-3/langkah-3");
    expect(k3.targetStepName).toBe("Langkah 3.3");
    expect(k3.glowColor).toBe(BERANDA_CLASS_ACCENTS[3].glow);
  });

  it("computes honest 0-100 progressPct without clamping to 10", () => {
    const overview: CourseOverview = [
      makeCourse(0, "Kenal Data", ["done", "current", "upcoming", "upcoming"]),
      makeCourse(1, "Kosong", []),
      makeCourse(2, "Panjang", [
        "done",
        "current",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
        "upcoming",
      ]),
    ];

    const [k0, k1, k2] = buildBerandaSlides(overview);
    expect(k0.progressPct).toBe(25);
    expect(k1.progressPct).toBe(0);
    expect(k2.progressPct).toBe(5);
  });

  it("never includes Gelar text in any slide field", () => {
    const overview: CourseOverview = [
      makeCourse(0, "Kenal Data", ["done", "done", "done", "done"]),
      makeCourse(1, "Tabel Rapi", ["current", "upcoming", "upcoming", "upcoming"]),
      makeCourse(2, "Hitung Tepat", ["upcoming", "upcoming", "upcoming", "upcoming"]),
    ];

    for (const slide of buildBerandaSlides(overview)) {
      const combined = [
        slide.name,
        slide.topLabel,
        slide.partLabel ?? "",
        slide.targetStepName ?? "",
        slide.ctaLabel,
      ].join(" ");
      expect(combined.toLowerCase()).not.toContain("gelar");
    }
  });
});

describe("findInitialSlideIndex", () => {
  it("returns 0 for empty slides", () => {
    expect(findInitialSlideIndex([])).toBe(0);
  });

  it("returns 0 for fresh learner (first class active)", () => {
    const slides = buildBerandaSlides([
      makeCourse(0, "Kenal Data", ["current", "upcoming"]),
      makeCourse(1, "Tabel Rapi", ["upcoming", "upcoming"]),
    ]);
    expect(findInitialSlideIndex(slides)).toBe(0);
  });

  it("returns active class index for mid-course learner", () => {
    const slides = buildBerandaSlides([
      makeCourse(0, "Kenal Data", ["done", "done"]),
      makeCourse(1, "Tabel Rapi", ["done", "done"]),
      makeCourse(2, "Hitung Tepat", ["current", "upcoming"]),
      makeCourse(3, "Grafik Jujur", ["upcoming", "upcoming"]),
    ]);
    expect(findInitialSlideIndex(slides)).toBe(2);
  });

  it("returns last slide index when all classes are done", () => {
    const slides = buildBerandaSlides([
      makeCourse(0, "Kenal Data", ["done", "done"]),
      makeCourse(1, "Tabel Rapi", ["done", "done"]),
      makeCourse(2, "Hitung Tepat", ["done", "done"]),
    ]);
    expect(findInitialSlideIndex(slides)).toBe(2);
  });

  it("returns 0 when all classes are locked", () => {
    const slides = buildBerandaSlides([
      makeCourse(0, "Kenal Data", ["upcoming", "upcoming"]),
      makeCourse(1, "Tabel Rapi", ["upcoming", "upcoming"]),
    ]);
    expect(findInitialSlideIndex(slides)).toBe(0);
  });
});
