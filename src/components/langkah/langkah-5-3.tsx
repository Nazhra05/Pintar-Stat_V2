"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { useDataku } from "@/domain/learning/dataku-store";
import {
  resolveErrorFeedbackAnimation,
  resolveMotionTransition,
} from "@/domain/learning/ila-motion";
import {
  DEFINISI_CHECK,
  LESSON_5_3_TOTAL_STEPS,
  LOOKUP_ACTIONS,
  LOOKUP_CASES,
  MISSING_ACTIONS,
  MISSING_CASES,
  PRODUCER_ROLE_SCENARIO,
  STANDAR_COMPONENTS,
  STANDAR_SEARCH_URL,
  SUMMARY_5_3,
  areAllComponentsInspected,
  canAdvanceStandarBuilder,
  evaluateBoardCase,
  evaluateProducerRole,
  getStandarExample,
  isStandarCardComplete,
  validateStandarField,
  type DefinisiCheckAnswer,
  type StandarComponentKey,
  type BoardAction,
  type BoardCase,
} from "@/domain/learning/kelas-5-3";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import { DatakuNotice } from "./ila/dataku-notice";
import "./langkah-5-3.css";

interface FanWedgeAngles {
  readonly id: StandarComponentKey;
  readonly label: string;
  readonly startDeg: number;
  readonly endDeg: number;
  readonly fill: string;
  readonly badgeX: number;
  readonly badgeY: number;
  readonly badgeW: number;
  readonly dotX: number;
  readonly dotY: number;
}

const FAN_WEDGES: readonly FanWedgeAngles[] = [
  {
    id: "konsep",
    label: "Konsep",
    startDeg: 170,
    endDeg: 141,
    fill: "#ebf8fe",
    badgeX: 68,
    badgeY: 112,
    badgeW: 78,
    dotX: 125,
    dotY: 98,
  },
  {
    id: "definisi",
    label: "Definisi",
    startDeg: 137.5,
    endDeg: 108.5,
    fill: "#bae6fd",
    badgeX: 116,
    badgeY: 54,
    badgeW: 76,
    dotX: 162,
    dotY: 58,
  },
  {
    id: "klasifikasi",
    label: "Klasifikasi",
    startDeg: 105,
    endDeg: 75,
    fill: "#009fe3",
    badgeX: 220,
    badgeY: 18,
    badgeW: 88,
    dotX: 220,
    dotY: 40,
  },
  {
    id: "ukuran",
    label: "Ukuran",
    startDeg: 71.5,
    endDeg: 42.5,
    fill: "#bae6fd",
    badgeX: 324,
    badgeY: 54,
    badgeW: 76,
    dotX: 278,
    dotY: 58,
  },
  {
    id: "satuan",
    label: "Satuan",
    startDeg: 39,
    endDeg: 10,
    fill: "#fffbeb",
    badgeX: 372,
    badgeY: 112,
    badgeW: 76,
    dotX: 315,
    dotY: 98,
  },
];

function polarPoint(cx: number, cy: number, radius: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [
    Number((cx + radius * Math.cos(rad)).toFixed(2)),
    Number((cy - radius * Math.sin(rad)).toFixed(2)),
  ];
}

function describeFanWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
): string {
  const [ox1, oy1] = polarPoint(cx, cy, rOuter, startDeg);
  const [ox2, oy2] = polarPoint(cx, cy, rOuter, endDeg);
  const [ix2, iy2] = polarPoint(cx, cy, rInner, endDeg);
  const [ix1, iy1] = polarPoint(cx, cy, rInner, startDeg);
  return `M ${ox1} ${oy1} A ${rOuter} ${rOuter} 0 0 1 ${ox2} ${oy2} L ${ix2} ${iy2} A ${rInner} ${rInner} 0 0 0 ${ix1} ${iy1} Z`;
}

function StandarDataSummaryVisual() {
  const cx = 220;
  const cy = 142;
  const rInner = 42;
  const rOuter = 102;

  return (
    <svg
      viewBox="0 0 440 164"
      width="440"
      height="164"
      role="img"
      aria-label="Lima komponen Standar Data Statistik mengelilingi lencana Dataku: Konsep, Definisi, Klasifikasi, Ukuran, dan Satuan"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      {/* Subtle reference baseline arcs */}
      <path
        d={`M ${cx - 122} ${cy} A 122 122 0 0 1 ${cx + 122} ${cy}`}
        fill="none"
        stroke="#0e1a2b"
        strokeOpacity="0.12"
        strokeWidth="1.2"
        strokeDasharray="4 6"
      />
      <circle cx="38" cy="30" r="3" fill="#009fe3" opacity="0.35" />
      <circle cx="404" cy="34" r="3.5" fill="#f59e0b" opacity="0.55" />
      <circle cx="52" cy="144" r="2.5" fill="#f59e0b" opacity="0.45" />
      <circle cx="390" cy="144" r="2.5" fill="#009fe3" opacity="0.4" />

      {/* Hard-offset ink depth silhouette for the 5-band fan */}
      <g transform="translate(3 4)">
        {FAN_WEDGES.map((wedge) => (
          <path
            key={`shadow-${wedge.id}`}
            d={describeFanWedge(cx, cy, rInner, rOuter, wedge.startDeg, wedge.endDeg)}
            fill="#0e1a2b"
            fillOpacity="0.14"
            stroke="#0e1a2b"
            strokeOpacity="0.14"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* 5 radial fan wedges */}
      {FAN_WEDGES.map((wedge) => (
        <path
          key={wedge.id}
          d={describeFanWedge(cx, cy, rInner, rOuter, wedge.startDeg, wedge.endDeg)}
          fill={wedge.fill}
          stroke="#0e1a2b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      ))}

      {/* Accent amber crest stripe along the outer rim of Satuan band */}
      <path
        d={describeFanWedge(cx, cy, 90, 102, 39, 10)}
        fill="#f59e0b"
        stroke="#0e1a2b"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Callout connector lines and pill tags for the 5 components */}
      {FAN_WEDGES.map((wedge) => {
        const rx = wedge.badgeX - wedge.badgeW / 2;
        const ry = wedge.badgeY - 12;
        const isCenter = wedge.id === "klasifikasi";
        return (
          <g key={`badge-${wedge.id}`}>
            <line
              x1={wedge.dotX}
              y1={wedge.dotY}
              x2={wedge.badgeX}
              y2={wedge.badgeY}
              stroke="#0e1a2b"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle
              cx={wedge.dotX}
              cy={wedge.dotY}
              r="3"
              fill={isCenter ? "#f59e0b" : "#0e1a2b"}
            />
            {/* Hard-offset pill shadow */}
            <rect
              x={rx + 2}
              y={ry + 2.5}
              width={wedge.badgeW}
              height="24"
              rx="12"
              fill="#0e1a2b"
              fillOpacity="0.18"
            />
            <rect
              x={rx}
              y={ry}
              width={wedge.badgeW}
              height="24"
              rx="12"
              fill={isCenter ? "#0073a8" : "#ffffff"}
              stroke="#0e1a2b"
              strokeWidth="1.8"
            />
            <text
              x={wedge.badgeX}
              y={wedge.badgeY + 4}
              textAnchor="middle"
              fontFamily="Poppins, system-ui, sans-serif"
              fontSize="11.5"
              fontWeight="700"
              fill={isCenter ? "#ffffff" : "#0e1a2b"}
            >
              {wedge.label}
            </text>
          </g>
        );
      })}

      {/* Central Dataku shield badge hard-offset shadow */}
      <path
        d="M 184 103 L 256 103 C 260 103 263 106 263 110 L 263 130 C 263 145 244 154 223 159 C 202 154 183 145 183 130 L 183 110 C 183 106 186 103 190 103 Z"
        transform="translate(3 4)"
        fill="#0e1a2b"
        fillOpacity="0.22"
      />
      {/* Central Dataku shield badge */}
      <path
        d="M 181 100 L 259 100 C 263 100 266 103 266 107 L 266 127 C 266 142 245 151 220 156 C 195 151 174 142 174 127 L 174 107 C 174 103 177 100 181 100 Z"
        fill="#ffffff"
        stroke="#0e1a2b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Shield crest bar */}
      <path
        d="M 192 108 L 248 108"
        stroke="#009fe3"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="220" cy="108" r="4" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.4" />
      <text
        x="220"
        y="134"
        textAnchor="middle"
        fontFamily="Poppins, system-ui, sans-serif"
        fontSize="14.5"
        fontWeight="700"
        fill="#0e1a2b"
      >
        Dataku
      </text>
    </svg>
  );
}

interface BoardState {
  readonly searchedIds: readonly string[];
  readonly solvedIds: readonly string[];
  readonly misses: Readonly<Record<string, number>>;
  readonly wrong: { readonly caseId: string; readonly actionId: string } | null;
  readonly feedback: IlaDockFeedback | null;
}

const INITIAL_BOARD_STATE: BoardState = {
  searchedIds: [],
  solvedIds: [],
  misses: {},
  wrong: null,
  feedback: null,
};

function answerCase(
  state: BoardState,
  cases: readonly BoardCase[],
  caseId: string,
  actionId: string
): BoardState {
  const result = evaluateBoardCase(cases, caseId, actionId);
  const misses = (state.misses[caseId] ?? 0) + (result.correct ? 0 : 1);
  return {
    ...state,
    solvedIds: result.correct ? [...state.solvedIds, caseId] : state.solvedIds,
    misses: { ...state.misses, [caseId]: misses },
    wrong: result.correct ? null : { caseId, actionId },
    feedback: {
      kind: result.correct ? "right" : "wrong",
      label: result.correct ? "Tepat!" : "Belum tepat.",
      showWhy: result.correct || misses >= 2,
      whyText: result.whyText,
    },
  };
}

/** Cases answered with one of the same few actions: the search for a standard, and the missing component. */
function CaseBoard({
  label,
  cases,
  actions,
  state,
  onSearch,
  onAnswer,
}: {
  readonly label: string;
  readonly cases: readonly BoardCase[];
  readonly actions: readonly BoardAction[];
  readonly state: BoardState;
  readonly onSearch?: (caseId: string) => void;
  readonly onAnswer: (caseId: string, actionId: string) => void;
}) {
  return (
    <ul className="l53-board" aria-label={label}>
      {cases.map((item) => {
        const solved = state.solvedIds.includes(item.id);
        const searched = !item.searchResult || state.searchedIds.includes(item.id);
        const answer = actions.find((action) => action.id === item.answer);
        return (
          <li key={item.id} className={`l53-case ${solved ? "l53-case--solved" : ""}`}>
            <p className="l53-case-text">{item.text}</p>
            {searched ? (
              <>
                {item.searchResult ? (
                  <p className="l53-case-result" role="status">
                    {item.searchResult}
                  </p>
                ) : null}
                {solved ? (
                  <p className="l53-case-answer">{answer?.label}</p>
                ) : (
                  <div className="l53-case-actions">
                    {actions.map((action) => {
                      const isWrong =
                        state.wrong?.caseId === item.id && state.wrong.actionId === action.id;
                      return (
                        <button
                          key={action.id}
                          type="button"
                          className={`l53-case-btn ${isWrong ? "l53-case-btn--wrong" : ""}`}
                          onClick={() => onAnswer(item.id, action.id)}
                        >
                          {action.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <button type="button" className="l53-case-btn" onClick={() => onSearch?.(item.id)}>
                Cari di Standar Data BPS
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

interface ExplicitCheckState {
  selectedId: string | null;
  lockedWrongIds: readonly string[];
  attempts: number;
  status: "idle" | "wrong" | "right";
  whyOpen: boolean;
}

const INITIAL_CHECK_STATE: ExplicitCheckState = {
  selectedId: null,
  lockedWrongIds: [],
  attempts: 0,
  status: "idle",
  whyOpen: false,
};

export function Langkah53({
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

  const [step, setStep, clearStep] = useLessonStepPersistence("5-3", LESSON_5_3_TOTAL_STEPS);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Screen 1 state: 5-component inspector
  const [activeComponentId, setActiveComponentId] = useState<StandarComponentKey | null>(null);
  const [openedComponents, setOpenedComponents] = useState<readonly StandarComponentKey[]>([]);

  // Screen 3: the learner judges their own Definisi; the app cannot
  const [definisiCheck, setDefinisiCheck] = useState<DefinisiCheckAnswer | null>(null);

  // Screen 2 (search first) and screen 4 (missing component): direct_instant
  const [lookup, setLookup] = useState<BoardState>(INITIAL_BOARD_STATE);
  const [missing, setMissing] = useState<BoardState>(INITIAL_BOARD_STATE);
  const [boardWhyOpen, setBoardWhyOpen] = useState(false);

  // Screen 5 state
  const [check4, setCheck4] = useState<ExplicitCheckState>(INITIAL_CHECK_STATE);

  const shuffledS4Options = useMemo(
    () => shuffled(PRODUCER_ROLE_SCENARIO.options, seededRandom(5304 + shuffleSeed * 10)),
    [shuffleSeed]
  );

  // Trigger completion save asynchronously when entering summary view (no sync setState in effect)
  useEffect(() => {
    if (!showSummary) return;
    let cancelled = false;
    completeLangkah(5, 3)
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

  const handleRetrySave = useCallback(() => {
    setSaveState("saving");
    completeLangkah(5, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  }, []);

  const handleOpenComponent = useCallback((id: StandarComponentKey) => {
    setActiveComponentId(id);
    setOpenedComponents((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleFieldChange = useCallback(
    (key: StandarComponentKey, value: string) => {
      if (key === "definisi") setDefinisiCheck(null);
      updateDataku({
        ...dataku,
        standarData: {
          ...dataku.standarData,
          [key]: value,
        },
      });
    },
    [dataku, updateDataku]
  );

  const handleReplay = useCallback(() => {
    clearStep();
    setShuffleSeed((prev) => prev + 1);
    setShowSummary(false);
    setStep(0);
    setSaveState("idle");
    setActiveComponentId(null);
    setOpenedComponents([]);
    setDefinisiCheck(null);
    setLookup(INITIAL_BOARD_STATE);
    setMissing(INITIAL_BOARD_STATE);
    setBoardWhyOpen(false);
    setCheck4(INITIAL_CHECK_STATE);
  }, [clearStep, setStep]);

  const allOpened = areAllComponentsInspected(openedComponents);
  const cardFilled = isStandarCardComplete(dataku.standarData);
  const example = getStandarExample(dataku.sector);
  const activeComponent =
    STANDAR_COMPONENTS.find((item) => item.id === activeComponentId) ?? null;

  // Resolve dock state for current screen
  let prompt = "";
  let subprompt = "";
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let feedback: IlaDockFeedback | null = null;
  let whyOpen = false;
  let onToggleWhy: (() => void) | undefined;
  let onPrimary: (() => void) | undefined;

  if (!showSummary) {
    if (step === 0) {
      prompt = "Kenali 5 komponen Standar Data Statistik";
      subprompt =
        "Klik kelima bagian kipas untuk membuka arti resmi dan contohnya dari data kesehatan atau jalan.";
      primaryLabel = "Lanjut";
      primaryDisabled = !allOpened;
      onPrimary = () => setStep(1);
    } else if (step === 1) {
      prompt = "Templat Daerah Dalam Angka datang tanpa definisi. Apa yang kamu lakukan untuk setiap data ini?";
      subprompt = "Cari dulu standarnya, lalu pilih tindakanmu.";
      feedback = lookup.feedback;
      whyOpen = boardWhyOpen;
      onToggleWhy = () => setBoardWhyOpen((open) => !open);
      primaryDisabled = lookup.solvedIds.length < LOOKUP_CASES.length;
      onPrimary = () => {
        setBoardWhyOpen(false);
        setStep(2);
      };
    } else if (step === 2) {
      prompt = "Lengkapi kartu Standar Data untuk Dataku";
      subprompt =
        `Bila standarnya sudah ada di BPS, salin dari sana. Contoh di tiap kolom adalah standar nasional untuk data lain: ${example.name}.`;
      primaryLabel = "Lanjut";
      primaryDisabled = !canAdvanceStandarBuilder(dataku.standarData, definisiCheck);
      onPrimary = () => setStep(3);
    } else if (step === 3) {
      prompt = "Setiap laporan ini kehilangan satu komponen Standar Data. Yang mana?";
      subprompt = "Pilih satu komponen di setiap laporan.";
      feedback = missing.feedback;
      whyOpen = boardWhyOpen;
      onToggleWhy = () => setBoardWhyOpen((open) => !open);
      primaryDisabled = missing.solvedIds.length < MISSING_CASES.length;
      onPrimary = () => {
        setBoardWhyOpen(false);
        setStep(4);
      };
    } else if (step === 4) {
      prompt = PRODUCER_ROLE_SCENARIO.prompt;
      subprompt = "Tentukan langkah sesuai peran Produsen Data dalam Satu Data Indonesia.";
      const result = check4.selectedId ? evaluateProducerRole(check4.selectedId) : null;
      whyOpen = check4.whyOpen;
      onToggleWhy = () => setCheck4((prev) => ({ ...prev, whyOpen: !prev.whyOpen }));

      if (check4.status === "right" && result) {
        feedback = {
          kind: "right",
          label: result.feedback,
          showWhy: true,
          whyText: result.whyText,
        };
        primaryLabel = "Lihat ringkasan";
        primaryDisabled = false;
        onPrimary = () => {
          clearStep();
          setShowSummary(true);
        };
      } else if (check4.status === "wrong" && result) {
        feedback = {
          kind: "wrong",
          label: result.feedback,
          showWhy: check4.attempts >= 2,
          whyText: result.whyText,
        };
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
        onPrimary = () =>
          setCheck4((prev) => ({
            ...prev,
            selectedId: null,
            status: "idle",
            whyOpen: false,
          }));
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = check4.selectedId === null;
        onPrimary = () => {
          if (!check4.selectedId) return;
          const picked = check4.selectedId;
          const evalResult = evaluateProducerRole(picked);
          setCheck4((prev) => ({
            ...prev,
            attempts: prev.attempts + 1,
            status: evalResult.correct ? "right" : "wrong",
            lockedWrongIds: evalResult.correct
              ? prev.lockedWrongIds
              : prev.lockedWrongIds.includes(picked)
                ? prev.lockedWrongIds
                : [...prev.lockedWrongIds, picked],
            whyOpen: false,
          }));
        };
      }
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={LESSON_5_3_TOTAL_STEPS}
      isCompleteView={showSummary}
      prompt={prompt}
      subprompt={subprompt}
      wide={step === 2}
      canGoBack={!showSummary && step > 0}
      onBack={() => setStep(Math.max(0, step - 1))}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={onToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {showSummary ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_5_3.conceptTitle}
          visual={<StandarDataSummaryVisual />}
          ruleText={SUMMARY_5_3.ruleText}
          conceptNote={SUMMARY_5_3.conceptNote}
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!showSummary && step === 0 ? (
        <section className="ila-card l53-inspector-card" aria-label="Inspektor 5 komponen Standar Data">
          <div className="l53-fan-stage">
            <svg
              viewBox="0 0 360 132"
              className="l53-fan-svg"
              role="group"
              aria-label="Diagram kipas 5 komponen Standar Data"
            >
              {FAN_WEDGES.map((wedge) => {
                const isActive = activeComponentId === wedge.id;
                const isOpened = openedComponents.includes(wedge.id);
                const fill = isActive
                  ? "#009fe3"
                  : isOpened
                    ? "#ecfdf5"
                    : "#ffffff";
                const stroke = isActive
                  ? "#005a85"
                  : isOpened
                    ? "#10b981"
                    : "#cbd5e1";
                const midDeg = (wedge.startDeg + wedge.endDeg) / 2;
                const [lx, ly] = polarPoint(180, 120, 72, midDeg);
                const shortTitle =
                  wedge.id === "klasifikasi" ? "Klasif." : wedge.label;
                return (
                  <g
                    key={`interactive-${wedge.id}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Buka komponen ${wedge.label}`}
                    aria-pressed={isActive}
                    className="l53-wedge-btn"
                    onClick={() => handleOpenComponent(wedge.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleOpenComponent(wedge.id);
                      }
                    }}
                  >
                    <path
                      d={describeFanWedge(180, 120, 36, 102, wedge.startDeg, wedge.endDeg)}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isActive ? "2.4" : "1.8"}
                      strokeLinejoin="round"
                    />
                    <text
                      x={lx}
                      y={ly + 3}
                      textAnchor="middle"
                      fontFamily="var(--font-poppins), system-ui, sans-serif"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={isActive ? "#ffffff" : "#0e1a2b"}
                      pointerEvents="none"
                    >
                      {shortTitle}
                    </text>
                  </g>
                );
              })}
              <circle cx="180" cy="114" r="24" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
              <circle cx="180" cy="114" r="7" fill={allOpened ? "#10b981" : "#f59e0b"} />
            </svg>

            <div className="l53-band-grid" role="tablist" aria-label="Pilih komponen Standar Data">
              {STANDAR_COMPONENTS.map((component) => {
                const isActive = activeComponentId === component.id;
                const isOpened = openedComponents.includes(component.id);
                const cls = [
                  "l53-band-btn",
                  isOpened ? "l53-band-btn--opened" : "",
                  isActive ? "l53-band-btn--active" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={component.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={cls}
                    onClick={() => handleOpenComponent(component.id)}
                  >
                    <span className="l53-band-dot" aria-hidden="true" />
                    <span>{component.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {activeComponent ? (
              <motion.div
                key={activeComponent.id}
                className="l53-detail-panel"
                role="tabpanel"
                aria-label={`Penjelasan ${activeComponent.label}`}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                <div className="l53-detail-head">
                  <h2 className="l53-detail-title">{activeComponent.label}</h2>
                </div>
                <p className="l53-detail-meaning">{activeComponent.officialMeaning}</p>
                <div className="l53-example-box">
                  <span className="l53-example-label">{activeComponent.exampleLabel}</span>
                  <span className="l53-example-value">{activeComponent.exampleValue}</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty-detail"
                className="l53-detail-panel l53-detail-panel--empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={resolveMotionTransition("fastEase", prefersReduced)}
              >
                <p className="l53-detail-placeholder">
                  Pilih salah satu komponen di atas untuk melihat artinya menurut Perpres 39/2019.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      ) : null}

      {!showSummary && step === 1 ? (
        <CaseBoard
          label="Data yang diminta templat Daerah Dalam Angka"
          cases={LOOKUP_CASES}
          actions={LOOKUP_ACTIONS}
          state={lookup}
          onSearch={(caseId) =>
            setLookup((prev) => ({ ...prev, searchedIds: [...prev.searchedIds, caseId] }))
          }
          onAnswer={(caseId, actionId) => {
            setBoardWhyOpen(false);
            setLookup((prev) => answerCase(prev, LOOKUP_CASES, caseId, actionId));
          }}
        />
      ) : null}

      {!showSummary && step === 2 ? (
        <section className="ila-card l53-builder-card" aria-label="Formulir kartu Standar Data Dataku">
          <DatakuNotice />
          <div className="l53-dataku-banner">
            <div className="l53-dataku-meta">
              <h2 className="l53-dataku-name">{dataku.name}</h2>
              <p className="l53-dataku-producer">{dataku.producer}</p>
            </div>
            <div className="l53-dataku-tags">
              <span className="l53-dataku-tag">
                {dataku.schedule.trim().length > 0
                  ? `Jadwal: ${dataku.schedule}`
                  : "Jadwal belum diisi di Dataku"}
              </span>
            </div>
          </div>

          <a className="l53-search-link" href={STANDAR_SEARCH_URL} target="_blank" rel="noreferrer">
            Cari standarnya di situs BPS
          </a>

          <div className="l53-fields-grid">
            {STANDAR_COMPONENTS.map((component) => {
              const value = dataku.standarData[component.id];
              const validation = validateStandarField(component.id, value);
              const showError = value.trim().length > 0 && !validation.valid;
              const fieldId = `l53-field-${component.id}`;
              const isFullWidth =
                component.id === "konsep" ||
                component.id === "definisi" ||
                component.id === "klasifikasi";
              return (
                <div
                  key={component.id}
                  className={`l53-field ${isFullWidth ? "l53-field--full" : ""}`}
                >
                  <label htmlFor={fieldId} className="l53-field-label">
                    {component.label}
                  </label>
                  {component.multiline ? (
                    <textarea
                      id={fieldId}
                      className="l53-field-textarea"
                      value={value}
                      aria-describedby={`${fieldId}-example`}
                      onChange={(event) => handleFieldChange(component.id, event.target.value)}
                    />
                  ) : (
                    <input
                      id={fieldId}
                      type="text"
                      className="l53-field-input"
                      value={value}
                      aria-describedby={`${fieldId}-example`}
                      onChange={(event) => handleFieldChange(component.id, event.target.value)}
                    />
                  )}
                  {showError && validation.reason ? (
                    <p className="l53-field-error" role="status">
                      {validation.reason}
                    </p>
                  ) : (
                    <p className="l53-field-hint">{component.shortHint}</p>
                  )}
                  <p id={`${fieldId}-example`} className="l53-field-example">
                    Contoh: {example.fields[component.id]}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="l53-reader-preview" aria-label="Pratinjau pembaca tabel Dataku">
            <p className="l53-reader-heading">Pratinjau pembaca tabel (untuk masukan Pembina Data)</p>
            <p className="l53-reader-line">
              <strong>{dataku.name}:</strong>{" "}
              {validateStandarField("konsep", dataku.standarData.konsep).valid
                ? dataku.standarData.konsep.trim()
                : "[Konsep belum lengkap]"}{" "}
              ({validateStandarField("ukuran", dataku.standarData.ukuran).valid
                ? dataku.standarData.ukuran.trim()
                : "[Ukuran]"},{" "}
              {validateStandarField("satuan", dataku.standarData.satuan).valid
                ? dataku.standarData.satuan.trim()
                : "[Satuan]"})
            </p>
            <p className="l53-reader-sub">
              Cakupan:{" "}
              {validateStandarField("definisi", dataku.standarData.definisi).valid
                ? dataku.standarData.definisi.trim()
                : "Tuliskan batasan definisi agar pembaca luar tahu siapa/apa yang dihitung."}
            </p>
            <p className="l53-reader-sub">
              Kelompok:{" "}
              {validateStandarField("klasifikasi", dataku.standarData.klasifikasi).valid
                ? dataku.standarData.klasifikasi.trim()
                : "Sebutkan kategori klasifikasi baku."}
            </p>
          </div>

          {cardFilled ? (
            <div className="l53-definisi-check">
              <p id="l53-definisi-question" className="l53-definisi-question">
                {DEFINISI_CHECK.question}
              </p>
              <div
                className="ila-choice-list"
                role="radiogroup"
                aria-labelledby="l53-definisi-question"
              >
                {DEFINISI_CHECK.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={definisiCheck === option.id}
                    className={`ila-choice-card ${
                      definisiCheck === option.id ? "ila-choice-card--selected" : ""
                    }`}
                    onClick={() => setDefinisiCheck(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="l53-field-error" role="status">
                {definisiCheck === "belum" ? DEFINISI_CHECK.repairHint : null}
              </p>
            </div>
          ) : null}
        </section>
      ) : null}

      {!showSummary && step === 3 ? (
        <CaseBoard
          label="Laporan yang belum lengkap"
          cases={MISSING_CASES}
          actions={MISSING_ACTIONS}
          state={missing}
          onAnswer={(caseId, actionId) => {
            setBoardWhyOpen(false);
            setMissing((prev) => answerCase(prev, MISSING_CASES, caseId, actionId));
          }}
        />
      ) : null}

      {!showSummary && step === 4 ? (
        <section className="ila-card l53-scenario-card" aria-label="Cek peran Produsen Data">
          <div className="ila-card--inset">
            <p className="l53-scenario-copy">{PRODUCER_ROLE_SCENARIO.scenarioText}</p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilih tugas resmi Produsen Data"
          >
            {shuffledS4Options.map((option) => {
              const isSelected = check4.selectedId === option.id;
              const isLockedWrong = check4.lockedWrongIds.includes(option.id);
              const isRight = check4.status === "right" && isSelected;
              const isWrong = check4.status === "wrong" && isSelected;
              const disabled = check4.status !== "idle" || isLockedWrong;
              const cls = [
                "ila-choice-card",
                isRight
                  ? "ila-choice-card--right"
                  : isWrong || isLockedWrong
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <motion.button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={disabled}
                  className={cls}
                  animate={isWrong ? resolveErrorFeedbackAnimation(prefersReduced) : undefined}
                  onClick={() => setCheck4((prev) => ({ ...prev, selectedId: option.id }))}
                >
                  {option.label}
                </motion.button>
              );
            })}
          </div>
        </section>
      ) : null}
    </IlaShell>
  );
}
