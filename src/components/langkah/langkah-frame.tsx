"use client";

import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { FocusHeader } from "@/components/shell/focus-header";
import "./langkah.css";

export const SCREENS_PER_LANGKAH = 5;

const INTRO_SCREENS = 2;
const INTRO_EXIT_MS = 150;
// A second cue beside the tint, so the result never rests on color alone.
const FEEDBACK_ICON: Record<FeedbackTone, string> = { right: "\u2713", wrong: "\u2715", hint: "!" };

export interface LangkahAction {
  label: string;
  /** A button runs onClick; with href the action is a link (the next Langkah after saving). */
  onClick?: () => void;
  href?: string;
  /** Shown but not yet usable: the learner sees where the next step will be. */
  disabled?: boolean;
}

/** A choice or sort answer, shown in the dock in place of the task line (DESIGN.md section 4). */
export interface DockFeedback {
  tone: FeedbackTone;
  text: string;
  /** Optional follow-ups shown under the line: "Lihat petunjuk", "Coba lagi", "Kenapa?". */
  links?: LangkahAction[];
}

export interface LangkahFrameProps {
  kelas: number;
  langkah: number;
  title: string;
  /** 1-based screen number in the Kasus, Coba, Lihat, Namai, Simpan rhythm. */
  screen: number;
  pandu: string;
  /** Replaces Pandu's task line in the dock and tints it. */
  feedback?: DockFeedback | null;
  /** Two-column stage (max 1040px) for side-by-side work; one column (max 640px) otherwise. */
  wide?: boolean;
  children?: ReactNode;
  /** Omitted while the learner still has to act, and on the finish screen. */
  action?: LangkahAction;
  /** Secondary "Kembali" button shown left of the action. */
  back?: () => void;
}

// Header, a centered stage, and a dock that holds Pandu, the task or feedback, and the buttons (DESIGN.md).
export function LangkahFrame({
  kelas,
  langkah,
  title,
  screen,
  pandu,
  feedback,
  wide,
  children,
  action,
  back,
}: LangkahFrameProps) {
  const label = `Langkah ${kelas}.${langkah}: ${title}`;
  // The thinking face appears only after a wrong answer; load it early so it never shows blank.
  preload("/pandu/thinking.webp", { as: "image" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const taskRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLDialogElement>(null);
  const firstScreen = useRef(true);
  const introShown = useRef(new Set<number>());
  const actionPressed = useRef(false);
  const [introOpen, setIntroOpen] = useState(false);

  // Only Kasus and the start of Coba open with Pandu in an overlay, and only on the first
  // visit: shown on every screen, or again after Kembali, it interrupts too often.
  useEffect(() => {
    const dialog = introRef.current;
    if (screen <= INTRO_SCREENS && !introShown.current.has(screen) && dialog && !dialog.open) {
      introShown.current.add(screen);
      delete dialog.dataset.closing;
      dialog.showModal();
      setIntroOpen(true);
    }
  }, [screen]);

  // The pressed action became unusable ("Kartu berikutnya" turned into a disabled "Lanjut"):
  // the browser would drop keyboard focus to the page start, so keep it on the task line.
  useEffect(() => {
    if (actionPressed.current && action?.disabled) taskRef.current?.focus({ preventScroll: true });
    actionPressed.current = false;
  }, [action?.disabled, action?.label]);

  // A new screen replaces the control that had focus; move focus to its heading.
  useEffect(() => {
    if (firstScreen.current) {
      firstScreen.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [screen]);

  // Plays the short exit before the native close.
  function closeIntro() {
    const dialog = introRef.current;
    if (!dialog || dialog.dataset.closing) return;
    dialog.dataset.closing = "true";
    window.setTimeout(() => dialog.close(), INTRO_EXIT_MS);
  }

  function handleIntroClose() {
    setIntroOpen(false);
    headingRef.current?.focus({ preventScroll: true });
  }

  const face = feedback?.tone === "wrong" ? "/pandu/thinking.webp" : "/pandu/pointing.webp";

  return (
    <div className="screen lk-screen">
      <FocusHeader
        backHref="/belajar"
        backLabel="Keluar"
        label={label}
        currentStep={screen}
        totalSteps={SCREENS_PER_LANGKAH}
      />

      {/* Full-screen veil: the lesson stays visible, blurred, behind Pandu. A tap anywhere closes it. */}
      <dialog
        ref={introRef}
        className="lk-intro"
        aria-label="Pengantar layar"
        onClose={handleIntroClose}
        onCancel={(e) => {
          e.preventDefault();
          closeIntro();
        }}
        onClick={closeIntro}
      >
        <div className="lk-intro-body">
          <Image className="lk-intro-face" src="/pandu/pointing.webp" alt="" width={160} height={160} unoptimized />
          <div className="lk-intro-text">
            <p className="lk-intro-line">
              <span className="lk-sr-only">Pandu: </span>
              {pandu}
            </p>
          </div>
        </div>
        <div className="lk-intro-actions">
          <button type="button" className="ps-btn lk-action" onClick={closeIntro}>
            Mulai
          </button>
        </div>
      </dialog>

      <main className="lk-main">
        <h1 ref={headingRef} className="lk-sr-only" tabIndex={-1}>
          {label}, layar {screen} dari {SCREENS_PER_LANGKAH}
        </h1>
        <section className={wide ? "lk-stage lk-stage--wide" : "lk-stage"} aria-label="Lembar kerja">
          {/* The instruction is read first: a heading above the exercise, Pandu beside it (DESIGN.md section 1). */}
          <div className="lk-task">
            <Image className="lk-task-face" src="/pandu/pointing.webp" alt="" width={56} height={56} unoptimized />
            <h2 ref={taskRef} className="lk-task-line" tabIndex={-1} aria-live={introOpen ? undefined : "polite"}>
              {pandu}
            </h2>
          </div>
          {children}
        </section>
      </main>

      {/* The dock holds the buttons, and the answer feedback with Pandu's reaction. */}
      <div className="lk-dock" data-tone={feedback?.tone}>
        <div className="lk-dock-inner">
          {feedback ? (
            <>
              <Image className="lk-dock-face" src={face} alt="" width={56} height={56} unoptimized />
              <p
                key={feedback.text}
                className="lk-dock-line"
                role={feedback.tone === "right" ? "status" : "alert"}
              >
                <span className="lk-dock-icon" aria-hidden="true">
                  {FEEDBACK_ICON[feedback.tone]}
                </span>
                {feedback.text}
                {feedback.links?.length ? (
                  <span className="lk-dock-links">
                    {feedback.links.map((l) => (
                      <button key={l.label} type="button" className="lk-dock-link" onClick={l.onClick}>
                        {l.label}
                      </button>
                    ))}
                  </span>
                ) : null}
              </p>
            </>
          ) : null}
          {back || action ? (
            <div className="lk-dock-actions">
              {back ? (
                <button type="button" className="ps-btn lk-back" onClick={back}>
                  Kembali
                </button>
              ) : null}
              {action?.href ? (
                <Link className="ps-btn lk-action" href={action.href}>
                  {action.label}
                </Link>
              ) : action ? (
                <button
                  type="button"
                  className="ps-btn lk-action"
                  onClick={() => {
                    actionPressed.current = true;
                    action.onClick?.();
                  }}
                  disabled={action.disabled}
                >
                  {action.label}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export type FeedbackTone = "wrong" | "hint" | "right";

/** One short message under a typed cell (DESIGN.md section 4); choice answers go to the dock. */
export function Feedback({
  tone,
  children,
  links,
  live = true,
}: {
  tone: FeedbackTone;
  children: ReactNode;
  /** Follow-ups such as "Lihat petunjuk" or "Kenapa?" (DESIGN.md section 4). */
  links?: LangkahAction[];
  /** False inside a `.lk-result-slot`: the slot is the live region, rendered before its text. */
  live?: boolean;
}) {
  const role = !live ? undefined : tone === "right" ? "status" : "alert";
  return (
    // Inserted together with its text, so wrong and hint use role="alert", which is announced reliably.
    <div className={`lk-feedback lk-feedback--${tone}`} role={role}>
      <p className="lk-feedback-text">
        <span className="lk-dock-icon" aria-hidden="true">
          {FEEDBACK_ICON[tone]}
        </span>
        {children}
      </p>
      {links?.length ? (
        <span className="lk-dock-links">
          {links.map((l) => (
            <button key={l.label} type="button" className="lk-dock-link" onClick={l.onClick}>
              {l.label}
            </button>
          ))}
        </span>
      ) : null}
    </div>
  );
}

/** "Angka contoh" under every table (docs/content/README.md). */
export function SampleNote() {
  return <p className="lk-sample-note">Angka contoh</p>;
}

/** Props every Langkah player receives from its route. */
export interface LangkahPlayerProps {
  title: string;
  nextHref: string;
  nextLabel: string;
}
