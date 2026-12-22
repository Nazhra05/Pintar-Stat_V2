"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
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
import { shuffled } from "@/domain/learning/practice-queue";
import {
  FEEDBACK_COPY_2_2,
  LESSON_2_2_ID,
  SCREEN_1_ACTIVE_POSYANDU,
  SCREEN_1_BASES,
  SCREEN_2_CHOICES,
  SCREEN_2_CONTEXT,
  SCREEN_3_CHOICES,
  SCREEN_4_CHOICES,
  SCREEN_4_CONTEXT,
  TOTAL_STEPS_2_2,
  evaluateScreen1Exploration,
  evaluateScreen2Choice,
  evaluateScreen3Choice,
  evaluateScreen4Choice,
  getDenominatorCaption,
  type DenominatorBaseId,
  type ExplicitChoiceKind,
  type Screen2ChoiceId,
  type Screen3ChoiceId,
  type Screen4ChoiceId,
} from "@/domain/learning/kelas-2-2";
import "./langkah-2-2.css";

interface ExplicitScreenState<TId extends string> {
  readonly selectedId: TId | null;
  readonly verdict: ExplicitChoiceKind;
  readonly attempts: number;
  readonly locked: boolean;
  readonly showWhy: boolean;
  readonly whyText: string;
}

function createInitialExplicitState<TId extends string>(): ExplicitScreenState<TId> {
  return {
    selectedId: null,
    verdict: "idle",
    attempts: 0,
    locked: false,
    showWhy: false,
    whyText: "",
  };
}

function seededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function LivePercentBar({
  percent,
  label,
  prefersReduced,
}: {
  readonly percent: number;
  readonly label: string;
  readonly prefersReduced: boolean;
}) {
  const clipId = useId();
  const safeRatio = Math.max(0, Math.min(1, percent / 100));

  return (
    <div className="ila22-bar-stage">
      <svg
        className="ila22-bar-svg"
        viewBox="0 0 400 28"
        role="img"
        aria-label={label}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="400" height="28" rx="9" />
          </clipPath>
        </defs>
        <rect
          x="0.75"
          y="0.75"
          width="398.5"
          height="26.5"
          rx="9"
          fill="#eef3f8"
          stroke="#dce5ee"
          strokeWidth="1.5"
        />
        <g clipPath={`url(#${clipId})`}>
          <motion.rect
            x="0"
            y="0"
            width="400"
            height="28"
            fill="#009fe3"
            initial={false}
            animate={{ scaleX: safeRatio }}
            style={{ transformOrigin: "0px 14px" }}
            transition={resolveMotionTransition("springLayout", prefersReduced)}
          />
        </g>
        <line
          x1="200"
          y1="2"
          x2="200"
          y2="26"
          stroke="#0e1a2b"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      </svg>
      <div className="ila22-bar-ticks" aria-hidden="true">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

function SummaryArt() {
  const compactClipId = useId();
  const wideClipId = useId();

  return (
    <svg
      className="ila22-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Satu bagian bernilai 20 turun ke dua bingkai penyebut: bingkai 25 menunjukkan 80% dan bingkai 100 menunjukkan 20%"
    >
      <defs>
        <clipPath id={compactClipId}>
          <rect x="40" y="68" width="90" height="32" rx="7" />
        </clipPath>
        <clipPath id={wideClipId}>
          <rect x="40" y="118" width="360" height="32" rx="7" />
        </clipPath>
      </defs>

      {/* Subtle editorial ink accents in top-right */}
      <circle
        cx="396"
        cy="28"
        r="10"
        fill="none"
        stroke="#009fe3"
        strokeWidth="1.8"
      />
      <circle cx="412" cy="18" r="3.5" fill="#f59e0b" />
      <circle cx="378" cy="40" r="2.5" fill="#0e1a2b" fillOpacity="0.25" />

      {/* Dashed vertical projection guides connecting the single 20 block down to both frames */}
      <line
        x1="40"
        y1="48"
        x2="40"
        y2="148"
        stroke="#0e1a2b"
        strokeOpacity="0.3"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />
      <line
        x1="112"
        y1="48"
        x2="112"
        y2="148"
        stroke="#0e1a2b"
        strokeOpacity="0.3"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      {/* Single top part-block: 20 */}
      <rect
        x="43"
        y="17"
        width="72"
        height="34"
        rx="8"
        fill="#0e1a2b"
        fillOpacity="0.12"
      />
      <rect
        x="40"
        y="14"
        width="72"
        height="34"
        rx="8"
        fill="#009fe3"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <text
        x="76"
        y="36"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="16"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        20
      </text>
      <text
        x="126"
        y="35"
        fill="#4a5b70"
        fontSize="13"
        fontWeight="600"
      >
        Bagian yang sama
      </text>

      {/* Compact denominator frame: 25 -> 80% */}
      <rect
        x="43"
        y="71"
        width="90"
        height="32"
        rx="7"
        fill="#0e1a2b"
        fillOpacity="0.1"
      />
      <rect
        x="40"
        y="68"
        width="90"
        height="32"
        rx="7"
        fill="#fffbeb"
      />
      <g clipPath={`url(#${compactClipId})`}>
        <rect x="40" y="68" width="72" height="32" fill="#009fe3" />
      </g>
      <line
        x1="112"
        y1="68"
        x2="112"
        y2="100"
        stroke="#0e1a2b"
        strokeWidth="1.6"
      />
      <rect
        x="40"
        y="68"
        width="90"
        height="32"
        rx="7"
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <text
        x="76"
        y="89"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="13"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        20
      </text>
      <text
        x="146"
        y="89"
        fill="#4a5b70"
        fontSize="13"
        fontWeight="600"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        Penyebut 25
      </text>
      <rect
        x="244"
        y="72"
        width="54"
        height="24"
        rx="12"
        fill="#fffbeb"
        stroke="#f59e0b"
        strokeWidth="1.5"
      />
      <text
        x="271"
        y="88.5"
        textAnchor="middle"
        fill="#b45309"
        fontSize="13"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        80%
      </text>

      {/* Wide denominator frame: 100 -> 20% */}
      <rect
        x="43"
        y="121"
        width="360"
        height="32"
        rx="7"
        fill="#0e1a2b"
        fillOpacity="0.1"
      />
      <rect
        x="40"
        y="118"
        width="360"
        height="32"
        rx="7"
        fill="#ffffff"
      />
      <g clipPath={`url(#${wideClipId})`}>
        <rect x="40" y="118" width="72" height="32" fill="#009fe3" />
      </g>
      <line
        x1="112"
        y1="118"
        x2="112"
        y2="150"
        stroke="#0e1a2b"
        strokeWidth="1.6"
      />
      <rect
        x="40"
        y="118"
        width="360"
        height="32"
        rx="7"
        fill="none"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <text
        x="76"
        y="139"
        textAnchor="middle"
        fill="#0e1a2b"
        fontSize="13"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        20
      </text>
      <text
        x="128"
        y="139"
        fill="#4a5b70"
        fontSize="13"
        fontWeight="600"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        Penyebut 100
      </text>
      <rect
        x="332"
        y="122"
        width="56"
        height="24"
        rx="12"
        fill="#ebf8fe"
        stroke="#009fe3"
        strokeWidth="1.5"
      />
      <text
        x="360"
        y="138.5"
        textAnchor="middle"
        fill="#0073a8"
        fontSize="13"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        20%
      </text>
    </svg>
  );
}

export function Langkah22({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence(LESSON_2_2_ID, TOTAL_STEPS_2_2);
  const [showSummary, setShowSummary] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Screen 1 state (direct_instant)
  const [activeBase, setActiveBase] = useState<DenominatorBaseId | null>(null);
  const [visitedBases, setVisitedBases] = useState<DenominatorBaseId[]>([]);

  // Shuffled option orders (SSR-safe deterministic seed, rotated on replay)
  const s2Choices = useMemo(
    () => shuffled(SCREEN_2_CHOICES, seededRandom(2201 + shuffleSeed)),
    [shuffleSeed]
  );
  const s3Choices = useMemo(
    () => shuffled(SCREEN_3_CHOICES, seededRandom(2202 + shuffleSeed)),
    [shuffleSeed]
  );
  const s4Choices = useMemo(
    () => shuffled(SCREEN_4_CHOICES, seededRandom(2203 + shuffleSeed)),
    [shuffleSeed]
  );

  // Screen 2, 3, 4 states (explicit_commit)
  const [s2, setS2] = useState<ExplicitScreenState<Screen2ChoiceId>>(() =>
    createInitialExplicitState<Screen2ChoiceId>()
  );
  const [s3, setS3] = useState<ExplicitScreenState<Screen3ChoiceId>>(() =>
    createInitialExplicitState<Screen3ChoiceId>()
  );
  const [s4, setS4] = useState<ExplicitScreenState<Screen4ChoiceId>>(() =>
    createInitialExplicitState<Screen4ChoiceId>()
  );

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const didAttemptCompleteRef = useRef(false);

  const isSummary = showSummary;

  useEffect(() => {
    if (!isSummary || didAttemptCompleteRef.current) {
      return;
    }
    didAttemptCompleteRef.current = true;
    completeLangkah(2, 2)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isSummary]);

  const handleRetrySave = useCallback(() => {
    setSaveState("saving");
    completeLangkah(2, 2)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, []);

  const handleSelectBase = useCallback((baseId: DenominatorBaseId) => {
    setActiveBase(baseId);
    setVisitedBases((prev) => (prev.includes(baseId) ? prev : [...prev, baseId]));
  }, []);

  const handleReplay = useCallback(() => {
    setActiveBase(null);
    setVisitedBases([]);
    setS2(createInitialExplicitState<Screen2ChoiceId>());
    setS3(createInitialExplicitState<Screen3ChoiceId>());
    setS4(createInitialExplicitState<Screen4ChoiceId>());
    setSaveState("idle");
    didAttemptCompleteRef.current = false;
    setShowSummary(false);
    setShuffleSeed((prev) => prev + 1);
    clearStep();
  }, [clearStep]);

  const handleBack = useCallback(() => {
    if (step > 0) {
      setStep(step - 1);
    }
  }, [step, setStep]);

  const screen1Status = evaluateScreen1Exploration(visitedBases);
  const selectedBase = SCREEN_1_BASES.find((item) => item.id === activeBase) ?? null;

  const s2PreviewChoice = s2Choices.find((item) => item.id === s2.selectedId) ?? null;
  const s2PreviewPercent = s2PreviewChoice?.previewPercent ?? 0;

  const s4PreviewChoice = s4Choices.find((item) => item.id === s4.selectedId) ?? null;
  const s4PreviewPercent = s4PreviewChoice?.previewPercent ?? 0;

  let prompt: string | undefined;
  let subprompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (step === 0) {
    prompt = "Ada 20 posyandu aktif di Kecamatan Sangir. Coba ganti angka pembandingnya.";
    subprompt = "Pilih kedua dasar pembanding di bawah untuk melihat perubahan bar persentase.";
    primaryLabel = "Lanjut";
    primaryDisabled = !screen1Status.allTried;
    onPrimary = () => setStep(1);
    if (screen1Status.allTried) {
      feedback = {
        kind: "info",
        label: FEEDBACK_COPY_2_2.screen1Info,
      };
    }
  } else if (step === 1) {
    prompt = "Pimpinan ingin tahu: berapa persen siswa di kecamatan itu yang menerima beasiswa?";

    if (s2.verdict === "right") {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: s2.whyText || FEEDBACK_COPY_2_2.screen2RightWhy,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(2);
    } else if (s2.verdict === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: s2.showWhy,
        whyText: s2.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () =>
        setS2((prev) => ({
          ...prev,
          selectedId: null,
          verdict: "idle",
          locked: false,
          whyText: "",
        }));
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = s2.selectedId === null;
      onPrimary = () => {
        const result = evaluateScreen2Choice(s2.selectedId, s2.attempts);
        setS2((prev) => ({
          ...prev,
          verdict: result.kind,
          attempts: result.nextAttempts,
          locked: result.locked,
          showWhy: result.showWhy,
          whyText: result.whyText,
        }));
      };
    }
  } else if (step === 2) {
    prompt =
      "Sebuah laporan menulis '50% desa di Kecamatan X terdampak banjir' tanpa menyebut jumlah desanya. Ternyata Kecamatan X hanya punya 2 desa (1 desa terdampak). Mengapa angka 50% saja bisa menyesatkan pimpinan?";

    if (s3.verdict === "right") {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: s3.whyText || FEEDBACK_COPY_2_2.screen3RightWhy,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(3);
    } else if (s3.verdict === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: s3.showWhy,
        whyText: s3.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () =>
        setS3((prev) => ({
          ...prev,
          selectedId: null,
          verdict: "idle",
          locked: false,
          whyText: "",
        }));
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = s3.selectedId === null;
      onPrimary = () => {
        const result = evaluateScreen3Choice(s3.selectedId, s3.attempts);
        setS3((prev) => ({
          ...prev,
          verdict: result.kind,
          attempts: result.nextAttempts,
          locked: result.locked,
          showWhy: result.showWhy,
          whyText: result.whyText,
        }));
      };
    }
  } else if (step === 3) {
    prompt = "Berapa persen cakupan imunisasi balita yang tepat dilaporkan dari nagari ini?";

    if (s4.verdict === "right") {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: s4.whyText || FEEDBACK_COPY_2_2.screen4RightWhy,
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        setShowSummary(true);
        clearStep();
      };
    } else if (s4.verdict === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: s4.showWhy,
        whyText: s4.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () =>
        setS4((prev) => ({
          ...prev,
          selectedId: null,
          verdict: "idle",
          locked: false,
          whyText: "",
        }));
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = s4.selectedId === null;
      onPrimary = () => {
        const result = evaluateScreen4Choice(s4.selectedId, s4.attempts);
        setS4((prev) => ({
          ...prev,
          verdict: result.kind,
          attempts: result.nextAttempts,
          locked: result.locked,
          showWhy: result.showWhy,
          whyText: result.whyText,
        }));
      };
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={isSummary ? TOTAL_STEPS_2_2 - 1 : step}
      totalSteps={TOTAL_STEPS_2_2}
      isCompleteView={isSummary}
      prompt={isSummary ? undefined : prompt}
      subprompt={isSummary ? undefined : subprompt}
      canGoBack={step > 0 && !isSummary}
      onBack={handleBack}
      feedback={isSummary ? null : feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {!isSummary && step === 0 ? (
        <section className="ila-card ila22-panel" aria-label="Pengubah angka pembanding">
          <div className="ila22-fact-row">
            <span className="ila22-fact-label">Posyandu aktif di Sangir</span>
            <span className="ila22-fact-value">
              {formatIdNumber(SCREEN_1_ACTIVE_POSYANDU)} posyandu
            </span>
          </div>

          <div className="ila22-percent-head">
            <p
              className={`ila22-percent-readout ${
                selectedBase ? "" : "ila22-percent-readout--idle"
              }`}
              aria-live="polite"
            >
              {selectedBase ? `${formatIdNumber(selectedBase.percent)}%` : "0%"}
            </p>
            <p className="ila22-percent-base">
              {selectedBase
                ? `dari ${selectedBase.shortLabel}`
                : "Pilih salah satu pembanding di bawah"}
            </p>
          </div>

          <LivePercentBar
            percent={selectedBase ? selectedBase.percent : 0}
            label={
              selectedBase
                ? `Bar menunjukkan ${formatIdNumber(selectedBase.percent)} persen dari ${selectedBase.shortLabel}`
                : "Bar persentase masih kosong"
            }
            prefersReduced={prefersReduced}
          />

          <p className="ila22-bar-caption">
            {selectedBase
              ? getDenominatorCaption(selectedBase.id)
              : "Tekan satu tombol pembanding untuk melihat berapa persen posyandu aktif di dalamnya."}
          </p>

          <div className="ila22-toggle-grid">
            {SCREEN_1_BASES.map((base) => {
              const isSelected = activeBase === base.id;
              return (
                <button
                  key={base.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectBase(base.id)}
                  className="ila22-toggle-btn"
                >
                  <span>{base.label}</span>
                  <span className="ila22-toggle-dot" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {!isSummary && step === 1 ? (
        <section className="ila-card ila22-panel" aria-label="Pilih persentase siswa penerima beasiswa">
          <div className="ila22-data-card">
            <div className="ila22-data-row">
              <span className="ila22-data-label">Siswa penerima beasiswa di kecamatan</span>
              <span className="ila22-data-value">
                {formatIdNumber(SCREEN_2_CONTEXT.scholarshipCount)}
              </span>
            </div>
            <div className="ila22-data-row">
              <span className="ila22-data-label">Jumlah siswa di kecamatan tersebut</span>
              <span className="ila22-data-value">
                {formatIdNumber(SCREEN_2_CONTEXT.kecamatanStudents)}
              </span>
            </div>
            <div className="ila22-data-row">
              <span className="ila22-data-label">Jumlah siswa se-kabupaten</span>
              <span className="ila22-data-value">
                {formatIdNumber(SCREEN_2_CONTEXT.kabupatenStudents)}
              </span>
            </div>
          </div>

          <div className="ila22-preview-box">
            <div className="ila22-preview-head">
              <span className="ila22-preview-label">Pratinjau pilihanmu</span>
              <span
                className={`ila22-preview-value ${
                  s2PreviewChoice ? "" : "ila22-preview-value--idle"
                }`}
              >
                {s2PreviewChoice ? s2PreviewChoice.label : "Belum dipilih"}
              </span>
            </div>
            <LivePercentBar
              percent={s2PreviewPercent}
              label={
                s2PreviewChoice
                  ? `Pratinjau bar sebesar ${s2PreviewChoice.label}`
                  : "Bar pratinjau kosong"
              }
              prefersReduced={prefersReduced}
            />
          </div>

          <div className="ila-choice-grid" role="radiogroup" aria-label="Pilihan persentase">
            {s2Choices.map((choice) => {
              const isSelected = s2.selectedId === choice.id;
              const verdictClass =
                isSelected && s2.verdict === "right"
                  ? "ila-choice-card--right"
                  : isSelected && s2.verdict === "wrong"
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
                  disabled={s2.locked}
                  onClick={() => setS2((prev) => ({ ...prev, selectedId: choice.id }))}
                  className={`ila-choice-card ila22-choice-pct ${verdictClass}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {!isSummary && step === 2 ? (
        <section className="ila-card ila22-panel" aria-label="Evaluasi kutipan laporan persentase">
          <div className="ila22-clipping">
            <p className="ila22-clipping-quote">
              &ldquo;50% desa di Kecamatan X terdampak banjir&rdquo;
            </p>
            <p className="ila22-clipping-fact">
              Fakta di lapangan: Kecamatan X hanya memiliki 2 desa, dan 1 desa terdampak.
            </p>
          </div>

          <div className="ila-choice-list" role="radiogroup" aria-label="Alasan angka 50% bisa menyesatkan">
            {s3Choices.map((choice) => {
              const isSelected = s3.selectedId === choice.id;
              const verdictClass =
                isSelected && s3.verdict === "right"
                  ? "ila-choice-card--right"
                  : isSelected && s3.verdict === "wrong"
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
                  disabled={s3.locked}
                  onClick={() => setS3((prev) => ({ ...prev, selectedId: choice.id }))}
                  className={`ila-choice-card ${verdictClass}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {!isSummary && step === 3 ? (
        <section className="ila-card ila22-panel" aria-label="Pilih persentase cakupan imunisasi balita">
          <div className="ila22-data-card">
            <div className="ila22-data-row">
              <span className="ila22-data-label">Balita sudah diimunisasi</span>
              <span className="ila22-data-value">
                {formatIdNumber(SCREEN_4_CONTEXT.immunizedCount)}
              </span>
            </div>
            <div className="ila22-data-row">
              <span className="ila22-data-label">Balita sasaran di nagari</span>
              <span className="ila22-data-value">
                {formatIdNumber(SCREEN_4_CONTEXT.targetToddlers)}
              </span>
            </div>
            <div className="ila22-data-row">
              <span className="ila22-data-label">Total penduduk nagari</span>
              <span className="ila22-data-value">
                {formatIdNumber(SCREEN_4_CONTEXT.totalResidents)}
              </span>
            </div>
          </div>

          <div className="ila22-preview-box">
            <div className="ila22-preview-head">
              <span className="ila22-preview-label">Pratinjau pilihanmu</span>
              <span
                className={`ila22-preview-value ${
                  s4PreviewChoice ? "" : "ila22-preview-value--idle"
                }`}
              >
                {s4PreviewChoice ? s4PreviewChoice.label : "Belum dipilih"}
              </span>
            </div>
            <LivePercentBar
              percent={s4PreviewPercent}
              label={
                s4PreviewChoice
                  ? `Pratinjau bar sebesar ${s4PreviewChoice.label}`
                  : "Bar pratinjau kosong"
              }
              prefersReduced={prefersReduced}
            />
          </div>

          <div className="ila-choice-grid" role="radiogroup" aria-label="Pilihan persentase cakupan imunisasi">
            {s4Choices.map((choice) => {
              const isSelected = s4.selectedId === choice.id;
              const verdictClass =
                isSelected && s4.verdict === "right"
                  ? "ila-choice-card--right"
                  : isSelected && s4.verdict === "wrong"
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
                  disabled={s4.locked}
                  onClick={() => setS4((prev) => ({ ...prev, selectedId: choice.id }))}
                  className={`ila-choice-card ila22-choice-pct ${verdictClass}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {isSummary ? (
        <IlaSummaryCard
          conceptTitle="Persentase dan Penyebut"
          visual={<SummaryArt />}
          ruleText="Persentase selalu bergantung pada penyebutnya, jadi sertakan jumlah pembandingnya."
          conceptNote={
            <>
              Saat kamu mengganti pembanding dari 25 ke 100 posyandu, <strong>persentase</strong> ikut
              berubah walau jumlahnya tetap 20; angka pembanding inilah yang disebut{" "}
              <strong>penyebut</strong>.
            </>
          }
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
