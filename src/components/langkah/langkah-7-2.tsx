"use client";

import { useCallback, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { useDataku } from "@/domain/learning/dataku-store";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  KECAMATAN_RECORDS,
  S2_QUESTION,
  S3_LATE_SUBMISSION_ID,
  S3_OFFLINE_ID,
  S3_QUESTION,
  S4_EDU_CASE,
  S4_QUESTION,
  TOTAL_STEPS,
  computeResponseRatePercent,
  computeS3Records,
  countMissingKecamatan,
  countReportedKecamatan,
  evaluateExplicitCommit,
  evaluateS1Tap,
  sumReportedKecamatan,
  type ExplicitCommitResult,
  type ExplicitQuestion,
  type KecamatanId,
  type S1TapResult,
} from "@/domain/learning/kelas-7-2";
import "./langkah-7-2.css";

interface ExplicitScreenState {
  readonly selectedId: string | null;
  readonly wrongAttempts: number;
  readonly result: ExplicitCommitResult | null;
}

const INITIAL_EXPLICIT_STATE: ExplicitScreenState = {
  selectedId: null,
  wrongAttempts: 0,
  result: null,
};

function KelengkapanSummaryArt() {
  return (
    <svg
      className="l72-summary-svg"
      viewBox="0 0 360 156"
      fill="none"
      role="img"
      aria-label="Ilustrasi tujuh petak wilayah Solok Selatan dengan petak terakhir masuk tepat ke tempatnya"
    >
      {/* Subtle connection lines between territory tiles */}
      <path
        d="M84 56L136 52M136 52L204 54M136 96L204 76M204 54L266 44M204 76L266 96"
        stroke="#DCE5EE"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Tile 1: Koto Parik Gadang Diateh (West) - Teal */}
      <rect x="44" y="34" width="46" height="82" rx="10" fill="#0E1A2B" />
      <rect
        x="42"
        y="30"
        width="46"
        height="82"
        rx="10"
        fill="#36B9A0"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="52" y="42" width="18" height="6" rx="3" fill="#FFFFFF" opacity="0.85" />

      {/* Tile 2: Sungai Pagu (Center-West) - Sky Soft */}
      <rect x="100" y="32" width="54" height="36" rx="10" fill="#0E1A2B" />
      <rect
        x="98"
        y="28"
        width="54"
        height="36"
        rx="10"
        fill="#BAE6FD"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="109" y="41" width="22" height="5" rx="2.5" fill="#0E1A2B" opacity="0.22" />

      {/* Tile 3: Pauh Duo (South-West) - White */}
      <rect x="100" y="80" width="54" height="40" rx="10" fill="#0E1A2B" />
      <rect
        x="98"
        y="76"
        width="54"
        height="40"
        rx="10"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="109" y="92" width="26" height="5" rx="2.5" fill="#009FE3" opacity="0.55" />

      {/* Tile 4: Sangir (Center) - Plum */}
      <rect x="164" y="36" width="58" height="72" rx="12" fill="#0E1A2B" />
      <rect
        x="162"
        y="32"
        width="58"
        height="72"
        rx="12"
        fill="#A855F7"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="191" cy="60" r="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" />
      <rect x="176" y="78" width="30" height="5" rx="2.5" fill="#FFFFFF" opacity="0.85" />

      {/* Tile 5: Sangir Batang Hari (North-East) - White */}
      <rect x="234" y="24" width="60" height="36" rx="10" fill="#0E1A2B" />
      <rect
        x="232"
        y="20"
        width="60"
        height="36"
        rx="10"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="244" y="34" width="24" height="5" rx="2.5" fill="#0E1A2B" opacity="0.2" />

      {/* Tile 6: Sangir Jujuan (East) - Teal Soft */}
      <rect x="234" y="70" width="60" height="34" rx="10" fill="#0E1A2B" />
      <rect
        x="232"
        y="66"
        width="60"
        height="34"
        rx="10"
        fill="#36B9A0"
        opacity="0.32"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Open target slot for Tile 7 (South-East) */}
      <rect
        x="232"
        y="110"
        width="62"
        height="30"
        rx="9"
        fill="#EBF8FE"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeDasharray="5 4"
      />

      {/* Tile 7: Clicking cleanly into place - Sky Azure */}
      <g transform="translate(248 92) rotate(-6)">
        <rect x="2" y="4" width="62" height="30" rx="9" fill="#0E1A2B" />
        <rect
          x="0"
          y="0"
          width="62"
          height="30"
          rx="9"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="11" y="12" width="28" height="5" rx="2.5" fill="#FFFFFF" />
      </g>

      {/* Warm Amber snap-spark accents (no gradients, no filters) */}
      <path
        d="M318 84L326 78M322 98L332 98M308 74L310 64"
        stroke="#F59E0B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="29" cy="112" r="4" fill="#F59E0B" />
      <circle cx="152" cy="16" r="3.5" fill="#009FE3" />
    </svg>
  );
}

function ExplicitChoices({
  question,
  state,
  onSelect,
}: {
  readonly question: ExplicitQuestion;
  readonly state: ExplicitScreenState;
  readonly onSelect: (optionId: string) => void;
}) {
  const locked = Boolean(state.result?.locked);

  return (
    <div className="ila-choice-list" role="radiogroup" aria-label={question.prompt}>
      {question.options.map((option) => {
        const isSelected = state.selectedId === option.id;
        let stateClass = "";
        if (locked && isSelected && state.result) {
          stateClass = state.result.isCorrect
            ? "ila-choice-card--right"
            : "ila-choice-card--wrong";
        } else if (isSelected) {
          stateClass = "ila-choice-card--selected";
        }

        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={locked}
            onClick={() => onSelect(option.id)}
            className={`ila-choice-card ${stateClass}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Langkah72({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [dataku, updateDataku] = useDataku();
  const [step, updateStep, clearStep] = useLessonStepPersistence("kelas-7-2", TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // S1 direct_instant state
  const [s1Flagged, setS1Flagged] = useState<readonly KecamatanId[]>([]);
  const [s1MissCounts, setS1MissCounts] = useState<Readonly<Partial<Record<KecamatanId, number>>>>(
    {}
  );
  const [s1LastWrongId, setS1LastWrongId] = useState<KecamatanId | null>(null);
  const [s1LastResult, setS1LastResult] = useState<S1TapResult | null>(null);

  // S2, S3, S4 explicit_commit state
  const [s2State, setS2State] = useState<ExplicitScreenState>(INITIAL_EXPLICIT_STATE);
  const [s3State, setS3State] = useState<ExplicitScreenState>(INITIAL_EXPLICIT_STATE);
  const [s4State, setS4State] = useState<ExplicitScreenState>(INITIAL_EXPLICIT_STATE);

  // Dock Kenapa? open state per screen
  const [whyOpenMap, setWhyOpenMap] = useState<Readonly<Record<number, boolean>>>({});

  const totalReportedS1 = useMemo(() => countReportedKecamatan(KECAMATAN_RECORDS), []);
  const totalMissingS1 = useMemo(() => countMissingKecamatan(KECAMATAN_RECORDS), []);
  const reportedRecordsS1 = useMemo(
    () => KECAMATAN_RECORDS.filter((k) => k.reportedValue !== null),
    []
  );
  const s1Sum = useMemo(() => sumReportedKecamatan(KECAMATAN_RECORDS), []);
  const s3Records = useMemo(() => computeS3Records(KECAMATAN_RECORDS), []);
  const s3Sum = useMemo(() => sumReportedKecamatan(s3Records), [s3Records]);
  const s4Percent = useMemo(
    () => computeResponseRatePercent(S4_EDU_CASE.reportedUnits, S4_EDU_CASE.totalUnits),
    []
  );

  const s1Complete = s1Flagged.length >= totalMissingS1;

  const saveCompletion = useCallback(async () => {
    setSaveState("saving");
    try {
      await completeLangkah(7, 2);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  const handleToggleWhy = useCallback(() => {
    setWhyOpenMap((prev) => ({ ...prev, [step]: !prev[step] }));
  }, [step]);

  const setWhyOpenForStep = useCallback((targetStep: number, open: boolean) => {
    setWhyOpenMap((prev) => ({ ...prev, [targetStep]: open }));
  }, []);

  const handleS1Tap = useCallback(
    (kecamatanId: KecamatanId) => {
      const next = evaluateS1Tap(KECAMATAN_RECORDS, s1Flagged, s1MissCounts, kecamatanId);
      setS1Flagged(next.flaggedIds);
      setS1MissCounts(next.missCounts);
      setS1LastResult(next);
      setS1LastWrongId(next.isCorrect ? null : kecamatanId);
      setWhyOpenForStep(0, false);
    },
    [s1Flagged, s1MissCounts, setWhyOpenForStep]
  );

  const handleSelectOption = useCallback((screenIndex: 1 | 2 | 3, optionId: string) => {
    const updater = (prev: ExplicitScreenState): ExplicitScreenState =>
      prev.result?.locked ? prev : { ...prev, selectedId: optionId };
    if (screenIndex === 1) setS2State(updater);
    if (screenIndex === 2) setS3State(updater);
    if (screenIndex === 3) setS4State(updater);
  }, []);

  const handleBack = useCallback(() => {
    if (step > 0) {
      updateStep(step - 1);
    }
  }, [step, updateStep]);

  const handleReplay = useCallback(() => {
    setS1Flagged([]);
    setS1MissCounts({});
    setS1LastWrongId(null);
    setS1LastResult(null);
    setS2State(INITIAL_EXPLICIT_STATE);
    setS3State(INITIAL_EXPLICIT_STATE);
    setS4State(INITIAL_EXPLICIT_STATE);
    setWhyOpenMap({});
    setSaveState("idle");
    setIsCompleteView(false);
    clearStep();
  }, [clearStep]);

  const currentExplicitState =
    step === 1 ? s2State : step === 2 ? s3State : step === 3 ? s4State : null;
  const currentQuestion =
    step === 1 ? S2_QUESTION : step === 2 ? S3_QUESTION : step === 3 ? S4_QUESTION : null;

  const handlePrimary = useCallback(() => {
    if (step === 0) {
      if (!s1Complete) return;
      updateStep(1);
      return;
    }

    if (!currentExplicitState || !currentQuestion) return;

    // Right answer -> advance
    if (currentExplicitState.result?.isCorrect) {
      if (step < TOTAL_STEPS - 1) {
        updateStep(step + 1);
      } else {
        clearStep();
        setIsCompleteView(true);
        void saveCompletion();
      }
      return;
    }

    // Wrong answer locked -> unlock choices (Coba lagi)
    if (currentExplicitState.result && !currentExplicitState.result.isCorrect) {
      const resetSelection = (prev: ExplicitScreenState): ExplicitScreenState => ({
        ...prev,
        selectedId: null,
        result: null,
      });
      if (step === 1) setS2State(resetSelection);
      if (step === 2) setS3State(resetSelection);
      if (step === 3) setS4State(resetSelection);
      setWhyOpenForStep(step, false);
      return;
    }

    // Check selected option (Periksa)
    if (!currentExplicitState.selectedId) return;
    const evaluated = evaluateExplicitCommit(
      currentQuestion,
      currentExplicitState.selectedId,
      currentExplicitState.wrongAttempts
    );
    const nextState: ExplicitScreenState = {
      selectedId: currentExplicitState.selectedId,
      wrongAttempts: evaluated.wrongAttempts,
      result: evaluated,
    };

    if (step === 1) setS2State(nextState);
    if (step === 2) setS3State(nextState);
    if (step === 3) {
      setS4State(nextState);
      if (evaluated.isCorrect) {
        updateDataku({
          ...dataku,
          qualityCheck: {
            ...dataku.qualityCheck,
            kelengkapanChecked: true,
          },
        });
      }
    }
    setWhyOpenForStep(step, false);
  }, [
    step,
    s1Complete,
    currentExplicitState,
    currentQuestion,
    updateStep,
    clearStep,
    saveCompletion,
    setWhyOpenForStep,
    updateDataku,
    dataku,
  ]);

  // Dock prompt / feedback / button config
  let prompt = "";
  let subprompt = "";
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let hasWhyToggle = false;

  if (!isCompleteView) {
    if (step === 0) {
      prompt = "Sentuh kecamatan yang laporannya belum masuk.";
      subprompt =
        "Periksa ketujuh kecamatan sebelum jumlah keluarga penerima bantuan pangan direkap.";
      if (s1LastResult) {
        feedback = {
          kind: s1LastResult.feedbackKind,
          label: s1LastResult.feedbackLabel,
          showWhy: s1LastResult.showWhy,
          whyText: s1LastResult.whyText,
        };
        hasWhyToggle = s1LastResult.showWhy && Boolean(s1LastResult.whyText);
      }
      primaryLabel = "Lanjut";
      primaryDisabled = !s1Complete;
    } else if (currentQuestion && currentExplicitState) {
      prompt = currentQuestion.prompt;
      subprompt = currentQuestion.subprompt;

      if (currentExplicitState.result) {
        feedback = {
          kind: currentExplicitState.result.feedbackKind,
          label: currentExplicitState.result.feedbackLabel,
          showWhy: currentExplicitState.result.showWhy,
          whyText: currentExplicitState.result.whyText,
        };
        hasWhyToggle =
          currentExplicitState.result.showWhy && Boolean(currentExplicitState.result.whyText);
        primaryLabel = currentExplicitState.result.isCorrect ? "Lanjut" : "Coba lagi";
        primaryDisabled = false;
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = !currentExplicitState.selectedId;
      }
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.2"
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={step === 0}
      canGoBack={!isCompleteView && step > 0}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={Boolean(whyOpenMap[step])}
      onToggleWhy={hasWhyToggle ? handleToggleWhy : undefined}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={handlePrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Kelengkapan Data"
          visual={<KelengkapanSummaryArt />}
          ruleText="Pastikan seluruh cakupan wilayah atau unit pelapor tercatat lengkap dan kosongnya laporan ditandai jelas sebelum tabel dikompilasi."
          conceptNote="Tadi kamu memeriksa seluruh 7 kecamatan di Solok Selatan, menahan diri untuk tidak mengisi angka 0 pada laporan yang belum masuk, dan menandai cakupan secara terbuka."
          saveState={saveState}
          onRetrySave={() => {
            void saveCompletion();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!isCompleteView && step === 0 ? (
        <>
          <div className="l72-map-stage">
            <svg
              className="l72-map-links"
              viewBox="0 0 800 320"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M120 120L300 62L500 120L700 62M300 185L500 120L700 190M500 120L700 270M120 120L300 185"
                stroke="#DCE5EE"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <div className="l72-cluster" role="group" aria-label="Peta skematik 7 kecamatan Solok Selatan">
              {KECAMATAN_RECORDS.map((kec) => {
                const isFlagged = s1Flagged.includes(kec.id);
                const isLastWrong = s1LastWrongId === kec.id;
                const stateClass = isFlagged
                  ? "l72-tile--flagged"
                  : isLastWrong
                    ? "l72-tile--wrong"
                    : "";
                const readout =
                  kec.reportedValue !== null ? formatIdNumber(kec.reportedValue) : "—";
                const unitText = isFlagged
                  ? "Belum melapor"
                  : kec.reportedValue !== null
                    ? "keluarga"
                    : "";

                return (
                  <motion.button
                    key={kec.id}
                    type="button"
                    aria-pressed={isFlagged}
                    aria-label={
                      kec.reportedValue !== null
                        ? `${kec.name}, ${readout} keluarga`
                        : `${kec.name}, belum ada angka`
                    }
                    onClick={() => handleS1Tap(kec.id)}
                    className={`l72-tile l72-tile--${kec.slot} ${stateClass}`}
                    animate={
                      isLastWrong && !prefersReduced
                        ? { scale: [0.985, 1] }
                        : { scale: 1 }
                    }
                    transition={resolveMotionTransition("springSnappy", prefersReduced)}
                  >
                    <span className="l72-tile-name">{kec.name}</span>
                    <span className="l72-tile-meta">
                      <span className="l72-tile-value">{readout}</span>
                      {unitText ? <span className="l72-tile-unit">{unitText}</span> : null}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="l72-status-strip" role="status" aria-live="polite">
            <span>
              {s1Flagged.length}/{totalMissingS1} wilayah belum melapor ditemukan
            </span>
            <span className="l72-status-muted">
              {totalReportedS1}/{KECAMATAN_RECORDS.length} terlaporkan
            </span>
          </div>
          <p className="ila-table-note">Angka contoh (satuan: keluarga).</p>
        </>
      ) : null}

      {!isCompleteView && step === 1 ? (
        <>
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col" className="ila-num-col">
                    Penerima (keluarga)
                  </th>
                </tr>
              </thead>
              <tbody>
                {reportedRecordsS1.map((kec) => (
                  <tr key={kec.id}>
                    <td>{kec.name}</td>
                    <td className="ila-num-col">{formatIdNumber(kec.reportedValue ?? 0)}</td>
                  </tr>
                ))}
                <tr className="ila-sum-row">
                  <td>Total Kabupaten Solok Selatan</td>
                  <td className="ila-num-col">{formatIdNumber(s1Sum)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="ila-table-note">Angka contoh (satuan: keluarga).</p>

          <ExplicitChoices
            question={S2_QUESTION}
            state={s2State}
            onSelect={(id) => handleSelectOption(1, id)}
          />
        </>
      ) : null}

      {!isCompleteView && step === 2 ? (
        <>
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col" className="ila-num-col">
                    Penerima (keluarga)
                  </th>
                </tr>
              </thead>
              <tbody>
                {s3Records.map((kec) => {
                  const isLateSubmission = kec.id === S3_LATE_SUBMISSION_ID;
                  const isOffline = kec.id === S3_OFFLINE_ID;
                  const s3Solved = Boolean(s3State.result?.isCorrect);

                  return (
                    <tr key={kec.id} className={isLateSubmission ? "l72-row-new" : undefined}>
                      <td>
                        {kec.name}
                        {isLateSubmission ? (
                          <span className="l72-row-note">baru masuk</span>
                        ) : null}
                      </td>
                      <td className="ila-num-col">
                        {kec.reportedValue !== null
                          ? formatIdNumber(kec.reportedValue)
                          : isOffline && s3Solved
                            ? "kosong"
                            : "—"}
                      </td>
                    </tr>
                  );
                })}
                <tr className="ila-sum-row">
                  <td>Total sementara</td>
                  <td className="ila-num-col">{formatIdNumber(s3Sum)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {s3State.result?.isCorrect ? (
            <p className="l72-coverage-note">
              Catatan cakupan: 6 dari 7 kecamatan (Koto Parik Gadang Diateh belum melapor).
            </p>
          ) : null}
          <p className="ila-table-note">Angka contoh (satuan: keluarga).</p>

          <ExplicitChoices
            question={S3_QUESTION}
            state={s3State}
            onSelect={(id) => handleSelectOption(2, id)}
          />
        </>
      ) : null}

      {!isCompleteView && step === 3 ? (
        <>
          <div className="l72-meter">
            <div className="l72-meter-head">
              <span>{S4_EDU_CASE.opd}</span>
              <span className="l72-meter-value">{S4_EDU_CASE.responseRateLabel}</span>
            </div>
            <div
              className="l72-meter-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={S4_EDU_CASE.totalUnits}
              aria-valuenow={S4_EDU_CASE.reportedUnits}
              aria-label={`Tingkat respons ${S4_EDU_CASE.reportedUnits} dari ${S4_EDU_CASE.totalUnits} SD negeri`}
            >
              <motion.div
                className="l72-meter-fill"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: s4Percent / 100 }}
                transition={resolveMotionTransition("springLayout", prefersReduced)}
              />
            </div>
          </div>

          <div className="ila-table-wrap">
            <table className="ila-table">
              <tbody>
                <tr>
                  <td>Unit pelapor</td>
                  <td className="ila-num-col">{S4_EDU_CASE.unitLabel}</td>
                </tr>
                <tr>
                  <td>Total unit terdaftar</td>
                  <td className="ila-num-col">{formatIdNumber(S4_EDU_CASE.totalUnits)}</td>
                </tr>
                <tr>
                  <td>Sudah melapor</td>
                  <td className="ila-num-col">{formatIdNumber(S4_EDU_CASE.reportedUnits)}</td>
                </tr>
                <tr>
                  <td>Belum melapor</td>
                  <td className="ila-num-col">{formatIdNumber(S4_EDU_CASE.missingUnits)}</td>
                </tr>
                <tr className="ila-sum-row">
                  <td>Tingkat respons</td>
                  <td className="ila-num-col">{S4_EDU_CASE.responseRateLabel}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="ila-table-note">Angka contoh.</p>

          <ExplicitChoices
            question={S4_QUESTION}
            state={s4State}
            onSelect={(id) => handleSelectOption(3, id)}
          />
        </>
      ) : null}
    </IlaShell>
  );
}
