"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { IlaChoiceList, type AnswerStatus } from "@/components/langkah/ila/ila-answer";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  BALANCE_STEPPER_CONFIG,
  DISCOVERY_QUESTION,
  DISCOVERY_TABLE,
  HARVEST_MATRIX,
  LESSON_2_1_ID,
  LESSON_2_1_TOTAL_STEPS,
  RECIPIENT_MATRIX,
  SCREEN_PROMPTS_2_1,
  TOTAL_ROW_ID,
  computeBalanceTotal,
  evaluateBalanceValue,
  evaluateDiscoveryChoice,
  evaluateMatrixCell,
  stepBalanceValue,
  type ConsistencyMatrixConfig,
  type MatrixCellRef,
  type MatrixColumnKey,
  type MatrixTable,
} from "@/domain/learning/kelas-2-1";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import "./langkah-2-1.css";

interface MatrixScreenState {
  readonly selected: MatrixCellRef | null;
  readonly attempts: number;
  readonly status: "idle" | "wrong" | "right";
  readonly whyText: string;
}

interface BalanceScreenState {
  readonly value: number;
  readonly attempts: number;
  readonly status: "idle" | "wrong" | "right";
  readonly whyText: string;
}

const INITIAL_MATRIX_STATE: MatrixScreenState = {
  selected: null,
  attempts: 0,
  status: "idle",
  whyText: "",
};

const INITIAL_BALANCE_STATE: BalanceScreenState = {
  value: BALANCE_STEPPER_CONFIG.initialValue,
  attempts: 0,
  status: "idle",
  whyText: "",
};

const MATRIX_COLUMNS: readonly MatrixColumnKey[] = ["colA", "colB", "jumlah"];
const DISCOVERY_OPTIONS = shuffled(DISCOVERY_QUESTION.options, seededRandom(2101));

function columnLabel(config: MatrixTable, column: MatrixColumnKey): string {
  if (column === "colA") return config.colALabel;
  if (column === "colB") return config.colBLabel;
  return config.totalLabel;
}

/** The recap table. With `onSelectCell` every number can be tapped, the Total row too. */
function MatrixView({
  table,
  cellClass,
  shownValue,
  selected,
  disabled,
  onSelectCell,
}: {
  readonly table: MatrixTable;
  readonly cellClass?: (cell: MatrixCellRef) => string;
  readonly shownValue?: (cell: MatrixCellRef, written: number) => number;
  readonly selected?: MatrixCellRef | null;
  readonly disabled?: boolean;
  readonly onSelectCell?: (cell: MatrixCellRef) => void;
}) {
  const rows = [...table.rows, { id: TOTAL_ROW_ID, label: "Total", ...table.total }];
  return (
    <div className="ila21-card">
      <div className="ila21-table-head">
        <p className="ila21-table-caption">{table.caption}</p>
      </div>
      <div className="ila21-table-wrap">
        <table className="ila21-table">
          <thead>
            <tr>
              <th scope="col" className="ila21-th ila21-th--row">
                {table.rowHeader}
              </th>
              {MATRIX_COLUMNS.map((column) => (
                <th key={column} scope="col" className="ila21-th">
                  {columnLabel(table, column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th
                  scope="row"
                  className={`ila21-row-label ${row.id === TOTAL_ROW_ID ? "ila21-row-label--total" : ""}`}
                >
                  {row.label}
                </th>
                {MATRIX_COLUMNS.map((column) => {
                  const cell = { rowId: row.id, column };
                  if (!onSelectCell) {
                    return (
                      <td
                        key={column}
                        className={row.id === TOTAL_ROW_ID ? "ila21-total-cell" : "ila21-static-cell"}
                      >
                        {formatIdNumber(row[column])}
                      </td>
                    );
                  }
                  const value = shownValue ? shownValue(cell, row[column]) : row[column];
                  return (
                    <td key={column} className="ila21-cell-td">
                      <button
                        type="button"
                        disabled={disabled}
                        aria-pressed={selected?.rowId === row.id && selected.column === column}
                        aria-label={`${row.label}, ${columnLabel(table, column)}, ${formatIdNumber(value)} ${table.unit}`}
                        className={`ila21-cell-btn ${cellClass?.(cell) ?? ""}`}
                        onClick={() => onSelectCell(cell)}
                      >
                        <span className="ila21-cell-value">{formatIdNumber(value)}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MatrixSpotter({
  config,
  state,
  onSelectCell,
}: {
  readonly config: ConsistencyMatrixConfig;
  readonly state: MatrixScreenState;
  readonly onSelectCell: (cell: MatrixCellRef) => void;
}) {
  const isSame = (a: MatrixCellRef | null, b: MatrixCellRef) =>
    a?.rowId === b.rowId && a.column === b.column;
  return (
    <MatrixView
      table={config}
      selected={state.selected}
      disabled={state.status !== "idle"}
      onSelectCell={onSelectCell}
      shownValue={(cell, written) =>
        state.status === "right" && isSame(config.wrongCell, cell) ? config.correctedValue : written
      }
      cellClass={(cell) =>
        isSame(state.selected, cell)
          ? `ila21-cell-btn--${state.status === "idle" ? "selected" : state.status}`
          : ""
      }
    />
  );
}

function BalanceBarSvg({
  value,
  isMatched,
  revealed,
  prefersReduced,
}: {
  readonly value: number;
  readonly isMatched: boolean;
  readonly revealed: boolean;
  readonly prefersReduced: boolean;
}) {
  // Narrow drawing, so its labels stay readable when a phone scales it down
  const barX = 10;
  const barY = 26;
  const barWidth = 240;
  const barHeight = 32;
  const scaleMax = 120;

  const sangirValue = BALANCE_STEPPER_CONFIG.fixedRows[0].value;
  const sungaiValue = BALANCE_STEPPER_CONFIG.fixedRows[1].value;

  const pxPerUnit = barWidth / scaleMax;
  const sangirW = sangirValue * pxPerUnit;
  const sungaiW = sungaiValue * pxPerUnit;
  const pauhX = barX + sangirW + sungaiW;
  const maxPauhW = BALANCE_STEPPER_CONFIG.max * pxPerUnit;
  const pauhScale = revealed ? value / BALANCE_STEPPER_CONFIG.max : 0;
  const targetX = barX + BALANCE_STEPPER_CONFIG.targetTotal * pxPerUnit;

  return (
    <svg
      className="ila21-bar-svg"
      viewBox="0 0 260 84"
      role="img"
      aria-label={
        revealed
          ? `Diagram batang bertumpuk: Sangir ${sangirValue}, Sungai Pagu ${sungaiValue}, Pauh Duo ${value}, total ${sangirValue + sungaiValue + value} terhadap target 100 paket`
          : `Diagram batang: Sangir ${sangirValue}, Sungai Pagu ${sungaiValue}, Pauh Duo menunggu pemeriksaan terhadap kuota 100 paket`
      }
    >
      {/* Background track */}
      <rect
        x={barX}
        y={barY}
        width={barWidth}
        height={barHeight}
        rx={8}
        fill="#EEF3F8"
        stroke="#DCE5EE"
        strokeWidth={1.5}
      />

      {/* Sangir fixed segment */}
      <rect
        x={barX}
        y={barY}
        width={sangirW}
        height={barHeight}
        rx={7}
        fill="#0073A8"
      />
      <text
        x={barX + sangirW / 2}
        y={barY + 21}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {sangirValue}
      </text>

      {/* Sungai Pagu fixed segment */}
      <rect
        x={barX + sangirW + 1}
        y={barY}
        width={sungaiW - 1}
        height={barHeight}
        fill="#009FE3"
      />
      <text
        x={barX + sangirW + sungaiW / 2}
        y={barY + 21}
        textAnchor="middle"
        fill="#0E1A2B"
        fontSize="13"
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {sungaiValue}
      </text>

      {/* Pauh Duo segment revealed only after Periksa so learners compute 100 - (40 + 35) */}
      <motion.rect
        x={pauhX + 1}
        y={barY}
        width={maxPauhW}
        height={barHeight}
        rx={7}
        fill={isMatched ? "#10B981" : "#F59E0B"}
        style={{ originX: 0 }}
        initial={false}
        animate={{ scaleX: pauhScale, opacity: revealed ? 1 : 0 }}
        transition={resolveMotionTransition("springSnappy", prefersReduced)}
      />

      {/* Target line revealed on Periksa */}
      {revealed ? (
        <>
          <line
            x1={targetX}
            y1={14}
            x2={targetX}
            y2={70}
            stroke="#0E1A2B"
            strokeWidth={2}
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
          <rect
            x={targetX - 35}
            y={2}
            width={70}
            height={18}
            rx={9}
            fill={isMatched ? "#ECFDF5" : "#FFFFFF"}
            stroke={isMatched ? "#10B981" : "#0E1A2B"}
            strokeWidth={1.5}
          />
          <text
            x={targetX}
            y={14}
            textAnchor="middle"
            fill={isMatched ? "#047857" : "#0E1A2B"}
            fontSize="12.5"
            fontWeight="800"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            Kuota 100
          </text>
        </>
      ) : null}

      {/* Axis labels */}
      <text
        x={barX}
        y={76}
        fill="#4A5B70"
        fontSize="12.5"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        0
      </text>
      <text
        x={barX + (sangirValue + sungaiValue) * pxPerUnit}
        y={76}
        textAnchor="middle"
        fill="#4A5B70"
        fontSize="12.5"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        75
      </text>
      <text
        x={barX + barWidth}
        y={76}
        textAnchor="end"
        fill="#4A5B70"
        fontSize="12.5"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        120
      </text>
    </svg>
  );
}

function ConsistencySummaryArt() {
  return (
    <svg
      className="ila21-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Ilustrasi pita jumlah mendatar dan pita jumlah menurun bertemu pada lencana sudut 90 = 90"
    >
      {/* Editorial ambient geometric accents */}
      <circle cx="38" cy="40" r="6" fill="#EBF8FE" stroke="#009FE3" strokeWidth="1.8" />
      <circle cx="404" cy="52" r="4.5" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.8" />
      <path
        d="M402 122l2.8 6.2 6.2 2.8-6.2 2.8-2.8 6.2-2.8-6.2-6.2-2.8 6.2-2.8 2.8-6.2z"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M44 128h16M52 120v16"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Hard-offset depth for mini matrix blueprint */}
      <rect x="74" y="24" width="236" height="98" rx="12" fill="#DCE5EE" />

      {/* Mini matrix blueprint frame */}
      <rect
        x="68"
        y="18"
        width="236"
        height="98"
        rx="12"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />

      {/* Blueprint header strip */}
      <rect
        x="76"
        y="26"
        width="220"
        height="18"
        rx="5"
        fill="#EEF3F8"
      />
      <line x1="68" y1="50" x2="304" y2="50" stroke="#DCE5EE" strokeWidth="1.4" />
      <line x1="68" y1="73" x2="304" y2="73" stroke="#DCE5EE" strokeWidth="1.4" />
      <line x1="68" y1="96" x2="304" y2="96" stroke="#DCE5EE" strokeWidth="1.4" />
      <line x1="154" y1="26" x2="154" y2="116" stroke="#DCE5EE" strokeWidth="1.4" />
      <line x1="224" y1="26" x2="224" y2="116" stroke="#DCE5EE" strokeWidth="1.4" />

      {/* Abstract row label & numeric pill marks inside blueprint */}
      <rect x="82" y="32" width="44" height="6" rx="3" fill="#B8C7D9" />
      <rect x="172" y="32" width="32" height="6" rx="3" fill="#B8C7D9" />
      <rect x="242" y="32" width="34" height="6" rx="3" fill="#B8C7D9" />

      <rect x="82" y="58" width="52" height="8" rx="4" fill="#CBD5E1" />
      <rect x="172" y="58" width="30" height="8" rx="4" fill="#93C5FD" />
      <rect x="244" y="58" width="30" height="8" rx="4" fill="#93C5FD" />

      <rect x="82" y="81" width="58" height="8" rx="4" fill="#CBD5E1" />
      <rect x="172" y="81" width="30" height="8" rx="4" fill="#7DD3FC" />
      <rect x="244" y="81" width="30" height="8" rx="4" fill="#7DD3FC" />

      <rect x="82" y="103" width="48" height="7" rx="3.5" fill="#CBD5E1" />
      <rect x="172" y="103" width="30" height="7" rx="3.5" fill="#38BDF8" />
      <rect x="244" y="103" width="30" height="7" rx="3.5" fill="#38BDF8" />

      {/* Intersecting horizontal-sum Sky Azure ribbon */}
      <path
        d="M72 114H284V138H84C77.373 138 72 132.627 72 126V114Z"
        fill="#EBF8FE"
        stroke="#0073A8"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M88 126H244"
        stroke="#009FE3"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <text
        x="166"
        y="153"
        textAnchor="middle"
        fill="#4A5B70"
        fontSize="11"
        fontWeight="700"
      >
        Total mendatar
      </text>

      {/* Intersecting vertical-sum Sky Azure ribbon */}
      <path
        d="M300 22H324C330.627 22 336 27.373 336 34V104H300V22Z"
        fill="#EBF8FE"
        stroke="#0073A8"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M318 38V88"
        stroke="#009FE3"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M312 82l6 7 6-7"
        fill="none"
        stroke="#0073A8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="348"
        y="66"
        fill="#4A5B70"
        fontSize="11"
        fontWeight="700"
      >
        Total
      </text>
      <text
        x="348"
        y="80"
        fill="#4A5B70"
        fontSize="11"
        fontWeight="700"
      >
        menurun
      </text>

      {/* Elevated corner crystal badge where both ribbons meet */}
      <rect x="259" y="99" width="114" height="50" rx="14" fill="#DCE5EE" />
      <rect
        x="254"
        y="94"
        width="114"
        height="50"
        rx="14"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="2"
      />
      <rect
        x="261"
        y="101"
        width="100"
        height="36"
        rx="9"
        fill="#EBF8FE"
        stroke="#009FE3"
        strokeWidth="1.5"
      />
      <text
        x="311"
        y="126"
        textAnchor="middle"
        fill="#0073A8"
        fontSize="21"
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        90 = 90
      </text>

      {/* Warm Amber corner crystal facet */}
      <polygon
        points="364,84 373,93 364,102 355,93"
        fill="#F59E0B"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Langkah21({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence(
    LESSON_2_1_ID,
    LESSON_2_1_TOTAL_STEPS
  );
  const [showSummary, setShowSummary] = useState(false);

  const [s1Choice, setS1Choice] = useState<string | null>(null);
  const [s1Status, setS1Status] = useState<AnswerStatus>("idle");
  const [s2State, setS2State] = useState<MatrixScreenState>(INITIAL_MATRIX_STATE);
  const [s3State, setS3State] = useState<BalanceScreenState>(INITIAL_BALANCE_STATE);
  const [s4State, setS4State] = useState<MatrixScreenState>(INITIAL_MATRIX_STATE);

  const hasSavedRef = useRef(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const isCompleteView = showSummary;

  useEffect(() => {
    if (!isCompleteView || hasSavedRef.current) return;
    hasSavedRef.current = true;
    completeLangkah(2, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isCompleteView]);

  const handleRetrySave = () => {
    setSaveState("saving");
    completeLangkah(2, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  };

  const handleReplay = () => {
    hasSavedRef.current = false;
    setSaveState("idle");
    setShowSummary(false);
    setS1Choice(null);
    setS1Status("idle");
    setS2State(INITIAL_MATRIX_STATE);
    setS3State(INITIAL_BALANCE_STATE);
    setS4State(INITIAL_MATRIX_STATE);
    clearStep();
  };

  const s3Total = computeBalanceTotal(s3State.value);
  const s3IsMatched = s3State.status === "right";
  const s3Revealed = s3State.status !== "idle";

  let prompt = "";
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (step === 0) {
    prompt = SCREEN_PROMPTS_2_1.s1;
    if (s1Status === "idle" || !s1Choice) {
      primaryLabel = "Periksa";
      primaryDisabled = s1Choice === null;
      onPrimary = () => {
        if (s1Choice) setS1Status(evaluateDiscoveryChoice(s1Choice).correct ? "right" : "wrong");
      };
    } else {
      feedback = {
        kind: s1Status,
        label: s1Status === "right" ? "Tepat!" : "Belum tepat.",
        showWhy: true,
        whyText: evaluateDiscoveryChoice(s1Choice).whyText,
      };
      primaryLabel = s1Status === "right" ? "Lanjut" : "Coba lagi";
      onPrimary = () => {
        if (s1Status === "right") {
          setStep(1);
          return;
        }
        setS1Choice(null);
        setS1Status("idle");
      };
    }
  } else if (step === 1) {
    prompt = SCREEN_PROMPTS_2_1.s2;

    if (s2State.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = s2State.selected === null;
      onPrimary = () => {
        if (!s2State.selected) return;
        const nextAttempts = s2State.attempts + 1;
        const res = evaluateMatrixCell(RECIPIENT_MATRIX, s2State.selected);
        setS2State((prev) => ({
          ...prev,
          attempts: nextAttempts,
          status: res.correct ? "right" : "wrong",
          whyText: res.whyText,
        }));
      };
    } else if (s2State.status === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: true,
        whyText: s2State.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS2State((prev) => ({
          ...prev,
          selected: null,
          status: "idle",
          whyText: "",
        }));
      };
    } else {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: RECIPIENT_MATRIX.rightWhyText,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(2);
    }
  } else if (step === 2) {
    prompt = SCREEN_PROMPTS_2_1.s3;

    if (s3State.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = false;
      onPrimary = () => {
        const nextAttempts = s3State.attempts + 1;
        const res = evaluateBalanceValue(s3State.value);
        setS3State((prev) => ({
          ...prev,
          attempts: nextAttempts,
          status: res.correct ? "right" : "wrong",
          whyText: res.whyText,
        }));
      };
    } else if (s3State.status === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: true,
        whyText: s3State.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS3State((prev) => ({
          ...prev,
          status: "idle",
          whyText: "",
        }));
      };
    } else {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: BALANCE_STEPPER_CONFIG.rightWhyText,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(3);
    }
  } else if (step === 3) {
    prompt = SCREEN_PROMPTS_2_1.s4;

    if (s4State.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = s4State.selected === null;
      onPrimary = () => {
        if (!s4State.selected) return;
        const nextAttempts = s4State.attempts + 1;
        const res = evaluateMatrixCell(HARVEST_MATRIX, s4State.selected);
        setS4State((prev) => ({
          ...prev,
          attempts: nextAttempts,
          status: res.correct ? "right" : "wrong",
          whyText: res.whyText,
        }));
      };
    } else if (s4State.status === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: true,
        whyText: s4State.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS4State((prev) => ({
          ...prev,
          selected: null,
          status: "idle",
          whyText: "",
        }));
      };
    } else {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: HARVEST_MATRIX.rightWhyText,
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        setShowSummary(true);
        clearStep();
      };
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={isCompleteView ? LESSON_2_1_TOTAL_STEPS - 1 : step}
      totalSteps={LESSON_2_1_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={isCompleteView ? undefined : prompt}
      canGoBack={step > 0 && !isCompleteView}
      onBack={() => setStep(Math.max(0, step - 1))}
      feedback={isCompleteView ? null : feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {!isCompleteView && step === 0 ? (
        <>
          <MatrixView table={DISCOVERY_TABLE} />
          <IlaChoiceList
            label="Baris yang tidak pas"
            options={DISCOVERY_OPTIONS}
            selectedId={s1Choice}
            status={s1Status}
            onSelect={setS1Choice}
          />
        </>
      ) : null}

      {!isCompleteView && step === 1 ? (
        <MatrixSpotter
          config={RECIPIENT_MATRIX}
          state={s2State}
          onSelectCell={(cell) =>
            setS2State((prev) => ({ ...prev, selected: cell }))
          }
        />
      ) : null}

      {!isCompleteView && step === 2 ? (
        <div className="ila21-card">
          <div className="ila21-balance-rows">
            {BALANCE_STEPPER_CONFIG.fixedRows.map((row, idx) => (
              <div key={row.id} className="ila21-balance-row">
                <div className="ila21-balance-label-group">
                  <span
                    className={`ila21-swatch ${idx === 0 ? "ila21-swatch--sangir" : "ila21-swatch--sungai"}`}
                    aria-hidden="true"
                  />
                  <span className="ila21-balance-name">{row.label}</span>
                </div>
                <span className="ila21-balance-fixed">
                  {formatIdNumber(row.value)} {BALANCE_STEPPER_CONFIG.unit}
                </span>
              </div>
            ))}

            <div
              className={`ila21-balance-row ${
                s3State.status === "wrong"
                  ? "ila21-balance-row--wrong"
                  : s3State.status === "right"
                    ? "ila21-balance-row--right"
                    : "ila21-balance-row--active"
              }`}
            >
              <div className="ila21-balance-label-group">
                <span
                  className={`ila21-swatch ${s3IsMatched ? "ila21-swatch--matched" : "ila21-swatch--pauh"}`}
                  aria-hidden="true"
                />
                <span className="ila21-balance-name">{BALANCE_STEPPER_CONFIG.adjustableLabel}</span>
              </div>

              <div className="ila21-stepper">
                <button
                  type="button"
                  className="ila21-step-btn"
                  aria-label="Kurangi paket Pauh Duo"
                  disabled={
                    s3State.status !== "idle" ||
                    s3State.value <= BALANCE_STEPPER_CONFIG.min
                  }
                  onClick={() =>
                    setS3State((prev) => ({
                      ...prev,
                      value: stepBalanceValue(prev.value, -1),
                    }))
                  }
                >
                  −
                </button>
                <span className="ila21-step-value" aria-live="polite">
                  {formatIdNumber(s3State.value)}
                </span>
                <button
                  type="button"
                  className="ila21-step-btn"
                  aria-label="Tambah paket Pauh Duo"
                  disabled={
                    s3State.status !== "idle" ||
                    s3State.value >= BALANCE_STEPPER_CONFIG.max
                  }
                  onClick={() =>
                    setS3State((prev) => ({
                      ...prev,
                      value: stepBalanceValue(prev.value, 1),
                    }))
                  }
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="ila21-bar-panel">
            <div className="ila21-bar-header">
              <span className="ila21-bar-title">
                {s3Revealed ? "Rencana dibandingkan kuota" : "Kuota yang tersedia"}
              </span>
              <span
                className={`ila21-bar-total ${s3IsMatched ? "ila21-bar-total--matched" : ""}`}
                aria-live="polite"
              >
                {s3Revealed
                  ? `${formatIdNumber(s3Total)} / ${formatIdNumber(BALANCE_STEPPER_CONFIG.targetTotal)} ${BALANCE_STEPPER_CONFIG.unit}`
                  : `? / ${formatIdNumber(BALANCE_STEPPER_CONFIG.targetTotal)} ${BALANCE_STEPPER_CONFIG.unit}`}
              </span>
            </div>
            <BalanceBarSvg
              value={s3State.value}
              isMatched={s3IsMatched}
              revealed={s3Revealed}
              prefersReduced={prefersReduced}
            />
          </div>
        </div>
      ) : null}

      {!isCompleteView && step === 3 ? (
        <MatrixSpotter
          config={HARVEST_MATRIX}
          state={s4State}
          onSelectCell={(cell) =>
            setS4State((prev) => ({ ...prev, selected: cell }))
          }
        />
      ) : null}

      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Konsistensi di dalam satu tabel"
          visual={<ConsistencySummaryArt />}
          ruleText="Jumlahkan mendatar dan menurun sebelum tabel dikirim. Kalau tidak pas, sumber data yang menentukan angka yang benar."
          conceptNote="Kamu memeriksa baris, rincian, dan total di rekap. Tabel yang hitungannya pas tetap perlu dicocokkan dengan sumbernya."
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}
    </IlaShell>
  );
}
