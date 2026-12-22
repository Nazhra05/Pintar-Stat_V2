"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  MATURITY_RUNGS,
  S1_HABIT_CARDS,
  S2_OPTIONS,
  S3_EVIDENCE_ITEMS,
  S4_OPTIONS,
  SUMMARY_CONTENT,
  TOTAL_STEPS,
  computeReachedRung,
  evaluateExplicitChoice,
  evaluateS1HabitTap,
  evaluateS3Match,
  type ChoiceOption,
  type MaturityRungId,
  type S1HabitId,
} from "@/domain/learning/kelas-8-3";
import "./langkah-8-3.css";

interface Langkah83Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

interface ExplicitQuestionState {
  selectedId: string | null;
  lockedWrong: boolean;
  resolvedRight: boolean;
  attempts: number;
  feedback: IlaDockFeedback | null;
}

const INITIAL_EXPLICIT_STATE: ExplicitQuestionState = {
  selectedId: null,
  lockedWrong: false,
  resolvedRight: false,
  attempts: 0,
  feedback: null,
};

function AnnualLoopCrown({
  active,
  prefersReduced,
}: {
  readonly active: boolean;
  readonly prefersReduced: boolean;
}) {
  const strokeColor = active ? "#F59E0B" : "#94A3B8";
  const accentFill = active ? "#FFFBEB" : "#F7FAFC";
  const labelColor = active ? "#B45309" : "#4A5B70";

  return (
    <motion.svg
      className="l83-loop-svg"
      viewBox="0 0 210 68"
      fill="none"
      aria-hidden="true"
      initial={false}
      animate={{ opacity: active ? 1 : 0.72, scale: active ? 1 : 0.97 }}
      transition={resolveMotionTransition("springSnappy", prefersReduced)}
    >
      <path
        d="M36 58C36 28 70 14 108 14C146 14 176 28 176 54"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={active ? undefined : "6 5"}
      />
      <path
        d="M168 46L176 56L184 46"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M44 50L36 60L28 50"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="68"
        y="24"
        width="76"
        height="26"
        rx="13"
        fill={accentFill}
        stroke={active ? "#0E1A2B" : "#DCE5EE"}
        strokeWidth="1.6"
      />
      <text
        x="106"
        y="41"
        textAnchor="middle"
        fill={labelColor}
        fontSize="11.5"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        1x / tahun
      </text>
    </motion.svg>
  );
}

function MaturitySummaryArtwork() {
  return (
    <svg
      className="l83-summary-svg"
      viewBox="0 0 460 184"
      fill="none"
      role="img"
      aria-label="Ilustrasi tangga kematangan empat tahap dengan siklus reviu tahunan"
    >
      {/* Subtle geometric ground baseline */}
      <line
        x1="28"
        y1="164"
        x2="432"
        y2="164"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Orbital accent dots */}
      <circle cx="96" cy="52" r="4" fill="#009FE3" />
      <circle cx="408" cy="40" r="3.5" fill="#F59E0B" />
      <circle cx="244" cy="22" r="3" fill="#36B9A0" />

      {/* Continuous circular annual-review loop crowning steps 3 and 4 */}
      <path
        d="M276 74A46 46 0 1 1 364 56"
        stroke="#F59E0B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M362 66A46 46 0 0 1 284 82"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="5 5"
      />
      <path
        d="M356 49L365 58L372 47"
        stroke="#0E1A2B"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M286 89L276 80L272 91"
        stroke="#0E1A2B"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="284"
        y="37"
        width="72"
        height="24"
        rx="12"
        fill="#FFFBEB"
        stroke="#0E1A2B"
        strokeWidth="1.6"
      />
      <text
        x="320"
        y="53"
        textAnchor="middle"
        fill="#B45309"
        fontSize="11"
        fontWeight="700"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        1x / tahun
      </text>

      {/* Step 1: Catat */}
      <polygon points="122,126 132,120 132,158 122,164" fill="#DCE5EE" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="44,126 54,120 132,120 122,126" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="44" y="126" width="78" height="38" rx="4" fill="#EEF3F8" stroke="#0E1A2B" strokeWidth="1.8" />
      <text x="83" y="150" textAnchor="middle" fill="#0E1A2B" fontSize="13" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>
        1 Catat
      </text>

      {/* Step 2: Bakukan */}
      <polygon points="218,108 228,102 228,158 218,164" fill="#1D4ED8" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="136,108 146,102 228,102 218,108" fill="#60A5FA" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="136" y="108" width="82" height="56" rx="4" fill="#2563EB" stroke="#0E1A2B" strokeWidth="1.8" />
      <text x="177" y="140" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>
        2 Bakukan
      </text>

      {/* Step 3: Reviu Berkala */}
      <polygon points="316,90 326,84 326,158 316,164" fill="#0073A8" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="232,90 242,84 326,84 316,90" fill="#7DD3FC" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="232" y="90" width="84" height="74" rx="4" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
      <text x="274" y="130" textAnchor="middle" fill="#0E1A2B" fontSize="12" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>
        3 Reviu
      </text>

      {/* Step 4: Perbarui */}
      <polygon points="416,70 426,64 426,158 416,164" fill="#0F766E" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="330,70 340,64 426,64 416,70" fill="#99F6E4" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="330" y="70" width="86" height="94" rx="4" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.8" />
      <text x="373" y="120" textAnchor="middle" fill="#0E1A2B" fontSize="12" fontWeight="700" style={{ fontVariantNumeric: "tabular-nums" }}>
        4 Perbarui
      </text>
    </svg>
  );
}

export function Langkah83({ title, nextHref, nextLabel }: Langkah83Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [currentStep, setPersistedStep, clearPersistedStep] = useLessonStepPersistence(
    "kelas-8-3",
    TOTAL_STEPS
  );
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [whyOpen, setWhyOpen] = useState(false);

  // Screen 1 state (direct_instant staircase)
  const [s1PlacedIds, setS1PlacedIds] = useState<readonly S1HabitId[]>([]);
  const [s1MissCount, setS1MissCount] = useState(0);
  const [s1Feedback, setS1Feedback] = useState<IlaDockFeedback | null>(null);
  const [s1MissedActive, setS1MissedActive] = useState(false);

  // Screen 2 & Screen 4 state (explicit_commit)
  const [s2State, setS2State] = useState<ExplicitQuestionState>(INITIAL_EXPLICIT_STATE);
  const [s4State, setS4State] = useState<ExplicitQuestionState>(INITIAL_EXPLICIT_STATE);

  // Screen 3 state (direct_instant tap-to-match / drag-to-match)
  const [s3Matches, setS3Matches] = useState<Record<string, string>>({});
  const [s3MissCounts, setS3MissCounts] = useState<Record<string, number>>({});
  const [s3SelectedEvidenceId, setS3SelectedEvidenceId] = useState<string | null>(null);
  const [s3SelectedRungId, setS3SelectedRungId] = useState<MaturityRungId | null>(null);
  const [s3DragEvidenceId, setS3DragEvidenceId] = useState<string | null>(null);
  const [s3DragOverRungId, setS3DragOverRungId] = useState<MaturityRungId | null>(null);
  const [s3Feedback, setS3Feedback] = useState<IlaDockFeedback | null>(null);
  const [s3MissedEvidenceId, setS3MissedEvidenceId] = useState<string | null>(null);
  const [s3MissPulse, setS3MissPulse] = useState(0);

  const s1TimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const s3TimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (s1TimerRef.current) clearTimeout(s1TimerRef.current);
      if (s3TimerRef.current) clearTimeout(s3TimerRef.current);
    };
  }, []);

  const persistCompletion = useCallback(async () => {
    setSaveState("saving");
    try {
      await completeLangkah(8, 3);
      clearPersistedStep();
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, [clearPersistedStep]);

  const s1ReachedRung = computeReachedRung(s1PlacedIds);
  const s1Complete = s1ReachedRung === 4;
  const s3Complete = Object.keys(s3Matches).length === S3_EVIDENCE_ITEMS.length;

  // ---------- Handlers: Screen 1 ----------
  const handleS1HabitTap = (habitId: S1HabitId) => {
    if (s1PlacedIds.includes(habitId)) return;
    const result = evaluateS1HabitTap(s1PlacedIds, habitId, s1MissCount);
    setWhyOpen(false);
    setS1MissCount(result.nextMissCount);
    setS1Feedback({
      kind: result.feedbackKind,
      label: result.feedbackLabel,
      showWhy: result.showWhy,
      whyText: result.whyText,
    });

    if (result.ok) {
      setS1PlacedIds(result.nextPlacedIds);
      setS1MissedActive(false);
    } else {
      setS1MissedActive(true);
      if (s1TimerRef.current) clearTimeout(s1TimerRef.current);
      s1TimerRef.current = setTimeout(() => {
        setS1MissedActive(false);
      }, 650);
    }
  };

  // ---------- Handlers: Screen 2 & Screen 4 ----------
  const makeSelectHandler = (
    state: ExplicitQuestionState,
    setState: React.Dispatch<React.SetStateAction<ExplicitQuestionState>>
  ) => (optionId: string) => {
    if (state.lockedWrong || state.resolvedRight) return;
    setWhyOpen(false);
    setState((prev) => ({
      ...prev,
      selectedId: optionId,
      feedback: null,
    }));
  };

  const makePrimaryExplicitHandler = (
    options: readonly ChoiceOption[],
    state: ExplicitQuestionState,
    setState: React.Dispatch<React.SetStateAction<ExplicitQuestionState>>,
    onAdvance: () => void
  ) => () => {
    if (state.resolvedRight) {
      onAdvance();
      return;
    }
    if (state.lockedWrong) {
      setWhyOpen(false);
      setState((prev) => ({
        ...prev,
        selectedId: null,
        lockedWrong: false,
        feedback: null,
      }));
      return;
    }
    if (!state.selectedId) return;
    const result = evaluateExplicitChoice(options, state.selectedId, state.attempts);
    setWhyOpen(false);
    setState((prev) => ({
      ...prev,
      attempts: result.nextAttemptCount,
      lockedWrong: !result.ok,
      resolvedRight: result.ok,
      feedback: {
        kind: result.feedbackKind,
        label: result.feedbackLabel,
        showWhy: result.showWhy,
        whyText: result.whyText,
      },
    }));
  };

  // ---------- Handlers: Screen 3 ----------
  const attemptS3Pair = (evidenceId: string, rungId: MaturityRungId) => {
    const result = evaluateS3Match(s3Matches, evidenceId, rungId, s3MissCounts);
    setWhyOpen(false);
    setS3SelectedEvidenceId(null);
    setS3SelectedRungId(null);
    setS3DragEvidenceId(null);
    setS3DragOverRungId(null);
    setS3MissCounts(result.nextMissCounts);
    setS3Feedback({
      kind: result.feedbackKind,
      label: result.feedbackLabel,
      showWhy: result.showWhy,
      whyText: result.whyText,
    });

    if (result.ok) {
      setS3Matches(result.nextMatches);
      setS3MissedEvidenceId(null);
    } else {
      setS3MissedEvidenceId(evidenceId);
      setS3MissPulse((n) => n + 1);
      if (s3TimerRef.current) clearTimeout(s3TimerRef.current);
      s3TimerRef.current = setTimeout(() => {
        setS3MissedEvidenceId(null);
      }, 650);
    }
  };

  const handleS3EvidenceTap = (evidenceId: string) => {
    if (s3Matches[evidenceId]) return;
    if (s3SelectedRungId) {
      attemptS3Pair(evidenceId, s3SelectedRungId);
      return;
    }
    setS3SelectedEvidenceId((prev) => (prev === evidenceId ? null : evidenceId));
  };

  const handleS3RungTap = (rungId: MaturityRungId) => {
    const filled = Object.values(s3Matches).includes(rungId);
    if (filled) return;
    if (s3SelectedEvidenceId) {
      attemptS3Pair(s3SelectedEvidenceId, rungId);
      return;
    }
    setS3SelectedRungId((prev) => (prev === rungId ? null : rungId));
  };

  // ---------- Navigation ----------
  const goToStep = (next: number) => {
    setWhyOpen(false);
    setPersistedStep(next);
  };

  const handleBack = () => {
    if (currentStep <= 0) return;
    goToStep(currentStep - 1);
  };

  const handleFinish = () => {
    setWhyOpen(false);
    setIsCompleteView(true);
    void persistCompletion();
  };

  const handleReplay = () => {
    setWhyOpen(false);
    setIsCompleteView(false);
    setSaveState("idle");
    setS1PlacedIds([]);
    setS1MissCount(0);
    setS1Feedback(null);
    setS1MissedActive(false);
    setS2State(INITIAL_EXPLICIT_STATE);
    setS3Matches({});
    setS3MissCounts({});
    setS3SelectedEvidenceId(null);
    setS3SelectedRungId(null);
    setS3DragEvidenceId(null);
    setS3DragOverRungId(null);
    setS3Feedback(null);
    setS3MissedEvidenceId(null);
    setS4State(INITIAL_EXPLICIT_STATE);
    clearPersistedStep();
  };

  // ---------- Per-screen shell configuration ----------
  const handleS2Primary = makePrimaryExplicitHandler(S2_OPTIONS, s2State, setS2State, () =>
    goToStep(2)
  );
  const handleS4Primary = makePrimaryExplicitHandler(S4_OPTIONS, s4State, setS4State, handleFinish);

  let prompt = "";
  let subprompt = "";
  let wide = false;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => {};

  if (currentStep === 0) {
    prompt = "Pilih dua kebiasaan tahunan agar OPD ini naik ke tangga 3 dan 4.";
    subprompt =
      "OPD ini sudah mencatat kerja dan menetapkan SOP, tetapi belum pernah mengevaluasinya. Ketuk kebiasaan yang tepat.";
    wide = true;
    feedback = s1Feedback;
    primaryLabel = "Lanjut";
    primaryDisabled = !s1Complete;
    onPrimary = () => goToStep(1);
  } else if (currentStep === 1) {
    prompt =
      "OPD menyusun SOP Standar Data 3 tahun lalu dan tak pernah mengevaluasinya meski formulir pelaporan berubah. Mengapa kematangan OPD itu mandek?";
    subprompt = "Pilih satu alasan utama.";
    feedback = s2State.feedback;
    primaryLabel = s2State.resolvedRight
      ? "Lanjut"
      : s2State.lockedWrong
        ? "Coba lagi"
        : "Periksa";
    primaryDisabled = !s2State.resolvedRight && !s2State.lockedWrong && !s2State.selectedId;
    onPrimary = handleS2Primary;
  } else if (currentStep === 2) {
    prompt = "Cocokkan setiap bukti kerja OPD ke tangga kematangan yang tepat.";
    subprompt = "Ketuk bukti kerja lalu ketuk tangganya, atau geser langsung ke tangga tujuan.";
    wide = true;
    feedback = s3Feedback;
    primaryLabel = "Lanjut";
    primaryDisabled = !s3Complete;
    onPrimary = () => goToStep(3);
  } else {
    prompt =
      "Apa nama resmi penilaian sistematis BPS untuk mengukur tingkat kematangan statistik sektoral suatu instansi yang menghasilkan Indeks Pembangunan Statistik (IPS)?";
    subprompt = "Pilih satu nama resmi.";
    feedback = s4State.feedback;
    primaryLabel = s4State.resolvedRight
      ? "Lanjut"
      : s4State.lockedWrong
        ? "Coba lagi"
        : "Periksa";
    primaryDisabled = !s4State.resolvedRight && !s4State.lockedWrong && !s4State.selectedId;
    onPrimary = handleS4Primary;
  }

  const renderExplicitChoices = (
    groupLabel: string,
    options: readonly ChoiceOption[],
    state: ExplicitQuestionState,
    onSelect: (id: string) => void
  ) => (
    <div className="ila-choice-list" role="radiogroup" aria-label={groupLabel}>
      {options.map((opt) => {
        const isSelected = state.selectedId === opt.id;
        const statusClass =
          isSelected && state.resolvedRight
            ? "ila-choice-card--right"
            : isSelected && state.lockedWrong
              ? "ila-choice-card--wrong"
              : isSelected
                ? "ila-choice-card--selected"
                : "";
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={state.lockedWrong || state.resolvedRight}
            onClick={() => onSelect(opt.id)}
            className={`ila-choice-card ${statusClass}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <IlaShell
      title={title}
      stepId="8.3"
      currentStep={currentStep}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={!isCompleteView && currentStep > 0}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={() => setWhyOpen((open) => !open)}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<MaturitySummaryArtwork />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={SUMMARY_CONTENT.conceptNote}
          saveState={saveState}
          onRetrySave={() => {
            void persistCompletion();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : currentStep === 0 ? (
        <div className="l83-s1-grid">
          <div className="l83-stair-stage" aria-label="Tangga kematangan statistik sektoral empat tahap">
            <div className="l83-loop-crown">
              <AnnualLoopCrown active={s1Complete} prefersReduced={prefersReduced} />
            </div>

            <div className="l83-staircase">
              {MATURITY_RUNGS.map((rung) => {
                const isBase = rung.stepNumber <= 2;
                const isPlacedHabit =
                  (rung.id === "reviu" && s1PlacedIds.includes("reviu")) ||
                  (rung.id === "perbarui" && s1PlacedIds.includes("perbarui"));
                const isMarkerHere = rung.stepNumber === s1ReachedRung;

                const blockTone = isPlacedHabit
                  ? "l83-rung-block--filled"
                  : rung.stepNumber === 2
                    ? "l83-rung-block--active-base"
                    : isBase
                      ? "l83-rung-block--base"
                      : "l83-rung-block--empty";

                const detailCopy =
                  rung.id === "catat"
                    ? "Kegiatan sudah dicatat"
                    : rung.id === "bakukan"
                      ? "SOP sudah ditetapkan"
                      : isPlacedHabit
                        ? "Kebiasaan terpasang"
                        : "Belum ada";

                return (
                  <div key={rung.id} className="l83-rung-col">
                    <div className="l83-marker-slot">
                      {isMarkerHere ? (
                        <motion.span
                          layoutId="l83-opd-marker"
                          className="l83-opd-marker"
                          transition={resolveMotionTransition("springLayout", prefersReduced)}
                        >
                          OPD
                        </motion.span>
                      ) : null}
                    </div>
                    <motion.div
                      className={`l83-rung-block l83-rung-block--${rung.stepNumber} ${blockTone}`}
                      layout={false}
                      initial={false}
                      animate={{
                        scale: isPlacedHabit && !prefersReduced ? [0.97, 1] : 1,
                      }}
                      transition={resolveMotionTransition("springSnappy", prefersReduced)}
                    >
                      <span className="l83-rung-num">{rung.stepNumber}</span>
                      <span className="l83-rung-label">{rung.label}</span>
                      <p className="l83-rung-detail">{detailCopy}</p>
                    </motion.div>
                  </div>
                );
              })}
            </div>
            <div className="l83-stair-baseline" aria-hidden="true" />
          </div>

          <div className="l83-habit-pool" aria-label="Pilihan kebiasaan kerja OPD">
            {S1_HABIT_CARDS.filter((card) => !s1PlacedIds.includes(card.id)).map((card) => {
              const isMissCard = card.id === "diam" && s1MissedActive;
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  disabled={s1Complete}
                  onClick={() => handleS1HabitTap(card.id)}
                  className={`l83-habit-card ${isMissCard ? "l83-habit-card--miss" : ""}`}
                  animate={
                    isMissCard
                      ? prefersReduced
                        ? { opacity: [0.7, 1] }
                        : { x: [0, 12, 0] }
                      : { x: 0, opacity: s1Complete ? 0.55 : 1 }
                  }
                  transition={
                    isMissCard
                      ? { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                      : resolveMotionTransition("springSnappy", prefersReduced)
                  }
                >
                  {card.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : currentStep === 1 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="l83-timeline" aria-label="Riwayat SOP Standar Data OPD">
            <div className="l83-timeline-cell">
              <span className="l83-timeline-year">Tahun 1</span>
              <p className="l83-timeline-text">SOP Standar Data ditetapkan</p>
            </div>
            <div className="l83-timeline-cell">
              <span className="l83-timeline-year">Tahun 2</span>
              <p className="l83-timeline-text">Formulir pelaporan berubah, SOP tetap</p>
            </div>
            <div className="l83-timeline-cell">
              <span className="l83-timeline-year">Tahun 3</span>
              <p className="l83-timeline-text">Formulir berubah lagi, SOP tetap</p>
            </div>
          </div>

          {renderExplicitChoices(
            "Penyebab kematangan OPD mandek",
            S2_OPTIONS,
            s2State,
            makeSelectHandler(s2State, setS2State)
          )}
        </div>
      ) : currentStep === 2 ? (
        <div className="l83-s3-grid">
          <div className="l83-evidence-pool" aria-label="Daftar bukti kerja OPD">
            {S3_EVIDENCE_ITEMS.filter((item) => !s3Matches[item.id]).map((item) => {
              const isSelected = s3SelectedEvidenceId === item.id;
              const isMissed = s3MissedEvidenceId === item.id;
              return (
                <motion.div
                  key={item.id}
                  animate={
                    isMissed
                      ? prefersReduced
                        ? { opacity: [0.7, 1] }
                        : { x: [0, -10, 0] }
                      : { x: 0, opacity: 1 }
                  }
                  transition={
                    isMissed
                      ? { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                      : resolveMotionTransition("springSnappy", prefersReduced)
                  }
                  data-miss-pulse={isMissed ? s3MissPulse : 0}
                >
                  <button
                    type="button"
                    draggable
                    onDragStart={() => {
                      setS3DragEvidenceId(item.id);
                      setS3SelectedEvidenceId(item.id);
                    }}
                    onDragEnd={() => {
                      setS3DragEvidenceId(null);
                      setS3DragOverRungId(null);
                    }}
                    onClick={() => handleS3EvidenceTap(item.id)}
                    aria-pressed={isSelected}
                    className={`l83-evidence-tile ${
                      isMissed
                        ? "l83-evidence-tile--miss"
                        : isSelected
                          ? "l83-evidence-tile--selected"
                          : ""
                    }`}
                  >
                    {item.label}
                  </button>
                </motion.div>
              );
            })}
          </div>

          <div className="l83-target-list" aria-label="Empat tangga kematangan">
            {MATURITY_RUNGS.map((rung) => {
              const matchedItem = S3_EVIDENCE_ITEMS.find(
                (item) => s3Matches[item.id] === rung.id
              );
              const isMatched = Boolean(matchedItem);
              const isSelected = s3SelectedRungId === rung.id;
              const isDragOver = s3DragOverRungId === rung.id && !isMatched;
              const isReady = Boolean(s3SelectedEvidenceId) && !isMatched;

              return (
                <button
                  key={rung.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleS3RungTap(rung.id)}
                  onDragOver={(event) => {
                    if (isMatched) return;
                    event.preventDefault();
                    setS3DragOverRungId(rung.id);
                  }}
                  onDragLeave={() => {
                    setS3DragOverRungId((prev) => (prev === rung.id ? null : prev));
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (isMatched || !s3DragEvidenceId) return;
                    attemptS3Pair(s3DragEvidenceId, rung.id);
                  }}
                  aria-pressed={isSelected}
                  className={`l83-target-slot ${
                    isMatched
                      ? "l83-target-slot--matched"
                      : isSelected || isDragOver
                        ? "l83-target-slot--selected"
                        : isReady
                          ? "l83-target-slot--ready"
                          : ""
                  }`}
                >
                  <span className="l83-target-head">
                    <span className="l83-target-step">{rung.stepNumber}</span>
                    <span className="l83-target-title">{rung.label}</span>
                  </span>
                  {matchedItem ? (
                    <span className="l83-target-matched-copy">{matchedItem.label}</span>
                  ) : (
                    <span className="l83-target-placeholder">
                      {isReady ? "Ketuk untuk menempatkan" : "Pilih bukti kerja"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        renderExplicitChoices(
          "Nama resmi penilaian kematangan statistik sektoral BPS",
          S4_OPTIONS,
          s4State,
          makeSelectHandler(s4State, setS4State)
        )
      )}
    </IlaShell>
  );
}
