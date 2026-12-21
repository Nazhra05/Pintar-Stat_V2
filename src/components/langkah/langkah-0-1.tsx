"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  BUCKET_OPTIONS,
  DISCOVERY_CHOICES,
  DISCOVERY_LOG_ROWS,
  INITIAL_TRANSFER_STATE,
  INITIAL_TRIAGE_STATE,
  LESSON_STORAGE_ID,
  TOTAL_STEPS,
  TRANSFER_CHOICES,
  TRANSFER_LOGS,
  TRIAGE_CARDS,
  createInitialTriageState,
  evaluateDiscoveryChoice,
  evaluateTriageDrop,
  getActiveTriageCard,
  isTriageComplete,
  retryTransfer,
  selectTransferChoice,
  submitTransfer,
  type BucketId,
  type DiscoveryChoiceId,
  type FeedbackMessage,
  type TriageCard,
} from "@/domain/learning/kelas-0-1";
import "./langkah-0-1.css";

const TEMP_BAR_WIDTHS: Record<string, string> = {
  "3,9°C": "42%",
  "4,0°C": "49%",
  "4,1°C": "56%",
  "4,2°C": "63%",
  "4,3°C": "70%",
  "4,4°C": "77%",
  "4,5°C": "84%",
};

const WEIGHT_PREVIEW_ROWS = [
  { label: "Petani A", value: "420 kg" },
  { label: "Petani B", value: "385 kg" },
  { label: "Petani C", value: "510 kg" },
  { label: "Petani D", value: "290 kg" },
] as const;

const ATTENDANCE_PREVIEW_ROWS = [
  { initial: "R", name: "Bpk. R", path: "M2 10 Q14 2 24 9 T46 8 T68 10" },
  { initial: "D", name: "Ibu D", path: "M2 9 C12 2, 18 13, 30 6 C40 1, 52 12, 66 7" },
  { initial: "A", name: "Bpk. A", path: "M2 11 Q12 4 22 10 Q36 3 48 9 Q58 5 68 8" },
  { initial: "S", name: "Ibu S", path: "M2 8 C14 13, 24 2, 36 9 C48 13, 58 4, 68 9" },
] as const;

function TriageCardPreview({ card }: { readonly card: TriageCard }) {
  switch (card.previewKind) {
    case "hero_number":
      return (
        <div className="ila01-preview-box ila01-preview-hero">
          <span className="ila01-hero-num">164</span>
          <span className="ila01-hero-unit">kelompok penerima</span>
        </div>
      );
    case "raw_weights":
      return (
        <div className="ila01-preview-box ila01-preview-weights">
          {WEIGHT_PREVIEW_ROWS.map((row) => (
            <div key={row.label} className="ila01-weight-row">
              <span>{row.label}</span>
              <span className="ila01-weight-val">{row.value}</span>
            </div>
          ))}
        </div>
      );
    case "attendance_list":
      return (
        <div className="ila01-preview-box ila01-preview-attend">
          {ATTENDANCE_PREVIEW_ROWS.map((person) => (
            <div key={person.name} className="ila01-attend-row">
              <span className="ila01-avatar" aria-hidden="true">
                {person.initial}
              </span>
              <span className="ila01-attend-name">{person.name}</span>
              <svg
                className="ila01-attend-sig"
                viewBox="0 0 70 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d={person.path}
                  stroke="#4A5B70"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          ))}
        </div>
      );
    case "flood_map":
      return (
        <div className="ila01-preview-box ila01-preview-map">
          <svg
            width="240"
            height="92"
            viewBox="0 0 240 92"
            fill="none"
            role="img"
            aria-label="Ilustrasi peta sebaran desa rawan banjir tanpa angka"
          >
            <rect
              x="6"
              y="6"
              width="228"
              height="80"
              rx="12"
              fill="#FFFFFF"
              stroke="#BAE6FD"
              strokeWidth="1.5"
            />
            <path
              d="M28 18 L86 14 L112 36 L98 66 L44 74 L20 48 Z"
              fill="#EEF3F8"
              stroke="#0E1A2B"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M112 36 L166 16 L214 34 L202 70 L146 78 L98 66 Z"
              fill="#EBF8FE"
              stroke="#0E1A2B"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M12 60 C54 44, 96 58, 134 40 C168 24, 196 36, 228 24"
              stroke="#009FE3"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="72" cy="48" r="7" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.2" />
            <circle cx="118" cy="44" r="9" fill="#F59E0B" fillOpacity="0.28" stroke="#B45309" strokeWidth="2" />
            <circle cx="164" cy="36" r="7" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.2" />
            <circle cx="182" cy="56" r="5.5" fill="#0073A8" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="48" cy="30" r="5.5" fill="#0073A8" stroke="#FFFFFF" strokeWidth="1.5" />
          </svg>
        </div>
      );
    case "single_stat":
      return (
        <div className="ila01-preview-box ila01-preview-stat">
          <div className="ila01-stat-line">
            <span className="ila01-hero-num">18</span>
            <span className="ila01-hero-unit">hari rata-rata</span>
          </div>
          <div className="ila01-stat-track" aria-hidden="true">
            <div className="ila01-stat-fill" />
          </div>
        </div>
      );
    case "umkm_form":
      return (
        <div className="ila01-preview-box ila01-preview-form">
          <div className="ila01-form-field">
            <span className="ila01-form-label">Pemilik</span>
            <span className="ila01-form-line ila01-form-line--filled">Bpk. H</span>
          </div>
          <div className="ila01-form-field">
            <span className="ila01-form-label">Usaha</span>
            <span className="ila01-form-line" aria-hidden="true" />
          </div>
          <div className="ila01-form-field">
            <span className="ila01-form-label">Alamat</span>
            <span className="ila01-form-line" aria-hidden="true" />
          </div>
          <div className="ila01-form-field">
            <span className="ila01-form-label">Telepon</span>
            <span className="ila01-form-line" style={{ maxWidth: "58%" }} aria-hidden="true" />
          </div>
        </div>
      );
  }
}

function SummaryArtwork() {
  return (
    <svg
      viewBox="0 0 440 164"
      width="100%"
      height="164"
      fill="none"
      role="img"
      aria-label="Ilustrasi tumpukan catatan mentah yang merapat di belakang lencana angka ringkasan 164"
      style={{ maxWidth: 440, display: "block", margin: "0 auto" }}
    >
      {/* Subtle orbital arc and geometric accents */}
      <path
        d="M54 118 C110 14, 326 8, 392 94"
        stroke="#BAE6FD"
        strokeWidth="2"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <circle cx="96" cy="40" r="5" fill="#F59E0B" />
      <circle cx="378" cy="52" r="4" fill="#009FE3" />
      <rect
        x="350"
        y="26"
        width="10"
        height="10"
        rx="2"
        transform="rotate(24 355 31)"
        fill="#EBF8FE"
        stroke="#0073A8"
        strokeWidth="1.6"
      />
      <ellipse cx="220" cy="148" rx="154" ry="8" fill="#EEF3F8" />

      {/* Asymmetric tall fanned deck of raw record slips on the left/back */}
      <g transform="translate(86 24) rotate(-14)">
        <rect x="4" y="4" width="84" height="108" rx="10" fill="#DCE5EE" />
        <rect x="0" y="0" width="84" height="108" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
        <line x1="14" y1="22" x2="64" y2="22" stroke="#DCE5EE" strokeWidth="4" strokeLinecap="round" />
        <line x1="14" y1="38" x2="70" y2="38" stroke="#EEF3F8" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="14" y1="52" x2="58" y2="52" stroke="#EEF3F8" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="14" y1="66" x2="66" y2="66" stroke="#EEF3F8" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="14" y1="80" x2="52" y2="80" stroke="#EEF3F8" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      <g transform="translate(122 18) rotate(-6)">
        <rect x="4" y="4" width="86" height="112" rx="10" fill="#DCE5EE" />
        <rect x="0" y="0" width="86" height="112" rx="10" fill="#F7FAFC" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="19" cy="21" r="6" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.6" />
        <line x1="32" y1="21" x2="70" y2="21" stroke="#4A5B70" strokeWidth="3" strokeLinecap="round" />
        <line x1="14" y1="42" x2="72" y2="42" stroke="#DCE5EE" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="14" y1="56" x2="60" y2="56" stroke="#DCE5EE" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="14" y1="70" x2="68" y2="70" stroke="#DCE5EE" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="14" y1="84" x2="50" y2="84" stroke="#DCE5EE" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      <g transform="translate(160 22) rotate(3)">
        <rect x="4" y="5" width="88" height="112" rx="10" fill="#DCE5EE" />
        <rect x="0" y="0" width="88" height="112" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="12" y="13" width="64" height="14" rx="5" fill="#EBF8FE" stroke="#BAE6FD" strokeWidth="1.4" />
        <line x1="14" y1="42" x2="74" y2="42" stroke="#4A5B70" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="14" y1="56" x2="62" y2="56" stroke="#DCE5EE" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="14" y1="70" x2="70" y2="70" stroke="#DCE5EE" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="14" y1="84" x2="54" y2="84" stroke="#DCE5EE" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="14" y1="98" x2="46" y2="98" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Bold elevated Sky Azure Hero Stat Badge overlapping the fanned deck */}
      <g transform="translate(216 40)">
        <rect x="6" y="7" width="144" height="92" rx="18" fill="#0E1A2B" />
        <rect
          x="0"
          y="0"
          width="144"
          height="92"
          rx="18"
          fill="#0073A8"
          stroke="#0E1A2B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="10" y="10" width="124" height="12" rx="6" fill="#009FE3" opacity="0.55" />

        <text
          x="20"
          y="63"
          fill="#FFFFFF"
          fontSize="36"
          fontWeight="800"
          fontFamily="inherit"
        >
          164
        </text>
        <text
          x="21"
          y="80"
          fill="#EBF8FE"
          fontSize="11"
          fontWeight="700"
          fontFamily="inherit"
        >
          total kelompok
        </text>

        {/* Rising mini bars inside right side of hero badge */}
        <rect x="98" y="54" width="8" height="22" rx="3" fill="#BAE6FD" />
        <rect x="110" y="42" width="8" height="34" rx="3" fill="#FFFFFF" />
        <rect x="122" y="30" width="8" height="46" rx="3" fill="#F59E0B" />
      </g>

      {/* Small floating Amber accent tag */}
      <g transform="translate(68 106) rotate(-8)">
        <rect x="2" y="2" width="38" height="18" rx="9" fill="#DCE5EE" />
        <rect x="0" y="0" width="38" height="18" rx="9" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.6" />
        <line x1="9" y1="9" x2="29" y2="9" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function isPointInRect(x: number, y: number, rect: DOMRect, pad = 20): boolean {
  return (
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad
  );
}

function toDockFeedback(feedback: FeedbackMessage | null): IlaDockFeedback | null {
  if (!feedback) return null;
  return {
    kind: feedback.kind,
    label: feedback.label,
    showWhy: feedback.showWhy,
    whyText: feedback.whyText,
  };
}

export function Langkah01({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [step, setStep] = useLessonStepPersistence(LESSON_STORAGE_ID, TOTAL_STEPS);

  // Screen 1 state
  const [discoveryChoice, setDiscoveryChoice] = useState<DiscoveryChoiceId | null>(null);
  const [discoveryFeedback, setDiscoveryFeedback] = useState<FeedbackMessage | null>(null);

  // Screen 2 state (direct_instant)
  const [triage, setTriage] = useState(INITIAL_TRIAGE_STATE);
  const [hoverBucket, setHoverBucket] = useState<BucketId | null>(null);
  const [whyOpen, setWhyOpen] = useState(false);

  // Screen 3 state (explicit_commit)
  const [transfer, setTransfer] = useState(INITIAL_TRANSFER_STATE);

  // Screen 4 save state
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savedOnceRef = useRef(false);

  const mentahBucketRef = useRef<HTMLButtonElement | null>(null);
  const ringkasanBucketRef = useRef<HTMLButtonElement | null>(null);

  const isCompleteView = step === TOTAL_STEPS - 1;

  useEffect(() => {
    if (!isCompleteView || savedOnceRef.current) return;
    let cancelled = false;
    savedOnceRef.current = true;
    completeLangkah(0, 1)
      .then(() => {
        if (!cancelled) setSaveState("saved");
      })
      .catch(() => {
        if (!cancelled) {
          savedOnceRef.current = false;
          setSaveState("error");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isCompleteView]);

  const handleRetrySave = useCallback(() => {
    savedOnceRef.current = true;
    setSaveState("saving");
    completeLangkah(0, 1)
      .then(() => setSaveState("saved"))
      .catch(() => {
        savedOnceRef.current = false;
        setSaveState("error");
      });
  }, []);

  const handleReplay = useCallback(() => {
    savedOnceRef.current = false;
    setSaveState("idle");
    setDiscoveryChoice(null);
    setDiscoveryFeedback(null);
    setTriage(createInitialTriageState());
    setHoverBucket(null);
    setTransfer(INITIAL_TRANSFER_STATE);
    setWhyOpen(false);
    setStep(0);
  }, [setStep]);

  const detectBucketAtPoint = useCallback((x: number, y: number): BucketId | null => {
    const mentahRect = mentahBucketRef.current?.getBoundingClientRect();
    if (mentahRect && isPointInRect(x, y, mentahRect)) return "mentah";

    const ringkasanRect = ringkasanBucketRef.current?.getBoundingClientRect();
    if (ringkasanRect && isPointInRect(x, y, ringkasanRect)) return "ringkasan";

    return null;
  }, []);

  const handleTriageDrop = useCallback((bucket: BucketId) => {
    setHoverBucket(null);
    setWhyOpen(false);
    setTriage((prev) => evaluateTriageDrop(prev, bucket));
  }, []);

  const handleCardDrag = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      setHoverBucket(detectBucketAtPoint(info.point.x, info.point.y));
    },
    [detectBucketAtPoint]
  );

  const handleCardDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const target = detectBucketAtPoint(info.point.x, info.point.y);
      setHoverBucket(null);
      if (target) {
        handleTriageDrop(target);
      }
    },
    [detectBucketAtPoint, handleTriageDrop]
  );

  const goBack = useCallback(() => {
    setWhyOpen(false);
    setHoverBucket(null);
    setStep(Math.max(0, step - 1));
  }, [setStep, step]);

  const activeCard = getActiveTriageCard(triage);
  const triageDone = isTriageComplete(triage);

  const cardById = new Map(TRIAGE_CARDS.map((card) => [card.id, card]));

  // Derive shell props per screen
  let prompt: string | undefined;
  let subprompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary: (() => void) | undefined;

  if (step === 0) {
    prompt = "Dari daftar harian ini, bisakah kamu langsung tahu total izin usaha bulan ini dalam sekali lihat?";
    feedback = toDockFeedback(discoveryFeedback);
    if (!discoveryFeedback) {
      primaryLabel = "Periksa";
      primaryDisabled = discoveryChoice === null;
      onPrimary = () => {
        if (!discoveryChoice) return;
        setDiscoveryFeedback(evaluateDiscoveryChoice(discoveryChoice));
        setWhyOpen(true);
      };
    } else {
      primaryLabel = "Lanjut";
      primaryDisabled = false;
      onPrimary = () => {
        setWhyOpen(false);
        setStep(1);
      };
    }
  } else if (step === 1) {
    prompt = "Pilah setiap kartu ke kelompok yang tepat";
    subprompt = "Geser kartu ke salah satu kotak, atau langsung ketuk kotaknya.";
    feedback = toDockFeedback(triage.feedback);
    primaryLabel = "Lanjut";
    primaryDisabled = !triageDone;
    onPrimary = () => {
      setWhyOpen(false);
      setStep(2);
    };
  } else if (step === 2) {
    prompt = "Catatan suhu harian ini memuat angka tiap hari. Termasuk catatan mentah atau ringkasan?";
    feedback = toDockFeedback(transfer.feedback);
    if (transfer.solved) {
      primaryLabel = "Lihat ringkasan";
      primaryDisabled = false;
      onPrimary = () => {
        setWhyOpen(false);
        setSaveState("saving");
        setStep(3);
      };
    } else if (transfer.locked) {
      primaryLabel = "Coba lagi";
      primaryDisabled = false;
      onPrimary = () => {
        setWhyOpen(false);
        setTransfer((prev) => retryTransfer(prev));
      };
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = transfer.selected === null;
      onPrimary = () => {
        setWhyOpen(false);
        setTransfer((prev) => submitTransfer(prev));
      };
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      canGoBack={step > 0 && !isCompleteView}
      onBack={goBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={() => setWhyOpen((open) => !open)}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {step === 0 ? (
        <div className="ila01-screen">
          <section className="ila01-card" aria-label="Catatan harian loket perizinan usaha">
            <div className="ila01-card-head">
              <span className="ila01-card-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
                  <path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <h2 className="ila01-card-title">Catatan harian loket perizinan usaha: 14 berkas masuk</h2>
                <p className="ila01-card-subtitle">Cuplikan berkas yang tercatat hari ini</p>
              </div>
            </div>

            <div className="ila01-log-table">
              <div className="ila01-log-row ila01-log-head" aria-hidden="true">
                <span>Pemohon</span>
                <span>Kecamatan</span>
                <span style={{ textAlign: "right" }}>Jenis usaha</span>
              </div>
              {DISCOVERY_LOG_ROWS.map((row) => (
                <div key={`${row.applicant}-${row.businessType}`} className="ila01-log-row">
                  <span className="ila01-log-applicant">{row.applicant}</span>
                  <span className="ila01-log-kec">{row.kecamatan}</span>
                  <span className="ila01-log-type">{row.businessType}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="ila01-choice-grid" role="group" aria-label="Pilihan jawaban">
            {DISCOVERY_CHOICES.map((choice) => {
              const selected = discoveryChoice === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={selected}
                  disabled={discoveryFeedback !== null}
                  onClick={() => setDiscoveryChoice(choice.id)}
                  className={`ila01-choice-btn ${selected ? "ila01-choice-btn--selected" : ""}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="ila01-screen">
          <div className="ila01-deck-meta">
            <span className="ila01-deck-count">
              {triageDone
                ? `${TRIAGE_CARDS.length} dari ${TRIAGE_CARDS.length} kartu terpilah`
                : `Kartu ${triage.activeIndex + 1} dari ${TRIAGE_CARDS.length}`}
            </span>
          </div>

          <div className="ila01-deck-stage">
            {triageDone ? (
              <motion.div
                className="ila01-deck-done"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={resolveMotionTransition("springSnappy", prefersReduced)}
              >
                <p className="ila01-deck-done-title">Semua 6 kartu sudah masuk tempatnya.</p>
                <p className="ila01-deck-done-sub">
                  Bandingkan isi kedua kotak di bawah sebelum melanjutkan.
                </p>
              </motion.div>
            ) : (
              <>
                {triage.activeIndex + 2 < TRIAGE_CARDS.length ? (
                  <div className="ila01-deck-ghost ila01-deck-ghost--back" aria-hidden="true" />
                ) : null}
                {triage.activeIndex + 1 < TRIAGE_CARDS.length ? (
                  <div className="ila01-deck-ghost" aria-hidden="true" />
                ) : null}

                <AnimatePresence mode="wait" initial={false}>
                  {activeCard ? (
                    <motion.article
                      key={activeCard.id}
                      className={`ila01-active-card ${
                        triage.feedback?.kind === "wrong" &&
                        triage.missesByCard[activeCard.id]
                          ? "ila01-active-card--wrong"
                          : ""
                      }`}
                      drag
                      dragSnapToOrigin
                      dragElastic={0.2}
                      dragMomentum={false}
                      dragTransition={{
                        bounceStiffness: 420,
                        bounceDamping: 32,
                      }}
                      onDrag={handleCardDrag}
                      onDragEnd={handleCardDragEnd}
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
                      animate={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 1, y: 0, scale: 1 }
                      }
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 16 }}
                      whileDrag={prefersReduced ? undefined : { scale: 1.03, rotate: -1 }}
                      transition={resolveMotionTransition("springSnappy", prefersReduced)}
                      aria-label={`Kartu aktif: ${activeCard.title}`}
                    >
                      <motion.div
                        key={triage.wrongAttemptTick}
                        initial={false}
                        animate={
                          !prefersReduced &&
                          triage.wrongAttemptTick > 0 &&
                          triage.feedback?.kind === "wrong"
                            ? { y: [0, -5, 0] }
                            : { y: 0 }
                        }
                        transition={{ duration: 0.24, ease: "easeOut" }}
                        style={{ display: "flex", flexDirection: "column", gap: 12 }}
                      >
                        <TriageCardPreview card={activeCard} />
                        <p className="ila01-active-card-title">{activeCard.title}</p>
                      </motion.div>
                    </motion.article>
                  ) : null}
                </AnimatePresence>
              </>
            )}
          </div>

          <div className="ila01-bucket-grid" role="group" aria-label="Pilih kelompok kartu">
            {BUCKET_OPTIONS.map((bucket) => {
              const placedIds = triage.placed[bucket.id];
              const isHover = hoverBucket === bucket.id;
              return (
                <button
                  key={bucket.id}
                  ref={bucket.id === "mentah" ? mentahBucketRef : ringkasanBucketRef}
                  type="button"
                  disabled={triageDone}
                  onClick={() => handleTriageDrop(bucket.id)}
                  className={`ila01-bucket ${isHover ? "ila01-bucket--hover" : ""} ${
                    triageDone ? "ila01-bucket--done" : ""
                  }`}
                  aria-label={`Masukkan kartu ke ${bucket.label}, saat ini berisi ${placedIds.length} kartu`}
                >
                  <div className="ila01-bucket-head">
                    <span className="ila01-bucket-title">{bucket.label}</span>
                    <span className="ila01-bucket-count">{placedIds.length}</span>
                  </div>

                  {placedIds.length > 0 ? (
                    <div className="ila01-bucket-chips">
                      {placedIds.map((id) => {
                        const card = cardById.get(id);
                        if (!card) return null;
                        return (
                          <motion.span
                            key={id}
                            className="ila01-chip"
                            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={resolveMotionTransition("springSnappy", prefersReduced)}
                          >
                            {card.shortLabel}
                          </motion.span>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="ila01-bucket-empty">Taruh atau ketuk di sini</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="ila01-screen">
          <section className="ila01-card" aria-label="Catatan suhu harian gudang vaksin">
            <div className="ila01-card-head">
              <span className="ila01-card-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M14 14.76V5a2 2 0 10-4 0v9.76a4 4 0 104 0z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div>
                <h2 className="ila01-card-title">
                  Catatan suhu harian gudang vaksin selama 7 hari: 4,2°C; 4,5°C; 3,9°C; 4,1°C...
                </h2>
                <p className="ila01-card-subtitle">Rekaman pengukuran suhu harian berturut-turut</p>
              </div>
            </div>

            <div className="ila01-temp-list">
              {TRANSFER_LOGS.map((entry) => (
                <div key={entry.day} className="ila01-temp-row">
                  <span className="ila01-temp-day">{entry.day}</span>
                  <div className="ila01-temp-track" aria-hidden="true">
                    <div
                      className="ila01-temp-bar"
                      style={{ width: TEMP_BAR_WIDTHS[entry.temp] ?? "55%" }}
                    />
                  </div>
                  <span className="ila01-temp-val">{entry.temp}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="ila01-choice-grid" role="group" aria-label="Pilihan kategori suhu harian">
            {TRANSFER_CHOICES.map((choice) => {
              const selected = transfer.selected === choice.id;
              let toneClass = "";
              if (selected && transfer.solved) {
                toneClass = "ila01-choice-btn--right";
              } else if (selected && transfer.locked && !transfer.solved) {
                toneClass = "ila01-choice-btn--wrong";
              } else if (selected) {
                toneClass = "ila01-choice-btn--selected";
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={selected}
                  disabled={transfer.locked}
                  onClick={() => setTransfer((prev) => selectTransferChoice(prev, choice.id))}
                  className={`ila01-choice-btn ${toneClass}`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Data dan Statistik"
          visual={<SummaryArtwork />}
          ruleText="Data adalah fakta mentah satu per satu, sedangkan statistik adalah hasil olahan yang merangkumnya."
          conceptNote="Tadi kamu memisahkan catatan per kejadian dari angka total, rata-rata, dan peta pola. Itulah batas antara data dan statistik."
          saveState={saveState}
          onRetrySave={handleRetrySave}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}
    </IlaShell>
  );
}
