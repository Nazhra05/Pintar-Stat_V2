"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { IlaChoiceList } from "@/components/langkah/ila/ila-answer";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  SCREEN1_BASELINE_MAX,
  SCREEN1_BASELINE_MIN,
  SCREEN1_BASELINE_START,
  SCREEN1_CHART_MAX,
  SCREEN1_DATA,
  SCREEN1_DONE_FEEDBACK,
  SCREEN1_META,
  SCREEN1_PROMPT,
  SCREEN1_SNAP_BASELINES,
  SCREEN2_QUESTION,
  SCREEN2_REASONS,
  evaluateScreen2,
  SCREEN3_CHART,
  SCREEN3_QUESTION,
  SCREEN4_CHART,
  SCREEN4_QUESTION,
  SUMMARY_CONTENT,
  TOTAL_INTERACTIVE_STEPS,
  clampBaseline,
  computeAxisTicks,
  computeBarHeightPercent,
  computeSummaryBarRect,
  computeVisualRatio,
  evaluateChoice,
  getScreen2Charts,
  getShuffledOptions,
  isScreen1Complete,
  type AxisChartConfig,
  type ChoiceQuestion,
} from "@/domain/learning/kelas-3-2";
import "./langkah-3-2.css";

interface ChoiceScreenState {
  readonly selected: string | null;
  readonly status: "idle" | "wrong" | "right";
  readonly wrongAttempts: number;
  readonly whyText: string;
}

const INITIAL_CHOICE_STATE: ChoiceScreenState = {
  selected: null,
  status: "idle",
  wrongAttempts: 0,
  whyText: "",
};

const SNAP_ORDER_LEFT_TO_RIGHT = [...SCREEN1_SNAP_BASELINES].sort((a, b) => a - b);

function AxisBarSvg({ chart }: { readonly chart: AxisChartConfig }) {
  const plotLeft = 52;
  const plotRight = 302;
  const plotTop = 26;
  const plotBottom = 158;
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;
  const span = chart.max - chart.baseline;
  const tickSuffix = chart.unit === "%" ? "%" : "";

  const barWidth = 64;
  const barGap = 44;
  const groupWidth = barWidth * 2 + barGap;
  const groupStart = plotLeft + (plotWidth - groupWidth) / 2;

  return (
    <svg
      className="ila32-chart-svg"
      viewBox="0 0 320 198"
      role="img"
      aria-label={`${chart.topicTitle ?? chart.caption} (${chart.year}), sumbu tegak dimulai dari ${chart.baseline}${chart.unit} sampai ${chart.max}${chart.unit}: ${chart.bars
        .map((bar) => `${bar.label} ${bar.value}${chart.unit}`)
        .join(", ")}`}
    >
      {chart.ticks.map((tick) => {
        const y = plotBottom - ((tick - chart.baseline) / span) * plotHeight;
        return (
          <g key={tick}>
            <line
              x1={plotLeft}
              y1={y}
              x2={plotRight}
              y2={y}
              stroke="#DCE5EE"
              strokeWidth="1.25"
              strokeDasharray={tick === chart.baseline ? undefined : "4 4"}
            />
            <text
              x={plotLeft - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="12"
              fontWeight="600"
              fill="#4A5B70"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatIdNumber(tick)}
              {tickSuffix}
            </text>
          </g>
        );
      })}

      {chart.bars.map((bar, idx) => {
        const heightPct = computeBarHeightPercent(bar.value, chart.baseline, chart.max);
        const barHeight = (heightPct / 100) * plotHeight;
        const barX = groupStart + idx * (barWidth + barGap);
        const barY = plotBottom - barHeight;
        const fill = idx === 0 ? "#009FE3" : "#0073A8";
        const stroke = idx === 0 ? "#005A85" : "#0E1A2B";

        return (
          <g key={bar.id}>
            <rect
              x={barX}
              y={barY}
              width={barWidth}
              height={Math.max(barHeight, 2)}
              rx="6"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.5"
            />
            <rect
              x={barX + 0.75}
              y={Math.max(barY + 6, plotBottom - 6)}
              width={barWidth - 1.5}
              height={6}
              fill={fill}
            />
            <text
              x={barX + barWidth / 2}
              y={barY - 8}
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="700"
              fill="#0E1A2B"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatIdNumber(bar.value)}
              {chart.unit}
            </text>
            <text
              x={barX + barWidth / 2}
              y={plotBottom + 22}
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="#0E1A2B"
            >
              {bar.label}
            </text>
          </g>
        );
      })}

      <line
        x1={plotLeft}
        y1={plotTop}
        x2={plotLeft}
        y2={plotBottom}
        stroke="#0E1A2B"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1={plotLeft}
        y1={plotBottom}
        x2={plotRight}
        y2={plotBottom}
        stroke="#0E1A2B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SummaryAxisSvg() {
  const cutBar92 = computeSummaryBarRect(92, 90, 100, 114, 68);
  const cutBar96 = computeSummaryBarRect(96, 90, 100, 114, 68);
  const fullBar92 = computeSummaryBarRect(92, 0, 100, 132, 54);
  const fullBar96 = computeSummaryBarRect(96, 0, 100, 132, 54);

  return (
    <svg
      className="ila32-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Perbandingan bingkai sumbu 90 persen yang memperbesar selisih batang dengan bingkai sumbu 0 persen yang menampilkan tinggi batang secara jujur"
    >
      {/* Subtle orbital editorial accents */}
      <circle cx="14" cy="140" r="4" fill="#F59E0B" />
      <circle cx="426" cy="24" r="4.5" fill="#009FE3" />
      <path
        d="M214 26 L218 20 L222 26 L218 32 Z"
        fill="#009FE3"
        opacity="0.85"
      />

      {/* Upper-left zoomed truncated frame (Sumbu 90%) */}
      <g>
        <rect
          x="28"
          y="22"
          width="178"
          height="116"
          rx="14"
          fill="#F59E0B"
          opacity="0.22"
        />
        <rect
          x="24"
          y="18"
          width="178"
          height="116"
          rx="14"
          fill="#FFFBEB"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Label pill */}
        <rect
          x="36"
          y="29"
          width="88"
          height="22"
          rx="11"
          fill="#FEF3C7"
          stroke="#F59E0B"
          strokeWidth="1.2"
        />
        <text
          x="80"
          y="44"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#B45309"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          Sumbu 90%
        </text>

        {/* Ticks and axes with cut-axis kink (46px span: y=68 to y=114) */}
        <text x="58" y="72" textAnchor="end" fontSize="10" fontWeight="600" fill="#92400E" style={{ fontVariantNumeric: "tabular-nums" }}>
          100%
        </text>
        <text x="58" y="118" textAnchor="end" fontSize="10" fontWeight="700" fill="#B45309" style={{ fontVariantNumeric: "tabular-nums" }}>
          90%
        </text>
        <line x1="64" y1="68" x2="184" y2="68" stroke="#FDE68A" strokeWidth="1" strokeDasharray="3 3" />
        <path
          d="M64 62 L64 114 L59 118 L69 122 L64 126"
          fill="none"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="64" y1="114" x2="186" y2="114" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />

        {/* Exaggerated 3x bars scaled accurately on the 46px span: 92% (9.2px) vs 96% (27.6px) */}
        <rect x="86" y={cutBar92.y} width="28" height={cutBar92.height} rx="3" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.5" />
        <rect x="136" y={cutBar96.y} width="28" height={cutBar96.height} rx="4" fill="#D97706" stroke="#0E1A2B" strokeWidth="1.5" />
        <text x="100" y={cutBar92.y - 5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0E1A2B" style={{ fontVariantNumeric: "tabular-nums" }}>
          92%
        </text>
        <text x="150" y={cutBar96.y - 5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0E1A2B" style={{ fontVariantNumeric: "tabular-nums" }}>
          96%
        </text>
      </g>

      {/* Right full-height honest frame (Sumbu 0%) */}
      <g>
        <rect
          x="230"
          y="14"
          width="186"
          height="140"
          rx="14"
          fill="#009FE3"
          opacity="0.18"
        />
        <rect
          x="226"
          y="10"
          width="186"
          height="140"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Label pill */}
        <rect
          x="238"
          y="21"
          width="80"
          height="22"
          rx="11"
          fill="#EBF8FE"
          stroke="#BAE6FD"
          strokeWidth="1.2"
        />
        <text
          x="278"
          y="36"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#0073A8"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          Sumbu 0%
        </text>

        {/* Ticks and solid zero baseline */}
        <text x="264" y="58" textAnchor="end" fontSize="10" fontWeight="600" fill="#4A5B70" style={{ fontVariantNumeric: "tabular-nums" }}>
          100%
        </text>
        <text x="264" y="96" textAnchor="end" fontSize="10" fontWeight="600" fill="#4A5B70" style={{ fontVariantNumeric: "tabular-nums" }}>
          50%
        </text>
        <text x="264" y="135" textAnchor="end" fontSize="10" fontWeight="700" fill="#0073A8" style={{ fontVariantNumeric: "tabular-nums" }}>
          0%
        </text>
        <line x1="270" y1="54" x2="394" y2="54" stroke="#DCE5EE" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="270" y1="93" x2="394" y2="93" stroke="#DCE5EE" strokeWidth="1" strokeDasharray="3 3" />

        {/* Honest proportional bars: 92% vs 96% over full 78px range */}
        <rect x="294" y={fullBar92.y} width="30" height={fullBar92.height} rx="5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.5" />
        <rect x="346" y={fullBar96.y} width="30" height={fullBar96.height} rx="5" fill="#0073A8" stroke="#0E1A2B" strokeWidth="1.5" />
        <text x="309" y={fullBar92.y - 6} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0E1A2B" style={{ fontVariantNumeric: "tabular-nums" }}>
          92%
        </text>
        <text x="361" y={fullBar96.y - 6} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0E1A2B" style={{ fontVariantNumeric: "tabular-nums" }}>
          96%
        </text>

        <line x1="270" y1="50" x2="270" y2="132" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="270" y1="132" x2="396" y2="132" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function getActiveQuestion(step: number): ChoiceQuestion | null {
  if (step === 1) return SCREEN2_QUESTION;
  if (step === 2) return SCREEN3_QUESTION;
  if (step === 3) return SCREEN4_QUESTION;
  return null;
}

export function Langkah32({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [storedStep, setStoredStep, clearStep] = useLessonStepPersistence(
    "kelas-3-2",
    TOTAL_INTERACTIVE_STEPS
  );
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [baseline, setBaseline] = useState(SCREEN1_BASELINE_START);
  const [s2, setS2] = useState<ChoiceScreenState>(INITIAL_CHOICE_STATE);
  const [s2Reason, setS2Reason] = useState<string | null>(null);
  const [s3, setS3] = useState<ChoiceScreenState>(INITIAL_CHOICE_STATE);
  const [s4, setS4] = useState<ChoiceScreenState>(INITIAL_CHOICE_STATE);

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const triggerSave = useCallback(() => {
    completeLangkah(3, 2)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, []);

  useEffect(() => {
    if (isCompleteView && !saveTriggeredRef.current) {
      saveTriggeredRef.current = true;
      triggerSave();
    }
  }, [isCompleteView, triggerSave]);

  const handleRetrySave = useCallback(() => {
    setSaveState("saving");
    triggerSave();
  }, [triggerSave]);

  const handleReplay = useCallback(() => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setIsCompleteView(false);
    setShuffleSeed((prev) => prev + 1);
    setBaseline(SCREEN1_BASELINE_START);
    setS2(INITIAL_CHOICE_STATE);
    setS2Reason(null);
    setS3(INITIAL_CHOICE_STATE);
    setS4(INITIAL_CHOICE_STATE);
    clearStep();
  }, [clearStep]);

  const currentStep = isCompleteView ? TOTAL_INTERACTIVE_STEPS : storedStep;
  const screen1Done = isScreen1Complete(baseline);
  const liveTicks = useMemo(
    () => [...computeAxisTicks(baseline, SCREEN1_CHART_MAX)].reverse(),
    [baseline]
  );
  const visualRatio = useMemo(
    () => computeVisualRatio(SCREEN1_DATA, baseline, SCREEN1_CHART_MAX),
    [baseline]
  );
  const screen2Charts = useMemo(() => getScreen2Charts(shuffleSeed), [shuffleSeed]);
  const screen3Options = useMemo(
    () => getShuffledOptions(SCREEN3_QUESTION.options, 3203 + shuffleSeed),
    [shuffleSeed]
  );
  const screen4Options = useMemo(
    () => getShuffledOptions(SCREEN4_QUESTION.options, 3204 + shuffleSeed),
    [shuffleSeed]
  );

  const activeChoiceState =
    currentStep === 1 ? s2 : currentStep === 2 ? s3 : currentStep === 3 ? s4 : null;
  const setActiveChoiceState =
    currentStep === 1 ? setS2 : currentStep === 2 ? setS3 : currentStep === 3 ? setS4 : null;
  const activeQuestion = getActiveQuestion(currentStep);

  const handleSelectOption = (optionId: string) => {
    if (!setActiveChoiceState || !activeChoiceState || activeChoiceState.status !== "idle") {
      return;
    }
    setActiveChoiceState({
      ...activeChoiceState,
      selected: optionId,
    });
  };

  const handlePrimaryChoiceAction = () => {
    if (!activeQuestion || !activeChoiceState || !setActiveChoiceState) {
      return;
    }

    if (activeChoiceState.status === "idle") {
      const result =
        currentStep === 1
          ? evaluateScreen2(s2.selected, s2Reason, s2.wrongAttempts)
          : evaluateChoice(
              activeQuestion,
              activeChoiceState.selected,
              activeChoiceState.wrongAttempts
            );
      if (result.status === "idle") return;
      setActiveChoiceState({
        ...activeChoiceState,
        status: result.status,
        wrongAttempts: result.nextWrongAttempts,
        whyText: result.whyText,
      });
      return;
    }

    if (activeChoiceState.status === "wrong") {
      if (currentStep === 1) setS2Reason(null);
      setActiveChoiceState({
        ...activeChoiceState,
        selected: null,
        status: "idle",
        whyText: "",
      });
      return;
    }

    if (currentStep === TOTAL_INTERACTIVE_STEPS - 1) {
      setIsCompleteView(true);
      clearStep();
    } else {
      setStoredStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0 && !isCompleteView) {
      setStoredStep(currentStep - 1);
    }
  };

  let prompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (!isCompleteView) {
    if (currentStep === 0) {
      prompt = SCREEN1_PROMPT;
      feedback = screen1Done ? { kind: "info", label: SCREEN1_DONE_FEEDBACK } : null;
      primaryLabel = "Lanjut";
      primaryDisabled = !screen1Done;
      onPrimary = () => setStoredStep(1);
    } else if (activeQuestion && activeChoiceState) {
      prompt = activeQuestion.prompt;
      onPrimary = handlePrimaryChoiceAction;

      if (activeChoiceState.status === "idle") {
        feedback = null;
        primaryLabel = "Periksa";
        primaryDisabled = activeChoiceState.selected === null || (currentStep === 1 && s2Reason === null);
      } else if (activeChoiceState.status === "wrong") {
        feedback = {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: true,
          whyText: activeChoiceState.whyText || activeQuestion.wrongWhy,
        };
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
      } else {
        feedback = {
          kind: "right",
          label: "Tepat!",
          showWhy: true,
          whyText: activeQuestion.rightWhy,
        };
        primaryLabel =
          currentStep === TOTAL_INTERACTIVE_STEPS - 1 ? "Lihat ringkasan" : "Lanjut";
        primaryDisabled = false;
      }
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={currentStep}
      totalSteps={TOTAL_INTERACTIVE_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      wide={currentStep === 1}
      canGoBack={!isCompleteView && currentStep > 0}
      onBack={handleBack}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<SummaryAxisSvg />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={
            <>
              {SUMMARY_CONTENT.conceptNotePrefix}
              <strong>{SUMMARY_CONTENT.conceptNoteHighlight}</strong>
              {SUMMARY_CONTENT.conceptNoteMiddle}
              <strong>{SUMMARY_CONTENT.conceptNoteEnd}</strong>
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!isCompleteView && currentStep === 0 ? (
        <section className="ila-card ila32-stretcher-card" aria-label="Simulasi titik awal sumbu grafik">
          <div className="ila32-chart-header">
            <h2 className="ila32-chart-title">
              {SCREEN1_META.title}, {SCREEN1_META.year}
            </h2>
            <span
              className={`ila32-ratio-chip ${screen1Done ? "ila32-ratio-chip--honest" : ""}`}
              aria-live="polite"
            >
              Sungai Pagu tampak {formatIdNumber(visualRatio)} kali tinggi Sangir
            </span>
          </div>

          <div className="ila32-plot-shell">
            <div className="ila32-y-axis" aria-hidden="true">
              {liveTicks.map((tick) => {
                const topPct = ((SCREEN1_CHART_MAX - tick) / (SCREEN1_CHART_MAX - baseline)) * 100;
                return (
                  <span key={tick} className="ila32-y-tick" style={{ top: `${topPct}%` }}>
                    {tick}%
                  </span>
                );
              })}
            </div>

            <div className="ila32-plot-area" role="img" aria-label={`Grafik batang imunisasi Sangir 92 persen dan Sungai Pagu 96 persen dengan titik awal sumbu ${baseline} persen`}>
              {liveTicks.map((tick) => {
                const topPct = ((SCREEN1_CHART_MAX - tick) / (SCREEN1_CHART_MAX - baseline)) * 100;
                return (
                  <span
                    key={tick}
                    className="ila32-gridline"
                    style={{ top: `${topPct}%` }}
                    aria-hidden="true"
                  />
                );
              })}

              <div className="ila32-bars-layer">
                {SCREEN1_DATA.map((bar, idx) => {
                  const heightPct = computeBarHeightPercent(bar.value, baseline, SCREEN1_CHART_MAX);
                  return (
                    <div key={bar.id} className="ila32-bar-slot">
                      <div className="ila32-bar-track">
                        <motion.div
                          className={`ila32-bar-fill ${idx === 1 ? "ila32-bar-fill--secondary" : ""}`}
                          initial={false}
                          animate={{ height: `${heightPct}%` }}
                          transition={resolveMotionTransition("springSnappy", prefersReduced)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ila32-x-labels">
              {SCREEN1_DATA.map((bar) => (
                <div key={bar.id} className="ila32-x-label">
                  <span>{bar.label}</span>
                  <span className="ila32-x-value">{bar.value}%</span>
                </div>
              ))}
            </div>
          </div>

          <p className="ila32-chart-source">Sumber: {SCREEN1_META.source}</p>

          <div className="ila32-control-box">
            <div className="ila32-control-header">
              <label htmlFor="ila32-baseline-slider" className="ila32-control-label">
                Titik awal sumbu tegak
              </label>
              <span className="ila32-control-readout">{baseline}%</span>
            </div>

            <div className="ila32-range-wrap">
              <input
                id="ila32-baseline-slider"
                type="range"
                min={SCREEN1_BASELINE_MIN}
                max={SCREEN1_BASELINE_MAX}
                step={1}
                value={baseline}
                onChange={(event) => setBaseline(clampBaseline(Number(event.target.value)))}
                className="ila32-range"
                aria-valuetext={`${baseline} persen`}
              />
              <div className="ila32-axis-caption">
                <span>0% (mulai dari nol)</span>
                <span>90% (sumbu terpotong)</span>
              </div>
            </div>

            <div className="ila32-snap-row" role="group" aria-label="Pilihan cepat titik awal sumbu">
              {SNAP_ORDER_LEFT_TO_RIGHT.map((snapValue) => (
                <button
                  key={snapValue}
                  type="button"
                  onClick={() => setBaseline(snapValue)}
                  aria-pressed={baseline === snapValue}
                  className={`ila32-snap-btn ${baseline === snapValue ? "ila32-snap-btn--active" : ""}`}
                >
                  {snapValue}%
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {!isCompleteView && currentStep === 1 ? (
        <div
          className="ila32-chart-compare"
          role="radiogroup"
          aria-label="Pilih grafik yang menyajikan perbandingan secara jujur"
        >
          {screen2Charts.map((chart) => {
            const isSelected = s2.selected === chart.id;
            const stateClass =
              isSelected && s2.status === "right"
                ? "ila32-chart-card--right"
                : isSelected && s2.status === "wrong"
                  ? "ila32-chart-card--wrong"
                  : isSelected
                    ? "ila32-chart-card--selected"
                    : "";

            return (
              <button
                key={chart.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={s2.status !== "idle"}
                onClick={() => handleSelectOption(chart.id)}
                className={`ila32-chart-card ${stateClass}`}
              >
                <div className="ila32-chart-card-head">
                  <span className="ila32-chart-card-name">{chart.caption}</span>
                  <span className="ila32-chart-card-topic">
                    {chart.topicTitle}, {chart.year}
                  </span>
                </div>
                <AxisBarSvg chart={chart} />
                <span className="ila32-chart-source">Sumber: {chart.source}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {!isCompleteView && currentStep === 1 ? (
        <IlaChoiceList
          label="Alasan memilih grafik itu"
          options={SCREEN2_REASONS}
          selectedId={s2Reason}
          status={s2.status}
          onSelect={setS2Reason}
        />
      ) : null}

      {!isCompleteView && currentStep === 2 ? (
        <>
          <section className="ila-card ila32-single-chart-card" aria-label={SCREEN3_CHART.caption}>
            <div className="ila32-chart-header">
              <h2 className="ila32-chart-title">
                {SCREEN3_CHART.caption}, {SCREEN3_CHART.year}
              </h2>
            </div>
            <div className="ila32-single-chart-frame">
              <AxisBarSvg chart={SCREEN3_CHART} />
            </div>
            <p className="ila32-chart-source">Sumber: {SCREEN3_CHART.source}</p>
          </section>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilih kesimpulan keliru yang paling mungkin muncul"
          >
            {screen3Options.map((option) => {
              const isSelected = s3.selected === option.id;
              const stateClass =
                isSelected && s3.status === "right"
                  ? "ila-choice-card--right"
                  : isSelected && s3.status === "wrong"
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "";

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={s3.status !== "idle"}
                  onClick={() => handleSelectOption(option.id)}
                  className={`ila-choice-card ${stateClass}`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {!isCompleteView && currentStep === 3 ? (
        <>
          <section className="ila-card ila32-single-chart-card" aria-label={SCREEN4_CHART.caption}>
            <div className="ila32-chart-header">
              <h2 className="ila32-chart-title">
                {SCREEN4_CHART.caption}, {SCREEN4_CHART.year}
              </h2>
            </div>
            <div className="ila32-single-chart-frame">
              <AxisBarSvg chart={SCREEN4_CHART} />
            </div>
            <p className="ila32-chart-source">Sumber: {SCREEN4_CHART.source}</p>
          </section>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilih penilaian atau perbaikan yang diperlukan pada grafik"
          >
            {screen4Options.map((option) => {
              const isSelected = s4.selected === option.id;
              const stateClass =
                isSelected && s4.status === "right"
                  ? "ila-choice-card--right"
                  : isSelected && s4.status === "wrong"
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "";

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={s4.status !== "idle"}
                  onClick={() => handleSelectOption(option.id)}
                  className={`ila-choice-card ${stateClass}`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </IlaShell>
  );
}
