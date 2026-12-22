"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  ANATOMY_LAYERS,
  LESSON_SUMMARY,
  METADATA_KINDS,
  S3_CASE,
  S4_CASE,
  SORT_QUESTIONS,
  TOTAL_STEPS,
  countPlacedInSlot,
  evaluateCommitChoice,
  evaluateSortAttempt,
  getNextUnplacedQuestionId,
  hasInspectedAllLayers,
  isSortComplete,
  type CommitChallenge,
  type MetadataKind,
} from "@/domain/learning/kelas-6-2";
import "./langkah-6-2.css";

export interface Langkah62Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

interface CommitScreenState {
  readonly selected: MetadataKind | null;
  readonly attempts: number;
  readonly locked: boolean;
  readonly solved: boolean;
  readonly feedback: IlaDockFeedback | null;
}

const INITIAL_COMMIT_STATE: CommitScreenState = {
  selected: null,
  attempts: 0,
  locked: false,
  solved: false,
  feedback: null,
};

const S4_SAMPLE_ROWS = [
  { nik: "131102...001", kecamatan: "Sangir", status: "Aktif" },
  { nik: "131104...014", kecamatan: "Sungai Pagu", status: "Tunda" },
  { nik: "131105...029", kecamatan: "KPGD", status: "Selesai" },
] as const;

function MetadataTriadIllustration() {
  return (
    <svg
      className="l62-summary-svg"
      viewBox="0 0 360 176"
      fill="none"
      role="img"
      aria-label="Ilustrasi tiga lapisan metadata statistik: kegiatan di dasar, variabel di tengah, dan indikator di puncak"
    >
      {/* Subtle geometric offset accents */}
      <circle cx="52" cy="54" r="4" fill="#F59E0B" />
      <circle cx="308" cy="18" r="3.5" fill="#22B8CF" />
      <circle cx="298" cy="142" r="4" fill="#009FE3" />
      <path
        d="M56 124h10M61 119v10"
        stroke="#5869E8"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Dashed plumb lines connecting the 3 layers */}
      <line
        x1="180"
        y1="56"
        x2="180"
        y2="76"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <line
        x1="180"
        y1="108"
        x2="180"
        y2="120"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />

      {/* Bottom tier: Metadata Kegiatan (foundation slab with timeline ticks) */}
      <g stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="180,108 266,132 180,156 94,132" fill="#009FE3" />
        <polygon points="94,132 180,156 180,168 94,144" fill="#EBF8FE" />
        <polygon points="266,132 180,156 180,168 266,144" fill="#BAE6FD" />
        <line x1="128" y1="132" x2="232" y2="132" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="146" cy="132" r="2.8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.4" />
        <circle cx="180" cy="132" r="2.8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.4" />
        <circle cx="214" cy="132" r="2.8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.4" />
      </g>

      {/* Middle tier: Metadata Variabel (column deck) */}
      <g stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="180,68 244,86 180,104 116,86" fill="#22B8CF" />
        <polygon points="116,86 180,104 180,115 116,97" fill="#FFFFFF" />
        <polygon points="244,86 180,104 180,115 244,97" fill="#CFFAFE" />
        <line x1="150" y1="77" x2="212" y2="94" stroke="#0E1A2B" strokeWidth="1.4" />
        <line x1="134" y1="81" x2="196" y2="98" stroke="#0E1A2B" strokeWidth="1.4" />
        <line x1="166" y1="72" x2="228" y2="89" stroke="#0E1A2B" strokeWidth="1.4" />
      </g>

      {/* Top tier: Metadata Indikator (gauge crown) */}
      <g stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M144 52a36 36 0 0 1 72 0"
          fill="#FFFFFF"
        />
        <path
          d="M153 52a27 27 0 0 1 42-22"
          fill="none"
          stroke="#5869E8"
          strokeWidth="6"
        />
        <path
          d="M195 30a27 27 0 0 1 12 22"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="6"
        />
        <line x1="180" y1="52" x2="199" y2="33" stroke="#0E1A2B" strokeWidth="2.2" />
        <circle cx="180" cy="52" r="5" fill="#F59E0B" />
        <line x1="136" y1="52" x2="224" y2="52" stroke="#0E1A2B" strokeWidth="1.8" />
      </g>

      {/* Crisp callout labels */}
      <g stroke="#0E1A2B" strokeWidth="1.2" strokeLinecap="round">
        <line x1="226" y1="40" x2="262" y2="40" />
        <line x1="248" y1="88" x2="274" y2="88" />
        <line x1="90" y1="138" x2="66" y2="138" />
      </g>
      <text
        x="268"
        y="44"
        fill="#0E1A2B"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Indikator
      </text>
      <text
        x="280"
        y="92"
        fill="#0E1A2B"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Variabel
      </text>
      <text
        x="60"
        y="142"
        textAnchor="end"
        fill="#0E1A2B"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Kegiatan
      </text>
    </svg>
  );
}

export function Langkah62({ title, nextHref, nextLabel }: Langkah62Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, updateStep, clearStep] = useLessonStepPersistence("kelas-6-2", TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savingRef = useRef(false);

  // Shared dock toggle for Kenapa?
  const [whyOpen, setWhyOpen] = useState(false);

  // S1 state: 3-layer anatomy inspection
  const [activeLayer, setActiveLayer] = useState<MetadataKind | null>(null);
  const [inspectedLayers, setInspectedLayers] = useState<readonly MetadataKind[]>([]);

  // S2 state: tap-to-slot sort (6 questions, 2 per slot)
  const [placed, setPlaced] = useState<Partial<Record<string, MetadataKind>>>({});
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    SORT_QUESTIONS[0].id
  );
  const [missesByQuestion, setMissesByQuestion] = useState<Partial<Record<string, number>>>({});
  const [lastMissedPulse, setLastMissedPulse] = useState<{
    readonly id: string;
    readonly seq: number;
  } | null>(null);
  const [sortFeedback, setSortFeedback] = useState<IlaDockFeedback | null>(null);

  // S3 & S4 state: explicit_commit challenges
  const [s3State, setS3State] = useState<CommitScreenState>(INITIAL_COMMIT_STATE);
  const [s4State, setS4State] = useState<CommitScreenState>(INITIAL_COMMIT_STATE);

  const persistCompletion = useCallback(async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaveState("saving");
    try {
      await completeLangkah(6, 2);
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

  // S1 handler
  const handleInspectLayer = useCallback((kind: MetadataKind) => {
    setActiveLayer(kind);
    setWhyOpen(false);
    setInspectedLayers((prev) => (prev.includes(kind) ? prev : [...prev, kind]));
  }, []);

  // S2 handlers
  const handleSelectQuestion = useCallback((questionId: string) => {
    setSelectedQuestionId(questionId);
    setWhyOpen(false);
  }, []);

  const handleTapSlot = useCallback(
    (slot: MetadataKind) => {
      if (!selectedQuestionId) return;
      if (placed[selectedQuestionId] !== undefined) return;

      const prevMisses = missesByQuestion[selectedQuestionId] ?? 0;
      const result = evaluateSortAttempt(selectedQuestionId, slot, prevMisses);
      setWhyOpen(false);

      if (result.isCorrect) {
        const nextPlaced = { ...placed, [selectedQuestionId]: slot };
        setPlaced(nextPlaced);
        setSelectedQuestionId(getNextUnplacedQuestionId(nextPlaced));
        setLastMissedPulse(null);
        setSortFeedback({
          kind: "right",
          label: result.label,
          showWhy: result.showWhy,
          whyText: result.whyText,
        });
      } else {
        setMissesByQuestion((prev) => ({
          ...prev,
          [selectedQuestionId]: result.misses,
        }));
        setLastMissedPulse((prev) => ({
          id: selectedQuestionId,
          seq: (prev?.seq ?? 0) + 1,
        }));
        setSortFeedback({
          kind: "wrong",
          label: result.label,
          showWhy: result.showWhy,
          whyText: result.whyText,
        });
      }
    },
    [missesByQuestion, placed, selectedQuestionId]
  );

  // S3 & S4 shared explicit_commit handlers
  const handleCommitPrimary = useCallback(
    (
      challenge: CommitChallenge,
      current: CommitScreenState,
      setCurrent: (next: CommitScreenState) => void,
      onAdvance: () => void
    ) => {
      if (current.solved) {
        onAdvance();
        return;
      }

      if (current.locked) {
        setWhyOpen(false);
        setCurrent({
          ...current,
          selected: null,
          locked: false,
          feedback: null,
        });
        return;
      }

      if (!current.selected) return;

      const result = evaluateCommitChoice(challenge, current.selected, current.attempts);
      setWhyOpen(false);
      setCurrent({
        ...current,
        attempts: result.attempts,
        locked: true,
        solved: result.isCorrect,
        feedback: {
          kind: result.isCorrect ? "right" : "wrong",
          label: result.label,
          showWhy: result.showWhy,
          whyText: result.whyText,
        },
      });
    },
    []
  );

  const handleBack = useCallback(() => {
    if (step <= 0) return;
    setWhyOpen(false);
    updateStep(step - 1);
  }, [step, updateStep]);

  const handleAdvanceStep = useCallback(
    (targetStep: number) => {
      setWhyOpen(false);
      updateStep(targetStep);
    },
    [updateStep]
  );

  const handleFinishLesson = useCallback(() => {
    setWhyOpen(false);
    clearStep();
    setIsCompleteView(true);
    void persistCompletion();
  }, [clearStep, persistCompletion]);

  const handleReplay = useCallback(() => {
    setIsCompleteView(false);
    setSaveState("idle");
    setWhyOpen(false);
    setActiveLayer(null);
    setInspectedLayers([]);
    setPlaced({});
    setSelectedQuestionId(SORT_QUESTIONS[0].id);
    setMissesByQuestion({});
    setLastMissedPulse(null);
    setSortFeedback(null);
    setS3State(INITIAL_COMMIT_STATE);
    setS4State(INITIAL_COMMIT_STATE);
    clearStep();
  }, [clearStep]);

  // Derived screen configuration
  const allLayersOpened = hasInspectedAllLayers(inspectedLayers);
  const sortDone = isSortComplete(placed);
  const activeLayerData = activeLayer
    ? ANATOMY_LAYERS.find((layer) => layer.kind === activeLayer) ?? null
    : null;
  const activeLayerMeta = activeLayer
    ? METADATA_KINDS.find((kind) => kind.id === activeLayer) ?? null
    : null;
  const unplacedQuestions = SORT_QUESTIONS.filter((question) => placed[question.id] === undefined);

  let prompt = "";
  let subprompt: string | undefined;
  let wide = false;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => undefined;

  if (!isCompleteView) {
    if (step === 0) {
      prompt = "Buka tiga lapisan keterangan pada laporan imunisasi ini.";
      subprompt = "Ketuk setiap lapisan untuk melihat apa yang didokumentasikan.";
      if (inspectedLayers.length > 0 && !allLayersOpened) {
        feedback = {
          kind: "info",
          label: `${inspectedLayers.length} dari 3 lapisan dibuka. Buka lapisan lainnya.`,
        };
      } else if (allLayersOpened) {
        feedback = {
          kind: "right",
          label: "Semua lapisan sudah dibuka.",
          showWhy: true,
          whyText:
            "Satu laporan statistik membutuhkan tiga jenis keterangan yang berbeda sesuai lapisan yang dijelaskan.",
        };
      }
      primaryLabel = "Lanjut";
      primaryDisabled = !allLayersOpened;
      onPrimary = () => handleAdvanceStep(1);
    } else if (step === 1) {
      prompt = "Masukkan setiap pertanyaan ke jenis metadata yang tepat.";
      subprompt = "Pilih satu pertanyaan, lalu ketuk kotak tujuannya.";
      wide = true;
      feedback = sortFeedback;
      primaryLabel = "Lanjut";
      primaryDisabled = !sortDone;
      onPrimary = () => handleAdvanceStep(2);
    } else if (step === 2) {
      prompt = S3_CASE.prompt;
      subprompt = S3_CASE.subprompt;
      feedback = s3State.feedback;
      primaryLabel = s3State.solved
        ? "Lanjut"
        : s3State.locked
          ? "Coba lagi"
          : "Periksa";
      primaryDisabled = !s3State.solved && !s3State.locked && s3State.selected === null;
      onPrimary = () =>
        handleCommitPrimary(S3_CASE, s3State, setS3State, () => handleAdvanceStep(3));
    } else {
      prompt = S4_CASE.prompt;
      subprompt = S4_CASE.subprompt;
      feedback = s4State.feedback;
      primaryLabel = s4State.solved
        ? "Lanjut"
        : s4State.locked
          ? "Coba lagi"
          : "Periksa";
      primaryDisabled = !s4State.solved && !s4State.locked && s4State.selected === null;
      onPrimary = () => handleCommitPrimary(S4_CASE, s4State, setS4State, handleFinishLesson);
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="6.2"
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={!isCompleteView && step > 0}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={feedback?.showWhy ? handleToggleWhy : undefined}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={LESSON_SUMMARY.conceptTitle}
          visual={<MetadataTriadIllustration />}
          ruleText={LESSON_SUMMARY.ruleText}
          conceptNote={LESSON_SUMMARY.conceptNote}
          saveState={saveState}
          onRetrySave={() => void persistCompletion()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : step === 0 ? (
        <section className="l62-anatomy" aria-label="Anatomi tiga lapisan laporan imunisasi">
          <div className="l62-layer-stack">
            {ANATOMY_LAYERS.map((layer, idx) => {
              const isActive = activeLayer === layer.kind;
              const isSeen = inspectedLayers.includes(layer.kind);
              const classes = [
                "l62-layer-btn",
                isActive ? "l62-layer-btn--active" : "",
                isSeen ? "l62-layer-btn--seen" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <motion.button
                  key={layer.kind}
                  type="button"
                  className={classes}
                  aria-pressed={isActive}
                  onClick={() => handleInspectLayer(layer.kind)}
                  whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  <span className="l62-layer-index" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span className="l62-layer-body">
                    <span className="l62-layer-title">{layer.layerTitle}</span>
                    <span className="l62-layer-meta">{layer.sampleLabel}</span>
                  </span>
                  <span
                    className={`l62-layer-value ${
                      layer.kind === "indikator" ? "l62-layer-value--big" : ""
                    }`}
                  >
                    {layer.sampleValue}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeLayerData && activeLayerMeta ? (
              <motion.div
                key={activeLayerData.kind}
                className="l62-readout"
                role="region"
                aria-label={activeLayerMeta.label}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                <div className="l62-readout-head">
                  <h2 className="l62-readout-title">{activeLayerMeta.label}</h2>
                  <span className="l62-readout-ref">{activeLayerMeta.tableRef}</span>
                </div>
                <p className="l62-readout-text">{activeLayerData.detailSentence}</p>
                <ul className="l62-attr-list">
                  {activeLayerData.attributes.map((attr) => (
                    <li key={attr} className="l62-attr-item">
                      {attr}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <p className="l62-footnote">Angka contoh untuk ilustrasi laporan.</p>
        </section>
      ) : step === 1 ? (
        <section className="l62-sort-board" aria-label="Pengelompokan enam pertanyaan OPD">
          {unplacedQuestions.length > 0 ? (
            <div className="l62-queue" role="group" aria-label="Pertanyaan belum ditempatkan">
              {unplacedQuestions.map((question) => {
                const isSelected = selectedQuestionId === question.id;
                const isMissed =
                  lastMissedPulse?.id === question.id && (missesByQuestion[question.id] ?? 0) > 0;
                const classes = [
                  "l62-question-tile",
                  isSelected ? "l62-question-tile--selected" : "",
                  isMissed ? "l62-question-tile--missed" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <motion.button
                    key={
                      isMissed && lastMissedPulse
                        ? `${question.id}-${lastMissedPulse.seq}`
                        : question.id
                    }
                    type="button"
                    className={classes}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectQuestion(question.id)}
                    initial={
                      isMissed && !prefersReduced
                        ? { x: -8, opacity: 0.85 }
                        : false
                    }
                    animate={{ x: 0, opacity: 1 }}
                    transition={resolveMotionTransition("fastEase", prefersReduced)}
                  >
                    {question.text}
                  </motion.button>
                );
              })}
            </div>
          ) : null}

          <div className="l62-slots">
            {METADATA_KINDS.map((kind) => {
              const itemsInSlot = SORT_QUESTIONS.filter(
                (question) => placed[question.id] === kind.id
              );
              const count = countPlacedInSlot(placed, kind.id);
              const isFull = count >= 2;

              return (
                <button
                  key={kind.id}
                  type="button"
                  className="l62-slot"
                  disabled={isFull || selectedQuestionId === null}
                  onClick={() => handleTapSlot(kind.id)}
                  aria-label={`${kind.label}, ${count} dari 2 pertanyaan`}
                >
                  <span className="l62-slot-head">
                    <span className="l62-slot-title">{kind.label}</span>
                    <span className="l62-slot-count">{count}/2</span>
                  </span>
                  <span className="l62-slot-desc">{kind.summary}</span>

                  {itemsInSlot.length > 0 ? (
                    <span className="l62-slot-items">
                      {itemsInSlot.map((item) => (
                        <motion.span
                          key={item.id}
                          className="l62-placed-item"
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={resolveMotionTransition("springSnappy", prefersReduced)}
                        >
                          {item.text}
                        </motion.span>
                      ))}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>
      ) : step === 2 ? (
        <section className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="l62-slip" aria-label="Pesan permintaan dari Walidata">
            <div className="l62-slip-row">
              <span className="l62-slip-key">Pengirim</span>
              <span className="l62-slip-val">Walidata Kabupaten Solok Selatan</span>
            </div>
            <div className="l62-slip-row">
              <span className="l62-slip-key">Permintaan</span>
              <span className="l62-slip-val">
                Mohon kirimkan rumus penghitungan, satuan, variabel pembangun, dan cara membaca
                Angka Partisipasi Kasar SD.
              </span>
            </div>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilihan jenis metadata"
          >
            {S3_CASE.options.map((option) => {
              const isSelected = s3State.selected === option.id;
              const isRight = s3State.solved && isSelected;
              const isWrong = s3State.locked && !s3State.solved && isSelected;
              const classes = [
                "ila-choice-card",
                isRight
                  ? "ila-choice-card--right"
                  : isWrong
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={s3State.locked || s3State.solved}
                  className={classes}
                  onClick={() => setS3State((prev) => ({ ...prev, selected: option.id }))}
                >
                  <span className="l62-option-title">{option.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th>nik</th>
                    <th>kecamatan</th>
                    <th className="l62-col-focus">status_bantuan</th>
                  </tr>
                </thead>
                <tbody>
                  {S4_SAMPLE_ROWS.map((row) => (
                    <tr key={row.nik}>
                      <td className="ila-metric">{row.nik}</td>
                      <td>{row.kecamatan}</td>
                      <td className="l62-col-focus">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="l62-footnote">Isian contoh tabel penerima bantuan Dinas Sosial.</p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilihan jenis metadata"
          >
            {S4_CASE.options.map((option) => {
              const isSelected = s4State.selected === option.id;
              const isRight = s4State.solved && isSelected;
              const isWrong = s4State.locked && !s4State.solved && isSelected;
              const classes = [
                "ila-choice-card",
                isRight
                  ? "ila-choice-card--right"
                  : isWrong
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={s4State.locked || s4State.solved}
                  className={classes}
                  onClick={() => setS4State((prev) => ({ ...prev, selected: option.id }))}
                >
                  <span className="l62-option-title">{option.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </IlaShell>
  );
}
