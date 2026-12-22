"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
} from "@/components/langkah/ila/ila-shell";
import {
  resolveErrorFeedbackAnimation,
  resolveMotionTransition,
} from "@/domain/learning/ila-motion";
import {
  BAR_DECISION_SCREENS_0_4,
  HANDOVER_CORRECT_ID,
  HANDOVER_STOPS,
  SCREEN_5_PROMPT,
  SUMMARY_0_4,
  TOTAL_STEPS_0_4,
  createInitialScreenState,
  formatBarValue,
  getDockFeedback04,
  retryScreen04,
  selectOption04,
  submitCommit04,
  submitDiscovery04,
  type BarDecisionScreen,
  type HandoverStop,
  type ScreenState04,
} from "@/domain/learning/kelas-0-4";
import "./langkah-0-4.css";

interface Langkah04Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

function createInitialStates(): ScreenState04[] {
  return Array.from({ length: TOTAL_STEPS_0_4 }, () =>
    createInitialScreenState()
  );
}

function StopIcon({ id }: { readonly id: string }) {
  if (id === "lapangan") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="5"
          y="4"
          width="14"
          height="16"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <path
          d="M9 4.5h6M9 10h6M9 14h4"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === "opd") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="3.5"
          y="5"
          width="17"
          height="14"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <path
          d="M3.5 10h17M9.5 10v9"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === "walidata") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.5l7 3v5.5c0 4.4-3 7.6-7 8.5-4-.9-7-4.1-7-8.5V6.5l7-3z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M9 12.2l2.1 2.1 4-4.2"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 19.5h16M6 19.5V11l6-4.5 6 4.5v8.5M10 19.5v-4h4v4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SummaryPipelineSvg() {
  return (
    <svg
      className="ila04-summary-svg"
      viewBox="0 0 440 164"
      fill="none"
      role="img"
      aria-label="Alur bertingkat dari catatan OPD ke pemeriksaan walidata hingga prioritas keputusan pimpinan"
    >
      {/* Faint dashed orbital arc */}
      <path
        d="M46 122 C110 156, 266 150, 392 42"
        stroke="#BAE6FD"
        strokeWidth="1.6"
        strokeDasharray="5 6"
        strokeLinecap="round"
      />
      <path
        d="M94 24 C174 8, 290 14, 360 56"
        stroke="#BAE6FD"
        strokeWidth="1.4"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />

      {/* Editorial floating geometric accents */}
      <circle cx="152" cy="22" r="4" fill="#F59E0B" />
      <circle cx="290" cy="36" r="3" fill="#009FE3" />
      <circle cx="88" cy="134" r="3.5" fill="#009FE3" />
      <path
        d="M398 28l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5 2.5-5.5z"
        fill="#FFFBEB"
        stroke="#F59E0B"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Flowing diagonal curved ink path connecting the 3 stepped nodes */}
      <path
        d="M138 50 C162 50, 160 72, 174 78"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M167 72 L175 79 L165 81"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M274 92 C294 94, 292 110, 304 114"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M297 108 L305 115 L295 117"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Node 1 (Top-Left): Checked desk ledger */}
      <g>
        <rect x="28" y="20" width="112" height="62" rx="11" fill="#DCE5EE" />
        <rect
          x="24"
          y="16"
          width="112"
          height="62"
          rx="11"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <path
          d="M24 27 C24 20.9 28.9 16 35 16 H125 C131.1 16 136 20.9 136 27 V32 H24 Z"
          fill="#EBF8FE"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="34" y="22" width="38" height="4.5" rx="2.25" fill="#0073A8" />
        <rect x="36" y="42" width="46" height="5" rx="2.5" fill="#009FE3" />
        <rect x="92" y="42" width="32" height="5" rx="2.5" fill="#DCE5EE" />
        <rect x="36" y="54" width="36" height="5" rx="2.5" fill="#BAE6FD" />
        <rect x="92" y="54" width="24" height="5" rx="2.5" fill="#DCE5EE" />
        <rect x="36" y="66" width="52" height="5" rx="2.5" fill="#009FE3" opacity="0.65" />
        <circle
          cx="128"
          cy="18"
          r="12"
          fill="#ECFDF5"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <path
          d="M123 18.2l3.3 3.3 6.2-6.4"
          stroke="#047857"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Node 2 (Middle): Walidata review stamp on dossier sheet */}
      <g transform="rotate(-3 224 80)">
        <rect x="180" y="54" width="96" height="62" rx="11" fill="#DCE5EE" />
        <rect
          x="176"
          y="50"
          width="96"
          height="62"
          rx="11"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <path
          d="M190 66h40M190 77h64M190 88h52M190 99h34"
          stroke="#94A3B8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle
          cx="254"
          cy="62"
          r="18"
          fill="#FFFBEB"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <circle
          cx="254"
          cy="62"
          r="12.5"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.8"
          strokeDasharray="3 2.5"
        />
        <path
          d="M248.5 62.5l3.6 3.5 7.4-7.4"
          stroke="#B45309"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Node 3 (Bottom-Right): Mini bar chart + regional priority pin */}
      <g>
        <rect x="312" y="90" width="106" height="62" rx="11" fill="#DCE5EE" />
        <rect
          x="308"
          y="86"
          width="106"
          height="62"
          rx="11"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <line
          x1="322"
          y1="136"
          x2="400"
          y2="136"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect
          x="326"
          y="112"
          width="13"
          height="24"
          rx="3"
          fill="#BAE6FD"
          stroke="#0E1A2B"
          strokeWidth="1.5"
        />
        <rect
          x="345"
          y="102"
          width="13"
          height="34"
          rx="3"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.5"
        />
        <rect
          x="364"
          y="122"
          width="13"
          height="14"
          rx="3"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.5"
        />
        <rect
          x="383"
          y="108"
          width="13"
          height="28"
          rx="3"
          fill="#BAE6FD"
          stroke="#0E1A2B"
          strokeWidth="1.5"
        />
        {/* Priority pin perched directly over the Amber target bar */}
        <path
          d="M370.5 76 C361.5 76, 355 82.6, 355 91 C355 101.2, 370.5 114.5, 370.5 114.5 C370.5 114.5, 386 101.2, 386 91 C386 82.6, 379.5 76, 370.5 76 Z"
          fill="#FFFBEB"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle
          cx="370.5"
          cy="90.5"
          r="5.5"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.6"
        />
      </g>
    </svg>
  );
}

function BarDecisionBoard({
  screen,
  state,
  onSelect,
  prefersReduced,
}: {
  readonly screen: BarDecisionScreen;
  readonly state: ScreenState04;
  readonly onSelect: (id: string) => void;
  readonly prefersReduced: boolean;
}) {
  const locked = state.status !== "idle";
  const hasCandidates = Boolean(screen.candidates);
  const shakeAnim =
    state.status === "wrong"
      ? resolveErrorFeedbackAnimation(prefersReduced)
      : undefined;

  const renderBarRows = () =>
    screen.bars.map((bar) => {
      const isSelected = state.selectedId === bar.id;
      const isWinner = bar.id === screen.correctId;
      const ratio = Math.max(0.06, Math.min(1, bar.value / screen.maxValue));

      let toneClass = "";
      if (state.status === "info" && isWinner) {
        toneClass = "ila04-bar-row--info";
      } else if (state.status === "right" && isSelected) {
        toneClass = "ila04-bar-row--right";
      } else if (state.status === "wrong" && isSelected) {
        toneClass = "ila04-bar-row--wrong";
      } else if (state.status === "idle" && isSelected) {
        toneClass = "ila04-bar-row--selected";
      } else if (locked) {
        toneClass = "ila04-bar-row--muted";
      }

      const content = (
        <>
          <span className="ila04-bar-label">{bar.label}</span>
          <span className="ila04-bar-track" aria-hidden="true">
            <motion.span
              className="ila04-bar-fill"
              initial={prefersReduced ? { scaleX: ratio } : { scaleX: 0 }}
              animate={{ scaleX: ratio }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
            />
          </span>
          <span className="ila04-bar-value">{formatBarValue(bar)}</span>
        </>
      );

      if (hasCandidates) {
        return (
          <div key={bar.id} className={`ila04-bar-row ila04-bar-row--static ${toneClass}`}>
            {content}
          </div>
        );
      }

      return (
        <button
          key={bar.id}
          type="button"
          role="radio"
          aria-checked={isSelected}
          disabled={locked}
          onClick={() => onSelect(bar.id)}
          className={`ila04-bar-row ${toneClass}`}
        >
          {content}
        </button>
      );
    });

  return (
    <div className="ila04-stage">
      <div className="ila04-rule">
        <svg
          className="ila04-rule-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path
            d="M12 11v5M12 7.5h.01"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
        <span>{screen.ruleText}</span>
      </div>

      <motion.section
        key={`board-${screen.id}-${state.wrongAttempts}`}
        className="ila-card ila04-board"
        aria-label={screen.tableTitle}
        animate={shakeAnim}
      >
        <div className="ila04-board-head">
          <h2 className="ila04-board-title">{screen.tableTitle}</h2>
        </div>

        {hasCandidates ? (
          <div className="ila04-bars">{renderBarRows()}</div>
        ) : (
          <div className="ila04-bars" role="radiogroup" aria-label={screen.tableTitle}>
            {renderBarRows()}
          </div>
        )}
      </motion.section>

      {screen.candidates ? (
        <div
          className="ila04-candidates"
          role="radiogroup"
          aria-label="Pilihan kecamatan"
        >
          {screen.candidates.map((candidate) => {
            const isSelected = state.selectedId === candidate.id;
            let toneClass = "";
            if (state.status === "right" && isSelected) {
              toneClass = "ila04-candidate-btn--right";
            } else if (state.status === "wrong" && isSelected) {
              toneClass = "ila04-candidate-btn--wrong";
            } else if (state.status === "idle" && isSelected) {
              toneClass = "ila04-candidate-btn--selected";
            }

            return (
              <button
                key={candidate.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={locked}
                onClick={() => onSelect(candidate.id)}
                className={`ila04-candidate-btn ${toneClass}`}
              >
                {candidate.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function HandoverFlowBoard({
  stops,
  state,
  onSelect,
  prefersReduced,
}: {
  readonly stops: readonly HandoverStop[];
  readonly state: ScreenState04;
  readonly onSelect: (id: string) => void;
  readonly prefersReduced: boolean;
}) {
  const locked = state.status !== "idle";
  const shakeAnim =
    state.status === "wrong"
      ? resolveErrorFeedbackAnimation(prefersReduced)
      : undefined;

  return (
    <motion.div
      key={`handover-${state.wrongAttempts}`}
      className="ila04-flow"
      role="radiogroup"
      aria-label="Alur serah terima data"
      animate={shakeAnim}
    >
      {stops.map((stop, index) => {
        const isSelected = state.selectedId === stop.id;
        let toneClass = "";
        if (state.status === "right" && isSelected) {
          toneClass = "ila04-flow-card--right";
        } else if (state.status === "wrong" && isSelected) {
          toneClass = "ila04-flow-card--wrong";
        } else if (state.status === "idle" && isSelected) {
          toneClass = "ila04-flow-card--selected";
        }

        return (
          <Fragment key={stop.id}>
            <button
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={locked}
              onClick={() => onSelect(stop.id)}
              className={`ila04-flow-card ${toneClass}`}
            >
              <span className="ila04-flow-icon">
                <StopIcon id={stop.id} />
              </span>
              <span className="ila04-flow-copy">
                <span className="ila04-flow-title">{stop.title}</span>
                <span className="ila04-flow-role">{stop.roleLine}</span>
              </span>
            </button>

            {index < stops.length - 1 ? (
              <div className="ila04-flow-arrow" aria-hidden="true">
                <svg
                  className="ila04-flow-arrow-svg--right"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M5 12h13M13 7l5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <svg
                  className="ila04-flow-arrow-svg--down"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M12 5v13M7 13l5 5 5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            ) : null}
          </Fragment>
        );
      })}
    </motion.div>
  );
}

export function Langkah04({ title, nextHref, nextLabel }: Langkah04Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-0-4", TOTAL_STEPS_0_4);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [screenStates, setScreenStates] = useState<ScreenState04[]>(
    createInitialStates
  );
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const saveStartedRef = useRef(false);

  useEffect(() => {
    if (!isCompleteView || saveStartedRef.current) return;
    saveStartedRef.current = true;
    void completeLangkah(0, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isCompleteView]);

  const currentState = screenStates[step] ?? createInitialScreenState();
  const isHandover = step === TOTAL_STEPS_0_4 - 1;
  const activeBarScreen = !isHandover
    ? BAR_DECISION_SCREENS_0_4[step]
    : undefined;
  const prompt = isCompleteView
    ? undefined
    : isHandover
      ? SCREEN_5_PROMPT
      : activeBarScreen?.prompt;

  const feedback = isCompleteView ? null : getDockFeedback04(step, currentState);

  function updateCurrentState(updater: (prev: ScreenState04) => ScreenState04) {
    setScreenStates((prev) =>
      prev.map((item, idx) => (idx === step ? updater(item) : item))
    );
  }

  function handleSelect(id: string) {
    updateCurrentState((prev) => selectOption04(prev, id));
  }

  function handleBack() {
    if (step > 0) {
      setStep(step - 1);
    }
  }

  function handlePrimary() {
    if (currentState.status === "idle") {
      if (step === 0) {
        updateCurrentState(submitDiscovery04);
        return;
      }
      const correctId = isHandover
        ? HANDOVER_CORRECT_ID
        : (activeBarScreen?.correctId ?? "");
      updateCurrentState((prev) => submitCommit04(prev, correctId));
      return;
    }

    if (currentState.status === "wrong") {
      updateCurrentState(retryScreen04);
      return;
    }

    if (isHandover) {
      clearStep();
      setIsCompleteView(true);
      return;
    }

    setStep(step + 1);
  }

  function handleRetrySave() {
    setSaveState("saving");
    void completeLangkah(0, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }

  function handleReplay() {
    saveStartedRef.current = false;
    setSaveState("idle");
    setScreenStates(createInitialStates());
    setIsCompleteView(false);
    clearStep();
  }

  let primaryLabel = "Periksa";
  let primaryDisabled = false;
  if (currentState.status === "idle") {
    primaryLabel = "Periksa";
    primaryDisabled = currentState.selectedId === null;
  } else if (currentState.status === "wrong") {
    primaryLabel = "Coba lagi";
  } else if (isHandover) {
    primaryLabel = "Lihat ringkasan";
  } else {
    primaryLabel = "Lanjut";
  }

  return (
    <IlaShell
      title={title}
      currentStep={isCompleteView ? TOTAL_STEPS_0_4 - 1 : step}
      totalSteps={TOTAL_STEPS_0_4}
      isCompleteView={isCompleteView}
      prompt={prompt}
      wide={isHandover && !isCompleteView}
      canGoBack={!isCompleteView && step > 0}
      onBack={handleBack}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={handlePrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_0_4.conceptTitle}
          visual={<SummaryPipelineSvg />}
          ruleText={SUMMARY_0_4.ruleText}
          conceptNote={SUMMARY_0_4.conceptNote}
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : isHandover ? (
        <HandoverFlowBoard
          stops={HANDOVER_STOPS}
          state={currentState}
          onSelect={handleSelect}
          prefersReduced={prefersReduced}
        />
      ) : activeBarScreen ? (
        <BarDecisionBoard
          screen={activeBarScreen}
          state={currentState}
          onSelect={handleSelect}
          prefersReduced={prefersReduced}
        />
      ) : null}
    </IlaShell>
  );
}
