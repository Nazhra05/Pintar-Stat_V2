"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { IlaNumberAnswer, type AnswerStatus } from "@/components/langkah/ila/ila-answer";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  ANNUAL_SCALE_RECAP,
  ANNUAL_SCALE_TOTAL,
  CORRECT_SCALE_CHOICE,
  EMPTY_RECAP_INPUT,
  FERTILIZER_REQUESTS,
  GROUPING_SLIPS,
  IRRIGATION_REPORTS,
  KECAMATAN_LIST,
  LESSON_ID,
  SCALE_CHOICES,
  SCALE_WHY_RIGHT,
  SCALE_WHY_WRONG,
  TOTAL_INTERACTIVE_STEPS,
  TRANSFER_MAX_COUNT,
  TRANSFER_MIN_COUNT,
  TRANSFER_WHY_RIGHT,
  applyGroupingChoice,
  buildGroupingWhyText,
  evaluateScaleChoice,
  evaluateTransferCount,
  getInitialGroupingState,
  getKecamatanLabel,
  getRecapWhy,
  getTransferWrongWhy,
  isRecapRight,
  type GroupingState,
  type KecamatanId,
  type RecapInput,
  type ScaleChoiceId,
} from "@/domain/learning/kelas-0-2";
import "./langkah-0-2.css";

interface Langkah02Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

interface GroupingFeedbackState {
  readonly outcome: "right" | "wrong";
  readonly targetId: KecamatanId;
  readonly showWhy: boolean;
  readonly whyText: string;
}

interface ExplicitFeedbackState {
  readonly outcome: "right" | "wrong";
  readonly showWhy: boolean;
  readonly locked: boolean;
}

const MAX_IRRIGATION_BAR_COUNT = 2;
const MAX_ANNUAL_BAR_COUNT = 195;

function FunnelSummarySvg() {
  return (
    <svg
      viewBox="0 0 440 164"
      className="ila02-summary-svg"
      role="img"
      aria-label="Corong vertikal yang meringkas 360 catatan mentah menjadi 3 batang rekap 195, 102, dan 63"
    >
      {/* Subtle dashed orbital arc */}
      <path
        d="M 88 94 A 132 58 0 0 1 352 94"
        fill="none"
        stroke="#bae6fd"
        strokeWidth="1.6"
        strokeDasharray="5 6"
        strokeLinecap="round"
      />
      <path
        d="M 118 118 A 104 42 0 0 0 322 118"
        fill="none"
        stroke="#dce5ee"
        strokeWidth="1.4"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />

      {/* Scattered raw record slips at the top */}
      <g>
        <g transform="translate(132 10) rotate(-14)">
          <rect x="2" y="2" width="38" height="20" rx="4" fill="#dce5ee" />
          <rect
            x="0"
            y="0"
            width="38"
            height="20"
            rx="4"
            fill="#ffffff"
            stroke="#0e1a2b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line
            x1="7"
            y1="7"
            x2="26"
            y2="7"
            stroke="#009fe3"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="7"
            y1="13"
            x2="19"
            y2="13"
            stroke="#7b8ca0"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>

        <g transform="translate(184 6) rotate(4)">
          <rect x="2" y="2" width="42" height="21" rx="4" fill="#dce5ee" />
          <rect
            x="0"
            y="0"
            width="42"
            height="21"
            rx="4"
            fill="#fffbeb"
            stroke="#0e1a2b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line
            x1="8"
            y1="7.5"
            x2="30"
            y2="7.5"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="8"
            y1="13.5"
            x2="22"
            y2="13.5"
            stroke="#b45309"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        <g transform="translate(238 14) rotate(11)">
          <rect x="2" y="2" width="38" height="20" rx="4" fill="#dce5ee" />
          <rect
            x="0"
            y="0"
            width="38"
            height="20"
            rx="4"
            fill="#ffffff"
            stroke="#0e1a2b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line
            x1="7"
            y1="7"
            x2="28"
            y2="7"
            stroke="#009fe3"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="7"
            y1="13"
            x2="18"
            y2="13"
            stroke="#7b8ca0"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>

        <g transform="translate(284 22) rotate(22)">
          <rect x="2" y="2" width="30" height="16" rx="4" fill="#dce5ee" />
          <rect
            x="0"
            y="0"
            width="30"
            height="16"
            rx="4"
            fill="#ebf8fe"
            stroke="#0e1a2b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line
            x1="6"
            y1="8"
            x2="21"
            y2="8"
            stroke="#0073a8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>

        <g transform="translate(158 28) rotate(-5)">
          <rect x="2" y="2" width="32" height="14" rx="3" fill="#dce5ee" />
          <rect
            x="0"
            y="0"
            width="32"
            height="14"
            rx="3"
            fill="#ebf8fe"
            stroke="#0e1a2b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line
            x1="6"
            y1="7"
            x2="22"
            y2="7"
            stroke="#0073a8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Subtle guide ticks entering funnel */}
      <line
        x1="220"
        y1="34"
        x2="220"
        y2="46"
        stroke="#0e1a2b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="145"
        y1="37"
        x2="152"
        y2="46"
        stroke="#009fe3"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="295"
        y1="37"
        x2="288"
        y2="46"
        stroke="#f59e0b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Hard-offset depth + Sky Azure trapezoidal compression lens */}
      <polygon
        points="118,54 328,54 276,92 170,92"
        fill="#005a85"
        opacity="0.18"
      />
      <polygon
        points="114,50 326,50 272,88 168,88"
        fill="#ebf8fe"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line
        x1="126"
        y1="57"
        x2="314"
        y2="57"
        stroke="#009fe3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x="220"
        y="76"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="14.5"
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        360 catatan
      </text>

      {/* Vertical downward flow chevron */}
      <path
        d="M 213 95 L 220 102 L 227 95"
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Bottom 3 compact vertical bars */}
      <g>
        {/* Bar 1: 195 */}
        <rect x="150" y="112" width="40" height="32" rx="5" fill="#0e1a2b" opacity="0.1" />
        <rect
          x="146"
          y="108"
          width="40"
          height="36"
          rx="5"
          fill="#009fe3"
          stroke="#0e1a2b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line
          x1="154"
          y1="115"
          x2="178"
          y2="115"
          stroke="#f59e0b"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Bar 2: 102 */}
        <rect x="204" y="128" width="40" height="16" rx="5" fill="#0e1a2b" opacity="0.1" />
        <rect
          x="200"
          y="125"
          width="40"
          height="19"
          rx="5"
          fill="#bae6fd"
          stroke="#0e1a2b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Bar 3: 63 */}
        <rect x="258" y="135" width="40" height="9" rx="4" fill="#0e1a2b" opacity="0.1" />
        <rect
          x="254"
          y="132"
          width="40"
          height="12"
          rx="4"
          fill="#ebf8fe"
          stroke="#0e1a2b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>

      {/* Crisp baseline */}
      <line
        x1="126"
        y1="144"
        x2="314"
        y2="144"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Numeric values */}
      <text
        x="166"
        y="159"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="12.5"
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        195
      </text>
      <text
        x="220"
        y="159"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="12.5"
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        102
      </text>
      <text
        x="274"
        y="159"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="12.5"
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        63
      </text>
    </svg>
  );
}

function PaperStackSvg() {
  return (
    <svg
      width="84"
      height="74"
      viewBox="0 0 84 74"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="16"
        y="12"
        width="54"
        height="48"
        rx="8"
        fill="#eef3f8"
        stroke="#0e1a2b"
        strokeWidth="1.8"
      />
      <rect
        x="11"
        y="18"
        width="54"
        height="46"
        rx="8"
        fill="#ebf8fe"
        stroke="#0e1a2b"
        strokeWidth="1.8"
      />
      <rect
        x="6"
        y="24"
        width="54"
        height="44"
        rx="8"
        fill="#ffffff"
        stroke="#0e1a2b"
        strokeWidth="1.8"
      />
      <line
        x1="15"
        y1="36"
        x2="48"
        y2="36"
        stroke="#009fe3"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <line
        x1="15"
        y1="46"
        x2="42"
        y2="46"
        stroke="#7b8ca0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="15"
        y1="54"
        x2="34"
        y2="54"
        stroke="#f59e0b"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GripIcon() {
  return (
    <svg width="14" height="18" viewBox="0 0 14 18" fill="none" aria-hidden="true">
      <circle cx="4" cy="4" r="1.4" fill="currentColor" />
      <circle cx="10" cy="4" r="1.4" fill="currentColor" />
      <circle cx="4" cy="9" r="1.4" fill="currentColor" />
      <circle cx="10" cy="9" r="1.4" fill="currentColor" />
      <circle cx="4" cy="14" r="1.4" fill="currentColor" />
      <circle cx="10" cy="14" r="1.4" fill="currentColor" />
    </svg>
  );
}

function TickIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.5L6.5 11.5L12.5 5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Langkah02({ title, nextHref, nextLabel }: Langkah02Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence(
    LESSON_ID,
    TOTAL_INTERACTIVE_STEPS
  );
  const [showSummary, setShowSummary] = useState(false);

  // Screen 1: open_discovery prediction
  const [prediction, setPrediction] = useState<KecamatanId | null>(null);

  // Screen 2: direct_instant live tap-to-bar grouping
  const [grouping, setGrouping] = useState<GroupingState>(() => getInitialGroupingState());
  const [groupingFeedback, setGroupingFeedback] = useState<GroupingFeedbackState | null>(null);
  const [hoveredBucket, setHoveredBucket] = useState<KecamatanId | null>(null);
  const [flashBucket, setFlashBucket] = useState<{
    readonly id: KecamatanId;
    readonly tone: "right" | "wrong";
  } | null>(null);
  const bucketRefs = useRef<Partial<Record<KecamatanId, HTMLButtonElement | null>>>({});
  const flashTimerRef = useRef<number | null>(null);

  const [recapInput, setRecapInput] = useState<RecapInput>(EMPTY_RECAP_INPUT);
  const [recapStatus, setRecapStatus] = useState<AnswerStatus>("idle");

  // Screen 3: explicit_commit scale compression
  const [scaleChoice, setScaleChoice] = useState<ScaleChoiceId | null>(null);
  const [scaleAttempts, setScaleAttempts] = useState(0);
  const [scaleFeedback, setScaleFeedback] = useState<ExplicitFeedbackState | null>(null);

  // Screen 4: explicit_commit transfer (agriculture aid)
  const [markedRows, setMarkedRows] = useState<Readonly<Record<string, boolean>>>({});
  const [transferCount, setTransferCount] = useState(0);
  const [transferAttempts, setTransferAttempts] = useState(0);
  const [transferFeedback, setTransferFeedback] = useState<ExplicitFeedbackState | null>(null);

  // Summary persistence
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savedOnceRef = useRef(false);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!showSummary || savedOnceRef.current) return;
    savedOnceRef.current = true;
    let active = true;

    completeLangkah(0, 2)
      .then(() => {
        if (active) setSaveState("saved");
      })
      .catch(() => {
        if (active) setSaveState("error");
      });

    return () => {
      active = false;
    };
  }, [showSummary]);

  const handleRetrySave = () => {
    setSaveState("saving");
    completeLangkah(0, 2)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  };

  const triggerBucketFlash = (id: KecamatanId, tone: "right" | "wrong") => {
    setFlashBucket({ id, tone });
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setFlashBucket(null);
      flashTimerRef.current = null;
    }, 520);
  };

  const handleGroupAttempt = (targetId: KecamatanId) => {
    const result = applyGroupingChoice(grouping, targetId);
    if (result.outcome === "idle") return;

    setGrouping(result.state);
    triggerBucketFlash(targetId, result.outcome);
    setGroupingFeedback({
      outcome: result.outcome,
      targetId,
      showWhy: result.showWhy,
      whyText: buildGroupingWhyText(result.outcome, targetId),
    });
  };

  const detectBucketAtPoint = (point: { x: number; y: number }): KecamatanId | null => {
    for (const option of KECAMATAN_LIST) {
      const el = bucketRefs.current[option.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        point.x >= rect.left - 8 &&
        point.x <= rect.right + 8 &&
        point.y >= rect.top - 8 &&
        point.y <= rect.bottom + 8
      ) {
        return option.id;
      }
    }
    return null;
  };

  const handleSlipDrag = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setHoveredBucket(detectBucketAtPoint(info.point));
  };

  const handleSlipDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const targetId = detectBucketAtPoint(info.point);
    setHoveredBucket(null);
    if (targetId) {
      handleGroupAttempt(targetId);
    }
  };

  const handleRecapCheckOrRetry = () => {
    if (recapStatus === "right") {
      setStep(2);
      return;
    }
    if (recapStatus === "wrong") {
      setRecapStatus("idle");
      return;
    }
    setRecapStatus(isRecapRight(recapInput) ? "right" : "wrong");
  };

  const handleScaleCheckOrRetry = () => {
    if (scaleFeedback?.outcome === "right") {
      setStep(3);
      return;
    }
    if (scaleFeedback?.outcome === "wrong") {
      setScaleFeedback(null);
      setScaleChoice(null);
      return;
    }
    if (!scaleChoice) return;

    const evaluated = evaluateScaleChoice(scaleChoice, scaleAttempts);
    setScaleAttempts(evaluated.wrongAttempts);
    setScaleFeedback({
      outcome: evaluated.correct ? "right" : "wrong",
      showWhy: evaluated.showWhy,
      locked: evaluated.locked,
    });
  };

  const handleTransferCheckOrRetry = () => {
    if (transferFeedback?.outcome === "right") {
      clearStep();
      setShowSummary(true);
      return;
    }
    if (transferFeedback?.outcome === "wrong") {
      setTransferFeedback(null);
      return;
    }

    const evaluated = evaluateTransferCount(transferCount, transferAttempts);
    setTransferAttempts(evaluated.wrongAttempts);
    setTransferFeedback({
      outcome: evaluated.correct ? "right" : "wrong",
      showWhy: evaluated.showWhy,
      locked: evaluated.locked,
    });
  };

  const handleBack = () => {
    if (step <= 0) return;
    setStep(step - 1);
  };

  const handleReplay = () => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    savedOnceRef.current = false;
    setSaveState("idle");
    setShowSummary(false);
    setPrediction(null);
    setGrouping(getInitialGroupingState());
    setGroupingFeedback(null);
    setHoveredBucket(null);
    setFlashBucket(null);
    setRecapInput(EMPTY_RECAP_INPUT);
    setRecapStatus("idle");
    setScaleChoice(null);
    setScaleAttempts(0);
    setScaleFeedback(null);
    setMarkedRows({});
    setTransferCount(0);
    setTransferAttempts(0);
    setTransferFeedback(null);
    clearStep();
  };

  const activeSlip =
    grouping.currentIndex < GROUPING_SLIPS.length
      ? GROUPING_SLIPS[grouping.currentIndex]
      : null;
  const remainingSlips = Math.max(0, GROUPING_SLIPS.length - grouping.currentIndex);

  let prompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (!showSummary) {
    if (step === 0) {
      prompt =
        "Dari daftar laporan masuk ini, kecamatan mana yang paling banyak melapor hari ini? Tebak dulu.";
      primaryLabel = "Lanjut";
      primaryDisabled = prediction === null;
      onPrimary = () => {
        setStep(1);
      };
      if (prediction !== null) {
        feedback = {
          kind: "info",
          label: `Tebakanmu (${getKecamatanLabel(prediction)}) dicatat. Kita buktikan dengan mengelompokkan semua catatan.`,
        };
      }
    } else if (step === 1) {
      if (!grouping.completed) {
        prompt = "Kelompokkan empat laporan ini ke kecamatan yang sesuai.";
        primaryDisabled = true;
        if (groupingFeedback) {
          feedback = {
            kind: groupingFeedback.outcome,
            label: groupingFeedback.outcome === "right" ? "Tepat!" : "Belum tepat.",
            showWhy: groupingFeedback.showWhy,
            whyText: groupingFeedback.whyText,
          };
        }
      } else {
        prompt = "Sekarang isi rekap untuk semua laporan hari ini.";
        primaryLabel =
          recapStatus === "right" ? "Lanjut" : recapStatus === "wrong" ? "Coba lagi" : "Periksa";
        primaryDisabled =
          recapStatus === "idle" && Object.values(recapInput).some((value) => !value.trim());
        if (recapStatus !== "idle") {
          feedback = {
            kind: recapStatus,
            label: recapStatus === "right" ? "Tepat!" : "Belum tepat.",
            showWhy: true,
            whyText: getRecapWhy(recapInput, prediction),
          };
        }
        onPrimary = handleRecapCheckOrRetry;
      }
    } else if (step === 2) {
      prompt =
        "Dalam setahun, laporan masuk bisa mencapai 360 catatan dari 3 kecamatan tadi. Jika diolah menjadi rekap per kecamatan, tabel rekapnya terdiri dari berapa baris?";
      if (scaleFeedback?.outcome === "right") {
        primaryLabel = "Lanjut";
        feedback = {
          kind: "right",
          label: "Tepat!",
          showWhy: true,
          whyText: SCALE_WHY_RIGHT,
        };
      } else if (scaleFeedback?.outcome === "wrong") {
        primaryLabel = "Coba lagi";
        feedback = {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: scaleFeedback.showWhy,
          whyText: SCALE_WHY_WRONG,
        };
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = scaleChoice === null;
      }
      onPrimary = handleScaleCheckOrRetry;
    } else {
      prompt =
        "Kasus baru dari pengajuan bantuan pupuk. Berapa pengajuan yang berasal dari Pauh Duo?";
      if (transferFeedback?.outcome === "right") {
        primaryLabel = "Lihat ringkasan";
        feedback = {
          kind: "right",
          label: "Tepat!",
          showWhy: true,
          whyText: TRANSFER_WHY_RIGHT,
        };
      } else if (transferFeedback?.outcome === "wrong") {
        primaryLabel = "Coba lagi";
        feedback = {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: transferFeedback.showWhy,
          whyText: getTransferWrongWhy(transferCount),
        };
      } else {
        primaryLabel = "Periksa";
      }
      onPrimary = handleTransferCheckOrRetry;
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={showSummary ? TOTAL_INTERACTIVE_STEPS : step}
      totalSteps={TOTAL_INTERACTIVE_STEPS}
      isCompleteView={showSummary}
      prompt={prompt}
      canGoBack={!showSummary && step > 0}
      onBack={handleBack}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {showSummary ? (
        <IlaSummaryCard
          conceptTitle="Pengolahan Data"
          visual={<FunnelSummarySvg />}
          ruleText="Pengolahan data meringkas banyak catatan mentah per kelompok menjadi angka statistik."
          conceptNote="Tadi kamu mengelompokkan laporan irigasi dan mengisi rekapnya, melihat 360 catatan diringkas menjadi 3 baris rekap, dan menghitung pengajuan pupuk untuk Pauh Duo. Itulah pengolahan data menjadi statistik yang siap dibaca."
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!showSummary && step === 0 ? (
        <div className="ila02-stack">
          <section className="ila02-card" aria-label="Laporan kerusakan irigasi masuk hari ini">
            <h2 className="ila02-card-title">Laporan kerusakan irigasi masuk hari ini</h2>
            <ul className="ila02-intake-list">
              {IRRIGATION_REPORTS.map((record) => (
                <li key={record.id} className="ila02-intake-row">
                  <span className="ila02-intake-item">{record.item}</span>
                  <span className="ila02-tag">{getKecamatanLabel(record.kecamatanId)}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="ila02-choice-grid" role="group" aria-label="Pilih tebakan kecamatan">
            {KECAMATAN_LIST.map((option) => {
              const selected = prediction === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPrediction(option.id)}
                  className={`ila02-choice-btn ${selected ? "ila02-choice-btn--selected" : ""}`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!showSummary && step === 1 && grouping.completed ? (
        <div className="ila02-stack">
          <section className="ila02-card" aria-label="Laporan kerusakan irigasi masuk hari ini">
            <h2 className="ila02-card-title">Laporan kerusakan irigasi masuk hari ini</h2>
            <ul className="ila02-intake-list">
              {IRRIGATION_REPORTS.map((record) => (
                <li key={record.id} className="ila02-intake-row">
                  <span className="ila02-intake-item">{record.item}</span>
                  <span className="ila02-tag">{getKecamatanLabel(record.kecamatanId)}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="ila02-card ila02-recap-rows" aria-label="Rekap per kecamatan">
            {KECAMATAN_LIST.map((option) => (
              <IlaNumberAnswer
                key={option.id}
                id={`l02-recap-${option.id}`}
                label={`Jumlah laporan ${option.label}`}
                unit="laporan"
                value={recapInput[option.id]}
                status={recapStatus}
                onChange={(value) => setRecapInput({ ...recapInput, [option.id]: value })}
              />
            ))}
          </section>
        </div>
      ) : null}

      {!showSummary && step === 1 && !grouping.completed ? (
        <div className="ila02-stack">
          <section className="ila02-card" aria-label="Kartu laporan masuk">
            <div className="ila02-slip-header">
              <h2 className="ila02-card-title" style={{ margin: 0 }}>
                Masih {remainingSlips} laporan untuk dikelompokkan
              </h2>
            </div>

            <div className="ila02-deck-stage">
              {activeSlip && remainingSlips > 2 ? (
                <div className="ila02-slip-ghost ila02-slip-ghost--back" aria-hidden="true" />
              ) : null}
              {activeSlip && remainingSlips > 1 ? (
                <div className="ila02-slip-ghost" aria-hidden="true" />
              ) : null}

              <AnimatePresence mode="wait" initial={false}>
                {activeSlip ? (
                  <motion.div
                    key={activeSlip.id}
                    drag
                    dragSnapToOrigin
                    dragElastic={0.18}
                    dragMomentum={false}
                    onDrag={handleSlipDrag}
                    onDragEnd={handleSlipDragEnd}
                    whileDrag={prefersReduced ? undefined : { scale: 1.02 }}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
                    transition={resolveMotionTransition("springSnappy", prefersReduced)}
                    className={`ila02-slip-card ${
                      flashBucket?.tone === "wrong" ? "ila02-slip-card--wrong" : ""
                    }`}
                  >
                    <div className="ila02-slip-main">
                      <span className="ila02-grip" aria-hidden="true">
                        <GripIcon />
                      </span>
                      <div className="ila02-slip-body">
                        <span className="ila02-slip-text">{activeSlip.item}</span>
                        <span className="ila02-slip-meta">
                          Kecamatan: {getKecamatanLabel(activeSlip.kecamatanId)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </section>

          <section className="ila02-card" aria-label="Rekap per kecamatan">
            <h2 className="ila02-card-title">Ketuk atau geser catatan ke kecamatan</h2>
            <div className="ila02-buckets">
              {KECAMATAN_LIST.map((option) => {
                const count = grouping.counts[option.id];
                const ratio = count / MAX_IRRIGATION_BAR_COUNT;
                const isHover = hoveredBucket === option.id;
                const isRightFlash =
                  flashBucket?.id === option.id && flashBucket.tone === "right";
                const isWrongFlash =
                  flashBucket?.id === option.id && flashBucket.tone === "wrong";

                const bucketClasses = [
                  "ila02-bucket",
                  isHover ? "ila02-bucket--hover" : "",
                  isRightFlash ? "ila02-bucket--right" : "",
                  isWrongFlash ? "ila02-bucket--wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={option.id}
                    ref={(el) => {
                      bucketRefs.current[option.id] = el;
                    }}
                    type="button"
                    onClick={() => handleGroupAttempt(option.id)}
                    className={bucketClasses}
                    aria-label={`${option.label}, ${count} laporan`}
                  >
                    <div className="ila02-bucket-top">
                      <span className="ila02-bucket-name">{option.label}</span>
                      <span className="ila02-bucket-count">{count}</span>
                    </div>
                    <div className="ila02-bar-track" aria-hidden="true">
                      <svg
                        className="ila02-bar-svg"
                        viewBox="0 0 100 12"
                        preserveAspectRatio="none"
                        width="100%"
                        height="12"
                      >
                        <motion.rect
                          x="0"
                          y="0"
                          width="100"
                          height="12"
                          fill="#009fe3"
                          initial={false}
                          animate={{ scaleX: ratio }}
                          style={{ originX: 0 }}
                          transition={resolveMotionTransition("springSnappy", prefersReduced)}
                        />
                      </svg>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}

      {!showSummary && step === 2 ? (
        <div className="ila02-stack">
          <section className="ila02-card" aria-label="Ringkasan laporan setahun">
            <AnimatePresence mode="wait" initial={false}>
              {scaleFeedback?.outcome === "right" ? (
                <motion.div
                  key="scale-recap"
                  className="ila02-scale-stage"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={resolveMotionTransition("springLayout", prefersReduced)}
                >
                  <p className="ila02-recap-caption">
                    {ANNUAL_SCALE_TOTAL} catatan diringkas menjadi 3 baris.
                  </p>
                  <div className="ila02-recap-rows">
                    {ANNUAL_SCALE_RECAP.map((row) => (
                      <div key={row.id} className="ila02-recap-row">
                        <div className="ila02-bucket-top">
                          <span className="ila02-bucket-name">{row.label}</span>
                          <span className="ila02-bucket-count">{row.count}</span>
                        </div>
                        <div className="ila02-bar-track" aria-hidden="true">
                          <svg
                            className="ila02-bar-svg"
                            viewBox="0 0 100 12"
                            preserveAspectRatio="none"
                            width="100%"
                            height="12"
                          >
                            <motion.rect
                              x="0"
                              y="0"
                              width="100"
                              height="12"
                              fill="#009fe3"
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: row.count / MAX_ANNUAL_BAR_COUNT }}
                              style={{ originX: 0 }}
                              transition={resolveMotionTransition("springLayout", prefersReduced)}
                            />
                          </svg>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="scale-raw"
                  className="ila02-scale-preview"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={resolveMotionTransition("springLayout", prefersReduced)}
                >
                  <PaperStackSvg />
                  <div>
                    <p className="ila02-scale-big">{ANNUAL_SCALE_TOTAL} catatan</p>
                    <p className="ila02-scale-sub">
                      Laporan masuk setahun dari Sangir, Sungai Pagu, dan Pauh Duo.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <div
            className="ila02-choice-grid ila02-choice-grid--stacked"
            role="group"
            aria-label="Pilih jumlah baris tabel rekap"
          >
            {SCALE_CHOICES.map((choice) => {
              const selected = scaleChoice === choice.id;
              const isLocked = Boolean(scaleFeedback?.locked);
              const isRight =
                scaleFeedback?.outcome === "right" && choice.id === CORRECT_SCALE_CHOICE;
              const isWrong = scaleFeedback?.outcome === "wrong" && selected;

              const classes = [
                "ila02-choice-btn",
                selected && !scaleFeedback ? "ila02-choice-btn--selected" : "",
                isRight ? "ila02-choice-btn--right" : "",
                isWrong ? "ila02-choice-btn--wrong" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isLocked}
                  aria-pressed={selected}
                  onClick={() => setScaleChoice(choice.id)}
                  className={classes}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!showSummary && step === 3 ? (
        <div className="ila02-stack">
          <section className="ila02-card" aria-label="Pengajuan bantuan pupuk minggu ini">
            <h2 className="ila02-card-title">Pengajuan bantuan pupuk minggu ini</h2>
            <p className="ila02-scratch-hint">
              Boleh tandai baris Pauh Duo sebagai alat bantu hitung (opsional), lalu atur jumlahnya di bawah.
            </p>
            <div className="ila02-scratch-list">
              {FERTILIZER_REQUESTS.map((record) => {
                const marked = Boolean(markedRows[record.id]);
                return (
                  <button
                    key={record.id}
                    type="button"
                    disabled={Boolean(transferFeedback?.locked)}
                    aria-pressed={marked}
                    onClick={() =>
                      setMarkedRows((prev) => ({ ...prev, [record.id]: !prev[record.id] }))
                    }
                    className={`ila02-scratch-row ${marked ? "ila02-scratch-row--marked" : ""}`}
                  >
                    <span className="ila02-check-box" aria-hidden="true">
                      {marked ? <TickIcon /> : null}
                    </span>
                    <span className="ila02-scratch-item">{record.item}</span>
                    <span className="ila02-tag">{getKecamatanLabel(record.kecamatanId)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="ila02-card" aria-label="Atur jumlah pengajuan Pauh Duo">
            <div className="ila02-stepper-panel">
              <span className="ila02-stepper-label">Jumlah pengajuan Pauh Duo</span>
              <div className="ila02-stepper">
                <button
                  type="button"
                  className="ila02-stepper-btn"
                  aria-label="Kurangi jumlah"
                  disabled={Boolean(transferFeedback?.locked) || transferCount <= TRANSFER_MIN_COUNT}
                  onClick={() =>
                    setTransferCount((value) => Math.max(TRANSFER_MIN_COUNT, value - 1))
                  }
                >
                  -
                </button>
                <span
                  className={`ila02-stepper-value ${
                    transferFeedback?.outcome === "wrong"
                      ? "ila02-stepper-value--wrong"
                      : transferFeedback?.outcome === "right"
                        ? "ila02-stepper-value--right"
                        : ""
                  }`}
                  aria-live="polite"
                >
                  {transferCount}
                </span>
                <button
                  type="button"
                  className="ila02-stepper-btn"
                  aria-label="Tambah jumlah"
                  disabled={Boolean(transferFeedback?.locked) || transferCount >= TRANSFER_MAX_COUNT}
                  onClick={() =>
                    setTransferCount((value) => Math.min(TRANSFER_MAX_COUNT, value + 1))
                  }
                >
                  +
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </IlaShell>
  );
}
