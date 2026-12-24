"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { IlaNumberAnswer, type AnswerStatus } from "@/components/langkah/ila/ila-answer";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  DISCOVERY_CHOICES,
  DISCOVERY_ROWS,
  FINAL_HEADERS,
  FINAL_PICK_PROMPT,
  FINAL_REPAIR_PROMPT,
  FINAL_ROWS,
  FINAL_TABLE_NOTE,
  MEAN_BEAM_AXIS_MAX,
  MEAN_CHOICES,
  MEAN_CORRECT_ID,
  MEAN_RIGHT_WHY,
  MEAN_ROWS,
  MEAN_ZERO_FILLED_VALUE,
  TOTAL_LESSON_STEPS,
  TRANSFER_BRIEF_ROWS,
  TRANSFER_CORRECT_ID,
  TRANSFER_OPTIONS,
  TRANSFER_RIGHT_WHY,
  TRIAGE_CARDS,
  attemptTriagePlacement,
  commitDiscoveryGate,
  commitExplicitAnswer,
  computeReportedAverage,
  createInitialDiscoveryGateState,
  createInitialExplicitCommitState,
  createInitialTriageState,
  evaluateDiscoveryChoice,
  evaluateFinalPick,
  evaluateFinalRepair,
  getMeanBeamState,
  getMeanWrongWhy,
  getTransferWrongWhy,
  isTriageComplete,
  retryExplicitCommit,
  selectDiscoveryGateChoice,
  selectExplicitOption,
  type DiscoveryGateState,
  type ExplicitCommitPhase,
  type ExplicitCommitState,
  type TriageBucket,
  type TriageCard,
  type TriageState,
} from "@/domain/learning/kelas-1-4";
import { practiceOrder, requeueFirst, seededRandom, shuffled } from "@/domain/learning/practice-queue";
import "./langkah-1-4.css";

interface Langkah14Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const BEAM_MIN_X = 38;
const BEAM_MAX_X = 342;

function valueToBeamX(value: number): number {
  return BEAM_MIN_X + (value / MEAN_BEAM_AXIS_MAX) * (BEAM_MAX_X - BEAM_MIN_X);
}

function SummaryArtwork() {
  return (
    <svg
      viewBox="0 0 440 164"
      width="100%"
      role="img"
      aria-label="Dua ubin miring: angka 0 solid untuk unit melapor nol dan bingkai kosong putus-putus untuk unit belum lapor, seimbang di atas balok rata-rata 3 dari 4 unit"
    >
      {/* Subtle orbital notebook accents */}
      <circle cx="62" cy="40" r="14" fill="#ebf8fe" stroke="#bae6fd" strokeWidth="1.5" />
      <circle cx="382" cy="36" r="5" fill="#f59e0b" />
      <circle cx="394" cy="50" r="3" fill="#009fe3" />
      <path
        d="M84 128 C 120 144, 320 144, 356 128"
        fill="none"
        stroke="#bae6fd"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="4 6"
      />

      {/* Left tilted solid Sky Azure tile: 0 (Melapor nol) */}
      <g transform="translate(136 56) rotate(-6)">
        <rect
          x="-46"
          y="-38"
          width="96"
          height="78"
          rx="14"
          fill="#0e1a2b"
          opacity="0.16"
        />
        <rect
          x="-50"
          y="-42"
          width="96"
          height="78"
          rx="14"
          fill="#009fe3"
          stroke="#0e1a2b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <text
          x="-2"
          y="6"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="36"
          fontWeight="800"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          0
        </text>
        <rect
          x="-40"
          y="14"
          width="76"
          height="16"
          rx="8"
          fill="#ffffff"
          stroke="#0e1a2b"
          strokeWidth="1.2"
        />
        <text
          x="-2"
          y="25.5"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="9.5"
          fontWeight="700"
        >
          Melapor nol
        </text>
      </g>

      {/* Right tilted dashed empty frame (Belum lapor) */}
      <g transform="translate(304 56) rotate(6)">
        <rect
          x="-46"
          y="-38"
          width="96"
          height="78"
          rx="14"
          fill="#f59e0b"
          opacity="0.18"
        />
        <rect
          x="-50"
          y="-42"
          width="96"
          height="78"
          rx="14"
          fill="#ffffff"
          stroke="#0e1a2b"
          strokeWidth="1.8"
          strokeDasharray="6 5"
          strokeLinejoin="round"
        />
        <rect
          x="-26"
          y="-24"
          width="48"
          height="28"
          rx="7"
          fill="#fffbeb"
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle cx="34" cy="-30" r="4" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.2" />
        <rect
          x="-40"
          y="14"
          width="76"
          height="16"
          rx="8"
          fill="#eef3f8"
          stroke="#0e1a2b"
          strokeWidth="1.2"
        />
        <text
          x="-2"
          y="25.5"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="9.5"
          fontWeight="700"
        >
          Belum lapor
        </text>
      </g>

      {/* Horizontal mean beam supporting the contrast */}
      <g>
        <line
          x1="78"
          y1="112"
          x2="362"
          y2="112"
          stroke="#0e1a2b"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="78" cy="112" r="4" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.6" />
        <circle cx="362" cy="112" r="4" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.6" strokeDasharray="2 2" />

        {/* Subtle tick markers along the beam */}
        <line x1="146" y1="106" x2="146" y2="118" stroke="#0e1a2b" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="220" y1="104" x2="220" y2="116" stroke="#0e1a2b" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="294" y1="106" x2="294" y2="118" stroke="#0e1a2b" strokeWidth="1.6" strokeLinecap="round" />

        {/* Fulcrum triangle */}
        <path
          d="M220 113 L206 132 L234 132 Z"
          fill="#ebf8fe"
          stroke="#0e1a2b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Unit reporting badge */}
        <rect
          x="164"
          y="136"
          width="112"
          height="22"
          rx="11"
          fill="#ebf8fe"
          stroke="#0e1a2b"
          strokeWidth="1.6"
        />
        <text
          x="220"
          y="150.5"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="11"
          fontWeight="700"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          3 dari 4 unit
        </text>
      </g>
    </svg>
  );
}

function MeanBeamVisual({
  phase,
  selectedId,
}: {
  readonly phase: ExplicitCommitPhase;
  readonly selectedId: string | null;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const reportedSummary = useMemo(
    () => computeReportedAverage(MEAN_ROWS.map((row) => row.value)),
    []
  );
  const beamState = getMeanBeamState(phase, selectedId);
  const isRight = phase === "right";
  const fulcrumVal = beamState.fulcrumValue;
  const fulcrumX = fulcrumVal !== null ? valueToBeamX(fulcrumVal) : null;
  const ghostX = valueToBeamX(MEAN_ZERO_FILLED_VALUE);

  const ticks = [0, 5, 10, 15, 20, 25, 30];
  const dataPoints = [
    { label: "Sungai Pagu", value: 8 },
    { label: "Pauh Duo", value: 10 },
    { label: "Sangir", value: 12 },
  ];

  const captionTone =
    beamState.captionTone === "right"
      ? "ila14-beam-caption ila14-beam-caption--right"
      : beamState.captionTone === "amber"
        ? "ila14-beam-caption ila14-beam-caption--amber"
        : "ila14-beam-caption";

  const svgAriaLabel =
    fulcrumVal !== null
      ? `Balok rata-rata menunjukkan posisi ${formatIdNumber(fulcrumVal)} dengan ${reportedSummary.reportedCount} dari ${reportedSummary.totalCount} unit melapor`
      : `Balok rata-rata untuk ${reportedSummary.reportedCount} dari ${reportedSummary.totalCount} unit melapor`;

  return (
    <div className="ila-card ila14-beam-card">
      <div className="ila14-beam-header">
        <p className="ila14-beam-title">Balok rata-rata</p>
        <span className="ila14-tag ila14-tag--brand ila14-metric">
          {reportedSummary.reportedCount} dari {reportedSummary.totalCount} unit melapor
        </span>
      </div>

      <div className="ila14-beam-svg-wrap">
        <svg
          className="ila14-beam-svg"
          viewBox="0 0 380 198"
          role="img"
          aria-label={svgAriaLabel}
        >
          {/* Baseline dots for reporting kecamatan */}
          {dataPoints.map((pt) => {
            const x = valueToBeamX(pt.value);
            return (
              <g key={pt.label}>
                <line
                  x1={x}
                  y1={64}
                  x2={x}
                  y2={104}
                  stroke="#bae6fd"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={x}
                  cy={56}
                  r="8.5"
                  fill="#009fe3"
                  stroke="#0e1a2b"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={59}
                  textAnchor="middle"
                  fill="#0e1a2b"
                  fontSize="8.5"
                  fontWeight="800"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {pt.value}
                </text>
              </g>
            );
          })}

          {/* Horizontal beam track */}
          <line
            x1={BEAM_MIN_X}
            y1={104}
            x2={BEAM_MAX_X}
            y2={104}
            stroke="#0e1a2b"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Neutral evenly-spaced ticks from 0 to 30 */}
          {ticks.map((tick) => {
            const x = valueToBeamX(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={98}
                  x2={x}
                  y2={111}
                  stroke="#0e1a2b"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <text
                  x={x}
                  y={126}
                  textAnchor="middle"
                  fill="#4a5b70"
                  fontSize="11"
                  fontWeight="600"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Ghost dashed marker at 7,5 only after answering right */}
          {isRight ? (
            <g opacity="0.6">
              <path
                d={`M${ghostX} 108 L${ghostX - 6.5} 124 L${ghostX + 6.5} 124 Z`}
                fill="none"
                stroke="#b45309"
                strokeWidth="1.4"
                strokeDasharray="3 2"
              />
              <text
                x={ghostX - 6}
                y={140}
                textAnchor="middle"
                fill="#b45309"
                fontSize="10"
                fontWeight="600"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                7,5
              </text>
            </g>
          ) : null}

          {/* Fulcrum shown only after learner submits Periksa */}
          {fulcrumX !== null && fulcrumVal !== null ? (
            <motion.g
              initial={prefersReduced ? false : { x: fulcrumX, opacity: 0.7 }}
              animate={{ x: fulcrumX, opacity: 1 }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
            >
              <path
                d="M0 107 L-10 130 L10 130 Z"
                fill={isRight ? "#10b981" : "#f59e0b"}
                stroke="#0e1a2b"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <rect
                x="-26"
                y="142"
                width="52"
                height="26"
                rx="10"
                fill={isRight ? "#ecfdf5" : "#fffbeb"}
                stroke={isRight ? "#10b981" : "#f59e0b"}
                strokeWidth="1.8"
              />
              <text
                x="0"
                y="159"
                textAnchor="middle"
                fill={isRight ? "#047857" : "#b45309"}
                fontSize="13"
                fontWeight="800"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatIdNumber(fulcrumVal)}
              </text>
            </motion.g>
          ) : null}
        </svg>
      </div>

      <p className={captionTone}>{beamState.captionText}</p>
    </div>
  );
}

export function Langkah14({ title, nextHref, nextLabel }: Langkah14Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-4", TOTAL_LESSON_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const activeStep = Math.min(step, TOTAL_LESSON_STEPS - 2);

  // Screen 1: open_discovery with explicit Periksa gate
  const [discoveryGate, setDiscoveryGate] = useState<DiscoveryGateState>(
    createInitialDiscoveryGateState
  );
  const discoveryZeroSummary = useMemo(
    () => computeReportedAverage(DISCOVERY_ROWS.map((row) => row.recordedValue)),
    []
  );
  const discoveryReportedSummary = useMemo(
    () =>
      computeReportedAverage(
        DISCOVERY_ROWS.map((row) => (row.didReport ? row.recordedValue : null))
      ),
    []
  );

  // Screen 2: direct_instant triage with requeue on miss
  const [triageQueue, setTriageQueue] = useState<readonly TriageCard[]>(() =>
    practiceOrder([...TRIAGE_CARDS], (card) => card.expected, seededRandom(1402))
  );
  const [triageState, setTriageState] = useState<TriageState>(createInitialTriageState);
  const [triageFeedback, setTriageFeedback] = useState<IlaDockFeedback | null>(null);
  const [hoverBucket, setHoverBucket] = useState<TriageBucket | null>(null);
  const [cardMissFlash, setCardMissFlash] = useState(false);

  // Screen 3: explicit_commit live mean (shuffled choices)
  const meanChoices = useMemo(
    () => shuffled(MEAN_CHOICES, seededRandom(1403 + shuffleSeed)),
    [shuffleSeed]
  );
  const [meanState, setMeanState] = useState<ExplicitCommitState>(createInitialExplicitCommitState);

  // Screen 4: explicit_commit transfer (shuffled options)
  const transferOptions = useMemo(
    () => shuffled(TRANSFER_OPTIONS, seededRandom(1404 + shuffleSeed)),
    [shuffleSeed]
  );
  const [transferState, setTransferState] = useState<ExplicitCommitState>(
    createInitialExplicitCommitState
  );

  // Screen 5: find the faulty cells, then write one repair
  const [finalCells, setFinalCells] = useState<readonly string[]>([]);
  const [finalPickStatus, setFinalPickStatus] = useState<AnswerStatus>("idle");
  const [finalRepair, setFinalRepair] = useState("");
  const [finalRepairStatus, setFinalRepairStatus] = useState<AnswerStatus>("idle");

  // Completion save state
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savedRef = useRef(false);

  // Bucket refs for pointer hit-testing on drag-and-drop
  const nolBucketRef = useRef<HTMLButtonElement | null>(null);
  const kosongBucketRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isCompleteView || savedRef.current) return;
    savedRef.current = true;
    setSaveState("saving");
    completeLangkah(1, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isCompleteView]);

  const handleRetrySave = useCallback(() => {
    setSaveState("saving");
    completeLangkah(1, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, []);

  const goToStep = useCallback(
    (nextStep: number) => {
      setStep(nextStep);
    },
    [setStep]
  );

  const handleReplay = useCallback(() => {
    const nextSeed = shuffleSeed + 1;
    savedRef.current = false;
    setSaveState("idle");
    setIsCompleteView(false);
    setShuffleSeed(nextSeed);
    setDiscoveryGate(createInitialDiscoveryGateState());
    setTriageQueue(
      practiceOrder([...TRIAGE_CARDS], (card) => card.expected, seededRandom(1402 + nextSeed))
    );
    setTriageState(createInitialTriageState());
    setTriageFeedback(null);
    setHoverBucket(null);
    setCardMissFlash(false);
    setMeanState(createInitialExplicitCommitState());
    setTransferState(createInitialExplicitCommitState());
    setFinalCells([]);
    setFinalPickStatus("idle");
    setFinalRepair("");
    setFinalRepairStatus("idle");
    clearStep();
  }, [clearStep, shuffleSeed]);

  // Active card for Screen 2
  const activeCard = triageQueue[0] ?? null;
  const triageDone = isTriageComplete(triageState);

  const handleTriageDrop = useCallback(
    (bucket: TriageBucket) => {
      if (!activeCard) return;
      const outcome = attemptTriagePlacement(triageState, activeCard.id, bucket);
      setTriageState(outcome.nextState);
      setHoverBucket(null);

      if (outcome.result === "right") {
        setCardMissFlash(false);
        setTriageQueue((prev) => prev.slice(1));
        setTriageFeedback({
          kind: "right",
          label: "Tepat!",
          showWhy: true,
          whyText: outcome.whyText,
        });
      } else {
        setCardMissFlash(true);
        setTriageQueue((prev) => requeueFirst([...prev]));
        setTriageFeedback({
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: outcome.showWhy,
          whyText: outcome.whyText,
        });
      }
    },
    [activeCard, triageState]
  );

  const detectBucketAtPoint = useCallback((clientX: number, clientY: number): TriageBucket | null => {
    const nolRect = nolBucketRef.current?.getBoundingClientRect();
    if (
      nolRect &&
      clientX >= nolRect.left &&
      clientX <= nolRect.right &&
      clientY >= nolRect.top &&
      clientY <= nolRect.bottom
    ) {
      return "nol";
    }

    const kosongRect = kosongBucketRef.current?.getBoundingClientRect();
    if (
      kosongRect &&
      clientX >= kosongRect.left &&
      clientX <= kosongRect.right &&
      clientY >= kosongRect.top &&
      clientY <= kosongRect.bottom
    ) {
      return "kosong";
    }

    return null;
  }, []);

  const handleDragMove = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const target = detectBucketAtPoint(
        info.point.x - window.scrollX,
        info.point.y - window.scrollY
      );
      setHoverBucket(target);
    },
    [detectBucketAtPoint]
  );

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const target = detectBucketAtPoint(
        info.point.x - window.scrollX,
        info.point.y - window.scrollY
      );
      setHoverBucket(null);
      if (target) {
        handleTriageDrop(target);
      }
    },
    [detectBucketAtPoint, handleTriageDrop]
  );

  // Build dock configuration per screen
  let prompt = "";
  let subprompt: string | undefined;
  let wide = false;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => goToStep(activeStep + 1);

  if (activeStep === 0) {
    prompt =
      "Dua kecamatan sebenarnya belum mengirim laporan, tetapi diketik 0. Menurutmu, apa dampaknya pada rata-rata kabupaten?";
    wide = true;
    if (discoveryGate.revealed && discoveryGate.choiceId) {
      const res = evaluateDiscoveryChoice(discoveryGate.choiceId);
      feedback = {
        kind: "info",
        label: res.feedbackLabel,
      };
      primaryLabel = "Lanjut";
      primaryDisabled = false;
      onPrimary = () => goToStep(1);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = discoveryGate.choiceId === null;
      onPrimary = () => setDiscoveryGate((prev) => commitDiscoveryGate(prev));
    }
  } else if (activeStep === 1) {
    prompt = "Kelompokkan setiap situasi laporan ke wadah yang tepat.";
    subprompt = "Seret kartu ke wadah atau langsung ketuk wadah pilihanmu.";
    wide = false;
    feedback = triageFeedback;
    primaryLabel = "Lanjut";
    primaryDisabled = !triageDone;
    onPrimary = () => goToStep(2);
  } else if (activeStep === 2) {
    prompt =
      "Pimpinan hanya melihat rata-rata dari kecamatan yang sudah melapor. Jika Sangir Jujuan dibiarkan kosong (tidak diisi 0), berapa rata-rata yang benar?";
    wide = true;
    if (meanState.phase === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = meanState.selectedId === null;
      onPrimary = () => {
        const res = commitExplicitAnswer(
          meanState,
          MEAN_CORRECT_ID,
          getMeanWrongWhy(meanState.selectedId)
        );
        setMeanState(res.nextState);
      };
    } else if (meanState.phase === "wrong_locked") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: true,
        whyText: getMeanWrongWhy(meanState.selectedId),
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setMeanState((prev) => retryExplicitCommit(prev));
      };
    } else {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: MEAN_RIGHT_WHY,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => goToStep(3);
    }
  } else if (activeStep === 3) {
    prompt =
      "Satu kasus lagi dari sekolah. Susunan mana yang benar untuk laporan kondisi meja rusak ini?";
    wide = true;
    if (transferState.phase === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = transferState.selectedId === null;
      onPrimary = () => {
        const res = commitExplicitAnswer(
          transferState,
          TRANSFER_CORRECT_ID,
          getTransferWrongWhy(transferState.selectedId)
        );
        setTransferState(res.nextState);
      };
    } else if (transferState.phase === "wrong_locked") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: true,
        whyText: getTransferWrongWhy(transferState.selectedId),
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setTransferState((prev) => retryExplicitCommit(prev));
      };
    } else {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: TRANSFER_RIGHT_WHY,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => goToStep(4);
    }
  } else if (activeStep === 4) {
    wide = true;
    if (finalPickStatus !== "right") {
      prompt = FINAL_PICK_PROMPT;
      if (finalPickStatus === "wrong") {
        feedback = {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: true,
          whyText: evaluateFinalPick(finalCells).whyText,
        };
        primaryLabel = "Coba lagi";
        onPrimary = () => setFinalPickStatus("idle");
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = finalCells.length === 0;
        onPrimary = () =>
          setFinalPickStatus(evaluateFinalPick(finalCells).correct ? "right" : "wrong");
      }
    } else {
      prompt = FINAL_REPAIR_PROMPT;
      if (finalRepairStatus === "idle") {
        primaryLabel = "Periksa";
        primaryDisabled = !finalRepair.trim();
        onPrimary = () =>
          setFinalRepairStatus(evaluateFinalRepair(finalRepair).correct ? "right" : "wrong");
      } else {
        const isRight = finalRepairStatus === "right";
        feedback = {
          kind: finalRepairStatus,
          label: isRight ? "Tepat!" : "Belum tepat.",
          showWhy: true,
          whyText: evaluateFinalRepair(finalRepair).whyText,
        };
        primaryLabel = isRight ? "Lihat ringkasan" : "Coba lagi";
        onPrimary = isRight
          ? () => {
              setSaveState("saving");
              clearStep();
              setIsCompleteView(true);
            }
          : () => setFinalRepairStatus("idle");
      }
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={isCompleteView ? TOTAL_LESSON_STEPS - 1 : activeStep}
      totalSteps={TOTAL_LESSON_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={activeStep > 0 && !isCompleteView}
      onBack={() => goToStep(activeStep - 1)}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {!isCompleteView && activeStep === 0 ? (
        <div className="ila-stage-grid">
          <div className="ila-card ila14-discovery-panel">
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th scope="col">Kecamatan</th>
                    <th scope="col" className="ila-num-col">
                      Kejadian
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {DISCOVERY_ROWS.map((row) => {
                    const showUnreported = discoveryGate.revealed && !row.didReport;
                    return (
                      <tr
                        key={row.id}
                        className={showUnreported ? "ila14-row-unreported" : undefined}
                      >
                        <td>
                          <span className="ila14-unit-cell">
                            <span>{row.unit}</span>
                            {showUnreported ? (
                              <span className="ila14-tag ila14-tag--amber">
                                belum lapor
                              </span>
                            ) : null}
                          </span>
                        </td>
                        <td className="ila-num-col">{row.recordedValue}</td>
                      </tr>
                    );
                  })}
                  <tr className="ila-sum-row">
                    <td>Rata-rata terbaca</td>
                    <td className="ila-num-col">
                      {formatIdNumber(discoveryZeroSummary.average ?? 0)},0
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {discoveryGate.revealed ? (
              <motion.div
                className="ila14-compare-strip"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                <div className="ila14-compare-box">
                  <span className="ila14-compare-label">Jika kosong diketik 0</span>
                  <span className="ila14-compare-value">
                    {formatIdNumber(discoveryZeroSummary.average ?? 0)},0
                  </span>
                  <span className="ila14-compare-meta">
                    {discoveryZeroSummary.total} dibagi {discoveryZeroSummary.reportedCount} kecamatan
                  </span>
                </div>
                <div className="ila14-compare-box ila14-compare-box--true">
                  <span className="ila14-compare-label">Hanya yang melapor</span>
                  <span className="ila14-compare-value">
                    {formatIdNumber(discoveryReportedSummary.average ?? 0)},0
                  </span>
                  <span className="ila14-compare-meta">
                    {discoveryReportedSummary.total} dibagi {discoveryReportedSummary.reportedCount}{" "}
                    kecamatan
                  </span>
                </div>
              </motion.div>
            ) : null}
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Dampak pada rata-rata kabupaten"
          >
            {DISCOVERY_CHOICES.map((choice) => {
              const selected = discoveryGate.choiceId === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={discoveryGate.revealed}
                  className={`ila-choice-card ${selected ? "ila-choice-card--selected" : ""}`}
                  onClick={() =>
                    setDiscoveryGate((prev) => selectDiscoveryGateChoice(prev, choice.id))
                  }
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!isCompleteView && activeStep === 1 ? (
        <div className="ila-card ila14-triage-stage">
          <div className="ila14-deck-slot">
            <AnimatePresence mode="wait">
              {activeCard ? (
                <motion.div
                  key={activeCard.id}
                  className={`ila14-drag-card ${cardMissFlash ? "ila14-drag-card--amber" : ""}`}
                  drag
                  dragSnapToOrigin
                  dragElastic={0.18}
                  dragTransition={{ bounceStiffness: 320, bounceDamping: 26 }}
                  onDrag={handleDragMove}
                  onDragEnd={handleDragEnd}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 6 }}
                  whileDrag={{ scale: 1.02 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  <span className="ila14-drag-grip" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                      <circle cx="6" cy="5" r="1.5" />
                      <circle cx="12" cy="5" r="1.5" />
                      <circle cx="6" cy="9" r="1.5" />
                      <circle cx="12" cy="9" r="1.5" />
                      <circle cx="6" cy="13" r="1.5" />
                      <circle cx="12" cy="13" r="1.5" />
                    </svg>
                  </span>
                  <p className="ila14-drag-text">{activeCard.text}</p>
                </motion.div>
              ) : (
                <motion.div
                  key="triage-complete"
                  className="ila14-deck-done"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  Keempat situasi sudah berada di wadah yang tepat.
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="ila14-bucket-grid">
            {(["nol", "kosong"] as const).map((bucket) => {
              const isNol = bucket === "nol";
              const placedCards = TRIAGE_CARDS.filter(
                (card) => triageState.placements[card.id] === bucket
              );
              return (
                <button
                  key={bucket}
                  ref={isNol ? nolBucketRef : kosongBucketRef}
                  type="button"
                  disabled={!activeCard}
                  onClick={() => handleTriageDrop(bucket)}
                  className={`ila14-bucket ${
                    isNol ? "ila14-bucket--nol" : "ila14-bucket--kosong"
                  } ${hoverBucket === bucket ? "ila14-bucket--hover" : ""}`}
                >
                  <div className="ila14-bucket-head">
                    <div>
                      <span className="ila14-bucket-title">
                        {isNol ? "Isi 0" : "Kosongkan"}
                      </span>
                      <span className="ila14-bucket-caption">
                        {isNol
                          ? "Benar-benar tidak ada kejadian"
                          : "Belum ada data atau belum melapor"}
                      </span>
                    </div>
                    <span className="ila14-bucket-counter">{placedCards.length}</span>
                  </div>

                  {placedCards.length > 0 ? (
                    <div className="ila14-chip-list">
                      {placedCards.map((card) => (
                        <motion.span
                          key={card.id}
                          className="ila14-placed-chip"
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={resolveMotionTransition("springSnappy", prefersReduced)}
                        >
                          {card.chipLabel}
                        </motion.span>
                      ))}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!isCompleteView && activeStep === 2 ? (
        <div className="ila-stage-grid">
          <div className="ila14-mean-left">
            <div className="ila-card" style={{ padding: 16 }}>
              <div className="ila-table-wrap">
                <table className="ila-table">
                  <thead>
                    <tr>
                      <th scope="col">Kecamatan</th>
                      <th scope="col" className="ila-num-col">
                        Laporan
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {MEAN_ROWS.map((row) => (
                      <tr key={row.id}>
                        <td>{row.unit}</td>
                        <td className="ila-num-col">
                          {row.value === null ? (
                            <span className="ila14-blank-pill">belum lapor</span>
                          ) : (
                            row.value
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div
              className="ila14-mean-choices"
              role="radiogroup"
              aria-label="Pilihan rata-rata yang benar"
            >
              {meanChoices.map((choice) => {
                const isSelected = meanState.selectedId === choice.id;
                const isLocked = meanState.phase !== "idle";
                const stateClass =
                  meanState.phase === "right" && choice.id === MEAN_CORRECT_ID
                    ? "ila-choice-card--right"
                    : meanState.phase === "wrong_locked" && isSelected
                      ? "ila-choice-card--wrong"
                      : isSelected
                        ? "ila-choice-card--selected"
                        : "";

                return (
                  <button
                    key={choice.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isLocked}
                    className={`ila-choice-card ila14-mean-choice ${stateClass}`}
                    onClick={() =>
                      setMeanState((prev) => selectExplicitOption(prev, choice.id))
                    }
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>

          <MeanBeamVisual phase={meanState.phase} selectedId={meanState.selectedId} />
        </div>
      ) : null}

      {!isCompleteView && activeStep === 3 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="ila-card" style={{ padding: 16 }}>
            <div className="ila14-brief-grid">
              {TRANSFER_BRIEF_ROWS.map((item) => (
                <div key={item.school} className="ila14-brief-item">
                  <span className="ila14-brief-school">{item.school}</span>
                  <span className="ila14-brief-report">{item.report}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="ila-choice-grid"
            role="radiogroup"
            aria-label="Pilihan tabel meja rusak sekolah"
          >
            {transferOptions.map((option) => {
              const isSelected = transferState.selectedId === option.id;
              const isLocked = transferState.phase !== "idle";
              const stateClass =
                transferState.phase === "right" && option.isCorrect
                  ? "ila-choice-card--right"
                  : transferState.phase === "wrong_locked" && isSelected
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
                  disabled={isLocked}
                  className={`ila-choice-card ila14-transfer-card ${stateClass}`}
                  onClick={() =>
                    setTransferState((prev) => selectExplicitOption(prev, option.id))
                  }
                >
                  <table className="ila-mini-table">
                    <tbody>
                      {option.rows.map((row) => (
                        <tr key={row.school}>
                          <td>{row.school}</td>
                          <td>
                            {row.isBlank ? (
                              <span className="ila14-blank-pill">kosong</span>
                            ) : (
                              row.display
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <span className="ila14-transfer-foot">{option.footnote}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!isCompleteView && activeStep === 4 ? (
        <>
          <div className="ila-card ila14-final">
            <table className="ila14-final-table">
              <thead>
                <tr>
                  {FINAL_HEADERS.map((header) => (
                    <th key={header} scope="col">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FINAL_ROWS.map((row) => (
                  <tr key={row.id}>
                    {row.cells.map((cell, column) => {
                      const cellId = `${row.id}-${column}`;
                      const selected = finalCells.includes(cellId);
                      const tone = !selected
                        ? ""
                        : finalPickStatus === "idle"
                          ? "ila14-final-cell--selected"
                          : `ila14-final-cell--${finalPickStatus}`;
                      return (
                        <td key={cellId}>
                          <button
                            type="button"
                            className={`ila14-final-cell ${tone}`}
                            aria-pressed={selected}
                            aria-label={`${FINAL_HEADERS[column]} ${row.cells[0]}: ${cell || "kosong"}`}
                            disabled={finalPickStatus !== "idle"}
                            onClick={() =>
                              setFinalCells((prev) =>
                                selected ? prev.filter((id) => id !== cellId) : [...prev, cellId]
                              )
                            }
                          >
                            {cell}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="ila-table-note">{FINAL_TABLE_NOTE}</p>
          </div>
          {finalPickStatus === "right" ? (
            <IlaNumberAnswer
              id="l14-repair"
              label="Isi yang benar untuk sel itu"
              unit="km"
              value={finalRepair}
              status={finalRepairStatus}
              onChange={setFinalRepair}
            />
          ) : null}
        </>
      ) : null}

      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Missing Value dan Kelengkapan Data"
          visual={<SummaryArtwork />}
          ruleText="Isi 0 hanya untuk laporan resmi tanpa kejadian; biarkan kosong untuk data yang belum masuk."
          conceptNote="Rata-ratanya baru menggambarkan unit yang melapor, jadi sebutkan juga berapa bagian yang sudah melapor (response rate). Di lembar kerjamu, tulis 0 untuk nol dan kosongkan yang belum masuk. Di tabel DDA, nol ditulis &quot;-&quot; dan data yang tidak tersedia ditulis &quot;…&quot;."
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
