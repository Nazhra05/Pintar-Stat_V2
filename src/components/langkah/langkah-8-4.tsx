"use client";

import { useState, type CSSProperties, type DragEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  GSBPM_BANDS,
  GSBPM_TOTAL_PHASES,
  S2_TASKS,
  S3_QUESTION,
  S4_QUESTION,
  SUMMARY_CARD,
  TOTAL_STEPS,
  allBandsExplored,
  allTasksPlaced,
  evaluateExplicitQuestion,
  evaluateTaskPlacement,
  getBandById,
  getPhaseCountForBands,
  type ExplicitQuestion,
  type GsbpmBandId,
} from "@/domain/learning/kelas-8-4";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-8-4.css";

interface Langkah84Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

type ExplicitStatus = "idle" | "wrong" | "right";

interface ExplicitState {
  selectedOptionId: string | null;
  status: ExplicitStatus;
  wrongAttempts: number;
  feedback: IlaDockFeedback | null;
}

const INITIAL_EXPLICIT_STATE: ExplicitState = {
  selectedOptionId: null,
  status: "idle",
  wrongAttempts: 0,
  feedback: null,
};

const COMPASS_NODES: readonly {
  readonly num: number;
  readonly cx: number;
  readonly cy: number;
  readonly fill: string;
  readonly stroke: string;
}[] = [
  { num: 1, cx: 150.9, cy: 39.8, fill: "#EFF6FF", stroke: "#2563EB" },
  { num: 2, cx: 209.1, cy: 39.8, fill: "#EFF6FF", stroke: "#2563EB" },
  { num: 3, cx: 250.2, cy: 80.9, fill: "#EFF6FF", stroke: "#2563EB" },
  { num: 4, cx: 250.2, cy: 139.1, fill: "#EBF8FE", stroke: "#009FE3" },
  { num: 5, cx: 209.1, cy: 180.2, fill: "#ECFAF7", stroke: "#36B9A0" },
  { num: 6, cx: 150.9, cy: 180.2, fill: "#ECFAF7", stroke: "#36B9A0" },
  { num: 7, cx: 109.8, cy: 139.1, fill: "#EEF0FD", stroke: "#5869E8" },
  { num: 8, cx: 109.8, cy: 80.9, fill: "#EEF0FD", stroke: "#5869E8" },
] as const;

function GsbpmCompassSvg() {
  return (
    <svg
      className="l84-summary-svg"
      viewBox="0 0 360 220"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle outer orbital constellation guide */}
      <circle
        cx="180"
        cy="110"
        r="96"
        stroke="#DCE5EE"
        strokeWidth="1.5"
        strokeDasharray="4 6"
      />

      {/* Celebratory editorial sparks */}
      <path
        d="M52 52L55 60L63 63L55 66L52 74L49 66L41 63L49 60Z"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M310 144L312.5 151L319.5 153.5L312.5 156L310 163L307.5 156L300.5 153.5L307.5 151Z"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle
        cx="306"
        cy="56"
        r="4.5"
        fill="#009FE3"
        stroke="#0E1A2B"
        strokeWidth="1.6"
      />
      <circle
        cx="54"
        cy="158"
        r="4.5"
        fill="#36B9A0"
        stroke="#0E1A2B"
        strokeWidth="1.6"
      />
      <circle cx="72" cy="36" r="2.5" fill="#5869E8" />
      <circle cx="290" cy="184" r="2.5" fill="#2563EB" />

      {/* 4 color-coded quadrant arcs grouping the 8 phases */}
      <path
        d="M142 44.2A76 76 0 0 1 253.4 90.3"
        stroke="#2563EB"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M254.3 125.8A76 76 0 0 1 243.7 151.4"
        stroke="#009FE3"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M218 175.8A76 76 0 0 1 142 175.8"
        stroke="#36B9A0"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M114.2 148A76 76 0 0 1 114.2 72"
        stroke="#5869E8"
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* Cycle return indicator from Fase 8 to Fase 1 */}
      <path
        d="M122.4 58.6A76 76 0 0 1 134 49.4"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M128.5 47.6L135.4 48.6L132.4 55"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crisp inner ink ring */}
      <circle
        cx="180"
        cy="110"
        r="44"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />
      <circle cx="180" cy="110" r="36" fill="#EBF8FE" />

      {/* Cardinal ticks inside compass ring */}
      <line
        x1="180"
        y1="68"
        x2="180"
        y2="75"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="180"
        y1="145"
        x2="180"
        y2="152"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="138"
        y1="110"
        x2="145"
        y2="110"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="215"
        y1="110"
        x2="222"
        y2="110"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Center 4-point navigator compass star */}
      <path
        d="M180 80L188.5 101.5L180 110Z"
        fill="#2563EB"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M180 80L171.5 101.5L180 110Z"
        fill="#009FE3"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M210 110L188.5 101.5L180 110Z"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M210 110L188.5 118.5L180 110Z"
        fill="#36B9A0"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M180 140L188.5 118.5L180 110Z"
        fill="#5869E8"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M180 140L171.5 118.5L180 110Z"
        fill="#36B9A0"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M150 110L171.5 118.5L180 110Z"
        fill="#5869E8"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M150 110L171.5 101.5L180 110Z"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle
        cx="180"
        cy="110"
        r="4.5"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />

      {/* 8 numbered GSBPM phase nodes */}
      {COMPASS_NODES.map((node) => (
        <g key={node.num}>
          <circle
            cx={node.cx}
            cy={node.cy}
            r="14"
            fill={node.fill}
            stroke="#0E1A2B"
            strokeWidth="1.8"
          />
          <circle
            cx={node.cx}
            cy={node.cy}
            r="10.8"
            fill="none"
            stroke={node.stroke}
            strokeWidth="1.8"
          />
          <text
            x={node.cx}
            y={node.cy + 4.3}
            textAnchor="middle"
            fill="#0E1A2B"
            fontSize="11.5"
            fontWeight="700"
            fontFamily="var(--font-poppins), system-ui, sans-serif"
          >
            {node.num}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function Langkah84({ title, nextHref, nextLabel }: Langkah84Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence(
    "kelas-8-4",
    TOTAL_STEPS
  );
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [whyOpen, setWhyOpen] = useState(false);

  // S1 state: 4 SDI bands illumination
  const [exploredBandIds, setExploredBandIds] = useState<GsbpmBandId[]>([]);
  const [activeBandId, setActiveBandId] = useState<GsbpmBandId | null>(null);
  const [s1Feedback, setS1Feedback] = useState<IlaDockFeedback | null>(null);

  // S2 state: direct_instant task placement
  const [placedByTaskId, setPlacedByTaskId] = useState<
    Record<string, GsbpmBandId>
  >({});
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverBandId, setDragOverBandId] = useState<GsbpmBandId | null>(null);
  const [returnedTaskId, setReturnedTaskId] = useState<string | null>(null);
  const [s2WrongCounts, setS2WrongCounts] = useState<Record<string, number>>({});
  const [s2Feedback, setS2Feedback] = useState<IlaDockFeedback | null>(null);

  // S3 & S4 state: explicit_commit checks
  const [s3State, setS3State] = useState<ExplicitState>(INITIAL_EXPLICIT_STATE);
  const [s4State, setS4State] = useState<ExplicitState>(INITIAL_EXPLICIT_STATE);

  const s1Complete = allBandsExplored(exploredBandIds);
  const litPhaseCount = getPhaseCountForBands(exploredBandIds);
  const activeBand = activeBandId ? getBandById(activeBandId) : undefined;

  const s2Complete = allTasksPlaced(placedByTaskId);
  const placedCount = Object.keys(placedByTaskId).length;
  const unplacedTasks = S2_TASKS.filter((task) => !placedByTaskId[task.id]);

  const saveCompletion = async () => {
    setSaveState("saving");
    try {
      await completeLangkah(8, 4);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  };

  const handleSelectBand = (bandId: GsbpmBandId) => {
    const nextExplored = exploredBandIds.includes(bandId)
      ? exploredBandIds
      : [...exploredBandIds, bandId];

    setExploredBandIds(nextExplored);
    setActiveBandId(bandId);
    setWhyOpen(false);

    const band = getBandById(bandId);
    if (!band) return;

    if (allBandsExplored(nextExplored)) {
      setS1Feedback({
        kind: "right",
        label: "Seluruh 8 fase menyala!",
        showWhy: true,
        whyText:
          "Empat tahapan Satu Data Indonesia selaras dengan seluruh delapan fase GSBPM, mulai dari perencanaan hingga evaluasi berulang.",
      });
    } else {
      setS1Feedback({
        kind: "info",
        label: `${band.sdiLabel} (${band.phaseRange}) menyala.`,
        showWhy: false,
      });
    }
  };

  const handleAttemptPlace = (taskId: string, bandId: GsbpmBandId) => {
    if (placedByTaskId[taskId]) return;
    const isBandTaken = Object.values(placedByTaskId).includes(bandId);
    if (isBandTaken) return;

    const prevMisses = s2WrongCounts[taskId] ?? 0;
    const evaluation = evaluateTaskPlacement(taskId, bandId, prevMisses);
    setWhyOpen(false);

    if (evaluation.isCorrect) {
      setPlacedByTaskId((prev) => ({ ...prev, [taskId]: bandId }));
      setSelectedTaskId(null);
      setReturnedTaskId(null);
      setS2Feedback({
        kind: "right",
        label: evaluation.label,
        showWhy: evaluation.showWhy,
        whyText: evaluation.whyText,
      });
    } else {
      setS2WrongCounts((prev) => ({
        ...prev,
        [taskId]: evaluation.nextWrongAttempts,
      }));
      setReturnedTaskId(taskId);
      setSelectedTaskId(taskId);
      setS2Feedback({
        kind: "wrong",
        label: evaluation.label,
        showWhy: evaluation.showWhy,
        whyText: evaluation.whyText,
      });
    }
  };

  const handleSlotClick = (bandId: GsbpmBandId) => {
    const isBandTaken = Object.values(placedByTaskId).includes(bandId);
    if (isBandTaken) return;

    if (!selectedTaskId) {
      setWhyOpen(false);
      setS2Feedback({
        kind: "info",
        label: "Pilih satu tugas dulu, lalu ketuk tahap tujuannya.",
        showWhy: false,
      });
      return;
    }

    handleAttemptPlace(selectedTaskId, bandId);
  };

  const handleDragStart = (event: DragEvent<HTMLButtonElement>, taskId: string) => {
    event.dataTransfer.setData("text/plain", taskId);
    event.dataTransfer.effectAllowed = "move";
    setDraggedTaskId(taskId);
    setSelectedTaskId(taskId);
    setReturnedTaskId(null);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverBandId(null);
  };

  const handleDragOver = (event: DragEvent<HTMLButtonElement>, bandId: GsbpmBandId) => {
    if (Object.values(placedByTaskId).includes(bandId)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dragOverBandId !== bandId) {
      setDragOverBandId(bandId);
    }
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>, bandId: GsbpmBandId) => {
    event.preventDefault();
    const droppedId = event.dataTransfer.getData("text/plain") || draggedTaskId;
    setDraggedTaskId(null);
    setDragOverBandId(null);
    if (!droppedId) return;
    handleAttemptPlace(droppedId, bandId);
  };

  const handleExplicitCheck = (
    question: ExplicitQuestion,
    state: ExplicitState,
    setState: (next: ExplicitState) => void
  ) => {
    if (!state.selectedOptionId) return;
    const evaluation = evaluateExplicitQuestion(
      question,
      state.selectedOptionId,
      state.wrongAttempts
    );
    setWhyOpen(false);
    setState({
      selectedOptionId: state.selectedOptionId,
      status: evaluation.isCorrect ? "right" : "wrong",
      wrongAttempts: evaluation.nextWrongAttempts,
      feedback: {
        kind: evaluation.isCorrect ? "right" : "wrong",
        label: evaluation.label,
        showWhy: evaluation.showWhy,
        whyText: evaluation.whyText,
      },
    });
  };

  const handleExplicitRetry = (
    state: ExplicitState,
    setState: (next: ExplicitState) => void
  ) => {
    setWhyOpen(false);
    setState({
      selectedOptionId: null,
      status: "idle",
      wrongAttempts: state.wrongAttempts,
      feedback: null,
    });
  };

  const handleBack = () => {
    if (step <= 0) return;
    setWhyOpen(false);
    setStep(step - 1);
  };

  const handlePrimary = () => {
    setWhyOpen(false);

    if (step === 0) {
      if (!s1Complete) return;
      setStep(1);
      return;
    }

    if (step === 1) {
      if (!s2Complete) return;
      setStep(2);
      return;
    }

    if (step === 2) {
      if (s3State.status === "idle") {
        handleExplicitCheck(S3_QUESTION, s3State, setS3State);
        return;
      }
      if (s3State.status === "wrong") {
        handleExplicitRetry(s3State, setS3State);
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (s4State.status === "idle") {
        handleExplicitCheck(S4_QUESTION, s4State, setS4State);
        return;
      }
      if (s4State.status === "wrong") {
        handleExplicitRetry(s4State, setS4State);
        return;
      }
      clearStep();
      setIsCompleteView(true);
      void saveCompletion();
    }
  };

  const handleReplay = () => {
    clearStep();
    setIsCompleteView(false);
    setSaveState("idle");
    setWhyOpen(false);
    setExploredBandIds([]);
    setActiveBandId(null);
    setS1Feedback(null);
    setPlacedByTaskId({});
    setSelectedTaskId(null);
    setDraggedTaskId(null);
    setDragOverBandId(null);
    setReturnedTaskId(null);
    setS2WrongCounts({});
    setS2Feedback(null);
    setS3State(INITIAL_EXPLICIT_STATE);
    setS4State(INITIAL_EXPLICIT_STATE);
  };

  const getShellProps = () => {
    if (isCompleteView) {
      return {
        prompt: undefined,
        subprompt: undefined,
        wide: false,
        feedback: null,
        primaryLabel: nextLabel,
        primaryDisabled: false,
      };
    }

    if (step === 0) {
      return {
        prompt:
          "Ketuk keempat tahap SDI untuk menyalakan seluruh 8 fase GSBPM.",
        subprompt:
          "Lihat bagaimana keterampilan OPD yang sudah Anda pelajari menyatu dalam satu peta proses statistik.",
        wide: true,
        feedback: s1Feedback,
        primaryLabel: "Lanjut",
        primaryDisabled: !s1Complete,
      };
    }

    if (step === 1) {
      return {
        prompt: "Tempatkan setiap tugas OPD ke tahap GSBPM yang sesuai.",
        subprompt: "Pilih atau geser satu tugas ke tahap tujuannya.",
        wide: true,
        feedback: s2Feedback,
        primaryLabel: "Lanjut",
        primaryDisabled: !s2Complete,
      };
    }

    if (step === 2) {
      return {
        prompt: S3_QUESTION.prompt,
        subprompt: S3_QUESTION.subprompt,
        wide: false,
        feedback: s3State.feedback,
        primaryLabel:
          s3State.status === "right"
            ? "Lanjut"
            : s3State.status === "wrong"
              ? "Coba lagi"
              : "Periksa",
        primaryDisabled:
          s3State.status === "idle" && !s3State.selectedOptionId,
      };
    }

    return {
      prompt: S4_QUESTION.prompt,
      subprompt: S4_QUESTION.subprompt,
      wide: false,
      feedback: s4State.feedback,
      primaryLabel:
        s4State.status === "right"
          ? "Lihat ringkasan"
          : s4State.status === "wrong"
            ? "Coba lagi"
            : "Periksa",
      primaryDisabled: s4State.status === "idle" && !s4State.selectedOptionId,
    };
  };

  const shellProps = getShellProps();

  const renderExplicitChoices = (
    question: ExplicitQuestion,
    state: ExplicitState,
    setState: (next: ExplicitState) => void
  ) => (
    <div
      className="ila-choice-list"
      role="radiogroup"
      aria-label={question.prompt}
    >
      {question.options.map((option) => {
        const isSelected = state.selectedOptionId === option.id;
        const isRight = state.status === "right" && isSelected;
        const isWrong = state.status === "wrong" && isSelected;

        const cls = isRight
          ? "ila-choice-card ila-choice-card--right"
          : isWrong
            ? "ila-choice-card ila-choice-card--wrong"
            : isSelected
              ? "ila-choice-card ila-choice-card--selected"
              : "ila-choice-card";

        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={state.status !== "idle"}
            className={cls}
            onClick={() => {
              if (state.status !== "idle") return;
              setWhyOpen(false);
              setState({ ...state, selectedOptionId: option.id });
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <IlaShell
      title={title}
      stepId="8.4"
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={shellProps.prompt}
      subprompt={shellProps.subprompt}
      wide={shellProps.wide}
      canGoBack={!isCompleteView && step > 0}
      onBack={handleBack}
      feedback={shellProps.feedback}
      whyOpen={whyOpen}
      onToggleWhy={() => setWhyOpen((open) => !open)}
      primaryLabel={shellProps.primaryLabel}
      primaryDisabled={shellProps.primaryDisabled}
      onPrimary={handlePrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CARD.conceptTitle}
          visual={<GsbpmCompassSvg />}
          ruleText={SUMMARY_CARD.ruleText}
          conceptNote={SUMMARY_CARD.conceptNote}
          saveState={saveState}
          onRetrySave={() => {
            void saveCompletion();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : step === 0 ? (
        <div className="l84-map-wrap">
          <div className="l84-band-grid">
            {GSBPM_BANDS.map((band) => {
              const isLit = exploredBandIds.includes(band.id);
              const isActive = activeBandId === band.id;
              const style = {
                "--band-accent": band.accent,
                "--band-soft": band.soft,
                "--band-border": band.border,
              } as CSSProperties;

              return (
                <motion.button
                  key={band.id}
                  type="button"
                  style={style}
                  className={`l84-band-btn${isLit ? " l84-band-btn--lit" : ""}${
                    isActive ? " l84-band-btn--active" : ""
                  }`}
                  aria-pressed={isLit}
                  onClick={() => handleSelectBand(band.id)}
                  animate={
                    prefersReduced
                      ? { scale: 1 }
                      : { scale: isActive ? 1.015 : 1 }
                  }
                  transition={resolveMotionTransition(
                    "springSnappy",
                    prefersReduced
                  )}
                >
                  <div className="l84-band-head">
                    <span className="l84-band-title">{band.sdiLabel}</span>
                    <span className="l84-band-range">{band.phaseRange}</span>
                  </div>
                  <div className="l84-phase-nodes">
                    {band.phases.map((phase) => (
                      <div key={phase.number} className="l84-phase-chip">
                        <span className="l84-phase-dot">{phase.number}</span>
                        <span>{phase.name}</span>
                      </div>
                    ))}
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div
            className="l84-detail-zone"
            style={
              activeBand
                ? ({ "--band-accent": activeBand.accent } as CSSProperties)
                : undefined
            }
          >
            {activeBand ? (
              <>
                <p className="l84-detail-title">
                  {activeBand.sdiLabel} ({activeBand.phaseRange}):{" "}
                  {activeBand.phases
                    .map((phase) => `${phase.number}. ${phase.name}`)
                    .join(", ")}
                </p>
                <p className="l84-detail-copy">{activeBand.skillTieIn}</p>
              </>
            ) : (
              <p className="l84-detail-placeholder">
                Ketuk salah satu tahap di atas untuk melihat fase GSBPM dan
                keterampilan OPD yang masuk di dalamnya.
              </p>
            )}
          </div>

          <div className="l84-cycle-bar">
            <div className="l84-cycle-line" aria-hidden="true">
              <motion.div
                className="l84-cycle-fill"
                initial={false}
                animate={{ scaleX: litPhaseCount / GSBPM_TOTAL_PHASES }}
                transition={resolveMotionTransition(
                  "springLayout",
                  prefersReduced
                )}
              />
            </div>
            <p
              className={`l84-readout${s1Complete ? " l84-readout--done" : ""}`}
              aria-live="polite"
            >
              {exploredBandIds.length}/{GSBPM_BANDS.length} tahap SDI dijelajahi
              {s1Complete ? " (8/8 fase menyala)" : ""}
            </p>
          </div>
        </div>
      ) : step === 1 ? (
        <div className="l84-sort-wrap">
          <div className="l84-slot-grid">
            {GSBPM_BANDS.map((band) => {
              const placedTask = S2_TASKS.find(
                (task) => placedByTaskId[task.id] === band.id
              );
              const isDragOver = dragOverBandId === band.id && !placedTask;
              const isReady = Boolean(selectedTaskId) && !placedTask;

              return (
                <button
                  key={band.id}
                  type="button"
                  disabled={Boolean(placedTask)}
                  style={{ "--band-accent": band.accent } as CSSProperties}
                  className={`l84-slot${placedTask ? " l84-slot--filled" : ""}${
                    isReady ? " l84-slot--ready" : ""
                  }${isDragOver ? " l84-slot--drag-over" : ""}`}
                  aria-label={
                    placedTask
                      ? `${band.slotLabel} (${band.phaseRange}): ${placedTask.label}`
                      : `Tempatkan tugas ke ${band.slotLabel} (${band.phaseRange})`
                  }
                  onClick={() => handleSlotClick(band.id)}
                  onDragOver={(event) => handleDragOver(event, band.id)}
                  onDragLeave={() => {
                    if (dragOverBandId === band.id) setDragOverBandId(null);
                  }}
                  onDrop={(event) => handleDrop(event, band.id)}
                >
                  <div className="l84-slot-head">
                    <span className="l84-slot-title">{band.slotLabel}</span>
                    <span className="l84-slot-range">{band.phaseRange}</span>
                  </div>
                  {placedTask ? (
                    <span className="l84-slot-placed">{placedTask.label}</span>
                  ) : (
                    <span className="l84-slot-empty">
                      {isReady ? "Ketuk untuk menaruh" : "Taruh tugas di sini"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {unplacedTasks.length > 0 ? (
            <div className="l84-task-section">
              <div className="l84-task-grid">
                {unplacedTasks.map((task) => {
                  const isSelected = selectedTaskId === task.id;
                  const isReturned = returnedTaskId === task.id;
                  const missCount = s2WrongCounts[task.id] ?? 0;

                  return (
                    <motion.div
                      key={`${task.id}-${missCount}`}
                      layout
                      initial={
                        !prefersReduced && isReturned
                          ? { y: -12, opacity: 0.92 }
                          : false
                      }
                      animate={{ y: 0, opacity: 1 }}
                      transition={resolveMotionTransition(
                        "springLayout",
                        prefersReduced
                      )}
                    >
                      <button
                        type="button"
                        draggable
                        aria-pressed={isSelected}
                        style={{ width: "100%" }}
                        className={`l84-task-tile${
                          isSelected ? " l84-task-tile--selected" : ""
                        }${isReturned ? " l84-task-tile--returned" : ""}`}
                        onClick={() => {
                          setWhyOpen(false);
                          setReturnedTaskId(null);
                          setSelectedTaskId(isSelected ? null : task.id);
                        }}
                        onDragStart={(event) => handleDragStart(event, task.id)}
                        onDragEnd={handleDragEnd}
                      >
                        {task.label}
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="l84-sort-footer">
            <p
              className={`l84-readout${s2Complete ? " l84-readout--done" : ""}`}
              aria-live="polite"
            >
              {placedCount}/{S2_TASKS.length} tugas ditempatkan
            </p>
          </div>
        </div>
      ) : step === 2 ? (
        renderExplicitChoices(S3_QUESTION, s3State, setS3State)
      ) : (
        renderExplicitChoices(S4_QUESTION, s4State, setS4State)
      )}
    </IlaShell>
  );
}
