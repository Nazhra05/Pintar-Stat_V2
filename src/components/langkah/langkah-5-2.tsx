"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  AGE_BRACKET_VIEWS,
  AGE_DATASET_TOTAL,
  MISMATCH_DISTRICTS,
  QUESTIONS_5_2,
  SUMMARY_CONTENT_5_2,
  TOTAL_STEPS_5_2,
  createInitialQuestionState,
  evaluateQuestionAnswer,
  getAgeBracketShare,
  hasInspectedAllModes,
  retryQuestion,
  selectOption,
  shouldShowWhyButton,
  submitAnswer,
  toggleQuestionWhy,
  type AgeBracketMode,
  type QuestionAttemptState,
  type QuestionStepId,
} from "@/domain/learning/kelas-5-2";
import { shuffled } from "@/domain/learning/practice-queue";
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
import "./langkah-5-2.css";

const STEP_QUESTION_IDS: Record<number, QuestionStepId | undefined> = {
  1: "policy_fit",
  2: "mismatch_merge",
  3: "road_transfer",
};

function createInitialQuestions(): Record<QuestionStepId, QuestionAttemptState> {
  return {
    policy_fit: createInitialQuestionState(),
    mismatch_merge: createInitialQuestionState(),
    road_transfer: createInitialQuestionState(),
  };
}

function SummaryDissectionSvg() {
  return (
    <svg
      className="l52-summary-svg"
      viewBox="0 0 440 164"
      fill="none"
      role="img"
      aria-label="Ilustrasi satu balok kelompok 0-17 tahun bernilai 112 terbelah menjadi dua balok terpisah: balita 0-4 tahun bernilai 86 dan usia 5-17 tahun bernilai 26"
    >
      {/* Subtle ground reference line */}
      <line
        x1="28"
        y1="134"
        x2="412"
        y2="134"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Curved dashed dissection guides peeling stacked slices to grounded bars */}
      <path
        d="M140 34 C180 34, 192 57, 232 57"
        stroke="#B45309"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path
        d="M140 111 C180 111, 192 134, 232 134"
        stroke="#B45309"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M140 111 C210 100, 260 96, 320 111"
        stroke="#0073A8"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
        opacity="0.78"
      />

      {/* Hard-offset depth plate for broad 0-17 block */}
      <rect x="64" y="38" width="76" height="96" rx="8" fill="#DCE5EE" />

      {/* Broad 0-17 block: upper amber proportion (86/112 = 77px) */}
      <rect
        x="60"
        y="34"
        width="76"
        height="77"
        rx="8"
        fill="#E0F2FE"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Broad 0-17 block: lower blue proportion (26/112 = 23px) */}
      <path
        d="M60 111 H136 V126 A8 8 0 0 1 128 134 H68 A8 8 0 0 1 60 126 Z"
        fill="#BAE6FD"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Dashed cut seam inside the broad block */}
      <line
        x1="56"
        y1="111"
        x2="140"
        y2="111"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />
      <text
        x="98"
        y="78"
        textAnchor="middle"
        fill="#0E1A2B"
        fontSize="20"
        fontWeight="700"
      >
        112
      </text>
      <text
        x="98"
        y="153"
        textAnchor="middle"
        fill="#4A5B70"
        fontSize="12"
        fontWeight="600"
      >
        0-17 tahun
      </text>

      {/* Hard-offset depth plate for 0-4 amber spike bar */}
      <rect x="236" y="61" width="66" height="73" rx="8" fill="#DCE5EE" />
      <rect
        x="232"
        y="57"
        width="66"
        height="77"
        rx="8"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="238" y="62" width="54" height="8" rx="4" fill="#FCD34D" opacity="0.65" />
      <text
        x="265"
        y="48"
        textAnchor="middle"
        fill="#B45309"
        fontSize="16"
        fontWeight="700"
      >
        86
      </text>
      <text
        x="265"
        y="153"
        textAnchor="middle"
        fill="#B45309"
        fontSize="12"
        fontWeight="700"
      >
        0-4 balita
      </text>

      {/* Hard-offset depth plate for 5-17 sky azure bar */}
      <rect x="324" y="115" width="66" height="19" rx="7" fill="#DCE5EE" />
      <rect
        x="320"
        y="111"
        width="66"
        height="23"
        rx="7"
        fill="#009FE3"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="326" y="115" width="54" height="5" rx="2.5" fill="#7DD3FC" opacity="0.6" />
      <text
        x="353"
        y="102"
        textAnchor="middle"
        fill="#0073A8"
        fontSize="15"
        fontWeight="700"
      >
        26
      </text>
      <text
        x="353"
        y="153"
        textAnchor="middle"
        fill="#0073A8"
        fontSize="12"
        fontWeight="600"
      >
        5-17 tahun
      </text>
    </svg>
  );
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function Langkah52({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("5-2", TOTAL_STEPS_5_2);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Screen 1 (direct_instant) state
  const [bracketMode, setBracketMode] = useState<AgeBracketMode>("broad");
  const [visitedModes, setVisitedModes] = useState<ReadonlyArray<AgeBracketMode>>(["broad"]);

  // Screens 2-4 (explicit_commit) state preserved across Kembali navigation
  const [questions, setQuestions] = useState<Record<QuestionStepId, QuestionAttemptState>>(
    createInitialQuestions
  );

  // Trigger persistence asynchronously whenever entering summary or retrying save.
  useEffect(() => {
    if (!showSummary || saveState !== "saving") return;
    let cancelled = false;
    completeLangkah(5, 2)
      .then(() => {
        if (!cancelled) setSaveState("saved");
      })
      .catch(() => {
        if (!cancelled) setSaveState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [showSummary, saveState]);

  const allModesVisited = hasInspectedAllModes(visitedModes);
  const activeView = AGE_BRACKET_VIEWS[bracketMode];
  const currentQuestionId = STEP_QUESTION_IDS[step];
  const currentQuestion = currentQuestionId ? QUESTIONS_5_2[currentQuestionId] : undefined;
  const currentAttempt = currentQuestionId ? questions[currentQuestionId] : undefined;
  const shuffledOptions = useMemo(
    () =>
      currentQuestion
        ? shuffled(currentQuestion.options, seededRandom(5200 + step + shuffleSeed * 10))
        : [],
    [currentQuestion, step, shuffleSeed]
  );

  const handleModeSwitch = (mode: AgeBracketMode) => {
    setBracketMode(mode);
    setVisitedModes((prev) => (prev.includes(mode) ? prev : [...prev, mode]));
  };

  const handleSelectOption = (questionId: QuestionStepId, optionId: string) => {
    setQuestions((prev) => ({
      ...prev,
      [questionId]: selectOption(prev[questionId], optionId),
    }));
  };

  const handleToggleWhy = () => {
    if (!currentQuestionId) return;
    setQuestions((prev) => ({
      ...prev,
      [currentQuestionId]: toggleQuestionWhy(prev[currentQuestionId]),
    }));
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handlePrimary = () => {
    if (step === 0) {
      if (!allModesVisited) return;
      setStep(1);
      return;
    }

    if (!currentQuestionId || !currentAttempt) return;

    if (currentAttempt.status === "idle") {
      if (!currentAttempt.selectedId) return;
      setQuestions((prev) => ({
        ...prev,
        [currentQuestionId]: submitAnswer(currentQuestionId, prev[currentQuestionId]),
      }));
      return;
    }

    if (currentAttempt.status === "wrong") {
      setQuestions((prev) => ({
        ...prev,
        [currentQuestionId]: retryQuestion(prev[currentQuestionId]),
      }));
      return;
    }

    // Right answer: advance to next step or summary view
    if (step < TOTAL_STEPS_5_2 - 1) {
      setStep(step + 1);
    } else {
      clearStep();
      setShowSummary(true);
      setSaveState("saving");
    }
  };

  const handleReplay = () => {
    clearStep();
    setShuffleSeed((prev) => prev + 1);
    setShowSummary(false);
    setSaveState("idle");
    setBracketMode("broad");
    setVisitedModes(["broad"]);
    setQuestions(createInitialQuestions());
    setStep(0);
  };

  if (showSummary) {
    return (
      <IlaShell
        title={title}
        currentStep={TOTAL_STEPS_5_2 - 1}
        totalSteps={TOTAL_STEPS_5_2}
        isCompleteView
        primaryLabel={nextLabel}
        primaryHref={nextHref}
      >
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT_5_2.conceptTitle}
          visual={<SummaryDissectionSvg />}
          ruleText={SUMMARY_CONTENT_5_2.ruleText}
          conceptNote={SUMMARY_CONTENT_5_2.conceptNote}
          saveState={saveState}
          onRetrySave={() => setSaveState("saving")}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      </IlaShell>
    );
  }

  // Dock contract: empty while idle on direct_instant (step 0).
  let dockFeedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = !allModesVisited;

  if (currentQuestion && currentAttempt && currentQuestionId) {
    if (currentAttempt.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = !currentAttempt.selectedId;
    } else if (currentAttempt.status === "wrong" && currentAttempt.selectedId) {
      const evaluated = evaluateQuestionAnswer(currentQuestionId, currentAttempt.selectedId);
      dockFeedback = {
        kind: "wrong",
        label: evaluated.label,
        showWhy: shouldShowWhyButton(false, currentAttempt.attempts),
        whyText: evaluated.whyText,
      };
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
    } else if (currentAttempt.status === "right" && currentAttempt.selectedId) {
      const evaluated = evaluateQuestionAnswer(currentQuestionId, currentAttempt.selectedId);
      dockFeedback = {
        kind: "right",
        label: evaluated.label,
        showWhy: shouldShowWhyButton(true, currentAttempt.attempts),
        whyText: evaluated.whyText,
      };
      primaryLabel = step === TOTAL_STEPS_5_2 - 1 ? "Lihat ringkasan" : "Lanjut";
      primaryDisabled = false;
    }
  }

  const prompt =
    step === 0 ? "Satu data usia, dua cerita berbeda" : (currentQuestion?.prompt ?? "");
  const subprompt =
    step === 0
      ? "Ganti cara pengelompokan di bawah untuk melihat bagaimana angka contoh 240 kunjungan bercerita."
      : (currentQuestion?.subprompt ?? "");

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_STEPS_5_2}
      prompt={prompt}
      subprompt={subprompt}
      canGoBack={step > 0}
      onBack={handleBack}
      feedback={dockFeedback}
      whyOpen={currentAttempt?.whyOpen ?? false}
      onToggleWhy={handleToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={handlePrimary}
    >
      {step === 0 ? (
        <section className="ila-card l52-panel" aria-label="Perbandingan kelompok usia">
          <div className="l52-switcher-row">
            <div className="l52-segmented" role="group" aria-label="Pilih cara pengelompokan">
              {(["broad", "specific"] as const).map((mode) => {
                const isActive = bracketMode === mode;
                const isVisited = visitedModes.includes(mode);
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleModeSwitch(mode)}
                    className={`l52-mode-btn ${isActive ? "l52-mode-btn--active" : ""}`}
                  >
                    <span
                      className={`l52-mode-dot ${isVisited ? "l52-mode-dot--visited" : ""}`}
                      aria-hidden="true"
                    />
                    {AGE_BRACKET_VIEWS[mode].buttonLabel}
                  </button>
                );
              })}
            </div>

            <div className="l52-total-chip">
              <span>Total</span>
              <strong>{AGE_DATASET_TOTAL}</strong>
              <span>kunjungan</span>
            </div>
          </div>

          <div
            className="l52-chart"
            role="region"
            aria-label={`Grafik ${activeView.buttonLabel} dengan total ${AGE_DATASET_TOTAL} kunjungan`}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {activeView.rows.map((row) => {
                // Scale relative to 120 so 112 fills comfortably without empty void.
                const ratio = getAgeBracketShare(row.count, 120);
                const isSpike = row.tone === "spike";
                return (
                  <motion.div
                    key={row.id}
                    layout
                    className="l52-bar-row"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={resolveMotionTransition("springLayout", prefersReduced)}
                  >
                    <span
                      className={`l52-bar-label ${isSpike ? "l52-bar-label--spike" : ""}`}
                    >
                      {row.label}
                    </span>
                    <div className="l52-bar-track" aria-hidden="true">
                      <motion.div
                        className={`l52-bar-fill l52-bar-fill--${row.tone}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: ratio }}
                        transition={resolveMotionTransition("springLayout", prefersReduced)}
                      />
                    </div>
                    <span
                      className={`l52-bar-value ${isSpike ? "l52-bar-value--spike" : ""}`}
                    >
                      {row.count}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <div
            className={`l52-caption-box ${
              bracketMode === "specific" ? "l52-caption-box--spike" : ""
            }`}
          >
            <span>{activeView.summaryCaption}</span>
            <p className="l52-caption-note">
              Angka contoh, total tetap 240 kunjungan di kedua mode.
              {!allModesVisited ? " Coba kedua mode untuk melanjutkan." : ""}
            </p>
          </div>
        </section>
      ) : null}

      {currentQuestion && currentAttempt && currentQuestionId ? (
        <section className="ila-card l52-panel">
          {currentQuestionId === "policy_fit" ? (
            <div className="l52-recap-strip" aria-label="Ringkasan dua pengelompokan">
              <div className="l52-recap-item">
                <strong>3 Kelompok Lebar</strong>
                <span>0-17: 112 | 18-59: 96 | 60+: 32</span>
              </div>
              <div
                className={`l52-recap-item ${
                  currentAttempt.status === "right" ? "l52-recap-item--highlight" : ""
                }`}
              >
                <strong>4 Kelompok Spesifik</strong>
                <span>0-4: 86 | 5-17: 26 | 18-59: 96 | 60+: 32</span>
              </div>
            </div>
          ) : null}

          {currentQuestionId === "mismatch_merge" ? (
            <div className="l52-district-stack" aria-label="Perbandingan batas usia dua kecamatan">
              {MISMATCH_DISTRICTS.map((district) => (
                <div key={district.id} className="l52-district-row">
                  <span className="l52-district-name">{district.name}</span>
                  <div className="l52-segment-strip">
                    {district.segments.map((seg) => (
                      <span
                        key={`${district.id}-${seg.label}`}
                        className={`l52-segment ${
                          currentAttempt.status === "right" && seg.overlap
                            ? "l52-segment--overlap"
                            : ""
                        }`}
                        style={{ flexGrow: seg.flex, flexBasis: 0 }}
                      >
                        {seg.label}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {currentAttempt.status === "right" ? (
                <p className="l52-overlap-hint">
                  Sorotan kuning menandai rentang yang mencakup <strong>usia 5 tahun</strong> dan{" "}
                  <strong>15-17 tahun</strong>.
                </p>
              ) : null}
            </div>
          ) : null}

          {currentQuestionId === "road_transfer" ? (
            <div className="l52-road-grid" aria-label="Perbandingan laporan jalan saat ini dan kebutuhan Dinas PUPR">
              <div className="l52-road-box">
                <p className="l52-road-heading">Laporan saat ini</p>
                <div className="l52-road-tags">
                  <span className="l52-road-tag">Layak</span>
                  <span className="l52-road-tag">Tidak layak</span>
                </div>
              </div>
              <div className="l52-road-box l52-road-box--need">
                <p className="l52-road-heading">Kebutuhan keputusan PUPR</p>
                <div className="l52-road-tags">
                  <span className="l52-road-tag l52-road-tag--sky">Rusak ringan (pemeliharaan)</span>
                  <span className="l52-road-tag l52-road-tag--amber">Rusak berat (rekonstruksi)</span>
                </div>
              </div>
            </div>
          ) : null}

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label={currentQuestion.prompt}
          >
            {shuffledOptions.map((option) => {
              const isSelected = currentAttempt.selectedId === option.id;
              const isPreviouslyWrong = currentAttempt.lockedWrongIds.includes(option.id);
              const isCurrentWrong = currentAttempt.status === "wrong" && isSelected;
              const isCurrentRight = currentAttempt.status === "right" && isSelected;
              const disabled = currentAttempt.status !== "idle" || isPreviouslyWrong;

              let cardClass = "ila-choice-card";
              if (isCurrentRight) {
                cardClass += " ila-choice-card--right";
              } else if (isCurrentWrong || isPreviouslyWrong) {
                cardClass += " ila-choice-card--wrong";
              } else if (isSelected) {
                cardClass += " ila-choice-card--selected";
              }

              return (
                <motion.button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={disabled}
                  onClick={() => handleSelectOption(currentQuestionId, option.id)}
                  className={cardClass}
                  animate={
                    isCurrentWrong ? resolveErrorFeedbackAnimation(prefersReduced) : { x: 0, opacity: 1 }
                  }
                  transition={
                    isCurrentWrong
                      ? { duration: resolveErrorFeedbackAnimation(prefersReduced).duration }
                      : resolveMotionTransition("fastEase", prefersReduced)
                  }
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>
        </section>
      ) : null}
    </IlaShell>
  );
}
