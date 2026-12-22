"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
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
  DISCOVERY_CHOICES,
  DISCOVERY_REPORTED_ONLY_AVG,
  DISCOVERY_ROWS,
  DISCOVERY_TYPED_ZERO_AVG,
  MEAN_CHOICES,
  MEAN_CORRECT_ID,
  MEAN_CORRECT_VALUE,
  MEAN_REPORTED_COUNT,
  MEAN_RIGHT_WHY,
  MEAN_ROWS,
  MEAN_TOTAL_COUNT,
  MEAN_WRONG_WHY,
  MEAN_ZERO_FILLED_VALUE,
  TOTAL_LESSON_STEPS,
  TRANSFER_BRIEF_ROWS,
  TRANSFER_CORRECT_ID,
  TRANSFER_OPTIONS,
  TRANSFER_RIGHT_WHY,
  TRANSFER_WRONG_WHY,
  TRIAGE_CARDS,
  attemptTriagePlacement,
  commitExplicitAnswer,
  createInitialExplicitCommitState,
  createInitialTriageState,
  evaluateDiscoveryChoice,
  isTriageComplete,
  retryExplicitCommit,
  selectExplicitOption,
  type ExplicitCommitState,
  type TriageBucket,
  type TriageState,
} from "@/domain/learning/kelas-1-4";
import "./langkah-1-4.css";

interface Langkah14Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const BEAM_MIN_X = 44;
const BEAM_MAX_X = 336;
const BEAM_MAX_VAL = 12;

function valueToBeamX(value: number): number {
  return BEAM_MIN_X + (value / BEAM_MAX_VAL) * (BEAM_MAX_X - BEAM_MIN_X);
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
  isRight,
  wrongChoiceId,
}: {
  readonly isRight: boolean;
  readonly wrongChoiceId: string | null;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const targetVal = isRight ? MEAN_CORRECT_VALUE : MEAN_ZERO_FILLED_VALUE;
  const targetX = valueToBeamX(targetVal);
  const ghostX = valueToBeamX(MEAN_ZERO_FILLED_VALUE);

  const ticks = [0, 3, 6, 9, 12];
  const dataPoints = [
    { label: "Sungai Pagu", value: 8 },
    { label: "Pauh Duo", value: 10 },
    { label: "Sangir", value: 12 },
  ];

  const captionTone = isRight
    ? "ila14-beam-caption ila14-beam-caption--right"
    : wrongChoiceId !== null
      ? "ila14-beam-caption ila14-beam-caption--amber"
      : "ila14-beam-caption";

  const captionText = isRight
    ? "Rata-rata bergeser ke 10 karena hanya 3 unit yang melapor."
    : wrongChoiceId === "30"
      ? "30 adalah jumlah total 3 kecamatan, bukan nilai rata-rata."
      : wrongChoiceId === "7,5"
        ? "Titik tumpu 7,5 muncul bila Sangir Jujuan ikut diisi 0 (pembagi 4)."
        : "Titik tumpu masih di 7,5 (asumsi pembagi 4 saat unit kosong diisi 0).";

  return (
    <div className="ila-card ila14-beam-card">
      <div className="ila14-beam-header">
        <p className="ila14-beam-title">Balok rata-rata</p>
        <span className="ila14-tag ila14-tag--brand ila14-metric">
          {MEAN_REPORTED_COUNT} dari {MEAN_TOTAL_COUNT} unit melapor
        </span>
      </div>

      <div className="ila14-beam-svg-wrap">
        <svg
          className="ila14-beam-svg"
          viewBox="0 0 380 198"
          role="img"
          aria-label={`Balok rata-rata menunjukkan posisi ${formatIdNumber(targetVal)} dengan ${MEAN_REPORTED_COUNT} dari ${MEAN_TOTAL_COUNT} unit melapor`}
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
                  r="10"
                  fill="#009fe3"
                  stroke="#0e1a2b"
                  strokeWidth="1.6"
                />
                <text
                  x={x}
                  y={59.5}
                  textAnchor="middle"
                  fill="#0e1a2b"
                  fontSize="9.5"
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

          {/* Neutral evenly-spaced ticks (zero spoiler on 10) */}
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

          {/* Ghost dashed marker at 7,5 after shifting to 10 */}
          {isRight ? (
            <g opacity="0.55">
              <path
                d={`M${ghostX} 108 L${ghostX - 9} 126 L${ghostX + 9} 126 Z`}
                fill="none"
                stroke="#b45309"
                strokeWidth="1.4"
                strokeDasharray="3 2"
              />
              <text
                x={ghostX}
                y={144}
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

          {/* Animated fulcrum shifting smoothly between 7,5 and 10 */}
          <motion.g
            initial={false}
            animate={{ x: targetX }}
            transition={resolveMotionTransition("springLayout", prefersReduced)}
          >
            <path
              d="M0 107 L-13 132 L13 132 Z"
              fill={isRight ? "#10b981" : "#f59e0b"}
              stroke="#0e1a2b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <rect
              x="-28"
              y="142"
              width="56"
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
              {formatIdNumber(targetVal)}
            </text>
          </motion.g>
        </svg>
      </div>

      <p className={captionTone}>{captionText}</p>
    </div>
  );
}

export function Langkah14({ title, nextHref, nextLabel }: Langkah14Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep] = useLessonStepPersistence("kelas-1-4", TOTAL_LESSON_STEPS);

  // Screen 1: open_discovery
  const [discoveryChoiceId, setDiscoveryChoiceId] = useState<string | null>(null);

  // Screen 2: direct_instant triage
  const [triageState, setTriageState] = useState<TriageState>(createInitialTriageState);
  const [triageFeedback, setTriageFeedback] = useState<IlaDockFeedback | null>(null);
  const [hoverBucket, setHoverBucket] = useState<TriageBucket | null>(null);
  const [cardMissFlash, setCardMissFlash] = useState(false);

  // Screen 3: explicit_commit live mean
  const [meanState, setMeanState] = useState<ExplicitCommitState>(createInitialExplicitCommitState);

  // Screen 4: explicit_commit transfer
  const [transferState, setTransferState] = useState<ExplicitCommitState>(
    createInitialExplicitCommitState
  );

  // Shared dock disclosure state
  const [whyOpen, setWhyOpen] = useState(false);

  // Completion save state
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savedRef = useRef(false);

  // Bucket refs for pointer hit-testing on drag-and-drop
  const nolBucketRef = useRef<HTMLButtonElement | null>(null);
  const kosongBucketRef = useRef<HTMLButtonElement | null>(null);

  const isComplete = step >= TOTAL_LESSON_STEPS - 1;

  useEffect(() => {
    if (!isComplete || savedRef.current) return;
    savedRef.current = true;
    completeLangkah(1, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isComplete]);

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
      setWhyOpen(false);
      setStep(nextStep);
    },
    [setStep]
  );

  const handleReplay = useCallback(() => {
    setDiscoveryChoiceId(null);
    setTriageState(createInitialTriageState());
    setTriageFeedback(null);
    setHoverBucket(null);
    setCardMissFlash(false);
    setMeanState(createInitialExplicitCommitState());
    setTransferState(createInitialExplicitCommitState());
    setWhyOpen(false);
    setStep(0);
  }, [setStep]);

  // Active card for Screen 2
  const activeCard =
    TRIAGE_CARDS.find((card) => triageState.placements[card.id] === undefined) ?? null;
  const placedCount = TRIAGE_CARDS.filter(
    (card) => triageState.placements[card.id] !== undefined
  ).length;
  const triageDone = isTriageComplete(triageState);

  const handleTriageDrop = useCallback(
    (bucket: TriageBucket) => {
      if (!activeCard) return;
      const outcome = attemptTriagePlacement(triageState, activeCard.id, bucket);
      setTriageState(outcome.nextState);
      setHoverBucket(null);

      if (outcome.result === "right") {
        setCardMissFlash(false);
        setWhyOpen(false);
        setTriageFeedback({
          kind: "right",
          label: "Tepat!",
          showWhy: true,
          whyText: outcome.whyText,
        });
      } else {
        setCardMissFlash(true);
        setWhyOpen(false);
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
  let onPrimary: () => void = () => goToStep(step + 1);

  if (step === 0) {
    prompt =
      "Dua kecamatan sebenarnya belum mengirim laporan, tetapi diketik 0. Menurutmu, apa dampaknya pada rata-rata kabupaten?";
    wide = true;
    if (discoveryChoiceId) {
      const res = evaluateDiscoveryChoice(discoveryChoiceId);
      feedback = {
        kind: "info",
        label: res.feedbackLabel,
      };
    }
    primaryLabel = "Lanjut";
    primaryDisabled = discoveryChoiceId === null;
    onPrimary = () => goToStep(1);
  } else if (step === 1) {
    prompt = "Kelompokkan setiap situasi laporan ke wadah yang tepat.";
    subprompt = "Seret kartu ke wadah atau langsung ketuk wadah pilihanmu.";
    wide = false;
    feedback = triageFeedback;
    primaryLabel = "Lanjut";
    primaryDisabled = !triageDone;
    onPrimary = () => goToStep(2);
  } else if (step === 2) {
    prompt =
      "Pimpinan hanya melihat rata-rata dari kecamatan yang sudah melapor. Jika Sangir Jujuan dibiarkan kosong (tidak diisi 0), berapa rata-rata yang benar?";
    wide = true;
    if (meanState.phase === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = meanState.selectedId === null;
      onPrimary = () => {
        const res = commitExplicitAnswer(meanState, MEAN_CORRECT_ID, MEAN_WRONG_WHY);
        setMeanState(res.nextState);
        setWhyOpen(false);
      };
    } else if (meanState.phase === "wrong_locked") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: meanState.attempts >= 2,
        whyText: meanState.attempts >= 2 ? MEAN_WRONG_WHY : undefined,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setWhyOpen(false);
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
  } else if (step === 3) {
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
          TRANSFER_WRONG_WHY
        );
        setTransferState(res.nextState);
        setWhyOpen(false);
      };
    } else if (transferState.phase === "wrong_locked") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: transferState.attempts >= 2,
        whyText: transferState.attempts >= 2 ? TRANSFER_WRONG_WHY : undefined,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setWhyOpen(false);
        setTransferState((prev) => retryExplicitCommit(prev));
      };
    } else {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: TRANSFER_RIGHT_WHY,
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => goToStep(4);
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_LESSON_STEPS}
      isCompleteView={isComplete}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={step > 0 && !isComplete}
      onBack={() => goToStep(step - 1)}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={() => setWhyOpen((open) => !open)}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {step === 0 ? (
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
                    const showUnreported = discoveryChoiceId !== null && !row.didReport;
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
                      {formatIdNumber(DISCOVERY_TYPED_ZERO_AVG)},0
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {discoveryChoiceId !== null ? (
              <motion.div
                className="ila14-compare-strip"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                <div className="ila14-compare-box">
                  <span className="ila14-compare-label">Jika kosong diketik 0</span>
                  <span className="ila14-compare-value">
                    {formatIdNumber(DISCOVERY_TYPED_ZERO_AVG)},0
                  </span>
                  <span className="ila14-compare-meta">15 dibagi 5 kecamatan</span>
                </div>
                <div className="ila14-compare-box ila14-compare-box--true">
                  <span className="ila14-compare-label">Hanya yang melapor</span>
                  <span className="ila14-compare-value">
                    {formatIdNumber(DISCOVERY_REPORTED_ONLY_AVG)},0
                  </span>
                  <span className="ila14-compare-meta">15 dibagi 3 kecamatan</span>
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
              const selected = discoveryChoiceId === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`ila-choice-card ${selected ? "ila-choice-card--selected" : ""}`}
                  onClick={() => setDiscoveryChoiceId(choice.id)}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="ila-card ila14-triage-stage">
          <div className="ila14-triage-meta">
            <span className="ila14-triage-count">
              {placedCount} dari {TRIAGE_CARDS.length} kartu ditempatkan
            </span>
          </div>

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

      {step === 2 ? (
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
              {MEAN_CHOICES.map((choice) => {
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

          <MeanBeamVisual
            isRight={meanState.phase === "right"}
            wrongChoiceId={meanState.phase === "wrong_locked" ? meanState.selectedId : null}
          />
        </div>
      ) : null}

      {step === 3 ? (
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
            {TRANSFER_OPTIONS.map((option) => {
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
                              <span className="ila14-blank-pill">
                                kosong{row.hasNoteMark ? "*" : ""}
                              </span>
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

      {isComplete ? (
        <IlaSummaryCard
          conceptTitle="Missing Value dan Kelengkapan Data"
          visual={<SummaryArtwork />}
          ruleText="Isi 0 hanya untuk laporan resmi tanpa kejadian; biarkan kosong untuk data yang belum masuk."
          conceptNote="Dengan memisahkan angka 0 dan data kosong (missing value), rata-rata tidak meleset dan kelengkapan laporan (response rate) setiap unit tetap terlihat jujur."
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
