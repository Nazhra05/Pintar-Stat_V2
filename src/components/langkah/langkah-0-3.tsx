"use client";

import { useEffect, useRef, useState } from "react";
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
  COLLECTION_METHODS,
  LESSON_03_CASES,
  LESSON_03_TOTAL_STEPS,
  METHOD_ROLE_TABLE,
  NAMING_ITEMS,
  NAMING_PROMPT,
  TOTAL_HOUSEHOLDS,
  createInitialCaseState,
  createInitialExplorerState,
  exploreMethod,
  findWrongNames,
  getCaseWhyText,
  getMethodBridgeLabel,
  getMethodCounterValue,
  getNamingWhy,
  isDotActive,
  isExplorerReady,
  retryCase,
  selectCaseMethod,
  shouldShowWhyButton,
  submitCaseAnswer,
  type CaseState,
  type CollectionMethod,
  type ExplorerState,
  type MethodOption,
  type NamingPicks,
} from "@/domain/learning/kelas-0-3";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import "./langkah-0-3.css";

const GRID_COLS = 6;
const GRID_DOT_X_START = 28;
const GRID_DOT_Y_START = 26;
const GRID_COL_GAP = 34;
const GRID_ROW_GAP = 27;

const DOT_COORDS = Array.from({ length: TOTAL_HOUSEHOLDS }, (_, index) => {
  const row = Math.floor(index / GRID_COLS);
  const col = index % GRID_COLS;
  return {
    index,
    cx: GRID_DOT_X_START + col * GRID_COL_GAP,
    cy: GRID_DOT_Y_START + row * GRID_ROW_GAP,
  };
});

function createInitialCaseOrders(): readonly (readonly MethodOption[])[] {
  return LESSON_03_CASES.map((_, idx) =>
    shuffled(COLLECTION_METHODS, seededRandom(idx + 17))
  );
}

function createInitialCases(): readonly CaseState[] {
  return LESSON_03_CASES.map(() => createInitialCaseState());
}

function PopulationGridStage({
  method,
  prefersReduced,
}: {
  readonly method: CollectionMethod | null;
  readonly prefersReduced: boolean;
}) {
  const activeOption = method
    ? COLLECTION_METHODS.find((item) => item.id === method) ?? null
    : null;
  const counterValue = getMethodCounterValue(method);
  const isRecords = method === "records";
  const isSample = method === "sample";
  const isAll = method === "all";

  const panelTone =
    method === "all"
      ? "ila03-counter-panel--all"
      : method === "sample"
        ? "ila03-counter-panel--sample"
        : method === "records"
          ? "ila03-counter-panel--records"
          : "";

  const ariaSummary = activeOption
    ? `Simulasi 36 rumah tangga: ${counterValue} ${activeOption.counterLabel}.`
    : "Simulasi 36 rumah tangga dalam keadaan netral.";

  return (
    <div className="ila03-sim-grid">
      <div className="ila03-svg-wrap">
        <svg
          className="ila03-sim-svg"
          viewBox="0 0 332 184"
          role="img"
          aria-label={ariaSummary}
        >
          {/* Left population cluster frame */}
          <rect
            x="10"
            y="8"
            width="206"
            height="168"
            rx="12"
            fill="#FFFFFF"
            stroke="#DCE5EE"
            strokeWidth="1.25"
          />

          {/* 36 household nodes */}
          {DOT_COORDS.map(({ index, cx, cy }) => {
            const active = isDotActive(index, method);
            const dotFill = isAll || (isRecords && active)
              ? "#009FE3"
              : isSample && active
                ? "#F59E0B"
                : "#CBD5E1";
            const dotStroke = isAll || (isRecords && active)
              ? "#005A85"
              : isSample && active
                ? "#0E1A2B"
                : "#94A3B8";
            const dotOpacity =
              method === null ? 0.85 : active ? 1 : 0.32;

            return (
              <g key={index}>
                {isSample && active ? (
                  <motion.circle
                    cx={cx}
                    cy={cy}
                    r="12"
                    fill="none"
                    stroke="#009FE3"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 0.9, scale: 1 }}
                    transition={{
                      ...resolveMotionTransition("springSnappy", prefersReduced),
                      delay: prefersReduced ? 0 : (index % 7) * 0.02,
                    }}
                    style={{ transformOrigin: `${cx}px ${cy}px` }}
                  />
                ) : null}
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={isSample && active ? 6.5 : 6}
                  fill={dotFill}
                  stroke={dotStroke}
                  strokeWidth={isSample && active ? 1.6 : 1.1}
                  initial={false}
                  animate={{
                    opacity: dotOpacity,
                    scale: isAll ? 1.06 : isSample && active ? 1.12 : isRecords ? 0.92 : 1,
                  }}
                  transition={{
                    ...resolveMotionTransition("springSnappy", prefersReduced),
                    delay: prefersReduced ? 0 : isAll ? index * 0.007 : 0,
                  }}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                />
              </g>
            );
          })}

          {/* Archive-to-recap stream lines (records mode) */}
          <motion.g
            initial={false}
            animate={{ opacity: isRecords ? 1 : 0.2 }}
            transition={resolveMotionTransition("springSnappy", prefersReduced)}
          >
            <path
              d="M216 92 H234"
              stroke={isRecords ? "#009FE3" : "#CBD5E1"}
              strokeWidth="2"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
            {isRecords ? (
              <motion.path
                d="M278 118 V142"
                stroke="#0073A8"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, pathLength: 0 }}
                animate={{ opacity: 1, pathLength: 1 }}
                transition={resolveMotionTransition("springLayout", prefersReduced)}
              />
            ) : null}
          </motion.g>

          {/* Archive folder node on the right */}
          <motion.g
            initial={false}
            animate={{
              opacity: isRecords ? 1 : 0.48,
              scale: isRecords ? 1.04 : 0.98,
            }}
            transition={resolveMotionTransition("springSnappy", prefersReduced)}
            style={{ transformOrigin: "278px 80px" }}
          >
            <rect
              x="240"
              y="48"
              width="78"
              height="66"
              rx="10"
              fill={isRecords ? "#EBF8FE" : "#FFFFFF"}
              stroke={isRecords ? "#0E1A2B" : "#94A3B8"}
              strokeWidth="1.7"
            />
            <path
              d="M240 64 H318"
              stroke={isRecords ? "#009FE3" : "#CBD5E1"}
              strokeWidth="2"
            />
            <path
              d="M249 48 L254 40 H274 L279 48"
              fill={isRecords ? "#009FE3" : "#DCE5EE"}
              stroke={isRecords ? "#0E1A2B" : "#94A3B8"}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <rect
              x="252"
              y="74"
              width="54"
              height="6"
              rx="3"
              fill={isRecords ? "#0073A8" : "#CBD5E1"}
            />
            <rect
              x="252"
              y="86"
              width="40"
              height="6"
              rx="3"
              fill={isRecords ? "#009FE3" : "#DCE5EE"}
            />
            <rect
              x="252"
              y="98"
              width="48"
              height="6"
              rx="3"
              fill={isRecords ? "#F59E0B" : "#DCE5EE"}
            />
          </motion.g>

          {/* Recap bar below archive */}
          <motion.g
            initial={false}
            animate={{ opacity: isRecords ? 1 : 0.4 }}
            transition={resolveMotionTransition("springSnappy", prefersReduced)}
          >
            <rect
              x="244"
              y="142"
              width="68"
              height="24"
              rx="8"
              fill={isRecords ? "#009FE3" : "#EEF3F8"}
              stroke={isRecords ? "#0E1A2B" : "#CBD5E1"}
              strokeWidth="1.4"
            />
            <text
              x="278"
              y="158"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={isRecords ? "#0E1A2B" : "#4A5B70"}
            >
              Arsip
            </text>
          </motion.g>
        </svg>
      </div>

      <div className={`ila03-counter-panel ${panelTone}`} aria-live="polite">
        <div className="ila03-counter-value">
          <span className="ila03-counter-num">{counterValue}</span>
          <span className="ila03-counter-total">/ {TOTAL_HOUSEHOLDS}</span>
        </div>
        <p className="ila03-counter-label">
          {activeOption ? activeOption.counterLabel : "Pilih cara untuk melihat"}
        </p>
      </div>
    </div>
  );
}

function SummaryTriadIllustration() {
  return (
    <svg
      className="ila03-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Tiga kartu cara pengumpulan data: Sensus, Survei, dan Kompromin"
    >
      {/* Faint dashed orbital arc behind the asymmetric triad */}
      <path
        d="M18 118 Q220 -18 422 108"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth="1.8"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <circle cx="28" cy="40" r="3.5" fill="#F59E0B" />
      <circle cx="414" cy="134" r="3" fill="#009FE3" />

      {/* Tile 1 (Left): Sensus — solid full dot grid */}
      <g>
        <rect x="34" y="34" width="112" height="106" rx="14" fill="#DCE5EE" />
        <rect
          x="30"
          y="30"
          width="112"
          height="106"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <circle
              key={`s-${row}-${col}`}
              cx={56 + col * 20}
              cy={56 + row * 18}
              r="5.2"
              fill="#009FE3"
              stroke="#0E1A2B"
              strokeWidth="1.2"
            />
          ))
        )}
        <text
          x="86"
          y="120"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Sensus
        </text>
      </g>

      {/* Tile 2 (Center-bottom): Survei — scattered dots with estimation rings */}
      <g>
        <rect x="168" y="52" width="112" height="102" rx="14" fill="#FDE68A" />
        <rect
          x="164"
          y="48"
          width="112"
          height="102"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {/* Faint un-sampled population dots */}
        {[
          [190, 72],
          [232, 72],
          [252, 92],
          [190, 112],
          [211, 92],
          [232, 112],
        ].map(([cx, cy], idx) => (
          <circle key={`u-${idx}`} cx={cx} cy={cy} r="4" fill="#DCE5EE" />
        ))}
        {/* Sampled dots with dashed estimation halos */}
        {[
          [211, 72],
          [252, 72],
          [190, 92],
          [242, 108],
        ].map(([cx, cy], idx) => (
          <g key={`p-${idx}`}>
            <circle
              cx={cx}
              cy={cy}
              r="9.5"
              fill="none"
              stroke="#009FE3"
              strokeWidth="1.4"
              strokeDasharray="2.5 2.5"
            />
            <circle
              cx={cx}
              cy={cy}
              r="4.8"
              fill="#F59E0B"
              stroke="#0E1A2B"
              strokeWidth="1.3"
            />
          </g>
        ))}
        <text
          x="220"
          y="136"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Survei
        </text>
      </g>

      {/* Tile 3 (Right elevated): Kompromin — Sky Azure archival folder */}
      <g>
        <rect x="300" y="20" width="114" height="110" rx="14" fill="#005A85" />
        <rect
          x="296"
          y="16"
          width="114"
          height="110"
          rx="14"
          fill="#EBF8FE"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <rect
          x="297"
          y="17"
          width="112"
          height="16"
          rx="13"
          fill="#009FE3"
        />
        <rect x="297" y="26" width="112" height="7" fill="#009FE3" />
        <line x1="296" y1="33" x2="410" y2="33" stroke="#0E1A2B" strokeWidth="1.4" />
        {/* Archival folder icon */}
        <path
          d="M322 54 H340 L345 60 H384 V94 H322 Z"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="332" y="69" width="42" height="6" rx="3" fill="#0073A8" />
        <rect x="332" y="80" width="28" height="6" rx="3" fill="#F59E0B" />
        {/* Small amber accent dot */}
        <circle cx="395" cy="46" r="4" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.2" />
        <text
          x="353"
          y="114"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Kompromin
        </text>
      </g>
    </svg>
  );
}

export function Langkah03({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence(
    "kelas-0-3",
    LESSON_03_TOTAL_STEPS
  );
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [explorer, setExplorer] = useState<ExplorerState>(createInitialExplorerState);
  const [cases, setCases] = useState<readonly CaseState[]>(createInitialCases);
  const [caseMethodOrders, setCaseMethodOrders] = useState<
    readonly (readonly MethodOption[])[]
  >(createInitialCaseOrders);
  const [namingPicks, setNamingPicks] = useState<NamingPicks>({});
  const [namingStatus, setNamingStatus] = useState<"idle" | "wrong" | "right">("idle");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    completeLangkah(0, 3)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [isCompleteView]);

  const handleRetrySave = () => {
    setSaveState("saving");
    completeLangkah(0, 3)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setExplorer(createInitialExplorerState());
    setCases(createInitialCases());
    setNamingPicks({});
    setNamingStatus("idle");
    setCaseMethodOrders(LESSON_03_CASES.map(() => shuffled(COLLECTION_METHODS)));
    setIsCompleteView(false);
    clearStep();
  };

  const isExplorerScreen = !isCompleteView && step === 0;
  const caseIndex = step - 1;
  const activeCase = !isCompleteView ? (LESSON_03_CASES[caseIndex] ?? null) : null;
  const isNamingScreen = !isCompleteView && step === LESSON_03_TOTAL_STEPS - 1;
  const activeCaseState = activeCase ? cases[caseIndex] : null;
  const activeCaseMethods =
    caseIndex >= 0 ? (caseMethodOrders[caseIndex] ?? COLLECTION_METHODS) : COLLECTION_METHODS;

  const updateCaseAt = (index: number, updater: (current: CaseState) => CaseState) => {
    setCases((prev) => prev.map((item, idx) => (idx === index ? updater(item) : item)));
  };

  let prompt = "Bagaimana cara mendapatkan data dari 36 rumah tangga di satu nagari?";
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (isExplorerScreen) {
    const ready = isExplorerReady(explorer);
    primaryLabel = "Lanjut";
    primaryDisabled = !ready;
    feedback = ready
      ? {
          kind: "info",
          label: "Ketiga cara sudah dicoba.",
        }
      : null;
    onPrimary = () => {
      if (ready) {
        setCaseMethodOrders(LESSON_03_CASES.map(() => shuffled(COLLECTION_METHODS)));
        setStep(1);
      }
    };
  } else if (isNamingScreen) {
    prompt = NAMING_PROMPT;
    if (namingStatus === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = NAMING_ITEMS.some((item) => !namingPicks[item.id]);
      onPrimary = () =>
        setNamingStatus(findWrongNames(namingPicks).length === 0 ? "right" : "wrong");
    } else if (namingStatus === "wrong") {
      primaryLabel = "Coba lagi";
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: true,
        whyText: getNamingWhy(namingPicks),
      };
      onPrimary = () => {
        const wrong = findWrongNames(namingPicks).map((item) => item.id);
        setNamingPicks(
          Object.fromEntries(Object.entries(namingPicks).filter(([id]) => !wrong.includes(id)))
        );
        setNamingStatus("idle");
      };
    } else {
      primaryLabel = "Lihat ringkasan";
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: getNamingWhy(namingPicks),
      };
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
  } else if (activeCase && activeCaseState) {
    prompt = activeCase.prompt;

    if (activeCaseState.status === "idle") {
      primaryLabel = "Periksa";
      primaryDisabled = activeCaseState.selected === null;
      feedback = null;
      onPrimary = () => {
        updateCaseAt(caseIndex, (current) => submitCaseAnswer(current, activeCase));
      };
    } else if (activeCaseState.status === "wrong") {
      const showWhy = shouldShowWhyButton(activeCaseState);
      const whyText = getCaseWhyText(activeCaseState, activeCase) ?? undefined;
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy,
        whyText,
      };
      onPrimary = () => {
        updateCaseAt(caseIndex, (current) => retryCase(current));
      };
    } else {
      const whyText = getCaseWhyText(activeCaseState, activeCase) ?? undefined;
      primaryLabel = activeCase.primaryNextLabel;
      primaryDisabled = false;
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText,
      };
      onPrimary = () => setStep(step + 1);
    }
  }

  const activeExplorerOption = explorer.activeMethod
    ? COLLECTION_METHODS.find((item) => item.id === explorer.activeMethod) ?? null
    : null;

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={LESSON_03_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={isCompleteView ? undefined : prompt}
      canGoBack={!isCompleteView && step > 0}
      onBack={() => setStep(Math.max(0, step - 1))}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Sensus, Survei, dan Kompromin"
          visual={<SummaryTriadIllustration />}
          ruleText="Kebutuhan kelengkapan, waktu, dan arsip yang tersedia menentukan apakah data dikumpulkan lewat sensus, survei, atau kompromin."
          conceptNote={
            <>
              Rekap bulanan yang rutin disusun OPD dari register layanan atau laporan masuk
              termasuk <strong>Kompromin</strong> (Kompilasi Produk Administrasi).
              <div className="ila03-term-bridge" aria-label="Padanan istilah resmi">
                {COLLECTION_METHODS.map((item) => (
                  <span key={item.id} className="ila03-term-pill">
                    {item.label} = {item.officialName}
                  </span>
                ))}
              </div>
            </>
          }
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : isNamingScreen ? (
        <section className="ila-card ila03-stage" aria-label="Nama cara pengumpulan data">
          {NAMING_ITEMS.map((item) => (
            <div key={item.id} className="ila03-naming">
              <p className="ila03-naming-text">{item.text}</p>
              <div className="ila03-methods" role="radiogroup" aria-label={item.text}>
                {COLLECTION_METHODS.map((option) => {
                  const isSelected = namingPicks[item.id] === option.id;
                  const tone = !isSelected
                    ? ""
                    : namingStatus === "idle"
                      ? "ila03-method-btn--selected"
                      : option.id === item.answer
                        ? "ila03-method-btn--right"
                        : "ila03-method-btn--wrong";
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={namingStatus !== "idle"}
                      className={`ila03-method-btn ${tone}`}
                      onClick={() => setNamingPicks({ ...namingPicks, [item.id]: option.id })}
                    >
                      {option.officialName}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ) : isExplorerScreen ? (
        <section className="ila-card ila03-stage" aria-label="Simulasi 36 rumah tangga">
          <PopulationGridStage method={explorer.activeMethod} prefersReduced={prefersReduced} />

          <div className="ila03-methods" role="group" aria-label="Pilih cara mengumpulkan data">
            {COLLECTION_METHODS.map((option) => {
              const isSelected = explorer.activeMethod === option.id;
              const isExplored = explorer.explored.includes(option.id);
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setExplorer((prev) => exploreMethod(prev, option.id))}
                  className={`ila03-method-btn ${
                    isSelected ? "ila03-method-btn--selected" : ""
                  }`}
                >
                  <span
                    className={`ila03-explored-dot ${
                      isExplored ? "ila03-explored-dot--done" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          <p
            className={`ila03-caption ${activeExplorerOption ? "ila03-caption--active" : ""}`}
            aria-live="polite"
          >
            {activeExplorerOption
              ? activeExplorerOption.explorerCaption
              : "Ketuk ketiga cara di atas untuk membandingkan bagaimana data diperoleh dari 36 rumah tangga."}
          </p>
        </section>
      ) : activeCase && activeCaseState ? (
        <section className="ila-card ila03-stage" aria-label={`Kasus ${activeCase.sector}`}>
          {activeCase.id === "case-1" ? (
            <PopulationGridStage
              method={activeCaseState.status === "idle" ? null : activeCaseState.checkedMethod}
              prefersReduced={prefersReduced}
            />
          ) : null}

          <div className="ila03-methods" role="group" aria-label="Pilih cara yang paling tepat">
            {activeCaseMethods.map((option) => {
              const isSelected = activeCaseState.selected === option.id;
              const isLocked = activeCaseState.status !== "idle";
              const isWrongChoice = activeCaseState.status === "wrong" && isSelected;
              const isRightChoice = activeCaseState.status === "right" && isSelected;
              const isMuted = isLocked && !isSelected;

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={isLocked}
                  aria-pressed={isSelected}
                  onClick={() =>
                    updateCaseAt(caseIndex, (current) => selectCaseMethod(current, option.id))
                  }
                  className={[
                    "ila03-method-btn",
                    !isLocked && isSelected ? "ila03-method-btn--selected" : "",
                    isWrongChoice ? "ila03-method-btn--wrong" : "",
                    isRightChoice ? "ila03-method-btn--right" : "",
                    isMuted ? "ila03-method-btn--muted" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          {activeCase.showsRoleTable && activeCaseState.status === "right" ? (
            <motion.div
              className="ila03-role-box"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
            >
              <h2 className="ila03-role-title">Siapa memakai cara apa?</h2>
              <table className="ila03-role-table">
                <thead>
                  <tr>
                    <th scope="col">Istilah resmi (padanan)</th>
                    <th scope="col">Penyelenggara</th>
                  </tr>
                </thead>
                <tbody>
                  {METHOD_ROLE_TABLE.map((entry) => (
                    <tr key={entry.method}>
                      <td>{getMethodBridgeLabel(entry.method)}</td>
                      <td>{entry.users}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          ) : null}
        </section>
      ) : null}
    </IlaShell>
  );
}
