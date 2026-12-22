"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { useDataku } from "@/domain/learning/dataku-store";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  KELAS_7_3_SAFE_THRESHOLD,
  KELAS_7_3_TOTAL_STEPS,
  S1_COLUMNS,
  S1_ROWS,
  S2_OPTIONS,
  S2_ROWS,
  S2_WHY_RIGHT,
  S2_WHY_WRONG_HINT,
  S3_AGE_OPTIONS,
  S3_AREA_OPTIONS,
  S3_INITIAL_SELECTION,
  S4_OPTIONS,
  S4_PREVIEW_ROWS,
  S4_WHY_RIGHT,
  S4_WHY_WRONG_HINT,
  SUMMARY_CONCEPT_NOTE,
  SUMMARY_CONCEPT_TITLE,
  SUMMARY_RULE_TEXT,
  evaluateExplicitChoice,
  evaluateS1ColumnTap,
  getS3AggregationResult,
  markKerahasiaanChecked,
  type ExplicitChoiceEvaluation,
  type S1ColumnId,
  type S3AgeGroup,
  type S3AreaLevel,
} from "@/domain/learning/kelas-7-3";
import "./langkah-7-3.css";

interface Langkah73Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const S3_BAR_MAX = 20;

function KerahasiaanSummaryArt() {
  return (
    <svg
      className="l73-summary-svg"
      viewBox="0 0 420 156"
      fill="none"
      role="img"
      aria-label="Ilustrasi kartu identitas melewati perisai pelindung dan berubah menjadi batang agregat anonim"
    >
      {/* Subtle orbital accent dots and ticks */}
      <circle cx="44" cy="116" r="4" fill="#F59E0B" opacity="0.9" />
      <circle cx="152" cy="24" r="3.5" fill="#A855F7" />
      <circle cx="384" cy="40" r="4.5" fill="#36B9A0" />
      <circle cx="352" cy="134" r="3" fill="#009FE3" />
      <path
        d="M116 130l6 6m0-6l-6 6"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M276 22v10m-5-5h10"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Trajectory curves guiding eye diagonally through the prism */}
      <path
        d="M128 54 C156 54, 168 62, 184 72"
        stroke="#A855F7"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="4 5"
      />
      <path
        d="M238 84 C258 92, 268 100, 290 100"
        stroke="#36B9A0"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Angled ID-badge card (upper-left) */}
      <g transform="translate(34 18) rotate(-8)">
        <rect
          x="3"
          y="4"
          width="96"
          height="64"
          rx="12"
          fill="#F3E8FF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <rect
          x="0"
          y="0"
          width="96"
          height="64"
          rx="12"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {/* Badge clip notch */}
        <rect x="38" y="-5" width="20" height="9" rx="4.5" fill="#A855F7" stroke="#0E1A2B" strokeWidth="1.6" />
        {/* Avatar silhouette */}
        <circle cx="24" cy="30" r="10" fill="#F3E8FF" stroke="#A855F7" strokeWidth="1.8" />
        <path
          d="M12 50c2-7 8-10 12-10s10 3 12 10"
          fill="#F3E8FF"
          stroke="#0E1A2B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Masked identifier lines */}
        <rect x="44" y="20" width="38" height="7" rx="3.5" fill="#A855F7" stroke="#0E1A2B" strokeWidth="1.4" />
        <rect x="44" y="34" width="32" height="7" rx="3.5" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.4" />
        <rect x="44" y="47" width="22" height="5" rx="2.5" fill="#DCE5EE" />
      </g>

      {/* Center protective faceted shield prism */}
      <g transform="translate(174 30)">
        {/* Slight offset depth backing */}
        <path
          d="M40 4 L72 17 V51 C72 74 56 90 40 99 C24 90 8 74 8 51 V17 Z"
          fill="#009FE3"
          opacity="0.22"
          transform="translate(4 5)"
        />
        {/* Main shield body */}
        <path
          d="M40 4 L72 17 V51 C72 74 56 90 40 99 C24 90 8 74 8 51 V17 Z"
          fill="#EBF8FE"
          stroke="#0E1A2B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Faceted Sky Azure prism planes */}
        <path
          d="M40 4 L72 17 V51 C72 74 56 90 40 99 Z"
          fill="#009FE3"
          opacity="0.28"
        />
        <path
          d="M40 16 L60 24 V49 C60 66 50 78 40 85 C30 78 20 66 20 49 V24 Z"
          fill="#FFFFFF"
          stroke="#009FE3"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Vertical prism ridge + safe lock bar */}
        <line x1="40" y1="4" x2="40" y2="99" stroke="#0E1A2B" strokeWidth="1.5" opacity="0.3" />
        <rect x="30" y="45" width="20" height="16" rx="4" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.8" />
        <path
          d="M34 45 V39 C34 35.6 36.7 33 40 33 C43.3 33 46 35.6 46 39 V45"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="40" cy="53" r="2.2" fill="#0E1A2B" />
      </g>

      {/* Anonymous aggregate bars + gathered dots (lower-right) */}
      <g transform="translate(284 48)">
        <line x1="4" y1="84" x2="108" y2="84" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />

        {/* Bar 1 (Teal) */}
        <rect x="14" y="44" width="22" height="40" rx="6" fill="#E6F7F4" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="14" y="56" width="22" height="28" rx="6" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.6" />

        {/* Bar 2 (Sky Azure - tallest aggregate) */}
        <rect x="44" y="18" width="24" height="66" rx="6" fill="#EBF8FE" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="44" y="34" width="24" height="50" rx="6" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.6" />

        {/* Bar 3 (Warm Amber accent aggregate) */}
        <rect x="76" y="34" width="22" height="50" rx="6" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="76" y="50" width="22" height="34" rx="6" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.6" />

        {/* Anonymous gathered dots floating above bars */}
        <circle cx="20" cy="34" r="3.2" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="30" cy="30" r="3.2" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="51" cy="8" r="3.2" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="61" cy="11" r="3.2" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="83" cy="24" r="3.2" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="92" cy="20" r="3.2" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function Langkah73({ title, nextHref, nextLabel }: Langkah73Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, updateStep, clearStep] = useLessonStepPersistence("kelas-7-3", KELAS_7_3_TOTAL_STEPS);
  const [dataku, updateDataku] = useDataku();

  const [isComplete, setIsComplete] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [whyOpen, setWhyOpen] = useState(false);

  // S1 state: direct identifier redaction
  const [s1Redacted, setS1Redacted] = useState<readonly S1ColumnId[]>([]);
  const [s1AmberCol, setS1AmberCol] = useState<S1ColumnId | null>(null);
  const [s1Feedback, setS1Feedback] = useState<IlaDockFeedback | null>(null);

  // S2 state: small-cell indirect identification check
  const [s2Selected, setS2Selected] = useState<string | null>(null);
  const [s2WrongAttempts, setS2WrongAttempts] = useState(0);
  const [s2Eval, setS2Eval] = useState<ExplicitChoiceEvaluation | null>(null);

  // S3 state: interactive aggregation toy
  const [s3AgeGroup, setS3AgeGroup] = useState<S3AgeGroup>(S3_INITIAL_SELECTION.ageGroup);
  const [s3AreaLevel, setS3AreaLevel] = useState<S3AreaLevel>(S3_INITIAL_SELECTION.areaLevel);
  const [s3Touched, setS3Touched] = useState(false);

  // S4 state: transfer case (Dinas Pendidikan)
  const [s4Selected, setS4Selected] = useState<string | null>(null);
  const [s4WrongAttempts, setS4WrongAttempts] = useState(0);
  const [s4Eval, setS4Eval] = useState<ExplicitChoiceEvaluation | null>(null);

  const s1Complete = s1Redacted.length === 2;
  const s3Result = getS3AggregationResult(s3AgeGroup, s3AreaLevel);

  const saveCompletion = useCallback(async () => {
    setSaveState("saving");
    try {
      await completeLangkah(7, 3);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  const goToStep = useCallback(
    (next: number) => {
      setWhyOpen(false);
      updateStep(next);
    },
    [updateStep]
  );

  const handleS1Tap = useCallback(
    (columnId: S1ColumnId) => {
      const outcome = evaluateS1ColumnTap(columnId, s1Redacted);
      setS1Redacted(outcome.nextRedacted);
      setS1AmberCol(outcome.isDirectIdentifier ? null : columnId);
      setS1Feedback({
        kind: outcome.feedbackKind,
        label: outcome.feedbackLabel,
        showWhy: true,
        whyText: outcome.feedbackWhy,
      });
      setWhyOpen(!outcome.isDirectIdentifier);
    },
    [s1Redacted]
  );

  const handleS2Primary = useCallback(() => {
    if (!s2Selected) return;

    if (!s2Eval) {
      const preview = evaluateExplicitChoice(
        S2_OPTIONS,
        s2Selected,
        s2WrongAttempts + 1,
        S2_WHY_WRONG_HINT,
        S2_WHY_RIGHT
      );
      if (!preview.isCorrect) {
        const nextAttempts = s2WrongAttempts + 1;
        setS2WrongAttempts(nextAttempts);
        const finalEval = evaluateExplicitChoice(
          S2_OPTIONS,
          s2Selected,
          nextAttempts,
          S2_WHY_WRONG_HINT,
          S2_WHY_RIGHT
        );
        setS2Eval(finalEval);
        setWhyOpen(false);
      } else {
        setS2Eval(preview);
        setWhyOpen(false);
      }
      return;
    }

    if (!s2Eval.isCorrect) {
      setS2Eval(null);
      setS2Selected(null);
      setWhyOpen(false);
      return;
    }

    goToStep(2);
  }, [goToStep, s2Eval, s2Selected, s2WrongAttempts]);

  const handleS3AgeChange = useCallback((nextAge: S3AgeGroup) => {
    setS3AgeGroup(nextAge);
    setS3Touched(true);
    setWhyOpen(false);
  }, []);

  const handleS3AreaChange = useCallback((nextArea: S3AreaLevel) => {
    setS3AreaLevel(nextArea);
    setS3Touched(true);
    setWhyOpen(false);
  }, []);

  const handleS4Primary = useCallback(() => {
    if (!s4Selected) return;

    if (!s4Eval) {
      const preview = evaluateExplicitChoice(
        S4_OPTIONS,
        s4Selected,
        s4WrongAttempts + 1,
        S4_WHY_WRONG_HINT,
        S4_WHY_RIGHT
      );
      if (!preview.isCorrect) {
        const nextAttempts = s4WrongAttempts + 1;
        setS4WrongAttempts(nextAttempts);
        const finalEval = evaluateExplicitChoice(
          S4_OPTIONS,
          s4Selected,
          nextAttempts,
          S4_WHY_WRONG_HINT,
          S4_WHY_RIGHT
        );
        setS4Eval(finalEval);
        setWhyOpen(false);
      } else {
        setS4Eval(preview);
        setWhyOpen(false);
        updateDataku(markKerahasiaanChecked(dataku));
      }
      return;
    }

    if (!s4Eval.isCorrect) {
      setS4Eval(null);
      setS4Selected(null);
      setWhyOpen(false);
      return;
    }

    clearStep();
    setWhyOpen(false);
    setIsComplete(true);
    void saveCompletion();
  }, [clearStep, dataku, s4Eval, s4Selected, s4WrongAttempts, saveCompletion, updateDataku]);

  const handleBack = useCallback(() => {
    if (step > 0) {
      goToStep(step - 1);
    }
  }, [goToStep, step]);

  const handleReplay = useCallback(() => {
    setS1Redacted([]);
    setS1AmberCol(null);
    setS1Feedback(null);
    setS2Selected(null);
    setS2WrongAttempts(0);
    setS2Eval(null);
    setS3AgeGroup(S3_INITIAL_SELECTION.ageGroup);
    setS3AreaLevel(S3_INITIAL_SELECTION.areaLevel);
    setS3Touched(false);
    setS4Selected(null);
    setS4WrongAttempts(0);
    setS4Eval(null);
    setWhyOpen(false);
    setSaveState("idle");
    setIsComplete(false);
    clearStep();
  }, [clearStep]);

  let prompt = "";
  let subprompt = "";
  let wide = false;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => goToStep(step + 1);
  let onToggleWhy: (() => void) | undefined;

  if (!isComplete) {
    if (step === 0) {
      prompt = "Ketuk kolom yang membuka identitas pribadi agar tidak ikut terbit.";
      subprompt = "Draf tabel bantuan sosial ini masih memuat kolom sensitif.";
      wide = true;
      feedback = s1Feedback;
      onToggleWhy = s1Feedback?.whyText ? () => setWhyOpen((prev) => !prev) : undefined;
      primaryLabel = "Lanjut";
      primaryDisabled = !s1Complete;
      onPrimary = () => goToStep(1);
    } else if (step === 1) {
      prompt =
        "Nama dan NIK sudah dihapus. Mengapa baris tabel ini tetap melanggar kerahasiaan statistik?";
      subprompt =
        "Bayangkan pembaca melihat tabel publik ini lalu mencocokkannya dengan warga setempat.";
      if (s2Eval) {
        feedback = {
          kind: s2Eval.feedbackKind,
          label: s2Eval.feedbackLabel,
          showWhy: s2Eval.showWhy,
          whyText: s2Eval.whyText,
        };
        onToggleWhy = s2Eval.showWhy ? () => setWhyOpen((prev) => !prev) : undefined;
        primaryLabel = s2Eval.primaryActionLabel;
        primaryDisabled = false;
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = !s2Selected;
      }
      onPrimary = handleS2Primary;
    } else if (step === 2) {
      prompt = "Gabungkan kelompok usia dan wilayah sampai jumlah di setiap sel aman untuk terbit.";
      subprompt = "Ubah dua pengaturan di bawah dan amati perubahan jumlah orang serta statusnya.";
      if (s3Result.isSafe) {
        feedback = {
          kind: "right",
          label: "Tepat! Sel sudah aman untuk terbit.",
          showWhy: true,
          whyText:
            "Saat jumlah dalam satu sel digabung menjadi kelompok yang lebih besar, pembaca tidak lagi bisa menunjuk satu warga tertentu.",
        };
        onToggleWhy = () => setWhyOpen((prev) => !prev);
      } else if (s3Touched) {
        feedback = {
          kind: "info",
          label: s3Result.progressHint,
        };
      }
      primaryLabel = "Lanjut";
      primaryDisabled = !s3Result.isSafe;
      onPrimary = () => goToStep(3);
    } else if (step === 3) {
      prompt =
        "Dinas Pendidikan akan menerbitkan tabel penerima beasiswa. Paket data mana yang aman dipublikasikan?";
      subprompt =
        "Tabel internal memuat Nama Siswa, NISN, penghasilan orang tua, jenjang sekolah, dan kecamatan.";
      if (s4Eval) {
        feedback = {
          kind: s4Eval.feedbackKind,
          label: s4Eval.feedbackLabel,
          showWhy: s4Eval.showWhy,
          whyText: s4Eval.whyText,
        };
        onToggleWhy = s4Eval.showWhy ? () => setWhyOpen((prev) => !prev) : undefined;
        primaryLabel = s4Eval.isCorrect ? "Lihat ringkasan" : s4Eval.primaryActionLabel;
        primaryDisabled = false;
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = !s4Selected;
      }
      onPrimary = handleS4Primary;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.3"
      currentStep={step}
      totalSteps={KELAS_7_3_TOTAL_STEPS}
      isCompleteView={isComplete}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={!isComplete && step > 0}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={onToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isComplete ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONCEPT_TITLE}
          visual={<KerahasiaanSummaryArt />}
          ruleText={SUMMARY_RULE_TEXT}
          conceptNote={SUMMARY_CONCEPT_NOTE}
          saveState={saveState}
          onRetrySave={() => void saveCompletion()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!isComplete && step === 0 ? (
        <div className="l73-stage">
          <div className="l73-safety-row" aria-live="polite">
            <span className="l73-safety-label">
              {s1Redacted.length}/2 identitas langsung dihapus
            </span>
            <div className="l73-safety-track" aria-hidden="true">
              <motion.div
                className={`l73-safety-fill ${s1Complete ? "l73-safety-fill--done" : ""}`}
                initial={false}
                animate={{ scaleX: s1Redacted.length / 2 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              />
            </div>
          </div>

          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  {S1_COLUMNS.map((col) => {
                    const isRedacted = s1Redacted.includes(col.id);
                    const isAmber = s1AmberCol === col.id;
                    const cls = isRedacted
                      ? "l73-table-col-btn l73-table-col-btn--redacted"
                      : isAmber
                        ? "l73-table-col-btn l73-table-col-btn--amber"
                        : "l73-table-col-btn";
                    return (
                      <th key={col.id} scope="col" className="l73-table-th">
                        <button
                          type="button"
                          className={cls}
                          aria-pressed={isRedacted}
                          onClick={() => handleS1Tap(col.id)}
                        >
                          <span>{col.label}</span>
                          {isRedacted ? <span className="l73-col-state">Dihapus</span> : null}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {S1_ROWS.map((row) => (
                  <tr key={row.id}>
                    {S1_COLUMNS.map((col) => {
                      const isRedacted = s1Redacted.includes(col.id);
                      const isAmber = s1AmberCol === col.id;
                      const cellClass = isRedacted
                        ? "l73-cell-interactive l73-cell-redacted"
                        : isAmber
                          ? "l73-cell-interactive l73-cell-amber"
                          : "l73-cell-interactive";
                      return (
                        <td
                          key={col.id}
                          className={cellClass}
                          onClick={() => handleS1Tap(col.id)}
                        >
                          {isRedacted ? (
                            <span className="l73-redact-bar" aria-label="Nilai dihapus" />
                          ) : (
                            row[col.id]
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ila-table-note">Data contoh fiktif untuk latihan.</p>
        </div>
      ) : null}

      {!isComplete && step === 1 ? (
        <div className="l73-stage">
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Wilayah</th>
                  <th scope="col">Kelompok Usia</th>
                  <th scope="col">Kondisi Khusus</th>
                  <th scope="col" className="ila-num-col">
                    Jumlah
                  </th>
                </tr>
              </thead>
              <tbody>
                {S2_ROWS.map((row) => (
                  <tr key={row.id}>
                    <td>{row.wilayah}</td>
                    <td>{row.usia}</td>
                    <td>{row.kondisi}</td>
                    <td className="ila-num-col">{row.count} orang</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ila-table-note">Data contoh fiktif untuk latihan.</p>

          <div className="ila-choice-list" role="radiogroup" aria-label="Alasan pelanggaran kerahasiaan">
            {S2_OPTIONS.map((option) => {
              const isSelected = s2Selected === option.id;
              const isLocked = Boolean(s2Eval);
              const stateClass =
                isSelected && s2Eval
                  ? s2Eval.isCorrect
                    ? "ila-choice-card--right"
                    : "ila-choice-card--wrong"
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
                  className={`ila-choice-card ${stateClass}`}
                  onClick={() => setS2Selected(option.id)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!isComplete && step === 2 ? (
        <div className="l73-stage">
          <div className="l73-agg-stage">
            <div className="l73-agg-hero">
              <div className="l73-agg-count-wrap" aria-live="polite">
                <motion.span
                  key={s3Result.count}
                  className="l73-agg-count"
                  initial={prefersReduced ? { opacity: 0.7 } : { opacity: 0.65, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  {s3Result.count}
                </motion.span>
                <span className="l73-agg-unit">orang</span>
              </div>

              <span
                className={`l73-agg-badge ${
                  s3Result.isSafe ? "l73-agg-badge--safe" : "l73-agg-badge--unsafe"
                }`}
                role="status"
                aria-live="polite"
              >
                {s3Result.statusLabel}
              </span>
            </div>

            <div className="l73-bar-wrap">
              <div className="l73-bar-track" aria-hidden="true">
                <motion.div
                  className={`l73-bar-fill ${
                    s3Result.isSafe ? "l73-bar-fill--safe" : "l73-bar-fill--unsafe"
                  }`}
                  initial={false}
                  animate={{ scaleX: Math.min(1, s3Result.count / S3_BAR_MAX) }}
                  transition={resolveMotionTransition("springLayout", prefersReduced)}
                />
                <span className="l73-bar-threshold" />
              </div>
              <div className="l73-bar-scale" aria-hidden="true">
                <span>0</span>
                <span className="l73-bar-scale-center">
                  Batas aman: {KELAS_7_3_SAFE_THRESHOLD} orang
                </span>
                <span className="l73-bar-scale-end">{S3_BAR_MAX} orang</span>
              </div>
            </div>

            <div className="l73-dot-grid" aria-hidden="true">
              {Array.from({ length: s3Result.count }).map((_, index) => (
                <motion.span
                  key={index}
                  className={`l73-dot ${s3Result.isSafe ? "l73-dot--safe" : "l73-dot--unsafe"}`}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                />
              ))}
            </div>

            <p className="l73-agg-meta">
              {s3Result.areaLabel}, {s3Result.ageLabel} (data contoh fiktif)
            </p>
          </div>

          <div className="l73-controls">
            <div className="l73-control-group">
              <span className="l73-control-label" id="l73-age-label">
                Kelompok Usia
              </span>
              <div className="l73-segmented" role="group" aria-labelledby="l73-age-label">
                {S3_AGE_OPTIONS.map((option) => {
                  const isActive = s3AgeGroup === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`l73-seg-btn ${isActive ? "l73-seg-btn--active" : ""}`}
                      onClick={() => handleS3AgeChange(option.id)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="l73-control-group">
              <span className="l73-control-label" id="l73-area-label">
                Wilayah
              </span>
              <div className="l73-segmented" role="group" aria-labelledby="l73-area-label">
                {S3_AREA_OPTIONS.map((option) => {
                  const isActive = s3AreaLevel === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`l73-seg-btn ${isActive ? "l73-seg-btn--active" : ""}`}
                      onClick={() => handleS3AreaChange(option.id)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {!isComplete && step === 3 ? (
        <div className="l73-stage">
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col">Jenjang</th>
                  <th scope="col">Nama Siswa</th>
                  <th scope="col">NISN</th>
                  <th scope="col" className="ila-num-col">
                    Penghasilan Ortu
                  </th>
                </tr>
              </thead>
              <tbody>
                {S4_PREVIEW_ROWS.map((row) => (
                  <tr key={row.id}>
                    <td>{row.kecamatan}</td>
                    <td>{row.jenjang}</td>
                    <td>{row.namaSiswa}</td>
                    <td>{row.nisn}</td>
                    <td className="ila-num-col">{row.penghasilanOrtu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ila-table-note">Data contoh fiktif milik Dinas Pendidikan.</p>

          <div className="ila-choice-list" role="radiogroup" aria-label="Pilihan paket publikasi">
            {S4_OPTIONS.map((option) => {
              const isSelected = s4Selected === option.id;
              const isLocked = Boolean(s4Eval);
              const stateClass =
                isSelected && s4Eval
                  ? s4Eval.isCorrect
                    ? "ila-choice-card--right"
                    : "ila-choice-card--wrong"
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
                  className={`ila-choice-card ${stateClass}`}
                  onClick={() => setS4Selected(option.id)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </IlaShell>
  );
}
