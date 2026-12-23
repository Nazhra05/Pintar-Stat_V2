import { getKelasMeta, getKelasTheme, type KelasTheme } from "@/domain/learning/kelas-meta";
import { builtLangkah, langkahHref } from "@/domain/learning/langkah-catalog";
import type { CourseOverview } from "@/domain/learning/learner-path";

export const LOCKED_GLOW = "#94A3B8";

export type BerandaSlideStatus = "active" | "done" | "locked";

export type BerandaSlide = {
  readonly position: number;
  readonly name: string;
  readonly status: BerandaSlideStatus;
  readonly topLabel: string;
  readonly jalurLabel: string | null;
  readonly progressPct: number;
  readonly targetStepName: string | null;
  readonly href: string | null;
  readonly ctaLabel: string;
  readonly theme: KelasTheme;
  readonly glowColor: string;
};

export function buildBerandaSlides(overview: CourseOverview): BerandaSlide[] {
  const ordered = [...overview].sort((a, b) => a.position - b.position);

  return ordered.map((course) => {
    const steps = [...course.steps].sort((a, b) => a.position - b.position);
    const doneCount = steps.filter((s) => s.status === "done").length;
    const currentStep = steps.find((s) => s.status === "current") ?? null;
    const theme = getKelasTheme(course.position);
    const meta = getKelasMeta(course.position);
    const jalurLabel = meta?.jalur.title.toUpperCase() ?? null;
    const progressPct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

    if (doneCount === 0 && !currentStep) {
      return {
        position: course.position,
        name: course.name,
        status: "locked",
        topLabel: "Terkunci",
        jalurLabel,
        progressPct,
        targetStepName: null,
        href: null,
        ctaLabel: "Terkunci",
        theme,
        glowColor: LOCKED_GLOW,
      };
    }

    if (steps.length > 0 && doneCount === steps.length) {
      const lastStep =
        [...steps].reverse().find((s) => builtLangkah(course.position, s.position)) ?? null;
      return {
        position: course.position,
        name: course.name,
        status: "done",
        topLabel: "Kelas selesai",
        jalurLabel,
        progressPct,
        targetStepName: lastStep?.name ?? null,
        href: lastStep ? langkahHref(course.position, lastStep.position) : null,
        ctaLabel: "Buka lagi",
        theme,
        glowColor: theme.accent,
      };
    }

    const canOpenCurrent =
      currentStep !== null && builtLangkah(course.position, currentStep.position) !== null;

    return {
      position: course.position,
      name: course.name,
      status: "active",
      topLabel: canOpenCurrent ? (doneCount > 0 ? "Lanjutkan belajar" : "Mulai belajar") : "Terkunci",
      jalurLabel,
      progressPct,
      targetStepName: canOpenCurrent ? currentStep.name : null,
      href: canOpenCurrent ? langkahHref(course.position, currentStep.position) : null,
      ctaLabel: canOpenCurrent ? (doneCount > 0 ? "Lanjutkan" : "Mulai") : "Terkunci",
      theme,
      glowColor: canOpenCurrent ? theme.accent : LOCKED_GLOW,
    };
  });
}

export function findInitialSlideIndex(slides: readonly BerandaSlide[]): number {
  const activeIdx = slides.findIndex((s) => s.status === "active");
  if (activeIdx >= 0) return activeIdx;
  if (slides.length > 0 && slides.every((s) => s.status === "done")) {
    return slides.length - 1;
  }
  return 0;
}
