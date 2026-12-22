"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  DEFINITION_OPTIONS,
  QUIZ_QUESTIONS,
  REGISTER_BREAKDOWN,
  REGISTER_SAMPLE_ROWS,
  TOTAL_STEPS,
  canAdvanceFromStep,
  canShowWhy,
  createInitialKelas51State,
  getActiveCount,
  getDefinitionBreakdown,
  getWrongFeedback,
  goToNextStep,
  goToPreviousStep,
  hasExploredBothDefinitions,
  retryChoice,
  selectChoice,
  selectDefinition,
  submitChoice,
  toggleWhy,
  type DefinitionId,
  type QuestionId,
} from "@/domain/learning/kelas-5-1";
import { shuffled } from "@/domain/learning/practice-queue";
import {
  resolveErrorFeedbackAnimation,
  resolveMotionTransition,
} from "@/domain/learning/ila-motion";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import "./langkah-5-1.css";

export interface Langkah51Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const STEP_PROMPTS = {
  0: {
    prompt: "Catatan yang sama bisa menghasilkan dua angka berbeda",
    subprompt:
      "Coba kedua tombol definisi di bawah untuk melihat bagaimana jumlahnya berubah dari satu catatan layanan.",
  },
  1: QUIZ_QUESTIONS.sameRegister,
  2: QUIZ_QUESTIONS.misledLeader,
  3: QUIZ_QUESTIONS.educationTransfer,
} as const;

const UNIQUE_RATIO_PCT =
  (REGISTER_BREAKDOWN.uniquePatients / REGISTER_BREAKDOWN.totalVisits) * 100;
const REPEAT_RATIO_PCT =
  (REGISTER_BREAKDOWN.repeatAndReferral / REGISTER_BREAKDOWN.totalVisits) * 100;

function PrismSplitIllustration() {
  return (
    <svg
      className="l51-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Satu berkas catatan yang dibelokkan prisma definisi menjadi dua angka berbeda yaitu 412 dan 389"
    >
      {/* Subtle grounded baseline */}
      <line
        x1="28"
        y1="142"
        x2="412"
        y2="142"
        stroke="#DCE5EE"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Incoming single beam from spotlight ("Satu catatan") */}
      <polygon points="84,74 176,68 176,96 84,90" fill="#E0F2FE" opacity="0.9" />
      <line
        x1="84"
        y1="74"
        x2="176"
        y2="68"
        stroke="#0E1A2B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="84"
        y1="90"
        x2="176"
        y2="96"
        stroke="#0E1A2B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <text
        x="128"
        y="61"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        fill="#0E1A2B"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Satu catatan
      </text>

      {/* Spotlight housing on the left with hard-offset depth */}
      <rect x="29" y="61" width="54" height="44" rx="10" fill="#0E1A2B" opacity="0.16" />
      <rect
        x="26"
        y="58"
        width="54"
        height="44"
        rx="10"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Lens snout */}
      <path
        d="M80 68 L92 64 L92 100 L80 96 Z"
        fill="#009FE3"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Lamp stand */}
      <path
        d="M53 102 L44 142 M53 102 L62 142 M40 142 L66 142"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tiny paper stack lines inside spotlight body */}
      <line x1="37" y1="73" x2="66" y2="73" stroke="#0E1A2B" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="37" y1="81" x2="60" y2="81" stroke="#009FE3" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="37" y1="89" x2="54" y2="89" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />

      {/* Diverging upper beam (Sky Azure -> 412) */}
      <polygon points="222,68 332,26 332,68 226,80" fill="#009FE3" opacity="0.22" />
      <line x1="222" y1="68" x2="332" y2="26" stroke="#0073A8" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="226" y1="80" x2="332" y2="68" stroke="#009FE3" strokeWidth="1.4" strokeLinecap="round" />

      {/* Diverging lower beam (Warm Amber -> 389) */}
      <polygon points="226,84 332,96 332,136 222,96" fill="#F59E0B" opacity="0.24" />
      <line x1="226" y1="84" x2="332" y2="96" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="222" y1="96" x2="332" y2="136" stroke="#B45309" strokeWidth="1.6" strokeLinecap="round" />

      {/* Prism hard-offset depth */}
      <polygon points="204,35 256,125 152,125" fill="#0E1A2B" opacity="0.14" />

      {/* Central faceted optical prism ("Definisi") */}
      <polygon
        points="200,30 252,120 148,120"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Internal prism facet */}
      <polygon points="200,30 218,120 148,120" fill="#EBF8FE" opacity="0.85" />
      <line
        x1="200"
        y1="30"
        x2="218"
        y2="120"
        stroke="#0E1A2B"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <text
        x="200"
        y="138"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        fill="#4A5B70"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Definisi
      </text>

      {/* Upper spotlight landing disc: 412 (Sky Azure) */}
      <rect x="333" y="25" width="81" height="46" rx="23" fill="#0E1A2B" opacity="0.15" />
      <rect
        x="330"
        y="22"
        width="81"
        height="46"
        rx="23"
        fill="#EBF8FE"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />
      <text
        x="370.5"
        y="46"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        fill="#0073A8"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        412
      </text>
      <text
        x="370.5"
        y="59"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="#0E1A2B"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Semua
      </text>

      {/* Lower spotlight landing disc: 389 (Warm Amber) */}
      <rect x="333" y="95" width="81" height="46" rx="23" fill="#0E1A2B" opacity="0.15" />
      <rect
        x="330"
        y="92"
        width="81"
        height="46"
        rx="23"
        fill="#FFFBEB"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />
      <text
        x="370.5"
        y="116"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        fill="#B45309"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        389
      </text>
      <text
        x="370.5"
        y="129"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="#0E1A2B"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Unik
      </text>
    </svg>
  );
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getStepQuestionId(stepIndex: number): QuestionId | null {
  if (stepIndex === 1) return "sameRegister";
  if (stepIndex === 2) return "misledLeader";
  if (stepIndex === 3) return "educationTransfer";
  return null;
}

export function Langkah51({ title, nextHref, nextLabel }: Langkah51Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("5-1", TOTAL_STEPS);
  const [state, setState] = useState(createInitialKelas51State);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveStartedRef = useRef(false);

  const runSave = useCallback(() => {
    setSaveState("saving");
    completeLangkah(5, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, []);

  useEffect(() => {
    if (!showSummary || saveStartedRef.current) return;
    saveStartedRef.current = true;
    completeLangkah(5, 1)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [showSummary]);

  const handleReplay = () => {
    saveStartedRef.current = false;
    clearStep();
    setShuffleSeed((prev) => prev + 1);
    setState(createInitialKelas51State());
    setShowSummary(false);
    setSaveState("idle");
  };

  const activeQuestionId = getStepQuestionId(step);
  const activeQuestion = activeQuestionId ? QUIZ_QUESTIONS[activeQuestionId] : null;
  const activeQuestionState = activeQuestionId ? state.questions[activeQuestionId] : null;

  const shuffledOptions = useMemo(
    () =>
      activeQuestion
        ? shuffled(activeQuestion.options, seededRandom(5100 + step + shuffleSeed * 10))
        : [],
    [activeQuestion, step, shuffleSeed]
  );

  const activeDef = state.activeDefinition;
  const activeCount = getActiveCount(activeDef);
  const breakdown = getDefinitionBreakdown(activeDef);
  const exploredBoth = hasExploredBothDefinitions(state);

  const syncedState = { ...state, currentStep: step };
  const canGoBack = !showSummary && step > 0;
  const handleBack = () => {
    const prev = goToPreviousStep(syncedState);
    setStep(prev.currentStep);
  };

  let feedback: IlaDockFeedback | null = null;
  let whyOpen = false;
  let onToggleWhy: (() => void) | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => {
    const next = goToNextStep(syncedState);
    setStep(next.currentStep);
  };

  if (step === 0) {
    primaryLabel = "Lanjut";
    primaryDisabled = !canAdvanceFromStep(syncedState, 0);
    feedback = null;
  } else if (activeQuestionId && activeQuestion && activeQuestionState) {
    const showWhy = canShowWhy(activeQuestionState);
    whyOpen = activeQuestionState.whyOpen;
    onToggleWhy = showWhy
      ? () => setState((prev) => toggleWhy(prev, activeQuestionId))
      : undefined;

    if (activeQuestionState.status === "wrong") {
      feedback = {
        kind: "wrong",
        label: getWrongFeedback(activeQuestionId, activeQuestionState.selectedId),
        showWhy,
        whyText: activeQuestion.whyText,
      };
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      onPrimary = () => setState((prev) => retryChoice(prev, activeQuestionId));
    } else if (activeQuestionState.status === "right") {
      feedback = {
        kind: "right",
        label: activeQuestion.rightLabel,
        showWhy,
        whyText: activeQuestion.whyText,
      };
      primaryLabel = step === TOTAL_STEPS - 1 ? "Lihat ringkasan" : "Lanjut";
      primaryDisabled = false;
      onPrimary = () => {
        if (step === TOTAL_STEPS - 1) {
          clearStep();
          setShowSummary(true);
        } else {
          const next = goToNextStep(syncedState);
          setStep(next.currentStep);
        }
      };
    } else {
      feedback = null;
      primaryLabel = "Periksa";
      primaryDisabled = !activeQuestionState.selectedId;
      onPrimary = () => setState((prev) => submitChoice(prev, activeQuestionId));
    }
  }

  const promptCopy = STEP_PROMPTS[step as keyof typeof STEP_PROMPTS];

  const handleToggleDef = (id: DefinitionId) => {
    setState((prev) => selectDefinition(prev, id));
  };

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={showSummary}
      prompt={promptCopy.prompt}
      subprompt={promptCopy.subprompt}
      wide={step === 0}
      canGoBack={canGoBack}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={onToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {showSummary ? (
        <IlaSummaryCard
          conceptTitle="Definisi dalam Standar Data"
          visual={<PrismSplitIllustration />}
          ruleText="Definisi menetapkan batas jelas tentang catatan mana yang ikut dihitung dan mana yang tidak."
          conceptNote="Sebelum menggabungkan atau membandingkan angka antar OPD, sepakati satu definisi yang sama terlebih dulu."
          saveState={saveState}
          onRetrySave={runSave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!showSummary && step === 0 ? (
        <div className="ila-card l51-live-card">
          <div
            className={`l51-readout-row ${
              activeDef === "unique_patients" ? "l51-readout-row--amber" : ""
            }`}
          >
            <div className="l51-readout-meta">
              <span className="l51-sample-tag">Angka contoh</span>
              <h2 className="l51-register-name">Catatan layanan kesehatan bulanan</h2>
              <p className="l51-register-sub">
                {activeDef === "all_visits"
                  ? "Menampilkan seluruh baris kunjungan yang tercatat"
                  : "Menampilkan jumlah pasien unik tanpa kontrol ulang dan rujukan"}
              </p>
            </div>
            <div className="l51-readout-value-wrap" aria-live="polite">
              <motion.span
                key={activeCount}
                className={`l51-readout-value ${
                  activeDef === "unique_patients" ? "l51-readout-value--amber" : ""
                }`}
                initial={prefersReduced ? { opacity: 0.7 } : { opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                {activeCount}
              </motion.span>
              <span className="l51-readout-unit">
                {activeDef === "all_visits" ? "kunjungan" : "pasien unik"}
              </span>
            </div>
          </div>

          <div className="l51-toggle-grid" role="radiogroup" aria-label="Pilih definisi hitungan">
            {DEFINITION_OPTIONS.map((option) => {
              const isSelected = activeDef === option.id;
              const isVisited = state.visitedDefinitions.includes(option.id);
              const activeClass =
                isSelected && option.id === "all_visits"
                  ? "l51-toggle-btn--active-azure"
                  : isSelected && option.id === "unique_patients"
                    ? "l51-toggle-btn--active-amber"
                    : "";

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleToggleDef(option.id)}
                  className={`l51-toggle-btn ${activeClass}`}
                >
                  <div className="l51-toggle-top">
                    <span className="l51-toggle-name">{option.shortLabel}</span>
                    <span className="l51-toggle-state">
                      {isSelected
                        ? "Aktif"
                        : isVisited
                          ? "Sudah dicoba"
                          : "Belum dicoba"}
                    </span>
                  </div>
                  <p className="l51-toggle-desc">{option.label}</p>
                  <span className="l51-toggle-count">{option.count}</span>
                </button>
              );
            })}
          </div>

          <div className="ila-card--inset l51-breakdown">
            <div className="l51-breakdown-header">
              <span>Rincian isi angka aktif</span>
              <span className="l51-breakdown-formula">
                {activeDef === "all_visits"
                  ? `${breakdown.includedUnique} pasien unik + ${breakdown.includedRepeat} kontrol ulang dan rujukan = ${breakdown.total} total kunjungan`
                  : `${breakdown.includedUnique} pasien unik (tanpa ${breakdown.excludedRepeat} kontrol ulang dan rujukan) = ${breakdown.total}`}
              </span>
            </div>
            <div className="l51-bar-track" aria-hidden="true">
              <div
                className="l51-bar-unique"
                style={{ width: `${UNIQUE_RATIO_PCT}%` }}
              />
              <motion.div
                className="l51-bar-repeat"
                style={{ width: `${REPEAT_RATIO_PCT}%` }}
                initial={false}
                animate={{
                  scaleX: activeDef === "all_visits" ? 1 : 0,
                  opacity: activeDef === "all_visits" ? 1 : 0,
                }}
                transition={resolveMotionTransition("springLayout", prefersReduced)}
              />
            </div>
            <div className="l51-bar-legend">
              <span className="l51-legend-item">
                <span className="l51-legend-swatch l51-legend-swatch--azure" />
                389 pasien unik
              </span>
              <span className="l51-legend-item">
                <span
                  className={`l51-legend-swatch ${
                    activeDef === "all_visits"
                      ? "l51-legend-swatch--amber"
                      : "l51-legend-swatch--muted"
                  }`}
                />
                {activeDef === "all_visits"
                  ? "23 kontrol ulang dan rujukan (dihitung)"
                  : "23 kontrol ulang dan rujukan (dikeluarkan)"}
              </span>
            </div>
          </div>

          <div>
            <div className="l51-register-caption">
              <span>Potongan baris dari catatan yang sama (Angka contoh)</span>
              <span>
                {exploredBoth
                  ? "Kedua definisi sudah dicoba"
                  : "Coba definisi lainnya untuk melanjutkan"}
              </span>
            </div>
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Pasien</th>
                    <th>Jenis baris</th>
                    <th className="ila-num-col">Status hitung</th>
                  </tr>
                </thead>
                <tbody>
                  {REGISTER_SAMPLE_ROWS.map((row) => {
                    const isFirst = row.visitType === "first";
                    const excluded = activeDef === "unique_patients" && !isFirst;
                    const rowClass = excluded
                      ? "l51-row-excluded"
                      : !isFirst
                        ? "l51-row-included-repeat"
                        : "";
                    const pillClass = excluded
                      ? "l51-status-pill--out"
                      : isFirst
                        ? "l51-status-pill--in"
                        : "l51-status-pill--repeat";

                    return (
                      <tr key={row.id} className={rowClass}>
                        <td className="ila-metric">{row.code}</td>
                        <td>{row.patientLabel}</td>
                        <td>{row.visitTypeLabel}</td>
                        <td className="ila-num-col">
                          <span className={`l51-status-pill ${pillClass}`}>
                            {excluded ? "Tidak ikut" : "Dihitung"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="ila-sum-row">
                    <td colSpan={3}>Total baris tercatat pada catatan penuh</td>
                    <td className="ila-num-col">{activeCount}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {!showSummary && step === 1 && activeQuestion && activeQuestionState ? (
        <>
          <div className="l51-compare-grid">
            <div className="l51-compare-card l51-compare-card--azure">
              <div className="l51-compare-head">
                <h2 className="l51-compare-title">Definisi A</h2>
                <span className="l51-compare-badge l51-compare-badge--azure">Angka contoh</span>
              </div>
              <p className="l51-compare-metric">412</p>
              <p className="l51-compare-text">
                Semua kunjungan termasuk kontrol ulang dan rujukan (389 + 23).
              </p>
            </div>
            <div className="l51-compare-card l51-compare-card--amber">
              <div className="l51-compare-head">
                <h2 className="l51-compare-title">Definisi B</h2>
                <span className="l51-compare-badge l51-compare-badge--amber">Angka contoh</span>
              </div>
              <p className="l51-compare-metric">389</p>
              <p className="l51-compare-text">
                Pasien unik yang tercatat pertama kali tanpa kontrol ulang dan rujukan.
              </p>
            </div>
          </div>

          <QuestionChoiceList
            options={shuffledOptions}
            questionState={activeQuestionState}
            correctOptionId={activeQuestion.correctOptionId}
            prefersReduced={prefersReduced}
            onSelect={(optionId) =>
              setState((prev) => selectChoice(prev, "sameRegister", optionId))
            }
          />
        </>
      ) : null}

      {!showSummary && step === 2 && activeQuestion && activeQuestionState ? (
        <>
          <div className="l51-compare-grid">
            <div className="l51-compare-card l51-compare-card--azure">
              <div className="l51-compare-head">
                <h2 className="l51-compare-title">Kecamatan A</h2>
                <span className="l51-compare-badge l51-compare-badge--azure">Definisi A</span>
              </div>
              <p className="l51-compare-metric">412</p>
              <p className="l51-compare-text">
                Semua kunjungan termasuk kontrol ulang dan rujukan (Angka contoh).
              </p>
            </div>
            <div className="l51-compare-card l51-compare-card--amber">
              <div className="l51-compare-head">
                <h2 className="l51-compare-title">Kecamatan B</h2>
                <span className="l51-compare-badge l51-compare-badge--amber">Definisi B</span>
              </div>
              <p className="l51-compare-metric">389</p>
              <p className="l51-compare-text">
                Hanya pasien unik pertama kali tanpa kontrol ulang dan rujukan (Angka contoh).
              </p>
            </div>
          </div>

          <QuestionChoiceList
            options={shuffledOptions}
            questionState={activeQuestionState}
            correctOptionId={activeQuestion.correctOptionId}
            prefersReduced={prefersReduced}
            onSelect={(optionId) =>
              setState((prev) => selectChoice(prev, "misledLeader", optionId))
            }
          />
        </>
      ) : null}

      {!showSummary && step === 3 && activeQuestion && activeQuestionState ? (
        <>
          <div className="l51-compare-grid">
            <div className="l51-compare-card l51-compare-card--azure">
              <div className="l51-compare-head">
                <h2 className="l51-compare-title">Sekolah X</h2>
                <span className="l51-compare-badge l51-compare-badge--azure">Angka contoh</span>
              </div>
              <p className="l51-compare-metric">318</p>
              <p className="l51-compare-text">
                Menghitung siswa terdaftar di daftar hadir ditambah siswa pindah masuk yang belum terverifikasi.
              </p>
            </div>
            <div className="l51-compare-card l51-compare-card--amber">
              <div className="l51-compare-head">
                <h2 className="l51-compare-title">Sekolah Y</h2>
                <span className="l51-compare-badge l51-compare-badge--amber">Angka contoh</span>
              </div>
              <p className="l51-compare-metric">274</p>
              <p className="l51-compare-text">
                Hanya menghitung siswa yang sudah tercatat aktif di daftar hadir semester ini.
              </p>
            </div>
          </div>

          <QuestionChoiceList
            options={shuffledOptions}
            questionState={activeQuestionState}
            correctOptionId={activeQuestion.correctOptionId}
            prefersReduced={prefersReduced}
            onSelect={(optionId) =>
              setState((prev) => selectChoice(prev, "educationTransfer", optionId))
            }
          />
        </>
      ) : null}
    </IlaShell>
  );
}

function QuestionChoiceList({
  options,
  questionState,
  correctOptionId,
  prefersReduced,
  onSelect,
}: {
  readonly options: readonly { readonly id: string; readonly label: string }[];
  readonly questionState: {
    readonly selectedId: string | null;
    readonly lockedWrongIds: readonly string[];
    readonly status: "idle" | "wrong" | "right";
  };
  readonly correctOptionId: string;
  readonly prefersReduced: boolean;
  readonly onSelect: (optionId: string) => void;
}) {
  return (
    <div className="ila-choice-list" role="radiogroup" aria-label="Pilihan jawaban">
      {options.map((option) => {
        const isSelected = questionState.selectedId === option.id;
        const isLockedWrong = questionState.lockedWrongIds.includes(option.id);
        const isRightReveal =
          questionState.status === "right" && option.id === correctOptionId;
        const isWrongActive = questionState.status === "wrong" && isSelected;

        const stateClass = isRightReveal
          ? "ila-choice-card--right"
          : isLockedWrong
            ? "ila-choice-card--wrong"
            : isSelected
              ? "ila-choice-card--selected"
              : "";

        const disabled = questionState.status !== "idle" || isLockedWrong;
        const errorAnim = resolveErrorFeedbackAnimation(prefersReduced);

        return (
          <motion.button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onSelect(option.id)}
            className={`ila-choice-card ${stateClass}`}
            animate={
              isWrongActive
                ? { x: errorAnim.x, opacity: errorAnim.opacity }
                : { x: 0, opacity: 1 }
            }
            transition={{ duration: errorAnim.duration, ease: "easeInOut" }}
          >
            <span>{option.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
