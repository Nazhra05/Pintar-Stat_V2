import { getKelasMeta } from "@/domain/learning/kelas-meta";
import { builtLangkah, langkahHref } from "@/domain/learning/langkah-catalog";
import type { CourseOverview } from "@/domain/learning/learner-path";

export type BerandaAccent = {
  readonly bg: string;
  readonly lip: string;
  readonly fg: string;
  readonly fill: string;
  readonly label: string;
  readonly glow: string;
};

export const BERANDA_CLASS_ACCENTS: Record<number, BerandaAccent> = {
  0: {
    bg: "#0073A8",
    lip: "#005A85",
    fg: "#FFFFFF",
    fill: "#0073A8",
    label: "#0073A8",
    glow: "#009FE3",
  },
  1: {
    bg: "#0F766E",
    lip: "#0B5C56",
    fg: "#FFFFFF",
    fill: "#0F766E",
    label: "#0F766E",
    glow: "#36B9A0",
  },
  2: {
    bg: "#6758E8",
    lip: "#4C3EC4",
    fg: "#FFFFFF",
    fill: "#6758E8",
    label: "#4C3EC4",
    glow: "#6758E8",
  },
  3: {
    bg: "#C23B32",
    lip: "#962B24",
    fg: "#FFFFFF",
    fill: "#C23B32",
    label: "#C23B32",
    glow: "#FF7970",
  },
  4: {
    bg: "#5060E0",
    lip: "#3B4BC2",
    fg: "#FFFFFF",
    fill: "#5060E0",
    label: "#3B4BC2",
    glow: "#5869E8",
  },
  5: {
    bg: "#FFC857",
    lip: "#D99B1F",
    fg: "#0E1A2B",
    fill: "#9A6000",
    label: "#9A6000",
    glow: "#FFC857",
  },
  6: {
    bg: "#0E7C8F",
    lip: "#0A5E6D",
    fg: "#FFFFFF",
    fill: "#0E7C8F",
    label: "#0E7490",
    glow: "#22B8CF",
  },
  7: {
    bg: "#9333EA",
    lip: "#7E22CE",
    fg: "#FFFFFF",
    fill: "#9333EA",
    label: "#7E22CE",
    glow: "#A855F7",
  },
  8: {
    bg: "#2563EB",
    lip: "#1D4ED8",
    fg: "#FFFFFF",
    fill: "#2563EB",
    label: "#1D4ED8",
    glow: "#2563EB",
  },
};

export const LOCKED_GLOW = "#94A3B8";

export function getBerandaAccent(position: number): BerandaAccent {
  return BERANDA_CLASS_ACCENTS[position] ?? BERANDA_CLASS_ACCENTS[0];
}

export type BerandaSlideStatus = "active" | "done" | "locked";

export type BerandaSlide = {
  readonly position: number;
  readonly name: string;
  readonly status: BerandaSlideStatus;
  readonly topLabel: string;
  readonly partLabel: string | null;
  readonly progressPct: number;
  readonly targetStepName: string | null;
  readonly href: string | null;
  readonly ctaLabel: string;
  readonly accent: BerandaAccent;
  readonly glowColor: string;
};

export function buildBerandaSlides(overview: CourseOverview): BerandaSlide[] {
  const ordered = [...overview].sort((a, b) => a.position - b.position);

  return ordered.map((course) => {
    const steps = [...course.steps].sort((a, b) => a.position - b.position);
    const doneCount = steps.filter((s) => s.status === "done").length;
    const currentStep = steps.find((s) => s.status === "current") ?? null;
    const accent = getBerandaAccent(course.position);
    const meta = getKelasMeta(course.position);
    const partLabel =
      meta?.partId === "part-a"
        ? "KENAL DATA"
        : meta?.partId === "part-b"
          ? "KERJAKU SEBAGAI AGEN"
          : null;
    const progressPct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

    if (doneCount === 0 && !currentStep) {
      return {
        position: course.position,
        name: course.name,
        status: "locked",
        topLabel: "Terkunci",
        partLabel,
        progressPct,
        targetStepName: null,
        href: null,
        ctaLabel: "Terkunci",
        accent,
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
        partLabel,
        progressPct,
        targetStepName: lastStep?.name ?? null,
        href: lastStep ? langkahHref(course.position, lastStep.position) : null,
        ctaLabel: "Buka lagi",
        accent,
        glowColor: accent.glow,
      };
    }

    const canOpenCurrent =
      currentStep !== null && builtLangkah(course.position, currentStep.position) !== null;

    return {
      position: course.position,
      name: course.name,
      status: "active",
      topLabel: canOpenCurrent ? (doneCount > 0 ? "Lanjutkan belajar" : "Mulai belajar") : "Terkunci",
      partLabel,
      progressPct,
      targetStepName: canOpenCurrent ? currentStep.name : null,
      href: canOpenCurrent ? langkahHref(course.position, currentStep.position) : null,
      ctaLabel: canOpenCurrent ? (doneCount > 0 ? "Lanjutkan" : "Mulai") : "Terkunci",
      accent,
      glowColor: canOpenCurrent ? accent.glow : LOCKED_GLOW,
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
