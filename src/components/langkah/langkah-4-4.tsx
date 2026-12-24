"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { useDataku } from "@/domain/learning/dataku-store";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import {
  resolveErrorFeedbackAnimation,
  resolveMotionTransition,
} from "@/domain/learning/ila-motion";
import {
  DAFTAR_DATA_COLUMNS,
  DAFTAR_DATA_SAMPLE_ROWS,
  DATA_SOURCE_OPTIONS,
  KELAS_4_4_TOTAL_STEPS,
  MISSING_ATTRIBUTE_OPTIONS,
  MISSING_ATTRIBUTE_SCENARIO,
  SCHEDULE_CHIPS,
  SCHEDULE_FIT_OPTIONS,
  SCHEDULE_FIT_SCENARIO,
  describeScheduleMismatch,
  evaluateMissingAttributeAnswer,
  evaluateScheduleFitAnswer,
  getMissingDaftarDataFields,
  isDaftarDataRowComplete,
  isDiscoveryComplete,
  toggleInspectedColumn,
  truncateBlueprintLabel,
  type DaftarDataCheckResult,
  type DaftarDataColumnKey,
  type ScheduleChip,
} from "@/domain/learning/kelas-4-4";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import { DatakuNotice } from "./ila/dataku-notice";
import "./langkah-4-4.css";

interface Langkah44Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

interface QuizState {
  readonly selectedId: string | null;
  readonly wrongLockedIds: readonly string[];
  readonly attempts: number;
  readonly result: DaftarDataCheckResult | null;
  readonly shakeTick: number;
}

const INITIAL_QUIZ_STATE: QuizState = {
  selectedId: null,
  wrongLockedIds: [],
  attempts: 0,
  result: null,
  shakeTick: 0,
};

interface DraftRow {
  readonly name?: string;
  readonly producer?: string;
  readonly schedule?: string;
}

function BlueprintSummarySvg({
  name,
  producer,
  schedule,
}: {
  readonly name: string;
  readonly producer: string;
  readonly schedule: string;
}) {
  const shortName = truncateBlueprintLabel(name, 24);
  const shortProducer = truncateBlueprintLabel(producer, 16);
  const shortSchedule = truncateBlueprintLabel(schedule, 12);

  return (
    <svg
      viewBox="0 0 440 164"
      className="l44-summary-svg"
      role="img"
      aria-label="Diagram strip tiga kolom Daftar Data: Nama, Produsen, dan Jadwal"
    >
      {/* Clean editorial registration frame */}
      <line x1="16" y1="22" x2="424" y2="22" stroke="#BAE6FD" strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="22" y1="14" x2="22" y2="30" stroke="#009FE3" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="204" y1="16" x2="204" y2="28" stroke="#0073A8" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="326" y1="16" x2="326" y2="28" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="418" y1="14" x2="418" y2="30" stroke="#0E1A2B" strokeWidth="1.6" strokeLinecap="round" />

      <text x="113" y="17" textAnchor="middle" fill="#0073A8" fontSize="10" fontWeight="700" fontFamily="inherit">
        01
      </text>
      <text x="265" y="17" textAnchor="middle" fill="#0073A8" fontSize="10" fontWeight="700" fontFamily="inherit">
        02
      </text>
      <text x="372" y="17" textAnchor="middle" fill="#B45309" fontSize="10" fontWeight="700" fontFamily="inherit">
        03
      </text>

      {/* Hard-offset ink depth layer */}
      <rect x="27" y="42" width="396" height="88" rx="12" fill="#0E1A2B" />

      {/* Main 3-column blueprint specification strip */}
      <rect
        x="22"
        y="37"
        width="396"
        height="88"
        rx="12"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />

      {/* Header band */}
      <path
        d="M23 49C23 42.9 27.9 38 34 38H406C412.1 38 417 42.9 417 49V68H23V49Z"
        fill="#EBF8FE"
      />
      {/* Warm Amber highlight band strictly for Jadwal column header */}
      <path
        d="M326 38H406C412.1 38 417 42.9 417 49V68H326V38Z"
        fill="#FFFBEB"
      />

      {/* Column accent bars */}
      <rect x="23" y="66" width="181" height="3" fill="#009FE3" />
      <rect x="204" y="66" width="122" height="3" fill="#0073A8" />
      <rect x="326" y="66" width="91" height="3" fill="#F59E0B" />

      {/* Vertical column dividers */}
      <line x1="204" y1="37" x2="204" y2="125" stroke="#0E1A2B" strokeWidth="1.8" />
      <line x1="326" y1="37" x2="326" y2="125" stroke="#0E1A2B" strokeWidth="1.8" />

      {/* Header labels */}
      <text x="36" y="57" fill="#0E1A2B" fontSize="12" fontWeight="700" fontFamily="inherit">
        Nama data
      </text>
      <text x="218" y="57" fill="#0E1A2B" fontSize="12" fontWeight="700" fontFamily="inherit">
        Produsen
      </text>
      <text x="340" y="57" fill="#B45309" fontSize="12" fontWeight="700" fontFamily="inherit">
        Jadwal
      </text>

      {/* Saved Dataku row values */}
      <text x="36" y="95" fill="#0E1A2B" fontSize="11.5" fontWeight="600" fontFamily="inherit">
        {shortName}
      </text>
      <line x1="36" y1="108" x2="188" y2="108" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" />

      <text x="218" y="95" fill="#0E1A2B" fontSize="11.5" fontWeight="600" fontFamily="inherit">
        {shortProducer}
      </text>
      <line x1="218" y1="108" x2="310" y2="108" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" />

      <rect
        x="338"
        y="79"
        width="68"
        height="26"
        rx="8"
        fill="#FFFBEB"
        stroke="#0E1A2B"
        strokeWidth="1.5"
      />
      <text x="372" y="96" textAnchor="middle" fill="#B45309" fontSize="10.5" fontWeight="700" fontFamily="inherit">
        {shortSchedule}
      </text>

      {/* Bottom caption registration */}
      <rect x="22" y="143" width="10" height="10" rx="2" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.3" />
      <rect x="36" y="143" width="10" height="10" rx="2" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.3" />
      <text x="54" y="152" fill="#4A5B70" fontSize="10.5" fontWeight="600" fontFamily="inherit">
        Tiga kolom yang diisi lebih dulu pada Daftar Data
      </text>
    </svg>
  );
}

function SmallCheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.5l3 3 6-6.5"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Langkah44({ title, nextHref, nextLabel }: Langkah44Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-4-4", KELAS_4_4_TOTAL_STEPS);
  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const submittedRef = useRef(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [dataku, updateDataku] = useDataku();

  // Screen 1: Open discovery state
  const [inspectedColumns, setInspectedColumns] = useState<readonly DaftarDataColumnKey[]>([]);
  const [activeColumn, setActiveColumn] = useState<DaftarDataColumnKey | null>(null);

  // Screen 2: Live row builder draft overrides (falls back cleanly to stored Dataku)
  const [draft, setDraft] = useState<DraftRow>({});
  const [madeEvery, setMadeEvery] = useState<ScheduleChip | null>(null);

  // Screen 3 & 4: Quiz states
  const missingOptions = useMemo(
    () => shuffled(MISSING_ATTRIBUTE_OPTIONS, seededRandom(4401 + shuffleSeed)),
    [shuffleSeed]
  );
  const scheduleOptions = useMemo(
    () => shuffled(SCHEDULE_FIT_OPTIONS, seededRandom(4402 + shuffleSeed)),
    [shuffleSeed]
  );
  const [missingQuiz, setMissingQuiz] = useState<QuizState>(INITIAL_QUIZ_STATE);
  const [scheduleQuiz, setScheduleQuiz] = useState<QuizState>(INITIAL_QUIZ_STATE);

  const currentRow = {
    name: draft.name ?? dataku.name,
    producer: draft.producer ?? dataku.producer,
    schedule: draft.schedule ?? dataku.schedule,
  };
  const missingFields = getMissingDaftarDataFields(currentRow);
  const scheduleMismatch = describeScheduleMismatch(madeEvery, currentRow.schedule);
  const isRowComplete = isDaftarDataRowComplete(currentRow) && madeEvery !== null && !scheduleMismatch;

  useEffect(() => {
    if (!showSummary || submittedRef.current) return;
    submittedRef.current = true;
    completeLangkah(4, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [showSummary]);

  function handleRetrySave() {
    setSaveState("saving");
    completeLangkah(4, 4)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }

  function handleReplay() {
    submittedRef.current = false;
    setShowSummary(false);
    setSaveState("idle");
    clearStep();
    setInspectedColumns([]);
    setActiveColumn(null);
    setDraft({});
    setMadeEvery(null);
    setShuffleSeed((s) => s + 1);
    setMissingQuiz(INITIAL_QUIZ_STATE);
    setScheduleQuiz(INITIAL_QUIZ_STATE);
  }

  function handleInspectColumn(key: DaftarDataColumnKey) {
    setActiveColumn(key);
    setInspectedColumns((prev) => toggleInspectedColumn(prev, key));
  }

  function applyRowChange(next: DraftRow, source: ScheduleChip | null = madeEvery) {
    const mergedDraft = { ...draft, ...next };
    setDraft(mergedDraft);
    const nextRow = {
      name: mergedDraft.name ?? dataku.name,
      producer: mergedDraft.producer ?? dataku.producer,
      schedule: mergedDraft.schedule ?? dataku.schedule,
    };
    if (isDaftarDataRowComplete(nextRow) && source && !describeScheduleMismatch(source, nextRow.schedule)) {
      updateDataku({
        ...dataku,
        name: nextRow.name.trim(),
        producer: nextRow.producer.trim(),
        schedule: nextRow.schedule.trim(),
        daftarDataFilled: true,
      });
    } else if (dataku.daftarDataFilled || dataku.schedule) {
      updateDataku({
        ...dataku,
        name: nextRow.name,
        producer: nextRow.producer,
        schedule: nextRow.schedule,
        daftarDataFilled: false,
      });
    }
  }

  function handleBack() {
    if (step > 0) {
      setStep(step - 1);
    }
  }

  function handleSelectQuizOption(
    current: QuizState,
    setter: (next: QuizState) => void,
    optionId: string
  ) {
    if (current.result) return;
    if (current.wrongLockedIds.includes(optionId)) return;
    setter({
      ...current,
      selectedId: optionId,
    });
  }

  function handleCheckQuiz(
    current: QuizState,
    setter: (next: QuizState) => void,
    evaluator: (optionId: string, attempts: number) => DaftarDataCheckResult
  ) {
    if (!current.selectedId || current.result) return;
    const nextAttempts = current.attempts + 1;
    const evaluated = evaluator(current.selectedId, nextAttempts);
    if (evaluated.isCorrect) {
      setter({
        ...current,
        attempts: nextAttempts,
        result: evaluated,
      });
      return;
    }
    setter({
      ...current,
      attempts: nextAttempts,
      wrongLockedIds: current.wrongLockedIds.includes(current.selectedId)
        ? current.wrongLockedIds
        : [...current.wrongLockedIds, current.selectedId],
      result: evaluated,
      shakeTick: current.shakeTick + 1,
    });
  }

  function handleRetryQuiz(current: QuizState, setter: (next: QuizState) => void) {
    setter({
      ...current,
      selectedId: null,
      result: null,
    });
  }

  const discoveryReady = isDiscoveryComplete(inspectedColumns);
  const activeColSpec = activeColumn
    ? DAFTAR_DATA_COLUMNS.find((col) => col.key === activeColumn) ?? null
    : null;

  let prompt = "";
  let subprompt = "";
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => {};

  if (!showSummary) {
    if (step === 0) {
      prompt = "Klik tiga kolom ini untuk melihat kenapa Walidata membutuhkannya";
      subprompt = "Perhatikan baris ketiga yang belum lengkap dibandingkan dua baris di atasnya.";
      feedback = null;
      primaryLabel = "Lanjut";
      primaryDisabled = !discoveryReady;
      onPrimary = () => setStep(1);
    } else if (step === 1) {
      prompt = "Lengkapi satu baris Daftar Data untuk Dataku";
      subprompt = "Jadwal harus cocok dengan cara angkanya dibuat di kantormu.";
      feedback = null;
      primaryLabel = "Lanjut";
      primaryDisabled = !isRowComplete;
      onPrimary = () => {
        if (!isRowComplete) return;
        updateDataku({
          ...dataku,
          name: currentRow.name.trim(),
          producer: currentRow.producer.trim(),
          schedule: currentRow.schedule.trim(),
          daftarDataFilled: true,
        });
        setStep(2);
      };
    } else if (step === 2) {
      prompt = MISSING_ATTRIBUTE_SCENARIO.prompt;
      subprompt = "Pilih satu dampak paling nyata bagi Walidata.";

      if (missingQuiz.result) {
        feedback = {
          kind: missingQuiz.result.isCorrect ? "right" : "wrong",
          label: missingQuiz.result.feedbackLabel,
          showWhy: missingQuiz.result.showWhy,
          whyText: missingQuiz.result.whyText,
        };
        if (missingQuiz.result.isCorrect) {
          primaryLabel = "Lanjut";
          primaryDisabled = false;
          onPrimary = () => setStep(3);
        } else {
          primaryLabel = "Coba lagi";
          primaryDisabled = false;
          onPrimary = () => handleRetryQuiz(missingQuiz, setMissingQuiz);
        }
      } else {
        feedback = null;
        primaryLabel = "Periksa";
        primaryDisabled = missingQuiz.selectedId === null;
        onPrimary = () =>
          handleCheckQuiz(missingQuiz, setMissingQuiz, evaluateMissingAttributeAnswer);
      }
    } else {
      prompt = SCHEDULE_FIT_SCENARIO.prompt;
      subprompt = "Sesuaikan jadwal pemutakhiran dengan siklus penyaluran bantuan.";

      if (scheduleQuiz.result) {
        feedback = {
          kind: scheduleQuiz.result.isCorrect ? "right" : "wrong",
          label: scheduleQuiz.result.feedbackLabel,
          showWhy: scheduleQuiz.result.showWhy,
          whyText: scheduleQuiz.result.whyText,
        };
        if (scheduleQuiz.result.isCorrect) {
          primaryLabel = "Lihat ringkasan";
          primaryDisabled = false;
          onPrimary = () => {
            clearStep();
            setSaveState("saving");
            setShowSummary(true);
          };
        } else {
          primaryLabel = "Coba lagi";
          primaryDisabled = false;
          onPrimary = () => handleRetryQuiz(scheduleQuiz, setScheduleQuiz);
        }
      } else {
        feedback = null;
        primaryLabel = "Periksa";
        primaryDisabled = scheduleQuiz.selectedId === null;
        onPrimary = () =>
          handleCheckQuiz(scheduleQuiz, setScheduleQuiz, evaluateScheduleFitAnswer);
      }
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={KELAS_4_4_TOTAL_STEPS}
      isCompleteView={showSummary}
      prompt={prompt}
      subprompt={subprompt}
      wide={step === 0 || step === 1}
      canGoBack={!showSummary && step > 0}
      onBack={handleBack}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {showSummary ? (
        <IlaSummaryCard
          conceptTitle="Format Daftar Data"
          visual={
            <BlueprintSummarySvg
              name={currentRow.name}
              producer={currentRow.producer}
              schedule={currentRow.schedule}
            />
          }
          ruleText="Isi lebih dulu nama data, produsen data, dan jadwal pemutakhiran. Jadwalnya mengikuti cara angka itu dibuat."
          conceptNote={
            <>
              Daftar Data masih punya kolom lain, misalnya nama instansi. Daftar Data diperiksa dan diselaraskan oleh <strong>Walidata</strong> sebelum tersedia untuk pencarian di Portal SDI.
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!showSummary && step === 0 ? (
        <div className="ila-card l44-stack">
          <div className="ila-table-wrap">
            <table className="ila-table l44-table">
              <thead>
                <tr>
                  {DAFTAR_DATA_COLUMNS.map((col) => {
                    const isSeen = inspectedColumns.includes(col.key);
                    const isActive = activeColumn === col.key;
                    const cls = [
                      "l44-col-btn",
                      isActive ? "l44-col-btn--active" : "",
                      isSeen ? "l44-col-btn--seen" : "",
                    ]
                      .filter(Boolean)
                      .join(" ");
                    return (
                      <th key={col.key} scope="col" className="l44-col-head">
                        <button
                          type="button"
                          className={cls}
                          aria-label={col.label}
                          aria-pressed={isSeen}
                          onClick={() => handleInspectColumn(col.key)}
                        >
                          <span>{col.shortLabel}</span>
                          <span className="l44-col-marker" aria-hidden="true">
                            {isSeen ? <SmallCheckIcon /> : null}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {DAFTAR_DATA_SAMPLE_ROWS.map((row) => (
                  <tr
                    key={row.id}
                    className={row.incomplete ? "l44-row-incomplete" : undefined}
                  >
                    <td className={activeColumn === "nama" ? "l44-cell-highlight" : undefined}>
                      {row.incomplete ? (
                        <span className="l44-cell-vague">{row.nama}</span>
                      ) : (
                        row.nama
                      )}
                    </td>
                    <td className={activeColumn === "produsen" ? "l44-cell-highlight" : undefined}>
                      {row.produsen ? (
                        row.produsen
                      ) : (
                        <span className="l44-cell-missing">Kosong</span>
                      )}
                    </td>
                    <td className={activeColumn === "jadwal" ? "l44-cell-highlight" : undefined}>
                      {row.jadwal ? (
                        row.jadwal
                      ) : (
                        <span className="l44-cell-missing">Kosong</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            className={`l44-insight-panel ${activeColSpec ? "" : "l44-insight-panel--idle"}`}
            role="status"
            aria-live="polite"
          >
            {activeColSpec ? (
              <>
                <p className="l44-insight-title">
                  {activeColSpec.label}: {activeColSpec.whyTitle}
                </p>
                <p className="l44-insight-body">{activeColSpec.whyText}</p>
                <p className="l44-insight-issue">{activeColSpec.issueNote}</p>
              </>
            ) : (
              <p className="l44-insight-body">
                Pilih salah satu judul kolom di tabel untuk membuka alasan penggunaannya.
              </p>
            )}
          </div>

          <div className="l44-inspector-strip" aria-label="Kolom yang sudah dibuka">
            {DAFTAR_DATA_COLUMNS.map((col) => {
              const seen = inspectedColumns.includes(col.key);
              return (
                <div
                  key={col.key}
                  className={`l44-inspector-pill ${seen ? "l44-inspector-pill--seen" : ""}`}
                >
                  {seen ? <SmallCheckIcon /> : null}
                  <span>{col.shortLabel}</span>
                </div>
              );
            })}
          </div>

          <p className="l44-footnote">
            Tiga kolom ini yang kamu isi lebih dulu. Daftar Data masih punya kolom lain, misalnya nama instansi.
          </p>
        </div>
      ) : null}

      {!showSummary && step === 1 ? (
        <div className="ila-card l44-stack">
          <DatakuNotice />
          <div className="l44-form-grid">
            <div className="l44-field">
              <label htmlFor="l44-name" className="l44-label">
                Nama data
              </label>
              <input
                id="l44-name"
                type="text"
                value={currentRow.name}
                onChange={(event) => applyRowChange({ name: event.target.value })}
                placeholder="Contoh: Jumlah Balita dengan Berat Badan Kurang per Kecamatan"
                className={`l44-input ${missingFields.includes("nama") ? "l44-input--empty" : ""}`}
              />
              {missingFields.includes("nama") ? (
                <p className="l44-field-hint">
                  Tulis nama data yang spesifik minimal 5 karakter (bukan label umum seperti &quot;Data Laporan&quot;).
                </p>
              ) : null}
            </div>

            <div className="l44-field">
              <label htmlFor="l44-producer" className="l44-label">
                Produsen Data
              </label>
              <input
                id="l44-producer"
                type="text"
                value={currentRow.producer}
                onChange={(event) => applyRowChange({ producer: event.target.value })}
                placeholder="Contoh: Dinas Kesehatan Kabupaten Solok Selatan"
                className={`l44-input ${missingFields.includes("produsen") ? "l44-input--empty" : ""}`}
              />
              {missingFields.includes("produsen") ? (
                <p className="l44-field-hint">
                  Isi nama OPD produsen data lengkap minimal 5 karakter (hindari singkatan saja).
                </p>
              ) : null}
            </div>

            <div className="l44-field">
              <label htmlFor="l44-source" className="l44-label">
                Bagaimana angka ini dibuat di kantormu?
              </label>
              <select
                id="l44-source"
                className="l44-input"
                value={madeEvery ?? ""}
                onChange={(event) => {
                  const source =
                    DATA_SOURCE_OPTIONS.find((o) => o.schedule === event.target.value)?.schedule ?? null;
                  setMadeEvery(source);
                  applyRowChange({}, source);
                }}
              >
                <option value="">Pilih yang paling mirip</option>
                {DATA_SOURCE_OPTIONS.map((o) => (
                  <option key={o.schedule} value={o.schedule}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="l44-field">
              <span className="l44-label">Jadwal pemutakhiran</span>
              <p className="l44-footnote">
                Artinya seberapa sering data diperbarui. Bulan terbitnya dicatat terpisah sebagai Jadwal Rilis.
              </p>
              <div className="l44-chip-row" role="group" aria-label="Jadwal pemutakhiran">
                {SCHEDULE_CHIPS.map((chip) => {
                  const isActive = currentRow.schedule === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      className={`l44-chip ${isActive ? "l44-chip--active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => applyRowChange({ schedule: chip })}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
              {scheduleMismatch ? (
                <p className="l44-field-hint" role="status">
                  {scheduleMismatch}
                </p>
              ) : null}
            </div>
          </div>

          <div
            className={`l44-preview-card ${isRowComplete ? "l44-preview-card--ready" : ""}`}
            aria-live="polite"
          >
            <div className="l44-preview-head">
              <p className="l44-preview-title">Pratinjau baris Daftar Data</p>
              <span
                className={`l44-status-text ${isRowComplete ? "l44-status-text--ready" : ""}`}
              >
                {isRowComplete ? "Lengkap" : "Belum lengkap"}
              </span>
            </div>
            <div className="l44-preview-row">
              <div className="l44-preview-cell">
                <span className="l44-preview-key">Nama data</span>
                <span
                  className={`l44-preview-val ${missingFields.includes("nama") ? "l44-preview-val--missing" : ""}`}
                >
                  {currentRow.name.trim() || "Belum diisi"}
                </span>
              </div>
              <div className="l44-preview-cell">
                <span className="l44-preview-key">Produsen Data</span>
                <span
                  className={`l44-preview-val ${missingFields.includes("produsen") ? "l44-preview-val--missing" : ""}`}
                >
                  {currentRow.producer.trim() || "Belum diisi"}
                </span>
              </div>
              <div className="l44-preview-cell">
                <span className="l44-preview-key">Jadwal</span>
                <span
                  className={`l44-preview-val ${missingFields.includes("jadwal") ? "l44-preview-val--missing" : ""}`}
                >
                  {currentRow.schedule.trim() || "Belum diisi"}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {!showSummary && step === 2 ? (
        <div className="ila-card l44-stack">
          <div className="ila-table-wrap">
            <table className="ila-table l44-table">
              <thead>
                <tr>
                  <th scope="col">Nama data</th>
                  <th scope="col">Produsen Data</th>
                  <th scope="col">Jadwal rilis dan pemutakhiran</th>
                </tr>
              </thead>
              <tbody>
                <tr className="l44-row-incomplete">
                  <td>{MISSING_ATTRIBUTE_SCENARIO.nama}</td>
                  <td>{MISSING_ATTRIBUTE_SCENARIO.produsen}</td>
                  <td>
                    <span className="l44-cell-missing">Kosong</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="ila-choice-list" role="radiogroup" aria-label={MISSING_ATTRIBUTE_SCENARIO.prompt}>
            {missingOptions.map((option) => {
              const isSelected = missingQuiz.selectedId === option.id;
              const isLockedWrong = missingQuiz.wrongLockedIds.includes(option.id);
              const isRight = Boolean(missingQuiz.result?.isCorrect && isSelected);
              const isCurrentWrong = Boolean(
                missingQuiz.result && !missingQuiz.result.isCorrect && isSelected
              );
              const cls = [
                "ila-choice-card",
                isRight
                  ? "ila-choice-card--right"
                  : isLockedWrong
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <motion.button
                  key={`${option.id}-${isCurrentWrong ? missingQuiz.shakeTick : 0}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={Boolean(missingQuiz.result) || isLockedWrong}
                  className={cls}
                  onClick={() =>
                    handleSelectQuizOption(missingQuiz, setMissingQuiz, option.id)
                  }
                  animate={
                    isCurrentWrong
                      ? resolveErrorFeedbackAnimation(prefersReduced)
                      : undefined
                  }
                  transition={resolveMotionTransition("fastEase", prefersReduced)}
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!showSummary && step === 3 ? (
        <div className="ila-card l44-stack">
          <div className="l44-scenario-box">
            <p className="l44-scenario-meta">{SCHEDULE_FIT_SCENARIO.agency}</p>
            <p className="l44-scenario-text">{SCHEDULE_FIT_SCENARIO.context}</p>
            <p className="l44-footnote">
              Baris data: {SCHEDULE_FIT_SCENARIO.dataset}
            </p>
          </div>

          <div className="l44-options-grid" role="radiogroup" aria-label={SCHEDULE_FIT_SCENARIO.prompt}>
            {scheduleOptions.map((option) => {
              const isSelected = scheduleQuiz.selectedId === option.id;
              const isLockedWrong = scheduleQuiz.wrongLockedIds.includes(option.id);
              const isRight = Boolean(scheduleQuiz.result?.isCorrect && isSelected);
              const isCurrentWrong = Boolean(
                scheduleQuiz.result && !scheduleQuiz.result.isCorrect && isSelected
              );
              const cls = [
                "ila-choice-card",
                isRight
                  ? "ila-choice-card--right"
                  : isLockedWrong
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <motion.button
                  key={`${option.id}-${isCurrentWrong ? scheduleQuiz.shakeTick : 0}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={Boolean(scheduleQuiz.result) || isLockedWrong}
                  className={cls}
                  onClick={() =>
                    handleSelectQuizOption(scheduleQuiz, setScheduleQuiz, option.id)
                  }
                  animate={
                    isCurrentWrong
                      ? resolveErrorFeedbackAnimation(prefersReduced)
                      : undefined
                  }
                  transition={resolveMotionTransition("fastEase", prefersReduced)}
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : null}
    </IlaShell>
  );
}
