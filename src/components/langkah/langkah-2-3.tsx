"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  BALANCED_PUSKESMAS_DATA,
  OUTLIER_SLIDER_BASE,
  OUTLIER_SLIDER_INITIAL,
  OUTLIER_SLIDER_MAX,
  OUTLIER_SLIDER_MIN,
  ROAD_REPAIR_DAYS,
  SCREEN_CHOICES,
  SKEWED_STALLS_DATA,
  TOTAL_STEPS,
  clampFifthIncome,
  computeSliderStats,
  createInitialChoiceState,
  evaluateChoice,
  evaluateMedianAnswer,
  getChoiceWrongHint,
  hasUnlockedOutlierSlider,
  resetChoiceForRetry,
  selectChoiceOption,
  type ChoiceOption,
  type ChoiceScreenKey,
  type ChoiceScreenState,
  type DotStripDataset,
} from "@/domain/learning/kelas-2-3";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { IlaNumberAnswer, type AnswerStatus } from "@/components/langkah/ila/ila-answer";
import "./langkah-2-3.css";

interface Langkah23Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const BEAM_WIDTH = 320;
const BEAM_LEFT = 20;
const BEAM_RIGHT = 300;
const BEAM_SPAN = BEAM_RIGHT - BEAM_LEFT;
const BEAM_MAX_VALUE = 42;
const BEAM_LINE_Y = 98;
const BEAM_TICKS = [0, 10, 20, 30, 40] as const;

function beamValueToX(value: number): number {
  return BEAM_LEFT + (value / BEAM_MAX_VALUE) * BEAM_SPAN;
}

function buildStackedDots(values: readonly number[]) {
  const counts = new Map<number, number>();
  return values.map((value, index) => {
    const stackIndex = counts.get(value) ?? 0;
    counts.set(value, stackIndex + 1);
    return { value, index, stackIndex };
  });
}

function buildScreenSpacedDots(
  values: readonly number[],
  toX: (value: number) => number,
  minCenterDistance: number
) {
  const placed: { value: number; index: number; cx: number; stackIndex: number }[] = [];
  for (let index = 0; index < values.length; index++) {
    const value = values[index];
    const cx = toX(value);
    let stackIndex = 0;
    while (
      placed.some(
        (dot) => dot.stackIndex === stackIndex && Math.abs(dot.cx - cx) < minCenterDistance
      )
    ) {
      stackIndex += 1;
    }
    placed.push({ value, index, cx, stackIndex });
  }
  return placed;
}

function BalanceBeamScreen({
  fifthIncome,
  onChangeFifthIncome,
}: {
  readonly fifthIncome: number;
  readonly onChangeFifthIncome: (value: number) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const stats = computeSliderStats(fifthIncome);
  const steadyDots = buildStackedDots(OUTLIER_SLIDER_BASE);

  const medianX = beamValueToX(stats.median);
  const meanX = beamValueToX(stats.mean);
  const fifthX = beamValueToX(stats.fifthValue);
  // Stack RT-5 cleanly above steady dot 4 whenever it sits on 4 or 5
  const fifthY = stats.fifthValue <= 5 ? BEAM_LINE_Y - 36 : BEAM_LINE_Y - 13;
  // Unlatch Warm Amber as soon as slider returns to normal range (<= 15)
  const isOutlier = hasUnlockedOutlierSlider(stats.fifthValue);
  const gapActive = meanX - medianX > 6;

  return (
    <section className="ila-card ila23-beam-card" aria-label="Simulasi garis angka pendapatan">
      <div className="ila23-readout-row">
        <div className="ila23-stat-group">
          <div className="ila23-stat-pill ila23-stat-pill--mean">
            <span className="ila23-stat-label">Rata-rata</span>
            <span className="ila23-stat-value">
              Rp {formatIdNumber(Number(stats.mean.toFixed(1)))} jt
            </span>
          </div>
          <div className="ila23-stat-pill ila23-stat-pill--median">
            <span className="ila23-stat-label">Median</span>
            <span className="ila23-stat-value">
              Rp {formatIdNumber(stats.median)} jt
            </span>
          </div>
        </div>

        <div className="ila23-rt5-badge">
          <span className="ila23-rt5-label">Rumah tangga ke-5</span>
          <span className="ila23-rt5-value">Rp {formatIdNumber(stats.fifthValue)} jt</span>
        </div>
      </div>

      <div className="ila23-beam-stage">
        <svg
          className="ila23-beam-svg"
          viewBox={`0 0 ${BEAM_WIDTH} 174`}
          role="img"
          aria-label={`Garis angka pendapatan 5 rumah tangga. Median tetap di ${stats.median} juta rupiah, rata-rata saat ini ${formatIdNumber(Number(stats.mean.toFixed(1)))} juta rupiah.`}
        >
          {/* Soft track backdrop */}
          <rect
            x={BEAM_LEFT - 12}
            y={BEAM_LINE_Y - 3}
            width={BEAM_SPAN + 24}
            height={6}
            rx={3}
            fill="#DCE5EE"
          />
          <line
            x1={BEAM_LEFT}
            y1={BEAM_LINE_Y}
            x2={BEAM_RIGHT}
            y2={BEAM_LINE_Y}
            stroke="#0E1A2B"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Live tension connector between fixed Median and moving Rata-rata */}
          {gapActive ? (
            <motion.line
              x1={medianX}
              y1={BEAM_LINE_Y}
              x2={meanX}
              y2={BEAM_LINE_Y}
              stroke="#009FE3"
              strokeWidth="4"
              strokeLinecap="round"
              initial={false}
              animate={{ opacity: 1 }}
              transition={resolveMotionTransition("fastEase", prefersReduced)}
            />
          ) : null}

          {/* Number line ticks */}
          {BEAM_TICKS.map((tick) => {
            const x = beamValueToX(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={BEAM_LINE_Y - 4}
                  x2={x}
                  y2={BEAM_LINE_Y + 6}
                  stroke="#0E1A2B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <text
                  x={x}
                  y={BEAM_LINE_Y + 21}
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="600"
                  fill="#4A5B70"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Steady Warm Amber Median rank-pin anchored firmly on 3 juta */}
          <g transform={`translate(${medianX}, 0)`}>
            <line
              x1="0"
              y1="26"
              x2="0"
              y2={BEAM_LINE_Y - 38}
              stroke="#B45309"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <rect
              x="-39"
              y="4"
              width="78"
              height="22"
              rx="11"
              fill="#FFFBEB"
              stroke="#F59E0B"
              strokeWidth="1.8"
            />
            <text
              x="0"
              y="19"
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill="#B45309"
            >
              Median 3
            </text>
          </g>

          {/* 4 steady household dots (2, 3, 3, 4 juta) sized to avoid horizontal overlap */}
          {steadyDots.map((dot) => {
            const cx = beamValueToX(dot.value);
            const cy = BEAM_LINE_Y - 12 - dot.stackIndex * 18;
            return (
              <circle
                key={`steady-${dot.index}`}
                cx={cx}
                cy={cy}
                r="3.2"
                fill="#FFFFFF"
                stroke="#0E1A2B"
                strokeWidth="1.6"
              />
            );
          })}

          {/* Draggable 5th household dot */}
          <motion.g
            initial={false}
            animate={{ x: fifthX, y: fifthY }}
            transition={resolveMotionTransition("springSnappy", prefersReduced)}
          >
            <circle
              cx="0"
              cy="0"
              r="11"
              fill={isOutlier ? "#F59E0B" : "#009FE3"}
              opacity="0.18"
            />
            <circle
              cx="0"
              cy="0"
              r="6.2"
              fill={isOutlier ? "#F59E0B" : "#009FE3"}
              stroke="#0E1A2B"
              strokeWidth="1.8"
            />
            <text
              x="0"
              y="-14"
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill="#0E1A2B"
            >
              RT-5
            </text>
          </motion.g>

          {/* Live Sky Azure Rata-rata fulcrum triangle chasing the 5th dot */}
          <motion.g
            initial={false}
            animate={{ x: meanX }}
            transition={resolveMotionTransition("springLayout", prefersReduced)}
          >
            <path
              d="M0 100 L-12 122 L12 122 Z"
              fill="#009FE3"
              stroke="#0E1A2B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <rect
              x="-39"
              y="128"
              width="78"
              height="26"
              rx="13"
              fill="#EBF8FE"
              stroke="#0073A8"
              strokeWidth="1.6"
            />
            <text
              x="0"
              y="145"
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill="#0073A8"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              Rata-rata
            </text>
          </motion.g>
        </svg>

        <div className="ila23-slider-wrap">
          <div className="ila23-slider-aligned">
            <input
              type="range"
              className={`ila23-range ${isOutlier ? "ila23-range--outlier" : ""}`}
              min={OUTLIER_SLIDER_MIN}
              max={OUTLIER_SLIDER_MAX}
              step={1}
              value={stats.fifthValue}
              onChange={(event) => onChangeFifthIncome(clampFifthIncome(Number(event.target.value)))}
              aria-label="Pendapatan rumah tangga ke-5 dalam juta rupiah"
              aria-valuetext={`${stats.fifthValue} juta rupiah per bulan`}
            />
            <div className="ila23-range-bounds">
              <span>{OUTLIER_SLIDER_MIN} jt</span>
              <span>{OUTLIER_SLIDER_MAX} jt</span>
            </div>
          </div>
          <p className="ila23-beam-caption">
            4 rumah tangga tetap: Rp 2, 3, 3, dan 4 juta per bulan.
          </p>
        </div>
      </div>
    </section>
  );
}

function DotStripVisual({
  dataset,
  revealOutlier,
  chips,
}: {
  readonly dataset: DotStripDataset;
  readonly revealOutlier: boolean;
  readonly chips: readonly string[];
}) {
  const width = 340;
  const left = 26;
  const right = 314;
  const lineY = 104;
  const range = dataset.max - dataset.min;
  const toX = (value: number) => left + ((value - dataset.min) / range) * (right - left);
  const stacked = buildScreenSpacedDots(dataset.values, toX, 15.5);

  return (
    <section className="ila-card ila23-strip-card" aria-label={dataset.caption}>
      <p className="ila23-strip-title">{dataset.caption}</p>

      <svg
        className="ila23-strip-svg"
        viewBox={`0 0 ${width} 140`}
        role="img"
        aria-label={`${dataset.caption}: ${dataset.values.join(", ")} ${dataset.unit}`}
      >
        <line
          x1={left - 8}
          y1={lineY}
          x2={right + 8}
          y2={lineY}
          stroke="#0E1A2B"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {dataset.ticks.map((tick) => {
          const x = toX(tick);
          return (
            <g key={tick}>
              <line
                x1={x}
                y1={lineY - 4}
                x2={x}
                y2={lineY + 6}
                stroke="#0E1A2B"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <text
                x={x}
                y={lineY + 21}
                textAnchor="middle"
                fontSize="14"
                fontWeight="600"
                fill="#4A5B70"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {stacked.map((dot) => {
          const isOutlier =
            revealOutlier &&
            dataset.outlierIndex !== undefined &&
            dot.index === dataset.outlierIndex;
          const cy = lineY - 11 - dot.stackIndex * 16;
          return (
            <g key={`${dataset.id}-dot-${dot.index}`}>
              <circle
                cx={dot.cx}
                cy={cy}
                r={isOutlier ? 7.5 : 6.5}
                fill={isOutlier ? "#F59E0B" : "#009FE3"}
                stroke="#0E1A2B"
                strokeWidth="1.6"
              />
            </g>
          );
        })}
      </svg>

      <div className="ila23-strip-chips">
        {chips.map((chip) => (
          <span key={chip} className="ila23-data-chip">
            <span
              className={`ila23-choice-dot ${
                revealOutlier && chip.includes("50") ? "ila23-choice-dot--amber" : ""
              }`}
              aria-hidden="true"
            />
            {chip}
          </span>
        ))}
      </div>
    </section>
  );
}

function ChoiceScreen({
  screenKey,
  options,
  state,
  dataset,
  chips,
  onSelect,
}: {
  readonly screenKey: ChoiceScreenKey;
  readonly options: readonly ChoiceOption[];
  readonly state: ChoiceScreenState;
  readonly dataset: DotStripDataset;
  readonly chips: readonly string[];
  readonly onSelect: (optionId: string) => void;
}) {
  const config = SCREEN_CHOICES[screenKey];
  const isLocked = state.status !== "idle";

  return (
    <div className="ila-stage-grid">
      <DotStripVisual
        dataset={dataset}
        revealOutlier={state.status === "right"}
        chips={chips}
      />

      <div
        className="ila23-choice-column"
        role="radiogroup"
        aria-label={config.prompt}
      >
        <div className="ila-choice-list">
          {options.map((option) => {
            const isSelected = state.selectedId === option.id;
            let toneClass = "";
            if (isSelected && state.status === "idle") {
              toneClass = "ila-choice-card--selected";
            } else if (isSelected && state.status === "wrong_locked") {
              toneClass = "ila-choice-card--wrong";
            } else if (isSelected && state.status === "right") {
              toneClass = "ila-choice-card--right";
            }

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isLocked}
                onClick={() => onSelect(option.id)}
                className={`ila-choice-card ${toneClass}`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SummarySeesawArt() {
  return (
    <svg
      width="100%"
      viewBox="0 0 440 164"
      fill="none"
      role="img"
      aria-label="Ilustrasi jungkat-jungkit garis angka dengan satu pencilan yang menarik rata-rata menjauh dari median"
    >
      {/* Subtle editorial background accents */}
      <circle cx="110" cy="76" r="46" fill="#EBF8FE" />
      <circle cx="350" cy="86" r="38" fill="#FFFBEB" />

      {/* Minimal editorial ink sparks */}
      <path
        d="M52 44 L52 54 M47 49 L57 49"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="390" cy="40" r="3.5" fill="none" stroke="#F59E0B" strokeWidth="1.8" />
      <circle cx="198" cy="24" r="2.5" fill="#0E1A2B" opacity="0.35" />

      {/* Ground baseline */}
      <line
        x1="44"
        y1="138"
        x2="396"
        y2="138"
        stroke="#DCE5EE"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Level seesaw beam balanced on shifted Rata-rata fulcrum */}
      <g transform="translate(244 104)">
        {/* Hard-offset depth shadow */}
        <rect
          x="-166"
          y="-3"
          width="322"
          height="10"
          rx="5"
          fill="#DCE5EE"
        />
        {/* Main ink-line plank */}
        <rect
          x="-168"
          y="-6"
          width="322"
          height="10"
          rx="5"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.9"
        />

        {/* 4 clustered ordinary dots on the left side */}
        <circle cx="-138" cy="-16" r="9" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="-115" cy="-16" r="9" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="-92" cy="-16" r="9" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="-69" cy="-16" r="9" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />

        {/* Dot #3 (middle rank of 5) focus ring */}
        <circle cx="-92" cy="-16" r="3.6" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.4" />

        {/* Far-right Warm Amber outlier dot balanced by shifted fulcrum */}
        <circle cx="122" cy="-18" r="14" fill="#F59E0B" opacity="0.2" />
        <circle cx="122" cy="-18" r="11" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.9" />
      </g>

      {/* Upright Median rank-pin pointing down to dot #3 */}
      <g>
        <line
          x1="152"
          y1="42"
          x2="152"
          y2="75"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeDasharray="3 3"
          strokeLinecap="round"
        />
        <rect
          x="116"
          y="16"
          width="72"
          height="26"
          rx="13"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <circle cx="130" cy="29" r="3.5" fill="#F59E0B" />
        <text
          x="158"
          y="33"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#0E1A2B"
        >
          Median
        </text>
      </g>

      {/* Subtle marker pointing to far-right outlier */}
      <path
        d="M366 60 L366 72"
        stroke="#B45309"
        strokeWidth="1.6"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <rect
        x="329"
        y="34"
        width="74"
        height="24"
        rx="12"
        fill="#FFFBEB"
        stroke="#B45309"
        strokeWidth="1.6"
      />
      <text
        x="366"
        y="50"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill="#B45309"
      >
        Pencilan
      </text>

      {/* Sky Azure Rata-rata fulcrum triangle pushed right */}
      <g>
        <path
          d="M244 109 L228 138 L260 138 Z"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <rect
          x="202"
          y="141"
          width="84"
          height="21"
          rx="10.5"
          fill="#EBF8FE"
          stroke="#0073A8"
          strokeWidth="1.5"
        />
        <text
          x="244"
          y="155"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#0073A8"
        >
          Rata-rata
        </text>
      </g>
    </svg>
  );
}

const CHOICE_META: readonly {
  readonly key: ChoiceScreenKey;
  readonly dataset: DotStripDataset;
  readonly chips: readonly string[];
}[] = [
  {
    key: "stalls",
    dataset: SKEWED_STALLS_DATA,
    chips: ["4 warung kecil: Rp 2 jt", "1 toko besar: Rp 50 jt"],
  },
  {
    key: "puskesmas",
    dataset: BALANCED_PUSKESMAS_DATA,
    chips: ["22, 24, 25, 26, 28 kunjungan per hari"],
  },
];

export function Langkah23({ title, nextHref, nextLabel }: Langkah23Props) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-2-3", TOTAL_STEPS);
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [fifthIncome, setFifthIncome] = useState<number>(OUTLIER_SLIDER_INITIAL);
  const [sliderUnlocked, setSliderUnlocked] = useState<boolean>(false);
  const [choices, setChoices] = useState<Record<ChoiceScreenKey, ChoiceScreenState>>({
    stalls: createInitialChoiceState(),
    puskesmas: createInitialChoiceState(),
  });
  const [medianText, setMedianText] = useState("");
  const [medianStatus, setMedianStatus] = useState<AnswerStatus>("idle");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveStartedRef = useRef(false);

  const shuffledOptions = useMemo<Record<ChoiceScreenKey, readonly ChoiceOption[]>>(
    () => ({
      stalls: shuffled(SCREEN_CHOICES.stalls.options, seededRandom(2301 + shuffleSeed)),
      puskesmas: shuffled(SCREEN_CHOICES.puskesmas.options, seededRandom(2302 + shuffleSeed)),
    }),
    [shuffleSeed]
  );

  const isCompleteView = showSummary;

  useEffect(() => {
    if (!isCompleteView || saveStartedRef.current) return;
    saveStartedRef.current = true;
    let active = true;
    completeLangkah(2, 3)
      .then(() => {
        if (active) setSaveState("saved");
      })
      .catch(() => {
        if (active) setSaveState("error");
      });
    return () => {
      active = false;
    };
  }, [isCompleteView]);

  const handleRetrySave = () => {
    setSaveState("saving");
    completeLangkah(2, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  const handleReplay = () => {
    saveStartedRef.current = false;
    setSaveState("idle");
    setShowSummary(false);
    setShuffleSeed((prev) => prev + 1);
    setFifthIncome(OUTLIER_SLIDER_INITIAL);
    setSliderUnlocked(false);
    setChoices({
      stalls: createInitialChoiceState(),
      puskesmas: createInitialChoiceState(),
    });
    setMedianText("");
    setMedianStatus("idle");
    clearStep();
  };

  const handleSliderChange = (nextValue: number) => {
    setFifthIncome(nextValue);
    if (hasUnlockedOutlierSlider(nextValue)) {
      setSliderUnlocked(true);
    }
  };

  const handleBack = () => {
    setStep(Math.max(0, step - 1));
  };

  let prompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;
  let body: React.ReactNode = null;

  if (isCompleteView) {
    body = (
      <IlaSummaryCard
        conceptTitle="Rata-rata, Median, dan Pencilan"
        visual={<SummarySeesawArt />}
        ruleText="Cari tahu dulu kenapa satu nilai jauh berbeda. Kalau nilainya benar, pakai median. Kalau semua nilai berdekatan, rata-rata sudah cukup mewakili."
        conceptNote="Kamu melihat satu pencilan menarik rata-rata menjauh, lalu mencari median dari daftar yang belum urut."
        saveState={saveState}
        onRetrySave={handleRetrySave}
        nextHref={nextHref}
        nextLabel={nextLabel}
        onReplay={handleReplay}
      />
    );
  } else if (step === 0) {
    prompt =
      "Geser pendapatan rumah tangga ke-5 jauh ke kanan. Amati penanda mana yang ikut tertarik dan mana yang tetap di tengah.";
    primaryLabel = "Lanjut";
    primaryDisabled = !sliderUnlocked;
    feedback = sliderUnlocked
      ? {
          kind: "info",
          label: "Rata-rata ikut tertarik ke kanan, sementara median tetap di 3 juta.",
        }
      : null;
    onPrimary = () => {
      setStep(1);
    };
    body = (
      <BalanceBeamScreen
        fifthIncome={fifthIncome}
        onChangeFifthIncome={handleSliderChange}
      />
    );
  } else if (step === 3) {
    prompt =
      "Satu kasus lagi. Ruas yang lama itu memang kena longsor, sudah dicek. Berapa median lama perbaikannya?";
    const result = evaluateMedianAnswer(medianText);
    if (medianStatus === "idle" || !result) {
      primaryLabel = "Periksa";
      primaryDisabled = result === null;
      onPrimary = () => {
        if (result) setMedianStatus(result.correct ? "right" : "wrong");
      };
    } else {
      feedback = {
        kind: medianStatus,
        label: medianStatus === "right" ? "Tepat!" : "Belum tepat.",
        showWhy: true,
        whyText: result.whyText,
      };
      primaryLabel = medianStatus === "right" ? "Lihat ringkasan" : "Coba lagi";
      onPrimary = () => {
        if (medianStatus === "right") {
          setShowSummary(true);
          clearStep();
          return;
        }
        setMedianText("");
        setMedianStatus("idle");
      };
    }
    body = (
      <>
        <section className="ila-card ila23-strip-card" aria-label="Lama perbaikan jalan">
          <p className="ila23-strip-title">Lama perbaikan 5 ruas jalan</p>
          <div className="ila23-strip-chips">
            {ROAD_REPAIR_DAYS.map((days, index) => (
              <span key={days} className="ila23-data-chip">
                Ruas {index + 1}: {days} hari
              </span>
            ))}
          </div>
        </section>
        <IlaNumberAnswer
          id="ila23-median"
          label="Median lama perbaikan"
          unit="hari"
          value={medianText}
          status={medianStatus}
          onChange={setMedianText}
        />
      </>
    );
  } else {
    const meta = CHOICE_META[step - 1];
    const config = SCREEN_CHOICES[meta.key];
    const choiceState = choices[meta.key];
    prompt = config.prompt;

    if (choiceState.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = choiceState.selectedId === null;
      feedback = null;
      onPrimary = () => {
        setChoices((prev) => ({
          ...prev,
          [meta.key]: evaluateChoice(prev[meta.key], meta.key),
        }));
      };
    } else if (choiceState.status === "wrong_locked") {
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: true,
        whyText: getChoiceWrongHint(meta.key, choiceState.selectedId),
      };
      onPrimary = () => {
        setChoices((prev) => ({
          ...prev,
          [meta.key]: resetChoiceForRetry(prev[meta.key]),
        }));
      };
    } else {
      primaryLabel = "Lanjut";
      primaryDisabled = false;
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: config.rightExplanation,
      };
      onPrimary = () => {
        setStep(step + 1);
      };
    }

    body = (
      <ChoiceScreen
        screenKey={meta.key}
        options={shuffledOptions[meta.key]}
        state={choiceState}
        dataset={meta.dataset}
        chips={meta.chips}
        onSelect={(optionId) =>
          setChoices((prev) => ({
            ...prev,
            [meta.key]: selectChoiceOption(prev[meta.key], optionId),
          }))
        }
      />
    );
  }

  return (
    <IlaShell
      title={title}
      currentStep={isCompleteView ? TOTAL_STEPS - 1 : step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={isCompleteView ? undefined : prompt}
      wide={(step === 1 || step === 2) && !isCompleteView}
      canGoBack={step > 0 && !isCompleteView}
      onBack={handleBack}
      feedback={isCompleteView ? null : feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {body}
    </IlaShell>
  );
}
