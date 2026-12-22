"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  DATA_INDUK_QUESTION,
  JOIN_KEY_QUESTION,
  MISMATCHED_KECAMATAN_CODES,
  SOLOK_SELATAN_KECAMATAN,
  TOTAL_STEPS_5_4,
  evaluateChoice,
  evaluateJoinByMode,
  isDiscoveryComplete,
  type ChoiceQuestion,
  type JoinMode,
} from "@/domain/learning/kelas-5-4";
import {
  resolveErrorFeedbackAnimation,
  resolveMotionTransition,
} from "@/domain/learning/ila-motion";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-5-4.css";

type QuestionStatus = "idle" | "wrong" | "right";

interface QuestionState {
  readonly selectedId: string | null;
  readonly attempts: number;
  readonly status: QuestionStatus;
  readonly whyOpen: boolean;
}

const INITIAL_QUESTION_STATE: QuestionState = {
  selectedId: null,
  attempts: 0,
  status: "idle",
  whyOpen: false,
};

function KeySpineSummaryVisual() {
  return (
    <svg
      viewBox="0 0 440 164"
      className="l54-summary-svg"
      role="img"
      aria-label="Ilustrasi dua tabel OPD yang mengunci rapi pada poros kode wilayah 13.11.xx"
    >
      {/* Left Table Plate Shadow + Surface (Dinkes) */}
      <rect x="29" y="30" width="144" height="112" rx="12" fill="#0E1A2B" />
      <rect
        x="25"
        y="26"
        width="144"
        height="112"
        rx="12"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />
      <path
        d="M25 38a12 12 0 0 1 12-12h120a12 12 0 0 1 12 12v14H25V38Z"
        fill="#EBF8FE"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <text
        x="40"
        y="43"
        fontSize="12"
        fontWeight="700"
        fill="#0E1A2B"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Dinkes
      </text>

      {/* Left rows */}
      <line x1="39" y1="68" x2="112" y2="68" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="122" y="61" width="32" height="14" rx="5" fill="#EBF8FE" stroke="#0E1A2B" strokeWidth="1.5" />
      <line x1="39" y1="95" x2="104" y2="95" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="122" y="88" width="32" height="14" rx="5" fill="#EBF8FE" stroke="#0E1A2B" strokeWidth="1.5" />
      <line x1="39" y1="122" x2="116" y2="122" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="122" y="115" width="32" height="14" rx="5" fill="#EBF8FE" stroke="#0E1A2B" strokeWidth="1.5" />

      {/* Right Table Plate Shadow + Surface (Disdik) */}
      <rect x="273" y="30" width="144" height="112" rx="12" fill="#0E1A2B" />
      <rect
        x="269"
        y="26"
        width="144"
        height="112"
        rx="12"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />
      <path
        d="M269 38a12 12 0 0 1 12-12h120a12 12 0 0 1 12 12v14H269V38Z"
        fill="#FFFBEB"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <text
        x="284"
        y="43"
        fontSize="12"
        fontWeight="700"
        fill="#0E1A2B"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Disdik
      </text>

      {/* Right rows */}
      <rect x="284" y="61" width="32" height="14" rx="5" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.5" />
      <line x1="326" y1="68" x2="399" y2="68" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="284" y="88" width="32" height="14" rx="5" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.5" />
      <line x1="326" y1="95" x2="392" y2="95" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="284" y="115" width="32" height="14" rx="5" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.5" />
      <line x1="326" y1="122" x2="401" y2="122" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />

      {/* Central Key-Spine Shadow + Body */}
      <rect x="174" y="20" width="100" height="132" rx="14" fill="#0E1A2B" />
      <rect
        x="169"
        y="15"
        width="100"
        height="132"
        rx="14"
        fill="#009FE3"
        stroke="#0E1A2B"
        strokeWidth="1.8"
      />
      <rect
        x="177"
        y="24"
        width="84"
        height="24"
        rx="7"
        fill="#0073A8"
        stroke="#0E1A2B"
        strokeWidth="1.6"
      />
      <text
        x="219"
        y="40"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill="#FFFFFF"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        13.11.xx
      </text>

      {/* Interlocked horizontal code bars */}
      {[
        { y: 58, code: "13.11.01" },
        { y: 85, code: "13.11.02" },
        { y: 112, code: "13.11.03" },
      ].map((item) => (
        <g key={item.code}>
          <rect
            x="178"
            y={item.y}
            width="82"
            height="20"
            rx="6"
            fill="#FFFFFF"
            stroke="#0E1A2B"
            strokeWidth="1.6"
          />
          <text
            x="219"
            y={item.y + 14}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#0E1A2B"
            fontFamily="var(--font-poppins), system-ui, sans-serif"
          >
            {item.code}
          </text>
          {/* Left & Right Amber Lock Pins */}
          <circle
            cx="169"
            cy={item.y + 10}
            r="5.5"
            fill="#F59E0B"
            stroke="#0E1A2B"
            strokeWidth="1.8"
          />
          <circle
            cx="269"
            cy={item.y + 10}
            r="5.5"
            fill="#F59E0B"
            stroke="#0E1A2B"
            strokeWidth="1.8"
          />
        </g>
      ))}
    </svg>
  );
}

function ChoiceQuestionView({
  question,
  state,
  onSelect,
}: {
  readonly question: ChoiceQuestion;
  readonly state: QuestionState;
  readonly onSelect: (optionId: string) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const locked = state.status !== "idle";

  return (
    <div className="ila-choice-list" role="radiogroup" aria-label={question.prompt}>
      {question.options.map((option) => {
        const isSelected = state.selectedId === option.id;
        const isRight = state.status === "right" && option.id === question.correctOptionId;
        const isWrong = state.status === "wrong" && isSelected;

        const cls = isRight
          ? "ila-choice-card ila-choice-card--right"
          : isWrong
            ? "ila-choice-card ila-choice-card--wrong"
            : isSelected
              ? "ila-choice-card ila-choice-card--selected"
              : "ila-choice-card";

        return (
          <motion.button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={locked}
            onClick={() => onSelect(option.id)}
            className={cls}
            animate={
              isWrong
                ? resolveErrorFeedbackAnimation(prefersReduced)
                : { x: 0, opacity: 1 }
            }
          >
            <span>{option.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function Langkah54({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep] = useLessonStepPersistence("5-4", TOTAL_STEPS_5_4);
  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Screen 1 state: open_discovery
  const [inspectedCodes, setInspectedCodes] = useState<string[]>([]);
  const [focusedCode, setFocusedCode] = useState<string | null>(null);

  // Screen 2 state: direct_instant
  const [joinMode, setJoinMode] = useState<JoinMode>("nama_bebas");
  const [hasSeenCodeJoin, setHasSeenCodeJoin] = useState(false);

  // Screen 3 & 4 state: explicit_commit
  const [q3State, setQ3State] = useState<QuestionState>(INITIAL_QUESTION_STATE);
  const [q4State, setQ4State] = useState<QuestionState>(INITIAL_QUESTION_STATE);

  useEffect(() => {
    if (!showSummary) return;
    let cancelled = false;
    completeLangkah(5, 4)
      .then(() => {
        if (!cancelled) setSaveState("saved");
      })
      .catch(() => {
        if (!cancelled) setSaveState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [showSummary]);

  const handleRetrySave = () => {
    setSaveState("saving");
    completeLangkah(5, 4)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  const handleReplay = () => {
    setShowSummary(false);
    setSaveState("idle");
    setInspectedCodes([]);
    setFocusedCode(null);
    setJoinMode("nama_bebas");
    setHasSeenCodeJoin(false);
    setQ3State(INITIAL_QUESTION_STATE);
    setQ4State(INITIAL_QUESTION_STATE);
    setStep(0);
  };

  const handleInspectRow = (code: string) => {
    setFocusedCode(code);
    const record = SOLOK_SELATAN_KECAMATAN.find((item) => item.code === code);
    if (!record || record.exactNameMatch) return;
    setInspectedCodes((prev) => (prev.includes(code) ? prev : [...prev, code]));
  };

  const handleSwitchJoinMode = (mode: JoinMode) => {
    setJoinMode(mode);
    if (mode === "kode_wilayah") {
      setHasSeenCodeJoin(true);
    }
  };

  const updateQuestion = (
    question: ChoiceQuestion,
    current: QuestionState,
    setter: (next: QuestionState) => void,
    action: "check" | "retry" | "toggleWhy"
  ) => {
    if (action === "toggleWhy") {
      setter({ ...current, whyOpen: !current.whyOpen });
      return;
    }
    if (action === "retry") {
      setter({
        ...current,
        selectedId: null,
        status: "idle",
        whyOpen: false,
      });
      return;
    }
    if (!current.selectedId) return;
    const nextAttempts = current.attempts + 1;
    const result = evaluateChoice(question, current.selectedId, nextAttempts);
    setter({
      ...current,
      attempts: nextAttempts,
      status: result.isCorrect ? "right" : "wrong",
      whyOpen: false,
    });
  };

  const discoveryDone = isDiscoveryComplete(inspectedCodes);
  const joinResult = evaluateJoinByMode(joinMode);
  const focusedRecord = focusedCode
    ? SOLOK_SELATAN_KECAMATAN.find((row) => row.code === focusedCode) ?? null
    : null;

  // Dock contract per step
  let prompt = "";
  let subprompt = "";
  let feedback: IlaDockFeedback | null = null;
  let whyOpen = false;
  let onToggleWhy: (() => void) | undefined;
  let primaryLabel = "Lanjutkan";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (step === 0) {
    prompt =
      "Dua OPD menggabungkan tabel memakai nama kecamatan ketikan sendiri. Temukan tiga pasangan yang gagal bertemu.";
    subprompt =
      "Ketuk baris di tabel Dinkes atau Disdik untuk memeriksa mengapa ejaan bebas membuat data hilang atau terduplikasi.";
    feedback = discoveryDone
      ? {
          kind: "right",
          label: "Ketiga pasangan ditemukan. Ejaan bebas membuat 3 wilayah gagal menyatu.",
        }
      : null;
    primaryDisabled = !discoveryDone;
    onPrimary = () => setStep(1);
  } else if (step === 1) {
    prompt = "Ubah kunci penggabungan dari nama bebas ke kode wilayah resmi.";
    subprompt =
      "Bandingkan berapa kecamatan Solok Selatan yang tergabung utuh saat kedua tabel memakai kunci yang sama.";
    feedback =
      joinMode === "kode_wilayah"
        ? {
            kind: "right",
            label: "7 dari 7 kecamatan tergabung rapi dengan kode wilayah resmi.",
          }
        : hasSeenCodeJoin
          ? {
              kind: "info",
              label: "Dengan nama bebas, 3 kecamatan belum menyatu. Anda sudah bisa lanjut.",
            }
          : null;
    primaryDisabled = !hasSeenCodeJoin;
    onPrimary = () => setStep(2);
  } else if (step === 2) {
    prompt = JOIN_KEY_QUESTION.prompt;
    subprompt = JOIN_KEY_QUESTION.subprompt;
    whyOpen = q3State.whyOpen;
    onToggleWhy = () =>
      updateQuestion(JOIN_KEY_QUESTION, q3State, setQ3State, "toggleWhy");

    if (q3State.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = q3State.selectedId === null;
      onPrimary = () =>
        updateQuestion(JOIN_KEY_QUESTION, q3State, setQ3State, "check");
    } else if (q3State.status === "wrong") {
      const ev = evaluateChoice(
        JOIN_KEY_QUESTION,
        q3State.selectedId ?? "",
        q3State.attempts
      );
      feedback = {
        kind: "wrong",
        label: ev.feedback,
        showWhy: ev.showWhy,
        whyText: JOIN_KEY_QUESTION.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () =>
        updateQuestion(JOIN_KEY_QUESTION, q3State, setQ3State, "retry");
    } else {
      feedback = {
        kind: "right",
        label: JOIN_KEY_QUESTION.rightFeedback,
        showWhy: true,
        whyText: JOIN_KEY_QUESTION.whyText,
      };
      primaryLabel = "Lanjutkan";
      onPrimary = () => setStep(3);
    }
  } else {
    prompt = DATA_INDUK_QUESTION.prompt;
    subprompt = DATA_INDUK_QUESTION.subprompt;
    whyOpen = q4State.whyOpen;
    onToggleWhy = () =>
      updateQuestion(DATA_INDUK_QUESTION, q4State, setQ4State, "toggleWhy");

    if (q4State.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = q4State.selectedId === null;
      onPrimary = () =>
        updateQuestion(DATA_INDUK_QUESTION, q4State, setQ4State, "check");
    } else if (q4State.status === "wrong") {
      const ev = evaluateChoice(
        DATA_INDUK_QUESTION,
        q4State.selectedId ?? "",
        q4State.attempts
      );
      feedback = {
        kind: "wrong",
        label: ev.feedback,
        showWhy: ev.showWhy,
        whyText: DATA_INDUK_QUESTION.whyText,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () =>
        updateQuestion(DATA_INDUK_QUESTION, q4State, setQ4State, "retry");
    } else {
      feedback = {
        kind: "right",
        label: DATA_INDUK_QUESTION.rightFeedback,
        showWhy: true,
        whyText: DATA_INDUK_QUESTION.whyText,
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => setShowSummary(true);
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_STEPS_5_4}
      isCompleteView={showSummary}
      prompt={prompt}
      subprompt={subprompt}
      wide={step <= 1 && !showSummary}
      canGoBack={step > 0 && !showSummary}
      onBack={() => setStep(step - 1)}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={onToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {showSummary ? (
        <IlaSummaryCard
          conceptTitle="Penggabungan dengan Kode Referensi"
          visual={<KeySpineSummaryVisual />}
          ruleText="Gunakan Kode Referensi yang unik sebagai kunci penggabungan agar baris dari dua tabel berbeda selalu bertemu tepat tanpa duplikasi."
          conceptNote={
            <>
              Di Satu Data Indonesia, <strong>13.11.xx</strong> menjadi rujukan
              kode wilayah kecamatan di Solok Selatan, dan <strong>NIK</strong>{" "}
              menjadi rujukan tunggal identitas penduduk.
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : step === 0 ? (
        <div className="l54-stack">
          <div className="l54-readout-bar">
            <div className="l54-stat-tile l54-stat-tile--match">
              <span className="l54-stat-value">4 baris cocok</span>
              <span className="l54-stat-caption">
                Ejaan nama sama persis di Dinkes dan Disdik
              </span>
            </div>
            <div className="l54-stat-tile l54-stat-tile--mismatch">
              <span className="l54-stat-value">3 kecamatan hilang/terduplikasi</span>
              <span className="l54-stat-caption">
                Ejaan berbeda membuat baris gagal bertemu
              </span>
            </div>
          </div>

          <div className="l54-tables-grid">
            <section className="l54-opd-card" aria-label="Tabel Dinkes">
              <div className="l54-opd-head">
                <h2 className="l54-opd-title">Tabel Dinkes (Posyandu)</h2>
                <span className="l54-sample-tag">Angka contoh</span>
              </div>
              <div className="l54-row-list">
                {SOLOK_SELATAN_KECAMATAN.map((row) => {
                  const isFocused = focusedCode === row.code;
                  const isInspected = inspectedCodes.includes(row.code);
                  const cls = [
                    "l54-row-btn",
                    isFocused ? "l54-row-btn--focused" : "",
                    isInspected ? "l54-row-btn--inspected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <button
                      key={`dinkes-${row.code}`}
                      type="button"
                      onClick={() => handleInspectRow(row.code)}
                      className={cls}
                      aria-pressed={isInspected}
                    >
                      <span>{row.dinkesName}</span>
                      <span className="l54-row-metric">{row.posyanduCount}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="l54-opd-card" aria-label="Tabel Disdik">
              <div className="l54-opd-head">
                <h2 className="l54-opd-title">Tabel Disdik (SD)</h2>
                <span className="l54-sample-tag">Angka contoh</span>
              </div>
              <div className="l54-row-list">
                {SOLOK_SELATAN_KECAMATAN.map((row) => {
                  const isFocused = focusedCode === row.code;
                  const isInspected = inspectedCodes.includes(row.code);
                  const cls = [
                    "l54-row-btn",
                    isFocused ? "l54-row-btn--focused" : "",
                    isInspected ? "l54-row-btn--inspected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <button
                      key={`disdik-${row.code}`}
                      type="button"
                      onClick={() => handleInspectRow(row.code)}
                      className={cls}
                      aria-pressed={isInspected}
                    >
                      <span>{row.disdikName}</span>
                      <span className="l54-row-metric">{row.sdCount}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="l54-pair-progress" aria-label="Pasangan ejaan berbeda">
            {MISMATCHED_KECAMATAN_CODES.map((code) => {
              const found = inspectedCodes.includes(code);
              const record = SOLOK_SELATAN_KECAMATAN.find((r) => r.code === code);
              return (
                <span
                  key={code}
                  className={`l54-pair-chip ${found ? "l54-pair-chip--found" : ""}`}
                >
                  {found && record ? record.officialName : "Belum diperiksa"}
                </span>
              );
            })}
          </div>

          {focusedRecord ? (
            <motion.div
              key={focusedRecord.code}
              className={`l54-pair-note ${
                focusedRecord.exactNameMatch ? "l54-pair-note--neutral" : ""
              }`}
              role="status"
              aria-live="polite"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={resolveMotionTransition("springSnappy", prefersReduced)}
            >
              {focusedRecord.exactNameMatch
                ? `"${focusedRecord.officialName}" ditulis sama persis di kedua tabel sehingga baris ini cocok. Coba ketuk baris yang singkatannya berbeda.`
                : focusedRecord.mismatchNote}
            </motion.div>
          ) : null}
        </div>
      ) : step === 1 ? (
        <div className="l54-stack">
          <div
            className="l54-toggle-group"
            role="group"
            aria-label="Pilih kunci penggabungan tabel"
          >
            <button
              type="button"
              onClick={() => handleSwitchJoinMode("nama_bebas")}
              aria-pressed={joinMode === "nama_bebas"}
              className={`l54-toggle-btn ${
                joinMode === "nama_bebas" ? "l54-toggle-btn--active" : ""
              }`}
            >
              <span>Gabung pakai Nama Bebas</span>
              <span className="l54-toggle-sub">Mengandalkan ejaan ketikan OPD</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchJoinMode("kode_wilayah")}
              aria-pressed={joinMode === "kode_wilayah"}
              className={`l54-toggle-btn ${
                joinMode === "kode_wilayah" ? "l54-toggle-btn--emerald" : ""
              }`}
            >
              <span>Gabung pakai Kode Wilayah Resmi (13.11.xx)</span>
              <span className="l54-toggle-sub">Rujukan unik Solok Selatan</span>
            </button>
          </div>

          <section className="l54-coverage-card" aria-label="Cakupan penggabungan kecamatan">
            <div className="l54-coverage-head">
              <h2
                className={`l54-coverage-title ${
                  joinMode === "kode_wilayah"
                    ? "l54-coverage-title--emerald"
                    : "l54-coverage-title--amber"
                }`}
              >
                {joinResult.matchedCount} dari {joinResult.totalCount} tergabung
              </h2>
              <span className="l54-sample-tag">
                {joinMode === "kode_wilayah"
                  ? "Seluruh kecamatan terkunci ke satu baris"
                  : `${joinResult.unmatchedCount} kecamatan belum menyatu`}
              </span>
            </div>

            <div className="l54-coverage-grid">
              {joinResult.rows.map((row) => {
                const cellCls =
                  joinMode === "kode_wilayah"
                    ? "l54-coverage-cell l54-coverage-cell--emerald"
                    : row.matched
                      ? "l54-coverage-cell l54-coverage-cell--matched"
                      : "l54-coverage-cell l54-coverage-cell--unmatched";

                return (
                  <motion.div
                    key={row.code}
                    layout
                    transition={resolveMotionTransition("springLayout", prefersReduced)}
                    className={cellCls}
                  >
                    <span>{row.code.slice(3)}</span>
                  </motion.div>
                );
              })}
            </div>
          </section>

          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th>Kunci Gabung</th>
                  <th>Kecamatan</th>
                  <th className="ila-num-col">Posyandu</th>
                  <th className="ila-num-col">SD</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {joinResult.rows.map((row) => {
                  const rowCls =
                    joinMode === "kode_wilayah"
                      ? "l54-row-merged"
                      : row.matched
                        ? ""
                        : "l54-row-unmatched";

                  return (
                    <motion.tr
                      key={row.code}
                      layout
                      transition={resolveMotionTransition("springLayout", prefersReduced)}
                      className={rowCls}
                    >
                      <td>
                        {joinMode === "kode_wilayah" ? (
                          <span className="l54-code-pill l54-code-pill--emerald">
                            {row.code}
                          </span>
                        ) : row.matched ? (
                          <span>{row.joinKeyUsed}</span>
                        ) : (
                          <span className="l54-split-text">{row.joinKeyUsed}</span>
                        )}
                      </td>
                      <td>{row.officialName}</td>
                      <td className="ila-num-col">{row.posyanduCount}</td>
                      <td className="ila-num-col">
                        {row.matched ? row.sdCount : "Terpisah"}
                      </td>
                      <td>
                        <span
                          className={`l54-status-text ${
                            joinMode === "kode_wilayah"
                              ? "l54-status-text--emerald"
                              : row.matched
                                ? "l54-status-text--matched"
                                : "l54-status-text--unmatched"
                          }`}
                        >
                          {row.matched ? "Tergabung" : "Tidak cocok"}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="ila-table-note">
            Angka contoh jumlah Posyandu (Dinkes) dan SD (Disdik) untuk simulasi penggabungan tabel.
          </p>
        </div>
      ) : step === 2 ? (
        <ChoiceQuestionView
          question={JOIN_KEY_QUESTION}
          state={q3State}
          onSelect={(optionId) =>
            setQ3State((prev) => ({ ...prev, selectedId: optionId }))
          }
        />
      ) : (
        <ChoiceQuestionView
          question={DATA_INDUK_QUESTION}
          state={q4State}
          onSelect={(optionId) =>
            setQ4State((prev) => ({ ...prev, selectedId: optionId }))
          }
        />
      )}
    </IlaShell>
  );
}
