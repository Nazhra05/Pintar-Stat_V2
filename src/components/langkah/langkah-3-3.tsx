"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  DISCOVERY_PROMPT,
  DISCOVERY_ROWS,
  MISSING_SOURCE_CASE,
  MISSING_UNIT_CASE,
  STAMP_BUILDER_PROMPT,
  STAMP_BUILDER_SUBPROMPT,
  STAMP_CHIPS,
  STAMP_DISPLAY_ORDER,
  STAMP_ROWS,
  STAMP_SLOTS,
  SUMMARY_CONTENT,
  TOTAL_SCREENS,
  evaluateDiscoveryChoice,
  evaluateMissingLabelAttempt,
  evaluateStampPlacement,
  getDiscoveryChoices,
  getMissingLabelChoices,
  isStampBuilderComplete,
  type DiscoveryChoiceId,
  type MissingLabelCaseConfig,
  type MissingLabelChoice,
  type MissingLabelChoiceId,
  type MissingLabelEvaluation,
  type StampPlacementMap,
  type StampSlotId,
} from "@/domain/learning/kelas-3-3";
import "./langkah-3-3.css";

interface MissingLabelScreenState {
  selectedId: MissingLabelChoiceId | null;
  locked: boolean;
  attempts: number;
  lastEval: MissingLabelEvaluation | null;
}

const INITIAL_CASE_STATE: MissingLabelScreenState = {
  selectedId: null,
  locked: false,
  attempts: 0,
  lastEval: null,
};

interface ActiveDragState {
  readonly chipId: StampSlotId;
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  readonly dx: number;
  readonly dy: number;
  readonly moved: boolean;
}

function InterpretabilitySummarySvg() {
  return (
    <svg
      className="ila33-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Diagram kerangka tabel dengan empat keterangan: Judul, Tahun, Satuan, dan Sumber"
    >
      {/* Subtle geometric registration accents */}
      <path
        d="M124 22h8M124 22v8M316 144h-8M316 144v-8"
        stroke="#009fe3"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M115 76l2.6 5.4L123 84l-5.4 2.6L115 92l-2.6-5.4L107 84l5.4-2.6L115 76Z"
        fill="#009fe3"
        opacity="0.32"
      />
      <circle cx="322" cy="129" r="4.5" fill="#f59e0b" opacity="0.45" />

      {/* Central mini-table blueprint with subtle hard offset depth */}
      <rect x="141" y="34" width="168" height="106" rx="10" fill="#dce5ee" />
      <rect
        x="136"
        y="29"
        width="168"
        height="106"
        rx="10"
        fill="#ffffff"
        stroke="#0e1a2b"
        strokeWidth="1.8"
      />

      {/* Header band */}
      <path
        d="M136 39a10 10 0 0 1 10-10h148a10 10 0 0 1 10 10v19H136V39Z"
        fill="#ebf8fe"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Header marks: title bar + year tag */}
      <rect x="148" y="40" width="84" height="8" rx="4" fill="#009fe3" />
      <rect x="252" y="40" width="40" height="8" rx="4" fill="#0073a8" />

      {/* Table column header row + 2 crisp data rows */}
      <rect x="137" y="58" width="166" height="18" fill="#f7fafc" />
      <line x1="238" y1="58" x2="238" y2="112" stroke="#dce5ee" strokeWidth="1.4" />
      <line x1="137" y1="76" x2="303" y2="76" stroke="#dce5ee" strokeWidth="1.6" />
      <line x1="137" y1="94" x2="303" y2="94" stroke="#dce5ee" strokeWidth="1.4" />
      <line x1="137" y1="112" x2="303" y2="112" stroke="#0e1a2b" strokeWidth="1.4" />

      {/* Column header labels (region col + highlighted column unit header) */}
      <rect x="148" y="64" width="46" height="6" rx="3" fill="#4a5b70" opacity="0.65" />
      <rect
        x="248"
        y="62"
        width="44"
        height="10"
        rx="5"
        fill="#fffbeb"
        stroke="#f59e0b"
        strokeWidth="1.3"
      />

      {/* 2 data rows */}
      <rect x="148" y="83" width="60" height="5" rx="2.5" fill="#4a5b70" opacity="0.55" />
      <rect x="260" y="83" width="32" height="5" rx="2.5" fill="#009fe3" opacity="0.65" />

      <rect x="148" y="101" width="48" height="5" rx="2.5" fill="#4a5b70" opacity="0.55" />
      <rect x="266" y="101" width="26" height="5" rx="2.5" fill="#009fe3" opacity="0.65" />

      {/* Footer band */}
      <path
        d="M136 112h168v13a10 10 0 0 1-10 10H146a10 10 0 0 1-10-10v-13Z"
        fill="#eef3f8"
        stroke="#0e1a2b"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="148" y="121" width="98" height="5" rx="2.5" fill="#f59e0b" opacity="0.85" />

      {/* Connector lines with crisp editorial dots */}
      <g fill="none" stroke="#0e1a2b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M104 42h38" />
        <path d="M336 42h-40" />
        <path d="M336 88h-22l-8-21h-12" />
        <path d="M110 124h34" />
      </g>
      <circle cx="142" cy="42" r="3.5" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.4" />
      <circle cx="296" cy="42" r="3.5" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.4" />
      <circle cx="294" cy="67" r="3.5" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.4" />
      <circle cx="144" cy="124" r="3.5" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.4" />

      {/* Callout pill: Judul (Top-Left) */}
      <rect x="17" y="29" width="88" height="30" rx="15" fill="#0e1a2b" opacity="0.12" />
      <rect x="15" y="27" width="88" height="30" rx="15" fill="#ebf8fe" stroke="#0e1a2b" strokeWidth="1.8" />
      <circle cx="31" cy="42" r="4.5" fill="#009fe3" />
      <text x="43" y="47" fontSize="13" fontWeight="700" fill="#0e1a2b">
        Judul
      </text>

      {/* Callout pill: Tahun (Top-Right) */}
      <rect x="338" y="29" width="88" height="30" rx="15" fill="#0e1a2b" opacity="0.12" />
      <rect x="336" y="27" width="88" height="30" rx="15" fill="#ebf8fe" stroke="#0e1a2b" strokeWidth="1.8" />
      <circle cx="352" cy="42" r="4.5" fill="#009fe3" />
      <text x="364" y="47" fontSize="13" fontWeight="700" fill="#0e1a2b">
        Tahun
      </text>

      {/* Callout pill: Satuan (Mid-Right) */}
      <rect x="338" y="75" width="90" height="30" rx="15" fill="#0e1a2b" opacity="0.12" />
      <rect x="336" y="73" width="90" height="30" rx="15" fill="#fffbeb" stroke="#0e1a2b" strokeWidth="1.8" />
      <circle cx="352" cy="88" r="4.5" fill="#f59e0b" />
      <text x="364" y="93" fontSize="13" fontWeight="700" fill="#0e1a2b">
        Satuan
      </text>

      {/* Callout pill: Sumber (Bottom-Left) */}
      <rect x="17" y="111" width="94" height="30" rx="15" fill="#0e1a2b" opacity="0.12" />
      <rect x="15" y="109" width="94" height="30" rx="15" fill="#fffbeb" stroke="#0e1a2b" strokeWidth="1.8" />
      <circle cx="31" cy="124" r="4.5" fill="#f59e0b" />
      <text x="43" y="129" fontSize="13" fontWeight="700" fill="#0e1a2b">
        Sumber
      </text>
    </svg>
  );
}

function CaseTableCard({ config }: { readonly config: MissingLabelCaseConfig }) {
  return (
    <div className="ila33-table-card">
      <p className="ila33-case-title">{config.tableTitle}</p>
      <div className="ila-table-wrap">
        <table className="ila-table">
          <thead>
            <tr>
              <th>Kecamatan</th>
              <th className="ila-num-col">{config.valueColumnLabel}</th>
            </tr>
          </thead>
          <tbody>
            {config.rows.map((row) => (
              <tr key={row.region}>
                <td>{row.region}</td>
                <td className="ila-num-col ila33-metric">{formatIdNumber(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {config.footerText ? <p className="ila33-case-footer">{config.footerText}</p> : null}
    </div>
  );
}

function MissingLabelChoices({
  choices,
  state,
  onSelect,
}: {
  readonly choices: readonly MissingLabelChoice[];
  readonly state: MissingLabelScreenState;
  readonly onSelect: (id: MissingLabelChoiceId) => void;
}) {
  return (
    <div className="ila-choice-list" role="radiogroup" aria-label="Pilih keterangan yang kurang">
      {choices.map((choice) => {
        const isSelected = state.selectedId === choice.id;
        let toneClass = "";
        if (state.locked && state.lastEval && isSelected) {
          toneClass = state.lastEval.isCorrect
            ? "ila-choice-card--right"
            : "ila-choice-card--wrong";
        } else if (isSelected) {
          toneClass = "ila-choice-card--selected";
        }

        return (
          <button
            key={choice.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={state.locked}
            onClick={() => onSelect(choice.id)}
            className={`ila-choice-card ${toneClass}`}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}

export function Langkah33({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-3-3", TOTAL_SCREENS);
  const [showSummary, setShowSummary] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // Screen 1: open_discovery
  const [discoveryChoice, setDiscoveryChoice] = useState<DiscoveryChoiceId | null>(null);

  // Screen 2: direct_instant stamp-builder
  const [placedStamps, setPlacedStamps] = useState<StampPlacementMap>({});
  const [chipMisses, setChipMisses] = useState<Partial<Record<StampSlotId, number>>>({});
  const [selectedChipId, setSelectedChipId] = useState<StampSlotId | null>(null);
  const [stampFeedback, setStampFeedback] = useState<IlaDockFeedback | null>(null);
  const [dragState, setDragState] = useState<ActiveDragState | null>(null);
  const [hoveredSlotId, setHoveredSlotId] = useState<StampSlotId | null>(null);
  const [wrongPulseSlotId, setWrongPulseSlotId] = useState<StampSlotId | null>(null);
  const [reboundChipId, setReboundChipId] = useState<StampSlotId | null>(null);

  // Screen 3 & Screen 4: explicit_commit
  const [case3State, setCase3State] = useState<MissingLabelScreenState>(INITIAL_CASE_STATE);
  const [case4State, setCase4State] = useState<MissingLabelScreenState>(INITIAL_CASE_STATE);

  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const hasSavedRef = useRef(false);
  const slotRefs = useRef<Partial<Record<StampSlotId, HTMLButtonElement | null>>>({});
  const ignoreNextClickRef = useRef(false);
  const pulseTimerRef = useRef<number | null>(null);
  const reboundTimerRef = useRef<number | null>(null);

  const isCompleteView = showSummary;
  const builderDone = isStampBuilderComplete(placedStamps);
  const placedCount = useMemo(
    () => STAMP_SLOTS.filter((slot) => placedStamps[slot.id] === slot.id).length,
    [placedStamps]
  );

  const discoveryChoices = useMemo(() => getDiscoveryChoices(shuffleSeed), [shuffleSeed]);
  const case3Choices = useMemo(
    () => getMissingLabelChoices(MISSING_SOURCE_CASE, shuffleSeed),
    [shuffleSeed]
  );
  const case4Choices = useMemo(
    () => getMissingLabelChoices(MISSING_UNIT_CASE, shuffleSeed),
    [shuffleSeed]
  );

  const chipsById = useMemo(() => {
    const map = {} as Record<StampSlotId, (typeof STAMP_CHIPS)[number]>;
    for (const chip of STAMP_CHIPS) {
      map[chip.id] = chip;
    }
    return map;
  }, []);

  const slotsById = useMemo(() => {
    const map = {} as Record<StampSlotId, (typeof STAMP_SLOTS)[number]>;
    for (const slot of STAMP_SLOTS) {
      map[slot.id] = slot;
    }
    return map;
  }, []);

  const remainingChips = useMemo(
    () =>
      STAMP_DISPLAY_ORDER.filter((chipId) => placedStamps[chipId] !== chipId).map(
        (chipId) => chipsById[chipId]
      ),
    [chipsById, placedStamps]
  );

  const triggerSave = useCallback(() => {
    completeLangkah(3, 3)
      .then(() => {
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, []);

  useEffect(() => {
    if (isCompleteView && !hasSavedRef.current) {
      hasSavedRef.current = true;
      completeLangkah(3, 3)
        .then(() => {
          setSaveState("saved");
        })
        .catch(() => {
          setSaveState("error");
        });
    }
  }, [isCompleteView]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
      if (reboundTimerRef.current !== null) window.clearTimeout(reboundTimerRef.current);
    };
  }, []);

  const goToStep = useCallback(
    (nextStep: number) => {
      setSelectedChipId(null);
      setDragState(null);
      setHoveredSlotId(null);
      setStep(nextStep);
    },
    [setStep]
  );

  const handleOpenSummary = useCallback(() => {
    setSelectedChipId(null);
    setDragState(null);
    setHoveredSlotId(null);
    setShowSummary(true);
    clearStep();
  }, [clearStep]);

  const handleReplay = useCallback(() => {
    hasSavedRef.current = false;
    setShowSummary(false);
    setShuffleSeed((prev) => prev + 1);
    setDiscoveryChoice(null);
    setPlacedStamps({});
    setChipMisses({});
    setSelectedChipId(null);
    setStampFeedback(null);
    setDragState(null);
    setHoveredSlotId(null);
    setWrongPulseSlotId(null);
    setReboundChipId(null);
    setCase3State(INITIAL_CASE_STATE);
    setCase4State(INITIAL_CASE_STATE);
    setSaveState("idle");
    clearStep();
  }, [clearStep]);

  const handlePlaceStamp = useCallback(
    (slotId: StampSlotId, chipId: StampSlotId) => {
      if (placedStamps[slotId] === slotId) return;

      const isMatch = slotId === chipId;
      const nextMissCount = isMatch ? chipMisses[chipId] ?? 0 : (chipMisses[chipId] ?? 0) + 1;
      const evaluation = evaluateStampPlacement(slotId, chipId, nextMissCount);

      setSelectedChipId(null);

      if (evaluation.matched) {
        setPlacedStamps((prev) => ({ ...prev, [slotId]: chipId }));
        setStampFeedback({
          kind: "right",
          label: evaluation.feedbackLabel,
          showWhy: evaluation.showWhy,
          whyText: evaluation.whyText,
        });
      } else {
        setChipMisses((prev) => ({ ...prev, [chipId]: nextMissCount }));
        setStampFeedback({
          kind: "wrong",
          label: evaluation.feedbackLabel,
          showWhy: evaluation.showWhy,
          whyText: evaluation.whyText,
        });

        setWrongPulseSlotId(slotId);
        if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = window.setTimeout(() => setWrongPulseSlotId(null), 550);

        setReboundChipId(chipId);
        if (reboundTimerRef.current !== null) window.clearTimeout(reboundTimerRef.current);
        reboundTimerRef.current = window.setTimeout(() => setReboundChipId(null), 550);
      }
    },
    [chipMisses, placedStamps]
  );

  const findEmptySlotAtPoint = useCallback(
    (clientX: number, clientY: number): StampSlotId | null => {
      for (const slot of STAMP_SLOTS) {
        if (placedStamps[slot.id] === slot.id) continue;
        const el = slotRefs.current[slot.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left - 8 &&
          clientX <= rect.right + 8 &&
          clientY >= rect.top - 8 &&
          clientY <= rect.bottom + 8
        ) {
          return slot.id;
        }
      }
      return null;
    },
    [placedStamps]
  );

  const handleChipPointerDown = useCallback(
    (chipId: StampSlotId, event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragState({
        chipId,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        dx: 0,
        dy: 0,
        moved: false,
      });
    },
    []
  );

  const handleChipPointerMove = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      setDragState((prev) => {
        if (!prev || prev.pointerId !== event.pointerId) return prev;
        const dx = event.clientX - prev.startX;
        const dy = event.clientY - prev.startY;
        const moved = prev.moved || Math.hypot(dx, dy) > 8;
        if (moved) {
          setHoveredSlotId(findEmptySlotAtPoint(event.clientX, event.clientY));
        }
        return { ...prev, dx, dy, moved };
      });
    },
    [findEmptySlotAtPoint]
  );

  const handleChipPointerUp = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      if (!dragState || dragState.pointerId !== event.pointerId) return;

      const { chipId, moved } = dragState;
      setDragState(null);
      setHoveredSlotId(null);

      if (moved) {
        ignoreNextClickRef.current = true;
        if (event.type === "pointerup") {
          const targetSlot = findEmptySlotAtPoint(event.clientX, event.clientY);
          if (targetSlot) {
            handlePlaceStamp(targetSlot, chipId);
          }
        }
      }
    },
    [dragState, findEmptySlotAtPoint, handlePlaceStamp]
  );

  const handleChipClick = useCallback((chipId: StampSlotId) => {
    if (ignoreNextClickRef.current) {
      ignoreNextClickRef.current = false;
      return;
    }
    setSelectedChipId((prev) => (prev === chipId ? null : chipId));
  }, []);

  const renderSlot = (slotId: StampSlotId) => {
    const slot = slotsById[slotId];
    const isPlaced = placedStamps[slotId] === slotId;

    if (isPlaced) {
      return (
        <motion.span
          key={slotId}
          layout
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={resolveMotionTransition("springSnappy", prefersReduced)}
          className={`ila33-slot--placed ${slotId === "sumber" ? "ila33-slot--placed-muted" : ""}`}
        >
          {slotId === "sumber" ? `Sumber: ${chipsById[slotId].label}` : chipsById[slotId].label}
        </motion.span>
      );
    }

    const isReady = selectedChipId !== null;
    const isDragOver = hoveredSlotId === slotId;
    const isWrongPulse = wrongPulseSlotId === slotId;

    const classes = [
      "ila33-slot",
      isReady ? "ila33-slot--ready" : "",
      isDragOver ? "ila33-slot--drag-over" : "",
      isWrongPulse ? "ila33-slot--wrong-pulse" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        key={slotId}
        type="button"
        ref={(node) => {
          slotRefs.current[slotId] = node;
        }}
        data-ila33-slot={slotId}
        aria-label={slot.areaLabel}
        onClick={() => {
          if (selectedChipId) {
            handlePlaceStamp(slotId, selectedChipId);
          }
        }}
        className={classes}
      >
        {slot.placeholder}
      </button>
    );
  };

  /* -------------------- Dock configuration per screen -------------------- */
  let prompt: string | undefined;
  let subprompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (!isCompleteView && step === 0) {
    prompt = DISCOVERY_PROMPT;
    if (discoveryChoice) {
      const reveal = evaluateDiscoveryChoice(discoveryChoice);
      feedback = {
        kind: reveal.kind,
        label: reveal.label,
        showWhy: reveal.showWhy,
        whyText: reveal.whyText,
      };
    }
    primaryLabel = "Lanjut";
    primaryDisabled = discoveryChoice === null;
    onPrimary = () => goToStep(1);
  } else if (!isCompleteView && step === 1) {
    prompt = STAMP_BUILDER_PROMPT;
    subprompt = STAMP_BUILDER_SUBPROMPT;
    feedback = stampFeedback;
    primaryLabel = "Lanjut";
    primaryDisabled = !builderDone;
    onPrimary = () => goToStep(2);
  } else if (!isCompleteView && step === 2) {
    prompt = MISSING_SOURCE_CASE.prompt;
    if (case3State.locked && case3State.lastEval) {
      feedback = {
        kind: case3State.lastEval.isCorrect ? "right" : "wrong",
        label: case3State.lastEval.feedbackLabel,
        showWhy: case3State.lastEval.showWhy,
        whyText: case3State.lastEval.whyText,
      };
      if (case3State.lastEval.isCorrect) {
        primaryLabel = MISSING_SOURCE_CASE.primaryCtaWhenSolved;
        onPrimary = () => goToStep(3);
      } else {
        primaryLabel = "Coba lagi";
        onPrimary = () => {
          setCase3State((prev) => ({
            ...prev,
            selectedId: null,
            locked: false,
            lastEval: null,
          }));
        };
      }
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = case3State.selectedId === null;
      onPrimary = () => {
        if (!case3State.selectedId) return;
        const result = evaluateMissingLabelAttempt(
          MISSING_SOURCE_CASE,
          case3State.selectedId,
          case3State.attempts
        );
        setCase3State((prev) => ({
          ...prev,
          locked: result.locked,
          attempts: result.attempts,
          lastEval: result,
        }));
      };
    }
  } else if (!isCompleteView && step === 3) {
    prompt = MISSING_UNIT_CASE.prompt;
    if (case4State.locked && case4State.lastEval) {
      feedback = {
        kind: case4State.lastEval.isCorrect ? "right" : "wrong",
        label: case4State.lastEval.feedbackLabel,
        showWhy: case4State.lastEval.showWhy,
        whyText: case4State.lastEval.whyText,
      };
      if (case4State.lastEval.isCorrect) {
        primaryLabel = MISSING_UNIT_CASE.primaryCtaWhenSolved;
        onPrimary = handleOpenSummary;
      } else {
        primaryLabel = "Coba lagi";
        onPrimary = () => {
          setCase4State((prev) => ({
            ...prev,
            selectedId: null,
            locked: false,
            lastEval: null,
          }));
        };
      }
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = case4State.selectedId === null;
      onPrimary = () => {
        if (!case4State.selectedId) return;
        const result = evaluateMissingLabelAttempt(
          MISSING_UNIT_CASE,
          case4State.selectedId,
          case4State.attempts
        );
        setCase4State((prev) => ({
          ...prev,
          locked: result.locked,
          attempts: result.attempts,
          lastEval: result,
        }));
      };
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={isCompleteView ? TOTAL_SCREENS : step}
      totalSteps={TOTAL_SCREENS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      canGoBack={step > 0 && !isCompleteView}
      onBack={() => goToStep(step - 1)}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {!isCompleteView && step === 0 ? (
        <div className="ila33-stack">
          <div className="ila33-table-card">
            <div className="ila-table-wrap">
              <table className="ila-table" aria-label="Contoh tabel tanpa keterangan">
                <tbody>
                  {DISCOVERY_ROWS.map((row) => (
                    <tr key={row.region}>
                      <td>{row.region}</td>
                      <td className="ila-num-col ila33-metric">{formatIdNumber(row.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ila-choice-list" role="radiogroup" aria-label="Pendapat kamu">
            {discoveryChoices.map((choice) => {
              const selected = discoveryChoice === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setDiscoveryChoice(choice.id);
                  }}
                  className={`ila-choice-card ${selected ? "ila-choice-card--selected" : ""}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!isCompleteView && step === 1 ? (
        <div className="ila33-stack">
          <div className="ila33-table-card">
            <div className="ila33-blueprint-header" aria-label="Baris kepala tabel">
              {renderSlot("judul")}
              {renderSlot("satuan")}
              <span className="ila33-blueprint-sep" aria-hidden="true">
                ,
              </span>
              {renderSlot("tahun")}
            </div>

            <div className="ila-table-wrap">
              <table className="ila-table" aria-label="Isi tabel Sekolah Dasar">
                <thead>
                  <tr>
                    <th>Kecamatan</th>
                    <th className="ila-num-col">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {STAMP_ROWS.map((row) => (
                    <tr key={row.region}>
                      <td>{row.region}</td>
                      <td className="ila-num-col ila33-metric">{formatIdNumber(row.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ila33-blueprint-footer" aria-label="Baris keterangan kaki tabel">
              {renderSlot("sumber")}
            </div>
          </div>

          <div className="ila33-tray">
            <div className="ila33-tray-head">
              <p className="ila33-tray-title">Stempel keterangan</p>
              <span className="ila33-tray-count">
                {formatIdNumber(placedCount)} / {formatIdNumber(STAMP_SLOTS.length)}
              </span>
            </div>

            {remainingChips.length > 0 ? (
              <div className="ila33-tray-grid">
                {remainingChips.map((chip) => {
                  const isDragging = dragState?.chipId === chip.id && dragState.moved;
                  const isSelected = selectedChipId === chip.id;
                  const isRebound = reboundChipId === chip.id;

                  const classes = [
                    "ila33-chip",
                    isSelected ? "ila33-chip--selected" : "",
                    isDragging ? "ila33-chip--dragging" : "",
                    isRebound ? "ila33-chip--rebound" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <motion.button
                      key={chip.id}
                      type="button"
                      layout={!isDragging}
                      aria-pressed={isSelected}
                      onPointerDown={(event) => handleChipPointerDown(chip.id, event)}
                      onPointerMove={handleChipPointerMove}
                      onPointerUp={handleChipPointerUp}
                      onPointerCancel={handleChipPointerUp}
                      onClick={() => handleChipClick(chip.id)}
                      animate={
                        isDragging && dragState
                          ? { x: dragState.dx, y: dragState.dy, scale: 1.04 }
                          : { x: 0, y: 0, scale: 1 }
                      }
                      transition={
                        isDragging
                          ? { duration: 0 }
                          : resolveMotionTransition("springLayout", prefersReduced)
                      }
                      className={classes}
                    >
                      {chip.label}
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <p className="ila33-tray-done">
                Keempat keterangan sudah terpasang. Tabel kini siap dibaca.
              </p>
            )}
          </div>
        </div>
      ) : null}

      {!isCompleteView && step === 2 ? (
        <div className="ila33-stack">
          <CaseTableCard config={MISSING_SOURCE_CASE} />
          <MissingLabelChoices
            choices={case3Choices}
            state={case3State}
            onSelect={(id) => {
              if (case3State.locked) return;
              setCase3State((prev) => ({ ...prev, selectedId: id }));
            }}
          />
        </div>
      ) : null}

      {!isCompleteView && step === 3 ? (
        <div className="ila33-stack">
          <CaseTableCard config={MISSING_UNIT_CASE} />
          <MissingLabelChoices
            choices={case4Choices}
            state={case4State}
            onSelect={(id) => {
              if (case4State.locked) return;
              setCase4State((prev) => ({ ...prev, selectedId: id }));
            }}
          />
        </div>
      ) : null}

      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<InterpretabilitySummarySvg />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={SUMMARY_CONTENT.conceptNote}
          saveState={saveState}
          onRetrySave={triggerSave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}
    </IlaShell>
  );
}
