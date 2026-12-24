"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  ACTIVITY_CARDS,
  DOCUMENT_CARDS,
  ROMANTIK_STAGES,
  SUMMARY_CONTENT,
  TERRITORY_BRIEF,
  TERRITORY_OPTIONS,
  TIMING_OPTIONS,
  TOTAL_STEPS,
  evaluateRoute,
  evaluateSequencePick,
  evaluateTerritoryChoice,
  evaluateTimingChoice,
  getScrambledRomantikStages,
  shouldUnlockWhy,
  type ChoiceOption,
  type RouteCard,
} from "@/domain/learning/kelas-8-2";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import "./langkah-8-2.css";

const SCRAMBLED_STAGES = getScrambledRomantikStages();

interface Langkah82Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

interface CommitState {
  selectedId: string | null;
  status: "idle" | "wrong" | "right";
  missCount: number;
}

const INITIAL_COMMIT_STATE: CommitState = {
  selectedId: null,
  status: "idle",
  missCount: 0,
};

interface TriageState {
  readonly routed: Readonly<Record<string, string>>;
  readonly misses: Readonly<Record<string, number>>;
  readonly wrong: { readonly cardId: string; readonly route: string; readonly seq: number } | null;
  readonly feedback: IlaDockFeedback | null;
}

const INITIAL_TRIAGE_STATE: TriageState = { routed: {}, misses: {}, wrong: null, feedback: null };

function routeCard(
  state: TriageState,
  cards: readonly RouteCard[],
  cardId: string,
  route: string
): TriageState {
  const result = evaluateRoute(cards, cardId, route);
  if (result.isCorrect) {
    return {
      ...state,
      routed: { ...state.routed, [cardId]: route },
      wrong: null,
      feedback: { kind: "right", label: "Tepat!", showWhy: true, whyText: result.feedbackText },
    };
  }
  const misses = (state.misses[cardId] ?? 0) + 1;
  return {
    ...state,
    misses: { ...state.misses, [cardId]: misses },
    wrong: { cardId, route, seq: (state.wrong?.seq ?? 0) + 1 },
    feedback: {
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: shouldUnlockWhy(misses),
      whyText: result.feedbackText,
    },
  };
}

/** Cards that go to one of two trays: the first screen (BPS or internal) and the last (ROMANTIK or metadata). */
function TriageBoard({
  cards,
  routes,
  state,
  queueLabel,
  doneText,
  prefersReduced,
  onRoute,
}: {
  readonly cards: readonly RouteCard[];
  readonly routes: readonly { readonly id: string; readonly label: string }[];
  readonly state: TriageState;
  readonly queueLabel: string;
  readonly doneText: string;
  readonly prefersReduced: boolean;
  readonly onRoute: (cardId: string, route: string) => void;
}) {
  const open = cards.filter((card) => !state.routed[card.id]);
  return (
    <div className="k82-triage-grid">
      <div className="k82-queue-list" aria-label={queueLabel}>
        {open.length > 0 ? (
          open.map((card) => {
            const wrong = state.wrong?.cardId === card.id ? state.wrong : null;
            return (
              <motion.div
                key={wrong ? `${card.id}-${wrong.seq}` : card.id}
                layout={!prefersReduced}
                className={`k82-activity-card ${wrong ? "k82-activity-card--amber" : ""}`}
                initial={false}
                animate={
                  wrong
                    ? prefersReduced
                      ? { opacity: [0.75, 1] }
                      : { x: [0, -5, 5, 0] }
                    : { x: 0, opacity: 1 }
                }
                transition={resolveMotionTransition("fastEase", prefersReduced)}
              >
                <p className="k82-activity-title">{card.label}</p>
                <div className="k82-route-actions">
                  {routes.map((route) => (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => onRoute(card.id, route.id)}
                      className={`k82-route-btn ${wrong?.route === route.id ? "k82-route-btn--wrong" : ""}`}
                    >
                      {route.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="k82-queue-done">{doneText}</div>
        )}
      </div>

      <div className="k82-trays-col">
        {routes.map((route) => {
          const inTray = cards.filter((card) => state.routed[card.id] === route.id);
          return (
            <section
              key={route.id}
              className={`k82-tray ${inTray.length > 0 ? "k82-tray--filled" : ""}`}
              aria-label={route.label}
            >
              <div className="k82-tray-header">
                <h2 className="k82-tray-title">{route.label}</h2>
                {inTray.length > 0 ? <span className="k82-tray-count">{inTray.length}</span> : null}
              </div>
              {inTray.length > 0 ? (
                <div className="k82-snapped-list">
                  {inTray.map((card) => (
                    <motion.div
                      key={card.id}
                      className="k82-snapped-item"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={resolveMotionTransition("springSnappy", prefersReduced)}
                    >
                      {card.label}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="k82-tray-empty">Belum ada yang ditempatkan di sini.</p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function RomantikSignalGateArtwork() {
  return (
    <svg
      className="k82-summary-svg"
      viewBox="0 0 360 158"
      fill="none"
      role="img"
      aria-label="Ilustrasi gerbang alur rekomendasi kegiatan statistik melalui walidata dan BPS"
    >
      {/* Subtle geometric editorial accents */}
      <circle cx="52" cy="28" r="5" fill="#F59E0B" />
      <rect
        x="176"
        y="16"
        width="10"
        height="10"
        rx="2.5"
        transform="rotate(45 181 21)"
        fill="#2563EB"
      />
      <circle cx="322" cy="108" r="4" fill="#009FE3" />

      {/* Lower dashed detour rail for ordinary internal note */}
      <path
        d="M92 114 C132 114 148 128 192 128 L250 128"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeDasharray="5 5"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Primary ascending curved gate path (Blueprint -> Walidata -> BPS Seal) */}
      <path
        d="M84 96 C116 96 120 66 154 66 L220 66 C242 66 248 54 268 54"
        stroke="#0E1A2B"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M84 96 C116 96 120 66 154 66 L220 66 C242 66 248 54 268 54"
        stroke="#009FE3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Left-lower anchor: Survey blueprint sheet with solid depth offset */}
      <g transform="rotate(-6 58 96)">
        <rect x="26" y="60" width="66" height="76" rx="10" fill="#0E1A2B" />
        <rect
          x="22"
          y="55"
          width="66"
          height="76"
          rx="10"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <path
          d="M70 55 L88 73 H75 C72.2 73 70 70.8 70 68 V55 Z"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Blueprint grid lines in Cobalt */}
        <line x1="33" y1="78" x2="62" y2="78" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="33" y1="90" x2="74" y2="90" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
        <rect x="33" y="101" width="11" height="16" rx="2" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.6" />
        <rect x="49" y="96" width="11" height="21" rx="2" fill="#2563EB" stroke="#0E1A2B" strokeWidth="1.6" />
        <rect x="65" y="106" width="11" height="11" rx="2" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.6" />
      </g>

      {/* Signal Gate pivot ring */}
      <circle cx="118" cy="108" r="7" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.8" />

      {/* Center focal gate: Walidata Shield Check Badge (Teal) */}
      <g>
        <path
          d="M180 34 L208 45 V69 C208 86 196 98 180 105 C164 98 152 86 152 69 V45 L180 34 Z"
          fill="#0E1A2B"
        />
        <path
          d="M177 30 L205 41 V65 C205 82 193 94 177 101 C161 94 149 82 149 65 V41 L177 30 Z"
          fill="#36B9A0"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M166 65 L174 73 L189 56"
          stroke="#FFFFFF"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Secondary deflected slip: Internal note (lower right) */}
      <g transform="rotate(4 282 128)">
        <rect
          x="252"
          y="112"
          width="58"
          height="32"
          rx="7"
          fill="#EEF3F8"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <line x1="262" y1="124" x2="296" y2="124" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
        <line x1="262" y1="133" x2="284" y2="133" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
      </g>

      {/* Upper-right focal hero: BPS Recommendation Rosette Seal */}
      <g>
        {/* Warm Amber ribbon tails */}
        <path
          d="M276 74 L268 106 L282 98 L291 107 L296 76"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M300 72 L310 103 L320 96 L331 104 L318 70"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Solid depth offset */}
        <circle cx="299" cy="56" r="32" fill="#0E1A2B" />
        {/* Main Sky Azure scalloped seal */}
        <circle
          cx="296"
          cy="52"
          r="32"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <circle
          cx="296"
          cy="52"
          r="23"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {/* Star-shield geometric emblem inside seal */}
        <polygon
          points="296,38 300.5,47.2 310.6,48.6 303.3,55.7 305,65.8 296,61 287,65.8 288.7,55.7 281.4,48.6 291.5,47.2"
          fill="#2563EB"
          stroke="#0E1A2B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function Langkah82({ title, nextHref, nextLabel }: Langkah82Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [currentStep, updateStep, clearStep] = useLessonStepPersistence("kelas-8-2", TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savingRef = useRef(false);

  const [whyOpen, setWhyOpen] = useState(false);

  // S1 and S5 state (direct_instant triage)
  const [s1State, setS1State] = useState<TriageState>(INITIAL_TRIAGE_STATE);
  const [s5State, setS5State] = useState<TriageState>(INITIAL_TRIAGE_STATE);

  // S2 state (explicit_commit timing & purpose)
  const [s2State, setS2State] = useState<CommitState>(INITIAL_COMMIT_STATE);

  // S3 state (direct_instant 4-step ROMANTIK sequence builder)
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [slotMisses, setSlotMisses] = useState<Record<number, number>>({});
  const [s3WrongFlash, setS3WrongFlash] = useState<{
    stageId: string;
    seq: number;
  } | null>(null);
  const [s3Feedback, setS3Feedback] = useState<IlaDockFeedback | null>(null);

  // S4 state (explicit_commit territorial routing transfer)
  const [s4State, setS4State] = useState<CommitState>(INITIAL_COMMIT_STATE);

  const saveProgress = useCallback(async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaveState("saving");
    try {
      await completeLangkah(8, 2);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    } finally {
      savingRef.current = false;
    }
  }, []);

  const handleToggleWhy = useCallback(() => {
    setWhyOpen((prev) => !prev);
  }, []);

  // ---------- S3 Handlers ----------
  const handleS3Pick = (stageId: string) => {
    if (placedIds.includes(stageId)) return;
    const currentSlot = placedIds.length;
    const result = evaluateSequencePick(currentSlot, stageId);
    setWhyOpen(false);

    if (result.isCorrect) {
      setPlacedIds((prev) => [...prev, stageId]);
      setS3WrongFlash(null);
      setS3Feedback({
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: result.feedbackText,
      });
      return;
    }

    const nextMisses = (slotMisses[currentSlot] ?? 0) + 1;
    setSlotMisses((prev) => ({ ...prev, [currentSlot]: nextMisses }));
    setS3WrongFlash((prev) => ({
      stageId,
      seq: (prev?.seq ?? 0) + 1,
    }));
    const unlockWhy = shouldUnlockWhy(nextMisses);
    setS3Feedback({
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: unlockWhy,
      whyText: unlockWhy ? result.feedbackText : undefined,
    });
  };

  // ---------- Derived per-step dock config ----------
  const s1Complete = ACTIVITY_CARDS.every((card) => s1State.routed[card.id]);
  const s5Complete = DOCUMENT_CARDS.every((card) => s5State.routed[card.id]);

  const s3Complete = placedIds.length === ROMANTIK_STAGES.length;
  const remainingStages = SCRAMBLED_STAGES.filter((stage) => !placedIds.includes(stage.id));

  const getCommitFeedback = (
    commitState: CommitState,
    evaluateFn: (id: string) => { isCorrect: boolean; explanation: string }
  ): IlaDockFeedback | null => {
    if (!commitState.selectedId || commitState.status === "idle") return null;
    const result = evaluateFn(commitState.selectedId);
    if (commitState.status === "right") {
      return {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: result.explanation,
      };
    }
    const unlockWhy = shouldUnlockWhy(commitState.missCount);
    return {
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: unlockWhy,
      whyText: unlockWhy ? result.explanation : undefined,
    };
  };

  let prompt = "";
  let subprompt: string | undefined;
  let wide = false;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;

  if (!isCompleteView) {
    if (currentStep === 0) {
      wide = true;
      prompt = "Kegiatan mana yang perlu diajukan ke BPS sebelum dimulai?";
      subprompt = "Pilih jalur yang tepat untuk setiap rencana kegiatan OPD.";
      feedback = s1State.feedback;
      primaryLabel = "Lanjut";
      primaryDisabled = !s1Complete;
    } else if (currentStep === 1) {
      prompt =
        "Kapan OPD harus memberitahukan rencana survei ke BPS melalui ROMANTIK, dan untuk apa?";
      subprompt = "Pilih satu jawaban yang paling tepat.";
      feedback = getCommitFeedback(s2State, evaluateTimingChoice);
      if (s2State.status === "right") {
        primaryLabel = "Lanjut";
        primaryDisabled = false;
      } else if (s2State.status === "wrong") {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = !s2State.selectedId;
      }
    } else if (currentStep === 2) {
      wide = true;
      prompt =
        "Susun 4 tahapan pengajuan rekomendasi kegiatan statistik di ROMANTIK dari awal hingga akhir.";
      subprompt = "Ketuk tahapan secara berurutan untuk memasukkannya ke jalur alur.";
      feedback = s3Feedback;
      primaryLabel = "Lanjut";
      primaryDisabled = !s3Complete;
    } else if (currentStep === 4) {
      wide = true;
      prompt = "Survei petani jadi dilaksanakan. Mana urusan ROMANTIK, dan mana urusan metadata?";
      subprompt = "Beberapa isiannya mirip, tetapi waktu dan tujuannya berbeda.";
      feedback = s5State.feedback;
      primaryLabel = "Lihat ringkasan";
      primaryDisabled = !s5Complete;
    } else {
      prompt =
        "Dinas Pertanian merencanakan survei petani di satu kabupaten saja (Solok Selatan). Ke unit BPS mana pemberitahuan lewat ROMANTIK disampaikan?";
      subprompt = "Pilih unit BPS sesuai cakupan wilayah survei.";
      feedback = getCommitFeedback(s4State, evaluateTerritoryChoice);
      if (s4State.status === "right") {
        primaryLabel = "Lanjut";
        primaryDisabled = false;
      } else if (s4State.status === "wrong") {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = !s4State.selectedId;
      }
    }
  }

  const handleBack = () => {
    if (currentStep <= 0) return;
    setWhyOpen(false);
    updateStep(currentStep - 1);
  };

  const handlePrimary = () => {
    setWhyOpen(false);

    if (currentStep === 0) {
      if (!s1Complete) return;
      updateStep(1);
      return;
    }

    if (currentStep === 1) {
      if (s2State.status === "right") {
        updateStep(2);
        return;
      }
      if (s2State.status === "wrong") {
        setS2State((prev) => ({ ...prev, selectedId: null, status: "idle" }));
        return;
      }
      if (!s2State.selectedId) return;
      const result = evaluateTimingChoice(s2State.selectedId);
      setS2State((prev) => ({
        ...prev,
        status: result.isCorrect ? "right" : "wrong",
        missCount: result.isCorrect ? prev.missCount : prev.missCount + 1,
      }));
      return;
    }

    if (currentStep === 2) {
      if (!s3Complete) return;
      updateStep(3);
      return;
    }

    if (currentStep === 3) {
      if (s4State.status === "right") {
        updateStep(4);
        return;
      }
      if (s4State.status === "wrong") {
        setS4State((prev) => ({ ...prev, selectedId: null, status: "idle" }));
        return;
      }
      if (!s4State.selectedId) return;
      const result = evaluateTerritoryChoice(s4State.selectedId);
      setS4State((prev) => ({
        ...prev,
        status: result.isCorrect ? "right" : "wrong",
        missCount: result.isCorrect ? prev.missCount : prev.missCount + 1,
      }));
      return;
    }

    if (!s5Complete) return;
    clearStep();
    setIsCompleteView(true);
    void saveProgress();
  };

  const handleReplay = () => {
    setWhyOpen(false);
    setS1State(INITIAL_TRIAGE_STATE);
    setS5State(INITIAL_TRIAGE_STATE);
    setS2State(INITIAL_COMMIT_STATE);
    setPlacedIds([]);
    setSlotMisses({});
    setS3WrongFlash(null);
    setS3Feedback(null);
    setS4State(INITIAL_COMMIT_STATE);
    setSaveState("idle");
    setIsCompleteView(false);
    clearStep();
  };

  const renderChoiceList = (
    options: readonly ChoiceOption[],
    commitState: CommitState,
    onSelect: (id: string) => void,
    groupLabel: string
  ) => {
    const locked = commitState.status !== "idle";
    return (
      <div className="ila-choice-list" role="radiogroup" aria-label={groupLabel}>
        {options.map((option) => {
          const isSelected = commitState.selectedId === option.id;
          let stateClass = "";
          if (isSelected && commitState.status === "right") {
            stateClass = "ila-choice-card--right";
          } else if (isSelected && commitState.status === "wrong") {
            stateClass = "ila-choice-card--wrong";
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
              onClick={() => {
                if (locked) return;
                setWhyOpen(false);
                onSelect(option.id);
              }}
              className={`ila-choice-card ${stateClass}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <IlaShell
      title={title}
      stepId="8.2"
      currentStep={currentStep}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={currentStep > 0 && !isCompleteView}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={feedback?.showWhy ? handleToggleWhy : undefined}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={handlePrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<RomantikSignalGateArtwork />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={SUMMARY_CONTENT.conceptNote}
          saveState={saveState}
          onRetrySave={() => void saveProgress()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!isCompleteView && currentStep === 0 ? (
        <TriageBoard
          cards={ACTIVITY_CARDS}
          routes={[
            { id: "bps", label: "Ajukan Rekomendasi BPS" },
            { id: "internal", label: "Catatan Internal Saja" },
          ]}
          state={s1State}
          queueLabel="Daftar rencana kegiatan OPD"
          doneText="Semua 4 kegiatan sudah ditempatkan dengan tepat. Lanjut ke langkah berikutnya."
          prefersReduced={prefersReduced}
          onRoute={(cardId, route) => {
            setWhyOpen(false);
            setS1State((prev) => routeCard(prev, ACTIVITY_CARDS, cardId, route));
          }}
        />
      ) : null}

      {!isCompleteView && currentStep === 1 ? (
        <div className="ila-card">
          {renderChoiceList(
            TIMING_OPTIONS,
            s2State,
            (selectedId) => setS2State((prev) => ({ ...prev, selectedId })),
            "Waktu dan tujuan pemberitahuan ROMANTIK"
          )}
        </div>
      ) : null}

      {!isCompleteView && currentStep === 2 ? (
        <div className="k82-timeline-wrap">
          <div className="k82-rail-track" aria-hidden="true">
            <motion.div
              className={`k82-rail-fill ${s3Complete ? "k82-rail-fill--complete" : ""}`}
              initial={false}
              animate={{ scaleX: placedIds.length / ROMANTIK_STAGES.length }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
            />
          </div>

          <div className="k82-nodes-grid" aria-label="Jalur tahapan ROMANTIK">
            {ROMANTIK_STAGES.map((slot, index) => {
              const placedId = placedIds[index];
              const placedStage = placedId
                ? ROMANTIK_STAGES.find((stage) => stage.id === placedId)
                : null;
              const isNext = index === placedIds.length;
              const slotClass = placedStage
                ? "k82-node-slot--filled"
                : isNext
                  ? "k82-node-slot--next"
                  : "";

              return (
                <div key={slot.id} className={`k82-node-slot ${slotClass}`}>
                  <span className="k82-node-badge">
                    {placedStage ? `${index + 1}/4` : String(index + 1)}
                  </span>
                  {placedStage ? (
                    <motion.p
                      className="k82-node-text"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={resolveMotionTransition("springSnappy", prefersReduced)}
                    >
                      {placedStage.label}
                    </motion.p>
                  ) : (
                    <p className="k82-node-placeholder">
                      {isNext ? "Ketuk tahap berikutnya" : "Menunggu urutan"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {remainingStages.length > 0 ? (
            <div className="k82-stage-pool" aria-label="Pilihan tahapan ROMANTIK">
              {remainingStages.map((stage) => {
                const isWrongFlash = s3WrongFlash?.stageId === stage.id;
                return (
                  <motion.button
                    key={isWrongFlash ? `${stage.id}-${s3WrongFlash.seq}` : stage.id}
                    type="button"
                    onClick={() => handleS3Pick(stage.id)}
                    className={`k82-stage-tile ${isWrongFlash ? "k82-stage-tile--wrong" : ""}`}
                    initial={false}
                    animate={
                      isWrongFlash
                        ? prefersReduced
                          ? { opacity: [0.75, 1] }
                          : { x: [0, -5, 5, 0] }
                        : { x: 0, opacity: 1 }
                    }
                    transition={resolveMotionTransition("fastEase", prefersReduced)}
                  >
                    {stage.label}
                  </motion.button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {!isCompleteView && currentStep === 3 ? (
        <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="k82-brief-list" aria-label="Ringkasan rencana survei">
            {TERRITORY_BRIEF.map((row) => (
              <div key={row.label} className="k82-brief-item">
                <span className="k82-brief-label">{row.label}</span>
                <span className="k82-brief-value">{row.value}</span>
              </div>
            ))}
          </div>

          {renderChoiceList(
            TERRITORY_OPTIONS,
            s4State,
            (selectedId) => setS4State((prev) => ({ ...prev, selectedId })),
            "Unit BPS penerima pemberitahuan ROMANTIK"
          )}
        </div>
      ) : null}

      {!isCompleteView && currentStep === 4 ? (
        <TriageBoard
          cards={DOCUMENT_CARDS}
          routes={[
            { id: "romantik", label: "ROMANTIK" },
            { id: "metadata", label: "Metadata" },
          ]}
          state={s5State}
          queueLabel="Daftar urusan survei"
          doneText="ROMANTIK mengontrol rancangan sebelum mulai. Metadata melaporkan kegiatannya kepada pemakai data."
          prefersReduced={prefersReduced}
          onRoute={(cardId, route) => {
            setWhyOpen(false);
            setS5State((prev) => routeCard(prev, DOCUMENT_CARDS, cardId, route));
          }}
        />
      ) : null}
    </IlaShell>
  );
}
