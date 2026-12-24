"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  getSectorMetadataPresets,
  useDataku,
  type MetadataVariabelFields,
} from "@/domain/learning/dataku-store";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  AKSES_UMUM_OPTIONS,
  ATURAN_VALIDASI_OPTIONS,
  DISCOVERY_OPTIONS,
  METADATA_ACTORS,
  METADATA_FIELD_LABELS,
  METADATA_TASKS,
  MISSING_METADATA_SLOTS,
  PERSONAL_DATA_CHECK,
  REFERENSI_WAKTU_OPTIONS,
  SUMMARY_COPY,
  TIPE_DATA_OPTIONS,
  TOTAL_STEPS,
  TRANSFER_OPTIONS,
  TRANSFER_SAMPLE_ROWS,
  countFilledMetadataFields,
  evaluateChoice,
  evaluateMetadataForm,
  evaluateMetadataTask,
  isMetadataFormFilled,
  needsPersonalDataAnswer,
  resolveExplicitCommitFeedback,
  type MetadataActor,
  type PersonalDataAnswer,
} from "@/domain/learning/kelas-6-3";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "./ila/ila-shell";
import "./langkah-6-3.css";

type Verdict = "idle" | "right" | "wrong";
type SaveState = "idle" | "saving" | "saved" | "error";

interface ChoiceScreenState {
  readonly selectedId: string | null;
  readonly verdict: Verdict;
  readonly wrongAttempts: number;
  readonly whyText: string;
}

interface BuilderScreenState {
  readonly verdict: Verdict | "unjudged";
  readonly invalidField: keyof MetadataVariabelFields | null;
  readonly whyText: string;
}

const INITIAL_CHOICE_STATE: ChoiceScreenState = {
  selectedId: null,
  verdict: "idle",
  wrongAttempts: 0,
  whyText: "",
};

const INITIAL_BUILDER_STATE: BuilderScreenState = {
  verdict: "idle",
  invalidField: null,
  whyText: "",
};

function MetadataDossierArtwork() {
  return (
    <svg
      className="l63-summary-svg"
      viewBox="0 0 340 164"
      fill="none"
      role="img"
      aria-label="Ilustrasi lembar metadata variabel dengan lima pita atribut dan segel akses"
    >
      {/* Blueprint drafting corner ticks */}
      <path
        d="M18 28V16H30M310 16H322V28M18 136V148H30M322 136V148H310"
        stroke="#009FE3"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Orbital drafting dots and spark accents */}
      <circle cx="42" cy="64" r="5" fill="#ECFAFD" stroke="#22B8CF" strokeWidth="1.8" />
      <circle cx="300" cy="48" r="4" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.8" />
      <path
        d="M48 112L51 119L58 122L51 125L48 132L45 125L38 122L45 119Z"
        fill="#EBF8FE"
        stroke="#009FE3"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="292" cy="118" r="3" fill="#36B9A0" />

      {/* Back fanned dossier tab */}
      <g transform="rotate(4 166 86)">
        <rect
          x="84"
          y="20"
          width="174"
          height="122"
          rx="14"
          fill="#ECFAFD"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
      </g>

      {/* Main tilted blueprint-dossier sheet with offset solid ink shadow */}
      <g transform="rotate(-2.5 162 84)">
        <rect x="76" y="24" width="180" height="122" rx="14" fill="#0E1A2B" />
        <rect
          x="70"
          y="18"
          width="180"
          height="122"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />

        {/* Dossier top header band */}
        <path
          d="M71 32C71 24.82 76.82 19 84 19H236C243.18 19 249 24.82 249 32V42H71V32Z"
          fill="#EBF8FE"
        />
        <line x1="70" y1="42" x2="250" y2="42" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="84" y="27" width="66" height="8" rx="4" fill="#0073A8" />
        <circle cx="233" cy="31" r="4" fill="#22B8CF" stroke="#0E1A2B" strokeWidth="1.4" />

        {/* 5 structured field ribbons */}
        <g>
          <rect
            x="84"
            y="53"
            width="150"
            height="12"
            rx="6"
            fill="#ECFAFD"
            stroke="#0E1A2B"
            strokeWidth="1.4"
          />
          <circle cx="92" cy="59" r="3.2" fill="#22B8CF" />
          <rect x="101" y="57" width="84" height="4" rx="2" fill="#0E1A2B" />
        </g>

        <g>
          <rect
            x="84"
            y="70"
            width="138"
            height="12"
            rx="6"
            fill="#EBF8FE"
            stroke="#0E1A2B"
            strokeWidth="1.4"
          />
          <circle cx="92" cy="76" r="3.2" fill="#009FE3" />
          <rect x="101" y="74" width="68" height="4" rx="2" fill="#0073A8" />
        </g>

        <g>
          <rect
            x="84"
            y="87"
            width="144"
            height="12"
            rx="6"
            fill="#E6FAF5"
            stroke="#0E1A2B"
            strokeWidth="1.4"
          />
          <circle cx="92" cy="93" r="3.2" fill="#36B9A0" />
          <rect x="101" y="91" width="76" height="4" rx="2" fill="#0F766E" />
        </g>

        <g>
          <rect
            x="84"
            y="104"
            width="130"
            height="12"
            rx="6"
            fill="#FFFBEB"
            stroke="#0E1A2B"
            strokeWidth="1.4"
          />
          <circle cx="92" cy="110" r="3.2" fill="#F59E0B" />
          <rect x="101" y="108" width="90" height="4" rx="2" fill="#B45309" />
        </g>

        <g>
          <rect
            x="84"
            y="121"
            width="108"
            height="12"
            rx="6"
            fill="#EBF8FE"
            stroke="#0E1A2B"
            strokeWidth="1.4"
          />
          <circle cx="92" cy="127" r="3.2" fill="#0073A8" />
          <rect x="101" y="125" width="58" height="4" rx="2" fill="#0073A8" />
        </g>
      </g>

      {/* Overlapping access seal shield with padlock emblem */}
      <g transform="translate(222 86)">
        <path
          d="M32 4L58 14V34C58 49.5 46.5 60.5 32 66C17.5 60.5 6 49.5 6 34V14L32 4Z"
          fill="#0E1A2B"
          transform="translate(3 4)"
        />
        <path
          d="M32 4L58 14V34C58 49.5 46.5 60.5 32 66C17.5 60.5 6 49.5 6 34V14L32 4Z"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M32 10L52 17.8V33.4C52 45.2 43.2 53.8 32 58.6C20.8 53.8 12 45.2 12 33.4V17.8L32 10Z"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Padlock shackle and body */}
        <path
          d="M25 31V25.5C25 21.63 28.13 18.5 32 18.5C35.87 18.5 39 21.63 39 25.5V31"
          stroke="#0E1A2B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect
          x="21"
          y="30"
          width="22"
          height="17"
          rx="4"
          fill="#F59E0B"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <circle cx="32" cy="37.5" r="2.2" fill="#0E1A2B" />
        <line x1="32" y1="39.5" x2="32" y2="42.5" stroke="#0E1A2B" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Langkah63({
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
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-6-3", TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);

  const [s1, setS1] = useState<ChoiceScreenState>(INITIAL_CHOICE_STATE);
  const [s2, setS2] = useState<BuilderScreenState>(INITIAL_BUILDER_STATE);
  const [draft, setDraft] = useState<Partial<MetadataVariabelFields>>({});
  const [personalData, setPersonalData] = useState<PersonalDataAnswer | null>(null);
  const [s3, setS3] = useState<ChoiceScreenState>(INITIAL_CHOICE_STATE);
  // Last screen: who does which task until the metadata is in INDAH (direct_instant)
  const [assignedIds, setAssignedIds] = useState<readonly string[]>([]);
  const [pickedTaskId, setPickedTaskId] = useState<string | null>(null);
  const [taskMisses, setTaskMisses] = useState<Readonly<Record<string, number>>>({});
  const [taskFeedback, setTaskFeedback] = useState<IlaDockFeedback | null>(null);
  const [whyOpen, setWhyOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const savingRef = useRef(false);

  const form: MetadataVariabelFields = {
    namaVariabel: draft.namaVariabel ?? dataku.metadataVariabel.namaVariabel,
    referensiWaktu: draft.referensiWaktu ?? dataku.metadataVariabel.referensiWaktu,
    tipeData: draft.tipeData ?? dataku.metadataVariabel.tipeData,
    aturanValidasi: draft.aturanValidasi ?? dataku.metadataVariabel.aturanValidasi,
    aksesUmum: draft.aksesUmum ?? dataku.metadataVariabel.aksesUmum,
  };

  const presetPlaceholder = getSectorMetadataPresets(dataku.sector).namaVariabel;
  const filledCount = countFilledMetadataFields(form);
  const asksPersonalData = needsPersonalDataAnswer(form, dataku);
  const allFilled = isMetadataFormFilled(form) && (!asksPersonalData || personalData !== null);

  const saveCompletion = useCallback(async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaveState("saving");
    try {
      await completeLangkah(6, 3);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    } finally {
      savingRef.current = false;
    }
  }, []);

  const handleReplay = useCallback(() => {
    setS1(INITIAL_CHOICE_STATE);
    setS2(INITIAL_BUILDER_STATE);
    setDraft({});
    setPersonalData(null);
    setS3(INITIAL_CHOICE_STATE);
    setAssignedIds([]);
    setPickedTaskId(null);
    setTaskMisses({});
    setTaskFeedback(null);
    setWhyOpen(false);
    setSaveState("idle");
    setIsCompleteView(false);
    clearStep();
  }, [clearStep]);

  const handleBack = useCallback(() => {
    if (step <= 0) return;
    setWhyOpen(false);
    setStep(step - 1);
  }, [setStep, step]);

  const updateFormField = <K extends keyof MetadataVariabelFields>(
    key: K,
    value: MetadataVariabelFields[K]
  ) => {
    if (s2.verdict !== "idle") return;
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleS1Primary = () => {
    if (s1.verdict === "right") {
      setWhyOpen(false);
      setStep(1);
      return;
    }
    if (s1.verdict === "wrong") {
      setWhyOpen(false);
      setS1((prev) => ({
        ...prev,
        selectedId: null,
        verdict: "idle",
        whyText: "",
      }));
      return;
    }
    const result = evaluateChoice(DISCOVERY_OPTIONS, s1.selectedId);
    if (result.status === "idle") return;
    setWhyOpen(false);
    setS1((prev) => ({
      ...prev,
      verdict: result.status,
      wrongAttempts: result.status === "wrong" ? prev.wrongAttempts + 1 : prev.wrongAttempts,
      whyText: result.whyText,
    }));
  };

  const handleS2Primary = () => {
    if (s2.verdict === "right" || s2.verdict === "unjudged") {
      setStep(2);
      return;
    }
    if (s2.verdict === "wrong") {
      setS2(INITIAL_BUILDER_STATE);
      return;
    }
    if (!allFilled) return;
    const result = evaluateMetadataForm(form, dataku, personalData);
    if (result.normalized) {
      updateDataku({
        ...dataku,
        metadataVariabel: result.normalized,
      });
      setDraft(result.normalized);
    }
    setS2({
      verdict: result.status,
      invalidField: result.invalidField,
      whyText: result.whyText,
    });
    if (result.invalidField) {
      // On a phone the field can be far above the message in the bottom bar
      document.getElementById(`l63-field-${result.invalidField}`)?.scrollIntoView({
        block: "center",
        behavior: prefersReduced ? "instant" : "smooth",
      });
    }
  };

  const handleS3Primary = () => {
    if (s3.verdict === "right") {
      setWhyOpen(false);
      setStep(3);
      return;
    }
    if (s3.verdict === "wrong") {
      setWhyOpen(false);
      setS3((prev) => ({
        ...prev,
        selectedId: null,
        verdict: "idle",
        whyText: "",
      }));
      return;
    }
    const result = evaluateChoice(TRANSFER_OPTIONS, s3.selectedId);
    if (result.status === "idle") return;
    setWhyOpen(false);
    setS3((prev) => ({
      ...prev,
      verdict: result.status,
      wrongAttempts: result.status === "wrong" ? prev.wrongAttempts + 1 : prev.wrongAttempts,
      whyText: result.whyText,
    }));
  };

  const openTasks = METADATA_TASKS.filter((task) => !assignedIds.includes(task.id));
  const activeTask = openTasks.find((task) => task.id === pickedTaskId) ?? openTasks[0];

  const handleAssignTask = (actor: MetadataActor) => {
    if (!activeTask) return;
    const result = evaluateMetadataTask(activeTask.id, actor);
    const misses = (taskMisses[activeTask.id] ?? 0) + (result.isCorrect ? 0 : 1);
    setWhyOpen(false);
    setTaskMisses((prev) => ({ ...prev, [activeTask.id]: misses }));
    if (result.isCorrect) setAssignedIds((prev) => [...prev, activeTask.id]);
    setTaskFeedback({
      kind: result.isCorrect ? "right" : "wrong",
      label: result.isCorrect ? "Tepat!" : "Belum tepat.",
      showWhy: result.isCorrect || misses >= 2,
      whyText: result.whyText,
    });
  };

  const handleS4Primary = () => {
    setWhyOpen(false);
    clearStep();
    setIsCompleteView(true);
    void saveCompletion();
  };

  // The consequence shows at once: the learner needs it to repair the form
  const builderFeedback: IlaDockFeedback | null =
    s2.verdict === "idle"
      ? null
      : {
          kind: s2.verdict === "unjudged" ? "info" : s2.verdict,
          label:
            s2.verdict === "right"
              ? "Tepat!"
              : s2.verdict === "unjudged"
                ? "Isian tersimpan."
                : s2.invalidField
                  ? `Belum tepat. Periksa ${METADATA_FIELD_LABELS[s2.invalidField]}.`
                  : "Belum tepat.",
          whyText: s2.whyText,
        };

  const activeFeedback =
    step === 0
      ? resolveExplicitCommitFeedback({
          verdict: s1.verdict,
          wrongAttempts: s1.wrongAttempts,
          rightWhy: s1.whyText,
          wrongWhy: s1.whyText,
        })
      : step === 1
        ? builderFeedback
        : step === 3
          ? taskFeedback
          : resolveExplicitCommitFeedback({
            verdict: s3.verdict,
            wrongAttempts: s3.wrongAttempts,
            rightWhy: s3.whyText,
            wrongWhy: s3.whyText,
          });

  const activeVerdict = step === 0 ? s1.verdict : step === 1 ? s2.verdict : s3.verdict;
  const primaryLabel =
    step === 3 || activeVerdict === "right" || activeVerdict === "unjudged"
      ? "Lanjut"
      : activeVerdict === "wrong"
        ? "Coba lagi"
        : "Periksa";
  const primaryDisabled =
    step === 0
      ? s1.verdict === "idle" && !s1.selectedId
      : step === 1
        ? s2.verdict === "idle" && !allFilled
        : step === 2
          ? s3.verdict === "idle" && !s3.selectedId
          : openTasks.length > 0;
  const onPrimary = [handleS1Primary, handleS2Primary, handleS3Primary, handleS4Primary][step];

  const promptCopy =
    step === 0
      ? {
          prompt: "Mengapa Aturan Validasi perlu ditulis sebelum berkas dari banyak petugas digabung?",
          subprompt: "Lihat satu kolom Dataku berikut yang masih belum punya keterangan lengkap.",
        }
      : step === 1
        ? {
            prompt: "Lengkapi 5 isian pertama metadata variabel untuk Dataku.",
            subprompt:
              "Pratinjau menunjukkan apa yang dibaca orang baru, bersama isian dari kartu Standar Datamu.",
          }
        : step === 3
          ? {
              prompt: "Siapa yang mengerjakan setiap tugas ini sampai metadata tercatat di INDAH?",
              subprompt:
                "INDAH adalah aplikasi BPS yang menghimpun metadata statistik. Pilih satu tugas, lalu ketuk pelakunya.",
            }
          : {
            prompt:
              'OPD lain menyiapkan tabel penerima bantuan berisi NIK dan alamat rumah. Apa isi "Apakah Variabel dapat Diakses Umum?"',
            subprompt: "Putuskan berdasarkan perlindungan data individu sebelum tabel masuk ke portal.",
          };

  // Five of the INDAH entries are already on the Standar Data card of 5.3
  const standarRows = [
    { key: "Konsep", value: dataku.standarData.konsep.trim() },
    { key: "Definisi", value: dataku.standarData.definisi.trim() },
    { key: "Klasifikasi", value: dataku.standarData.klasifikasi.trim() },
    { key: "Ukuran", value: dataku.standarData.ukuran.trim() },
    { key: "Satuan", value: dataku.standarData.satuan.trim() },
  ];
  const previewRows: readonly { readonly key: string; readonly value: string }[] = [
    ...standarRows,
    { key: "Nama Variabel", value: form.namaVariabel.trim() },
    { key: "Referensi Waktu", value: form.referensiWaktu },
    { key: "Tipe Data", value: form.tipeData },
    { key: "Aturan Validasi", value: form.aturanValidasi },
    {
      key: "Akses Umum",
      value:
        form.aksesUmum === "Ya"
          ? "Ya, dapat diakses umum"
          : form.aksesUmum === "Tidak"
            ? "Tidak, terbatas atau individu"
            : "",
    },
  ];

  const transitionSnappy = resolveMotionTransition("springSnappy", prefersReduced);

  return (
    <IlaShell
      title={title}
      stepId="6.3"
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={isCompleteView ? undefined : promptCopy.prompt}
      subprompt={isCompleteView ? undefined : promptCopy.subprompt}
      wide={!isCompleteView && (step === 1 || step === 3)}
      canGoBack={!isCompleteView && step > 0}
      onBack={handleBack}
      feedback={isCompleteView ? null : activeFeedback}
      whyOpen={step === 1 ? undefined : whyOpen}
      onToggleWhy={activeFeedback?.showWhy ? () => setWhyOpen((open) => !open) : undefined}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_COPY.conceptTitle}
          visual={<MetadataDossierArtwork />}
          ruleText={SUMMARY_COPY.ruleText}
          conceptNote={
            <>
              Metadata variabel untuk <strong>{dataku.name}</strong> sudah tersimpan agar pembaca
              baru langsung memahami aturan isian dan status aksesnya.
            </>
          }
          saveState={saveState}
          onRetrySave={() => void saveCompletion()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : null}

      {!isCompleteView && step === 0 ? (
        <>
          <section className="l63-spec-sheet" aria-label="Spesifikasi kolom Dataku">
            <div className="l63-spec-head">
              <h2 className="l63-spec-title">{dataku.name}</h2>
              <p className="l63-spec-producer">{dataku.producer}</p>
            </div>
            <ul className="l63-spec-rows">
              {MISSING_METADATA_SLOTS.map((slot) => (
                <li key={slot} className="l63-spec-row">
                  <span className="l63-spec-key">{slot}</span>
                  <span className="l63-missing-badge" aria-label="Belum diisi">
                    ?
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Alasan menuliskan Aturan Validasi"
          >
            {DISCOVERY_OPTIONS.map((option) => {
              const isSelected = s1.selectedId === option.id;
              const locked = s1.verdict !== "idle";
              const stateClass =
                s1.verdict === "right" && isSelected
                  ? "ila-choice-card--right"
                  : s1.verdict === "wrong" && isSelected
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
                  disabled={locked}
                  className={`ila-choice-card ${stateClass}`}
                  onClick={() => {
                    if (locked) return;
                    setS1((prev) => ({ ...prev, selectedId: option.id }));
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {!isCompleteView && step === 1 ? (
        <div className="l63-builder">
          <div className="l63-form-sheet">
            <div className="l63-field" id="l63-field-namaVariabel">
              <label htmlFor="l63-nama-variabel" className="l63-field-label">
                Nama Variabel
              </label>
              <input
                id="l63-nama-variabel"
                type="text"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={s2.invalidField === "namaVariabel"}
                disabled={s2.verdict !== "idle"}
                value={form.namaVariabel}
                onChange={(event) => updateFormField("namaVariabel", event.target.value)}
                placeholder={`mis. ${presetPlaceholder}`}
                className={`l63-input ${
                  s2.verdict === "wrong" && s2.invalidField === "namaVariabel"
                    ? "l63-input--wrong"
                    : ""
                }`}
              />
            </div>

            <div className="l63-field" id="l63-field-referensiWaktu">
              <span className="l63-field-label" id="l63-ref-label">
                Referensi Waktu
              </span>
              <div
                className="l63-chip-group"
                role="radiogroup"
                aria-labelledby="l63-ref-label"
                aria-invalid={s2.invalidField === "referensiWaktu"}
              >
                {REFERENSI_WAKTU_OPTIONS.map((option) => {
                  const selected = form.referensiWaktu === option;
                  const stateClass =
                    s2.verdict === "right" && selected
                      ? "l63-chip--right"
                      : s2.verdict === "wrong" &&
                          s2.invalidField === "referensiWaktu" &&
                          selected
                        ? "l63-chip--wrong"
                        : selected
                          ? "l63-chip--selected"
                          : "";
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={s2.verdict !== "idle"}
                      className={`l63-chip ${stateClass}`}
                      onClick={() => updateFormField("referensiWaktu", option)}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="l63-field" id="l63-field-tipeData">
              <span className="l63-field-label" id="l63-type-label">
                Tipe Data
              </span>
              <div
                className="l63-chip-group"
                role="radiogroup"
                aria-labelledby="l63-type-label"
                aria-invalid={s2.invalidField === "tipeData"}
              >
                {TIPE_DATA_OPTIONS.map((option) => {
                  const selected = form.tipeData === option;
                  const stateClass =
                    s2.verdict === "right" && selected
                      ? "l63-chip--right"
                      : s2.verdict === "wrong" && s2.invalidField === "tipeData" && selected
                        ? "l63-chip--wrong"
                        : selected
                          ? "l63-chip--selected"
                          : "";
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={s2.verdict !== "idle"}
                      className={`l63-chip ${stateClass}`}
                      onClick={() => updateFormField("tipeData", option)}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="l63-field" id="l63-field-aturanValidasi">
              <span className="l63-field-label" id="l63-validation-label">
                Aturan Validasi
              </span>
              <div
                className="l63-chip-group"
                role="radiogroup"
                aria-labelledby="l63-validation-label"
                aria-invalid={s2.invalidField === "aturanValidasi"}
              >
                {ATURAN_VALIDASI_OPTIONS.map((option) => {
                  const selected = form.aturanValidasi === option;
                  const stateClass =
                    s2.verdict === "right" && selected
                      ? "l63-chip--right"
                      : s2.verdict === "wrong" &&
                          s2.invalidField === "aturanValidasi" &&
                          selected
                        ? "l63-chip--wrong"
                        : selected
                          ? "l63-chip--selected"
                          : "";
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={s2.verdict !== "idle"}
                      className={`l63-chip ${stateClass}`}
                      onClick={() => updateFormField("aturanValidasi", option)}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="l63-field" id="l63-field-aksesUmum">
              <span className="l63-field-label" id="l63-access-label">
                Apakah Variabel dapat Diakses Umum?
              </span>
              <div
                className="l63-access-group"
                role="radiogroup"
                aria-labelledby="l63-access-label"
                aria-invalid={s2.invalidField === "aksesUmum"}
              >
                {AKSES_UMUM_OPTIONS.map((option) => {
                  const selected = form.aksesUmum === option.value;
                  const stateClass =
                    s2.verdict === "right" && selected
                      ? "l63-chip--right"
                      : s2.verdict === "wrong" && s2.invalidField === "aksesUmum" && selected
                        ? "l63-chip--wrong"
                        : selected
                          ? "l63-chip--selected"
                          : "";
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={s2.verdict !== "idle"}
                      className={`l63-chip l63-access-chip ${stateClass}`}
                      onClick={() => updateFormField("aksesUmum", option.value)}
                    >
                      <span>{option.label}</span>
                      <span className="l63-access-detail">{option.detail}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {asksPersonalData ? (
              <div className="l63-field">
                <span id="l63-personal-question" className="l63-field-label">
                  {PERSONAL_DATA_CHECK.question}
                </span>
                <div
                  className="l63-chip-group"
                  role="radiogroup"
                  aria-labelledby="l63-personal-question"
                >
                  {PERSONAL_DATA_CHECK.options.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={personalData === option.id}
                      disabled={s2.verdict !== "idle"}
                      className={`l63-chip ${
                        personalData === option.id ? "l63-chip--selected" : ""
                      }`}
                      onClick={() => setPersonalData(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="l63-preview-sheet" aria-label="Pratinjau Pembaca Baru">
            <div className="l63-preview-head">
              <h2 className="l63-preview-title">Pratinjau Pembaca Baru</h2>
              <span className="l63-preview-count">
                {filledCount + standarRows.filter((row) => row.value).length} dari 13 isian INDAH
              </span>
            </div>
            <div className="l63-preview-artifact">
              <p className="l63-preview-dataname">{dataku.name}</p>
              <p className="l63-preview-producer">{dataku.producer}</p>
            </div>
            <dl className="l63-preview-list">
              {previewRows.map((row) => (
                <div key={row.key} className="l63-preview-row">
                  <dt className="l63-preview-key">{row.key}</dt>
                  <dd className="l63-preview-val">
                    {row.value ? (
                      <motion.span
                        key={row.value}
                        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={transitionSnappy}
                        style={{ display: "inline-block" }}
                      >
                        {row.value}
                      </motion.span>
                    ) : (
                      <span className="l63-missing-badge" aria-label="Belum diisi">
                        ?
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      ) : null}

      {!isCompleteView && step === 2 ? (
        <>
          <div className="l63-transfer-block">
            <div className="ila-table-wrap">
              <table className="ila-table">
                <thead>
                  <tr>
                    <th className="ila-num-col">No</th>
                    <th>NIK</th>
                    <th>Alamat Rumah</th>
                    <th>Status Bantuan</th>
                  </tr>
                </thead>
                <tbody>
                  {TRANSFER_SAMPLE_ROWS.map((row) => (
                    <tr key={row.no}>
                      <td className="ila-num-col">{row.no}</td>
                      <td>{row.nikMasked}</td>
                      <td>{row.address}</td>
                      <td>{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="ila-table-note">Tabel contoh</p>
          </div>

          <div
            className="ila-choice-list"
            role="radiogroup"
            aria-label="Pilihan status akses umum untuk tabel penerima bantuan"
          >
            {TRANSFER_OPTIONS.map((option) => {
              const isSelected = s3.selectedId === option.id;
              const locked = s3.verdict !== "idle";
              const stateClass =
                s3.verdict === "right" && isSelected
                  ? "ila-choice-card--right"
                  : s3.verdict === "wrong" && isSelected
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
                  disabled={locked}
                  className={`ila-choice-card ${stateClass}`}
                  onClick={() => {
                    if (locked) return;
                    setS3((prev) => ({ ...prev, selectedId: option.id }));
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {!isCompleteView && step === 3 ? (
        <div className="l63-path">
          {openTasks.length > 0 ? (
            <div className="l63-path-tasks" role="group" aria-label="Tugas yang belum punya pelaku">
              {openTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  aria-pressed={task === activeTask}
                  className={`ila-choice-card ${task === activeTask ? "ila-choice-card--selected" : ""}`}
                  onClick={() => setPickedTaskId(task.id)}
                >
                  {task.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="l63-path-actors">
            {METADATA_ACTORS.map((actor) => (
              <button
                key={actor.id}
                type="button"
                className="l63-path-actor"
                disabled={openTasks.length === 0}
                onClick={() => handleAssignTask(actor.id)}
              >
                <span className="l63-path-actor-name">{actor.label}</span>
                {METADATA_TASKS.filter(
                  (task) => task.actor === actor.id && assignedIds.includes(task.id)
                ).map((task) => (
                  <motion.span
                    key={task.id}
                    className="l63-path-done"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={transitionSnappy}
                  >
                    {task.label}
                  </motion.span>
                ))}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </IlaShell>
  );
}
