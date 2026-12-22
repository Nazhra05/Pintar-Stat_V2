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
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  CODE_BUCKETS,
  DISCOVERY_BARS,
  DISCOVERY_CHOICES,
  DISCOVERY_REVEAL_TOTAL,
  LESSON_TOTAL_STEPS,
  MATCHER_ENTRIES,
  MISLED_CHOICES,
  MISLED_OPD_A_ROWS,
  MISLED_OPD_B_ROWS,
  TRANSFER_CHOICES,
  TRANSFER_RAW_ROWS,
  computeLiveChartRows,
  evaluateMatcherDrop,
  evaluateStep13Discovery,
  evaluateStep13Misled,
  evaluateStep13Transfer,
  isMatcherComplete,
  type CodeBucket,
  type ExplicitChoiceResult,
  type MatcherEntry,
  type RegionCode,
} from "@/domain/learning/kelas-1-3";
import { requeueFirst, shuffled } from "@/domain/learning/practice-queue";
import "./langkah-1-3.css";

interface Langkah13Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const DISCOVERY_MAX = 36;
const LIVE_CHART_MAX = 50;
const LIVE_BAR_X = 112;
const LIVE_BAR_WIDTH = 218;
const SUNGAI_PAGU_REF_X = LIVE_BAR_X + (32 / LIVE_CHART_MAX) * LIVE_BAR_WIDTH;

function seededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function SummaryConvergenceSvg() {
  return (
    <svg
      className="ila13-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Tiga ejaan Sangir menyatu ke satu kode referensi 13.11.01 dan menghasilkan total 47"
    >
      {/* Subtle geometric accents */}
      <circle cx="42" cy="122" r="5" fill="#f59e0b" />
      <circle cx="404" cy="40" r="4" fill="#bae6fd" />
      <rect
        x="388"
        y="112"
        width="10"
        height="10"
        rx="2.5"
        transform="rotate(18 393 117)"
        fill="none"
        stroke="#009fe3"
        strokeWidth="1.8"
      />

      {/* Converging vertical ink connectors */}
      <path
        d="M84 44 C84 68, 178 62, 198 78"
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M220 46 L220 74"
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M356 44 C356 68, 262 62, 242 78"
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Stem from badge into unified bar */}
      <path
        d="M220 108 L220 123"
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="220" cy="123" r="3" fill="#0e1a2b" />

      {/* Tag 1: Sangir (tilted slightly left) */}
      <g transform="translate(84 26) rotate(-5)">
        <rect x="-41" y="-13" width="88" height="30" rx="10" fill="#0e1a2b" opacity="0.14" />
        <rect
          x="-44"
          y="-16"
          width="88"
          height="30"
          rx="10"
          fill="#fffbeb"
          stroke="#0e1a2b"
          strokeWidth="1.8"
        />
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="12.5"
          fontWeight="700"
        >
          Sangir
        </text>
      </g>

      {/* Tag 2: Kec. Sangir (center) */}
      <g transform="translate(220 30)">
        <rect x="-51" y="-13" width="108" height="30" rx="10" fill="#0e1a2b" opacity="0.14" />
        <rect
          x="-54"
          y="-16"
          width="108"
          height="30"
          rx="10"
          fill="#fffbeb"
          stroke="#0e1a2b"
          strokeWidth="1.8"
        />
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="12.5"
          fontWeight="700"
        >
          Kec. Sangir
        </text>
      </g>

      {/* Tag 3: SANGIR (tilted slightly right) */}
      <g transform="translate(356 26) rotate(5)">
        <rect x="-43" y="-13" width="92" height="30" rx="10" fill="#0e1a2b" opacity="0.14" />
        <rect
          x="-46"
          y="-16"
          width="92"
          height="30"
          rx="10"
          fill="#fffbeb"
          stroke="#0e1a2b"
          strokeWidth="1.8"
        />
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="12.5"
          fontWeight="700"
        >
          SANGIR
        </text>
      </g>

      {/* Unified Sky Azure Reference Code Badge */}
      <g transform="translate(220 91)">
        <rect x="-61" y="-14" width="128" height="34" rx="12" fill="#0e1a2b" />
        <rect
          x="-64"
          y="-17"
          width="128"
          height="34"
          rx="12"
          fill="#009fe3"
          stroke="#0e1a2b"
          strokeWidth="1.8"
        />
        <text
          x="0"
          y="5"
          textAnchor="middle"
          fill="#0e1a2b"
          fontSize="15"
          fontWeight="800"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          13.11.01
        </text>
      </g>

      {/* Unified bottom bar anchored to baseline */}
      <line
        x1="92"
        y1="154"
        x2="348"
        y2="154"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="103" y="129" width="234" height="25" rx="8" fill="#0e1a2b" opacity="0.12" />
      <rect
        x="100"
        y="126"
        width="234"
        height="26"
        rx="8"
        fill="#ebf8fe"
        stroke="#0e1a2b"
        strokeWidth="1.8"
      />
      <rect
        x="102"
        y="128"
        width="196"
        height="22"
        rx="6"
        fill="#009fe3"
      />
      <rect x="298" y="128" width="10" height="22" rx="3" fill="#f59e0b" />
      <text
        x="322"
        y="144"
        textAnchor="end"
        fill="#0e1a2b"
        fontSize="13.5"
        fontWeight="800"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        47
      </text>
    </svg>
  );
}

export function Langkah13({ title, nextHref, nextLabel }: Langkah13Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-3", LESSON_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const saveAttemptedRef = useRef(false);

  const activeStep = Math.min(step, 3);

  // Screen 1: Open discovery state
  const [discoveryChoice, setDiscoveryChoice] = useState<string | null>(null);
  const [discoveryRevealed, setDiscoveryRevealed] = useState(false);

  // Screen 2: Direct-instant code matcher state with requeue on miss
  const [matcherQueue, setMatcherQueue] = useState<readonly MatcherEntry[]>(() => [
    ...MATCHER_ENTRIES,
  ]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongCounts, setWrongCounts] = useState<Record<string, number>>({});
  const [matcherFeedback, setMatcherFeedback] = useState<IlaDockFeedback | null>(null);
  const [dragOverCode, setDragOverCode] = useState<CodeBucket["code"] | null>(null);
  const [flashBucket, setFlashBucket] = useState<{
    readonly code: CodeBucket["code"];
    readonly tone: "right" | "wrong";
  } | null>(null);
  const [glideToken, setGlideToken] = useState(0);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Screen 3: Misled-system consequence state (shuffled options)
  const misledChoices = useMemo(
    () => shuffled(MISLED_CHOICES, seededRandom(1303 + shuffleSeed)),
    [shuffleSeed]
  );
  const [misledChoice, setMisledChoice] = useState<string | null>(null);
  const [misledAttempts, setMisledAttempts] = useState(0);
  const [misledResult, setMisledResult] = useState<ExplicitChoiceResult | null>(null);

  // Screen 4: Transfer health-sector state (shuffled options)
  const transferChoices = useMemo(
    () => shuffled(TRANSFER_CHOICES, seededRandom(1304 + shuffleSeed)),
    [shuffleSeed]
  );
  const [transferChoice, setTransferChoice] = useState<string | null>(null);
  const [transferAttempts, setTransferAttempts] = useState(0);
  const [transferResult, setTransferResult] = useState<ExplicitChoiceResult | null>(null);

  // Cleanup flash timer on unmount
  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  // Persist completion once asynchronously on entering the summary card
  useEffect(() => {
    if (!isCompleteView || saveAttemptedRef.current) return;
    saveAttemptedRef.current = true;
    setSaveState("saving");
    completeLangkah(1, 3)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isCompleteView]);

  const handleRetrySave = useCallback(() => {
    setSaveState("saving");
    completeLangkah(1, 3)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, []);

  const liveChartRows = useMemo(() => computeLiveChartRows(matchedIds), [matchedIds]);
  const matcherComplete = useMemo(() => isMatcherComplete(matchedIds), [matchedIds]);
  const activeEntry = matcherQueue[0] ?? null;

  const bucketMatchedCounts = useMemo(() => {
    const counts: Partial<Record<RegionCode, number>> = {};
    for (const entry of MATCHER_ENTRIES) {
      if (matchedIds.includes(entry.id)) {
        counts[entry.targetCode] = (counts[entry.targetCode] ?? 0) + 1;
      }
    }
    return counts;
  }, [matchedIds]);

  const triggerBucketFlash = useCallback((code: CodeBucket["code"], tone: "right" | "wrong") => {
    if (flashTimerRef.current !== null) {
      clearTimeout(flashTimerRef.current);
    }
    setFlashBucket({ code, tone });
    flashTimerRef.current = setTimeout(() => {
      setFlashBucket(null);
    }, 360);
  }, []);

  const handleMatcherAssign = useCallback(
    (bucketCode: CodeBucket["code"]) => {
      if (!activeEntry) return;
      const result = evaluateMatcherDrop(activeEntry.id, bucketCode, wrongCounts);
      setDragOverCode(null);

      if (result.correct) {
        setMatchedIds((prev) => (prev.includes(activeEntry.id) ? prev : [...prev, activeEntry.id]));
        setMatcherQueue((prev) => prev.slice(1));
        setMatcherFeedback({
          kind: "right",
          label: "Tepat!",
          showWhy: true,
          whyText: result.whyText,
        });
        triggerBucketFlash(bucketCode, "right");
      } else {
        setWrongCounts((prev) => ({
          ...prev,
          [activeEntry.id]: result.missCount,
        }));
        setMatcherQueue((prev) => requeueFirst([...prev]));
        setMatcherFeedback({
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: result.showWhy,
          whyText: result.whyText,
        });
        setGlideToken((prev) => prev + 1);
        triggerBucketFlash(bucketCode, "wrong");
      }
    },
    [activeEntry, wrongCounts, triggerBucketFlash]
  );

  const handleBack = useCallback(() => {
    setStep(Math.max(0, activeStep - 1));
  }, [activeStep, setStep]);

  const handleReplay = useCallback(() => {
    setIsCompleteView(false);
    setSaveState("idle");
    saveAttemptedRef.current = false;
    setShuffleSeed((s) => s + 1);
    setDiscoveryChoice(null);
    setDiscoveryRevealed(false);
    setMatcherQueue([...MATCHER_ENTRIES]);
    setMatchedIds([]);
    setWrongCounts({});
    setMatcherFeedback(null);
    setDragOverCode(null);
    setFlashBucket(null);
    setGlideToken(0);
    setMisledChoice(null);
    setMisledAttempts(0);
    setMisledResult(null);
    setTransferChoice(null);
    setTransferAttempts(0);
    setTransferResult(null);
    clearStep();
  }, [clearStep]);

  // Screen-scoped prompt, feedback, and primary dock action
  let prompt = "";
  let subprompt: string | undefined;
  let wide = false;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => {};

  if (activeStep === 0) {
    prompt =
      "Menurut grafik ini, kecamatan mana yang tampak menerima bantuan paling banyak? Mengapa grafik ini bisa menipu?";
    if (discoveryRevealed && discoveryChoice) {
      const discoveryRes = evaluateStep13Discovery(discoveryChoice);
      feedback = {
        kind: "info",
        label: discoveryRes.label,
        showWhy: true,
        whyText: discoveryRes.whyText,
      };
      primaryLabel = "Lanjut";
      primaryDisabled = false;
      onPrimary = () => {
        setStep(1);
      };
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = discoveryChoice === null;
      onPrimary = () => {
        if (!discoveryChoice) return;
        setDiscoveryRevealed(true);
      };
    }
  } else if (activeStep === 1) {
    wide = true;
    prompt = "Seret atau ketuk kode wilayah resmi untuk setiap catatan masuk.";
    subprompt = "Perhatikan bagaimana grafik berubah begitu ejaan yang berbeda diberi kode yang sama.";
    feedback = matcherFeedback;
    primaryLabel = "Lanjut";
    primaryDisabled = !matcherComplete;
    onPrimary = () => {
      if (!matcherComplete) return;
      setStep(2);
    };
  } else if (activeStep === 2) {
    prompt =
      "Komputer menggabungkan dua tabel OPD secara otomatis hanya berdasarkan teks nama wilayah (tanpa kode). Apa yang terjadi pada data Koto Parik Gadang Diateh?";
    if (misledResult) {
      feedback =
        misledResult.status === "right"
          ? {
              kind: "right",
              label: "Tepat!",
              showWhy: true,
              whyText: misledResult.whyText,
            }
          : {
              kind: "wrong",
              label: "Belum tepat.",
              showWhy: misledResult.showWhy,
              whyText: misledResult.whyText,
            };
      if (misledResult.status === "right") {
        primaryLabel = "Lanjut";
        primaryDisabled = false;
        onPrimary = () => {
          setStep(3);
        };
      } else {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
        onPrimary = () => {
          setMisledResult(null);
          setMisledChoice(null);
        };
      }
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = misledChoice === null;
      onPrimary = () => {
        if (!misledChoice) return;
        const result = evaluateStep13Misled(misledChoice, misledAttempts);
        setMisledAttempts(result.attempts);
        setMisledResult(result);
      };
    }
  } else {
    wide = true;
    prompt =
      "Satu kasus lagi dari data Puskesmas. Susunan tabel mana yang aman untuk digabungkan dengan data OPD lain?";
    if (transferResult) {
      feedback =
        transferResult.status === "right"
          ? {
              kind: "right",
              label: "Tepat!",
              showWhy: true,
              whyText: transferResult.whyText,
            }
          : {
              kind: "wrong",
              label: "Belum tepat.",
              showWhy: transferResult.showWhy,
              whyText: transferResult.whyText,
            };
      if (transferResult.status === "right") {
        primaryLabel = "Lihat ringkasan";
        primaryDisabled = false;
        onPrimary = () => {
          setSaveState("saving");
          clearStep();
          setIsCompleteView(true);
        };
      } else {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
        onPrimary = () => {
          setTransferResult(null);
          setTransferChoice(null);
        };
      }
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = transferChoice === null;
      onPrimary = () => {
        if (!transferChoice) return;
        const result = evaluateStep13Transfer(transferChoice, transferAttempts);
        setTransferAttempts(result.attempts);
        setTransferResult(result);
      };
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={isCompleteView ? LESSON_TOTAL_STEPS - 1 : activeStep}
      totalSteps={LESSON_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={activeStep > 0 && !isCompleteView}
      onBack={handleBack}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Kode Referensi dan Data Induk"
          visual={<SummaryConvergenceSvg />}
          ruleText="Gunakan kode referensi resmi agar satu wilayah selalu dikenali sebagai satu identitas yang sama."
          conceptNote={
            <>
              Tadi kamu menyatukan ejaan berbeda ke satu kode wilayah resmi. Dalam Satu Data
              Indonesia, tanda unik itu disebut <strong>kode referensi</strong> yang merujuk pada{" "}
              <strong>data induk</strong> wilayah yang disepakati bersama.
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : activeStep === 0 ? (
        <>
          <section className="ila-card ila13-chart-card" aria-label="Grafik penerima bantuan">
            <div className="ila13-chart-header">
              <h2 className="ila13-chart-title">Rekap Penerima Bantuan per Kecamatan</h2>
              <span className="ila13-chart-unit">Jumlah orang</span>
            </div>

            <div className="ila13-bar-list">
              {DISCOVERY_BARS.map((bar) => {
                const ratio = bar.value / DISCOVERY_MAX;
                const fillClass = discoveryRevealed
                  ? bar.group === "sangir"
                    ? "ila13-bar-fill ila13-bar-fill--reveal-sangir"
                    : "ila13-bar-fill ila13-bar-fill--reveal-pagu"
                  : "ila13-bar-fill";
                return (
                  <div key={bar.id} className="ila13-bar-row">
                    <span className="ila13-bar-label">{bar.label}</span>
                    <div className="ila13-bar-track">
                      <motion.div
                        className={fillClass}
                        initial={prefersReduced ? false : { scaleX: 0 }}
                        animate={{ scaleX: ratio }}
                        transition={resolveMotionTransition("springLayout", prefersReduced)}
                      />
                    </div>
                    <span className="ila13-bar-value">{formatIdNumber(bar.value)}</span>
                  </div>
                );
              })}
            </div>

            {discoveryRevealed ? (
              <motion.div
                className="ila13-reveal-strip"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                <span>Jika ketiga penulisan Sangir digabung:</span>
                <span className="ila13-reveal-math">
                  18 + 14 + 15 = {formatIdNumber(DISCOVERY_REVEAL_TOTAL)}
                </span>
              </motion.div>
            ) : null}
          </section>

          <div className="ila-choice-list" role="radiogroup" aria-label="Pilih alasan yang paling sesuai">
            {DISCOVERY_CHOICES.map((choice) => {
              const selected = discoveryChoice === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={discoveryRevealed}
                  onClick={() => setDiscoveryChoice(choice.id)}
                  className={`ila-choice-card ${selected ? "ila-choice-card--selected" : ""}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </>
      ) : activeStep === 1 ? (
        <div className="ila13-matcher-grid">
          <div className="ila13-matcher-left">
            <div className={`ila13-tray ${matcherComplete ? "ila13-tray--done" : ""}`}>
              {activeEntry ? (
                <>
                  <span className="ila13-tray-label">
                    Catatan masuk berikut ({formatIdNumber(matchedIds.length + 1)} dari{" "}
                    {formatIdNumber(MATCHER_ENTRIES.length)})
                  </span>
                  <motion.div
                    key={`${activeEntry.id}-${glideToken}`}
                    initial={
                      prefersReduced
                        ? { opacity: 0.7 }
                        : glideToken > 0 && (wrongCounts[activeEntry.id] ?? 0) > 0
                          ? { y: 18, scale: 0.96, opacity: 0.92 }
                          : { opacity: 0, y: 10, scale: 0.96 }
                    }
                    animate={{ y: 0, scale: 1, opacity: 1 }}
                    transition={resolveMotionTransition("springSnappy", prefersReduced)}
                  >
                    <div
                      className={`ila13-chip ${
                        (wrongCounts[activeEntry.id] ?? 0) > 0 && flashBucket?.tone === "wrong"
                          ? "ila13-chip--wrong"
                          : ""
                      }`}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", activeEntry.id);
                      }}
                    >
                      <span>{activeEntry.rawLabel}</span>
                      <span className="ila13-chip-count">+{formatIdNumber(activeEntry.count)}</span>
                    </div>
                  </motion.div>
                </>
              ) : (
                <span className="ila13-tray-done-text">
                  Semua catatan sudah terpasang ke kode wilayah resmi.
                </span>
              )}
            </div>

            <div className="ila13-bucket-grid" role="group" aria-label="Pilih kode wilayah resmi">
              {CODE_BUCKETS.map((bucket) => {
                const isOver = dragOverCode === bucket.code;
                const isFlashing = flashBucket?.code === bucket.code;
                const matchedHere = bucketMatchedCounts[bucket.code] ?? 0;
                const cls = [
                  "ila13-bucket",
                  isOver ? "ila13-bucket--over" : "",
                  isFlashing && flashBucket.tone === "right" ? "ila13-bucket--flash-right" : "",
                  isFlashing && flashBucket.tone === "wrong" ? "ila13-bucket--flash-wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={bucket.code}
                    type="button"
                    disabled={matcherComplete}
                    onClick={() => handleMatcherAssign(bucket.code)}
                    onDragOver={(event) => {
                      event.preventDefault();
                      if (dragOverCode !== bucket.code) {
                        setDragOverCode(bucket.code);
                      }
                    }}
                    onDragLeave={() => {
                      setDragOverCode((prev) => (prev === bucket.code ? null : prev));
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      handleMatcherAssign(bucket.code);
                    }}
                    className={cls}
                    aria-label={`${bucket.code} ${bucket.name}`}
                  >
                    <div className="ila13-bucket-top">
                      <span className="ila13-bucket-code">{bucket.code}</span>
                      {matchedHere > 0 ? (
                        <span className="ila13-bucket-badge">+{formatIdNumber(matchedHere)}</span>
                      ) : null}
                    </div>
                    <span className="ila13-bucket-name">{bucket.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <section className="ila-card ila13-live-chart-wrap" aria-label="Grafik gabungan langsung">
            <div className="ila13-chart-header">
              <h2 className="ila13-chart-title">Grafik Langsung per Kode Wilayah</h2>
              <span className="ila13-chart-unit">Total penerima</span>
            </div>

            <svg
              className="ila13-live-svg"
              viewBox="0 0 380 226"
              role="img"
              aria-label="Grafik batang langsung yang menggabungkan penerima bantuan ke kode wilayah resmi"
            >
              {/* Baseline reference line at Sungai Pagu 32 */}
              <line
                x1={SUNGAI_PAGU_REF_X}
                y1="14"
                x2={SUNGAI_PAGU_REF_X}
                y2="206"
                stroke="#7b8ca0"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <text
                x={SUNGAI_PAGU_REF_X}
                y="219"
                textAnchor="middle"
                fill="#4a5b70"
                fontSize="10.5"
                fontWeight="600"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                Acuan 32
              </text>

              {liveChartRows.map((row, index) => {
                const y = 20 + index * 38;
                const barH = 22;
                const valueRatio = Math.min(1, row.value / LIVE_CHART_MAX);
                const barWidth = valueRatio * LIVE_BAR_WIDTH;
                const fill = row.overtookBaseline
                  ? "#0073a8"
                  : row.value > 0
                    ? "#009fe3"
                    : "#dce5ee";

                return (
                  <g key={row.code}>
                    <text
                      x="0"
                      y={y + 15}
                      fill="#0e1a2b"
                      fontSize="11.5"
                      fontWeight={row.overtookBaseline ? "700" : "600"}
                    >
                      {row.name}
                    </text>

                    <rect
                      x={LIVE_BAR_X}
                      y={y}
                      width={LIVE_BAR_WIDTH}
                      height={barH}
                      rx="6"
                      fill="#eef3f8"
                    />

                    <motion.rect
                      x={LIVE_BAR_X}
                      y={y}
                      width={LIVE_BAR_WIDTH}
                      height={barH}
                      rx="6"
                      fill={fill}
                      style={{ transformOrigin: `${LIVE_BAR_X}px ${y + barH / 2}px` }}
                      initial={false}
                      animate={{ scaleX: valueRatio }}
                      transition={resolveMotionTransition("springSnappy", prefersReduced)}
                    />

                    <motion.g
                      initial={false}
                      animate={{ x: barWidth }}
                      transition={resolveMotionTransition("springSnappy", prefersReduced)}
                    >
                      <text
                        x={LIVE_BAR_X + 8}
                        y={y + 15}
                        fill={row.overtookBaseline ? "#0073a8" : "#0e1a2b"}
                        fontSize="12"
                        fontWeight="700"
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {formatIdNumber(row.value)}
                      </text>
                    </motion.g>
                  </g>
                );
              })}
            </svg>

            <p className="ila13-chart-caption">
              Data awal yang sudah berkode: Sangir 18 dan Sungai Pagu 32.
            </p>

            {matchedIds.length > 0 ? (
              <div className="ila13-matched-strip" aria-label="Catatan yang sudah masuk">
                {MATCHER_ENTRIES.filter((entry) => matchedIds.includes(entry.id)).map((entry) => (
                  <span key={entry.id} className="ila13-matched-pill">
                    {entry.rawLabel} = {entry.targetCode}
                  </span>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      ) : activeStep === 2 ? (
        <>
          <div className="ila13-pair-grid">
            <section className="ila13-opd-card" aria-label="Tabel OPD A">
              <h2 className="ila13-opd-heading">Tabel OPD A</h2>
              <div className="ila-table-wrap">
                <table className="ila-table">
                  <thead>
                    <tr>
                      <th>Nama Wilayah</th>
                      <th className="ila-num-col">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MISLED_OPD_A_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td>{row.name}</td>
                        <td className="ila-num-col">{formatIdNumber(row.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="ila13-opd-card" aria-label="Tabel OPD B">
              <h2 className="ila13-opd-heading">Tabel OPD B</h2>
              <div className="ila-table-wrap">
                <table className="ila-table">
                  <thead>
                    <tr>
                      <th>Nama Wilayah</th>
                      <th className="ila-num-col">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MISLED_OPD_B_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td>{row.name}</td>
                        <td className="ila-num-col">{formatIdNumber(row.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="ila-choice-list" role="radiogroup" aria-label="Pilih dampak penggabungan">
            {misledChoices.map((choice) => {
              const selected = misledChoice === choice.id;
              const isLocked = misledResult !== null;
              const toneClass =
                isLocked && selected
                  ? misledResult.status === "right"
                    ? "ila-choice-card--right"
                    : "ila-choice-card--wrong"
                  : selected
                    ? "ila-choice-card--selected"
                    : "";

              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isLocked}
                  onClick={() => setMisledChoice(choice.id)}
                  className={`ila-choice-card ${toneClass}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <section className="ila-card ila13-raw-box" aria-label="Rekap mentah Puskesmas">
            <h2 className="ila13-raw-heading">Rekap Mentah dari Puskesmas</h2>
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th>Wilayah</th>
                    <th className="ila-num-col">Kasus</th>
                  </tr>
                </thead>
                <tbody>
                  {TRANSFER_RAW_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td className="ila-num-col">{formatIdNumber(row.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="ila-choice-grid" role="radiogroup" aria-label="Pilih susunan tabel yang aman">
            {transferChoices.map((option) => {
              const selected = transferChoice === option.id;
              const isLocked = transferResult !== null;
              const toneClass =
                isLocked && selected
                  ? transferResult.status === "right"
                    ? "ila-choice-card--right"
                    : "ila-choice-card--wrong"
                  : selected
                    ? "ila-choice-card--selected"
                    : "";

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isLocked}
                  onClick={() => setTransferChoice(option.id)}
                  className={`ila-choice-card ${toneClass}`}
                  style={{ justifyContent: "flex-start" }}
                >
                  <span className="ila13-preview-caption">{option.caption}</span>
                  <table className="ila-mini-table">
                    <thead className="ila13-mini-head">
                      <tr>
                        <th scope="col">{option.headers[0]}</th>
                        <th scope="col">{option.headers[1]}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {option.rows.map((row) => (
                        <tr key={row.name}>
                          <td>{row.name}</td>
                          <td>{formatIdNumber(row.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </button>
              );
            })}
          </div>
        </>
      )}
    </IlaShell>
  );
}
