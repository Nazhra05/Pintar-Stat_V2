"use client";

import { useCallback, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  type IlaDockFeedback,
  useLessonStepPersistence,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  BARE_TABLE_ROWS,
  BARE_TABLE_TITLE,
  S1_HOTSPOTS,
  S2_QUESTION,
  S3_CHIPS,
  S3_VALID_CHIP_COUNT,
  S4_QUESTION,
  S4_ROAD_ROWS,
  SUMMARY_CONTENT,
  TOTAL_STEPS,
  attachMetadataChip,
  checkExplicitOption,
  computeBareTableTotals,
  createInitialCommitState,
  inspectHotspot,
  retryExplicitOption,
  selectExplicitOption,
  type ExplicitCommitState,
  type HotspotId,
  type MetadataChipId,
  type StepFeedback,
} from "@/domain/learning/kelas-6-1";
import { seededRandom, shuffled } from "@/domain/learning/practice-queue";
import "./langkah-6-1.css";

type SaveState = "idle" | "saving" | "saved" | "error";

interface ScreenSpec {
  readonly prompt: string;
  readonly subprompt: string;
}

const S1_SCREEN: ScreenSpec = {
  prompt: "Ketuk 4 tanda tanya pada tabel warisan ini untuk melihat bagian yang hilang.",
  subprompt:
    "Pegawai lama sudah pindah tugas dan hanya meninggalkan berkas rekap_2026_final.xlsx tanpa catatan.",
};

const S3_SCREEN: ScreenSpec = {
  prompt: "Pasangkan 4 keterangan yang tepat untuk menghilangkan tanda tanya pada tabel.",
  subprompt:
    "Ketuk keterangan yang benar-benar membantu pembaca memahami isi angka.",
};

function FileSheetIcon() {
  return (
    <svg
      className="l61-file-icon"
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 2.5h6.5L15.5 6.5V17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M11 2.5V7h4.5M7 11h6M7 14h4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckMarkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Bespoke editorial flat-vector artwork for Metadata Statistik:
 * an angled data sheet illuminated by a floating magnifying lens and
 * tethered structured tag ribbons resolving "?" cells into clear bars.
 */
function MetadataIllustration() {
  return (
    <svg
      className="l61-summary-svg"
      viewBox="0 0 380 156"
      fill="none"
      role="img"
      aria-label="Ilustrasi tabel data yang dilengkapi label periode, definisi, dan satuan melalui kaca pembesar"
    >
      {/* Subtle geometric ground line and orbital accents */}
      <line x1="28" y1="142" x2="352" y2="142" stroke="#DCE5EE" strokeWidth="2" strokeLinecap="round" />
      <circle cx="336" cy="30" r="6" fill="#F59E0B" />
      <circle cx="52" cy="116" r="4" fill="#22B8CF" />
      <path d="M318 118l4-8 4 8" stroke="#009FE3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Offset backing sheet for crisp 2.5D depth */}
      <rect
        x="130"
        y="34"
        width="168"
        height="102"
        rx="12"
        fill="#DCE5EE"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
        transform="rotate(-3 214 85)"
      />

      {/* Main tilted spreadsheet artifact */}
      <g transform="rotate(-3 206 79)">
        <rect
          x="122"
          y="26"
          width="168"
          height="102"
          rx="12"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M122 48h168"
          stroke="#0E1A2B"
          strokeWidth="1.7"
        />
        <rect x="123" y="27" width="166" height="20" rx="10" fill="#EBF8FE" />
        <line x1="178" y1="48" x2="178" y2="128" stroke="#DCE5EE" strokeWidth="1.5" />
        <line x1="234" y1="48" x2="234" y2="128" stroke="#DCE5EE" strokeWidth="1.5" />
        <line x1="122" y1="74" x2="290" y2="74" stroke="#EEF3F8" strokeWidth="1.5" />
        <line x1="122" y1="100" x2="290" y2="100" stroke="#EEF3F8" strokeWidth="1.5" />

        {/* Header bars */}
        <rect x="134" y="34" width="38" height="6" rx="3" fill="#009FE3" />
        <rect x="184" y="34" width="24" height="6" rx="3" fill="#22B8CF" />
        <rect x="242" y="34" width="28" height="6" rx="3" fill="#F59E0B" />

        {/* Table rows: left muted ink, right illuminated */}
        <rect x="134" y="58" width="34" height="7" rx="3.5" fill="#DCE5EE" />
        <rect x="134" y="84" width="28" height="7" rx="3.5" fill="#DCE5EE" />
        <rect x="134" y="110" width="36" height="7" rx="3.5" fill="#DCE5EE" />

        {/* Illuminated cells */}
        <rect x="190" y="58" width="32" height="7" rx="3.5" fill="#009FE3" />
        <rect x="190" y="84" width="26" height="7" rx="3.5" fill="#22B8CF" />
        <rect x="190" y="110" width="30" height="7" rx="3.5" fill="#009FE3" />
        <rect x="246" y="58" width="30" height="7" rx="3.5" fill="#BAE6FD" />
        <rect x="246" y="84" width="22" height="7" rx="3.5" fill="#FDE68A" />
        <rect x="246" y="110" width="28" height="7" rx="3.5" fill="#BAE6FD" />
      </g>

      {/* Dashed callout tethers from structured ribbons to the sheet */}
      <path d="M106 42h24" stroke="#009FE3" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
      <path d="M98 79h26" stroke="#22B8CF" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
      <path d="M112 114h16" stroke="#F59E0B" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />

      {/* Left floating metadata tag ribbons */}
      <g>
        <rect x="26" y="28" width="82" height="28" rx="9" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="40" cy="42" r="4.5" fill="#FFFFFF" />
        <rect x="51" y="39" width="44" height="6" rx="3" fill="#FFFFFF" />
      </g>
      <g>
        <rect x="18" y="65" width="82" height="28" rx="9" fill="#22B8CF" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="32" cy="79" r="4.5" fill="#FFFFFF" />
        <rect x="43" y="76" width="44" height="6" rx="3" fill="#FFFFFF" />
      </g>
      <g>
        <rect x="34" y="100" width="78" height="28" rx="9" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="48" cy="114" r="4.5" fill="#F59E0B" />
        <rect x="59" y="111" width="40" height="6" rx="3" fill="#0E1A2B" />
      </g>

      {/* Floating magnifying lens resolving "?" into clarity */}
      <g>
        <path
          d="M312 103l28 24"
          stroke="#0E1A2B"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M312 103l28 24"
          stroke="#0073A8"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="288" cy="80" r="31" fill="#EBF8FE" stroke="#0E1A2B" strokeWidth="2.4" />
        <circle cx="288" cy="80" r="24" fill="#FFFFFF" stroke="#009FE3" strokeWidth="1.8" />
        {/* Structured check + lines inside lens */}
        <path
          d="M277 80l7 7 15-15"
          stroke="#10B981"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="274" y1="67" x2="281" y2="63" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Resolved amber spark near top-right of table */}
      <circle cx="258" cy="30" r="8.5" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.6" />
      <path d="M258 26.2v4.6" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="258" cy="34.2" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

function toDockFeedback(feedback: StepFeedback | null): IlaDockFeedback | null {
  if (!feedback) return null;
  return {
    kind: feedback.kind,
    label: feedback.label,
    showWhy: feedback.showWhy,
    whyText: feedback.whyText,
  };
}

export function Langkah61({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-6-1", TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [whyOpen, setWhyOpen] = useState(false);

  // S1 state (direct_instant hotspot inspection)
  const [s1Inspected, setS1Inspected] = useState<HotspotId[]>([]);
  const [s1ActiveId, setS1ActiveId] = useState<HotspotId | null>(null);
  const [s1Feedback, setS1Feedback] = useState<StepFeedback | null>(null);

  // S2 state (explicit_commit perspective check)
  const [s2State, setS2State] = useState<ExplicitCommitState>(createInitialCommitState);
  const [s2Feedback, setS2Feedback] = useState<StepFeedback | null>(null);

  // S3 state (direct_instant metadata attachment toy)
  const [s3Attached, setS3Attached] = useState<HotspotId[]>([]);
  const [s3DistractorMisses, setS3DistractorMisses] = useState(0);
  const [s3Feedback, setS3Feedback] = useState<StepFeedback | null>(null);
  const [s3DistractorGliding, setS3DistractorGliding] = useState(false);

  // S4 state (explicit_commit transfer check)
  const [s4State, setS4State] = useState<ExplicitCommitState>(createInitialCommitState);
  const [s4Feedback, setS4Feedback] = useState<StepFeedback | null>(null);

  const totals = useMemo(() => computeBareTableTotals(BARE_TABLE_ROWS), []);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const s2Options = useMemo(() => shuffled(S2_QUESTION.options, seededRandom(6102 + shuffleSeed)), [shuffleSeed]);
  const s4Options = useMemo(() => shuffled(S4_QUESTION.options, seededRandom(6104 + shuffleSeed)), [shuffleSeed]);
  const s1AllInspected = s1Inspected.length === S1_HOTSPOTS.length;
  const s3Complete = s3Attached.length === S3_VALID_CHIP_COUNT;

  const saveCompletion = useCallback(async () => {
    setSaveState("saving");
    try {
      await completeLangkah(6, 1);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  const handleInspectHotspot = (hotspotId: HotspotId) => {
    const result = inspectHotspot(s1Inspected, hotspotId);
    setS1Inspected(result.inspectedIds);
    setS1ActiveId(hotspotId);
    setS1Feedback(result.feedback);
    setWhyOpen(false);
  };

  const handleAttachChip = (chipId: MetadataChipId) => {
    const result = attachMetadataChip(s3Attached, s3DistractorMisses, chipId);
    setS3Attached(result.attachedIds);
    setS3DistractorMisses(result.distractorMissCount);
    setS3Feedback(result.feedback);
    setWhyOpen(false);
    if (!result.isValid) {
      setS3DistractorGliding(true);
    }
  };

  const handleBack = () => {
    if (step <= 0) return;
    setWhyOpen(false);
    setStep(step - 1);
  };

  const handleReplay = () => {
    setIsCompleteView(false);
    setSaveState("idle");
    setWhyOpen(false);
    setS1Inspected([]);
    setS1ActiveId(null);
    setS1Feedback(null);
    setS2State(createInitialCommitState());
    setS2Feedback(null);
    setS3Attached([]);
    setS3DistractorMisses(0);
    setS3Feedback(null);
    setS3DistractorGliding(false);
    setS4State(createInitialCommitState());
    setS4Feedback(null);
    setShuffleSeed((seed) => seed + 1);
    clearStep();
  };

  // Derive active prompt, feedback, and primary CTA per screen
  let screenPrompt = "";
  let screenSubprompt = "";
  let activeFeedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: () => void = () => {};

  if (step === 0) {
    screenPrompt = S1_SCREEN.prompt;
    screenSubprompt = S1_SCREEN.subprompt;
    activeFeedback = toDockFeedback(s1Feedback);
    primaryLabel = "Lanjut";
    primaryDisabled = !s1AllInspected;
    onPrimary = () => {
      setWhyOpen(false);
      setStep(1);
    };
  } else if (step === 1) {
    screenPrompt = S2_QUESTION.prompt;
    screenSubprompt = S2_QUESTION.subprompt;
    activeFeedback = toDockFeedback(s2Feedback);
    if (s2State.status === "wrong") {
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      onPrimary = () => {
        setS2State(retryExplicitOption(s2State));
        setS2Feedback(null);
        setWhyOpen(false);
      };
    } else if (s2State.status === "right") {
      primaryLabel = "Lanjut";
      primaryDisabled = false;
      onPrimary = () => {
        setWhyOpen(false);
        setStep(2);
      };
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = s2State.selectedId === null;
      onPrimary = () => {
        const result = checkExplicitOption(s2State, S2_QUESTION);
        setS2State(result.state);
        setS2Feedback(result.feedback);
        setWhyOpen(false);
      };
    }
  } else if (step === 2) {
    screenPrompt = S3_SCREEN.prompt;
    screenSubprompt = S3_SCREEN.subprompt;
    activeFeedback = toDockFeedback(s3Feedback);
    primaryLabel = "Lanjut";
    primaryDisabled = !s3Complete;
    onPrimary = () => {
      setWhyOpen(false);
      setStep(3);
    };
  } else {
    screenPrompt = S4_QUESTION.prompt;
    screenSubprompt = S4_QUESTION.subprompt;
    activeFeedback = toDockFeedback(s4Feedback);
    if (s4State.status === "wrong") {
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      onPrimary = () => {
        setS4State(retryExplicitOption(s4State));
        setS4Feedback(null);
        setWhyOpen(false);
      };
    } else if (s4State.status === "right") {
      primaryLabel = "Lihat ringkasan";
      primaryDisabled = false;
      onPrimary = () => {
        setWhyOpen(false);
        setIsCompleteView(true);
        clearStep();
        void saveCompletion();
      };
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = s4State.selectedId === null;
      onPrimary = () => {
        const result = checkExplicitOption(s4State, S4_QUESTION);
        setS4State(result.state);
        setS4Feedback(result.feedback);
        setWhyOpen(false);
      };
    }
  }

  const slotChip = (slot: HotspotId) =>
    s3Attached.includes(slot) ? S3_CHIPS.find((c) => c.targetSlot === slot) ?? null : null;

  const isInspected = (id: HotspotId) => s1Inspected.includes(id);

  return (
    <IlaShell
      title={title}
      stepId="6.1"
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={screenPrompt}
      subprompt={screenSubprompt}
      canGoBack={step > 0}
      onBack={handleBack}
      feedback={activeFeedback}
      whyOpen={whyOpen}
      onToggleWhy={() => setWhyOpen((open) => !open)}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<MetadataIllustration />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={SUMMARY_CONTENT.conceptNote}
          saveState={saveState}
          onRetrySave={() => {
            void saveCompletion();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!isCompleteView && step === 0 ? (
        <>
          <div className="l61-sheet">
            <div className="l61-sheet-bar">
              <span className="l61-file-name">
                <FileSheetIcon />
                {BARE_TABLE_TITLE}
              </span>
              <button
                type="button"
                className={`l61-hotspot ${isInspected("periode") ? "l61-hotspot--done" : ""} ${s1ActiveId === "periode" ? "l61-hotspot--active" : ""}`}
                aria-pressed={isInspected("periode")}
                onClick={() => handleInspectHotspot("periode")}
              >
                <span className="l61-hotspot-q" aria-hidden="true">
                  {isInspected("periode") ? <CheckMarkIcon /> : "?"}
                </span>
                <span>Periode</span>
              </button>
            </div>

            <div className="l61-table-scroll">
              <table className="l61-table">
                <thead>
                  <tr>
                    <th scope="col">Wilayah</th>
                    <th scope="col" className="l61-num">
                      <span className="l61-col-header">
                        <span>A</span>
                        <button
                          type="button"
                          className={`l61-hotspot ${isInspected("kolomA") ? "l61-hotspot--done" : ""} ${s1ActiveId === "kolomA" ? "l61-hotspot--active" : ""}`}
                          aria-label="Periksa arti kolom A"
                          aria-pressed={isInspected("kolomA")}
                          onClick={() => handleInspectHotspot("kolomA")}
                        >
                          <span className="l61-hotspot-q" aria-hidden="true">
                            {isInspected("kolomA") ? <CheckMarkIcon /> : "?"}
                          </span>
                          <span>Arti A</span>
                        </button>
                      </span>
                    </th>
                    <th scope="col" className="l61-num">
                      <span className="l61-col-header">
                        <span>B</span>
                        <button
                          type="button"
                          className={`l61-hotspot ${isInspected("kolomB") ? "l61-hotspot--done" : ""} ${s1ActiveId === "kolomB" ? "l61-hotspot--active" : ""}`}
                          aria-label="Periksa arti kolom B"
                          aria-pressed={isInspected("kolomB")}
                          onClick={() => handleInspectHotspot("kolomB")}
                        >
                          <span className="l61-hotspot-q" aria-hidden="true">
                            {isInspected("kolomB") ? <CheckMarkIcon /> : "?"}
                          </span>
                          <span>Arti B</span>
                        </button>
                      </span>
                    </th>
                    <th scope="col" className="l61-num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {BARE_TABLE_ROWS.map((row) => (
                    <tr key={row.wilayah}>
                      <td>{row.wilayah}</td>
                      <td className="l61-num">{row.a}</td>
                      <td className="l61-num">{row.b}</td>
                      <td className="l61-num">{row.total}</td>
                    </tr>
                  ))}
                  <tr className="l61-sum-row">
                    <td>Total</td>
                    <td className="l61-num">{totals.totalA}</td>
                    <td className="l61-num">{totals.totalB}</td>
                    <td className="l61-num">{totals.totalAll}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="l61-sheet-footer">
              <span className="l61-footer-note">Angka contoh Kecamatan di Solok Selatan</span>
              <button
                type="button"
                className={`l61-hotspot ${isInspected("satuanSumber") ? "l61-hotspot--done" : ""} ${s1ActiveId === "satuanSumber" ? "l61-hotspot--active" : ""}`}
                aria-pressed={isInspected("satuanSumber")}
                onClick={() => handleInspectHotspot("satuanSumber")}
              >
                <span className="l61-hotspot-q" aria-hidden="true">
                  {isInspected("satuanSumber") ? <CheckMarkIcon /> : "?"}
                </span>
                <span>Satuan / Sumber</span>
              </button>
            </div>
          </div>

          {s1Inspected.length > 0 ? (
            <div className="l61-gap-list" aria-live="polite">
              {S1_HOTSPOTS.filter((item) => s1Inspected.includes(item.id)).map((item) => (
                <motion.div
                  key={item.id}
                  className="l61-gap-item"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  <span className="l61-gap-label">{item.label}</span>
                  <span>{item.missingQuestion}</span>
                </motion.div>
              ))}
            </div>
          ) : null}
        </>
      ) : null}

      {!isCompleteView && step === 1 ? (
        <>
          <div className="l61-sheet">
            <div className="l61-sheet-bar">
              <span className="l61-file-name">
                <FileSheetIcon />
                {BARE_TABLE_TITLE}
              </span>
              <span className="l61-footer-note">Tanpa catatan penjelas</span>
            </div>
            <div className="l61-table-scroll">
              <table className="l61-table">
                <thead>
                  <tr>
                    <th scope="col">Wilayah</th>
                    <th scope="col" className="l61-num">A</th>
                    <th scope="col" className="l61-num">B</th>
                    <th scope="col" className="l61-num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {BARE_TABLE_ROWS.map((row) => (
                    <tr key={row.wilayah}>
                      <td>{row.wilayah}</td>
                      <td className="l61-num">{row.a}</td>
                      <td className="l61-num">{row.b}</td>
                      <td className="l61-num">{row.total}</td>
                    </tr>
                  ))}
                  <tr className="l61-sum-row">
                    <td>Total</td>
                    <td className="l61-num">{totals.totalA}</td>
                    <td className="l61-num">{totals.totalB}</td>
                    <td className="l61-num">{totals.totalAll}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="ila-choice-list" role="radiogroup" aria-label={S2_QUESTION.prompt}>
            {s2Options.map((option) => {
              const isSelected = s2State.selectedId === option.id;
              const toneClass =
                isSelected && s2State.status === "right"
                  ? "ila-choice-card--right"
                  : isSelected && s2State.status === "wrong"
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "";
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={s2State.locked}
                  className={`ila-choice-card ${toneClass}`}
                  onClick={() => {
                    setS2State(selectExplicitOption(s2State, option.id));
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {!isCompleteView && step === 2 ? (
        <>
          <div className="l61-clarity">
            <div className="l61-clarity-head">
              <span>Kejelasan tabel</span>
              <span className="l61-clarity-count">
                {s3Attached.length}/{S3_VALID_CHIP_COUNT}
              </span>
            </div>
            <div
              className="l61-clarity-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={S3_VALID_CHIP_COUNT}
              aria-valuenow={s3Attached.length}
              aria-label={`Kejelasan tabel ${s3Attached.length} dari ${S3_VALID_CHIP_COUNT}`}
            >
              <motion.div
                className="l61-clarity-fill"
                initial={false}
                animate={{ scaleX: s3Attached.length / S3_VALID_CHIP_COUNT }}
                transition={resolveMotionTransition("springLayout", prefersReduced)}
              />
            </div>
          </div>

          <div className="l61-sheet">
            <div className="l61-sheet-bar">
              <span className="l61-file-name">
                <FileSheetIcon />
                {BARE_TABLE_TITLE}
              </span>
              <motion.span
                key={`slot-periode-${slotChip("periode") ? "filled" : "empty"}`}
                className={`l61-slot ${slotChip("periode") ? "l61-slot--filled" : ""}`}
                initial={prefersReduced ? { opacity: 0.8 } : { scale: 0.94, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                {slotChip("periode") ? (
                  <>
                    <CheckMarkIcon />
                    <span>{slotChip("periode")?.value}</span>
                  </>
                ) : (
                  <span>? Periode</span>
                )}
              </motion.span>
            </div>

            <div className="l61-table-scroll">
              <table className="l61-table">
                <thead>
                  <tr>
                    <th scope="col">Wilayah</th>
                    <th scope="col" className="l61-num">
                      <span className="l61-col-header">
                        <span>A</span>
                        <motion.span
                          key={`slot-kolomA-${slotChip("kolomA") ? "filled" : "empty"}`}
                          className={`l61-slot ${slotChip("kolomA") ? "l61-slot--filled" : ""}`}
                          initial={prefersReduced ? { opacity: 0.8 } : { scale: 0.94, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={resolveMotionTransition("springSnappy", prefersReduced)}
                        >
                          {slotChip("kolomA") ? (
                            <>
                              <CheckMarkIcon />
                              <span>{slotChip("kolomA")?.value}</span>
                            </>
                          ) : (
                            <span>? Arti A</span>
                          )}
                        </motion.span>
                      </span>
                    </th>
                    <th scope="col" className="l61-num">
                      <span className="l61-col-header">
                        <span>B</span>
                        <motion.span
                          key={`slot-kolomB-${slotChip("kolomB") ? "filled" : "empty"}`}
                          className={`l61-slot ${slotChip("kolomB") ? "l61-slot--filled" : ""}`}
                          initial={prefersReduced ? { opacity: 0.8 } : { scale: 0.94, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={resolveMotionTransition("springSnappy", prefersReduced)}
                        >
                          {slotChip("kolomB") ? (
                            <>
                              <CheckMarkIcon />
                              <span>{slotChip("kolomB")?.value}</span>
                            </>
                          ) : (
                            <span>? Arti B</span>
                          )}
                        </motion.span>
                      </span>
                    </th>
                    <th scope="col" className="l61-num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {BARE_TABLE_ROWS.map((row) => (
                    <tr key={row.wilayah}>
                      <td>{row.wilayah}</td>
                      <td className="l61-num">{row.a}</td>
                      <td className="l61-num">{row.b}</td>
                      <td className="l61-num">{row.total}</td>
                    </tr>
                  ))}
                  <tr className="l61-sum-row">
                    <td>Total</td>
                    <td className="l61-num">{totals.totalA}</td>
                    <td className="l61-num">{totals.totalB}</td>
                    <td className="l61-num">{totals.totalAll}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="l61-sheet-footer">
              <span className="l61-footer-note">Angka contoh Kecamatan di Solok Selatan</span>
              <motion.span
                key={`slot-sumber-${slotChip("satuanSumber") ? "filled" : "empty"}`}
                className={`l61-slot ${slotChip("satuanSumber") ? "l61-slot--filled" : ""}`}
                initial={prefersReduced ? { opacity: 0.8 } : { scale: 0.94, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                {slotChip("satuanSumber") ? (
                  <>
                    <CheckMarkIcon />
                    <span>{slotChip("satuanSumber")?.value}</span>
                  </>
                ) : (
                  <span>? Satuan / Sumber</span>
                )}
              </motion.span>
            </div>
          </div>

          <div className="l61-chip-grid" aria-label="Pilihan keterangan tabel">
            {S3_CHIPS.map((chip) => {
              const isAttached = chip.targetSlot !== null && s3Attached.includes(chip.targetSlot);
              const isDistractorMissed = chip.targetSlot === null && s3DistractorMisses > 0;
              return (
                <motion.button
                  key={chip.id}
                  type="button"
                  disabled={isAttached}
                  aria-pressed={isAttached}
                  className={`l61-chip ${isAttached ? "l61-chip--attached" : ""} ${isDistractorMissed ? "l61-chip--distractor-miss" : ""}`}
                  animate={
                    chip.targetSlot === null && s3DistractorGliding && !prefersReduced
                      ? { x: [0, -7, 5, -3, 0] }
                      : { x: 0 }
                  }
                  transition={
                    chip.targetSlot === null && s3DistractorGliding && !prefersReduced
                      ? { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
                      : resolveMotionTransition("springSnappy", prefersReduced)
                  }
                  onAnimationComplete={() => {
                    if (chip.targetSlot === null && s3DistractorGliding) {
                      setS3DistractorGliding(false);
                    }
                  }}
                  onClick={() => handleAttachChip(chip.id)}
                >
                  <span className="l61-chip-title">{chip.label}</span>
                  <span className="l61-chip-value">
                    {isAttached ? `${chip.value} (terpasang)` : chip.value}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </>
      ) : null}

      {!isCompleteView && step === 3 ? (
        <>
          <div className="l61-sheet">
            <div className="l61-sheet-bar">
              <span className="l61-file-name">
                <FileSheetIcon />
                data_jalan_pupr.xlsx
              </span>
              <span className="l61-footer-note">
                Tahun survei: <span className="l61-missing-mark" aria-label="tidak diketahui">?</span>
              </span>
            </div>
            <div className="l61-table-scroll">
              <table className="l61-table">
                <thead>
                  <tr>
                    <th scope="col">Ruas Jalan</th>
                    <th scope="col" className="l61-num">
                      <span className="l61-col-header">
                        <span>Panjang</span>
                        <span className="l61-missing-mark" aria-label="satuan tidak diketahui">?</span>
                      </span>
                    </th>
                    <th scope="col">Kondisi</th>
                  </tr>
                </thead>
                <tbody>
                  {S4_ROAD_ROWS.map((row) => (
                    <tr key={row.ruas}>
                      <td>{row.ruas}</td>
                      <td className="l61-num">{row.panjang}</td>
                      <td>{row.kondisi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="l61-sheet-footer">
              <span className="l61-footer-note">Angka contoh Dinas PUPR Solok Selatan</span>
            </div>
          </div>

          <div className="ila-choice-list" role="radiogroup" aria-label={S4_QUESTION.prompt}>
            {s4Options.map((option) => {
              const isSelected = s4State.selectedId === option.id;
              const toneClass =
                isSelected && s4State.status === "right"
                  ? "ila-choice-card--right"
                  : isSelected && s4State.status === "wrong"
                    ? "ila-choice-card--wrong"
                    : isSelected
                      ? "ila-choice-card--selected"
                      : "";
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={s4State.locked}
                  className={`ila-choice-card ${toneClass}`}
                  onClick={() => {
                    setS4State(selectExplicitOption(s4State, option.id));
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </IlaShell>
  );
}
