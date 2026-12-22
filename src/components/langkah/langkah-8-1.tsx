"use client";

import { useState } from "react";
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
  FINAL_PACKAGE_QUESTION,
  PRIORITY_DATA_QUESTION,
  RETURN_FLOW_QUESTION,
  RETURN_NOTES,
  SUMMARY_CONCEPT_TITLE,
  SUMMARY_RULE_TEXT,
  TOTAL_STEPS,
  areAllNotesResolved,
  countResolvedNotes,
  evaluateCommitChoice,
  evaluateReturnNoteChoice,
  nextCommitWrongState,
  nextNoteMissState,
  packageStatusLabel,
  type CommitQuestion,
} from "@/domain/learning/kelas-8-1";
import "./langkah-8-1.css";

interface CommitState {
  readonly selectedId: string | null;
  readonly attempts: number;
  readonly locked: boolean;
  readonly status: "idle" | "wrong" | "right";
  readonly showWhy: boolean;
}

const INITIAL_COMMIT_STATE: CommitState = {
  selectedId: null,
  attempts: 0,
  locked: false,
  status: "idle",
  showWhy: false,
};

const COMMIT_QUESTIONS: Record<1 | 2 | 3, CommitQuestion> = {
  1: RETURN_FLOW_QUESTION,
  2: PRIORITY_DATA_QUESTION,
  3: FINAL_PACKAGE_QUESTION,
};

function HandoverPipeline({
  datasetName,
  statusText,
  statusTone,
  stageIndex,
  trackRatio,
  packetLabel,
  walidataReady,
  portalReached,
  prefersReduced,
}: {
  readonly datasetName: string;
  readonly statusText: string;
  readonly statusTone: "pending" | "ready" | "sent";
  readonly stageIndex: 0 | 1 | 2;
  readonly trackRatio: number;
  readonly packetLabel: string;
  readonly walidataReady: boolean;
  readonly portalReached: boolean;
  readonly prefersReduced: boolean;
}) {
  const transition = resolveMotionTransition("springLayout", prefersReduced);
  const justifyContent =
    stageIndex === 0 ? "flex-start" : stageIndex === 1 ? "center" : "flex-end";

  return (
    <section className="l81-pipeline" aria-label="Alur pengiriman paket data">
      <div className="l81-pipeline-head">
        <p className="l81-dataset-name">{datasetName}</p>
        <span
          className={`l81-status-text ${
            statusTone === "ready"
              ? "l81-status-text--ready"
              : statusTone === "sent"
                ? "l81-status-text--sent"
                : ""
          }`}
        >
          {statusText}
        </span>
      </div>

      <div className="l81-track" aria-hidden="true">
        <div className="l81-track-line">
          <motion.div
            className={`l81-track-fill ${portalReached || walidataReady ? "l81-track-fill--done" : ""}`}
            initial={false}
            animate={{ scaleX: trackRatio }}
            transition={transition}
          />
        </div>

        <div className="l81-node">
          <span
            className={`l81-node-dot ${
              stageIndex === 0 && !walidataReady ? "l81-node-dot--active" : "l81-node-dot--ready"
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect
                x="4"
                y="5"
                width="16"
                height="14"
                rx="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M8 10h8M8 14h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="l81-node-label l81-node-label--active">Meja OPD</span>
        </div>

        <div className="l81-node">
          <span
            className={`l81-node-dot ${
              walidataReady || portalReached
                ? "l81-node-dot--ready"
                : stageIndex === 1
                  ? "l81-node-dot--active"
                  : ""
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
              <path
                d="M9 12.2l2 2 4-4.4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span
            className={`l81-node-label ${stageIndex >= 1 ? "l81-node-label--active" : ""}`}
          >
            Pemeriksaan Walidata Diskominfo
          </span>
        </div>

        <div className="l81-node">
          <span className={`l81-node-dot ${portalReached ? "l81-node-dot--ready" : ""}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
              <path
                d="M3.8 12h16.4M12 3.5c2.4 2.6 2.4 14.4 0 17M12 3.5c-2.4 2.6-2.4 14.4 0 17"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
          </span>
          <span className={`l81-node-label ${portalReached ? "l81-node-label--active" : ""}`}>
            Portal SDI
          </span>
        </div>
      </div>

      <div className="l81-packet-rail" style={{ justifyContent }}>
        <motion.span
          layout
          transition={transition}
          className={`l81-packet-marker ${portalReached || walidataReady ? "l81-packet-marker--done" : ""}`}
        >
          {packetLabel}
        </motion.span>
      </div>
    </section>
  );
}

function PriorityEscalationDiagram({
  revealed,
  prefersReduced,
}: {
  readonly revealed: boolean;
  readonly prefersReduced: boolean;
}) {
  const transition = resolveMotionTransition("springLayout", prefersReduced);

  return (
    <div className="l81-diagram-stage">
      <svg
        className="l81-diagram-svg"
        viewBox="0 0 640 190"
        fill="none"
        role="img"
        aria-label="Diagram alur pemeriksaan Data Prioritas antara Produsen Data, Walidata, dan Pembina Data"
      >
        {/* Forward handover path */}
        <path
          d="M148 76H246"
          stroke="#009FE3"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M238 69L248 76L238 83"
          stroke="#009FE3"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M394 76H492"
          stroke="#009FE3"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M484 69L494 76L484 83"
          stroke="#009FE3"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Lower return route (neutral dashed until solved) */}
        <motion.path
          d="M558 112C558 156 320 156 320 116"
          stroke={revealed ? "#10B981" : "#94A3B8"}
          strokeWidth="2.2"
          strokeDasharray={revealed ? "0" : "6 6"}
          strokeLinecap="round"
          initial={false}
          animate={{ opacity: 1 }}
          transition={transition}
        />
        <motion.path
          d="M320 116C320 156 82 156 82 112"
          stroke={revealed ? "#10B981" : "#94A3B8"}
          strokeWidth="2.2"
          strokeDasharray={revealed ? "0" : "6 6"}
          strokeLinecap="round"
          initial={false}
          animate={{ opacity: 1 }}
          transition={transition}
        />
        {revealed ? (
          <>
            <path
              d="M312 126L320 115L328 126"
              stroke="#10B981"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M74 123L82 112L90 123"
              stroke="#10B981"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <g>
            <circle
              cx="320"
              cy="152"
              r="14"
              fill="#FFFFFF"
              stroke="#94A3B8"
              strokeWidth="1.8"
            />
            <text
              x="320"
              y="157"
              textAnchor="middle"
              fill="#4A5B70"
              fontSize="14"
              fontWeight="700"
            >
              ?
            </text>
          </g>
        )}

        {/* Role nodes */}
        <g>
          <rect
            x="20"
            y="42"
            width="128"
            height="68"
            rx="16"
            fill="#FFFFFF"
            stroke="#0E1A2B"
            strokeWidth="1.8"
          />
          <rect x="20" y="42" width="128" height="8" rx="4" fill="#009FE3" />
          <text
            x="84"
            y="77"
            textAnchor="middle"
            fill="#0E1A2B"
            fontSize="13.5"
            fontWeight="700"
          >
            Produsen Data
          </text>
          <text x="84" y="96" textAnchor="middle" fill="#4A5B70" fontSize="12">
            OPD
          </text>
        </g>

        <g>
          <rect
            x="252"
            y="42"
            width="136"
            height="68"
            rx="16"
            fill="#EBF8FE"
            stroke="#0E1A2B"
            strokeWidth="1.8"
          />
          <rect x="252" y="42" width="136" height="8" rx="4" fill="#2563EB" />
          <text
            x="320"
            y="77"
            textAnchor="middle"
            fill="#0E1A2B"
            fontSize="13.5"
            fontWeight="700"
          >
            Walidata
          </text>
          <text x="320" y="96" textAnchor="middle" fill="#4A5B70" fontSize="12">
            Diskominfo
          </text>
        </g>

        <g>
          <rect
            x="492"
            y="42"
            width="128"
            height="68"
            rx="16"
            fill="#FFFFFF"
            stroke="#0E1A2B"
            strokeWidth="1.8"
          />
          <rect x="492" y="42" width="128" height="8" rx="4" fill="#F59E0B" />
          <text
            x="556"
            y="77"
            textAnchor="middle"
            fill="#0E1A2B"
            fontSize="13.5"
            fontWeight="700"
          >
            Pembina Data
          </text>
          <text x="556" y="96" textAnchor="middle" fill="#4A5B70" fontSize="12">
            BPS
          </text>
        </g>

        {/* Caption for revealed path */}
        {revealed ? (
          <text
            x="320"
            y="178"
            textAnchor="middle"
            fill="#047857"
            fontSize="12.5"
            fontWeight="700"
          >
            Catatan perbaikan kembali melalui Walidata ke Produsen Data
          </text>
        ) : (
          <text x="320" y="24" textAnchor="middle" fill="#4A5B70" fontSize="12.5" fontWeight="600">
            Data Prioritas
          </text>
        )}
      </svg>
    </div>
  );
}

function SummarySealTrackSvg() {
  return (
    <svg
      className="l81-summary-svg"
      viewBox="0 0 420 148"
      fill="none"
      role="img"
      aria-label="Ilustrasi berkas data terbuka melewati segel pemeriksaan Walidata menuju simpul portal globe"
    >
      {/* Curved ascending handover arc */}
      <path
        d="M66 112C122 118 148 56 214 60C274 64 294 42 350 48"
        stroke="#009FE3"
        strokeWidth="2.4"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <path
        d="M78 124C144 132 162 72 222 76C276 80 302 58 344 62"
        stroke="#DCE5EE"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Orbital accent sparks */}
      <path d="M134 38L138 30L142 38L150 42L142 46L138 54L134 46L126 42L134 38Z" fill="#F59E0B" />
      <circle cx="288" cy="24" r="3.5" fill="#009FE3" />
      <circle cx="298" cy="96" r="3" fill="#36B9A0" />

      {/* Bottom-left tilted open-data dossier */}
      <g transform="translate(46 56) rotate(-7)">
        <rect
          x="6"
          y="10"
          width="74"
          height="56"
          rx="10"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <path
          d="M10 10C10 6 13 3 17 3H36C39 3 41 5 43 8L46 10"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect
          x="0"
          y="14"
          width="74"
          height="56"
          rx="10"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <rect x="12" y="26" width="50" height="7" rx="3.5" fill="#EBF8FE" stroke="#009FE3" strokeWidth="1.2" />
        <path d="M12 43H44" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12 52H56" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12 60H34" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* Mid-crest notched Walidata verification seal */}
      <g transform="translate(212 60)">
        <path
          d="M-14 16L-20 56L-6 48L2 58L6 18"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M14 16L22 54L8 46L0 56L-4 18"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle
          cx="0"
          cy="0"
          r="29"
          fill="#2563EB"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <circle
          cx="0"
          cy="0"
          r="21"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <path
          d="M-9 1L-2 8L10 -6"
          stroke="#0E1A2B"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Right-upper clean globe node */}
      <g transform="translate(352 54)">
        <circle cx="3" cy="4" r="36" fill="#0E1A2B" opacity="0.12" />
        <circle
          cx="0"
          cy="0"
          r="35"
          fill="#BAE6FD"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <path
          d="M-16 -14C-6 -18 4 -8 -2 2C-8 10 -20 12 -24 2C-27 -6 -22 -12 -16 -14Z"
          fill="#36B9A0"
          stroke="#0E1A2B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M10 -10C20 -12 28 -2 24 10C20 18 8 18 6 8C4 0 4 -8 10 -10Z"
          fill="#36B9A0"
          stroke="#0E1A2B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <ellipse cx="0" cy="0" rx="16" ry="35" stroke="#0E1A2B" strokeWidth="1.5" />
        <path d="M-34 0H34" stroke="#0E1A2B" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M-28 -18C-10 -12 10 -12 28 -18" stroke="#0E1A2B" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M-28 18C-10 12 10 12 28 18" stroke="#0E1A2B" strokeWidth="1.4" strokeLinecap="round" />
        {/* Orbiting verified packet */}
        <circle cx="-36" cy="-4" r="6" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

export function Langkah81({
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
  const [step, updateStep, clearStep] = useLessonStepPersistence("kelas-8-1", TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [whyOpen, setWhyOpen] = useState(false);

  // S1 direct_instant state
  const [resolvedNotes, setResolvedNotes] = useState<Record<string, boolean>>({});
  const [noteMisses, setNoteMisses] = useState<Record<string, number>>({});
  const [wrongOptionByNote, setWrongOptionByNote] = useState<Record<string, string>>({});
  const [s1Feedback, setS1Feedback] = useState<IlaDockFeedback | null>(null);

  // S2, S3, S4 explicit_commit state
  const [commitStates, setCommitStates] = useState<Record<1 | 2 | 3, CommitState>>({
    1: INITIAL_COMMIT_STATE,
    2: INITIAL_COMMIT_STATE,
    3: INITIAL_COMMIT_STATE,
  });

  const resolvedCount = countResolvedNotes(resolvedNotes);
  const allNotesResolved = areAllNotesResolved(resolvedNotes);

  const submitCompletion = async () => {
    setSaveState("saving");
    try {
      await completeLangkah(8, 1);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  };

  const handleS1OptionClick = (noteId: string, optionId: string) => {
    if (resolvedNotes[noteId]) return;
    const result = evaluateReturnNoteChoice(noteId, optionId);
    if (!result.note) return;

    setWhyOpen(false);
    if (result.isCorrect) {
      setResolvedNotes((prev) => ({ ...prev, [noteId]: true }));
      setWrongOptionByNote((prev) => {
        const next = { ...prev };
        delete next[noteId];
        return next;
      });
      setS1Feedback({
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: result.note.whyRight,
      });
    } else {
      const missResult = nextNoteMissState(noteMisses[noteId] ?? 0);
      setNoteMisses((prev) => ({ ...prev, [noteId]: missResult.misses }));
      setWrongOptionByNote((prev) => ({ ...prev, [noteId]: optionId }));
      setS1Feedback({
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: missResult.showWhy,
        whyText: result.note.whyWrong,
      });
    }
  };

  const handleCommitSelect = (questionStep: 1 | 2 | 3, optionId: string) => {
    const current = commitStates[questionStep];
    if (current.locked) return;
    setCommitStates((prev) => ({
      ...prev,
      [questionStep]: { ...prev[questionStep], selectedId: optionId },
    }));
  };

  const handleCommitPrimary = (questionStep: 1 | 2 | 3) => {
    const current = commitStates[questionStep];
    const question = COMMIT_QUESTIONS[questionStep];

    if (current.status === "wrong") {
      setWhyOpen(false);
      setCommitStates((prev) => ({
        ...prev,
        [questionStep]: {
          ...prev[questionStep],
          selectedId: null,
          locked: false,
          status: "idle",
          showWhy: false,
        },
      }));
      return;
    }

    if (current.status === "right") {
      setWhyOpen(false);
      if (questionStep < 3) {
        updateStep(questionStep + 1);
      } else {
        setIsCompleteView(true);
        void submitCompletion();
      }
      return;
    }

    if (!current.selectedId) return;
    setWhyOpen(false);
    const isCorrect = evaluateCommitChoice(question, current.selectedId);
    if (isCorrect) {
      setCommitStates((prev) => ({
        ...prev,
        [questionStep]: {
          ...prev[questionStep],
          locked: true,
          status: "right",
          showWhy: true,
        },
      }));
      if (questionStep === 3) {
        updateDataku({ ...dataku, packageSubmitted: true });
      }
    } else {
      const nextWrong = nextCommitWrongState(current.attempts);
      setCommitStates((prev) => ({
        ...prev,
        [questionStep]: {
          ...prev[questionStep],
          attempts: nextWrong.attempts,
          locked: nextWrong.locked,
          status: "wrong",
          showWhy: nextWrong.showWhy,
        },
      }));
    }
  };

  const handleBack = () => {
    if (step <= 0) return;
    setWhyOpen(false);
    updateStep(step - 1);
  };

  const handleReplay = () => {
    setWhyOpen(false);
    setIsCompleteView(false);
    setSaveState("idle");
    setResolvedNotes({});
    setNoteMisses({});
    setWrongOptionByNote({});
    setS1Feedback(null);
    setCommitStates({
      1: INITIAL_COMMIT_STATE,
      2: INITIAL_COMMIT_STATE,
      3: INITIAL_COMMIT_STATE,
    });
    clearStep();
  };

  let prompt = "";
  let subprompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (step === 0) {
    prompt = "Perbaiki tiga catatan pemeriksaan Walidata agar paket siap dikirim ulang.";
    subprompt = "Pilih tindakan langsung pada setiap catatan pemeriksaan di bawah ini.";
    feedback = s1Feedback;
    primaryLabel = "Lanjut";
    primaryDisabled = !allNotesResolved;
    onPrimary = () => {
      if (!allNotesResolved) return;
      setWhyOpen(false);
      updateStep(1);
    };
  } else if (step === 1) {
    const state = commitStates[1];
    prompt =
      "Walidata mengembalikan paket karena satu definisi belum sesuai Standar Data. Apa langkah Produsen Data berikutnya?";
    feedback =
      state.status === "right"
        ? {
            kind: "right",
            label: "Tepat!",
            showWhy: true,
            whyText: RETURN_FLOW_QUESTION.whyRight,
          }
        : state.status === "wrong"
          ? {
              kind: "wrong",
              label: "Belum tepat.",
              showWhy: state.showWhy,
              whyText: RETURN_FLOW_QUESTION.whyWrong,
            }
          : null;
    primaryLabel =
      state.status === "wrong" ? "Coba lagi" : state.status === "right" ? "Lanjut" : "Periksa";
    primaryDisabled = state.status === "idle" && !state.selectedId;
    onPrimary = () => handleCommitPrimary(1);
  } else if (step === 2) {
    const state = commitStates[2];
    prompt =
      "Untuk Data Prioritas, siapa yang memeriksa ulang setelah Walidata, dan ke mana catatan perbaikan dikembalikan?";
    feedback =
      state.status === "right"
        ? {
            kind: "right",
            label: "Tepat!",
            showWhy: true,
            whyText: PRIORITY_DATA_QUESTION.whyRight,
          }
        : state.status === "wrong"
          ? {
              kind: "wrong",
              label: "Belum tepat.",
              showWhy: state.showWhy,
              whyText: PRIORITY_DATA_QUESTION.whyWrong,
            }
          : null;
    primaryLabel =
      state.status === "wrong" ? "Coba lagi" : state.status === "right" ? "Lanjut" : "Periksa";
    primaryDisabled = state.status === "idle" && !state.selectedId;
    onPrimary = () => handleCommitPrimary(2);
  } else {
    const state = commitStates[3];
    prompt = "Paket mana yang siap diterima Walidata untuk tahap pemeriksaan akhir?";
    subprompt = `Pastikan kelengkapan paket ${dataku.name} sebelum diserahkan kembali ke Diskominfo.`;
    feedback =
      state.status === "right"
        ? {
            kind: "right",
            label: "Tepat!",
            showWhy: true,
            whyText: FINAL_PACKAGE_QUESTION.whyRight,
          }
        : state.status === "wrong"
          ? {
              kind: "wrong",
              label: "Belum tepat.",
              showWhy: state.showWhy,
              whyText: FINAL_PACKAGE_QUESTION.whyWrong,
            }
          : null;
    primaryLabel =
      state.status === "wrong" ? "Coba lagi" : state.status === "right" ? "Lanjut" : "Periksa";
    primaryDisabled = state.status === "idle" && !state.selectedId;
    onPrimary = () => handleCommitPrimary(3);
  }

  return (
    <IlaShell
      title={title}
      stepId="8.1"
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={step === 0}
      canGoBack={step > 0 && !isCompleteView}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={() => setWhyOpen((prev) => !prev)}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONCEPT_TITLE}
          visual={<SummarySealTrackSvg />}
          ruleText={SUMMARY_RULE_TEXT}
          conceptNote={
            <>
              Kamu telah membereskan catatan pemeriksaan Walidata dan mengirim paket{" "}
              <strong>{dataku.name}</strong> dengan lengkap.
            </>
          }
          saveState={saveState}
          onRetrySave={() => {
            void submitCompletion();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : step === 0 ? (
        <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <HandoverPipeline
            datasetName={dataku.name}
            statusText={packageStatusLabel(resolvedCount, RETURN_NOTES.length)}
            statusTone={allNotesResolved ? "ready" : "pending"}
            stageIndex={allNotesResolved ? 1 : 0}
            trackRatio={allNotesResolved ? 0.5 : (resolvedCount / RETURN_NOTES.length) * 0.4}
            packetLabel={allNotesResolved ? "Siap kirim ulang" : "Kembali dari Walidata"}
            walidataReady={allNotesResolved}
            portalReached={false}
            prefersReduced={prefersReduced}
          />

          <div className="l81-notes-sheet" role="list" aria-label="Catatan pemeriksaan Walidata">
            {RETURN_NOTES.map((note) => {
              const isResolved = Boolean(resolvedNotes[note.id]);
              const wrongOptionId = wrongOptionByNote[note.id];

              return (
                <div key={note.id} className="l81-note-row" role="listitem">
                  <div className="l81-note-copy">
                    <p className="l81-note-title">{note.title}</p>
                    <p className="l81-note-detail">{note.detail}</p>
                  </div>

                  <div className="l81-note-options">
                    {note.options.map((opt) => {
                      const isRightChosen = isResolved && opt.id === note.correctOptionId;
                      const isWrongChosen = !isResolved && wrongOptionId === opt.id;
                      const btnClass = [
                        "l81-note-btn",
                        isRightChosen ? "l81-note-btn--right" : "",
                        isWrongChosen ? "l81-note-btn--wrong" : "",
                      ]
                        .filter(Boolean)
                        .join(" ");

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isResolved}
                          onClick={() => handleS1OptionClick(note.id, opt.id)}
                          className={btnClass}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : step === 1 ? (
        <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="l81-slip" aria-label="Catatan pengembalian dari Walidata">
            <div className="l81-slip-meta">
              <span>Walidata Diskominfo ke Meja OPD</span>
              <span className="l81-slip-status">Dikembalikan untuk perbaikan</span>
            </div>
            <p className="l81-slip-quote">
              Definisi satu indikator pada {dataku.name} belum sama dengan Standar Data yang berlaku.
            </p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Langkah Produsen Data setelah pengembalian"
          >
            {RETURN_FLOW_QUESTION.options.map((opt) => {
              const state = commitStates[1];
              const isSelected = state.selectedId === opt.id;
              const isRight = state.status === "right" && isSelected;
              const isWrong = state.status === "wrong" && isSelected;
              const cls = [
                "ila-choice-card",
                isRight ? "ila-choice-card--right" : "",
                isWrong ? "ila-choice-card--wrong" : "",
                state.status === "idle" && isSelected ? "ila-choice-card--selected" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={state.locked}
                  onClick={() => handleCommitSelect(1, opt.id)}
                  className={cls}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : step === 2 ? (
        <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <PriorityEscalationDiagram
            revealed={commitStates[2].status === "right"}
            prefersReduced={prefersReduced}
          />

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Alur pemeriksaan ulang Data Prioritas"
          >
            {PRIORITY_DATA_QUESTION.options.map((opt) => {
              const state = commitStates[2];
              const isSelected = state.selectedId === opt.id;
              const isRight = state.status === "right" && isSelected;
              const isWrong = state.status === "wrong" && isSelected;
              const cls = [
                "ila-choice-card",
                isRight ? "ila-choice-card--right" : "",
                isWrong ? "ila-choice-card--wrong" : "",
                state.status === "idle" && isSelected ? "ila-choice-card--selected" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={state.locked}
                  onClick={() => handleCommitSelect(2, opt.id)}
                  className={cls}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <HandoverPipeline
            datasetName={dataku.name}
            statusText={
              commitStates[3].status === "right"
                ? packageStatusLabel(RETURN_NOTES.length, RETURN_NOTES.length, true)
                : "Pemeriksaan akhir"
            }
            statusTone={commitStates[3].status === "right" ? "sent" : "ready"}
            stageIndex={commitStates[3].status === "right" ? 2 : 1}
            trackRatio={commitStates[3].status === "right" ? 1 : 0.5}
            packetLabel={
              commitStates[3].status === "right" ? "Menuju Portal SDI" : "Siap diserahkan"
            }
            walidataReady={commitStates[3].status === "right"}
            portalReached={commitStates[3].status === "right"}
            prefersReduced={prefersReduced}
          />

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilihan paket kiriman akhir"
          >
            {FINAL_PACKAGE_QUESTION.options.map((opt) => {
              const state = commitStates[3];
              const isSelected = state.selectedId === opt.id;
              const isRight = state.status === "right" && isSelected;
              const isWrong = state.status === "wrong" && isSelected;
              const cls = [
                "ila-choice-card",
                isRight ? "ila-choice-card--right" : "",
                isWrong ? "ila-choice-card--wrong" : "",
                state.status === "idle" && isSelected ? "ila-choice-card--selected" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={state.locked}
                  onClick={() => handleCommitSelect(3, opt.id)}
                  className={cls}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </IlaShell>
  );
}
