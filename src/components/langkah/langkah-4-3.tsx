"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  DATAKU_SEEDS,
  DEFAULT_DATAKU,
  useDataku,
  type DatakuSector,
} from "@/domain/learning/dataku-store";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import {
  resolveErrorFeedbackAnimation,
  resolveMotionTransition,
} from "@/domain/learning/ila-motion";
import {
  CONCEPT_TITLE,
  CRITERIA_OPTIONS,
  DATAKU_SECTOR_ORDER,
  DESK_ITEMS,
  HANDOVER_OPTIONS,
  MIN_DATAKU_NAME_LENGTH,
  SECTOR_LABELS,
  SUMMARY_RULE_TEXT,
  TOTAL_STEPS,
  allDeskItemsTriaged,
  buildDatakuRenamed,
  buildDatakuSelection,
  evaluateCriteriaAttempt,
  evaluateDeskTriage,
  evaluateHandoverAttempt,
  findOwnSector,
  getDeskItem,
  hasDatakuWork,
  isValidDatakuName,
  truncateTabLabel,
  type DeskItemKind,
  type TriageEvaluation,
} from "@/domain/learning/kelas-4-3";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-4-3.css";

const OPTION_KEYS = ["A", "B", "C", "D"] as const;

// On a phone the question opens below thirteen cards, out of sight.
function bringIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "center" });
}

function DeskItemIcon({ kind }: { readonly kind: DeskItemKind }) {
  if (kind === "dataset") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-10Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M8 14h8M8 11h4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "memo") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="5" y="3.5" width="14" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.9" />
        <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "note") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 4.5h14v10l-4.5 5H5v-15Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M14.5 19.5V15h4.5" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 16h18M5 16v-2.5a7 7 0 0 1 14 0V16M9 16v-3m6 3v-3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DaftarDataSummarySvg({ datasetName }: { readonly datasetName: string }) {
  const tabText = truncateTabLabel(datasetName, 22);

  return (
    <svg
      className="l43-summary-svg"
      viewBox="0 0 440 164"
      fill="none"
      role="img"
      aria-label={`Ilustrasi folder ${datasetName} masuk ke lemari arsip Daftar Data`}
    >
      {/* Subtle ground line */}
      <line x1="42" y1="146" x2="398" y2="146" stroke="#CBD9E6" strokeWidth="2" strokeLinecap="round" />

      {/* Cabinet hard offset shadow */}
      <rect x="132" y="54" width="184" height="90" rx="10" fill="#DCE5EE" />

      {/* 3-drawer filing cabinet body */}
      <rect x="126" y="48" width="184" height="90" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" />

      {/* Bottom drawer */}
      <rect x="138" y="108" width="160" height="22" rx="4" fill="#F4F8FB" stroke="#0E1A2B" strokeWidth="1.6" />
      <line x1="202" y1="119" x2="234" y2="119" stroke="#0E1A2B" strokeWidth="2" strokeLinecap="round" />

      {/* Middle drawer */}
      <rect x="138" y="81" width="160" height="22" rx="4" fill="#F4F8FB" stroke="#0E1A2B" strokeWidth="1.6" />
      <line x1="202" y1="92" x2="234" y2="92" stroke="#0E1A2B" strokeWidth="2" strokeLinecap="round" />

      {/* Open top drawer rail & inner cavity */}
      <rect x="138" y="56" width="160" height="20" rx="3" fill="#0E1A2B" fillOpacity="0.08" stroke="#0E1A2B" strokeWidth="1.6" />
      <path d="M138 76L146 66H290L298 76" fill="#EBF8FE" stroke="#0E1A2B" strokeWidth="1.6" strokeLinejoin="round" />

      {/* Front lip of open top drawer pulled slightly forward */}
      <rect x="134" y="64" width="168" height="15" rx="4" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" />
      <line x1="202" y1="71.5" x2="234" y2="71.5" stroke="#0073A8" strokeWidth="2.2" strokeLinecap="round" />

      {/* Existing calm side folders peeking in drawer */}
      <path d="M150 64V52H186L192 58H286V64" fill="#EBF8FE" stroke="#009FE3" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Motion lines suggesting folder lifting into open drawer */}
      <path d="M110 38L118 46" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      <path d="M328 38L320 46" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      <path d="M104 28L114 31" stroke="#009FE3" strokeWidth="1.8" strokeLinecap="round" />

      {/* Active Dataku folder hovering into cabinet */}
      <g>
        {/* Soft hard-offset folder shadow */}
        <path
          d="M151 22H214L224 30H297A6 6 0 0 1 303 36V61H145V28A6 6 0 0 1 151 22Z"
          fill="#005A85"
          fillOpacity="0.16"
          transform="translate(4 4)"
        />
        {/* Folder back & tab */}
        <path
          d="M150 18H213L223 26H296A6 6 0 0 1 302 32V59H144V24A6 6 0 0 1 150 18Z"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* White document sheet peeking inside folder */}
        <rect x="155" y="29" width="136" height="26" rx="3" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
        {/* Warm Amber corner flag */}
        <circle cx="290" cy="24" r="3.5" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.3" />
        {/* Chosen Dataku short label on folder sheet */}
        <text
          x="223"
          y="44"
          textAnchor="middle"
          fill="#0E1A2B"
          fontSize="10"
          fontWeight="700"
          fontFamily="var(--font-poppins), system-ui, sans-serif"
        >
          {tabText}
        </text>
        {/* Subtle front pocket rim */}
        <path
          d="M144 52H302V59H144V52Z"
          fill="#EBF8FE"
          stroke="#0E1A2B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>

      {/* Small index pill on bottom-right drawer */}
      <rect x="330" y="96" width="54" height="26" rx="7" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.6" />
      <text
        x="357"
        y="112.5"
        textAnchor="middle"
        fill="#B45309"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Dataku
      </text>
    </svg>
  );
}

export function Langkah43({
  title,
  opdName,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly opdName: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-4-3", TOTAL_STEPS);
  const [dataku, updateDataku] = useDataku();

  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [retryTick, setRetryTick] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Screen 1 state: OPD Desk Active Triage
  const [triagedDeskIds, setTriagedDeskIds] = useState<string[]>([]);
  const [activeDeskId, setActiveDeskId] = useState<string | null>(null);
  const [triageFeedback, setTriageFeedback] = useState<TriageEvaluation | null>(null);

  // Screen 2 state: Dinkes Criteria
  const criteriaOptions = useMemo(
    () => shuffled(CRITERIA_OPTIONS, seededRandom(4301 + shuffleSeed)),
    [shuffleSeed]
  );
  const [criteriaSelected, setCriteriaSelected] = useState<string | null>(null);
  const [criteriaChecked, setCriteriaChecked] = useState<string | null>(null);
  const [criteriaAttempts, setCriteriaAttempts] = useState(0);
  const [criteriaLockedWrong, setCriteriaLockedWrong] = useState<string[]>([]);
  const [criteriaSolved, setCriteriaSolved] = useState(false);
  const [criteriaShakeKey, setCriteriaShakeKey] = useState(0);

  // Screen 3 state: the own OPD's dataset comes first, the others open on request
  const ownSector = findOwnSector(opdName);
  const hasDataku = dataku !== DEFAULT_DATAKU;
  const [showAllSectors, setShowAllSectors] = useState(false);
  const [pendingSector, setPendingSector] = useState<DatakuSector | null>(null);

  // Screen 4 state: Handover Target Transfer
  const handoverOptions = useMemo(
    () => shuffled(HANDOVER_OPTIONS, seededRandom(4302 + shuffleSeed)),
    [shuffleSeed]
  );
  const [handoverSelected, setHandoverSelected] = useState<string | null>(null);
  const [handoverChecked, setHandoverChecked] = useState<string | null>(null);
  const [handoverAttempts, setHandoverAttempts] = useState(0);
  const [handoverLockedWrong, setHandoverLockedWrong] = useState<string[]>([]);
  const [handoverSolved, setHandoverSolved] = useState(false);
  const [handoverShakeKey, setHandoverShakeKey] = useState(0);

  useEffect(() => {
    if (!showSummary) return;
    let cancelled = false;
    completeLangkah(4, 3)
      .then(() => {
        if (!cancelled) setSaveState("saved");
      })
      .catch(() => {
        if (!cancelled) setSaveState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [showSummary, retryTick]);

  const handleSelectDeskItem = (id: string) => {
    setActiveDeskId(id);
    setTriageFeedback(null);
  };

  const handleTriageChoice = (choiceBelongs: boolean) => {
    if (!activeDeskId) return;
    const result = evaluateDeskTriage(activeDeskId, choiceBelongs);
    setTriageFeedback(result);
    if (result.isCorrect) {
      setTriagedDeskIds((prev) => (prev.includes(activeDeskId) ? prev : [...prev, activeDeskId]));
    }
  };

  const handleSelectSector = (sector: DatakuSector) => {
    if (hasDataku && dataku.sector === sector) {
      setPendingSector(null);
    } else if (hasDataku && hasDatakuWork(dataku)) {
      setPendingSector(sector);
    } else {
      updateDataku(buildDatakuSelection(sector));
    }
  };

  const handleReplaceDataku = () => {
    if (!pendingSector) return;
    updateDataku(buildDatakuSelection(pendingSector));
    setPendingSector(null);
  };

  const handleRenameDataku = (value: string) => {
    updateDataku(buildDatakuRenamed(dataku, value));
  };

  const handleReplay = () => {
    setShowSummary(false);
    setSaveState("idle");
    clearStep();
    setTriagedDeskIds([]);
    setActiveDeskId(null);
    setTriageFeedback(null);
    setShuffleSeed((s) => s + 1);
    setCriteriaSelected(null);
    setCriteriaChecked(null);
    setCriteriaAttempts(0);
    setCriteriaLockedWrong([]);
    setCriteriaSolved(false);
    setShowAllSectors(false);
    setPendingSector(null);
    setHandoverSelected(null);
    setHandoverChecked(null);
    setHandoverAttempts(0);
    setHandoverLockedWrong([]);
    setHandoverSolved(false);
  };

  const handleRetrySave = () => {
    setSaveState("saving");
    setRetryTick((prev) => prev + 1);
  };

  const activeDeskItem = activeDeskId ? getDeskItem(activeDeskId) : undefined;
  const activeDeskTriaged = activeDeskId ? triagedDeskIds.includes(activeDeskId) : false;
  const deskComplete = allDeskItemsTriaged(triagedDeskIds);
  const datakuNameValid = isValidDatakuName(dataku.name);
  const visibleSectors = DATAKU_SECTOR_ORDER.filter(
    (sector) =>
      ownSector === null ||
      showAllSectors ||
      sector === ownSector ||
      (hasDataku && sector === dataku.sector)
  ).sort((a, b) => Number(b === ownSector) - Number(a === ownSector));

  // Derived Screen 2 feedback & CTA
  const criteriaEval =
    criteriaChecked !== null ? evaluateCriteriaAttempt(criteriaChecked, criteriaAttempts) : null;
  const criteriaFeedback: IlaDockFeedback | null = criteriaEval
    ? {
        kind: criteriaEval.kind,
        label: criteriaEval.label,
        showWhy: criteriaEval.showWhy,
        whyText: criteriaEval.whyText,
      }
    : null;

  // Derived Screen 4 feedback & CTA
  const handoverEval =
    handoverChecked !== null ? evaluateHandoverAttempt(handoverChecked, handoverAttempts) : null;
  const handoverFeedback: IlaDockFeedback | null = handoverEval
    ? {
        kind: handoverEval.kind,
        label: handoverEval.label,
        showWhy: handoverEval.showWhy,
        whyText: handoverEval.whyText,
      }
    : null;

  if (showSummary) {
    return (
      <IlaShell
        title={title}
        currentStep={TOTAL_STEPS - 1}
        totalSteps={TOTAL_STEPS}
        isCompleteView
        primaryLabel={nextLabel}
        primaryHref={nextHref}
      >
        <IlaSummaryCard
          conceptTitle={CONCEPT_TITLE}
          visual={<DaftarDataSummarySvg datasetName={dataku.name} />}
          ruleText={SUMMARY_RULE_TEXT}
          conceptNote={
            <>
              Pilihanmu, <strong>{dataku.name.trim()}</strong>, akan dipakai kembali pada langkah
              berikutnya.
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      </IlaShell>
    );
  }

  let prompt = "";
  let subprompt = "";
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => undefined;

  if (step === 0) {
    prompt = "Pilah keempat berkas di meja Dinas Kesehatan ini";
    subprompt = "Pilih berkas, lalu tentukan apakah masuk Daftar Data tahun depan atau tidak.";
    if (triageFeedback) {
      feedback = {
        kind: triageFeedback.isCorrect ? "right" : "wrong",
        label: triageFeedback.feedbackLabel,
        showWhy: Boolean(triageFeedback.explanation),
        whyText: triageFeedback.explanation,
      };
    } else if (deskComplete) {
      feedback = {
        kind: "right",
        label: "Semua berkas sudah dipilah.",
      };
    }
    primaryLabel = "Lanjut";
    primaryDisabled = !deskComplete;
    onPrimary = () => {
      setTriageFeedback(null);
      setStep(1);
    };
  } else if (step === 1) {
    prompt = "Berkas mana yang masuk Daftar Data Dinas Kesehatan tahun depan?";
    subprompt = "Pilih satu data yang sesuai tugas dan fungsi Dinas Kesehatan.";
    feedback = criteriaFeedback;

    if (criteriaSolved) {
      primaryLabel = "Lanjut";
      primaryDisabled = false;
      onPrimary = () => setStep(2);
    } else if (criteriaChecked !== null && criteriaEval?.kind === "wrong") {
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      onPrimary = () => {
        setCriteriaChecked(null);
        setCriteriaSelected(null);
      };
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = criteriaSelected === null;
      onPrimary = () => {
        if (!criteriaSelected) return;
        const nextAttempt = criteriaAttempts + 1;
        setCriteriaAttempts(nextAttempt);
        setCriteriaChecked(criteriaSelected);
        const result = evaluateCriteriaAttempt(criteriaSelected, nextAttempt);
        if (result.kind === "right") {
          setCriteriaSolved(true);
        } else {
          setCriteriaLockedWrong((prev) =>
            prev.includes(criteriaSelected) ? prev : [...prev, criteriaSelected]
          );
          setCriteriaShakeKey((prev) => prev + 1);
        }
      };
    }
  } else if (step === 2) {
    prompt = "Pilih Dataku yang akan kamu kelola";
    subprompt = hasDataku
      ? "Ini Dataku yang sedang kamu kelola. Sesuaikan namanya bila perlu, atau pilih data lain."
      : "Ketuk satu data. Data ini akan kamu pakai sampai Kelas terakhir.";
    primaryLabel = "Lanjut";
    primaryDisabled = !hasDataku || !datakuNameValid || pendingSector !== null;
    onPrimary = () => {
      updateDataku({ ...dataku, name: dataku.name.trim() });
      setStep(3);
    };
  } else {
    prompt = "Ke siapa Produsen Data menyerahkan Daftar Data pertama kali?";
    subprompt = "Ikuti mekanisme penyusunan Daftar Data di pemerintah daerah.";
    feedback = handoverFeedback;

    if (handoverSolved) {
      primaryLabel = "Lihat Ringkasan";
      primaryDisabled = false;
      onPrimary = () => {
        clearStep();
        setSaveState("saving");
        setShowSummary(true);
      };
    } else if (handoverChecked !== null && handoverEval?.kind === "wrong") {
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      onPrimary = () => {
        setHandoverChecked(null);
        setHandoverSelected(null);
      };
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = handoverSelected === null;
      onPrimary = () => {
        if (!handoverSelected) return;
        const nextAttempt = handoverAttempts + 1;
        setHandoverAttempts(nextAttempt);
        setHandoverChecked(handoverSelected);
        const result = evaluateHandoverAttempt(handoverSelected, nextAttempt);
        if (result.kind === "right") {
          setHandoverSolved(true);
        } else {
          setHandoverLockedWrong((prev) =>
            prev.includes(handoverSelected) ? prev : [...prev, handoverSelected]
          );
          setHandoverShakeKey((prev) => prev + 1);
        }
      };
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      prompt={prompt}
      subprompt={subprompt}
      wide={step === 2}
      canGoBack={step > 0}
      onBack={() => setStep(Math.max(0, step - 1))}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {step === 0 ? (
        <>
          <section className="l43-desk" aria-label="Meja kerja Dinas Kesehatan">
            <div className="l43-desk-header">
              <p className="l43-desk-title">Meja kerja Dinas Kesehatan</p>
              <span className="l43-desk-status">
                {deskComplete
                  ? "Semua berkas sudah dipilah"
                  : `${triagedDeskIds.length} dari ${DESK_ITEMS.length} dipilah`}
              </span>
            </div>

            <div className="l43-desk-grid">
              {DESK_ITEMS.map((item) => {
                const isTriaged = triagedDeskIds.includes(item.id);
                const isActive = activeDeskId === item.id;
                const toneClass = isTriaged
                  ? item.belongsInDaftarData
                    ? "l43-desk-item--yes"
                    : "l43-desk-item--no"
                  : "";
                const activeClass = isActive ? "l43-desk-item--active" : "";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectDeskItem(item.id)}
                    aria-pressed={isActive}
                    className={`l43-desk-item ${toneClass} ${activeClass}`.trim()}
                  >
                    <span className="l43-item-icon">
                      <DeskItemIcon kind={item.kind} />
                    </span>
                    <span className="l43-item-body">
                      <span className="l43-item-title">{item.title}</span>
                      <span className="l43-item-subtitle">{item.subtitle}</span>
                      <span
                        className={`l43-item-tag ${
                          isTriaged
                            ? item.belongsInDaftarData
                              ? "l43-item-tag--yes"
                              : "l43-item-tag--no"
                            : ""
                        }`.trim()}
                      >
                        {isTriaged ? item.verdictLabel : item.sourceTag}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {activeDeskItem ? (
            <motion.aside
              key={activeDeskItem.id}
              className={`l43-inspect-panel ${
                activeDeskTriaged
                  ? activeDeskItem.belongsInDaftarData
                    ? "l43-inspect-panel--yes"
                    : "l43-inspect-panel--no"
                  : ""
              }`.trim()}
              aria-live="polite"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={resolveMotionTransition("springSnappy", prefersReduced)}
            >
              {activeDeskTriaged ? (
                <>
                  <p className="l43-inspect-verdict">
                    {activeDeskItem.verdictLabel}: {activeDeskItem.title}
                  </p>
                  <p className="l43-inspect-copy">{activeDeskItem.explanation}</p>
                </>
              ) : (
                <>
                  <p className="l43-inspect-verdict">{activeDeskItem.title}</p>
                  <p className="l43-inspect-copy">
                    {activeDeskItem.subtitle} ({activeDeskItem.sourceTag}). Apakah berkas ini masuk
                    Daftar Data Dinas Kesehatan?
                  </p>
                  <div className="l43-triage-actions">
                    <button
                      type="button"
                      className="l43-triage-btn l43-triage-btn--yes"
                      onClick={() => handleTriageChoice(true)}
                    >
                      Masuk Daftar Data
                    </button>
                    <button
                      type="button"
                      className="l43-triage-btn l43-triage-btn--no"
                      onClick={() => handleTriageChoice(false)}
                    >
                      Bukan Daftar Data
                    </button>
                  </div>
                </>
              )}
            </motion.aside>
          ) : (
            <div className="ila-note-box">
              Pilih satu berkas di meja lalu tentukan apakah berkas itu masuk Daftar Data unit ini.
            </div>
          )}
        </>
      ) : null}

      {step === 1 ? (
        <>
          <div className="l43-scenario-card">
            <span className="l43-scenario-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 4v16M4 12h16"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <p className="l43-scenario-text">
              Dinas Kesehatan sedang menyusun Daftar Data untuk pengumpulan tahun depan bersama
              Forum Satu Data daerah.
            </p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilihan berkas Daftar Data Dinas Kesehatan"
          >
            {criteriaOptions.map((option, idx) => {
              const isSelected = criteriaSelected === option.id;
              const isLockedWrong = criteriaLockedWrong.includes(option.id);
              const isCurrentWrong =
                criteriaChecked === option.id && criteriaEval?.kind === "wrong";
              const isRight = criteriaSolved && option.isCorrect;
              const disabled =
                criteriaSolved ||
                (criteriaChecked !== null && criteriaEval?.kind === "wrong") ||
                isLockedWrong;

              const stateClass = isRight
                ? "ila-choice-card--right"
                : isCurrentWrong || isLockedWrong
                  ? "ila-choice-card--wrong"
                  : isSelected
                    ? "ila-choice-card--selected"
                    : "";

              return (
                <motion.button
                  key={`${option.id}-${isCurrentWrong ? criteriaShakeKey : 0}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={disabled}
                  onClick={() => setCriteriaSelected(option.id)}
                  className={`ila-choice-card ${stateClass}`.trim()}
                  animate={
                    isCurrentWrong ? resolveErrorFeedbackAnimation(prefersReduced) : undefined
                  }
                >
                  <span className="l43-option-row">
                    <span className="l43-option-key">{OPTION_KEYS[idx]}</span>
                    <span className="l43-option-copy">
                      <span>{option.label}</span>
                      <span className="l43-option-detail">{option.detail}</span>
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </>
      ) : null}

      {step === 2 ? (
        <div className="l43-picker-layout">
          <div>
            <div className="l43-sector-grid" role="radiogroup" aria-label="Pilih Dataku">
              {visibleSectors.map((sector) => {
                const seed = DATAKU_SEEDS[sector];
                const isSelected = hasDataku && dataku.sector === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectSector(sector)}
                    className={`l43-sector-card ${
                      isSelected ? "l43-sector-card--selected" : ""
                    }`.trim()}
                  >
                    <span className="l43-sector-name">
                      {sector === ownSector ? "Data OPD-mu" : SECTOR_LABELS[sector]}
                    </span>
                    <span className="l43-sector-sample">{seed.name}</span>
                  </button>
                );
              })}
            </div>
            {ownSector !== null && !showAllSectors ? (
              <button
                type="button"
                className="l43-more-btn"
                onClick={() => setShowAllSectors(true)}
              >
                Lihat data OPD lain
              </button>
            ) : null}
          </div>

          {pendingSector ? (
            <section
              key={pendingSector}
              ref={bringIntoView}
              className="l43-preview-card"
              aria-label="Ganti Dataku"
              role="alert"
            >
              <p className="l43-preview-heading">Ganti Dataku?</p>
              <p className="l43-replace-copy">
                Semua isianmu untuk <strong>{dataku.name.trim() || "Dataku ini"}</strong> akan dihapus: nama, jadwal, Standar
                Data, dan metadata.
              </p>
              <div className="l43-triage-actions">
                <button
                  type="button"
                  className="l43-triage-btn l43-triage-btn--yes"
                  onClick={() => setPendingSector(null)}
                >
                  Tetap pakai yang sekarang
                </button>
                <button
                  type="button"
                  className="l43-triage-btn l43-triage-btn--no"
                  onClick={handleReplaceDataku}
                >
                  Ganti ke {DATAKU_SEEDS[pendingSector].name}
                </button>
              </div>
            </section>
          ) : hasDataku ? (
            <section className="l43-preview-card" aria-label="Pratinjau Dataku pilihanmu">
              <div className="l43-preview-top">
                <p className="l43-preview-heading">Pratinjau Dataku</p>
              </div>

              <div className="l43-field">
                <label htmlFor="l43-dataku-name" className="l43-field-label">
                  Nama data
                </label>
                <input
                  id="l43-dataku-name"
                  type="text"
                  value={dataku.name}
                  onChange={(event) => handleRenameDataku(event.target.value)}
                  placeholder="Tulis nama data yang ingin dikelola"
                  className={`l43-input ${datakuNameValid ? "" : "l43-input--warn"}`.trim()}
                  autoComplete="off"
                />
                {!datakuNameValid ? (
                  <p className="l43-field-hint">
                    Tulis minimal {MIN_DATAKU_NAME_LENGTH} karakter untuk nama data.
                  </p>
              ) : null}
            </div>

            <dl className="l43-meta-list">
              <div className="l43-meta-row">
                <dt className="l43-meta-label">Produsen Data</dt>
                <dd className="l43-meta-value">{dataku.producer}</dd>
              </div>
              <div className="l43-meta-row">
                <dt className="l43-meta-label">Jadwal pemutakhiran</dt>
                <dd className="l43-meta-value">
                  {dataku.schedule || "Belum diisi (dilengkapi di langkah Format Daftar Data)"}
                </dd>
              </div>
              <div className="l43-meta-row">
                <dt className="l43-meta-label">Satuan contoh</dt>
                <dd className="l43-meta-value">{dataku.sampleUnit}</dd>
              </div>
            </dl>
          </section>
          ) : null}
        </div>
      ) : null}

      {step === 3 ? (
        <>
          <div className="l43-scenario-card">
            <span className="l43-scenario-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12h14m0 0-5-5m5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <p className="l43-scenario-text">
              Daftar Data untuk <strong>{dataku.name.trim() || "unitmu"}</strong> sudah teridentifikasi
              oleh Produsen Data di Solok Selatan. Di daerah, Walidata dapat dibantu oleh Walidata
              Pendukung yang bertugas di dalam OPD.
            </p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilihan penerima pertama Daftar Data"
          >
            {handoverOptions.map((option, idx) => {
              const isSelected = handoverSelected === option.id;
              const isLockedWrong = handoverLockedWrong.includes(option.id);
              const isCurrentWrong =
                handoverChecked === option.id && handoverEval?.kind === "wrong";
              const isRight = handoverSolved && option.isCorrect;
              const disabled =
                handoverSolved ||
                (handoverChecked !== null && handoverEval?.kind === "wrong") ||
                isLockedWrong;

              const stateClass = isRight
                ? "ila-choice-card--right"
                : isCurrentWrong || isLockedWrong
                  ? "ila-choice-card--wrong"
                  : isSelected
                    ? "ila-choice-card--selected"
                    : "";

              return (
                <motion.button
                  key={`${option.id}-${isCurrentWrong ? handoverShakeKey : 0}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={disabled}
                  onClick={() => setHandoverSelected(option.id)}
                  className={`ila-choice-card ${stateClass}`.trim()}
                  animate={
                    isCurrentWrong ? resolveErrorFeedbackAnimation(prefersReduced) : undefined
                  }
                >
                  <span className="l43-option-row">
                    <span className="l43-option-key">{OPTION_KEYS[idx]}</span>
                    <span className="l43-option-copy">
                      <span>{option.label}</span>
                      <span className="l43-option-detail">{option.detail}</span>
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </>
      ) : null}
    </IlaShell>
  );
}
