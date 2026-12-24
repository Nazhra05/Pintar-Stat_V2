"use client";

import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition,
  type CSSProperties,
} from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { LangkahTile } from "@/components/icons/langkah-tile";
import { StepIcon } from "@/components/icons/step-icons";
import {
  JALUR,
  getKelasMeta,
  getKelasTheme,
  kelasButtonVars,
  kelasHref,
  type StepKey,
} from "@/domain/learning/kelas-meta";
import { DetailSheet } from "./detail-sheet";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import type { PathStepStatus } from "@/domain/learning/learner-path";
import "./beranda.css";

export interface KelasPathStep {
  readonly position: number;
  readonly name: string;
  readonly status: PathStepStatus;
  readonly stepKey: StepKey | null;
  /** What the agent can do after this Langkah. */
  readonly skill: string | null;
}

export interface KelasPathClientProps {
  readonly kelasPosition: number;
  readonly kelasName: string;
  readonly gelar: string;
  readonly steps: readonly KelasPathStep[];
  readonly prevCourse: { readonly position: number; readonly name: string } | null;
  readonly nextCourse: { readonly position: number; readonly name: string } | null;
}

// Horizontal place of each tile, in units of the winding step, counted from the identity.
const SHIFTS = [0, 1, 2, 1];

// The links to the previous and next Kelas tag their navigation with one of these types; nothing
// else moves the identity card. It travels when the next Kelas has it on the other side, and
// otherwise makes a small move in the direction of travel (beranda.css).
const CARD_MOVES = {
  "kelas-next-swap": "kelas-travel",
  "kelas-prev-swap": "kelas-travel",
  "kelas-next-stay": "kelas-nudge-next",
  "kelas-prev-stay": "kelas-nudge-prev",
  default: "none",
};

function moveType(direction: "next" | "prev", from: number, to: number): string {
  const stays = getKelasMeta(from)?.pathSide === getKelasMeta(to)?.pathSide;
  return `kelas-${direction}-${stays ? "stay" : "swap"}`;
}

const STATUS_WORD: Record<PathStepStatus, string> = {
  done: "selesai",
  current: "berikutnya",
  upcoming: "terkunci",
};

function Icon({ d }: { readonly d: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const CHECK = "m5 12.5 4.5 4.5L19 7.5";
const LOCK = "M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Zm1.5 0V8a3.5 3.5 0 0 1 7 0v3";

/** The data tile of a Langkah. The illustration of the selected one stands on it. */
function Tile({ step, selected }: { readonly step: KelasPathStep; readonly selected: boolean }) {
  return (
    <span className="bd-tile" aria-hidden="true">
      <LangkahTile status={step.status} selected={selected} className="bd-tile-base" />
      {selected ? (
        <>
          <span className="bd-tile-shadow" />
          <span className="bd-tile-icon">
            <span className="bd-tile-float">
              <StepIcon stepKey={step.stepKey} moving={step.status !== "upcoming"} />
            </span>
          </span>
          {step.status === "current" ? null : (
            <span className="bd-tile-badge">
              <Icon d={step.status === "done" ? CHECK : LOCK} />
            </span>
          )}
        </>
      ) : null}
    </span>
  );
}

export function KelasPathClient({
  kelasPosition,
  kelasName,
  gelar,
  steps,
  prevCourse,
  nextCourse,
}: KelasPathClientProps) {
  const theme = getKelasTheme(kelasPosition);
  const done = steps.filter((s) => s.status === "done").length;
  const allDone = steps.length > 0 && done === steps.length;
  const current = steps.find((s) => s.status === "current");

  const [selectedPosition, setSelectedPosition] = useState(
    (current ?? (allDone ? steps.at(-1) : steps[0]))?.position,
  );
  const selected = steps.find((s) => s.position === selectedPosition);
  const meta = getKelasMeta(kelasPosition);

  const [skillsOpen, setSkillsOpen] = useState(false);

  // "Yang akan kamu kuasai" belongs to the top of the page: it goes once the page is scrolled more
  // than a few pixels. The mark is 21px high at the top of the content column, under the phone bar.
  const topMark = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!topMark.current) return;
    const barHeight = document.querySelector(".app-mobile-bar")?.getBoundingClientRect().height ?? 0;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), {
      rootMargin: `-${barHeight}px 0px 0px`,
    });
    observer.observe(topMark.current);
    return () => observer.disconnect();
  }, []);

  // The page opens with the current Langkah second of the tiles in view: halfway between the top and
  // the action area, but never so far that the tile before it is cut off. The first Langkah, and a
  // second one in plain view, leave the page at the top. The microtask runs after Next.js has put a
  // new page at the top, and still before the paint.
  const trail = useRef<HTMLOListElement>(null);
  const currentIndex = steps.findIndex((s) => s.status === "current");
  useLayoutEffect(() => {
    if (currentIndex < 1) return;
    queueMicrotask(() => {
      const path = trail.current?.getBoundingClientRect();
      const tiles = trail.current?.querySelectorAll(".bd-tile");
      const before = tiles?.[currentIndex - 1]?.getBoundingClientRect();
      const tile = tiles?.[currentIndex]?.getBoundingClientRect();
      const dock = document.querySelector(".bd-action-dock")?.getBoundingClientRect();
      const action = document.querySelector(".bd-action")?.getBoundingClientRect();
      if (!path || !before || !tile || !dock || !action) return;
      const top = document.querySelector(".app-mobile-bar")?.getBoundingClientRect().height ?? 0;
      const bottom = Math.min(action.top, window.innerHeight);
      if (currentIndex === 1 && tile.bottom + window.scrollY <= bottom) return;
      const twice = tile.top + tile.bottom - top;
      // Near the end of the page the action area no longer floats: it scrolls along under the path.
      const under = path.bottom + action.top - dock.top;
      const halfway = Math.max((twice - bottom) / 2, twice - under);
      window.scrollBy({ top: Math.min(halfway, before.top - top), behavior: "instant" });
    });
    // Only when the page opens: selecting a tile does not move it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A locked Langkah waits for the current one. A locked Kelas waits for the Kelas before it,
  // or for all of Kenal Data when it is the first Kelas of a later Jalur (D-43).
  const jalur = meta?.jalur;
  const lockedReason = current
    ? `Kerjakan dulu Langkah “${current.name}”.`
    : prevCourse && getKelasMeta(prevCourse.position)?.jalur === jalur
      ? `Selesaikan Kelas “${prevCourse.name}” untuk membuka Kelas ini.`
      : `Selesaikan ${JALUR["kenal-data"].title} untuk membuka Kelas ini.`;

  return (
    <div
      className={`bd-kelas bd-kelas--${meta?.pathSide ?? "right"}`}
      style={
        {
          ...kelasButtonVars(theme),
          "--kelas-accent": theme.accent,
          "--kelas-on": theme.onAccent,
          "--kelas-deep": theme.deep,
          "--kelas-soft": theme.soft,
          "--kelas-border": theme.border,
          // Names for the transition between Kelas (beranda.css): each Kelas fades by itself.
          "--vt-about": `kelas-about-${kelasPosition}`,
          "--vt-path": `kelas-path-${kelasPosition}`,
          "--vt-pager": `kelas-pager-${kelasPosition}`,
        } as CSSProperties
      }
    >
      <span className="bd-top-mark" ref={topMark} aria-hidden="true" />

      <Link className="bd-path-back" href="/belajar" aria-label="Kembali ke katalog Belajar">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Katalog Belajar</span>
      </Link>

      <div className="bd-kelas-cols">
        <ViewTransition name="kelas-about" share={CARD_MOVES} default="none">
          <header className="bd-kelas-about">
            <ClassIllustration position={kelasPosition} size={240} className="bd-kelas-art" />
            <h1 className="bd-kelas-name">{kelasName}</h1>
            {meta ? <p className="bd-kelas-goal">{meta.goal}</p> : null}
          </header>
        </ViewTransition>

        <div className="bd-kelas-path">
          <button
            type="button"
            className="bd-kelas-bar"
            data-scrolled={scrolled || undefined}
            aria-haspopup="dialog"
            aria-expanded={skillsOpen}
            onClick={() => setSkillsOpen(true)}
          >
            Yang akan kamu kuasai
            <Icon d="m6 9 6 6 6-6" />
          </button>
          <ol className="bd-trail" ref={trail} aria-label={`Urutan Langkah ${kelasName}`}>
            {steps.map((step, index) => (
              <li key={step.position} style={{ "--shift": SHIFTS[index % SHIFTS.length] } as CSSProperties}>
                <button
                  type="button"
                  className={`bd-stop bd-stop--${step.status}`}
                  aria-pressed={step.position === selectedPosition}
                  onClick={() => setSelectedPosition(step.position)}
                >
                  <Tile step={step} selected={step.position === selectedPosition} />
                  <span className="bd-stop-name">
                    {step.name}
                    <span className="bd-sr">, {STATUS_WORD[step.status]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {selected ? (
            // The dock fades out the tiles that scroll behind the action area.
            <div className="bd-action-dock">
              <div className="bd-action" aria-live="polite" aria-atomic="true">
                <p className="bd-action-name">{selected.name}</p>
                {selected.status === "upcoming" ? (
                  <p className="bd-action-locked">
                    <Icon d={LOCK} />
                    <span>Terkunci. {lockedReason}</span>
                  </p>
                ) : (
                  <Link className="bd-btn bd-action-btn" href={langkahHref(kelasPosition, selected.position)}>
                    {selected.status === "done" ? "Buka lagi" : done > 0 ? "Lanjutkan" : "Mulai"}
                  </Link>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {prevCourse || nextCourse ? (
        <nav className="bd-path-pager" aria-label="Pindah Kelas">
          {prevCourse ? (
            <Link
              className="bd-quiet-link"
              href={kelasHref(prevCourse.position)}
              transitionTypes={[moveType("prev", kelasPosition, prevCourse.position)]}
            >
              ← {prevCourse.name}
            </Link>
          ) : (
            <span />
          )}
          {nextCourse ? (
            <Link
              className="bd-quiet-link"
              href={kelasHref(nextCourse.position)}
              transitionTypes={[moveType("next", kelasPosition, nextCourse.position)]}
            >
              {nextCourse.name} →
            </Link>
          ) : null}
        </nav>
      ) : null}

      <DetailSheet open={skillsOpen} onClose={() => setSkillsOpen(false)} title={kelasName}>
        <ul className="ds-step-list">
          {steps.map((step) => (
            <li key={step.position} className={`ds-step-row ds-skill ds-skill--${step.status === "done" ? "done" : "open"}`}>
              <span className="ds-skill-box" aria-hidden="true">
                {step.status === "done" ? <Icon d={CHECK} /> : null}
              </span>
              <span>
                <span className="bd-sr">{step.status === "done" ? "Selesai: " : "Belum selesai: "}</span>
                {step.skill}
              </span>
            </li>
          ))}
        </ul>
        <p className="ds-gelar">
          {allDone ? "Kamu sudah meraih Gelar " : "Selesaikan semuanya untuk meraih Gelar "}
          <strong>{gelar}</strong>.
        </p>
      </DetailSheet>
    </div>
  );
}
