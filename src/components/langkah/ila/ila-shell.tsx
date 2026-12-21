"use client";

import Link from "next/link";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import "./ila-shell.css";

export interface IlaDockFeedback {
  readonly kind: "wrong" | "right" | "info";
  readonly label: string;
  readonly showWhy?: boolean;
  readonly whyText?: string;
}

export interface IlaShellProps {
  readonly title: string;
  readonly currentStep: number;
  readonly totalSteps: number;
  readonly isCompleteView?: boolean;
  readonly prompt?: string;
  readonly subprompt?: string;
  readonly wide?: boolean;
  readonly canGoBack?: boolean;
  readonly onBack?: () => void;
  readonly feedback?: IlaDockFeedback | null;
  readonly whyOpen?: boolean;
  readonly onToggleWhy?: () => void;
  readonly primaryLabel: string;
  readonly primaryDisabled?: boolean;
  readonly onPrimary?: () => void;
  readonly primaryHref?: string;
  readonly children: ReactNode;
}

export function IlaShell({
  title,
  currentStep,
  totalSteps,
  isCompleteView = false,
  prompt,
  subprompt,
  wide = false,
  canGoBack = false,
  onBack,
  feedback = null,
  whyOpen = false,
  onToggleWhy,
  primaryLabel,
  primaryDisabled = false,
  onPrimary,
  primaryHref,
  children,
}: IlaShellProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const progressRatio = isCompleteView ? 1 : Math.min(1, (currentStep + 1) / totalSteps);

  const dockTone =
    feedback?.kind === "wrong"
      ? "ila-dock--wrong"
      : feedback?.kind === "right"
        ? "ila-dock--right"
        : feedback?.kind === "info"
          ? "ila-dock--info"
          : "";

  const hasBack = Boolean(canGoBack && onBack);

  return (
    <MotionConfig reducedMotion="user">
      <div className="ila-viewport">
        <header className="ila-topbar">
          <div className="ila-topbar-inner">
            <Link href="/belajar" className="ila-exit-link" aria-label="Keluar ke daftar belajar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M15 18l-6-6 6-6"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="ila-btn-label">Keluar</span>
            </Link>

            <div className="ila-progress-center">
              <span className="ila-lesson-title">{title}</span>
              <div
                className="ila-progress-row"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={totalSteps}
                aria-valuenow={isCompleteView ? totalSteps : currentStep + 1}
                aria-label={`Kemajuan belajar ${isCompleteView ? totalSteps : currentStep + 1} dari ${totalSteps}`}
              >
                <div className="ila-progress-track">
                  <motion.div
                    className="ila-progress-fill"
                    initial={false}
                    animate={{ scaleX: progressRatio }}
                    transition={resolveMotionTransition("springLayout", prefersReduced)}
                  />
                </div>
                <div className="ila-step-dots" aria-hidden="true">
                  {Array.from({ length: totalSteps }).map((_, idx) => {
                    const cls =
                      isCompleteView || idx < currentStep
                        ? "ila-step-dot ila-step-dot--done"
                        : idx === currentStep
                          ? "ila-step-dot ila-step-dot--active"
                          : "ila-step-dot";
                    return <span key={idx} className={cls} />;
                  })}
                </div>
              </div>
            </div>

            <span style={{ display: "inline-block", width: 44 }} aria-hidden="true" />
          </div>
        </header>

        <main className={`ila-main ${wide ? "ila-main--wide" : ""}`}>
          {!isCompleteView && (prompt || subprompt) ? (
            <div className="ila-prompt-block">
              {prompt ? <h1 className="ila-prompt">{prompt}</h1> : null}
              {subprompt ? <p className="ila-subprompt">{subprompt}</p> : null}
            </div>
          ) : null}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={isCompleteView ? "summary" : `step-${currentStep}`}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
              style={{ display: "flex", flexDirection: "column", gap: 18 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {!isCompleteView ? (
          <footer className={`ila-dock ${dockTone}`}>
            <div className="ila-dock-inner">
              {feedback?.showWhy && feedback.whyText && whyOpen ? (
                <motion.div
                  className="ila-why-panel"
                  role="region"
                  aria-label="Penjelasan"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  {feedback.whyText}
                </motion.div>
              ) : null}

              <div className="ila-dock-bar">
                <div className="ila-dock-feedback" role="status" aria-live="polite">
                  {feedback ? (
                    <>
                      <span
                        className={`ila-feedback-label ${
                          feedback.kind === "wrong"
                            ? "ila-feedback-label--wrong"
                            : feedback.kind === "right"
                              ? "ila-feedback-label--right"
                              : "ila-feedback-label--info"
                        }`}
                      >
                        {feedback.label}
                      </span>
                      {feedback.showWhy && feedback.whyText && onToggleWhy ? (
                        <button
                          type="button"
                          onClick={onToggleWhy}
                          aria-expanded={whyOpen}
                          className={`ila-why-btn ${
                            feedback.kind === "right"
                              ? "ila-why-btn--right"
                              : "ila-why-btn--wrong"
                          }`}
                        >
                          {whyOpen ? "Tutup" : "Kenapa?"}
                        </button>
                      ) : null}
                    </>
                  ) : null}
                </div>

                <div className={`ila-dock-actions ${hasBack ? "" : "ila-dock-actions--single"}`}>
                  {hasBack ? (
                    <button
                      type="button"
                      onClick={onBack}
                      className="ila-cta ila-cta--secondary"
                    >
                      Kembali
                    </button>
                  ) : null}
                  {primaryHref ? (
                    <Link href={primaryHref} className="ila-cta">
                      {primaryLabel}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={onPrimary}
                      disabled={primaryDisabled}
                      className="ila-cta"
                    >
                      {primaryLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </footer>
        ) : null}
      </div>
    </MotionConfig>
  );
}

export function IlaSummaryCard({
  conceptTitle,
  visual,
  ruleText,
  conceptNote,
  saveState,
  onRetrySave,
  nextHref,
  nextLabel,
  onReplay,
}: {
  readonly conceptTitle: string;
  readonly visual: ReactNode;
  readonly ruleText: string;
  readonly conceptNote: ReactNode;
  readonly saveState: "idle" | "saving" | "saved" | "error";
  readonly onRetrySave: () => void;
  readonly nextHref: string;
  readonly nextLabel: string;
  readonly onReplay: () => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <motion.section
      className="ila-card ila-summary"
      aria-label={`Ringkasan ${conceptTitle}`}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={resolveMotionTransition("springCelebration", prefersReduced)}
    >
      <div className="ila-summary-art">{visual}</div>

      <h1 className="ila-summary-title">{conceptTitle}</h1>

      {saveState === "error" ? (
        <div className="ila-summary-error" role="status" aria-live="polite">
          <span>Hasil belajar belum tersimpan.</span>
          <button type="button" onClick={onRetrySave} className="ila-retry-btn">
            Coba simpan lagi
          </button>
        </div>
      ) : null}

      <div className="ila-summary-rule-box">
        <p className="ila-summary-rule">{ruleText}</p>
      </div>

      <p className="ila-summary-note">{conceptNote}</p>

      <div className="ila-summary-actions">
        <Link href={nextHref} className="ila-cta" style={{ flex: "1 1 180px" }}>
          {nextLabel}
        </Link>
        <button type="button" onClick={onReplay} className="ila-cta ila-cta--secondary">
          Ulangi
        </button>
      </div>
    </motion.section>
  );
}

const stepListeners = new Set<() => void>();

function subscribeStepStorage(callback: () => void) {
  stepListeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    stepListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function readStoredStep(storageKey: string, totalSteps: number): number {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === null) return 0;
    const parsed = Number.parseInt(saved, 10);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < totalSteps) {
      return parsed;
    }
  } catch {
    // Ignore storage errors (private mode / blocked storage).
  }
  return 0;
}

export function useLessonStepPersistence(lessonId: string, totalSteps: number) {
  const storageKey = `ila-progress:${lessonId}`;

  const step = useSyncExternalStore(
    subscribeStepStorage,
    () => readStoredStep(storageKey, totalSteps),
    () => 0
  );

  const updateStep = useCallback(
    (next: number) => {
      try {
        if (next >= totalSteps || next <= 0) {
          window.localStorage.removeItem(storageKey);
        } else {
          window.localStorage.setItem(storageKey, String(next));
        }
      } catch {
        // Ignore storage errors.
      }
      stepListeners.forEach((listener) => listener());
    },
    [storageKey, totalSteps]
  );

  return [step, updateStep] as const;
}

export function formatIdNumber(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 4,
  }).format(value);
}
