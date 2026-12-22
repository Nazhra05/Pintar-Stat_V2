"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { useDataku } from "@/domain/learning/dataku-store";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  POSYANDU_ROWS,
  S2_CORRECT_WHY,
  S2_OPTIONS,
  S3_CORRECT_WHY,
  S3_EVENT,
  S3_OPTIONS,
  S4_CORRECT_WHY,
  S4_OPTIONS,
  SUMMARY_CONTENT,
  TOTAL_STEPS,
  YEARS,
  buildS4Prompt,
  evaluateExplicitCommit,
  evaluateS1Pick,
  markAkurasiChecked,
  type ChoiceOption,
  type PosyanduRow,
} from "@/domain/learning/kelas-7-1";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-7-1.css";

interface CommitScreenState {
  readonly selectedId: string | null;
  readonly locked: boolean;
  readonly solved: boolean;
  readonly missCount: number;
  readonly feedback: IlaDockFeedback | null;
  readonly whyOpen: boolean;
}

const INITIAL_COMMIT_STATE: CommitScreenState = {
  selectedId: null,
  locked: false,
  solved: false,
  missCount: 0,
  feedback: null,
  whyOpen: false,
};

const OUTLIER_ROW = POSYANDU_ROWS.find((row) => row.isOutlier) ?? POSYANDU_ROWS[1]!;

const CHART_WIDTH = 380;
const CHART_HEIGHT = 248;
const CHART_PAD_LEFT = 46;
const CHART_PAD_RIGHT = 24;
const CHART_PAD_TOP = 24;
const CHART_PAD_BOTTOM = 34;
const CHART_MAX_Y = 3500;
const Y_TICKS = [0, 1000, 2000, 3000] as const;

function xForYearIndex(index: number): number {
  const usable = CHART_WIDTH - CHART_PAD_LEFT - CHART_PAD_RIGHT;
  return CHART_PAD_LEFT + (usable * index) / (YEARS.length - 1);
}

function yForValue(value: number): number {
  const usable = CHART_HEIGHT - CHART_PAD_TOP - CHART_PAD_BOTTOM;
  return CHART_PAD_TOP + usable * (1 - value / CHART_MAX_Y);
}

function pointsForRow(row: PosyanduRow): string {
  const values = [row.y2024, row.y2025, row.y2026];
  return values.map((val, idx) => `${xForYearIndex(idx)},${yForValue(val)}`).join(" ");
}

function PosyanduLineChart({
  activeId,
  hoveredId,
  solved,
  prefersReduced,
}: {
  readonly activeId: string | null;
  readonly hoveredId: string | null;
  readonly solved: boolean;
  readonly prefersReduced: boolean;
}) {
  const focusId = hoveredId ?? activeId;
  const focusRow = POSYANDU_ROWS.find((row) => row.id === focusId) ?? null;
  const activeRow = POSYANDU_ROWS.find((row) => row.id === activeId) ?? null;

  const isRightSpotlight = Boolean(activeRow?.isOutlier && solved);
  const strokeForRow = (row: PosyanduRow): { stroke: string; width: number; opacity: number } => {
    if (isRightSpotlight && row.id === activeRow?.id) {
      return { stroke: "#009FE3", width: 3.2, opacity: 1 };
    }
    if (activeId && row.id === activeId && !solved) {
      return { stroke: "#F59E0B", width: 3, opacity: 1 };
    }
    if (hoveredId && row.id === hoveredId) {
      return { stroke: "#0073A8", width: 2.6, opacity: 0.95 };
    }
    if (focusId) {
      return { stroke: "#94A3B8", width: 1.6, opacity: 0.35 };
    }
    return { stroke: "#64748B", width: 2, opacity: 0.62 };
  };

  // Render unfocused lines first so the active or hovered line sits clearly on top.
  const orderedRows = [...POSYANDU_ROWS].sort((a, b) => {
    const aFocus = a.id === focusId || (isRightSpotlight && a.id === activeId) ? 1 : 0;
    const bFocus = b.id === focusId || (isRightSpotlight && b.id === activeId) ? 1 : 0;
    return aFocus - bFocus;
  });

  const captionText = focusRow
    ? `${focusRow.kecamatan}: ${formatIdNumber(focusRow.y2024)} ke ${formatIdNumber(focusRow.y2025)} ke ${formatIdNumber(focusRow.y2026)}`
    : "Ketuk baris tabel untuk memeriksa garis per kecamatan.";

  return (
    <figure className="l71-chart-stage" aria-label="Grafik tren kunjungan posyandu balita 2024 sampai 2026">
      <div className="l71-chart-header">
        <span className="l71-chart-title">Tren 2024 sampai 2026</span>
      </div>

      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="l71-chart-svg"
        role="img"
        aria-label={captionText}
      >
        {Y_TICKS.map((tick) => {
          const y = yForValue(tick);
          return (
            <g key={tick}>
              <line
                x1={CHART_PAD_LEFT}
                y1={y}
                x2={CHART_WIDTH - CHART_PAD_RIGHT}
                y2={y}
                stroke="#DCE5EE"
                strokeWidth="1"
              />
              <text
                x={CHART_PAD_LEFT - 8}
                y={y + 4}
                textAnchor="end"
                className="l71-chart-axis-text"
              >
                {formatIdNumber(tick)}
              </text>
            </g>
          );
        })}

        {YEARS.map((year, idx) => (
          <text
            key={year}
            x={xForYearIndex(idx)}
            y={CHART_HEIGHT - 10}
            textAnchor="middle"
            className="l71-chart-axis-text"
          >
            {year}
          </text>
        ))}

        {orderedRows.map((row) => {
          const style = strokeForRow(row);
          return (
            <polyline
              key={row.id}
              points={pointsForRow(row)}
              fill="none"
              stroke={style.stroke}
              strokeWidth={style.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={style.opacity}
            />
          );
        })}

        {focusRow
          ? [focusRow.y2024, focusRow.y2025, focusRow.y2026].map((val, idx) => {
              const cx = xForYearIndex(idx);
              const cy = yForValue(val);
              const isSpotlightDot = isRightSpotlight && focusRow.id === activeId && idx === 2;
              const fillColor = isRightSpotlight
                ? "#009FE3"
                : activeId === focusRow.id && !solved
                  ? "#F59E0B"
                  : "#0073A8";
              return (
                <g key={`${focusRow.id}-${YEARS[idx]}`}>
                  {isSpotlightDot ? (
                    <motion.circle
                      cx={cx}
                      cy={cy}
                      r={13}
                      fill="#ECFDF5"
                      stroke="#10B981"
                      strokeWidth="2.2"
                      initial={prefersReduced ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={resolveMotionTransition("springCelebration", prefersReduced)}
                      style={{ transformOrigin: `${cx}px ${cy}px` }}
                    />
                  ) : null}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSpotlightDot ? 5.5 : 4}
                    fill={fillColor}
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                </g>
              );
            })
          : null}

        {isRightSpotlight && activeRow ? (
          <text
            x={xForYearIndex(2) - 18}
            y={yForValue(activeRow.y2026) + 4}
            textAnchor="end"
            className="l71-chart-callout-text"
          >
            {activeRow.kecamatan}: {formatIdNumber(activeRow.y2026)}
          </text>
        ) : null}
      </svg>

      <figcaption className="l71-chart-caption">{captionText}</figcaption>
    </figure>
  );
}

function AccuracyLensIllustration() {
  return (
    <svg
      viewBox="0 0 360 156"
      className="l71-summary-svg"
      role="img"
      aria-label="Ilustrasi garis tren tiga tahun melewati lensa validasi yang menyorot satu lonjakan data"
    >
      {/* Horizontal baseline grid */}
      <line x1="28" y1="118" x2="332" y2="118" stroke="#DCE5EE" strokeWidth="1.4" />
      <line
        x1="28"
        y1="92"
        x2="332"
        y2="92"
        stroke="#DCE5EE"
        strokeWidth="1.2"
        strokeDasharray="4 5"
      />
      <line
        x1="28"
        y1="66"
        x2="332"
        y2="66"
        stroke="#DCE5EE"
        strokeWidth="1.2"
        strokeDasharray="4 5"
      />

      {/* Calm peer trend ribbon in Plum */}
      <path
        d="M42 108 C88 106, 122 102, 166 101 C210 100, 250 98, 306 96"
        fill="none"
        stroke="#A855F7"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.78"
      />

      {/* Inspection gate lens handle (behind rim edge) */}
      <line
        x1="274"
        y1="99"
        x2="306"
        y2="128"
        stroke="#0E1A2B"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <line
        x1="282"
        y1="106"
        x2="294"
        y2="117"
        stroke="#36B9A0"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Solid offset shadow behind lens */}
      <circle cx="247" cy="70" r="41" fill="#DCE5EE" />

      {/* Circular inspection gate lens body */}
      <circle cx="242" cy="66" r="41" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2" />

      {/* Inner caliper arc in Teal */}
      <path
        d="M212 48 A35 35 0 0 1 258 35"
        fill="none"
        stroke="#36B9A0"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Primary 2024 -> 2025 trajectory */}
      <path
        d="M48 102 L144 96"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Expected calm continuation dashed line inside lens */}
      <line
        x1="144"
        y1="96"
        x2="242"
        y2="90"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />

      {/* Detached vertical delta line inside lens */}
      <line
        x1="242"
        y1="52"
        x2="242"
        y2="88"
        stroke="#F59E0B"
        strokeWidth="1.8"
        strokeDasharray="3 4"
        strokeLinecap="round"
      />

      {/* Detached jump connector */}
      <line
        x1="144"
        y1="96"
        x2="242"
        y2="52"
        stroke="#0E1A2B"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* 2024 and 2025 normal points */}
      <circle cx="48" cy="102" r="5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
      <circle cx="144" cy="96" r="5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />

      {/* Baseline expected ghost dot inside lens */}
      <circle cx="242" cy="90" r="4" fill="#FFFFFF" stroke="#36B9A0" strokeWidth="1.8" />

      {/* Spotlighted spike point inside lens */}
      <circle cx="242" cy="52" r="12" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />
      <circle cx="242" cy="52" r="5.5" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.8" />

      {/* Minimal editorial sparks */}
      <path
        d="M174 36 V44 M170 40 H178"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="94" cy="58" r="3" fill="#A855F7" />
      <circle cx="312" cy="40" r="3.5" fill="#36B9A0" />

      {/* Year markers */}
      <text x="48" y="138" textAnchor="middle" className="l71-summary-svg-label">
        2024
      </text>
      <text x="144" y="138" textAnchor="middle" className="l71-summary-svg-label">
        2025
      </text>
      <text x="242" y="138" textAnchor="middle" className="l71-summary-svg-label">
        2026
      </text>
    </svg>
  );
}

function ChoiceOptionList({
  ariaLabel,
  options,
  state,
  onSelect,
}: {
  readonly ariaLabel: string;
  readonly options: readonly ChoiceOption[];
  readonly state: CommitScreenState;
  readonly onSelect: (optionId: string) => void;
}) {
  return (
    <div className="ila-choice-list" role="radiogroup" aria-label={ariaLabel}>
      {options.map((option) => {
        const isSelected = state.selectedId === option.id;
        let toneClass = "";
        if (state.locked && isSelected) {
          toneClass = option.isCorrect ? "ila-choice-card--right" : "ila-choice-card--wrong";
        } else if (isSelected) {
          toneClass = "ila-choice-card--selected";
        }
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={state.locked}
            onClick={() => onSelect(option.id)}
            className={`ila-choice-card ${toneClass}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Langkah71({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [dataku, updateDataku] = useDataku();
  const [currentStep, setPersistedStep, clearPersistedStep] = useLessonStepPersistence(
    "kelas-7-1",
    TOTAL_STEPS
  );

  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // S1 direct_instant state (preserved when returning via Kembali).
  const [s1ActiveId, setS1ActiveId] = useState<string | null>(null);
  const [s1HoveredId, setS1HoveredId] = useState<string | null>(null);
  const [s1Solved, setS1Solved] = useState(false);
  const [s1MissCount, setS1MissCount] = useState(0);
  const [s1Feedback, setS1Feedback] = useState<IlaDockFeedback | null>(null);
  const [s1WhyOpen, setS1WhyOpen] = useState(false);

  // S2, S3, S4 explicit_commit state.
  const [s2State, setS2State] = useState<CommitScreenState>(INITIAL_COMMIT_STATE);
  const [s3State, setS3State] = useState<CommitScreenState>(INITIAL_COMMIT_STATE);
  const [s4State, setS4State] = useState<CommitScreenState>(INITIAL_COMMIT_STATE);

  const persistCompletion = useCallback(async () => {
    setSaveState("saving");
    try {
      await completeLangkah(7, 1);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  const openSummary = useCallback(() => {
    setIsCompleteView(true);
    clearPersistedStep();
    void persistCompletion();
  }, [clearPersistedStep, persistCompletion]);

  const handleReplay = useCallback(() => {
    setIsCompleteView(false);
    setSaveState("idle");
    setS1ActiveId(null);
    setS1HoveredId(null);
    setS1Solved(false);
    setS1MissCount(0);
    setS1Feedback(null);
    setS1WhyOpen(false);
    setS2State(INITIAL_COMMIT_STATE);
    setS3State(INITIAL_COMMIT_STATE);
    setS4State(INITIAL_COMMIT_STATE);
    clearPersistedStep();
  }, [clearPersistedStep]);

  const handleS1Pick = useCallback(
    (rowId: string) => {
      if (s1Solved) return;
      const result = evaluateS1Pick(rowId, s1MissCount);
      setS1ActiveId(rowId);
      setS1MissCount(result.nextMissCount);
      setS1WhyOpen(false);
      setS1Feedback({
        kind: result.isCorrect ? "right" : "wrong",
        label: result.label,
        showWhy: result.showWhy,
        whyText: result.whyText,
      });
      if (result.isCorrect) {
        setS1Solved(true);
      }
    },
    [s1MissCount, s1Solved]
  );

  const commitOption = useCallback(
    (
      options: readonly ChoiceOption[],
      state: CommitScreenState,
      setState: (next: CommitScreenState) => void,
      correctWhy: string,
      onRight?: () => void
    ) => {
      if (!state.selectedId || state.locked) return;
      const result = evaluateExplicitCommit(
        options,
        state.selectedId,
        state.missCount,
        correctWhy
      );
      setState({
        ...state,
        locked: result.locked,
        solved: result.isCorrect,
        missCount: result.nextMissCount,
        whyOpen: false,
        feedback: {
          kind: result.isCorrect ? "right" : "wrong",
          label: result.label,
          showWhy: result.showWhy,
          whyText: result.whyText,
        },
      });
      if (result.isCorrect && onRight) {
        onRight();
      }
    },
    []
  );

  const retryCommit = useCallback(
    (state: CommitScreenState, setState: (next: CommitScreenState) => void) => {
      setState({
        ...state,
        selectedId: null,
        locked: false,
        feedback: null,
        whyOpen: false,
      });
    },
    []
  );

  const goBack = useCallback(() => {
    if (currentStep > 0) {
      setPersistedStep(currentStep - 1);
    }
  }, [currentStep, setPersistedStep]);

  const activeCommit =
    currentStep === 1
      ? {
          state: s2State,
          setState: setS2State,
          options: S2_OPTIONS,
          correctWhy: S2_CORRECT_WHY,
          onRight: undefined,
          nextLabel: "Lanjut",
          onAdvance: () => setPersistedStep(2),
        }
      : currentStep === 2
        ? {
            state: s3State,
            setState: setS3State,
            options: S3_OPTIONS,
            correctWhy: S3_CORRECT_WHY,
            onRight: undefined,
            nextLabel: "Lanjut",
            onAdvance: () => setPersistedStep(3),
          }
        : {
            state: s4State,
            setState: setS4State,
            options: S4_OPTIONS,
            correctWhy: S4_CORRECT_WHY,
            onRight: () => updateDataku(markAkurasiChecked(dataku)),
            nextLabel: "Lihat ringkasan",
            onAdvance: openSummary,
          };

  const promptByStep = [
    {
      prompt: "Ketuk kecamatan yang angkanya tampak tidak wajar pada tahun 2026.",
      subprompt: "Bandingkan Kunjungan Posyandu Balita selama tiga tahun terakhir.",
    },
    {
      prompt:
        "Angka 3.280 di Sangir Jujuan sudah ditemukan. Apa langkah validasi yang tepat bagi produsen data sebelum mengirimnya ke walidata?",
      subprompt: "Pilih satu tindakan yang paling sesuai dengan aturan akurasi data.",
    },
    {
      prompt:
        "Kejadian longsor di Pauh Duo naik dari 2 pada 2025 menjadi 14 pada 2026, disertai laporan resmi bencana November 2026. Bagaimana penanganannya?",
      subprompt: "Pastikan keputusanmu tetap mencerminkan fenomena lapangan yang sebenarnya.",
    },
    {
      prompt: buildS4Prompt(dataku.name),
      subprompt: "Pilih langkah penjaminan kualitas yang sesuai untuk gejala tersebut.",
    },
  ] as const;

  const activeFeedback = isCompleteView
    ? null
    : currentStep === 0
      ? s1Feedback
      : activeCommit.state.feedback;

  const activeWhyOpen = currentStep === 0 ? s1WhyOpen : activeCommit.state.whyOpen;

  const handleToggleWhy = () => {
    if (currentStep === 0) {
      setS1WhyOpen((prev) => !prev);
      return;
    }
    activeCommit.setState({
      ...activeCommit.state,
      whyOpen: !activeCommit.state.whyOpen,
    });
  };

  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => {};

  if (!isCompleteView) {
    if (currentStep === 0) {
      primaryLabel = "Lanjut";
      primaryDisabled = !s1Solved;
      onPrimary = () => setPersistedStep(1);
    } else if (activeCommit.state.solved) {
      primaryLabel = activeCommit.nextLabel;
      primaryDisabled = false;
      onPrimary = activeCommit.onAdvance;
    } else if (activeCommit.state.locked) {
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      onPrimary = () => retryCommit(activeCommit.state, activeCommit.setState);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !activeCommit.state.selectedId;
      onPrimary = () =>
        commitOption(
          activeCommit.options,
          activeCommit.state,
          activeCommit.setState,
          activeCommit.correctWhy,
          activeCommit.onRight
        );
    }
  }

  const currentPrompt = promptByStep[currentStep] ?? promptByStep[0];

  return (
    <IlaShell
      title={title}
      stepId="7.1"
      currentStep={currentStep}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={currentPrompt.prompt}
      subprompt={currentPrompt.subprompt}
      wide={!isCompleteView && currentStep === 0}
      canGoBack={!isCompleteView && currentStep > 0}
      onBack={goBack}
      feedback={activeFeedback}
      whyOpen={activeWhyOpen}
      onToggleWhy={handleToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<AccuracyLensIllustration />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={SUMMARY_CONTENT.conceptNote}
          saveState={saveState}
          onRetrySave={() => void persistCompletion()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : currentStep === 0 ? (
        <section className="ila-card l71-s1-grid" aria-label="Pemeriksaan kewajaran data posyandu">
          <div className="l71-table-col">
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th scope="col">Kecamatan</th>
                    <th scope="col" className="ila-num-col">
                      2024
                    </th>
                    <th scope="col" className="ila-num-col">
                      2025
                    </th>
                    <th scope="col" className="ila-num-col">
                      2026
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {POSYANDU_ROWS.map((row) => {
                    const isPicked = s1ActiveId === row.id;
                    const rowTone =
                      isPicked && row.isOutlier && s1Solved
                        ? "l71-row--right"
                        : isPicked && !row.isOutlier
                          ? "l71-row--wrong"
                          : "";
                    const cellTone =
                      isPicked && row.isOutlier && s1Solved
                        ? "ila-select-cell--right"
                        : isPicked && !row.isOutlier
                          ? "ila-select-cell--wrong-locked"
                          : "";

                    return (
                      <tr
                        key={row.id}
                        className={`l71-data-row ${rowTone}`}
                        onMouseEnter={() => setS1HoveredId(row.id)}
                        onMouseLeave={() => setS1HoveredId(null)}
                        onClick={() => handleS1Pick(row.id)}
                      >
                        <td>{row.kecamatan}</td>
                        <td className="ila-num-col">{formatIdNumber(row.y2024)}</td>
                        <td className="ila-num-col">{formatIdNumber(row.y2025)}</td>
                        <td className="ila-num-col">
                          <button
                            type="button"
                            disabled={s1Solved}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleS1Pick(row.id);
                            }}
                            aria-label={`${row.kecamatan} tahun 2026: ${formatIdNumber(row.y2026)}`}
                            className={`ila-select-cell l71-cell-btn ${cellTone}`}
                          >
                            {formatIdNumber(row.y2026)}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="ila-table-note">Angka contoh. Satuan: kunjungan balita per tahun.</p>
          </div>

          <PosyanduLineChart
            activeId={s1ActiveId}
            hoveredId={s1HoveredId}
            solved={s1Solved}
            prefersReduced={prefersReduced}
          />
        </section>
      ) : currentStep === 1 ? (
        <section className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col" className="ila-num-col">
                    2024
                  </th>
                  <th scope="col" className="ila-num-col">
                    2025
                  </th>
                  <th scope="col" className="ila-num-col">
                    2026
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{OUTLIER_ROW.kecamatan}</td>
                  <td className="ila-num-col">{formatIdNumber(OUTLIER_ROW.y2024)}</td>
                  <td className="ila-num-col">{formatIdNumber(OUTLIER_ROW.y2025)}</td>
                  <td className="ila-num-col">{formatIdNumber(OUTLIER_ROW.y2026)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <ChoiceOptionList
            ariaLabel="Pilihan tindakan validasi untuk Sangir Jujuan"
            options={S2_OPTIONS}
            state={s2State}
            onSelect={(id) => setS2State({ ...s2State, selectedId: id })}
          />
        </section>
      ) : currentStep === 2 ? (
        <section className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Indikator</th>
                  <th scope="col">Wilayah</th>
                  <th scope="col" className="ila-num-col">
                    2025
                  </th>
                  <th scope="col" className="ila-num-col">
                    2026
                  </th>
                  <th scope="col">Bukti</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{S3_EVENT.indicator}</td>
                  <td>{S3_EVENT.kecamatan}</td>
                  <td className="ila-num-col">{formatIdNumber(S3_EVENT.y2025)}</td>
                  <td className="ila-num-col">{formatIdNumber(S3_EVENT.y2026)}</td>
                  <td>{S3_EVENT.reportNote}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <ChoiceOptionList
            ariaLabel="Pilihan penanganan kejadian longsor di Pauh Duo"
            options={S3_OPTIONS}
            state={s3State}
            onSelect={(id) => setS3State({ ...s3State, selectedId: id })}
          />
        </section>
      ) : (
        <section className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="ila-card--inset l71-context-artifact">
            <p className="l71-context-title">{dataku.name}</p>
            <p className="l71-context-meta">
              {dataku.producer}. Perubahan periode terakhir: turun 95 persen tanpa catatan kejadian
              lapangan.
            </p>
          </div>

          <ChoiceOptionList
            ariaLabel="Pilihan pemeriksaan kualitas data"
            options={S4_OPTIONS}
            state={s4State}
            onSelect={(id) => setS4State({ ...s4State, selectedId: id })}
          />
        </section>
      )}
    </IlaShell>
  );
}
