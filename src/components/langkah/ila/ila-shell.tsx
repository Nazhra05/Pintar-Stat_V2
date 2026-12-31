"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { StepIcon } from "@/components/icons/step-icons";
import { CalculatorContext, CalculatorIcon, DeskCalculator } from "@/components/langkah/ila/desk-calculator";
import { BulbIcon, HintText } from "@/components/langkah/ila/hint";
import { Moments, type Beat } from "@/components/langkah/ila/moments";
import { RuleFill } from "@/components/langkah/ila/rule-fill";
import { playSound, useMuted, wakeSounds } from "@/components/langkah/ila/sound";
import { useStageSounds } from "@/components/langkah/ila/stage-sounds";
import type { LangkahCard } from "@/components/langkah/cards/langkah-card";
import { CALCULATOR_OFF, pressKey } from "@/domain/learning/calculator";
import type { IlaHint } from "@/domain/learning/hint";
import { stepKeyByTitle, type StepKey } from "@/domain/learning/kelas-meta";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import "./ila-shell.css";

export interface IlaDockFeedback {
  readonly kind: "wrong" | "right" | "info";
  readonly label: string;
  readonly showWhy?: boolean;
  readonly whyText?: string;
  /** The official name of what the learner has just done, in its own strip of the result card. */
  readonly term?: { readonly name: string; readonly lead?: string; readonly note?: string };
}

export type { IlaHint };

export interface IlaInstructionText {
  readonly task: string;
  /**
   * What to weigh or where to look, never what is wrong: one sentence of at most 12 words that
   * stays at the top of the stage.
   */
  readonly onStage: string;
  readonly how: string;
}

/** A screen in three moments (D-67): what is going on, the work alone, and what came of it. */
export interface IlaMoments {
  /** Told once for every `id`, and again from "?". */
  readonly opening: { readonly id: string; readonly beats: readonly Beat[] };
  /** The heading above the work: what to do, with the word of the control. */
  readonly task: string;
  /** Told instead of the result card; the work stays in sight for `after` ms first. */
  readonly result?: { readonly beats: readonly Beat[]; readonly after: number };
}

export interface IlaShellProps {
  readonly title: string;
  readonly stepId?: StepKey;
  readonly currentStep: number;
  readonly totalSteps: number;
  readonly isCompleteView?: boolean;
  readonly prompt?: string;
  readonly subprompt?: string;
  /**
   * What to do on this screen, in a dialog over the stage. It opens by itself the first time and
   * again from the top bar. Use it instead of `prompt`, so that the stage holds only the activity.
   */
  readonly instruction?: IlaInstructionText;
  /**
   * Replaces `instruction` and what the result card says. While something is told nothing else is on
   * the screen, and the primary button is only there when it can be used.
   */
  readonly moments?: IlaMoments;
  /**
   * The way of working it out on this screen. With it the top bar has a calculator, closed until
   * the learner opens it. Give it on every screen of a Langkah or on none: an icon that comes and
   * goes tells where something has to be worked out. With `moments` that is said in words anyway,
   * so there it is given only where it is needed.
   */
  readonly howToCount?: ReactNode;
  /**
   * Feedback is a card that floats above the button bar, so that it reads as content and the
   * buttons stay where they are. Card and primary button share one color: amber to try again, blue
   * to go on. For screens that are sent with the primary button; a series that answers every
   * single card keeps the dock.
   */
  readonly resultCard?: boolean;
  /**
   * For whoever is stuck: from the third wrong result on the same screen the result card offers it
   * behind "Beri petunjuk". Give the one that fits the mistake; without it there is no button.
   */
  readonly hint?: IlaHint;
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

export interface ResolvedDockFeedback {
  readonly kind: IlaDockFeedback["kind"];
  readonly label: string;
  readonly hasWhy: boolean;
  readonly whyOpen: boolean;
  readonly showToggle: boolean;
  readonly whyButtonToneClass: string;
  readonly whyText: string | null;
}

/**
 * Resolves dock feedback visibility so callers can provide immediate diagnostic
 * explanations without a collapsed Kenapa? button, while preserving explicit
 * showWhy/whyOpen control for unmigrated callers.
 */
export function resolveDockFeedback(
  feedback: IlaDockFeedback | null | undefined,
  whyOpen?: boolean,
  hasToggleHandler?: boolean,
  screenSolved?: boolean
): ResolvedDockFeedback | null {
  if (!feedback) return null;
  const whyText = feedback.whyText?.trim() ? feedback.whyText : null;
  const hasWhy = Boolean(whyText) && feedback.showWhy !== false;
  // Once the screen is solved the reason is read before moving on, not left behind a button
  const alwaysOpen = feedback.kind === "right" && Boolean(screenSolved);
  const showToggle = hasWhy && Boolean(hasToggleHandler) && !alwaysOpen;
  const resolvedWhyOpen = hasWhy && (alwaysOpen || (whyOpen ?? !hasToggleHandler));
  const whyButtonToneClass =
    feedback.kind === "right"
      ? "ila-why-btn--right"
      : feedback.kind === "info"
        ? "ila-why-btn--info"
        : "ila-why-btn--wrong";

  return {
    kind: feedback.kind,
    label: feedback.label,
    hasWhy,
    whyOpen: resolvedWhyOpen,
    showToggle,
    whyButtonToneClass,
    whyText,
  };
}

/** Something that is told in steps begins to show after `ms`. */
const at = (ms: number) => ({ "--ila-at": `${Math.round(ms)}ms` }) as CSSProperties;

/** When what decides, the way of doing it and the button of the instruction begin to show, in ms. */
const DECIDES_FROM = 500;
const HOW_FROM = 800;
const START_FROM = 1200;

const TRIES_BEFORE_HINT = 3;

export interface Mistakes {
  readonly screen: string;
  readonly wrong: boolean;
  readonly count: number;
  /** The hint that was opened last on this screen, and at which mistake. */
  readonly read: (IlaHint & { readonly at: number }) | null;
}
export const NO_MISTAKES: Mistakes = { screen: "", wrong: false, count: 0, read: null };

/** Called on every render. Returns `before` itself when nothing has changed. */
export function trackMistakes(before: Mistakes, screen: string, wrong: boolean): Mistakes {
  if (before.screen !== screen) return { screen, wrong, count: wrong ? 1 : 0, read: null };
  if (before.wrong === wrong) return before;
  return { ...before, wrong, count: before.count + (wrong ? 1 : 0) };
}

/** A hint among the moments: the case that went wrong, worked out, and the question for the next one. */
const hintBeat = ({ explain, ask }: IlaHint): Beat => ({ title: "Petunjuk", say: `${explain} ${ask}` });

/** On a phone the picture comes first: the reason opens by itself after this time, in ms. */
const REASON_FROM = 1500;
const SWIPE = 24;

/**
 * What came of the answer. On a phone it is a sheet that can be folded to its title, by its button or
 * with a swipe, because it lies over the picture it talks about; on a wide screen it is always open.
 */
function ResultCard({ kind, title, children }: {
  readonly kind: IlaDockFeedback["kind"];
  readonly title: string;
  readonly children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const from = useRef<number | null>(null);
  const turn = (next: boolean) => {
    setTouched(true);
    setOpen(next);
  };

  useEffect(() => {
    if (touched) return;
    const timer = setTimeout(() => setOpen(true), REASON_FROM);
    return () => clearTimeout(timer);
  }, [touched]);

  return (
    <div className={`ila-result ila-result--${kind} ${open ? "" : "ila-result--folded"}`}>
      <div
        className="ila-result-head"
        onPointerDown={(event) => {
          from.current = event.clientY;
        }}
        onPointerUp={(event) => {
          const way = event.clientY - (from.current ?? event.clientY);
          if (Math.abs(way) >= SWIPE) turn(way < 0);
        }}
      >
        <p className="ila-result-title">{title}</p>
        <button
          type="button"
          className="ila-result-fold"
          aria-label={open ? "Lipat penjelasan" : "Buka penjelasan"}
          aria-expanded={open}
          onClick={() => turn(!open)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="ila-result-body">
        <div>{children}</div>
      </div>
    </div>
  );
}

function SoundToggle() {
  const [muted, toggle] = useMuted();
  return (
    <button
      type="button"
      className="ila-instruction-open ila-sound-toggle"
      aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
      onClick={toggle}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" />
          <path d={muted ? "m16 9.5 5 5m0-5-5 5" : "M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"} />
        </g>
      </svg>
    </button>
  );
}

function IlaInstruction({
  task,
  onStage,
  how,
  hint,
  icon,
  calculator,
  told,
  open,
  onClose,
}: IlaInstructionText & {
  /** The hint that was read on this screen. */
  readonly hint: IlaHint | null;
  readonly icon: ReactNode;
  /** Tells that there is a calculator in the top bar. */
  readonly calculator: boolean;
  /** The first time the task comes first, then how, then the button. */
  readonly told: boolean;
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className={`ila-instruction ${told ? "ila-instruction--told" : ""}`}
      aria-labelledby="ila-instruction-task"
      onClose={onClose}
      onClick={(event) => {
        // The backdrop belongs to the dialog element, the content to the panel inside it
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="ila-instruction-panel">
        {icon}
        <h2 id="ila-instruction-task">{task}</h2>
        <p className="ila-instruction-decides" style={at(DECIDES_FROM)}>{onStage}</p>
        <p style={at(HOW_FROM)}>{how}</p>
        {hint ? <HintText hint={hint} /> : null}
        {calculator ? (
          <p className="ila-instruction-calculator" style={at(HOW_FROM)}>
            <CalculatorIcon /> Butuh menghitung? Kalkulatornya ada di atas.
          </p>
        ) : null}
        <button type="button" className="ila-cta" style={at(START_FROM)} onClick={onClose}>
          Mulai
        </button>
        {/* Last, so that the dialog opens with the focus on Mulai */}
        <SoundToggle />
      </div>
    </dialog>
  );
}

export function IlaShell({
  title,
  stepId,
  currentStep,
  totalSteps,
  isCompleteView = false,
  prompt,
  subprompt,
  instruction,
  moments: ownMoments,
  howToCount,
  resultCard = false,
  hint,
  wide = false,
  canGoBack = false,
  onBack,
  feedback = null,
  whyOpen,
  onToggleWhy,
  primaryLabel,
  primaryDisabled = false,
  onPrimary,
  primaryHref,
  children,
}: IlaShellProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const moments = isCompleteView ? undefined : ownMoments;
  const progressRatio = isCompleteView ? 1 : Math.min(1, (currentStep + 1) / totalSteps);
  const resolvedFeedback = resolveDockFeedback(
    moments ? null : feedback,
    whyOpen,
    Boolean(onToggleWhy),
    !primaryDisabled
  );
  const resolvedStepKey = stepId ?? stepKeyByTitle(title);

  const dockTone =
    feedback?.kind === "wrong"
      ? "ila-dock--wrong"
      : feedback?.kind === "right"
        ? "ila-dock--right"
        : feedback?.kind === "info"
          ? "ila-dock--info"
          : "";

  const hasBack = Boolean(canGoBack && onBack);

  // Each task opens once. After the summary the Langkah starts again, with its instructions.
  const [readTasks, setReadTasks] = useState<readonly string[]>([]);
  const [reopened, setReopened] = useState(false);
  if (isCompleteView && readTasks.length > 0) setReadTasks([]);
  const taskId = moments?.opening.id ?? instruction?.task;
  const instructionOpen = taskId !== undefined && (reopened || !readTasks.includes(taskId));
  const closeInstruction = () => {
    setReopened(false);
    if (taskId !== undefined && !readTasks.includes(taskId)) setReadTasks([...readTasks, taskId]);
  };

  // The sum stays while a screen is tried again, and a new screen starts at 0
  const [calculator, setCalculator] = useState(CALCULATOR_OFF);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [countedOn, setCountedOn] = useState(currentStep);
  if (countedOn !== currentStep) {
    setCountedOn(currentStep);
    setCalculator(CALCULATOR_OFF);
  }
  if (isCompleteView && calculatorOpen) setCalculatorOpen(false);
  const hasCalculator = howToCount !== undefined && !isCompleteView;
  const screenKey = isCompleteView ? "summary" : `step-${currentStep}`;

  const [counted, setMistakes] = useState(NO_MISTAKES);
  const mistakes = trackMistakes(counted, screenKey, feedback?.kind === "wrong");
  if (mistakes !== counted) setMistakes(mistakes);
  const hintOnCard = mistakes.wrong && mistakes.read?.at === mistakes.count ? mistakes.read : null;
  // After the first mistake on a screen, once the learner is back at the task. A new task opens its
  // instruction by itself, which would lie over it; opening "?" by hand must not play it again.
  const pointsToInstruction = mistakes.count === 1 && !mistakes.wrong && (reopened || !instructionOpen);
  const offersHint = hint !== undefined && mistakes.wrong && mistakes.count >= TRIES_BEFORE_HINT;
  const readHint = () => hint && setMistakes({ ...mistakes, read: { ...hint, at: mistakes.count } });
  const primaryButton = useRef<HTMLButtonElement>(null);

  // A new screen starts at its question, not at the scroll position of the previous one
  const shownScreen = useRef(screenKey);
  const tapped = useRef(false);
  const stageSounds = useStageSounds();
  useEffect(() => {
    if (shownScreen.current === screenKey) return;
    shownScreen.current = screenKey;
    window.scrollTo({ top: 0, behavior: "instant" });
    // Coming back to a Langkah jumps to the saved screen by itself, before anything was tapped
    if (tapped.current) void playSound(screenKey === "summary" ? "done" : "next");
  }, [screenKey]);

  // Behind the summary the step is back at 0, where an old result can still stand
  const result = !isCompleteView && feedback && feedback.kind !== "info" ? feedback.kind : null;
  const resultLabel = feedback?.label;

  // The work stays in sight for a moment, so that what has changed on it is seen
  const [resultTold, setResultTold] = useState(false);
  const tellAfter = result ? moments?.result?.after : undefined;
  useEffect(() => {
    if (tellAfter === undefined) return;
    const timer = setTimeout(() => setResultTold(true), tellAfter);
    return () => {
      clearTimeout(timer);
      setResultTold(false);
    };
  }, [tellAfter]);

  let told: { readonly key: string; readonly view: ReactNode } | null = null;
  if (moments && instructionOpen) {
    const read = reopened && mistakes.read ? [hintBeat(mistakes.read)] : [];
    told = {
      key: `${moments.opening.id}-${reopened}`,
      view: (
        <Moments
          beats={[...moments.opening.beats, ...read]}
          label={reopened ? "Kembali ke tugas" : "Mulai"}
          onDone={closeInstruction}
        />
      ),
    };
  } else if (moments?.result && result && resultTold) {
    told = {
      key: `${screenKey}-${mistakes.count}-${result}-${hintOnCard !== null}`,
      view: (
        <Moments
          beats={hintOnCard ? [hintBeat(hintOnCard)] : moments.result.beats}
          tone={result}
          label={primaryLabel}
          onDone={() => onPrimary?.()}
        >
          {offersHint && !hintOnCard ? (
            <button type="button" className="ila-hint-open" onClick={readHint}>
              <BulbIcon /> Beri petunjuk
            </button>
          ) : null}
        </Moments>
      ),
    };
  }
  const toldKey = told?.key;
  useEffect(() => {
    if (toldKey) window.scrollTo({ top: 0, behavior: "instant" });
  }, [toldKey]);

  // What is told needs the place; afterwards the calculator is back
  const counting = hasCalculator && calculatorOpen && !resolvedFeedback && !told;
  const hidesPrimary = moments !== undefined && primaryDisabled;
  const hasDock =
    !isCompleteView && (!moments || (!told && !result && (hasBack || counting || !primaryDisabled)));
  useEffect(() => {
    if (result) void playSound(result);
  }, [result, resultLabel]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`ila-viewport ${counting ? "ila-viewport--counting" : ""}`}
        onClickCapture={() => {
          tapped.current = true;
          wakeSounds();
        }}
      >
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
                {ownMoments ? null : (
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
                )}
              </div>
            </div>

            <div className="ila-topbar-tools">
              {hasCalculator ? (
                <button
                  type="button"
                  // It moves once, when the first instruction that names it has closed
                  className={`ila-instruction-open ila-calculator-open ${readTasks.length > 0 && !told ? "ila-calculator-open--known" : ""}`}
                  aria-label={calculatorOpen ? "Tutup kalkulator" : "Buka kalkulator"}
                  aria-expanded={calculatorOpen}
                  disabled={resolvedFeedback !== null || told !== null}
                  onClick={() => setCalculatorOpen(!calculatorOpen)}
                >
                  <CalculatorIcon />
                </button>
              ) : null}
              {moments && instructionOpen ? (
                // In the place of "?", which has nothing to tell while the story is told
                <SoundToggle />
              ) : taskId !== undefined ? (
                <button
                  type="button"
                  disabled={told !== null}
                  className={`ila-instruction-open ${pointsToInstruction ? "ila-instruction-open--look" : ""}`}
                  aria-label="Lihat petunjuk"
                  onClick={() => setReopened(true)}
                >
                  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                    <circle cx="13" cy="13" r="11" stroke="currentColor" strokeWidth="2" />
                    <path
                      d="M9.8 10.2c.2-1.9 1.5-3 3.3-3 1.9 0 3.2 1.1 3.2 2.7 0 2.3-3.2 2.4-3.2 4.7"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <circle cx="13" cy="18.5" r="1.4" fill="currentColor" />
                  </svg>
                </button>
              ) : (
                <span style={{ display: "inline-block", width: 44 }} aria-hidden="true" />
              )}
            </div>
          </div>
        </header>

        {instruction ? (
          <IlaInstruction
            {...instruction}
            hint={reopened ? mistakes.read : null}
            icon={
              currentStep === 0 && resolvedStepKey ? <StepIcon stepKey={resolvedStepKey} size={88} /> : null
            }
            calculator={hasCalculator && currentStep === 0}
            told={!reopened}
            open={instructionOpen}
            onClose={closeInstruction}
          />
        ) : null}

        <main
          className={`ila-main ${wide ? "ila-main--wide" : ""} ${taskId === undefined ? "" : "ila-main--stage-only"}`}
          {...(told ? {} : stageSounds)}
        >
          {instruction ? <h1 className="ila-sr-only">{instruction.task}</h1> : null}
          {told ? <h1 className="ila-sr-only">{title}</h1> : null}
          {!isCompleteView && (prompt || subprompt) ? (
            currentStep === 0 && resolvedStepKey ? (
              <div className="ila-prompt-block ila-prompt-block--with-icon">
                <span className="ila-prompt-icon" aria-hidden="true">
                  <StepIcon stepKey={resolvedStepKey} size={72} className="ila-prompt-svg" />
                </span>
                <div className="ila-prompt-copy">
                  {prompt ? <h1 className="ila-prompt">{prompt}</h1> : null}
                  {subprompt ? <p className="ila-subprompt">{subprompt}</p> : null}
                </div>
              </div>
            ) : (
              <div className="ila-prompt-block">
                {prompt ? <h1 className="ila-prompt">{prompt}</h1> : null}
                {subprompt ? <p className="ila-subprompt">{subprompt}</p> : null}
              </div>
            )
          ) : null}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={toldKey ?? screenKey}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: prefersReduced ? 0 : -8,
                // Between moments the next tap comes soon, and must not land on what is leaving
                ...(ownMoments ? { transition: { duration: 0.12 } } : {}),
              }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
              style={{ display: "flex", flexDirection: "column", gap: 18 }}
            >
              {instruction ? <p className="ila-on-stage">{instruction.onStage}</p> : null}
              {moments && !told ? <h1 className="ila-on-stage">{moments.task}</h1> : null}
              {told?.view ?? (
                <CalculatorContext value={{ calculator, open: counting, write: setCalculator }}>{children}</CalculatorContext>
              )}
              {!isCompleteView && currentStep === 0 && (!moments || (instructionOpen && !reopened)) ? (
                <p className="ila-example-note">Angka dan tabel di latihan ini hanya contoh.</p>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </main>

        {hasDock ? (
          <footer className={`ila-dock ${resultCard ? "ila-dock--result" : dockTone}`}>
            {resultCard ? (
              <div className="ila-result-slot" role="status" aria-live="polite">
                <AnimatePresence initial={false}>
                  {resolvedFeedback ? (
                    // The slot ends at the top edge of the bar, so the card slides out from behind it
                    <motion.div
                      key={resolvedFeedback.label}
                      className="ila-result-slide"
                      initial={prefersReduced ? { opacity: 0 } : { y: "100%" }}
                      animate={prefersReduced ? { opacity: 1 } : { y: "0%" }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { y: "100%", transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }
                      }
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {hintOnCard ? (
                        <div className={`ila-result ila-result--${resolvedFeedback.kind}`}>
                          <HintText hint={hintOnCard} />
                        </div>
                      ) : (
                        <ResultCard kind={resolvedFeedback.kind} title={resolvedFeedback.label}>
                            {resolvedFeedback.whyText ? <p>{resolvedFeedback.whyText}</p> : null}
                            {feedback?.term ? (
                              <div className="ila-result-term">
                                <p>
                                  {feedback.term.lead ?? "Cara ini namanya"} <strong>{feedback.term.name}</strong>
                                </p>
                                {feedback.term.note ? <p>{feedback.term.note}</p> : null}
                              </div>
                            ) : null}
                            {offersHint ? (
                              <button
                                type="button"
                                className="ila-hint-open"
                                onClick={() => {
                                  readHint();
                                  // This button goes away, so the keyboard moves on to the next try
                                  primaryButton.current?.focus();
                                }}
                              >
                                <BulbIcon /> Beri petunjuk
                              </button>
                            ) : null}
                        </ResultCard>
                      )}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            ) : null}
            <div className="ila-dock-inner">
              {counting ? (
                <div className="ila-calculator-slot">
                  <DeskCalculator
                    calculator={calculator}
                    onKey={(key) => setCalculator(pressKey(calculator, key))}
                    howToCount={howToCount}
                  />
                </div>
              ) : null}
              {!resultCard && resolvedFeedback?.whyOpen && resolvedFeedback.whyText ? (
                <motion.div
                  className="ila-why-panel"
                  role="region"
                  aria-label="Penjelasan"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  {resolvedFeedback.whyText}
                </motion.div>
              ) : null}

              <div className="ila-dock-bar">
                {resultCard ? null : (
                  <div className="ila-dock-feedback" role="status" aria-live="polite">
                    {resolvedFeedback ? (
                      <>
                        <span
                          className={`ila-feedback-label ${
                            resolvedFeedback.kind === "wrong"
                              ? "ila-feedback-label--wrong"
                              : resolvedFeedback.kind === "right"
                                ? "ila-feedback-label--right"
                                : "ila-feedback-label--info"
                          }`}
                        >
                          {resolvedFeedback.label}
                        </span>
                        {resolvedFeedback.showToggle && onToggleWhy ? (
                          <button
                            type="button"
                            onClick={onToggleWhy}
                            aria-expanded={resolvedFeedback.whyOpen}
                            className={`ila-why-btn ${resolvedFeedback.whyButtonToneClass}`}
                          >
                            {resolvedFeedback.whyOpen ? "Tutup" : "Kenapa?"}
                          </button>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                )}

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
                  {hidesPrimary ? null : primaryHref ? (
                    <Link href={primaryHref} className="ila-cta">
                      {primaryLabel}
                    </Link>
                  ) : (
                    <button
                      ref={primaryButton}
                      type="button"
                      onClick={onPrimary}
                      disabled={primaryDisabled}
                      className={`ila-cta ${
                        resultCard && resolvedFeedback?.kind === "wrong" ? "ila-cta--retry" : ""
                      }`}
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

/** When the first sentence of the rule, the note and the buttons of the summary begin to show, in ms. */
const RULE_FROM = 500;
const NOTE_FROM = 2000;
const BUTTONS_FROM = 2300;

/** Rules that were replayed in this visit: they do not have to be told again. */
const toldRules = new Set<string>();

export function splitSentences(text: string): readonly string[] {
  return text.match(/\S.*?(?:[.!?](?=\s+\p{Lu})|$)/gu) ?? [text];
}

export function IlaSummaryCard({
  card: { title, art, rule, note, fill },
  saveState,
  onRetrySave,
  nextHref,
  nextLabel,
  onReplay,
}: {
  readonly card: LangkahCard;
  readonly saveState: "idle" | "saving" | "saved" | "error";
  readonly onRetrySave: () => void;
  readonly nextHref: string;
  readonly nextLabel: string;
  readonly onReplay: () => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [told] = useState(() => !toldRules.has(title));
  const sentences = splitSentences(rule);
  // The learner completes the card once; a replay shows it whole
  const task = told ? fill : undefined;
  const [open, setOpen] = useState(task !== undefined);
  const close = useCallback(() => setOpen(false), []);
  const state = task ? (open ? "ila-summary--open" : "ila-summary--filled") : "";

  return (
    <motion.section
      className={`ila-card ila-summary ${told ? "ila-summary--told" : ""} ${state}`}
      aria-label={`Ringkasan ${title}`}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={resolveMotionTransition("springCelebration", prefersReduced)}
    >
      {/* While words are missing the picture does not name them, for a screen reader neither */}
      <div className="ila-summary-art" aria-hidden={open}>
        {art}
      </div>

      <h1 className="ila-summary-title">{title}</h1>

      {saveState === "error" ? (
        <div className="ila-summary-error" role="status" aria-live="polite">
          <span>Hasil belajar belum tersimpan.</span>
          <button type="button" onClick={onRetrySave} className="ila-retry-btn">
            Coba simpan lagi
          </button>
        </div>
      ) : null}

      {task ? (
        <RuleFill rule={rule} task={task} note={note} style={at(NOTE_FROM)} done={!open} onHolds={close} />
      ) : (
        <>
          <div className="ila-summary-rule-box">
            <p className="ila-summary-rule">
              {sentences.map((sentence, i) => (
                <Fragment key={sentence}>
                  <span style={at(RULE_FROM + (i * (NOTE_FROM - RULE_FROM)) / sentences.length)}>{sentence}</span>{" "}
                </Fragment>
              ))}
            </p>
          </div>

          <p className="ila-summary-note" style={at(NOTE_FROM)}>
            {note}
          </p>
        </>
      )}

      <div className="ila-summary-actions" style={at(BUTTONS_FROM)}>
        {open ? (
          <button type="button" className="ila-cta ila-summary-next" disabled>
            {nextLabel}
          </button>
        ) : (
          <Link href={nextHref} className="ila-cta ila-summary-next">
            {nextLabel}
          </Link>
        )}
        <button
          type="button"
          onClick={() => {
            toldRules.add(title);
            onReplay();
          }}
          className="ila-cta ila-cta--secondary"
        >
          Ulangi
        </button>
      </div>
    </motion.section>
  );
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Step persistence store with an in-memory fallback so lessons remain playable
 * when browser storage is blocked or throws, and clears cleanly on completion.
 */
export function createLessonStepStore(getStorage?: () => StorageLike | null) {
  const listeners = new Set<() => void>();
  const memorySteps = new Map<string, number>();

  const resolveStorage = (): StorageLike | null => {
    try {
      if (getStorage) return getStorage();
      return typeof window !== "undefined" ? window.localStorage : null;
    } catch {
      return null;
    }
  };

  const notify = () => {
    listeners.forEach((listener) => listener());
  };

  const readStep = (storageKey: string, totalSteps: number): number => {
    if (!Number.isInteger(totalSteps) || totalSteps <= 0) return 0;

    const memoryValue = memorySteps.get(storageKey);
    if (memoryValue !== undefined) {
      return memoryValue >= 0 && memoryValue < totalSteps ? memoryValue : 0;
    }

    const storage = resolveStorage();
    if (!storage) return 0;

    try {
      const saved = storage.getItem(storageKey);
      if (saved === null) return 0;
      const parsed = Number.parseInt(saved, 10);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < totalSteps) {
        return parsed;
      }
    } catch {
      // Ignore storage errors (private mode / blocked storage).
    }
    return 0;
  };

  const clearStep = (storageKey: string) => {
    // Store 0 in memory so readStep stays at 0 even if removeItem throws.
    memorySteps.set(storageKey, 0);
    const storage = resolveStorage();
    if (storage) {
      try {
        storage.removeItem(storageKey);
      } catch {
        // Ignore storage errors.
      }
    }
    notify();
  };

  const writeStep = (storageKey: string, totalSteps: number, next: number) => {
    if (!Number.isInteger(next) || next <= 0 || next >= totalSteps) {
      clearStep(storageKey);
      return;
    }

    memorySteps.set(storageKey, next);
    const storage = resolveStorage();
    if (storage) {
      try {
        storage.setItem(storageKey, String(next));
      } catch {
        // Ignore storage errors; memorySteps keeps in-session progress.
      }
    }
    notify();
  };

  const subscribe = (callback: () => void) => {
    listeners.add(callback);
    if (typeof window === "undefined") {
      return () => {
        listeners.delete(callback);
      };
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === null) {
        memorySteps.clear();
      } else {
        memorySteps.delete(event.key);
      }
      callback();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(callback);
      window.removeEventListener("storage", onStorage);
    };
  };

  return { readStep, writeStep, clearStep, subscribe };
}

const defaultStepStore = createLessonStepStore();

export function useLessonStepPersistence(lessonId: string, totalSteps: number) {
  const storageKey = `ila-progress:${lessonId}`;

  const step = useSyncExternalStore(
    defaultStepStore.subscribe,
    () => defaultStepStore.readStep(storageKey, totalSteps),
    () => 0
  );

  const updateStep = useCallback(
    (next: number) => {
      defaultStepStore.writeStep(storageKey, totalSteps, next);
    },
    [storageKey, totalSteps]
  );

  const clearStep = useCallback(() => {
    defaultStepStore.clearStep(storageKey);
  }, [storageKey]);

  return [step, updateStep, clearStep] as const;
}

export function formatIdNumber(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 4,
  }).format(value);
}
