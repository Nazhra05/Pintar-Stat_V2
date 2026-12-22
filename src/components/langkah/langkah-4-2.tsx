"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { shuffled } from "@/domain/learning/practice-queue";
import {
  NOVEMBER_SCENARIO,
  PLACER_CARD_ORDER,
  SDI_STAGES,
  SKIP_EXAM_SCENARIO,
  SUMMARY_CONTENT,
  TIMELINE_MONTHS,
  TIMELINE_SLOTS,
  TOTAL_SCREENS,
  evaluateScenarioAnswer,
  evaluateWindowPlacement,
  getStageById,
  isAllStagesExplored,
  isAllWindowsMatched,
  shouldShowWhy,
  type SdiStageId,
  type SdiWindowId,
} from "@/domain/learning/kelas-4-2";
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
import "./langkah-4-2.css";

interface ScenarioState {
  readonly selectedId: string | null;
  readonly submitted: boolean;
  readonly isCorrect: boolean;
  readonly attempts: number;
}

const INITIAL_SCENARIO_STATE: ScenarioState = {
  selectedId: null,
  submitted: false,
  isCorrect: false,
  attempts: 0,
};

function AnnualCycleSummaryVisual() {
  // 13-month proportional timeline (Okt T-1..Okt T):
  // x0 = 132, w = 286 => 22px per month tick (13 ticks).
  // Perencanaan: idx 0..3 (4 ticks, x=132..220)
  // Pengumpulan: idx 4..8 (5 ticks, x=220..330)
  // Pemeriksaan: idx 8..9 (2 ticks, x=308..352)
  // Penyebarluasan: idx 8..12 (5 ticks, x=308..418)
  const overlapX = 308;
  const overlapW = 44;

  return (
    <svg
      viewBox="0 0 440 164"
      className="l42-summary-svg"
      role="img"
      aria-label="Linimasa proporsional empat tahapan Satu Data Indonesia: Perencanaan Okt sampai Jan, Pengumpulan Feb sampai Jun, Pemeriksaan Jun sampai Jul, dan Penyebarluasan Jun sampai Okt dengan irisan pada Juni dan Juli"
    >
      {/* Jun-Jul overlap band */}
      <rect
        x={overlapX}
        y="24"
        width={overlapW}
        height="112"
        rx="6"
        fill="#FFFBEB"
        stroke="#F59E0B"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      <text
        x={overlapX + overlapW / 2}
        y="17"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill="#B45309"
      >
        Irisan Jun-Jul
      </text>

      {/* Axis labels */}
      <text x="132" y="152" fontSize="10" fontWeight="600" fill="#4A5B70">
        Okt T-1
      </text>
      <text x="208" y="152" textAnchor="middle" fontSize="10" fontWeight="600" fill="#4A5B70">
        Jan
      </text>
      <text x="319" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">
        Jun
      </text>
      <text x="342" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">
        Jul
      </text>
      <text x="418" y="152" textAnchor="end" fontSize="10" fontWeight="600" fill="#4A5B70">
        Okt
      </text>

      {/* Stage 1: Perencanaan (4 ticks) */}
      <text x="16" y="45" fontSize="11.5" fontWeight="700" fill="#0E1A2B">
        Perencanaan
      </text>
      <rect x="134" y="33" width="88" height="18" rx="7" fill="#0E1A2B" />
      <rect x="132" y="31" width="88" height="18" rx="7" fill="#009FE3" stroke="#005A85" strokeWidth="1.5" />
      <text x="176" y="43.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0E1A2B">
        Okt - Jan
      </text>

      {/* Stage 2: Pengumpulan (5 ticks) */}
      <text x="16" y="72" fontSize="11.5" fontWeight="700" fill="#0E1A2B">
        Pengumpulan
      </text>
      <rect x="222" y="60" width="110" height="18" rx="7" fill="#0E1A2B" />
      <rect x="220" y="58" width="110" height="18" rx="7" fill="#0073A8" stroke="#004463" strokeWidth="1.5" />
      <text x="275" y="70.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
        Feb - Jun
      </text>

      {/* Stage 3: Pemeriksaan (2 ticks, overlaps Jun-Jul) */}
      <text x="16" y="99" fontSize="11.5" fontWeight="700" fill="#0E1A2B">
        Pemeriksaan
      </text>
      <rect x="310" y="87" width="44" height="18" rx="7" fill="#0E1A2B" />
      <rect x="308" y="85" width="44" height="18" rx="7" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
      <text x="330" y="97.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0E1A2B">
        Jun-Jul
      </text>

      {/* Stage 4: Penyebarluasan (5 ticks, starts Jun) */}
      <text x="16" y="126" fontSize="11.5" fontWeight="700" fill="#0E1A2B">
        Penyebarluasan
      </text>
      <rect x="310" y="114" width="110" height="18" rx="7" fill="#0E1A2B" />
      <rect x="308" y="112" width="110" height="18" rx="7" fill="#047857" stroke="#065F46" strokeWidth="1.5" />
      <text x="363" y="124.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
        Jun - Okt
      </text>
    </svg>
  );
}

function SkipExaminationVisual() {
  return (
    <div className="l42-skip-diagram">
      <svg
        viewBox="0 0 520 128"
        className="l42-skip-svg"
        role="img"
        aria-label="Alur melompati tahap Pemeriksaan Data dari Pengumpulan langsung ke Penyebarluasan"
      >
        {/* Bypass dashed arch over Pemeriksaan */}
        <path
          d="M 92 48 Q 260 4 428 48"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.4"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />
        <path
          d="M 420 40 L 429 48 L 418 52"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="208"
          y="6"
          width="104"
          height="22"
          rx="11"
          fill="#FFFBEB"
          stroke="#F59E0B"
          strokeWidth="1.5"
        />
        <text
          x="260"
          y="21"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#B45309"
        >
          Langsung lompat
        </text>

        {/* Pengumpulan box */}
        <rect x="20" y="54" width="144" height="54" rx="14" fill="#DCE5EE" />
        <rect
          x="18"
          y="50"
          width="144"
          height="54"
          rx="14"
          fill="#EBF8FE"
          stroke="#0073A8"
          strokeWidth="1.8"
        />
        <text x="90" y="75" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0E1A2B">
          Pengumpulan
        </text>
        <text x="90" y="92" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0073A8">
          Feb - Jun
        </text>

        {/* Bypassed Pemeriksaan box */}
        <rect
          x="188"
          y="50"
          width="144"
          height="54"
          rx="14"
          fill="#F7FAFC"
          stroke="#94A3B8"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        <text x="260" y="75" textAnchor="middle" fontSize="13" fontWeight="600" fill="#64748B">
          Pemeriksaan
        </text>
        <text x="260" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">
          Dilewati
        </text>

        {/* Penyebarluasan box */}
        <rect x="360" y="54" width="144" height="54" rx="14" fill="#DCE5EE" />
        <rect
          x="358"
          y="50"
          width="144"
          height="54"
          rx="14"
          fill="#ECFDF5"
          stroke="#10B981"
          strokeWidth="1.8"
        />
        <text x="430" y="75" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0E1A2B">
          Penyebarluasan
        </text>
        <text x="430" y="92" textAnchor="middle" fontSize="11" fontWeight="600" fill="#047857">
          Portal SDI
        </text>
      </svg>
    </div>
  );
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function Langkah42({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());

  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-4-2", TOTAL_SCREENS);
  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Screen 1: Open discovery state
  const [activeStageId, setActiveStageId] = useState<SdiStageId | null>(null);
  const [exploredStages, setExploredStages] = useState<SdiStageId[]>([]);

  // Screen 2: Direct instant placer state
  const poolOrder = useMemo(
    () => shuffled(PLACER_CARD_ORDER, seededRandom(4201 + shuffleSeed)),
    [shuffleSeed]
  );
  const [selectedCardId, setSelectedCardId] = useState<SdiStageId | null>(null);
  const [matchedWindows, setMatchedWindows] = useState<Partial<Record<SdiWindowId, SdiStageId>>>(
    {}
  );
  const [windowMisses, setWindowMisses] = useState<Partial<Record<SdiWindowId, number>>>({});
  const [wrongWindowFlash, setWrongWindowFlash] = useState<SdiWindowId | null>(null);
  const [placerFeedback, setPlacerFeedback] = useState<{
    readonly kind: "right" | "wrong" | "info";
    readonly label: string;
    readonly windowId?: SdiWindowId;
    readonly whyText?: string;
  } | null>(null);

  // Screen 3 & 4: Explicit commit scenarios
  const novOptions = useMemo(
    () => shuffled(NOVEMBER_SCENARIO.options, seededRandom(4202 + shuffleSeed)),
    [shuffleSeed]
  );
  const skipOptions = useMemo(
    () => shuffled(SKIP_EXAM_SCENARIO.options, seededRandom(4203 + shuffleSeed)),
    [shuffleSeed]
  );
  const [novState, setNovState] = useState<ScenarioState>(INITIAL_SCENARIO_STATE);
  const [skipState, setSkipState] = useState<ScenarioState>(INITIAL_SCENARIO_STATE);

  const persistCompletion = useCallback(() => {
    let cancelled = false;
    void completeLangkah(4, 2)
      .then(() => {
        if (!cancelled) setSaveState("saved");
      })
      .catch(() => {
        if (!cancelled) setSaveState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!showSummary) return;
    return persistCompletion();
  }, [showSummary, persistCompletion]);

  const handleRetrySave = () => {
    setSaveState("saving");
    void completeLangkah(4, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  const handleReplay = () => {
    setShowSummary(false);
    clearStep();
    setSaveState("idle");
    setActiveStageId(null);
    setExploredStages([]);
    setShuffleSeed((s) => s + 1);
    setSelectedCardId(null);
    setMatchedWindows({});
    setWindowMisses({});
    setWrongWindowFlash(null);
    setPlacerFeedback(null);
    setNovState(INITIAL_SCENARIO_STATE);
    setSkipState(INITIAL_SCENARIO_STATE);
  };

  // Clear temporary amber flash after brief shake on Screen 2
  useEffect(() => {
    if (!wrongWindowFlash) return;
    const timer = window.setTimeout(() => {
      setWrongWindowFlash(null);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [wrongWindowFlash]);

  const handleSelectStageBar = (stageId: SdiStageId) => {
    setActiveStageId(stageId);
    setExploredStages((prev) => (prev.includes(stageId) ? prev : [...prev, stageId]));
  };

  const handleTapPoolCard = (stageId: SdiStageId) => {
    setSelectedCardId((prev) => (prev === stageId ? null : stageId));
    if (placerFeedback?.kind === "info") {
      setPlacerFeedback(null);
    }
  };

  const handleTapWindowSlot = (windowId: SdiWindowId) => {
    if (matchedWindows[windowId]) return;
    if (!selectedCardId) {
      setPlacerFeedback({
        kind: "info",
        label: "Pilih satu kartu tahapan di atas terlebih dahulu.",
      });
      return;
    }

    const result = evaluateWindowPlacement(windowId, selectedCardId);
    if (result.correct) {
      setMatchedWindows((prev) => ({ ...prev, [windowId]: selectedCardId }));
      setSelectedCardId(null);
      setWrongWindowFlash(null);
      setPlacerFeedback({
        kind: "right",
        label: result.message,
        windowId,
        whyText: result.whyText,
      });
    } else {
      setSelectedCardId(null);
      setWrongWindowFlash(windowId);
      setWindowMisses((prev) => ({
        ...prev,
        [windowId]: (prev[windowId] ?? 0) + 1,
      }));
      setPlacerFeedback({
        kind: "wrong",
        label: result.message,
        windowId,
        whyText: result.whyText,
      });
    }
  };

  const updateScenarioSelect = (
    setter: React.Dispatch<React.SetStateAction<ScenarioState>>,
    optionId: string
  ) => {
    setter((prev) => {
      if (prev.submitted) return prev;
      return { ...prev, selectedId: optionId };
    });
  };

  const submitScenario = (
    scenario: typeof NOVEMBER_SCENARIO,
    state: ScenarioState,
    setter: React.Dispatch<React.SetStateAction<ScenarioState>>
  ) => {
    if (!state.selectedId) return;
    const result = evaluateScenarioAnswer(scenario, state.selectedId);
    setter((prev) => ({
      ...prev,
      submitted: true,
      isCorrect: result.correct,
      attempts: prev.attempts + 1,
    }));
  };

  const retryScenario = (
    setter: React.Dispatch<React.SetStateAction<ScenarioState>>
  ) => {
    setter((prev) => ({
      ...prev,
      selectedId: null,
      submitted: false,
      isCorrect: false,
    }));
  };

  if (showSummary) {
    return (
      <IlaShell
        title={title}
        currentStep={TOTAL_SCREENS - 1}
        totalSteps={TOTAL_SCREENS}
        isCompleteView
        primaryLabel={nextLabel}
        primaryHref={nextHref}
      >
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<AnnualCycleSummaryVisual />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={SUMMARY_CONTENT.conceptNote}
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      </IlaShell>
    );
  }

  const activeStage = activeStageId ? getStageById(activeStageId) : null;
  const discoveryDone = isAllStagesExplored(exploredStages);
  const matchedStageIds = new Set(Object.values(matchedWindows));
  const remainingPool = poolOrder.filter((id) => !matchedStageIds.has(id));
  const placerDone = isAllWindowsMatched(matchedWindows);

  // Per-screen prompt, dock feedback, and primary CTA configuration
  let prompt = "";
  let subprompt = "";
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => setStep(step + 1);
  let wide = false;

  if (step === 0) {
    wide = true;
    prompt = "Kenali siklus setahun Satu Data Indonesia.";
    subprompt = "Ketuk setiap batang tahapan untuk melihat bulan aktif dan kegiatannya.";
    feedback = null; // Dock stays empty while idle on open_discovery.
    primaryLabel = "Lanjut";
    primaryDisabled = !discoveryDone;
    onPrimary = () => setStep(1);
  } else if (step === 1) {
    wide = true;
    prompt = "Pasangkan setiap tahapan ke rentang waktunya.";
    subprompt = "Ketuk kartu tahapan, lalu ketuk slot waktu yang sesuai.";
    if (placerFeedback) {
      const misses = placerFeedback.windowId ? windowMisses[placerFeedback.windowId] ?? 0 : 0;
      const showWhy =
        placerFeedback.kind === "right" ||
        (placerFeedback.kind === "wrong" && shouldShowWhy(misses));
      feedback = {
        kind: placerFeedback.kind,
        label: placerFeedback.label,
        showWhy,
        whyText: placerFeedback.whyText,
      };
    } else {
      feedback = null;
    }
    primaryLabel = "Lanjut";
    primaryDisabled = !placerDone;
    onPrimary = () => setStep(2);
  } else if (step === 2) {
    prompt = NOVEMBER_SCENARIO.prompt;
    subprompt = NOVEMBER_SCENARIO.subprompt;
    if (novState.submitted) {
      const result = novState.selectedId
        ? evaluateScenarioAnswer(NOVEMBER_SCENARIO, novState.selectedId)
        : null;
      const showWhy = novState.isCorrect || shouldShowWhy(novState.attempts);
      feedback = {
        kind: novState.isCorrect ? "right" : "wrong",
        label: result?.message ?? NOVEMBER_SCENARIO.wrongFeedback,
        showWhy,
        whyText: NOVEMBER_SCENARIO.whyText,
      };
      if (novState.isCorrect) {
        primaryLabel = "Lanjut";
        primaryDisabled = false;
        onPrimary = () => setStep(3);
      } else {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
        onPrimary = () => retryScenario(setNovState);
      }
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !novState.selectedId;
      onPrimary = () => submitScenario(NOVEMBER_SCENARIO, novState, setNovState);
    }
  } else {
    prompt = SKIP_EXAM_SCENARIO.prompt;
    subprompt = SKIP_EXAM_SCENARIO.subprompt;
    if (skipState.submitted) {
      const result = skipState.selectedId
        ? evaluateScenarioAnswer(SKIP_EXAM_SCENARIO, skipState.selectedId)
        : null;
      const showWhy = skipState.isCorrect || shouldShowWhy(skipState.attempts);
      feedback = {
        kind: skipState.isCorrect ? "right" : "wrong",
        label: result?.message ?? SKIP_EXAM_SCENARIO.wrongFeedback,
        showWhy,
        whyText: SKIP_EXAM_SCENARIO.whyText,
      };
      if (skipState.isCorrect) {
        primaryLabel = "Lihat ringkasan";
        primaryDisabled = false;
        onPrimary = () => {
          clearStep();
          setSaveState("saving");
          setShowSummary(true);
        };
      } else {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
        onPrimary = () => retryScenario(setSkipState);
      }
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !skipState.selectedId;
      onPrimary = () => submitScenario(SKIP_EXAM_SCENARIO, skipState, setSkipState);
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_SCREENS}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={step > 0}
      onBack={() => setStep(Math.max(0, step - 1))}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {step === 0 ? (
        <section className="ila-card l42-timeline-card" aria-label="Linimasa tahunan Satu Data Indonesia">
          <p className="l42-scroll-cue" aria-hidden="true">
            Geser linimasa ke kanan untuk melihat hingga Oktober &rarr;
          </p>
          <div className="l42-timeline-scroll">
            <div className="l42-timeline-grid">
              <div className="l42-month-header" aria-hidden="true">
                <span className="l42-month-header-spacer">Tahapan</span>
                {TIMELINE_MONTHS.map((month) => {
                  const isHighlighted =
                    activeStage !== null &&
                    month.index >= activeStage.startMonthIndex &&
                    month.index <= activeStage.endMonthIndex;
                  const isOverlap = month.index === 8 || month.index === 9;
                  return (
                    <span
                      key={month.index}
                      className={`l42-month-tick ${isHighlighted ? "l42-month-tick--active" : ""} ${
                        isOverlap ? "l42-month-tick--overlap" : ""
                      }`}
                    >
                      {month.shortLabel}
                    </span>
                  );
                })}
              </div>

              {SDI_STAGES.map((stage) => {
                const isActive = activeStageId === stage.id;
                const isExplored = exploredStages.includes(stage.id);
                const isDimmed = activeStageId !== null && !isActive;
                const colStart = stage.startMonthIndex + 1;
                const colEnd = stage.endMonthIndex + 2;

                return (
                  <div key={stage.id} className="l42-stage-row">
                    <button
                      type="button"
                      onClick={() => handleSelectStageBar(stage.id)}
                      aria-pressed={isActive}
                      className={`l42-stage-name-btn ${
                        isActive ? "l42-stage-name-btn--active" : ""
                      }`}
                    >
                      <span
                        className={`l42-stage-dot l42-stage-dot--${stage.id}`}
                        aria-hidden="true"
                      />
                      <span>{stage.shortName}</span>
                    </button>

                    <div className="l42-track">
                      <button
                        type="button"
                        onClick={() => handleSelectStageBar(stage.id)}
                        aria-pressed={isActive}
                        aria-label={`${stage.name}, ${stage.windowLabel}${
                          isExplored ? ", sudah dibuka" : ""
                        }`}
                        style={{ gridColumn: `${colStart} / ${colEnd}` }}
                        className={`l42-bar-btn l42-bar-btn--${stage.id} ${
                          isActive ? "l42-bar-btn--active" : ""
                        } ${isDimmed ? "l42-bar-btn--dim" : ""}`}
                      >
                        <span>{stage.windowLabel}</span>
                        {stage.milestoneMonthIndex !== undefined ? (
                          <span className="l42-sk-pin">SK Jan</span>
                        ) : null}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="l42-timeline-legend">
            <span className="l42-legend-item">
              <span className="l42-legend-swatch" aria-hidden="true" />
              Irisan Pemeriksaan dan Penyebarluasan (Jun - Jul)
            </span>
            <span className="l42-explore-status">
              Dibuka {exploredStages.length} dari {SDI_STAGES.length}
            </span>
          </div>

          {activeStage ? (
            <motion.div
              key={activeStage.id}
              className="l42-detail-box"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={resolveMotionTransition("springSnappy", prefersReduced)}
              aria-live="polite"
            >
              <div className="l42-detail-top">
                <h2 className="l42-detail-title">{activeStage.name}</h2>
                <span className="l42-detail-window">{activeStage.windowLabel}</span>
              </div>
              <p className="l42-detail-desc">{activeStage.description}</p>
              <p className="l42-detail-meta">
                Pelaksana utama: {activeStage.actorLabel}
                {activeStage.milestoneLabel ? `, ${activeStage.milestoneLabel}` : ""}
              </p>
            </motion.div>
          ) : (
            <div className="l42-detail-box l42-detail-box--empty">
              <p className="l42-detail-desc">
                Pilih salah satu batang tahapan di atas untuk membaca ringkasannya.
              </p>
            </div>
          )}
        </section>
      ) : null}

      {step === 1 ? (
        <section className="ila-card l42-placer-layout" aria-label="Pasangkan tahapan ke rentang waktu">
          <div className="l42-pool" role="group" aria-label="Pilihan tahapan">
            {remainingPool.length > 0 ? (
              remainingPool.map((stageId) => {
                const stage = getStageById(stageId);
                const isSelected = selectedCardId === stageId;
                return (
                  <button
                    key={stageId}
                    type="button"
                    onClick={() => handleTapPoolCard(stageId)}
                    aria-pressed={isSelected}
                    className={`l42-stage-chip ${
                      isSelected ? "l42-stage-chip--selected" : ""
                    }`}
                  >
                    <span
                      className={`l42-stage-dot l42-stage-dot--${stageId}`}
                      aria-hidden="true"
                    />
                    <span>{stage.name}</span>
                  </button>
                );
              })
            ) : (
              <div className="l42-pool-empty">
                Semua tahapan sudah terpasang pada rentang waktu yang tepat.
              </div>
            )}
          </div>

          <div className="l42-slot-grid" role="group" aria-label="Slot rentang waktu">
            {TIMELINE_SLOTS.map((slot) => {
              const matchedId = matchedWindows[slot.windowId];
              const matchedStage = matchedId ? getStageById(matchedId) : null;
              const isWrongFlash = wrongWindowFlash === slot.windowId;
              const isReady = Boolean(selectedCardId && !matchedStage);

              return (
                <motion.button
                  key={slot.windowId}
                  type="button"
                  disabled={Boolean(matchedStage)}
                  onClick={() => handleTapWindowSlot(slot.windowId)}
                  animate={
                    isWrongFlash
                      ? resolveErrorFeedbackAnimation(prefersReduced)
                      : { x: 0, opacity: 1 }
                  }
                  className={`l42-slot-card ${
                    matchedStage ? "l42-slot-card--matched" : ""
                  } ${isWrongFlash ? "l42-slot-card--wrong" : ""} ${
                    isReady ? "l42-slot-card--ready" : ""
                  }`}
                >
                  <span className="l42-slot-window">{slot.windowLabel}</span>
                  {matchedStage ? (
                    <span className="l42-slot-value">{matchedStage.name}</span>
                  ) : (
                    <span className="l42-slot-placeholder">
                      {selectedCardId
                        ? "Ketuk untuk menaruh kartu terpilih"
                        : "Menunggu tahapan"}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="l42-scenario-strip">
            <div className="l42-cal-tile" aria-hidden="true">
              <div className="l42-cal-tile-top">Bulan</div>
              <div className="l42-cal-tile-body">NOV</div>
            </div>
            <p className="l42-scenario-note">
              Unit OPD masih menyusun usulan cakupan data bersama walidata di forum internal.
            </p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilih tahapan aktif pada bulan November"
          >
            {novOptions.map((opt) => {
              const isSelected = novState.selectedId === opt.id;
              let stateCls = "";
              if (novState.submitted && isSelected) {
                stateCls = novState.isCorrect
                  ? "ila-choice-card--right"
                  : "ila-choice-card--wrong";
              } else if (isSelected) {
                stateCls = "ila-choice-card--selected";
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={novState.submitted}
                  onClick={() => updateScenarioSelect(setNovState, opt.id)}
                  className={`ila-choice-card ${stateCls}`}
                >
                  <span className="l42-option-title">{opt.label}</span>
                  {opt.detail ? (
                    <span className="l42-option-detail">{opt.detail}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <SkipExaminationVisual />

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilih risiko utama melewati Pemeriksaan Data"
          >
            {skipOptions.map((opt) => {
              const isSelected = skipState.selectedId === opt.id;
              let stateCls = "";
              if (skipState.submitted && isSelected) {
                stateCls = skipState.isCorrect
                  ? "ila-choice-card--right"
                  : "ila-choice-card--wrong";
              } else if (isSelected) {
                stateCls = "ila-choice-card--selected";
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={skipState.submitted}
                  onClick={() => updateScenarioSelect(setSkipState, opt.id)}
                  className={`ila-choice-card ${stateCls}`}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
    </IlaShell>
  );
}
