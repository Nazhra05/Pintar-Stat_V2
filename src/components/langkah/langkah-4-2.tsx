"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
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
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-4-2.css";

interface ScenarioState {
  readonly selectedId: string | null;
  readonly submitted: boolean;
  readonly isCorrect: boolean;
  readonly attempts: number;
  readonly whyOpen: boolean;
}

const INITIAL_SCENARIO_STATE: ScenarioState = {
  selectedId: null,
  submitted: false,
  isCorrect: false,
  attempts: 0,
  whyOpen: false,
};

function AnnualCycleSummaryVisual() {
  return (
    <svg
      viewBox="0 0 440 164"
      className="l42-summary-svg"
      role="img"
      aria-label="Roda siklus tahunan empat tahapan Satu Data Indonesia: Perencanaan Okt sampai Jan, Pengumpulan Feb sampai Jun, Pemeriksaan Jun sampai Jul, dan Penyebarluasan Jun sampai Okt"
    >
      {/* Subtle hard-offset ring shadow */}
      <circle cx="223" cy="85" r="52" fill="none" stroke="#DCE5EE" strokeWidth="16" />

      {/* 4 quadrant arc bands representing the annual wheel */}
      {/* Perencanaan (top-right): 276 deg to 354 deg */}
      <path
        d="M 225.4 30.3 A 52 52 0 0 1 271.7 76.6"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M 225.4 30.3 A 52 52 0 0 1 271.7 76.6"
        fill="none"
        stroke="#009FE3"
        strokeWidth="15.2"
        strokeLinecap="round"
      />

      {/* Pengumpulan (bottom-right): 6 deg to 84 deg */}
      <path
        d="M 271.7 87.4 A 52 52 0 0 1 225.4 133.7"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M 271.7 87.4 A 52 52 0 0 1 225.4 133.7"
        fill="none"
        stroke="#0073A8"
        strokeWidth="15.2"
        strokeLinecap="round"
      />

      {/* Pemeriksaan (bottom-left): 96 deg to 174 deg */}
      <path
        d="M 214.6 133.7 A 52 52 0 0 1 168.3 87.4"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M 214.6 133.7 A 52 52 0 0 1 168.3 87.4"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="15.2"
        strokeLinecap="round"
      />

      {/* Penyebarluasan (top-left): 186 deg to 264 deg */}
      <path
        d="M 168.3 76.6 A 52 52 0 0 1 214.6 30.3"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <path
        d="M 168.3 76.6 A 52 52 0 0 1 214.6 30.3"
        fill="none"
        stroke="#10B981"
        strokeWidth="15.2"
        strokeLinecap="round"
      />

      {/* Directional ink ticks between quadrants (clockwise) */}
      <path
        d="M 217 25 L 223 30 L 217 35"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 267 79 L 272 85 L 277 79"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 223 129 L 217 134 L 223 139"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 163 85 L 168 79 L 173 85"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Overlap accent dot at 9 o'clock hinting Jun-Jul intersection */}
      <circle cx="152" cy="82" r="4.5" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.6" />

      {/* Center hub with offset depth */}
      <circle cx="222" cy="84" r="30" fill="#DCE5EE" />
      <circle cx="220" cy="82" r="30" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" />
      <text
        x="220"
        y="78"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill="#0073A8"
        letterSpacing="0.06em"
      >
        SIKLUS
      </text>
      <text
        x="220"
        y="93"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill="#0E1A2B"
      >
        1 TAHUN
      </text>

      {/* Leader lines and labels */}
      {/* Top-right: Perencanaan */}
      <polyline
        points="262,40 278,40 294,40"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="262" cy="40" r="2.8" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.4" />
      <text x="302" y="38" fontSize="12.5" fontWeight="700" fill="#0E1A2B">
        Perencanaan
      </text>
      <text x="302" y="54" fontSize="11" fontWeight="600" fill="#0073A8">
        Okt T-1 - Jan
      </text>

      {/* Bottom-right: Pengumpulan */}
      <polyline
        points="262,124 278,124 294,124"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="262" cy="124" r="2.8" fill="#0073A8" stroke="#0E1A2B" strokeWidth="1.4" />
      <text x="302" y="121" fontSize="12.5" fontWeight="700" fill="#0E1A2B">
        Pengumpulan
      </text>
      <text x="302" y="137" fontSize="11" fontWeight="600" fill="#0073A8">
        Feb - Jun
      </text>

      {/* Bottom-left: Pemeriksaan */}
      <polyline
        points="178,124 162,124 146,124"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="178" cy="124" r="2.8" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.4" />
      <text x="138" y="121" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#0E1A2B">
        Pemeriksaan
      </text>
      <text x="138" y="137" textAnchor="end" fontSize="11" fontWeight="600" fill="#B45309">
        Jun - Jul
      </text>

      {/* Top-left: Penyebarluasan */}
      <polyline
        points="178,40 162,40 146,40"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="178" cy="40" r="2.8" fill="#10B981" stroke="#0E1A2B" strokeWidth="1.4" />
      <text x="138" y="38" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#0E1A2B">
        Penyebarluasan
      </text>
      <text x="138" y="54" textAnchor="end" fontSize="11" fontWeight="600" fill="#047857">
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

  const [step, setStep] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Screen 1: Open discovery state
  const [activeStageId, setActiveStageId] = useState<SdiStageId | null>(null);
  const [exploredStages, setExploredStages] = useState<SdiStageId[]>([]);

  // Screen 2: Direct instant placer state
  const [selectedCardId, setSelectedCardId] = useState<SdiStageId | null>(null);
  const [matchedWindows, setMatchedWindows] = useState<Partial<Record<SdiWindowId, SdiStageId>>>(
    {}
  );
  const [windowMisses, setWindowMisses] = useState<Partial<Record<SdiWindowId, number>>>({});
  const [wrongWindowFlash, setWrongWindowFlash] = useState<SdiWindowId | null>(null);
  const [placerFeedback, setPlacerFeedback] = useState<{
    readonly kind: "right" | "wrong";
    readonly label: string;
    readonly windowId: SdiWindowId;
    readonly whyText: string;
  } | null>(null);
  const [placerWhyOpen, setPlacerWhyOpen] = useState(false);

  // Screen 3 & 4: Explicit commit scenarios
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
    setStep(0);
    setSaveState("idle");
    setActiveStageId(null);
    setExploredStages([]);
    setSelectedCardId(null);
    setMatchedWindows({});
    setWindowMisses({});
    setWrongWindowFlash(null);
    setPlacerFeedback(null);
    setPlacerWhyOpen(false);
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
  };

  const handleTapWindowSlot = (windowId: SdiWindowId) => {
    if (matchedWindows[windowId]) return;
    if (!selectedCardId) return;

    const result = evaluateWindowPlacement(windowId, selectedCardId);
    if (result.correct) {
      setMatchedWindows((prev) => ({ ...prev, [windowId]: selectedCardId }));
      setSelectedCardId(null);
      setWrongWindowFlash(null);
      setPlacerWhyOpen(false);
      setPlacerFeedback({
        kind: "right",
        label: result.message,
        windowId,
        whyText: result.whyText,
      });
    } else {
      setWrongWindowFlash(windowId);
      setPlacerWhyOpen(false);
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
      whyOpen: false,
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
      whyOpen: false,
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
  const remainingPool = PLACER_CARD_ORDER.filter((id) => !matchedStageIds.has(id));
  const placerDone = isAllWindowsMatched(matchedWindows);

  // Per-screen prompt, dock feedback, and primary CTA configuration
  let prompt = "";
  let subprompt = "";
  let feedback: IlaDockFeedback | null = null;
  let whyOpen = false;
  let onToggleWhy: (() => void) | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => setStep((s) => s + 1);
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
      const misses = windowMisses[placerFeedback.windowId] ?? 0;
      const showWhy = placerFeedback.kind === "wrong" && shouldShowWhy(misses);
      feedback = {
        kind: placerFeedback.kind,
        label: placerFeedback.label,
        showWhy,
        whyText: placerFeedback.whyText,
      };
      whyOpen = placerWhyOpen;
      onToggleWhy = () => setPlacerWhyOpen((open) => !open);
    } else {
      feedback = null; // Empty dock while idle on direct_instant.
    }
    primaryLabel = "Lanjut";
    primaryDisabled = !placerDone;
    onPrimary = () => setStep(2);
  } else if (step === 2) {
    prompt = NOVEMBER_SCENARIO.prompt;
    subprompt = NOVEMBER_SCENARIO.subprompt;
    if (novState.submitted) {
      const showWhy = novState.isCorrect || shouldShowWhy(novState.attempts);
      feedback = {
        kind: novState.isCorrect ? "right" : "wrong",
        label: novState.isCorrect
          ? NOVEMBER_SCENARIO.rightFeedback
          : NOVEMBER_SCENARIO.wrongFeedback,
        showWhy,
        whyText: NOVEMBER_SCENARIO.whyText,
      };
      whyOpen = novState.whyOpen;
      onToggleWhy = () => setNovState((prev) => ({ ...prev, whyOpen: !prev.whyOpen }));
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
      const showWhy = skipState.isCorrect || shouldShowWhy(skipState.attempts);
      feedback = {
        kind: skipState.isCorrect ? "right" : "wrong",
        label: skipState.isCorrect
          ? SKIP_EXAM_SCENARIO.rightFeedback
          : SKIP_EXAM_SCENARIO.wrongFeedback,
        showWhy,
        whyText: SKIP_EXAM_SCENARIO.whyText,
      };
      whyOpen = skipState.whyOpen;
      onToggleWhy = () => setSkipState((prev) => ({ ...prev, whyOpen: !prev.whyOpen }));
      if (skipState.isCorrect) {
        primaryLabel = "Lihat ringkasan";
        primaryDisabled = false;
        onPrimary = () => setShowSummary(true);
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
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={onToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {step === 0 ? (
        <section className="ila-card l42-timeline-card" aria-label="Linimasa tahunan Satu Data Indonesia">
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
              Daftar data tahun depan masih dibahas bersama produsen data dan walidata di forum internal.
            </p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilih tahapan aktif pada bulan November"
          >
            {NOVEMBER_SCENARIO.options.map((opt) => {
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
            {SKIP_EXAM_SCENARIO.options.map((opt) => {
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
