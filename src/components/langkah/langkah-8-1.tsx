"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { DatakuNotice } from "@/components/langkah/ila/dataku-notice";
import { IlaChoiceList, type AnswerStatus } from "@/components/langkah/ila/ila-answer";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { useDataku } from "@/domain/learning/dataku-store";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  DEFECT_COUNT,
  PACKAGE_VERDICTS,
  PRIORITY_DATA_QUESTION,
  RETURNED_PACKAGE,
  RETURN_FLOW_QUESTION,
  SUMMARY_CONCEPT_TITLE,
  SUMMARY_RULE_TEXT,
  TOTAL_STEPS,
  judgePackage,
  reviewOwnPackage,
  type CommitQuestion,
  type PackagePart,
  type PackageVerdict,
} from "@/domain/learning/kelas-8-1";
import "./langkah-8-1.css";

interface AnswerState {
  readonly selectedId: string | null;
  readonly status: AnswerStatus;
}

const INITIAL_ANSWER: AnswerState = { selectedId: null, status: "idle" };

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

  const [foundIds, setFoundIds] = useState<readonly string[]>([]);
  const [lastPart, setLastPart] = useState<PackagePart | null>(null);
  const [returnAnswer, setReturnAnswer] = useState(INITIAL_ANSWER);
  const [priorityAnswer, setPriorityAnswer] = useState(INITIAL_ANSWER);
  const [verdictAnswer, setVerdictAnswer] = useState(INITIAL_ANSWER);

  const ownPackage = reviewOwnPackage(dataku);

  const submitCompletion = async () => {
    setSaveState("saving");
    try {
      await completeLangkah(8, 1);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  };

  const goTo = (next: number) => {
    setWhyOpen(false);
    updateStep(next);
  };

  const handlePartTap = (part: PackagePart) => {
    setWhyOpen(false);
    setLastPart(part);
    if (part.repair) setFoundIds((prev) => [...prev, part.id]);
  };

  const handleReplay = () => {
    setWhyOpen(false);
    setIsCompleteView(false);
    setSaveState("idle");
    setFoundIds([]);
    setLastPart(null);
    setReturnAnswer(INITIAL_ANSWER);
    setPriorityAnswer(INITIAL_ANSWER);
    setVerdictAnswer(INITIAL_ANSWER);
    clearStep();
  };

  let prompt = "";
  let subprompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => {};

  // An explicit_commit question: Periksa, then Coba lagi or on to the next screen
  const applyAnswer = (
    answer: AnswerState,
    setAnswer: (next: AnswerState) => void,
    judge: (id: string) => { readonly isCorrect: boolean; readonly whyText: string },
    onSolved: () => void
  ) => {
    if (answer.status !== "idle" && answer.selectedId) {
      feedback = {
        kind: answer.status,
        label: answer.status === "right" ? "Tepat!" : "Belum tepat.",
        whyText: judge(answer.selectedId).whyText,
      };
    }
    if (answer.status === "right") {
      onPrimary = onSolved;
    } else if (answer.status === "wrong") {
      primaryLabel = "Coba lagi";
      onPrimary = () => setAnswer(INITIAL_ANSWER);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = answer.selectedId === null;
      onPrimary = () => {
        if (!answer.selectedId) return;
        const { isCorrect } = judge(answer.selectedId);
        setAnswer({ ...answer, status: isCorrect ? "right" : "wrong" });
      };
    }
  };
  const judgeQuestion = (question: CommitQuestion) => (id: string) => {
    const isCorrect = id === question.correctOptionId;
    return { isCorrect, whyText: isCorrect ? question.whyRight : question.whyWrong };
  };

  if (step === 0) {
    prompt = "Walidata mengembalikan paket ini. Ketuk tiga bagian yang harus kamu betulkan.";
    if (lastPart) {
      feedback = lastPart.repair
        ? { kind: "right", label: "Tepat!", showWhy: true, whyText: lastPart.why }
        : { kind: "wrong", label: "Bagian ini sudah baik.", whyText: lastPart.why };
    }
    primaryDisabled = foundIds.length < DEFECT_COUNT;
    onPrimary = () => goTo(1);
  } else if (step === 1) {
    prompt = RETURN_FLOW_QUESTION.prompt;
    applyAnswer(returnAnswer, setReturnAnswer, judgeQuestion(RETURN_FLOW_QUESTION), () => goTo(2));
  } else if (step === 2) {
    prompt = PRIORITY_DATA_QUESTION.prompt;
    applyAnswer(priorityAnswer, setPriorityAnswer, judgeQuestion(PRIORITY_DATA_QUESTION), () => goTo(3));
  } else {
    prompt = "Sekarang paketmu sendiri. Apakah sudah siap diserahkan?";
    subprompt = "Baca keempat bagiannya dulu, lalu putuskan.";
    applyAnswer(
      verdictAnswer,
      setVerdictAnswer,
      (id) => judgePackage(ownPackage, id as PackageVerdict),
      () => {
        updateDataku({ ...dataku, packageSubmitted: ownPackage.every((item) => item.complete) });
        setIsCompleteView(true);
        void submitCompletion();
      }
    );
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
      canGoBack={step > 0 && !isCompleteView}
      onBack={() => goTo(step - 1)}
      feedback={feedback}
      whyOpen={step === 0 && lastPart?.repair ? whyOpen : undefined}
      onToggleWhy={step === 0 && lastPart?.repair ? () => setWhyOpen((prev) => !prev) : undefined}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONCEPT_TITLE}
          visual={<SummarySealTrackSvg />}
          ruleText={SUMMARY_RULE_TEXT}
          conceptNote="Kamu tadi memeriksa paketmu dengan cara Walidata memeriksanya. Isi paket aslimu tetap dinilai oleh Walidata."
          saveState={saveState}
          onRetrySave={() => {
            void submitCompletion();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : step === 0 ? (
        <ul className="l81-package" aria-label="Isi paket yang dikembalikan">
          {RETURNED_PACKAGE.map((part) => {
            const isFound = foundIds.includes(part.id);
            const isFine = lastPart?.id === part.id && !part.repair;
            return (
              <li key={part.id}>
                <button
                  type="button"
                  disabled={isFound}
                  className={`l81-part ${isFound ? "l81-part--found" : isFine ? "l81-part--fine" : ""}`}
                  onClick={() => handlePartTap(part)}
                >
                  <span className="l81-part-name">{part.name}</span>
                  {isFound ? (
                    <motion.span
                      className="l81-part-value"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={resolveMotionTransition("springSnappy", prefersReduced)}
                    >
                      <s>{part.value}</s> {part.repair}
                    </motion.span>
                  ) : (
                    <span className="l81-part-value">{part.value}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : step === 1 ? (
        <>
          <div className="l81-slip" aria-label="Catatan BPS di INDAH">
            <div className="l81-slip-meta">
              <span>Catatan BPS di INDAH, diteruskan walidata</span>
              <span className="l81-slip-status">Perlu Perbaikan</span>
            </div>
            <p className="l81-slip-quote">Isian Interpretasi untuk {dataku.name} masih kosong.</p>
          </div>
          <IlaChoiceList
            label="Langkahmu setelah metadata dikembalikan"
            options={RETURN_FLOW_QUESTION.options}
            {...returnAnswer}
            onSelect={(selectedId) => setReturnAnswer({ selectedId, status: "idle" })}
          />
        </>
      ) : step === 2 ? (
        <>
          <PriorityEscalationDiagram
            revealed={priorityAnswer.status === "right"}
            prefersReduced={prefersReduced}
          />
          <IlaChoiceList
            label="Pemeriksaan ulang Data Prioritas"
            options={PRIORITY_DATA_QUESTION.options}
            {...priorityAnswer}
            onSelect={(selectedId) => setPriorityAnswer({ selectedId, status: "idle" })}
          />
        </>
      ) : (
        <>
          <DatakuNotice />
          <div className="l81-own">
            <p className="l81-own-name">{dataku.name}</p>
            <ul className="l81-package" aria-label="Isi paketmu">
              {ownPackage.map((item) => (
                <li key={item.id} className="l81-own-item">
                  <span className="l81-part-name">{item.label}</span>
                  <span className="l81-part-value">{item.detail}</span>
                  {item.complete ? null : (
                    <Link className="l81-own-link" href={item.href}>
                      Buka Langkah {item.langkah}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <IlaChoiceList
            label="Keputusan untuk paketmu"
            options={PACKAGE_VERDICTS}
            {...verdictAnswer}
            onSelect={(selectedId) => setVerdictAnswer({ selectedId, status: "idle" })}
          />
        </>
      )}
    </IlaShell>
  );
}
