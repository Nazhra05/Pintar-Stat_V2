"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  HANDOVER_STOPS,
  MATCHER_DUTIES,
  MATCHER_ROLES,
  RETURN_LOOP_QUESTION,
  SUMMARY_COPY,
  TOTAL_STEPS,
  TRANSFER_QUESTION,
  createInitialMatcherState,
  createInitialQuizState,
  evaluateDutyMatch,
  evaluateQuizAnswer,
  isHandoverComplete,
  isMatcherComplete,
  markStopVisited,
  retryQuizQuestion,
  selectQuizOption,
  type HandoverStopId,
  type QuizQuestion,
  type QuizState,
  type SdiRoleId,
} from "@/domain/learning/kelas-4-1";
import {
  resolveErrorFeedbackAnimation,
  resolveMotionTransition,
} from "@/domain/learning/ila-motion";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-4-1.css";

interface Langkah41Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

function StopIcon({ id }: { readonly id: HandoverStopId }) {
  if (id === "produsen") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.9" />
        <path d="M4 9.5h16M9.5 9.5V20" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "walidata") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M9 4.5h6l1 2h2.5a1.5 1.5 0 0 1 1.5 1.5v10.5A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5V8a1.5 1.5 0 0 1 1.5-1.5H8l1-2Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="11.5" cy="13" r="2.7" stroke="currentColor" strokeWidth="1.9" />
        <path d="m13.6 15.1 2 2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "pembina") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.9" />
        <path
          d="m10 10 4.5-1.5L13 13l-4.5 1.5L10 10Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.9" />
      <path d="M4.5 12h15" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="12" cy="12" rx="3.8" ry="8" stroke="currentColor" strokeWidth="1.9" />
    </svg>
  );
}

function SummaryGovernanceVisual() {
  return (
    <svg
      viewBox="0 0 440 164"
      width="100%"
      role="img"
      aria-label="Segitiga koordinasi Produsen Data, Walidata, dan Pembina Data mengelilingi Portal Satu Data"
      style={{ display: "block", height: "auto" }}
    >
      {/* Circular orbit linking the 3 governance pillars */}
      <circle
        cx="220"
        cy="94"
        r="54"
        fill="none"
        stroke="#009FE3"
        strokeWidth="2.1"
        strokeDasharray="6 6"
      />
      <path
        d="M220 27 L353 135 L87 135 Z"
        fill="#EBF8FE"
        fillOpacity="0.6"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Directional chevrons along the triangle legs */}
      <path
        d="M150 76 l8 -5 l-2 9"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M284 74 l6 8 l-9 -1"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M262 135 l7 -4 v8 Z"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M178 135 l-7 -4 v8 Z"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* Central Portal badge (hard offset shadow) */}
      <circle cx="223" cy="93" r="21" fill="#0E1A2B" />
      <circle
        cx="220"
        cy="90"
        r="21"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.9"
      />
      <circle
        cx="220"
        cy="90"
        r="10"
        fill="#EBF8FE"
        stroke="#0073A8"
        strokeWidth="1.7"
      />
      <ellipse
        cx="220"
        cy="90"
        rx="4.8"
        ry="10"
        fill="none"
        stroke="#0073A8"
        strokeWidth="1.5"
      />
      <line x1="210" y1="90" x2="230" y2="90" stroke="#0073A8" strokeWidth="1.5" />

      {/* Crisp Portal SDI label pill sitting cleanly on the base */}
      <rect x="184" y="124" width="72" height="22" rx="11" fill="#0E1A2B" />
      <rect
        x="182"
        y="122"
        width="72"
        height="22"
        rx="11"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.6"
      />
      <text
        x="218"
        y="136.5"
        textAnchor="middle"
        fill="#0073A8"
        fontSize="10"
        fontWeight="700"
      >
        Portal SDI
      </text>

      {/* Top Pillar: Pembina Data (BPS) */}
      <rect x="155" y="11" width="136" height="38" rx="12" fill="#0E1A2B" />
      <rect
        x="152"
        y="8"
        width="136"
        height="38"
        rx="12"
        fill="#FFFBEB"
        stroke="#0E1A2B"
        strokeWidth="1.9"
      />
      <circle cx="170" cy="27" r="7" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.6" />
      <text x="184" y="24" fill="#0E1A2B" fontSize="11.5" fontWeight="700">
        Pembina Data
      </text>
      <text x="184" y="38" fill="#4A5B70" fontSize="9.5" fontWeight="600">
        BPS (Standar)
      </text>

      {/* Bottom-Left Pillar: Produsen Data (OPD) */}
      <rect x="19" y="119" width="142" height="38" rx="12" fill="#0E1A2B" />
      <rect
        x="16"
        y="116"
        width="142"
        height="38"
        rx="12"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.9"
      />
      <rect
        x="28"
        y="128"
        width="14"
        height="14"
        rx="3"
        fill="#009FE3"
        stroke="#0E1A2B"
        strokeWidth="1.6"
      />
      <text x="50" y="132" fill="#0E1A2B" fontSize="11.5" fontWeight="700">
        Produsen Data
      </text>
      <text x="50" y="146" fill="#4A5B70" fontSize="9.5" fontWeight="600">
        OPD (Hasilkan)
      </text>

      {/* Bottom-Right Pillar: Walidata (Diskominfo) */}
      <rect x="285" y="119" width="142" height="38" rx="12" fill="#0E1A2B" />
      <rect
        x="282"
        y="116"
        width="142"
        height="38"
        rx="12"
        fill="#EBF8FE"
        stroke="#0E1A2B"
        strokeWidth="1.9"
      />
      <circle cx="300" cy="135" r="7" fill="#0073A8" stroke="#0E1A2B" strokeWidth="1.6" />
      <text x="314" y="132" fill="#0E1A2B" fontSize="11.5" fontWeight="700">
        Walidata
      </text>
      <text x="314" y="146" fill="#4A5B70" fontSize="9.5" fontWeight="600">
        Diskominfo (Periksa)
      </text>
    </svg>
  );
}

function QuizOptionsList({
  question,
  state,
  onSelect,
}: {
  readonly question: QuizQuestion;
  readonly state: QuizState;
  readonly onSelect: (optionId: string) => void;
}) {
  return (
    <div className="ila-choice-list" role="radiogroup" aria-label={question.prompt}>
      {question.options.map((option) => {
        const isSelected = state.selectedOptionId === option.id;
        let stateClass = "";
        if (state.status === "right" && option.id === question.correctOptionId) {
          stateClass = "ila-choice-card--right";
        } else if (state.status === "wrong" && isSelected) {
          stateClass = "ila-choice-card--wrong";
        } else if (state.status === "idle" && isSelected) {
          stateClass = "ila-choice-card--selected";
        }

        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={state.status !== "idle"}
            onClick={() => onSelect(option.id)}
            className={`ila-choice-card ${stateClass}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Langkah41({ title, nextHref, nextLabel }: Langkah41Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep] = useLessonStepPersistence("kelas-4-1", TOTAL_STEPS);
  const [showSummary, setShowSummary] = useState(false);

  // Screen 1 state
  const [visitedStops, setVisitedStops] = useState<readonly string[]>([]);
  const [activeStopId, setActiveStopId] = useState<HandoverStopId | null>(null);

  // Screen 2 state
  const [matcher, setMatcher] = useState(createInitialMatcherState);
  const [matcherHintNeeded, setMatcherHintNeeded] = useState(false);

  // Screens 3 & 4 state
  const [returnQuiz, setReturnQuiz] = useState(createInitialQuizState);
  const [transferQuiz, setTransferQuiz] = useState(createInitialQuizState);

  // Dock Why disclosure & completion save state
  const [whyOpen, setWhyOpen] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveStartedRef = useRef(false);

  useEffect(() => {
    if (!showSummary || saveStartedRef.current) return;
    saveStartedRef.current = true;
    completeLangkah(4, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [showSummary]);

  function handleRetrySave() {
    setSaveState("saving");
    completeLangkah(4, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }

  function handleBack() {
    setWhyOpen(false);
    setMatcherHintNeeded(false);
    if (step > 0) {
      setStep(step - 1);
    }
  }

  function handleReplay() {
    saveStartedRef.current = false;
    setShowSummary(false);
    setSaveState("idle");
    setVisitedStops([]);
    setActiveStopId(null);
    setMatcher(createInitialMatcherState());
    setMatcherHintNeeded(false);
    setReturnQuiz(createInitialQuizState());
    setTransferQuiz(createInitialQuizState());
    setWhyOpen(false);
    setStep(0);
  }

  function handleStopClick(stopId: HandoverStopId) {
    setActiveStopId(stopId);
    setVisitedStops((prev) => markStopVisited(prev, stopId));
  }

  function handleDutySelect(dutyId: string) {
    setMatcherHintNeeded(false);
    setWhyOpen(false);
    setMatcher((prev) => ({
      ...prev,
      selectedDutyId: prev.selectedDutyId === dutyId ? null : dutyId,
    }));
  }

  function handleRoleClick(roleId: SdiRoleId) {
    if (!matcher.selectedDutyId) {
      if (!isMatcherComplete(matcher.matched)) {
        setMatcherHintNeeded(true);
      }
      return;
    }

    setMatcherHintNeeded(false);
    const result = evaluateDutyMatch(matcher, matcher.selectedDutyId, roleId);
    setMatcher(result.state);
    setWhyOpen(false);
  }

  const handoverDone = isHandoverComplete(visitedStops);
  const matcherDone = isMatcherComplete(matcher.matched);
  const activeStop = HANDOVER_STOPS.find((item) => item.id === activeStopId) ?? null;
  const unassignedDuties = MATCHER_DUTIES.filter((duty) => !matcher.matched[duty.id]);
  const lastMatcherDuty = MATCHER_DUTIES.find((duty) => duty.id === matcher.lastDutyId) ?? null;
  const lastMatcherMissCount = lastMatcherDuty ? matcher.missCounts[lastMatcherDuty.id] ?? 0 : 0;

  let prompt: string | undefined;
  let subprompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (!showSummary) {
    if (step === 0) {
      prompt = "Telusuri perjalanan satu tabel dari meja OPD sampai Portal SDI.";
      subprompt = "Klik keempat titik alur untuk melihat peran tiap pihak.";
      feedback = handoverDone
        ? { kind: "right", label: "Semua titik alur sudah dijelajahi." }
        : null;
      primaryLabel = "Lanjut";
      primaryDisabled = !handoverDone;
      onPrimary = () => {
        setWhyOpen(false);
        setStep(1);
      };
    } else if (step === 1) {
      prompt = "Pasangkan tiap tugas ke peran penyelenggara yang tepat.";
      subprompt = "Pilih satu tugas, lalu ketuk kartu perannya.";
      if (matcherDone) {
        feedback = {
          kind: "right",
          label: "Semua tugas sudah ditempatkan pada perannya.",
        };
      } else if (matcherHintNeeded) {
        feedback = {
          kind: "info",
          label: "Pilih salah satu tugas di atas terlebih dahulu.",
        };
      } else if (matcher.lastOutcome === "matched" && matcher.lastRoleLabel) {
        feedback = {
          kind: "right",
          label: `Tepat. Tugas ini milik ${matcher.lastRoleLabel}.`,
          showWhy: Boolean(lastMatcherDuty),
          whyText: lastMatcherDuty?.whyText,
        };
      } else if (matcher.lastOutcome === "missed") {
        feedback = {
          kind: "wrong",
          label: "Belum pas. Coba peran lain untuk tugas ini.",
          showWhy: lastMatcherMissCount >= 2 && Boolean(lastMatcherDuty),
          whyText: lastMatcherDuty?.whyText,
        };
      } else {
        feedback = null;
      }
      primaryLabel = "Lanjut";
      primaryDisabled = !matcherDone;
      onPrimary = () => {
        setWhyOpen(false);
        setMatcherHintNeeded(false);
        setStep(2);
      };
    } else if (step === 2) {
      prompt = RETURN_LOOP_QUESTION.prompt;
      subprompt = RETURN_LOOP_QUESTION.subprompt;
      if (returnQuiz.status === "wrong") {
        feedback = {
          kind: "wrong",
          label: RETURN_LOOP_QUESTION.wrongFeedback,
          showWhy: returnQuiz.showWhy,
          whyText: RETURN_LOOP_QUESTION.whyText,
        };
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
        onPrimary = () => {
          setWhyOpen(false);
          setReturnQuiz((prev) => retryQuizQuestion(prev));
        };
      } else if (returnQuiz.status === "right") {
        feedback = {
          kind: "right",
          label: RETURN_LOOP_QUESTION.rightFeedback,
          showWhy: true,
          whyText: RETURN_LOOP_QUESTION.whyText,
        };
        primaryLabel = "Lanjut";
        primaryDisabled = false;
        onPrimary = () => {
          setWhyOpen(false);
          setStep(3);
        };
      } else {
        feedback = null;
        primaryLabel = "Periksa";
        primaryDisabled = !returnQuiz.selectedOptionId;
        onPrimary = () => {
          setWhyOpen(false);
          setReturnQuiz((prev) => evaluateQuizAnswer(prev, RETURN_LOOP_QUESTION));
        };
      }
    } else {
      prompt = TRANSFER_QUESTION.prompt;
      subprompt = TRANSFER_QUESTION.subprompt;
      if (transferQuiz.status === "wrong") {
        feedback = {
          kind: "wrong",
          label: TRANSFER_QUESTION.wrongFeedback,
          showWhy: transferQuiz.showWhy,
          whyText: TRANSFER_QUESTION.whyText,
        };
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
        onPrimary = () => {
          setWhyOpen(false);
          setTransferQuiz((prev) => retryQuizQuestion(prev));
        };
      } else if (transferQuiz.status === "right") {
        feedback = {
          kind: "right",
          label: TRANSFER_QUESTION.rightFeedback,
          showWhy: true,
          whyText: TRANSFER_QUESTION.whyText,
        };
        primaryLabel = "Lihat Ringkasan";
        primaryDisabled = false;
        onPrimary = () => {
          setWhyOpen(false);
          setSaveState("saving");
          setShowSummary(true);
        };
      } else {
        feedback = null;
        primaryLabel = "Periksa";
        primaryDisabled = !transferQuiz.selectedOptionId;
        onPrimary = () => {
          setWhyOpen(false);
          setTransferQuiz((prev) => evaluateQuizAnswer(prev, TRANSFER_QUESTION));
        };
      }
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={showSummary}
      prompt={prompt}
      subprompt={subprompt}
      wide={step === 0 || step === 1}
      canGoBack={!showSummary && step > 0}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={() => setWhyOpen((open) => !open)}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {showSummary ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_COPY.conceptTitle}
          visual={<SummaryGovernanceVisual />}
          ruleText={SUMMARY_COPY.ruleText}
          conceptNote={SUMMARY_COPY.conceptNote}
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!showSummary && step === 0 ? (
        <section className="ila-card l41-sim-card" aria-label="Simulasi alur Satu Data">
          <div className="l41-pathway">
            <div className="l41-pathway-rail" aria-hidden="true">
              <motion.div
                className="l41-pathway-rail-fill"
                initial={false}
                animate={{ scaleX: visitedStops.length / HANDOVER_STOPS.length }}
                transition={resolveMotionTransition("springLayout", prefersReduced)}
              />
            </div>

            {HANDOVER_STOPS.map((stop) => {
              const isVisited = visitedStops.includes(stop.id);
              const isActive = activeStopId === stop.id;
              return (
                <button
                  key={stop.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleStopClick(stop.id)}
                  className={`l41-stop-btn ${isVisited ? "l41-stop-btn--visited" : ""} ${isActive ? "l41-stop-btn--active" : ""}`}
                >
                  <span className="l41-stop-icon">
                    <StopIcon id={stop.id} />
                  </span>
                  <span className="l41-stop-title">{stop.title}</span>
                  <span className="l41-stop-actor">{stop.actor}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {activeStop ? (
              <motion.div
                key={activeStop.id}
                className="l41-stop-detail"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={resolveMotionTransition("fastEase", prefersReduced)}
              >
                <p className="l41-stop-detail-heading">
                  {activeStop.title} ({activeStop.actor})
                </p>
                <p className="l41-stop-detail-action">{activeStop.action}</p>
                <p className="l41-stop-detail-copy">{activeStop.detail}</p>
              </motion.div>
            ) : (
              <motion.div
                key="idle-prompt"
                className="l41-stop-detail l41-stop-detail--idle"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <p className="l41-stop-detail-copy">
                  Pilih salah satu titik di atas untuk melihat apa yang dilakukan pada data dari meja OPD.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      ) : null}

      {!showSummary && step === 1 ? (
        <section className="ila-card l41-sim-card" aria-label="Pencocokan tugas penyelenggara SDI">
          <div className="l41-duty-tray">
            <p className="l41-tray-label">Daftar tugas</p>
            {unassignedDuties.length > 0 ? (
              <div className="l41-chip-grid">
                {unassignedDuties.map((duty) => {
                  const isSelected = matcher.selectedDutyId === duty.id;
                  const justMissed =
                    matcher.lastOutcome === "missed" && matcher.lastDutyId === duty.id && !isSelected;
                  const anim = justMissed
                    ? resolveErrorFeedbackAnimation(prefersReduced)
                    : undefined;

                  return (
                    <motion.button
                      key={`${duty.id}-${justMissed ? matcher.shakeNonce : 0}`}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleDutySelect(duty.id)}
                      animate={anim ? { x: anim.x, opacity: anim.opacity } : undefined}
                      transition={anim ? { duration: anim.duration } : undefined}
                      className={`l41-duty-chip ${isSelected ? "l41-duty-chip--selected" : ""} ${justMissed ? "l41-duty-chip--missed" : ""}`}
                    >
                      {duty.text}
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <p className="l41-tray-done">
                Seluruh tugas sudah berada pada perannya masing-masing.
              </p>
            )}
          </div>

          <div className="l41-role-grid">
            {MATCHER_ROLES.map((role) => {
              const placedDuties = MATCHER_DUTIES.filter(
                (duty) => matcher.matched[duty.id] === role.id
              );
              const isFull = placedDuties.length === 2;
              const isTargetable = Boolean(matcher.selectedDutyId) && !isFull;

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleClick(role.id)}
                  className={`l41-role-card ${isTargetable ? "l41-role-card--target" : ""} ${isFull ? "l41-role-card--full" : ""}`}
                >
                  <div className="l41-role-header">
                    <span className="l41-role-title">{role.label}</span>
                    <span className="l41-role-actor">{role.actor}</span>
                  </div>

                  <div className="l41-role-slots">
                    {placedDuties.map((duty) => (
                      <motion.div
                        key={duty.id}
                        className="l41-placed-chip"
                        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={resolveMotionTransition("springSnappy", prefersReduced)}
                      >
                        {duty.text}
                      </motion.div>
                    ))}
                    {placedDuties.length < 2 ? (
                      <div className="l41-slot-placeholder">
                        {isTargetable ? "Ketuk untuk menempatkan" : "Slot tugas"}
                      </div>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {!showSummary && step === 2 ? (
        <>
          <section className="ila-card l41-scenario-card" aria-label="Contoh tabel dari OPD">
            <p className="l41-scenario-title">Kiriman OPD ke Diskominfo (Walidata)</p>
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th>Kecamatan</th>
                    <th className="ila-num-col">Penerima Bantuan</th>
                    <th>Satuan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Sangir</td>
                    <td className="ila-num-col">142</td>
                    <td className="l41-missing-cell">Kosong</td>
                  </tr>
                  <tr>
                    <td>Sungai Pagu</td>
                    <td className="ila-num-col">98</td>
                    <td className="l41-missing-cell">Kosong</td>
                  </tr>
                  <tr>
                    <td>Koto Parik Gadang Diateh</td>
                    <td className="ila-num-col">64</td>
                    <td className="l41-missing-cell">Kosong</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="l41-meta-warning">Metadata: belum dilampirkan pada berkas kiriman.</p>
          </section>

          <QuizOptionsList
            question={RETURN_LOOP_QUESTION}
            state={returnQuiz}
            onSelect={(optionId) => setReturnQuiz((prev) => selectQuizOption(prev, optionId))}
          />
        </>
      ) : null}

      {!showSummary && step === 3 ? (
        <>
          <section className="ila-card l41-scenario-card" aria-label="Templat kabupaten">
            <p className="l41-scenario-title">Potongan templat kabupaten di meja staf baru</p>
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th>Nama Unit</th>
                    <th>Klasifikasi Usaha</th>
                    <th className="ila-num-col">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Koperasi Maju</td>
                    <td>?</td>
                    <td className="ila-num-col">24</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="l41-template-note">
              Definisi kolom Klasifikasi Usaha tidak menjelaskan apakah berdasarkan jumlah pekerja atau omzet tahunan.
            </p>
          </section>

          <QuizOptionsList
            question={TRANSFER_QUESTION}
            state={transferQuiz}
            onSelect={(optionId) => setTransferQuiz((prev) => selectQuizOption(prev, optionId))}
          />
        </>
      ) : null}
    </IlaShell>
  );
}
