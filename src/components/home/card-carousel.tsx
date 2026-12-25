"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

export interface CarouselSlide {
  readonly key: number;
  readonly name: string;
  /** Color of the light at the bottom of the page while this one is in the middle. */
  readonly glow: string;
  readonly dot: string;
  /** Only what stands in the middle may be reached with the keyboard. */
  readonly card: (isActive: boolean) => ReactNode;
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

/** Large cards side by side, one in the middle: the Kelas on Beranda, the cards of a Kelas in Pustaka. */
export function CardCarousel({
  heading,
  slides,
  initialIndex,
  noun,
  className = "",
}: {
  readonly heading: string;
  readonly slides: readonly CarouselSlide[];
  readonly initialIndex: number;
  /** What one slide is, for screen readers: "Kelas" or "Kartu". */
  readonly noun: string;
  readonly className?: string;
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

  return (
    <>
      <div className="bd-home-ambient" aria-hidden="true" style={{ backgroundColor: activeSlide?.glow }} />

      <div className={`bd-home-shell ${className}`}>
        <div className="bd-home-head">
          <h1 className="bd-home-heading">{heading}</h1>
        </div>

        <div className="bd-home-carousel-wrap">
          <button
            type="button"
            className="bd-home-nav-btn bd-home-nav-btn--prev"
            aria-label={`${noun} sebelumnya`}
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
            aria-label={`Daftar ${noun.toLowerCase()}`}
            tabIndex={0}
            onScroll={handleScroll}
            onWheel={clearProgrammaticTarget}
            onTouchStart={clearProgrammaticTarget}
            onPointerDown={clearProgrammaticTarget}
            onKeyDown={handleKeyDown}
          >
            {slides.map(({ key, name, card }, idx) => (
              <div
                key={key}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={name}
                aria-current={idx === currentIndex ? "true" : undefined}
                className={`bd-home-slide${idx === currentIndex ? " is-active" : ""}`}
                onClickCapture={(e) => handleSlideClickCapture(idx, e)}
              >
                {card(idx === currentIndex)}
              </div>
            ))}
          </div>

          <button
            type="button"
            className="bd-home-nav-btn bd-home-nav-btn--next"
            aria-label={`${noun} berikutnya`}
            disabled={currentIndex >= slides.length - 1}
            onClick={() => scrollToSlide(currentIndex + 1)}
          >
            <ChevronIcon direction="next" />
          </button>

          <div className="bd-home-dots" aria-label={`Navigasi slide ${noun.toLowerCase()}`}>
            {slides.map(({ key, name, dot }, idx) => (
              <button
                key={key}
                type="button"
                className="bd-home-dot-btn"
                aria-label={`Lihat ${name}`}
                aria-current={idx === currentIndex ? "true" : undefined}
                onClick={() => scrollToSlide(idx)}
              >
                <span
                  className={`bd-home-dot${idx === currentIndex ? " is-active" : ""}`}
                  style={{ backgroundColor: idx === currentIndex ? dot : "#CBD5E1" }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
