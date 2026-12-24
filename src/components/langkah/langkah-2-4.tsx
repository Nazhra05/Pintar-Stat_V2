"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { IlaNumberAnswer } from "@/components/langkah/ila/ila-answer";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import {
  ABSOLUTE_CHANGE_QUESTION,
  HARVEST_DROP_CASE,
  HARVEST_DROP_QUESTION,
  KELAS_2_4_ID,
  KELAS_2_4_TOTAL_STEPS,
  PERCENT_CHANGE_PROMPT,
  SLOPE_EXPLORER_ROWS,
  VISIT_COMPARISON_ROWS,
  computeAbsoluteChange,
  computePercentChange,
  computeSlopeGeometry,
  createInitialChoiceState,
  evaluatePercentChangeAnswer,
  getQuestionWrongWhy,
  hasViewedBothSlopeModes,
  recordSlopeView,
  retryChoice,
  selectChoice,
  shouldShowChoiceWhy,
  submitChoice,
  submitPercentChange,
  type ChoiceOption,
  type ChoiceQuestion,
  type ChoiceStepState,
  type SlopeViewMode,
} from "@/domain/learning/kelas-2-4";
import "./langkah-2-4.css";

const X_LEFT = 66;
const X_RIGHT = 190;

function SummarySlopeArtwork() {
  return (
    <svg
      viewBox="0 0 440 164"
      className="ila24-summary-svg"
      role="img"
      aria-label="Ilustrasi perbandingan dua panel: panel kiri selisih sama +10 pada skala jujur dan panel kanan persen pertumbuhan +100% vs +10%"
    >
      {/* Subtle geometric editorial accents */}
      <circle cx="18" cy="24" r="4.5" fill="#bae6fd" />
      <circle cx="422" cy="142" r="5" fill="#fef3c7" stroke="#0e1a2b" strokeWidth="1.4" />

      {/* Left panel: Selisih (true linear scale 0..120 so 20 is strictly below 100 and 110) */}
      <rect x="30" y="20" width="176" height="126" rx="12" fill="#dce5ee" stroke="#0e1a2b" strokeWidth="1.6" />
      <rect x="25" y="15" width="176" height="126" rx="12" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />

      <rect x="36" y="23" width="76" height="22" rx="11" fill="#ebf8fe" stroke="#0073a8" strokeWidth="1.4" />
      <text x="74" y="38" textAnchor="middle" fill="#0073a8" fontSize="11.5" fontWeight="700">
        Selisih +10
      </text>

      <line x1="60" y1="54" x2="60" y2="128" stroke="#c3d2e0" strokeWidth="1.4" />
      <line x1="154" y1="54" x2="154" y2="128" stroke="#c3d2e0" strokeWidth="1.4" />

      {/* Warm Amber 100 -> 110 (linear y=66 -> y=58) */}
      <line x1="60" y1="66" x2="154" y2="58" stroke="#f59e0b" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="60" cy="66" r="4.5" fill="#ffffff" stroke="#f59e0b" strokeWidth="2.4" />
      <circle cx="154" cy="58" r="5" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.5" />
      <text x="51" y="70" textAnchor="end" fill="#4a5b70" fontSize="10" fontWeight="700">100</text>
      <text x="163" y="62" fill="#b45309" fontSize="10" fontWeight="700">110</text>

      {/* Sky Azure 10 -> 20 (linear y=120 -> y=112, strictly lower than 100 & 110) */}
      <line x1="60" y1="120" x2="154" y2="112" stroke="#009fe3" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="60" cy="120" r="4.5" fill="#ffffff" stroke="#009fe3" strokeWidth="2.4" />
      <circle cx="154" cy="112" r="5" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.5" />
      <text x="51" y="124" textAnchor="end" fill="#4a5b70" fontSize="10" fontWeight="700">10</text>
      <text x="163" y="116" fill="#0073a8" fontSize="10" fontWeight="700">20</text>

      {/* Right panel: Persen pertumbuhan (+100% steep vs +10% gentle from 0%) */}
      <rect x="234" y="20" width="180" height="126" rx="12" fill="#dce5ee" stroke="#0e1a2b" strokeWidth="1.6" />
      <rect x="229" y="15" width="180" height="126" rx="12" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />

      <rect x="240" y="23" width="84" height="22" rx="11" fill="#fffbeb" stroke="#b45309" strokeWidth="1.4" />
      <text x="282" y="38" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700">
        Persen laju
      </text>

      <line x1="264" y1="54" x2="264" y2="128" stroke="#c3d2e0" strokeWidth="1.4" />
      <line x1="354" y1="54" x2="354" y2="128" stroke="#c3d2e0" strokeWidth="1.4" />

      {/* Sky Azure 0% -> +100% */}
      <line x1="264" y1="120" x2="354" y2="58" stroke="#009fe3" strokeWidth="4.2" strokeLinecap="round" />
      {/* Warm Amber 0% -> +10% */}
      <line x1="264" y1="120" x2="354" y2="112" stroke="#f59e0b" strokeWidth="4.2" strokeLinecap="round" />

      <circle cx="264" cy="120" r="4.8" fill="#ffffff" stroke="#0e1a2b" strokeWidth="2" />
      <circle cx="354" cy="58" r="5" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.5" />
      <circle cx="354" cy="112" r="5" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.5" />

      <text x="255" y="124" textAnchor="end" fill="#4a5b70" fontSize="10" fontWeight="700">0%</text>
      <text x="363" y="62" fill="#0073a8" fontSize="10" fontWeight="700">+100%</text>
      <text x="363" y="116" fill="#b45309" fontSize="10" fontWeight="700">+10%</text>
    </svg>
  );
}

function SlopeExplorerScreen({
  mode,
  viewedModes,
  onSelectMode,
}: {
  readonly mode: SlopeViewMode;
  readonly viewedModes: readonly SlopeViewMode[];
  readonly onSelectMode: (nextMode: SlopeViewMode) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const geometry = useMemo(() => computeSlopeGeometry(SLOPE_EXPLORER_ROWS, mode), [mode]);
  const lineTransition = resolveMotionTransition("springLayout", prefersReduced);

  const absViewed = viewedModes.includes("absolute");
  const pctViewed = viewedModes.includes("percent");

  return (
    <section className="ila-card ila24-explorer-card" aria-label="Perbandingan dua sudut pandang">
      <div className="ila24-explorer-top">
        <div className="ila24-mode-toggle" role="group" aria-label="Pilih cara melihat kenaikan">
          <button
            type="button"
            className={`ila24-mode-btn ${mode === "absolute" ? "ila24-mode-btn--active" : ""}`}
            aria-pressed={mode === "absolute"}
            onClick={() => onSelectMode("absolute")}
          >
            <span
              className={`ila24-viewed-dot ${absViewed ? "ila24-viewed-dot--done" : ""}`}
              aria-hidden="true"
            />
            Selisih jumlah
          </button>

          <button
            type="button"
            className={`ila24-mode-btn ${mode === "percent" ? "ila24-mode-btn--active" : ""}`}
            aria-pressed={mode === "percent"}
            onClick={() => onSelectMode("percent")}
          >
            <span
              className={`ila24-viewed-dot ${pctViewed ? "ila24-viewed-dot--done" : ""}`}
              aria-hidden="true"
            />
            Persen pertumbuhan
          </button>
        </div>

        <div className="ila24-legend" aria-label="Keterangan garis">
          <span className="ila24-legend-item">
            <span className="ila24-swatch ila24-swatch--sky" aria-hidden="true" />
            Kecamatan A (10 ke 20)
          </span>
          <span className="ila24-legend-item">
            <span className="ila24-swatch ila24-swatch--amber" aria-hidden="true" />
            Kecamatan B (100 ke 110)
          </span>
        </div>
      </div>

      <div className="ila24-chart-frame">
        <svg
          viewBox="0 0 320 264"
          className="ila24-slope-svg"
          role="img"
          aria-label={
            mode === "absolute"
              ? "Grafik selisih jumlah: Kecamatan A naik dari 10 ke 20 dan Kecamatan B naik dari 100 ke 110 dengan tinggi kenaikan yang sama yaitu tambah 10."
              : "Grafik persen pertumbuhan: Kecamatan A naik 100 persen sedangkan Kecamatan B naik 10 persen dari kondisi awal masing-masing."
          }
        >
          {/* Horizontal guides */}
          {[56, 114, 158, 204].map((yPos) => (
            <line
              key={yPos}
              x1="30"
              y1={yPos}
              x2="240"
              y2={yPos}
              stroke="#dce5ee"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />
          ))}

          {/* Vertical time guides */}
          <line x1={X_LEFT} y1="36" x2={X_LEFT} y2="222" stroke="#c3d2e0" strokeWidth="1.8" />
          <line x1={X_RIGHT} y1="36" x2={X_RIGHT} y2="222" stroke="#c3d2e0" strokeWidth="1.8" />

          {/* Explicit broken-axis marker in absolute mode between 20 and 100 */}
          {mode === "absolute" ? (
            <g aria-hidden="true">
              {[X_LEFT, X_RIGHT].map((gx) => (
                <g key={gx}>
                  <rect x={gx - 6} y="125" width="12" height="12" fill="#f7fafc" />
                  <path
                    d={`M ${gx - 6} 127 L ${gx + 6} 131 L ${gx - 6} 135`}
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ))}
              <text
                x={(X_LEFT + X_RIGHT) / 2}
                y="134"
                textAnchor="middle"
                className="ila24-svg-sub-label"
              >
                sumbu dipotong
              </text>
            </g>
          ) : null}

          {/* Column headers */}
          <text x={X_LEFT} y="24" textAnchor="middle" className="ila24-svg-axis-label">
            Tahun lalu
          </text>
          <text x={X_RIGHT} y="24" textAnchor="middle" className="ila24-svg-axis-label">
            Tahun ini
          </text>

          {/* Animated slope lines and markers */}
          {geometry.map((point) => {
            const strokeColor = point.tone === "sky" ? "#009fe3" : "#f59e0b";
            const badgeFill = point.tone === "sky" ? "#ebf8fe" : "#fffbeb";
            const badgeBorder = point.tone === "sky" ? "#7dd3fc" : "#fcd34d";
            const badgeTextClass =
              point.tone === "sky" ? "ila24-svg-badge-text-sky" : "ila24-svg-badge-text-amber";

            return (
              <g key={point.id}>
                {/* Subtle vertical rise guide on the right when showing equal height */}
                {mode === "absolute" ? (
                  <motion.line
                    x1={X_RIGHT + 11}
                    x2={X_RIGHT + 11}
                    initial={false}
                    animate={{ y1: point.yStart, y2: point.yEnd, opacity: 0.7 }}
                    transition={lineTransition}
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                ) : null}

                <motion.line
                  x1={X_LEFT}
                  x2={X_RIGHT}
                  initial={false}
                  animate={{ y1: point.yStart, y2: point.yEnd }}
                  transition={lineTransition}
                  stroke={strokeColor}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />

                {/* Left marker & label */}
                <motion.g
                  initial={false}
                  animate={{ y: point.yStart }}
                  transition={lineTransition}
                >
                  <circle
                    cx={X_LEFT}
                    cy={0}
                    r="7"
                    fill="#ffffff"
                    stroke={strokeColor}
                    strokeWidth="3.2"
                  />
                  {mode === "absolute" || point.id === "kec-a" ? (
                    <text
                      x={X_LEFT - 14}
                      y={5}
                      textAnchor="end"
                      className="ila24-svg-value"
                    >
                      {point.leftLabel}
                    </text>
                  ) : null}
                </motion.g>

                {/* Right marker & value badge */}
                <motion.g
                  initial={false}
                  animate={{ y: point.yEnd }}
                  transition={lineTransition}
                >
                  <circle
                    cx={X_RIGHT}
                    cy={0}
                    r="7.5"
                    fill={strokeColor}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <rect
                    x={X_RIGHT + 18}
                    y={-15}
                    width="100"
                    height="30"
                    rx="10"
                    fill={badgeFill}
                    stroke={badgeBorder}
                    strokeWidth="1.5"
                  />
                  <text
                    x={X_RIGHT + 68}
                    y={5}
                    textAnchor="middle"
                    className={badgeTextClass}
                  >
                    {mode === "absolute"
                      ? `${point.rightLabel} (${point.deltaBadge})`
                      : point.deltaBadge}
                  </text>
                </motion.g>
              </g>
            );
          })}

          {/* Baseline annotation in percent mode */}
          {mode === "percent" ? (
            <text x={8} y={240} textAnchor="start" className="ila24-svg-sub-label">
              titik awal
            </text>
          ) : (
            <text x={160} y={248} textAnchor="middle" className="ila24-svg-sub-label">
              tinggi naik sama persis
            </text>
          )}
        </svg>
      </div>

      <div className="ila24-insight-bar">
        <span>
          {mode === "absolute"
            ? "Dalam selisih jumlah, kedua garis naik sama tinggi (+10)."
            : "Dalam persen pertumbuhan, Kecamatan A naik jauh lebih curam (+100% dibanding +10%)."}
        </span>
      </div>
    </section>
  );
}

function ChoiceList({
  question,
  choices,
  state,
  onSelect,
}: {
  readonly question: ChoiceQuestion;
  readonly choices: readonly ChoiceOption[];
  readonly state: ChoiceStepState;
  readonly onSelect: (id: string) => void;
}) {
  const locked = state.status !== "idle";
  return (
    <div className="ila-choice-list" role="radiogroup" aria-label={question.prompt}>
      {choices.map((choice) => {
        const isSelected = state.selectedId === choice.id;
        let cls = "ila-choice-card";
        if (isSelected && state.status === "idle") cls += " ila-choice-card--selected";
        if (isSelected && state.status === "wrong") cls += " ila-choice-card--wrong";
        if (isSelected && state.status === "right") cls += " ila-choice-card--right";

        return (
          <button
            key={choice.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={locked}
            className={cls}
            onClick={() => onSelect(choice.id)}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}

function VisitTableCard({
  revealMode,
  isRevealed,
}: {
  readonly revealMode: "absolute" | "percent";
  readonly isRevealed: boolean;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const barTransition = resolveMotionTransition("springLayout", prefersReduced);

  const revealItems = VISIT_COMPARISON_ROWS.map((row) => {
    const delta = computeAbsoluteChange(row.previousValue, row.currentValue);
    const pct = computePercentChange(row.previousValue, row.currentValue) ?? 0;
    return { ...row, delta, pct };
  });

  const maxReveal = revealMode === "absolute" ? 50 : 100;

  return (
    <section className="ila-card" aria-label="Tabel kunjungan dua tahun">
      <div className="ila-table-wrap">
        <table className="ila-table">
          <thead>
            <tr>
              <th scope="col">Kecamatan</th>
              <th scope="col" className="ila-num-col">
                Tahun lalu
              </th>
              <th scope="col" className="ila-num-col">
                Tahun ini
              </th>
            </tr>
          </thead>
          <tbody>
            {VISIT_COMPARISON_ROWS.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td className="ila-num-col">{formatIdNumber(row.previousValue)}</td>
                <td className="ila-num-col">{formatIdNumber(row.currentValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isRevealed ? (
        <motion.div
          className="ila24-reveal-strip"
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={resolveMotionTransition("springSnappy", prefersReduced)}
        >
          {revealItems.map((item) => {
            const value = revealMode === "absolute" ? item.delta : item.pct;
            const ratio = Math.min(1, value / maxReveal);
            const barTone =
              item.id === "sangir" ? "ila24-reveal-fill--sky" : "ila24-reveal-fill--amber";
            const label =
              revealMode === "absolute"
                ? `+${formatIdNumber(item.delta)} kunjungan`
                : `+${formatIdNumber(item.pct)}%`;

            return (
              <div key={item.id} className="ila24-reveal-row">
                <span className="ila24-reveal-name">{item.name}</span>
                <div className="ila24-reveal-track" aria-hidden="true">
                  <motion.div
                    className={`ila24-reveal-fill ${barTone}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: ratio }}
                    transition={barTransition}
                  />
                </div>
                <span className="ila24-reveal-val">{label}</span>
              </div>
            );
          })}
        </motion.div>
      ) : null}
    </section>
  );
}

function HarvestDropCard() {
  return (
    <section className="ila-card ila24-harvest-card" aria-label="Data panen jagung dua tahun">
      <div className="ila24-harvest-stats">
        <p className="ila24-harvest-title">{HARVEST_DROP_CASE.commodity}</p>
        <div className="ila24-stat-pair">
          <div className="ila24-stat-box">
            <span className="ila24-stat-label">Tahun lalu</span>
            <span className="ila24-stat-value">
              {formatIdNumber(HARVEST_DROP_CASE.previousValue)} {HARVEST_DROP_CASE.unit}
            </span>
          </div>
          <div className="ila24-stat-box">
            <span className="ila24-stat-label">Tahun ini</span>
            <span className="ila24-stat-value">
              {formatIdNumber(HARVEST_DROP_CASE.currentValue)} {HARVEST_DROP_CASE.unit}
            </span>
          </div>
        </div>
      </div>

      <svg
        viewBox="0 0 280 144"
        className="ila24-harvest-svg"
        role="img"
        aria-label="Perbandingan batang panen jagung tahun lalu 80 ton dan tahun ini 60 ton"
      >
        <line x1="28" y1="112" x2="252" y2="112" stroke="#dce5ee" strokeWidth="2" />
        <line
          x1="28"
          y1="32"
          x2="252"
          y2="32"
          stroke="#eef3f8"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />

        {/* Tahun lalu: 80 ton */}
        <rect x="64" y="32" width="54" height="80" rx="10" fill="#009fe3" />
        <text
          x="91"
          y="23"
          textAnchor="middle"
          className="ila24-svg-value"
        >
          80 ton
        </text>
        <text
          x="91"
          y="132"
          textAnchor="middle"
          className="ila24-svg-sub-label"
        >
          Tahun lalu
        </text>

        {/* Tahun ini: 60 ton */}
        <rect x="162" y="52" width="54" height="60" rx="10" fill="#f59e0b" />
        <text
          x="189"
          y="43"
          textAnchor="middle"
          className="ila24-svg-value"
        >
          60 ton
        </text>
        <text
          x="189"
          y="132"
          textAnchor="middle"
          className="ila24-svg-sub-label"
        >
          Tahun ini
        </text>
      </svg>
    </section>
  );
}

function buildChoiceFeedback(
  state: ChoiceStepState,
  question: ChoiceQuestion
): IlaDockFeedback | null {
  if (state.status === "idle") return null;
  const showWhy = shouldShowChoiceWhy(state);
  if (state.status === "right") {
    return {
      kind: "right",
      label: "Tepat!",
      showWhy,
      whyText: question.rightWhy,
    };
  }
  return {
    kind: "wrong",
    label: "Belum tepat.",
    showWhy,
    whyText: getQuestionWrongWhy(question, state.selectedId),
  };
}

function buildPercentFeedback(state: ChoiceStepState): IlaDockFeedback | null {
  const result = evaluatePercentChangeAnswer(state.selectedId ?? "");
  if (state.status === "idle" || !result) return null;
  return {
    kind: state.status,
    label: state.status === "right" ? "Tepat!" : "Belum tepat.",
    showWhy: true,
    whyText: result.whyText,
  };
}

export type Langkah24PrimaryAction = "next-step" | "check" | "retry" | "show-summary";

export interface Langkah24DockSpec {
  readonly prompt: string;
  readonly subprompt?: string;
  readonly feedback: IlaDockFeedback | null;
  readonly whyOpen: boolean;
  readonly primaryLabel: string;
  readonly primaryDisabled: boolean;
  readonly primaryAction: Langkah24PrimaryAction;
}

export interface Langkah24DockInput {
  readonly currentStep: number;
  readonly bothModesViewed: boolean;
  readonly step2State: ChoiceStepState;
  readonly step3State: ChoiceStepState;
  readonly step4State: ChoiceStepState;
}

export function resolveLangkah24Dock({
  currentStep,
  bothModesViewed,
  step2State,
  step3State,
  step4State,
}: Langkah24DockInput): Langkah24DockSpec {
  if (currentStep === 0) {
    return {
      prompt: "Dua kecamatan sama-sama naik 10. Apakah lajunya sama?",
      subprompt: "Buka kedua tampilan grafik untuk membandingkan kenaikan kedua kecamatan.",
      feedback: bothModesViewed
        ? {
            kind: "info",
            label: "Dua sudut pandang sudah dibandingkan.",
          }
        : null,
      whyOpen: false,
      primaryLabel: "Lanjut",
      primaryDisabled: !bothModesViewed,
      primaryAction: "next-step",
    };
  }

  const stepConfig =
    currentStep === 1
      ? {
          prompt: ABSOLUTE_CHANGE_QUESTION.prompt,
          state: step2State,
          subprompt: "Perhatikan jumlah kunjungan pada kedua tahun.",
          feedback: buildChoiceFeedback(step2State, ABSOLUTE_CHANGE_QUESTION),
          incomplete: step2State.selectedId === null,
          isFinalStep: false,
        }
      : currentStep === 2
        ? {
            prompt: PERCENT_CHANGE_PROMPT,
            state: step3State,
            subprompt: "Gunakan tabel kunjungan yang sama.",
            feedback: buildPercentFeedback(step3State),
            incomplete: evaluatePercentChangeAnswer(step3State.selectedId ?? "") === null,
            isFinalStep: false,
          }
        : {
            prompt: HARVEST_DROP_QUESTION.prompt,
            state: step4State,
            subprompt: "Bandingkan capaian tahun lalu dan tahun ini.",
            feedback: buildChoiceFeedback(step4State, HARVEST_DROP_QUESTION),
            incomplete: step4State.selectedId === null,
            isFinalStep: true,
          };

  const { prompt, state, subprompt, feedback, incomplete, isFinalStep } = stepConfig;

  if (state.status === "idle") {
    return {
      prompt,
      subprompt,
      feedback,
      whyOpen: state.whyOpen,
      primaryLabel: "Periksa",
      primaryDisabled: incomplete,
      primaryAction: "check",
    };
  }

  if (state.status === "wrong") {
    return {
      prompt,
      subprompt,
      feedback,
      whyOpen: state.whyOpen,
      primaryLabel: "Coba lagi",
      primaryDisabled: false,
      primaryAction: "retry",
    };
  }

  return {
    prompt,
    subprompt,
    feedback,
    whyOpen: state.whyOpen,
    primaryLabel: isFinalStep ? "Lihat ringkasan" : "Lanjut",
    primaryDisabled: false,
    primaryAction: isFinalStep ? "show-summary" : "next-step",
  };
}

export function Langkah24({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [currentStep, setCurrentStep, clearStep] = useLessonStepPersistence(
    KELAS_2_4_ID,
    KELAS_2_4_TOTAL_STEPS
  );
  const [showSummary, setShowSummary] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [slopeMode, setSlopeMode] = useState<SlopeViewMode>("absolute");
  const [viewedModes, setViewedModes] = useState<readonly SlopeViewMode[]>(["absolute"]);

  const s2Choices = useMemo(
    () => shuffled(ABSOLUTE_CHANGE_QUESTION.choices, seededRandom(2466 + shuffleSeed)),
    [shuffleSeed]
  );
  const s4Choices = useMemo(
    () => shuffled(HARVEST_DROP_QUESTION.choices, seededRandom(2468 + shuffleSeed)),
    [shuffleSeed]
  );

  const [step2State, setStep2State] = useState<ChoiceStepState>(createInitialChoiceState);
  const [step3State, setStep3State] = useState<ChoiceStepState>(createInitialChoiceState);
  const [step4State, setStep4State] = useState<ChoiceStepState>(createInitialChoiceState);

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveStartedRef = useRef(false);

  const isCompleteView = showSummary;
  const bothModesViewed = hasViewedBothSlopeModes(viewedModes);

  useEffect(() => {
    if (!isCompleteView || saveStartedRef.current) return;
    saveStartedRef.current = true;
    completeLangkah(2, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        saveStartedRef.current = false;
        setSaveState("error");
      });
  }, [isCompleteView]);

  const handleRetrySave = () => {
    setSaveState("saving");
    saveStartedRef.current = true;
    completeLangkah(2, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        saveStartedRef.current = false;
        setSaveState("error");
      });
  };

  const handleSelectSlopeMode = (nextMode: SlopeViewMode) => {
    setSlopeMode(nextMode);
    setViewedModes((prev) => recordSlopeView(prev, nextMode));
  };

  const handleReplay = () => {
    saveStartedRef.current = false;
    setSaveState("idle");
    setShowSummary(false);
    setShuffleSeed((prev) => prev + 1);
    setSlopeMode("absolute");
    setViewedModes(["absolute"]);
    setStep2State(createInitialChoiceState());
    setStep3State(createInitialChoiceState());
    setStep4State(createInitialChoiceState());
    clearStep();
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const dock = resolveLangkah24Dock({
    currentStep,
    bothModesViewed,
    step2State,
    step3State,
    step4State,
  });

  const activeChoiceConfig =
    currentStep === 1
      ? { question: ABSOLUTE_CHANGE_QUESTION, setState: setStep2State }
      : currentStep === 3
        ? { question: HARVEST_DROP_QUESTION, setState: setStep4State }
        : null;

  const onPrimary = () => {
    if (dock.primaryAction === "show-summary") {
      // Keep summary visibility in separate React state while clearing persisted progress
      // so revisiting the lesson later starts at Screen 1 instead of looping or trapping.
      setShowSummary(true);
      clearStep();
      return;
    }
    if (dock.primaryAction === "next-step") {
      setCurrentStep(currentStep + 1);
      return;
    }
    if (currentStep === 2) {
      setStep3State(dock.primaryAction === "check" ? submitPercentChange : retryChoice);
      return;
    }
    if (!activeChoiceConfig) return;
    if (dock.primaryAction === "check") {
      activeChoiceConfig.setState((prev) => submitChoice(prev, activeChoiceConfig.question));
      return;
    }
    activeChoiceConfig.setState((prev) => retryChoice(prev));
  };

  return (
    <IlaShell
      title={title}
      currentStep={isCompleteView ? KELAS_2_4_TOTAL_STEPS - 1 : currentStep}
      totalSteps={KELAS_2_4_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={isCompleteView ? undefined : dock.prompt}
      subprompt={isCompleteView ? undefined : dock.subprompt}
      wide={currentStep === 0 && !isCompleteView}
      canGoBack={currentStep > 0 && !isCompleteView}
      onBack={handleBack}
      feedback={isCompleteView ? null : dock.feedback}
      primaryLabel={dock.primaryLabel}
      primaryDisabled={dock.primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Perubahan dan Pertumbuhan"
          visual={<SummarySlopeArtwork />}
          ruleText="Selisih menunjukkan besarnya perubahan; persen menunjukkan laju pertumbuhan dari angka awal."
          conceptNote={
            <>
              Saat kamu berpindah antara <strong>Selisih jumlah</strong> dan{" "}
              <strong>Persen pertumbuhan</strong>, dua kenaikan yang sama tinggi langsung terlihat
              berbeda lajunya, sehingga laporan OPD perlu membedakan{" "}
              <strong>perubahan</strong> dan <strong>pertumbuhan</strong>.
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : currentStep === 0 ? (
        <SlopeExplorerScreen
          mode={slopeMode}
          viewedModes={viewedModes}
          onSelectMode={handleSelectSlopeMode}
        />
      ) : currentStep === 1 ? (
        <>
          <VisitTableCard revealMode="absolute" isRevealed={step2State.status === "right"} />
          <ChoiceList
            question={ABSOLUTE_CHANGE_QUESTION}
            choices={s2Choices}
            state={step2State}
            onSelect={(id) => setStep2State((prev) => selectChoice(prev, id))}
          />
        </>
      ) : currentStep === 2 ? (
        <>
          <VisitTableCard revealMode="percent" isRevealed={step3State.status === "right"} />
          <IlaNumberAnswer
            id="ila24-percent"
            label="Kenaikan kunjungan Sangir"
            unit="%"
            value={step3State.selectedId ?? ""}
            status={step3State.status}
            onChange={(value) => setStep3State((prev) => selectChoice(prev, value))}
          />
        </>
      ) : (
        <>
          <HarvestDropCard />
          <ChoiceList
            question={HARVEST_DROP_QUESTION}
            choices={s4Choices}
            state={step4State}
            onSelect={(id) => setStep4State((prev) => selectChoice(prev, id))}
          />
        </>
      )}
    </IlaShell>
  );
}
