"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import type { BerandaSlide } from "@/domain/learning/beranda-carousel";
import { kelasButtonVars, type KelasTheme } from "@/domain/learning/kelas-meta";
import { CardCarousel } from "./card-carousel";

function themeVarsFor(theme: KelasTheme): CSSProperties {
  return {
    ...kelasButtonVars(theme),
    "--kelas-deep": theme.deep,
  } as CSSProperties;
}

function LockIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function KelasCard({ slide, isActive }: { readonly slide: BerandaSlide; readonly isActive: boolean }) {
  return slide.status === "locked" ? (
    <section
      className="bd-home-card bd-home-card--locked"
      aria-label={slide.name}
    >
      <p className="bd-home-card-label bd-home-card-label--locked">
        <LockIcon />
        <span>{slide.topLabel}</span>
      </p>

      <ClassIllustration
        position={slide.position}
        size={108}
        muted
        className="bd-home-art"
      />

      <h2 className="bd-home-card-title bd-home-card-title--locked">
        {slide.name}
      </h2>

      {slide.jalurLabel ? (
        <p className="bd-home-card-part bd-home-card-part--locked">
          {slide.jalurLabel}
        </p>
      ) : null}

      <div
        className="bd-home-progress"
        role="progressbar"
        aria-label={`Kemajuan ${slide.name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <span className="bd-home-progress-fill" style={{ width: "0%" }} />
      </div>

      <p className="bd-home-next">
        {slide.position === 4
          ? "Selesaikan Kenal Data untuk membuka."
          : "Selesaikan kelas sebelumnya untuk membuka."}
      </p>

      <button
        type="button"
        disabled
        className="bd-home-cta bd-home-cta--locked"
      >
        Terkunci
      </button>
    </section>
  ) : (
    <section
      className="bd-home-card"
      style={themeVarsFor(slide.theme)}
      aria-label={slide.name}
    >
      <p className="bd-home-card-label">{slide.topLabel}</p>

      <ClassIllustration
        position={slide.position}
        size={108}
        className="bd-home-art"
      />

      <h2 className="bd-home-card-title">{slide.name}</h2>

      {slide.jalurLabel ? (
        <p className="bd-home-card-part">{slide.jalurLabel}</p>
      ) : null}

      <div
        className="bd-home-progress"
        role="progressbar"
        aria-label={`Kemajuan ${slide.name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={slide.progressPct}
      >
        <span
          className="bd-home-progress-fill"
          style={{ width: `${slide.progressPct}%` }}
        />
      </div>

      {slide.targetStepName ? (
        <p className="bd-home-next">
          {slide.status === "done" ? "Terakhir dipelajari: " : "Berikutnya: "}
          <span className="bd-home-next-step">{slide.targetStepName}</span>
        </p>
      ) : (
        <p className="bd-home-next">Materi langkah ini sedang disiapkan.</p>
      )}

      {slide.href ? (
        <Link
          href={slide.href}
          className="bd-home-cta"
          tabIndex={isActive ? undefined : -1}
        >
          {slide.ctaLabel}
        </Link>
      ) : (
        <button
          type="button"
          disabled
          className="bd-home-cta bd-home-cta--locked"
        >
          {slide.ctaLabel}
        </button>
      )}
    </section>
  );
}

export function BerandaCarousel({
  slides,
  initialIndex,
}: {
  readonly slides: readonly BerandaSlide[];
  readonly initialIndex: number;
}) {
  if (slides.length === 0) {
    return (
      <div className="bd-home-shell">
        <div className="bd-home-head">
          <h1 className="bd-home-heading">Belum ada materi</h1>
        </div>
        <div className="bd-home-empty">
          <h2 className="bd-home-card-title">Belum ada materi yang tersedia.</h2>
        </div>
      </div>
    );
  }

  return (
    <CardCarousel
      heading={
        slides.every((s) => s.status === "done") ? "Semua kelas sudah kamu selesaikan" : "Apa yang mau dipelajari hari ini?"
      }
      noun="Kelas"
      initialIndex={initialIndex}
      slides={slides.map((slide) => ({
        key: slide.position,
        name: slide.name,
        glow: slide.glowColor,
        dot: slide.status === "locked" ? "#64748B" : slide.theme.deep,
        card: (isActive) => <KelasCard slide={slide} isActive={isActive} />,
      }))}
    />
  );
}
