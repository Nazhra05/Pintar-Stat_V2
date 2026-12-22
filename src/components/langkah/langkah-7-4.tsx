"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { useDataku } from "@/domain/learning/dataku-store";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  DIAGNOSTIC_OPTIONS,
  KELAS_7_4_TOTAL_STEPS,
  PARSER_FILES,
  REQUIRED_TRAY_COUNT,
  SOLSEL_KECAMATAN_ROWS,
  SUMMARY_CONTENT,
  TRANSFER_OPTIONS,
  TRAY_FILES,
  computeMaxRowValue,
  createExplicitCommitState,
  createTrayState,
  evaluateExplicitCommit,
  evaluateTrayTap,
  isParserExplorationComplete,
  isTrayComplete,
  markFormatTerbukaChecked,
  parseSampleFile,
  resetExplicitCommitAttempt,
  type ExplicitCommitState,
  type ParserFileId,
  type QuizOption,
  type TrayFileId,
} from "@/domain/learning/kelas-7-4";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-7-4.css";

interface Langkah74Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

function FileGlyph({ kind }: { readonly kind: "PDF" | "JPG" | "CSV" | "XLSX" }) {
  const accent =
    kind === "CSV"
      ? "#0073A8"
      : kind === "XLSX"
        ? "#047857"
        : kind === "PDF"
          ? "#F59E0B"
          : "#7E22CE";

  return (
    <svg
      className="l74-file-icon"
      width="34"
      height="40"
      viewBox="0 0 34 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 5C4 3.343 5.343 2 7 2H21L30 11V35C30 36.657 28.657 38 27 38H7C5.343 38 4 36.657 4 35V5Z"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M21 2V11H30"
        fill="#EEF3F8"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="7" y="18" width="20" height="11" rx="3" fill={accent} />
      <text
        x="17"
        y="26.2"
        textAnchor="middle"
        fill={kind === "PDF" ? "#0E1A2B" : "#FFFFFF"}
        fontSize="6.8"
        fontWeight="700"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        {kind}
      </text>
    </svg>
  );
}

function BlockedFileIllustration({ fileId }: { readonly fileId: "rekap_scan_ttd.pdf" | "foto_tabel_wa.jpg" }) {
  const isPdf = fileId === "rekap_scan_ttd.pdf";

  return (
    <svg width="168" height="112" viewBox="0 0 168 112" fill="none" aria-hidden="true">
      {isPdf ? (
        <g>
          <rect
            x="48"
            y="14"
            width="72"
            height="86"
            rx="8"
            fill="#EEF3F8"
            stroke="#0E1A2B"
            strokeWidth="1.8"
          />
          <rect x="58" y="26" width="38" height="6" rx="3" fill="#CBD5E1" />
          <path d="M58 42H110M58 52H106M58 62H96" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M62 82C68 74 75 74 80 82C84 86 90 76 96 80"
            stroke="#4A5B70"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="114" cy="30" r="14" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />
          <path
            d="M109 30V27C109 24.24 111.24 22 114 22C116.76 22 119 24.24 119 27V30"
            stroke="#B45309"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect x="107" y="29" width="14" height="10" rx="2.5" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.4" />
        </g>
      ) : (
        <g>
          <g transform="rotate(-6 84 58)">
            <rect
              x="30"
              y="22"
              width="108"
              height="70"
              rx="10"
              fill="#EEF3F8"
              stroke="#0E1A2B"
              strokeWidth="1.8"
            />
            <rect x="40" y="32" width="88" height="50" rx="5" fill="#FFFFFF" stroke="#4A5B70" strokeWidth="1.4" />
            <circle cx="56" cy="46" r="6" fill="#F59E0B" />
            <path
              d="M42 74L64 56L80 68L98 50L126 74V78C126 79.657 124.657 81 123 81H45C43.343 81 42 79.657 42 78V74Z"
              fill="#DCE5EE"
              stroke="#4A5B70"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
          <circle cx="132" cy="28" r="10" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.8" />
          <circle cx="132" cy="28" r="3" fill="#B45309" />
        </g>
      )}
    </svg>
  );
}

function TransferIllustration() {
  return (
    <svg
      className="l74-transfer-svg"
      viewBox="0 0 440 120"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M114 34C178 34 202 60 278 60"
        stroke="#009FE3"
        strokeWidth="2"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      <path
        d="M114 60H278"
        stroke="#36B9A0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M114 86C178 86 202 60 278 60"
        stroke="#A855F7"
        strokeWidth="2"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />

      <g>
        <rect x="28" y="20" width="84" height="28" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.7" />
        <circle cx="44" cy="34" r="5" fill="#009FE3" />
        <rect x="56" y="30" width="44" height="8" rx="4" fill="#DCE5EE" />
      </g>
      <g>
        <rect x="18" y="46" width="94" height="28" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.7" />
        <circle cx="34" cy="60" r="5" fill="#36B9A0" />
        <rect x="46" y="56" width="54" height="8" rx="4" fill="#DCE5EE" />
      </g>
      <g>
        <rect x="28" y="72" width="84" height="28" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.7" />
        <circle cx="44" cy="86" r="5" fill="#A855F7" />
        <rect x="56" y="82" width="44" height="8" rx="4" fill="#DCE5EE" />
      </g>

      <text
        x="18"
        y="114"
        fill="#4A5B70"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        10 tabel OPD
      </text>

      <rect x="282" y="28" width="136" height="66" rx="14" fill="#0E1A2B" />
      <rect x="278" y="24" width="136" height="66" rx="14" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.9" />
      <rect x="278" y="24" width="136" height="20" rx="12" fill="#0073A8" />
      <rect x="278" y="36" width="136" height="8" fill="#0073A8" />
      <text
        x="346"
        y="38"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        Portal SDI
      </text>
      <rect x="294" y="54" width="42" height="8" rx="4" fill="#36B9A0" />
      <rect x="342" y="54" width="56" height="8" rx="4" fill="#BAE6FD" />
      <rect x="294" y="68" width="60" height="8" rx="4" fill="#A855F7" />
      <rect x="360" y="68" width="38" height="8" rx="4" fill="#F59E0B" />
    </svg>
  );
}

function FormatSummaryArt() {
  return (
    <svg
      className="l74-summary-svg"
      viewBox="0 0 360 156"
      fill="none"
      aria-hidden="true"
    >
      {/* Tucked muted locked PDF/photo frame behind the open CSV grid */}
      <g transform="rotate(-9 68 78)">
        <rect
          x="28"
          y="30"
          width="84"
          height="98"
          rx="10"
          fill="#EEF3F8"
          stroke="#4A5B70"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <rect x="40" y="46" width="56" height="32" rx="5" fill="#DCE5EE" />
        <path
          d="M44 74L58 60L70 70L80 58L92 74"
          stroke="#94A3B8"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M40 90H88M40 100H78M40 110H68" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="40" cy="36" r="10" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.7" />
        <rect x="35.5" y="36" width="9" height="7" rx="1.8" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.2" />
        <path
          d="M37 36V33.6C37 31.9 38.3 30.6 40 30.6C41.7 30.6 43 31.9 43 33.6V36"
          stroke="#0E1A2B"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Radiating arcs from open CSV grid to connected data nodes */}
      <path
        d="M210 54C244 46 266 36 292 34"
        stroke="#0E1A2B"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M210 80C244 80 264 78 294 78"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <path
        d="M210 106C244 114 266 122 292 124"
        stroke="#0E1A2B"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Hero foreground open CSV grid with solid offset shadow */}
      <rect x="92" y="30" width="124" height="104" rx="14" fill="#0E1A2B" />
      <rect
        x="88"
        y="26"
        width="124"
        height="104"
        rx="14"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M88 40C88 32.268 94.268 26 102 26H198C205.732 26 212 32.268 212 40V54H88V40Z"
        fill="#0073A8"
        stroke="#0E1A2B"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <text
        x="150"
        y="44"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="0.06em"
        fontFamily="var(--font-poppins), system-ui, sans-serif"
      >
        .CSV
      </text>

      {/* Grid hairlines */}
      <path d="M132 54V130M172 54V130" stroke="#DCE5EE" strokeWidth="1.4" />
      <path d="M88 79H212M88 104H212" stroke="#DCE5EE" strokeWidth="1.4" />

      {/* Structured cells */}
      <rect x="98" y="62" width="24" height="9" rx="4.5" fill="#009FE3" />
      <rect x="142" y="62" width="20" height="9" rx="4.5" fill="#36B9A0" />
      <rect x="182" y="62" width="20" height="9" rx="4.5" fill="#A855F7" />

      <rect x="98" y="87" width="20" height="9" rx="4.5" fill="#36B9A0" />
      <rect x="142" y="87" width="22" height="9" rx="4.5" fill="#F59E0B" />
      <rect x="182" y="87" width="18" height="9" rx="4.5" fill="#009FE3" />

      <rect x="98" y="112" width="24" height="9" rx="4.5" fill="#A855F7" />
      <rect x="142" y="112" width="18" height="9" rx="4.5" fill="#009FE3" />
      <rect x="182" y="112" width="22" height="9" rx="4.5" fill="#36B9A0" />

      {/* Connected orbital data nodes */}
      <circle cx="310" cy="34" r="16" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.8" />
      <rect x="302" y="34" width="4" height="8" rx="1.5" fill="#FFFFFF" />
      <rect x="308" y="29" width="4" height="13" rx="1.5" fill="#FFFFFF" />
      <rect x="314" y="26" width="4" height="16" rx="1.5" fill="#FFFFFF" />

      <path
        d="M312 59L330 78L312 97L294 78L312 59Z"
        fill="#A855F7"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="312" cy="78" r="5" fill="#FFFFFF" />

      <circle cx="310" cy="124" r="16" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.8" />
      <circle cx="310" cy="124" r="8" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.4" />
      <circle cx="310" cy="124" r="3" fill="#0E1A2B" />

      {/* Subtle geometric accent sparks */}
      <circle cx="250" cy="24" r="3.5" fill="#009FE3" />
      <circle cx="256" cy="134" r="3" fill="#36B9A0" />
      <path
        d="M236 58L238 52L240 58L246 60L240 62L238 68L236 62L230 60L236 58Z"
        fill="#F59E0B"
      />
    </svg>
  );
}

function getChoiceButtonClass(
  option: QuizOption,
  state: ExplicitCommitState
): string {
  const isSelected = state.selectedId === option.id;
  if (!isSelected) return "ila-choice-card";
  if (state.status === "right") return "ila-choice-card ila-choice-card--right";
  if (state.status === "wrong") return "ila-choice-card ila-choice-card--wrong";
  return "ila-choice-card ila-choice-card--selected";
}

function buildExplicitCommitFeedback(state: ExplicitCommitState): IlaDockFeedback | null {
  if (state.status === "right") {
    return {
      kind: "right",
      label: "Tepat!",
      showWhy: state.showWhy,
      whyText: state.whyText ?? undefined,
    };
  }
  if (state.status === "wrong") {
    return {
      kind: "wrong",
      label: "Belum tepat.",
      showWhy: state.showWhy,
      whyText: state.whyText ?? undefined,
    };
  }
  return null;
}

export function Langkah74({ title, nextHref, nextLabel }: Langkah74Props) {
  const prefersReduced = Boolean(useReducedMotion());
  const [dataku, updateDataku] = useDataku();
  const [currentStep, updateStep, clearStep] = useLessonStepPersistence(
    "kelas-7-4",
    KELAS_7_4_TOTAL_STEPS
  );

  // S1: parser exploration state
  const [activeFileId, setActiveFileId] = useState<ParserFileId | null>(null);
  const [testedIds, setTestedIds] = useState<readonly ParserFileId[]>([]);

  // S2: explicit_commit diagnostic state
  const [s2State, setS2State] = useState<ExplicitCommitState>(() =>
    createExplicitCommitState()
  );

  // S3: direct_instant handover tray state
  const [trayState, setTrayState] = useState(() => createTrayState());

  // S4: explicit_commit transfer state
  const [s4State, setS4State] = useState<ExplicitCommitState>(() =>
    createExplicitCommitState()
  );

  // Shared dock and completion state
  const [whyOpen, setWhyOpen] = useState(false);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savingRef = useRef(false);

  const activeParse = useMemo(
    () => (activeFileId ? parseSampleFile(activeFileId) : null),
    [activeFileId]
  );
  const maxKecamatanValue = useMemo(
    () => computeMaxRowValue(SOLSEL_KECAMATAN_ROWS),
    []
  );
  const s1Unlocked = isParserExplorationComplete(testedIds);
  const s3Complete = isTrayComplete(trayState.packedIds);

  const triggerSave = useCallback(async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaveState("saving");
    try {
      await completeLangkah(7, 4);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    } finally {
      savingRef.current = false;
    }
  }, []);

  const handleParserTap = (fileId: ParserFileId) => {
    setActiveFileId(fileId);
    setTestedIds((prev) => (prev.includes(fileId) ? prev : [...prev, fileId]));
  };

  const handleS2Select = (optionId: string) => {
    if (s2State.locked) return;
    setWhyOpen(false);
    setS2State((prev) => ({ ...prev, selectedId: optionId }));
  };

  const handleS4Select = (optionId: string) => {
    if (s4State.locked) return;
    setWhyOpen(false);
    setS4State((prev) => ({ ...prev, selectedId: optionId }));
  };

  const handleTrayTap = (fileId: TrayFileId) => {
    setTrayState((prev) => evaluateTrayTap(prev, fileId));
    setWhyOpen(false);
  };

  const handleBack = () => {
    if (currentStep <= 0) return;
    setWhyOpen(false);
    updateStep(currentStep - 1);
  };

  const handlePrimary = () => {
    setWhyOpen(false);

    if (currentStep === 0) {
      if (!s1Unlocked) return;
      updateStep(1);
      return;
    }

    if (currentStep === 1) {
      if (s2State.status === "wrong") {
        setS2State((prev) => resetExplicitCommitAttempt(prev));
        return;
      }
      if (s2State.status === "right") {
        updateStep(2);
        return;
      }
      if (s2State.selectedId) {
        setS2State((prev) =>
          evaluateExplicitCommit(prev, DIAGNOSTIC_OPTIONS, prev.selectedId ?? "")
        );
      }
      return;
    }

    if (currentStep === 2) {
      if (!s3Complete) return;
      updateStep(3);
      return;
    }

    if (currentStep === 3) {
      if (s4State.status === "wrong") {
        setS4State((prev) => resetExplicitCommitAttempt(prev));
        return;
      }
      if (s4State.status === "right") {
        clearStep();
        setIsCompleteView(true);
        void triggerSave();
        return;
      }
      if (s4State.selectedId) {
        const evaluated = evaluateExplicitCommit(
          s4State,
          TRANSFER_OPTIONS,
          s4State.selectedId
        );
        setS4State(evaluated);
        if (evaluated.status === "right") {
          updateDataku(markFormatTerbukaChecked(dataku));
        }
      }
    }
  };

  const handleReplay = () => {
    setActiveFileId(null);
    setTestedIds([]);
    setS2State(createExplicitCommitState());
    setTrayState(createTrayState());
    setS4State(createExplicitCommitState());
    setWhyOpen(false);
    setIsCompleteView(false);
    setSaveState("idle");
    updateStep(0);
  };

  // Resolve screen prompt, feedback, primary label/disabled
  let prompt = "";
  let subprompt: string | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let showWhyToggle = false;

  if (!isCompleteView) {
    if (currentStep === 0) {
      prompt = "Uji tiga berkas ini pada mesin kompilasi Walidata.";
      subprompt = "Ketuk setiap berkas untuk melihat bagaimana mesin membaca isinya.";
      primaryLabel = "Lanjut";
      primaryDisabled = !s1Unlocked;
      if (activeParse) {
        if (s1Unlocked) {
          feedback = {
            kind: "info",
            label: `${activeParse.headline}. Kedua jenis berkas sudah dibandingkan.`,
          };
        } else if (activeParse.machineReadable) {
          feedback = {
            kind: "info",
            label: `${activeParse.headline}. Uji juga berkas dokumen pindai atau foto.`,
          };
        } else {
          feedback = {
            kind: "info",
            label: `${activeParse.headline}. Uji juga berkas lain untuk membandingkan.`,
          };
        }
      }
    } else if (currentStep === 1) {
      prompt =
        "Menurut rekan Anda, kirim saja PDF hasil scan bertanda tangan supaya angka aman tidak diubah. Mengapa usulan ini menghambat Satu Data Indonesia?";
      subprompt = "Pilih alasan yang paling tepat dari sisi sistem elektronik Walidata.";
      feedback = buildExplicitCommitFeedback(s2State);
      showWhyToggle = Boolean(feedback?.showWhy && feedback?.whyText);
      if (s2State.status === "wrong") {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
      } else if (s2State.status === "right") {
        primaryLabel = "Lanjut";
        primaryDisabled = false;
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = !s2State.selectedId;
      }
    } else if (currentStep === 2) {
      prompt =
        "Masukkan dua berkas yang siap dibagipakaikan otomatis ke baki serah terima Walidata.";
      subprompt = "Ketuk berkas agar langsung diperiksa oleh sistem.";
      primaryLabel = "Lanjut";
      primaryDisabled = !s3Complete;
      if (trayState.lastOutcome === "packed") {
        feedback = {
          kind: "right",
          label: "Tepat!",
          showWhy: trayState.showWhy,
          whyText: trayState.whyText ?? undefined,
        };
        showWhyToggle = true;
      } else if (trayState.lastOutcome === "rejected") {
        feedback = {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: trayState.showWhy,
          whyText: trayState.whyText ?? undefined,
        };
        showWhyToggle = Boolean(trayState.showWhy && trayState.whyText);
      }
    } else if (currentStep === 3) {
      prompt =
        "Walidata menggabungkan tabel dari 10 OPD Solok Selatan secara otomatis ke Portal SDI tanpa mengetik ulang. Prinsip resmi apakah yang sedang dipenuhi?";
      subprompt = "Pilih prinsip yang paling sesuai dengan aturan Satu Data Indonesia.";
      feedback = buildExplicitCommitFeedback(s4State);
      showWhyToggle = Boolean(feedback?.showWhy && feedback?.whyText);
      if (s4State.status === "wrong") {
        primaryLabel = "Coba lagi";
        primaryDisabled = false;
      } else if (s4State.status === "right") {
        primaryLabel = "Lanjut";
        primaryDisabled = false;
      } else {
        primaryLabel = "Periksa";
        primaryDisabled = !s4State.selectedId;
      }
    }
  }

  const shelfFiles = TRAY_FILES.filter(
    (file) => !trayState.packedIds.includes(file.id)
  );
  const packedFiles = trayState.packedIds
    .map((id) => TRAY_FILES.find((file) => file.id === id))
    .filter((file): file is NonNullable<typeof file> => Boolean(file));

  return (
    <IlaShell
      title={title}
      stepId="7.4"
      currentStep={currentStep}
      totalSteps={KELAS_7_4_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={prompt}
      subprompt={subprompt}
      wide={!isCompleteView && currentStep === 0}
      canGoBack={!isCompleteView && currentStep > 0}
      onBack={handleBack}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={showWhyToggle ? () => setWhyOpen((open) => !open) : undefined}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={handlePrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONTENT.conceptTitle}
          visual={<FormatSummaryArt />}
          ruleText={SUMMARY_CONTENT.ruleText}
          conceptNote={SUMMARY_CONTENT.conceptNote}
          saveState={saveState}
          onRetrySave={() => {
            void triggerSave();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!isCompleteView && currentStep === 0 ? (
        <div className="l74-parser-layout">
          <div className="l74-parser-list" role="group" aria-label="Daftar berkas contoh">
            {PARSER_FILES.map((file) => {
              const isActive = activeFileId === file.id;
              const isTested = testedIds.includes(file.id);
              const glyphKind = file.id.endsWith(".pdf")
                ? "PDF"
                : file.id.endsWith(".jpg")
                  ? "JPG"
                  : "CSV";

              return (
                <button
                  key={file.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleParserTap(file.id)}
                  className={`l74-file-btn ${isActive ? "l74-file-btn--active" : ""}`}
                >
                  <FileGlyph kind={glyphKind} />
                  <span className="l74-file-copy">
                    <span className="l74-file-name">{file.label}</span>
                    <span className="l74-file-meta">
                      {file.formatLabel}, {file.sizeLabel}
                    </span>
                  </span>
                  {isTested ? <span className="l74-file-tested">Diuji</span> : null}
                </button>
              );
            })}
          </div>

          <section
            className="l74-parser-stage"
            aria-label="Hasil pembacaan mesin kompilasi Walidata"
            aria-live="polite"
          >
            <div className="l74-parser-head">
              <h2 className="l74-parser-title">
                {activeParse ? activeParse.fileId : "Mesin kompilasi Walidata"}
              </h2>
              {activeParse ? (
                <span
                  className={`l74-parser-count ${
                    activeParse.machineReadable
                      ? "l74-parser-count--open"
                      : "l74-parser-count--amber"
                  }`}
                >
                  {activeParse.headline}
                </span>
              ) : null}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {!activeParse ? (
                <motion.div
                  key="parser-idle"
                  className="l74-parser-idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={resolveMotionTransition("fastEase", prefersReduced)}
                >
                  <svg width="56" height="44" viewBox="0 0 56 44" fill="none" aria-hidden="true">
                    <rect
                      x="6"
                      y="6"
                      width="44"
                      height="32"
                      rx="7"
                      fill="#EEF3F8"
                      stroke="#4A5B70"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <path d="M16 22H40" stroke="#009FE3" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                  <p style={{ margin: 0 }}>
                    Belum ada berkas yang diuji. Ketuk salah satu berkas untuk menjalankannya.
                  </p>
                </motion.div>
              ) : !activeParse.machineReadable ? (
                <motion.div
                  key={activeParse.fileId}
                  className="l74-parser-blocked"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  <BlockedFileIllustration
                    fileId={activeParse.fileId as "rekap_scan_ttd.pdf" | "foto_tabel_wa.jpg"}
                  />
                  <div className="l74-parser-note">
                    <p className="l74-parser-note-title">
                      Total otomatis: Tidak dapat dihitung
                    </p>
                    <p className="l74-parser-note-body">{activeParse.detail}</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="rekap_data.csv"
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={resolveMotionTransition("springSnappy", prefersReduced)}
                >
                  <div className="l74-csv-stats">
                    <span className="l74-csv-caption">
                      7 kecamatan Solok Selatan terbaca
                    </span>
                    <div>
                      <span className="l74-csv-total-label">Total otomatis</span>
                      <span className="l74-csv-total-value">
                        {formatIdNumber(activeParse.total ?? 0)}
                      </span>
                    </div>
                  </div>

                  <div className="l74-bar-list" role="img" aria-label="Grafik batang 7 kecamatan Solok Selatan dari berkas CSV">
                    {SOLSEL_KECAMATAN_ROWS.map((row, idx) => {
                      const ratio = maxKecamatanValue > 0 ? row.value / maxKecamatanValue : 0;
                      return (
                        <div key={row.name} className="l74-bar-row">
                          <span className="l74-bar-name" title={row.name}>
                            {row.name}
                          </span>
                          <div className="l74-bar-track">
                            <motion.div
                              className="l74-bar-fill"
                              initial={{ scaleX: prefersReduced ? ratio : 0 }}
                              animate={{ scaleX: ratio }}
                              transition={{
                                ...resolveMotionTransition("springLayout", prefersReduced),
                                delay: prefersReduced ? 0 : idx * 0.03,
                              }}
                            />
                          </div>
                          <span className="l74-bar-val">{formatIdNumber(row.value)}</span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="l74-csv-caption">
                    {activeParse.detail} Angka contoh untuk simulasi pembacaan mesin.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      ) : null}

      {!isCompleteView && currentStep === 1 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <blockquote className="l74-quote">
            &ldquo;Kirim PDF hasil scan bertanda tangan saja biar angka aman tidak diubah.&rdquo;
          </blockquote>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Alasan mengapa pengiriman PDF scan menghambat Satu Data Indonesia"
          >
            {DIAGNOSTIC_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={s2State.selectedId === option.id}
                disabled={s2State.locked}
                onClick={() => handleS2Select(option.id)}
                className={getChoiceButtonClass(option, s2State)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {!isCompleteView && currentStep === 2 ? (
        <div className="l74-tray-layout">
          <div
            className="l74-tray-shelf"
            role="group"
            aria-label="Berkas yang tersedia untuk diperiksa"
          >
            <AnimatePresence initial={false}>
              {shelfFiles.map((file) => {
                const isLastRejected =
                  trayState.lastOutcome === "rejected" &&
                  trayState.lastFileId === file.id;

                return (
                  <motion.button
                    key={file.id}
                    type="button"
                    layout={!prefersReduced}
                    onClick={() => handleTrayTap(file.id)}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    animate={
                      isLastRejected && !prefersReduced
                        ? { opacity: 1, scale: 1, x: [0, -8, 0] }
                        : { opacity: 1, scale: 1, x: 0 }
                    }
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    transition={
                      isLastRejected
                        ? resolveMotionTransition("fastEase", prefersReduced)
                        : resolveMotionTransition("springSnappy", prefersReduced)
                    }
                    className={`l74-tray-tile ${
                      isLastRejected ? "l74-tray-tile--rejected" : ""
                    }`}
                  >
                    <FileGlyph kind={file.extension} />
                    <span className="l74-file-copy">
                      <span className="l74-file-name">{file.label}</span>
                      <span className="l74-file-meta">{file.formatLabel}</span>
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>

          <section
            className={`l74-tray-zone ${s3Complete ? "l74-tray-zone--complete" : ""}`}
            aria-label="Baki serah terima Walidata"
          >
            <div className="l74-tray-zone-head">
              <h2 className="l74-tray-zone-title">Baki serah terima Walidata</h2>
              <span className="l74-tray-counter">
                {trayState.packedIds.length}/{REQUIRED_TRAY_COUNT}
              </span>
            </div>

            <div className="l74-tray-slots">
              {Array.from({ length: REQUIRED_TRAY_COUNT }).map((_, index) => {
                const packed = packedFiles[index];
                if (!packed) {
                  return (
                    <div key={`empty-${index}`} className="l74-tray-slot">
                      Slot kosong
                    </div>
                  );
                }

                return (
                  <motion.div
                    key={packed.id}
                    className="l74-tray-slot l74-tray-slot--filled"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={resolveMotionTransition("springSnappy", prefersReduced)}
                  >
                    <FileGlyph kind={packed.extension} />
                    <span className="l74-tray-slot-name">{packed.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}

      {!isCompleteView && currentStep === 3 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="l74-transfer-visual">
            <TransferIllustration />
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Prinsip resmi Satu Data Indonesia yang dipenuhi"
          >
            {TRANSFER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={s4State.selectedId === option.id}
                disabled={s4State.locked}
                onClick={() => handleS4Select(option.id)}
                className={getChoiceButtonClass(option, s4State)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </IlaShell>
  );
}
