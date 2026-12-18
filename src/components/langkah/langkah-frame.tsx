"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { FocusHeader } from "@/components/shell/focus-header";
import "./langkah.css";

export const SCREENS_PER_LANGKAH = 5;

const RHYTHM = ["Kasus", "Coba", "Lihat", "Namai", "Simpan"];
const INTRO_SCREENS = 2;
const INTRO_EXIT_MS = 150;

export interface LangkahAction {
  label: string;
  onClick: () => void;
}

export interface LangkahFrameProps {
  kelas: number;
  langkah: number;
  title: string;
  /** 1-based screen number in the Kasus, Coba, Lihat, Namai, Simpan rhythm. */
  screen: number;
  pandu: string;
  /** The statistic that reacts: counter, icon strip, chart. Sits above the worksheet. */
  readout?: ReactNode;
  children?: ReactNode;
  /** Omitted on the last screen, where the finish card owns the action. */
  action?: LangkahAction;
  /** Secondary "Kembali" button shown left of the action. */
  back?: () => void;
}

// Readout above, worksheet below (surface brief: .impeccable/surfaces/src-app-belajar.md).
export function LangkahFrame({
  kelas,
  langkah,
  title,
  screen,
  pandu,
  readout,
  children,
  action,
  back,
}: LangkahFrameProps) {
  const label = `Langkah ${kelas}.${langkah}: ${title}`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLDialogElement>(null);
  const firstScreen = useRef(true);
  const [introOpen, setIntroOpen] = useState(false);

  // Only Kasus and the start of Coba open with Pandu in an overlay: shown on every
  // screen it interrupts too often, and the pinned line already carries the task.
  useEffect(() => {
    const dialog = introRef.current;
    if (screen <= INTRO_SCREENS && dialog && !dialog.open) {
      delete dialog.dataset.closing;
      dialog.showModal();
      setIntroOpen(true);
    }
  }, [screen]);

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

  return (
    <div className="screen lk-screen">
      <FocusHeader
        backHref="/belajar"
        backLabel="Keluar"
        label={label}
        currentStep={screen}
        totalSteps={SCREENS_PER_LANGKAH}
      />

      <dialog
        ref={introRef}
        className="lk-intro"
        aria-label="Pengantar layar"
        onClose={handleIntroClose}
        onCancel={(e) => {
          e.preventDefault();
          closeIntro();
        }}
      >
        <p className="lk-intro-stage">{RHYTHM[screen - 1]}</p>
        <Image
          className="lk-intro-face"
          src="/pandu/pointing.webp"
          alt=""
          width={112}
          height={112}
          unoptimized
        />
        <p className="lk-intro-line">
          <span className="lk-sr-only">Pandu: </span>
          {pandu}
        </p>
        <button type="button" className="ps-btn lk-intro-start" onClick={closeIntro}>
          Mulai
        </button>
      </dialog>

      <main className="lk-main">
        <h1 ref={headingRef} className="lk-sr-only" tabIndex={-1}>
          {label}, layar {screen} dari {SCREENS_PER_LANGKAH}
        </h1>

        <div className="lk-pandu">
          <Image
            className="lk-pandu-face"
            src="/pandu/pointing.webp"
            alt=""
            width={56}
            height={56}
            unoptimized
          />
          <p className="lk-pandu-line" aria-live={introOpen ? "off" : "polite"}>
            <span className="lk-sr-only">Pandu: </span>
            {pandu}
          </p>
        </div>

        {readout ? (
          <section className="lk-readout" aria-label="Hasil yang bereaksi">
            {readout}
          </section>
        ) : null}

        {children ? (
          <section className="lk-work" aria-label="Lembar kerja">
            {children}
          </section>
        ) : null}
      </main>

      {action || back ? (
        <div className="lk-actionbar">
          <div className={`lk-actionbar-inner${back ? " lk-actionbar-inner--split" : ""}`}>
            {back ? (
              <button type="button" className="ps-btn lk-back" onClick={back}>
                Kembali
              </button>
            ) : null}
            {action ? (
              <button type="button" className="ps-btn lk-action" onClick={action.onClick}>
                {action.label}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export type FeedbackTone = "wrong" | "hint" | "right";

/** One short message placed next to the control the learner changed. */
export function Feedback({ tone, children }: { tone: FeedbackTone; children: ReactNode }) {
  return (
    // Inserted together with its text, so wrong and hint use role="alert", which is announced reliably.
    <p className={`lk-feedback lk-feedback--${tone}`} role={tone === "right" ? "status" : "alert"}>
      {children}
    </p>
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
