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
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  BUDGET_META,
  BUDGET_ROWS,
  CHART_QUESTIONS,
  CLASSROOM_DATA,
  EXPLORER_CHARTS,
  KELAS_3_1_TOTAL_STEPS,
  computePieArcs,
  evaluateChartChoice,
  getChartChoiceOptions,
  isExplorerComplete,
  recordExplorerVisit,
  type ChartDataPoint,
  type ChartKind,
  type ChartQuestionId,
  type ExplorerChartSpec,
} from "@/domain/learning/kelas-3-1";
import "./langkah-3-1.css";

interface QuestionUiState {
  readonly selected: ChartKind | null;
  readonly attempts: number;
  readonly locked: boolean;
  readonly isRight: boolean;
  readonly showWhy: boolean;
  readonly whyText?: string;
  readonly feedbackLabel: string | null;
}

const EMPTY_QUESTION_STATE: QuestionUiState = {
  selected: null,
  attempts: 0,
  locked: false,
  isRight: false,
  showWhy: false,
  whyText: undefined,
  feedbackLabel: null,
};

function createInitialQuestionStates(): Record<ChartQuestionId, QuestionUiState> {
  return {
    trend: EMPTY_QUESTION_STATE,
    regions: EMPTY_QUESTION_STATE,
    budget: EMPTY_QUESTION_STATE,
  };
}

const SLICE_COLORS = ["#0073a8", "#f59e0b", "#009fe3"] as const;
const CHART_CHOICE_LABELS: Record<ChartKind, string> = { bar: "batang", line: "garis", pie: "lingkaran" };

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeDonutSlice(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerRadius, endAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 0 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 1 ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function ExplorerBarSvg({ spec }: { readonly spec: ExplorerChartSpec }) {
  const maxVal = 45;
  const chartLeft = 166;
  const chartWidth = 334;
  const rowHeight = 30;
  const startY = 18;
  const ticks = [0, 15, 30, 45];

  return (
    <svg
      className="ila31-svg-frame"
      viewBox="0 0 560 264"
      role="img"
      aria-label={`Grafik batang ${spec.chartTitle} (${spec.year})`}
    >
      {ticks.map((tick) => {
        const x = chartLeft + (tick / maxVal) * chartWidth;
        return (
          <g key={tick}>
            <line
              x1={x}
              y1={startY - 6}
              x2={x}
              y2={startY + spec.points.length * rowHeight - 2}
              stroke={tick === 0 ? "#0e1a2b" : "#dce5ee"}
              strokeWidth={tick === 0 ? 1.6 : 1.2}
              strokeDasharray={tick === 0 ? undefined : "4 4"}
            />
            <text
              x={x}
              y={startY + spec.points.length * rowHeight + 18}
              textAnchor="middle"
              fill="#4a5b70"
              fontSize="14"
              fontWeight="600"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatIdNumber(tick)}
            </text>
          </g>
        );
      })}

      {spec.points.map((point, index) => {
        const y = startY + index * rowHeight;
        const barW = Math.max(8, (point.value / maxVal) * chartWidth);
        const isTop = index === 0;
        return (
          <g key={point.label}>
            <text
              x={chartLeft - 12}
              y={y + 17}
              textAnchor="end"
              fill="#0e1a2b"
              fontSize="14"
              fontWeight={isTop ? "700" : "500"}
            >
              {point.shortLabel ?? point.label}
            </text>
            <rect
              x={chartLeft}
              y={y + 3}
              width={barW}
              height={19}
              rx={5}
              fill={isTop ? "#0073a8" : "#009fe3"}
            />
            <text
              x={chartLeft + barW + 8}
              y={y + 17}
              fill="#0e1a2b"
              fontSize="14.5"
              fontWeight="700"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatIdNumber(point.value)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ExplorerLineSvg({ spec }: { readonly spec: ExplorerChartSpec }) {
  const maxVal = 400;
  const chartLeft = 56;
  const chartRight = 534;
  const chartTop = 26;
  const chartBottom = 204;
  const chartWidth = chartRight - chartLeft;
  const chartHeight = chartBottom - chartTop;
  const yTicks = [0, 100, 200, 300, 400];

  const coords = spec.points.map((point, idx) => {
    const x = chartLeft + (idx / (spec.points.length - 1)) * chartWidth;
    const y = chartBottom - (point.value / maxVal) * chartHeight;
    return { ...point, x, y };
  });

  const linePath = coords
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPath = [
    linePath,
    `L ${coords[coords.length - 1]!.x.toFixed(1)} ${chartBottom}`,
    `L ${coords[0]!.x.toFixed(1)} ${chartBottom}`,
    "Z",
  ].join(" ");

  return (
    <svg
      className="ila31-svg-frame"
      viewBox="0 0 560 256"
      role="img"
      aria-label={`Grafik garis ${spec.chartTitle} (${spec.year})`}
    >
      {yTicks.map((tick) => {
        const y = chartBottom - (tick / maxVal) * chartHeight;
        return (
          <g key={tick}>
            <line
              x1={chartLeft}
              y1={y}
              x2={chartRight}
              y2={y}
              stroke={tick === 0 ? "#0e1a2b" : "#dce5ee"}
              strokeWidth={tick === 0 ? 1.6 : 1.2}
              strokeDasharray={tick === 0 ? undefined : "4 4"}
            />
            <text
              x={chartLeft - 10}
              y={y + 5}
              textAnchor="end"
              fill="#4a5b70"
              fontSize="14"
              fontWeight="600"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatIdNumber(tick)}
            </text>
          </g>
        );
      })}

      <path d={areaPath} fill="#009fe3" fillOpacity="0.12" />
      <path
        d={linePath}
        fill="none"
        stroke="#0073a8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {coords.map((pt, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === coords.length - 1;
        return (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={isLast ? 5.5 : 4}
              fill={isLast ? "#f59e0b" : "#ffffff"}
              stroke={isLast ? "#0e1a2b" : "#0073a8"}
              strokeWidth={isLast ? 2 : 2.2}
            />
            {isFirst || isLast ? (
              <text
                x={pt.x}
                y={pt.y - 12}
                textAnchor={isFirst ? "start" : "end"}
                fill="#0e1a2b"
                fontSize="14.5"
                fontWeight="700"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatIdNumber(pt.value)}
              </text>
            ) : null}
            <text
              x={pt.x}
              y={chartBottom + 22}
              textAnchor="middle"
              fill="#4a5b70"
              fontSize="13.5"
              fontWeight="600"
            >
              {pt.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ExplorerPieSvg({ spec }: { readonly spec: ExplorerChartSpec }) {
  const arcs = computePieArcs(spec.points);
  const cx = 148;
  const cy = 114;
  const outerR = 82;
  const innerR = 42;

  return (
    <svg
      className="ila31-svg-frame"
      viewBox="0 0 560 228"
      role="img"
      aria-label={`Grafik lingkaran ${spec.chartTitle} (${spec.year})`}
    >
      {arcs.map((arc, idx) => (
        <path
          key={arc.label}
          d={describeDonutSlice(cx, cy, outerR, innerR, arc.startAngle, arc.endAngle)}
          fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ))}
      <circle
        cx={cx}
        cy={cy}
        r={outerR}
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.6"
      />
      <text
        x={cx}
        y={cy - 1}
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="19"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        100%
      </text>
      <text
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        fill="#4a5b70"
        fontSize="13"
        fontWeight="600"
      >
        Total
      </text>

      {spec.points.map((point, idx) => {
        const y = 66 + idx * 44;
        return (
          <g key={point.label}>
            <rect
              x={276}
              y={y - 18}
              width={260}
              height={36}
              rx={10}
              fill="#ffffff"
              stroke="#dce5ee"
              strokeWidth="1.3"
            />
            <rect
              x={290}
              y={y - 7}
              width={14}
              height={14}
              rx={4}
              fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
            />
            <text x={314} y={y + 5} fill="#0e1a2b" fontSize="15" fontWeight="600">
              {point.label}
            </text>
            <text
              x={522}
              y={y + 5}
              textAnchor="end"
              fill="#0e1a2b"
              fontSize="15.5"
              fontWeight="700"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatIdNumber(point.value)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function MiniChartIcon({ kind }: { readonly kind: ChartKind }) {
  if (kind === "bar") {
    return (
      <svg viewBox="0 0 112 64" width="100%" aria-hidden="true">
        <line x1="12" y1="54" x2="100" y2="54" stroke="#0e1a2b" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="20" y="32" width="16" height="22" rx="3" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.5" />
        <rect x="46" y="14" width="16" height="40" rx="3" fill="#0073a8" stroke="#0e1a2b" strokeWidth="1.5" />
        <rect x="72" y="26" width="16" height="28" rx="3" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.5" />
      </svg>
    );
  }

  if (kind === "line") {
    return (
      <svg viewBox="0 0 112 64" width="100%" aria-hidden="true">
        <line x1="12" y1="54" x2="100" y2="54" stroke="#0e1a2b" strokeWidth="1.8" strokeLinecap="round" />
        <polyline
          points="16,44 38,32 58,38 78,20 96,14"
          fill="none"
          stroke="#0073a8"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="44" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
        <circle cx="38" cy="32" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
        <circle cx="58" cy="38" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
        <circle cx="78" cy="20" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
        <circle cx="96" cy="14" r="4" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.6" />
      </svg>
    );
  }

  const miniArcs = computePieArcs([
    { label: "a", value: 45 },
    { label: "b", value: 35 },
    { label: "c", value: 20 },
  ]);

  return (
    <svg viewBox="0 0 112 64" width="100%" aria-hidden="true">
      {miniArcs.map((arc, idx) => (
        <path
          key={arc.label}
          d={describeDonutSlice(56, 32, 24, 10, arc.startAngle, arc.endAngle)}
          fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
          stroke="#0e1a2b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/** The data of a case, drawn in the chart the learner chose, fitting or not. */
function CaseChart({
  kind,
  title,
  points,
}: {
  readonly kind: ChartKind;
  readonly title: string;
  readonly points: readonly ChartDataPoint[];
}) {
  const max = Math.max(...points.map((point) => point.value));
  const names = points.map((point) => point.shortLabel ?? point.label);
  const label = `${title} sebagai grafik ${CHART_CHOICE_LABELS[kind]}`;

  let drawing: React.ReactNode;
  if (kind === "bar") {
    drawing = (
      <svg className="ila31-case-svg" viewBox={`0 0 320 ${points.length * 24}`} role="img" aria-label={label}>
        {points.map((point, index) => {
          const width = (point.value / max) * 150;
          return (
            <g key={point.label} transform={`translate(0 ${index * 24})`}>
              <text x="112" y="16" textAnchor="end">
                {names[index]}
              </text>
              <rect x="120" y="4" width={width} height="16" rx="4" fill="#009fe3" />
              <text x={126 + width} y="16" fontWeight="700">
                {formatIdNumber(point.value)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  } else if (kind === "line") {
    const slanted = names.some((name) => name.length > 3);
    // Twelve months do not fit side by side: name every other one, and give the values that tell the story
    const crowded = points.length > 7;
    const lowest = Math.min(...points.map((point) => point.value));
    const showsValue = (index: number) =>
      !crowded ||
      index === 0 ||
      index === points.length - 1 ||
      points[index].value === max ||
      points[index].value === lowest;
    const left = slanted ? 76 : 16;
    const coords = points.map((point, index) => ({
      x: left + (index / (points.length - 1)) * (304 - left),
      y: 130 - (point.value / max) * 108,
    }));
    drawing = (
      <svg className="ila31-case-svg" viewBox={`0 0 320 ${slanted ? 216 : 154}`} role="img" aria-label={label}>
        <line x1={left} y1="130" x2="304" y2="130" stroke="#0e1a2b" strokeWidth="1.6" />
        <polyline
          points={coords.map((c) => `${c.x},${c.y}`).join(" ")}
          fill="none"
          stroke="#0073a8"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {coords.map((c, index) => (
          <g key={points[index].label}>
            <circle cx={c.x} cy={c.y} r="3.5" fill="#0073a8" />
            {showsValue(index) ? (
              <text x={c.x} y={c.y - (index % 2 && !crowded ? 20 : 8)} textAnchor="middle" fontWeight="700">
                {formatIdNumber(points[index].value)}
              </text>
            ) : null}
            {slanted ? (
              <text transform={`translate(${c.x} 144) rotate(-45)`} textAnchor="end">
                {names[index]}
              </text>
            ) : crowded && index % 2 ? null : (
              <text x={c.x} y="148" textAnchor="middle">
                {names[index]}
              </text>
            )}
          </g>
        ))}
      </svg>
    );
  } else {
    drawing = (
      <>
        <svg className="ila31-case-pie" viewBox="0 0 120 120" role="img" aria-label={label}>
          {computePieArcs(points).map((arc, index) => (
            <path
              key={arc.label}
              d={describeDonutSlice(60, 60, 56, 26, arc.startAngle, arc.endAngle)}
              fill={SLICE_COLORS[index % SLICE_COLORS.length]}
              stroke="#ffffff"
              strokeWidth="2"
            />
          ))}
        </svg>
        <ul className="ila31-case-legend">
          {points.map((point, index) => (
            <li key={point.label}>
              <span style={{ background: SLICE_COLORS[index % SLICE_COLORS.length] }} aria-hidden="true" />
              {names[index]}: {formatIdNumber(point.value)}
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <section className="ila-card ila31-case-card" aria-label="Grafik pilihanmu">
      <h2 className="ila31-chart-title">{title}</h2>
      {drawing}
    </section>
  );
}

function SummaryGallerySvg() {
  const arcs = computePieArcs(BUDGET_ROWS.map((r) => ({ label: r.label, value: r.percent })));

  return (
    <svg
      className="ila31-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Galeri tiga jenis grafik: wilayah dengan grafik batang, tren waktu dengan grafik garis, dan porsi 100 persen dengan grafik lingkaran"
    >
      {/* Subtle editorial ink accents */}
      <circle cx="14" cy="64" r="3" fill="#009fe3" />
      <circle cx="428" cy="62" r="3" fill="#f59e0b" />
      <circle cx="428" cy="126" r="4" fill="none" stroke="#0e1a2b" strokeWidth="1.6" />
      <circle cx="292" cy="17" r="4.5" fill="none" stroke="#009fe3" strokeWidth="1.6" />
      <path
        d="M146 13 L148 18 L153 20 L148 22 L146 27 L144 22 L139 20 L144 18 Z"
        fill="#f59e0b"
        stroke="#0e1a2b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="14" y1="154" x2="426" y2="154" stroke="#dce5ee" strokeWidth="1.6" strokeLinecap="round" />

      {/* Window 1: Bar chart (Wilayah) */}
      <rect x="26" y="38" width="116" height="112" rx="12" fill="#dce5ee" />
      <rect x="22" y="34" width="116" height="112" rx="12" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
      <line x1="22" y1="52" x2="138" y2="52" stroke="#0e1a2b" strokeWidth="1.5" />
      <circle cx="34" cy="43" r="2.2" fill="#009fe3" />
      <circle cx="42" cy="43" r="2.2" fill="#bae6fd" />
      <circle cx="50" cy="43" r="2.2" fill="#f59e0b" />
      <rect x="38" y="88" width="14" height="26" rx="3" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.4" />
      <rect x="58" y="68" width="14" height="46" rx="3" fill="#0073a8" stroke="#0e1a2b" strokeWidth="1.4" />
      <rect x="78" y="80" width="14" height="34" rx="3" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.4" />
      <rect x="98" y="62" width="14" height="52" rx="3" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.4" />
      <line x1="32" y1="114" x2="128" y2="114" stroke="#0e1a2b" strokeWidth="1.8" strokeLinecap="round" />
      <text x="80" y="135" textAnchor="middle" fill="#0e1a2b" fontSize="12" fontWeight="700">
        Wilayah
      </text>

      {/* Window 2: Elevated Line chart (Tren waktu) */}
      <rect x="160" y="18" width="128" height="132" rx="13" fill="#bae6fd" />
      <rect x="156" y="14" width="128" height="132" rx="13" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
      <line x1="156" y1="34" x2="284" y2="34" stroke="#0e1a2b" strokeWidth="1.5" />
      <circle cx="169" cy="24" r="2.4" fill="#0073a8" />
      <circle cx="178" cy="24" r="2.4" fill="#009fe3" />
      <circle cx="187" cy="24" r="2.4" fill="#f59e0b" />
      <line x1="168" y1="58" x2="272" y2="58" stroke="#eef3f8" strokeWidth="1.4" />
      <line x1="168" y1="84" x2="272" y2="84" stroke="#eef3f8" strokeWidth="1.4" />
      <polygon
        points="172,98 196,82 220,90 244,64 268,50 268,112 172,112"
        fill="#ebf8fe"
      />
      <polyline
        points="172,98 196,82 220,90 244,64 268,50"
        fill="none"
        stroke="#0073a8"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="172" cy="98" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
      <circle cx="196" cy="82" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
      <circle cx="220" cy="90" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
      <circle cx="244" cy="64" r="3.6" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" />
      <circle cx="268" cy="50" r="4.4" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.6" />
      <line x1="168" y1="112" x2="272" y2="112" stroke="#0e1a2b" strokeWidth="1.8" strokeLinecap="round" />
      <text x="220" y="135" textAnchor="middle" fill="#0e1a2b" fontSize="12" fontWeight="700">
        Tren waktu
      </text>

      {/* Window 3: Donut chart (Porsi 100%) */}
      <rect x="306" y="32" width="116" height="118" rx="12" fill="#dce5ee" />
      <rect x="302" y="28" width="116" height="118" rx="12" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
      <line x1="302" y1="46" x2="418" y2="46" stroke="#0e1a2b" strokeWidth="1.5" />
      <circle cx="314" cy="37" r="2.2" fill="#009fe3" />
      <circle cx="322" cy="37" r="2.2" fill="#bae6fd" />
      <circle cx="330" cy="37" r="2.2" fill="#f59e0b" />
      {arcs.map((arc, idx) => (
        <path
          key={arc.label}
          d={describeDonutSlice(360, 86, 27, 13, arc.startAngle, arc.endAngle)}
          fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
          stroke="#0e1a2b"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      ))}
      <text
        x="360"
        y="89"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="7.5"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        100%
      </text>
      <text x="360" y="135" textAnchor="middle" fill="#0e1a2b" fontSize="12" fontWeight="700">
        Porsi 100%
      </text>
    </svg>
  );
}

export function Langkah31({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-3-1", KELAS_3_1_TOTAL_STEPS);
  const [isSummary, setIsSummary] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [activeChart, setActiveChart] = useState<ChartKind>("bar");
  const [visitedCharts, setVisitedCharts] = useState<readonly ChartKind[]>(["bar"]);

  const [questionStates, setQuestionStates] = useState<Record<ChartQuestionId, QuestionUiState>>(
    () => createInitialQuestionStates()
  );

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveAttemptedRef = useRef(false);

  useEffect(() => {
    if (!isSummary || saveAttemptedRef.current) {
      return;
    }
    saveAttemptedRef.current = true;
    completeLangkah(3, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isSummary]);

  function handleRetrySave() {
    setSaveState("saving");
    completeLangkah(3, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }

  function handleSelectExplorerChart(kind: ChartKind) {
    setActiveChart(kind);
    setVisitedCharts((prev) => recordExplorerVisit(prev, kind));
  }

  function handleSelectChoice(questionId: ChartQuestionId, kind: ChartKind) {
    setQuestionStates((prev) => {
      const current = prev[questionId];
      if (current.locked) {
        return prev;
      }
      return {
        ...prev,
        [questionId]: {
          ...current,
          selected: kind,
        },
      };
    });
  }

  function handleCheckOrAdvance(questionId: ChartQuestionId, stepIndex: number) {
    const current = questionStates[questionId];

    if (current.locked && current.isRight) {
      if (stepIndex === KELAS_3_1_TOTAL_STEPS - 1) {
        setIsSummary(true);
        clearStep();
      } else {
        setStep(stepIndex + 1);
      }
      return;
    }

    if (current.locked && !current.isRight) {
      setQuestionStates((prev) => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          selected: null,
          locked: false,
          feedbackLabel: null,
        },
      }));
      return;
    }

    if (!current.selected) {
      return;
    }

    const evaluation = evaluateChartChoice(questionId, current.selected, current.attempts);
    setQuestionStates((prev) => ({
      ...prev,
      [questionId]: {
        selected: current.selected,
        attempts: evaluation.attempts,
        locked: evaluation.locked,
        isRight: evaluation.isRight,
        showWhy: evaluation.showWhy,
        whyText: evaluation.whyText,
        feedbackLabel: evaluation.feedbackLabel,
      },
    }));
  }

  function handleReplay() {
    setActiveChart("bar");
    setVisitedCharts(["bar"]);
    setQuestionStates(createInitialQuestionStates());
    setSaveState("idle");
    saveAttemptedRef.current = false;
    setShuffleSeed((prev) => prev + 1);
    setIsSummary(false);
    clearStep();
  }

  const activeExplorerSpec =
    EXPLORER_CHARTS.find((spec) => spec.kind === activeChart) ?? EXPLORER_CHARTS[0]!;
  const explorerComplete = isExplorerComplete(visitedCharts);
  const currentQuestion = CHART_QUESTIONS[step - 1] ?? CHART_QUESTIONS[0]!;
  const shuffledOptions = useMemo(
    () => getChartChoiceOptions(currentQuestion.id, shuffleSeed),
    [currentQuestion.id, shuffleSeed]
  );

  if (isSummary) {
    return (
      <IlaShell
        title={title}
        currentStep={KELAS_3_1_TOTAL_STEPS}
        totalSteps={KELAS_3_1_TOTAL_STEPS}
        isCompleteView
        primaryLabel={nextLabel}
        primaryHref={nextHref}
      >
        <IlaSummaryCard
          conceptTitle="Jenis Grafik"
          visual={<SummaryGallerySvg />}
          ruleText="Pilih grafik dari pertanyaannya: batang untuk perbandingan, garis untuk tren waktu, dan lingkaran untuk porsi 100%."
          conceptNote={
            <>
              Tadi kamu melihat data tiga kasus di grafik pilihanmu dan mencocokkan masing-masing dengan{" "}
              <strong>jenis grafik</strong> yang langsung menjawab pertanyaan pimpinan.
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      </IlaShell>
    );
  }

  if (step === 0) {
    const dockFeedback: IlaDockFeedback | null = explorerComplete
      ? {
          kind: "info",
          label: "Ketiga jenis grafik sudah dicoba. Lanjut ke kasus pertama.",
        }
      : null;

    return (
      <IlaShell
        title={title}
        currentStep={0}
        totalSteps={KELAS_3_1_TOTAL_STEPS}
        prompt="Coba ketiga jenis grafik ini dengan data Solok Selatan."
        subprompt="Ketuk setiap tombol untuk melihat pertanyaan apa yang paling mudah dijawab oleh grafik tersebut."
        feedback={dockFeedback}
        primaryLabel="Lanjut"
        primaryDisabled={!explorerComplete}
        onPrimary={() => setStep(1)}
      >
        <section className="ila-card ila31-explorer-card" aria-label="Eksplorasi jenis grafik">
          <div className="ila31-explorer-top">
            <div className="ila31-switcher-group" role="tablist" aria-label="Pilih jenis grafik">
              {EXPLORER_CHARTS.map((chart) => {
                const isActive = chart.kind === activeChart;
                const isSeen = visitedCharts.includes(chart.kind);
                return (
                  <button
                    key={chart.kind}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectExplorerChart(chart.kind)}
                    className={`ila31-switcher-btn ${isActive ? "ila31-switcher-btn--active" : ""}`}
                  >
                    <span
                      className={`ila31-visit-dot ${isSeen ? "ila31-visit-dot--seen" : ""}`}
                      aria-hidden="true"
                    />
                    <span>{chart.buttonLabel}</span>
                  </button>
                );
              })}
            </div>

          </div>

          <motion.div
            key={activeExplorerSpec.kind}
            className="ila31-chart-stage"
            role="tabpanel"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={resolveMotionTransition("springSnappy", prefersReduced)}
          >
            <div className="ila31-chart-header">
              <h2 className="ila31-chart-title">
                {activeExplorerSpec.chartTitle}, {activeExplorerSpec.year}
              </h2>
              <span className="ila31-chart-unit">Satuan: {activeExplorerSpec.unitLabel}</span>
            </div>

            {activeExplorerSpec.kind === "bar" ? (
              <ExplorerBarSvg spec={activeExplorerSpec} />
            ) : activeExplorerSpec.kind === "line" ? (
              <ExplorerLineSvg spec={activeExplorerSpec} />
            ) : (
              <ExplorerPieSvg spec={activeExplorerSpec} />
            )}

            <p className="ila31-chart-source">Sumber: {activeExplorerSpec.source}</p>
            <p className="ila31-chart-caption">{activeExplorerSpec.caption}</p>
          </motion.div>
        </section>
      </IlaShell>
    );
  }

  const question = currentQuestion;
  const qState = questionStates[question.id];

  const dockFeedback: IlaDockFeedback | null = qState.feedbackLabel
    ? {
        kind: qState.isRight ? "right" : "wrong",
        label: qState.feedbackLabel,
        showWhy: qState.showWhy,
        whyText: qState.whyText,
      }
    : null;

  const primaryLabel = qState.locked
    ? qState.isRight
      ? question.nextCtaLabel
      : "Coba lagi"
    : "Periksa";

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={KELAS_3_1_TOTAL_STEPS}
      prompt={question.prompt}
      subprompt={question.subprompt}
      canGoBack
      onBack={() => setStep(step - 1)}
      feedback={dockFeedback}
      primaryLabel={primaryLabel}
      primaryDisabled={!qState.locked && qState.selected === null}
      onPrimary={() => handleCheckOrAdvance(question.id, step)}
    >
      {question.id === "budget" ? (
        <section className="ila-card ila31-budget-card" aria-label="Komposisi anggaran">
          <div className="ila31-chart-header">
            <h2 className="ila31-budget-heading">
              {BUDGET_META.title}, {BUDGET_META.year}
            </h2>
            <span className="ila31-chart-unit">Satuan: {BUDGET_META.unit}</span>
          </div>
          <div className="ila-table-wrap">
            <table className="ila31-budget-table">
              <thead>
                <tr>
                  <th>Bidang</th>
                  <th className="ila31-num">Alokasi ({BUDGET_META.unit})</th>
                </tr>
              </thead>
              <tbody>
                {BUDGET_ROWS.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td className="ila31-num">{formatIdNumber(row.percent)}%</td>
                  </tr>
                ))}
                <tr>
                  <td>Total</td>
                  <td className="ila31-num">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="ila31-chart-source">Sumber: {BUDGET_META.source}</p>
        </section>
      ) : null}

      {question.id === "regions" ? (
        <section className="ila-card ila31-budget-card" aria-label="Data ruang kelas rusak">
          <h2 className="ila31-budget-heading">Ruang kelas rusak per kecamatan (ruang)</h2>
          <table className="ila31-budget-table">
            <thead>
              <tr>
                <th>Kecamatan</th>
                {CLASSROOM_DATA.years.map((year) => (
                  <th key={year} className="ila31-num">
                    {year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CLASSROOM_DATA.rows.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  {row.values.map((value, index) => (
                    <td key={CLASSROOM_DATA.years[index]} className="ila31-num">
                      {formatIdNumber(value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {qState.locked && qState.selected ? (
        <CaseChart kind={qState.selected} title={question.chart.title} points={question.chart.points} />
      ) : null}

      <div
        className="ila31-choice-grid"
        role="radiogroup"
        aria-label="Pilihan jenis grafik"
      >
        {shuffledOptions.map((option) => {
          const isSelected = qState.selected === option.kind;
          const isRightChoice = qState.locked && qState.isRight && isSelected;
          const isWrongChoice = qState.locked && !qState.isRight && isSelected;

          const stateClass = isRightChoice
            ? "ila31-choice-card--right"
            : isWrongChoice
              ? "ila31-choice-card--wrong"
              : isSelected
                ? "ila31-choice-card--selected"
                : "";

          return (
            <button
              key={option.kind}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={qState.locked}
              onClick={() => handleSelectChoice(question.id, option.kind)}
              className={`ila31-choice-card ${stateClass}`}
            >
              <div className="ila31-mini-preview">
                <MiniChartIcon kind={option.kind} />
              </div>
              <span className="ila31-choice-label">{option.label}</span>
            </button>
          );
        })}
      </div>
    </IlaShell>
  );
}
