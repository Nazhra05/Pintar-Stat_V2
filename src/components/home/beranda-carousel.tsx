"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import type { BerandaSlide } from "@/domain/learning/beranda-carousel";
import { kelasButtonVars, type KelasTheme } from "@/domain/learning/kelas-meta";

function themeVarsFor(theme: KelasTheme): CSSProperties {
  return {
    ...kelasButtonVars(theme),
    "--kelas-deep": theme.deep,
  } as CSSProperties;
}

function centerScrollLeft(track: HTMLElement, slideEl: HTMLElement): number {
  const trackRect = track.getBoundingClientRect();
  const slideRect = slideEl.getBoundingClientRect();
  return (
    track.scrollLeft +
    (slideRect.left - trackRect.left) -
    (track.clientWidth - slideRect.width) / 2
  );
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

function ChevronIcon({ direction }: { readonly direction: "prev" | "next" }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "prev" ? <path d="M15 6l-6 6 6 6" /> : <path d="M9 6l6 6-6 6" />}
    </svg>
  );
}

export function BerandaCarousel({
  slides,
  initialIndex,
}: {
  readonly slides: readonly BerandaSlide[];
  readonly initialIndex: number;
}) {
  const maxIndex = Math.max(0, slides.length - 1);
  const safeInitial = Math.min(Math.max(0, initialIndex), maxIndex);
  const [activeIndex, setActiveIndex] = useState(safeInitial);
  const currentIndex = Math.min(Math.max(0, activeIndex), maxIndex);
  const activeSlide = slides[currentIndex];

  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const targetIndexRef = useRef<number | null>(null);
  const targetTimerRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const slideEl = slideRefs.current[safeInitial];
    if (!track || !slideEl) return;
    track.scrollLeft = centerScrollLeft(track, slideEl);
  }, [safeInitial]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (targetTimerRef.current !== null) {
        window.clearTimeout(targetTimerRef.current);
      }
    };
  }, []);

  const clearProgrammaticTarget = useCallback(() => {
    targetIndexRef.current = null;
    if (targetTimerRef.current !== null) {
      window.clearTimeout(targetTimerRef.current);
      targetTimerRef.current = null;
    }
  }, []);

  const scrollToSlide = useCallback(
    (index: number) => {
      const clamped = Math.min(Math.max(0, index), maxIndex);
      const track = trackRef.current;
      const slideEl = slideRefs.current[clamped];
      if (!track || !slideEl) return;

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      clearProgrammaticTarget();
      if (!prefersReduced) {
        targetIndexRef.current = clamped;
        targetTimerRef.current = window.setTimeout(clearProgrammaticTarget, 600);
      }

      track.scrollTo({
        left: centerScrollLeft(track, slideEl),
        behavior: prefersReduced ? "auto" : "smooth",
      });
      setActiveIndex(clamped);
    },
    [clearProgrammaticTarget, maxIndex],
  );

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || slides.length === 0) return;

      const trackRect = track.getBoundingClientRect();
      const trackCenter = trackRect.left + trackRect.width / 2;

      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;

      for (let i = 0; i < slides.length; i += 1) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - trackCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }

      if (targetIndexRef.current !== null) {
        if (closestIdx === targetIndexRef.current) {
          clearProgrammaticTarget();
        } else {
          return;
        }
      }

      setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  }, [clearProgrammaticTarget, slides.length]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToSlide(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToSlide(currentIndex + 1);
      }
    },
    [currentIndex, scrollToSlide],
  );

  const handleSlideClickCapture = useCallback(
    (index: number, event: MouseEvent<HTMLDivElement>) => {
      if (index === currentIndex) return;
      event.preventDefault();
      event.stopPropagation();
      scrollToSlide(index);
    },
    [currentIndex, scrollToSlide],
  );

  const heading =
    slides.length === 0
      ? "Belum ada materi"
      : slides.every((s) => s.status === "done")
        ? "Semua kelas sudah kamu selesaikan"
        : "Apa yang mau dipelajari hari ini?";

  return (
    <>
      <div
        className="bd-home-ambient"
        aria-hidden="true"
        style={{ backgroundColor: activeSlide?.glowColor ?? "#009FE3" }}
      />

      <div className="bd-home-shell">
        <div className="bd-home-head">
          <h1 className="bd-home-heading">{heading}</h1>
        </div>

        {slides.length === 0 ? (
          <div className="bd-home-empty">
            <h2 className="bd-home-card-title">Belum ada materi yang tersedia.</h2>
          </div>
        ) : (
          <div className="bd-home-carousel-wrap">
            <button
              type="button"
              className="bd-home-nav-btn bd-home-nav-btn--prev"
              aria-label="Kelas sebelumnya"
              disabled={currentIndex <= 0}
              onClick={() => scrollToSlide(currentIndex - 1)}
            >
              <ChevronIcon direction="prev" />
            </button>

            <div
              ref={trackRef}
              className="bd-home-track"
              role="region"
              aria-roledescription="carousel"
              aria-label="Daftar kelas"
              tabIndex={0}
              onScroll={handleScroll}
              onWheel={clearProgrammaticTarget}
              onTouchStart={clearProgrammaticTarget}
              onPointerDown={clearProgrammaticTarget}
              onKeyDown={handleKeyDown}
            >
              {slides.map((slide, idx) => {
                const isActive = idx === currentIndex;
                const isLocked = slide.status === "locked";

                return (
                  <div
                    key={slide.position}
                    ref={(el) => {
                      slideRefs.current[idx] = el;
                    }}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={slide.name}
                    aria-current={isActive ? "true" : undefined}
                    className={`bd-home-slide${isActive ? " is-active" : ""}`}
                    onClickCapture={(e) => handleSlideClickCapture(idx, e)}
                  >
                    {isLocked ? (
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
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="bd-home-nav-btn bd-home-nav-btn--next"
              aria-label="Kelas berikutnya"
              disabled={currentIndex >= slides.length - 1}
              onClick={() => scrollToSlide(currentIndex + 1)}
            >
              <ChevronIcon direction="next" />
            </button>

            <div className="bd-home-dots" aria-label="Navigasi slide kelas">
              {slides.map((slide, idx) => {
                const isActive = idx === currentIndex;
                const dotColor = isActive
                  ? slide.status === "locked"
                    ? "#64748B"
                    : slide.theme.deep
                  : "#CBD5E1";

                return (
                  <button
                    key={slide.position}
                    type="button"
                    className="bd-home-dot-btn"
                    aria-label={`Lihat ${slide.name}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => scrollToSlide(idx)}
                  >
                    <span
                      className={`bd-home-dot${isActive ? " is-active" : ""}`}
                      style={{ backgroundColor: dotColor }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
