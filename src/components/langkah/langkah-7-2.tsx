"use client";

import { useCallback, useState } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import {
  KELAS_7_2_TOTAL_STEPS,
  S1_COLUMNS,
  S1_ROWS,
  S2_QUESTION,
  S2_ROWS,
  S3_AGE_OPTIONS,
  S3_AREA_NAMES,
  S3_AREA_OPTIONS,
  S3_INITIAL_SELECTION,
  S3_SAFE_WHY,
  S4_PREVIEW_ROWS,
  S4_QUESTION,
  SELF_CHECK,
  SUMMARY_CONCEPT_NOTE,
  SUMMARY_CONCEPT_TITLE,
  SUMMARY_RULE_TEXT,
  evaluateS1ColumnTap,
  getS3Table,
  isS3SafeToPublish,
  type S1ColumnId,
  type S3Selection,
} from "@/domain/learning/kelas-7-2";
import { DatakuSelfCheck } from "./dataku-self-check";
import { useChoiceAnswers } from "./langkah-7-choice";
import "./langkah-7-2.css";

interface Langkah72Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

function KerahasiaanSummaryArt() {
  return (
    <svg
      className="l72-summary-svg"
      viewBox="0 0 420 156"
      fill="none"
      role="img"
      aria-label="Ilustrasi kartu identitas melewati perisai pelindung dan berubah menjadi batang agregat anonim"
    >
      {/* Subtle orbital accent dots and ticks */}
      <circle cx="44" cy="116" r="4" fill="#F59E0B" opacity="0.9" />
      <circle cx="152" cy="24" r="3.5" fill="#A855F7" />
      <circle cx="384" cy="40" r="4.5" fill="#36B9A0" />
      <circle cx="352" cy="134" r="3" fill="#009FE3" />
      <path
        d="M116 130l6 6m0-6l-6 6"
        stroke="#0E1A2B"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M276 22v10m-5-5h10"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Trajectory curves guiding eye diagonally through the prism */}
      <path
        d="M128 54 C156 54, 168 62, 184 72"
        stroke="#A855F7"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="4 5"
      />
      <path
        d="M238 84 C258 92, 268 100, 290 100"
        stroke="#36B9A0"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Angled ID-badge card (upper-left) */}
      <g transform="translate(34 18) rotate(-8)">
        <rect
          x="3"
          y="4"
          width="96"
          height="64"
          rx="12"
          fill="#F3E8FF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <rect
          x="0"
          y="0"
          width="96"
          height="64"
          rx="12"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {/* Badge clip notch */}
        <rect x="38" y="-5" width="20" height="9" rx="4.5" fill="#A855F7" stroke="#0E1A2B" strokeWidth="1.6" />
        {/* Avatar silhouette */}
        <circle cx="24" cy="30" r="10" fill="#F3E8FF" stroke="#A855F7" strokeWidth="1.8" />
        <path
          d="M12 50c2-7 8-10 12-10s10 3 12 10"
          fill="#F3E8FF"
          stroke="#0E1A2B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Masked identifier lines */}
        <rect x="44" y="20" width="38" height="7" rx="3.5" fill="#A855F7" stroke="#0E1A2B" strokeWidth="1.4" />
        <rect x="44" y="34" width="32" height="7" rx="3.5" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.4" />
        <rect x="44" y="47" width="22" height="5" rx="2.5" fill="#DCE5EE" />
      </g>

      {/* Center protective faceted shield prism */}
      <g transform="translate(174 30)">
        {/* Slight offset depth backing */}
        <path
          d="M40 4 L72 17 V51 C72 74 56 90 40 99 C24 90 8 74 8 51 V17 Z"
          fill="#009FE3"
          opacity="0.22"
          transform="translate(4 5)"
        />
        {/* Main shield body */}
        <path
          d="M40 4 L72 17 V51 C72 74 56 90 40 99 C24 90 8 74 8 51 V17 Z"
          fill="#EBF8FE"
          stroke="#0E1A2B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Faceted Sky Azure prism planes */}
        <path
          d="M40 4 L72 17 V51 C72 74 56 90 40 99 Z"
          fill="#009FE3"
          opacity="0.28"
        />
        <path
          d="M40 16 L60 24 V49 C60 66 50 78 40 85 C30 78 20 66 20 49 V24 Z"
          fill="#FFFFFF"
          stroke="#009FE3"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Vertical prism ridge + safe lock bar */}
        <line x1="40" y1="4" x2="40" y2="99" stroke="#0E1A2B" strokeWidth="1.5" opacity="0.3" />
        <rect x="30" y="45" width="20" height="16" rx="4" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.8" />
        <path
          d="M34 45 V39 C34 35.6 36.7 33 40 33 C43.3 33 46 35.6 46 39 V45"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="40" cy="53" r="2.2" fill="#0E1A2B" />
      </g>

      {/* Anonymous aggregate bars + gathered dots (lower-right) */}
      <g transform="translate(284 48)">
        <line x1="4" y1="84" x2="108" y2="84" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />

        {/* Bar 1 (Teal) */}
        <rect x="14" y="44" width="22" height="40" rx="6" fill="#E6F7F4" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="14" y="56" width="22" height="28" rx="6" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.6" />

        {/* Bar 2 (Sky Azure - tallest aggregate) */}
        <rect x="44" y="18" width="24" height="66" rx="6" fill="#EBF8FE" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="44" y="34" width="24" height="50" rx="6" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.6" />

        {/* Bar 3 (Warm Amber accent aggregate) */}
        <rect x="76" y="34" width="22" height="50" rx="6" fill="#FFFBEB" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="76" y="50" width="22" height="34" rx="6" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.6" />

        {/* Anonymous gathered dots floating above bars */}
        <circle cx="20" cy="34" r="3.2" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="30" cy="30" r="3.2" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="51" cy="8" r="3.2" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="61" cy="11" r="3.2" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="83" cy="24" r="3.2" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.5" />
        <circle cx="92" cy="20" r="3.2" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function Langkah72({ title, nextHref, nextLabel }: Langkah72Props) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-2", KELAS_7_2_TOTAL_STEPS);
  const choices = useChoiceAnswers();
  const [isComplete, setIsComplete] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const [redacted, setRedacted] = useState<readonly S1ColumnId[]>([]);
  const [wrongColumn, setWrongColumn] = useState<S1ColumnId | null>(null);
  const [s1Feedback, setS1Feedback] = useState<IlaDockFeedback | null>(null);
  const [selection, setSelection] = useState<S3Selection>(S3_INITIAL_SELECTION);
  const [touched, setTouched] = useState(false);
  const [selfAnswer, setSelfAnswer] = useState<string | null>(null);

  const identifiers = S1_COLUMNS.filter((col) => col.isDirectIdentifier).length;
  const s3 = getS3Table(selection);

  const saveCompletion = useCallback(async () => {
    setSaveState("saving");
    try {
      await completeLangkah(7, 2);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, []);

  const openSummary = () => {
    clearStep();
    setIsComplete(true);
    void saveCompletion();
  };

  const handleColumnTap = (columnId: S1ColumnId) => {
    if (redacted.length === identifiers) return;
    const result = evaluateS1ColumnTap(columnId, redacted);
    setRedacted(result.redacted);
    setWrongColumn(result.isCorrect ? null : columnId);
    setS1Feedback({
      kind: result.isCorrect ? "right" : "wrong",
      label: result.label,
      whyText: result.whyText,
    });
  };

  const change = (next: Partial<S3Selection>) => {
    setSelection({ ...selection, ...next });
    setTouched(true);
  };

  const handleReplay = () => {
    setRedacted([]);
    setWrongColumn(null);
    setS1Feedback(null);
    setSelection(S3_INITIAL_SELECTION);
    setTouched(false);
    setSelfAnswer(null);
    choices.reset();
    setSaveState("idle");
    setIsComplete(false);
    clearStep();
  };

  let s3Feedback: IlaDockFeedback | null = null;
  if (s3.isSafe) {
    s3Feedback = { kind: "right", label: "Tepat!", whyText: S3_SAFE_WHY };
  } else if (touched) {
    s3Feedback = { kind: "info", label: `${s3.smallCells} sel masih di bawah 10 orang.` };
  }

  const screens = [
    {
      prompt: "Kolom mana yang tidak boleh ikut terbit?",
      subprompt: "Draf tabel bantuan sosial ini masih memuat data warga. Ketuk kolomnya.",
      feedback: s1Feedback,
      primaryLabel: "Lanjut",
      primaryDisabled: redacted.length < identifiers,
      onPrimary: () => setStep(1),
    },
    {
      prompt: S2_QUESTION.prompt,
      subprompt: S2_QUESTION.subprompt,
      ...choices.dock(S2_QUESTION, () => setStep(2)),
    },
    {
      prompt: "Atur tabel sampai setiap sel aman untuk terbit.",
      subprompt:
        "Di latihan ini batasnya 10 orang per sel. Angka itu hanya contoh. Batas sebenarnya ditentukan aturan OPD-mu atau arahan Pembina Data.",
      feedback: s3Feedback,
      primaryLabel: "Lanjut",
      primaryDisabled: !s3.isSafe,
      onPrimary: () => setStep(3),
    },
    {
      prompt: S4_QUESTION.prompt,
      subprompt: S4_QUESTION.subprompt,
      ...choices.dock(S4_QUESTION, () => setStep(4)),
    },
    {
      prompt: SELF_CHECK.prompt,
      subprompt: "Jawab sesuai keadaan berkasmu. Jawaban belum juga boleh.",
      feedback: null,
      primaryLabel: "Lihat ringkasan",
      primaryDisabled: !selfAnswer,
      onPrimary: openSummary,
    },
  ];
  const screen = screens[step] ?? screens[0]!;

  return (
    <IlaShell
      title={title}
      stepId="7.2"
      currentStep={step}
      totalSteps={KELAS_7_2_TOTAL_STEPS}
      isCompleteView={isComplete}
      prompt={screen.prompt}
      subprompt={screen.subprompt}
      wide={!isComplete && step === 0}
      canGoBack={!isComplete && step > 0}
      onBack={() => setStep(step - 1)}
      feedback={isComplete ? null : screen.feedback}
      primaryLabel={screen.primaryLabel}
      primaryDisabled={screen.primaryDisabled}
      onPrimary={screen.onPrimary}
    >
      {isComplete ? (
        <IlaSummaryCard
          conceptTitle={SUMMARY_CONCEPT_TITLE}
          visual={<KerahasiaanSummaryArt />}
          ruleText={SUMMARY_RULE_TEXT}
          conceptNote={SUMMARY_CONCEPT_NOTE}
          saveState={saveState}
          onRetrySave={() => void saveCompletion()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : step === 0 ? (
        <div className="ila-table-wrap">
          <table className="ila-table l72-table">
            <thead>
              <tr>
                {S1_COLUMNS.map((col) => {
                  const isRedacted = redacted.includes(col.id);
                  const tone = isRedacted ? "redacted" : wrongColumn === col.id ? "amber" : null;
                  return (
                    <th key={col.id} scope="col" className="l72-table-th">
                      <button
                        type="button"
                        className={`l72-table-col-btn ${tone ? `l72-table-col-btn--${tone}` : ""}`}
                        aria-pressed={isRedacted}
                        onClick={() => handleColumnTap(col.id)}
                      >
                        <span>{col.label}</span>
                        {isRedacted ? <span className="l72-col-state">Dihapus</span> : null}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {S1_ROWS.map((row) => (
                <tr key={row.id}>
                  {S1_COLUMNS.map((col) => {
                    const isRedacted = redacted.includes(col.id);
                    const tone = isRedacted
                      ? "l72-cell-redacted"
                      : wrongColumn === col.id
                        ? "l72-cell-amber"
                        : "";
                    return (
                      <td
                        key={col.id}
                        className={`l72-cell-interactive ${tone}`}
                        onClick={() => handleColumnTap(col.id)}
                      >
                        {isRedacted ? (
                          <span className="l72-redact-bar" aria-label="Nilai dihapus" />
                        ) : (
                          row[col.id]
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : step === 1 ? (
        <div className="l72-stage">
          <div className="ila-table-wrap">
            <table className="ila-table l72-table">
              <thead>
                <tr>
                  <th scope="col">Wilayah</th>
                  <th scope="col">Usia</th>
                  <th scope="col">Kondisi</th>
                  <th scope="col" className="ila-num-col">
                    Orang
                  </th>
                </tr>
              </thead>
              <tbody>
                {S2_ROWS.map((row) => (
                  <tr key={row.id}>
                    <td>{row.wilayah}</td>
                    <td>{row.usia}</td>
                    <td>{row.kondisi}</td>
                    <td className="ila-num-col">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {choices.list(S2_QUESTION)}
        </div>
      ) : step === 2 ? (
        <div className="l72-stage">
          <div className="l72-controls">
            <div className="l72-control-group">
              <span className="l72-control-label" id="l72-age-label">
                Kelompok usia
              </span>
              <div className="l72-segmented" role="group" aria-labelledby="l72-age-label">
                {S3_AGE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selection.ageGrouping === option.id}
                    className={`l72-seg-btn ${
                      selection.ageGrouping === option.id ? "l72-seg-btn--active" : ""
                    }`}
                    onClick={() => change({ ageGrouping: option.id })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="l72-control-group">
              <span className="l72-control-label" id="l72-area-label">
                Wilayah
              </span>
              <div className="l72-segmented" role="group" aria-labelledby="l72-area-label">
                {S3_AREA_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selection.areaLevel === option.id}
                    className={`l72-seg-btn ${
                      selection.areaLevel === option.id ? "l72-seg-btn--active" : ""
                    }`}
                    onClick={() => change({ areaLevel: option.id })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ila-table-wrap" aria-live="polite">
            <table className="ila-table l72-table">
              <caption className="l72-caption">
                Jumlah warga menurut kondisi kesehatan di {S3_AREA_NAMES[selection.areaLevel]}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Usia</th>
                  <th scope="col" className="ila-num-col">
                    Umum
                  </th>
                  <th scope="col" className="ila-num-col">
                    Langka
                  </th>
                </tr>
              </thead>
              <tbody>
                {s3.rows.map((row) => (
                  <tr key={row.usia}>
                    <td>{row.usia}</td>
                    {[row.umum, row.langka].map((count, index) => (
                      <td
                        key={index}
                        className={`ila-num-col ${isS3SafeToPublish(count) ? "" : "l72-cell-small"}`}
                      >
                        {count}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : step === 3 ? (
        <div className="l72-stage">
          <div className="ila-table-wrap">
            <table className="ila-table l72-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col">Jenjang</th>
                  <th scope="col">Nama Siswa</th>
                  <th scope="col">NISN</th>
                  <th scope="col" className="ila-num-col">
                    Penghasilan Ortu
                  </th>
                </tr>
              </thead>
              <tbody>
                {S4_PREVIEW_ROWS.map((row) => (
                  <tr key={row.id}>
                    <td>{row.kecamatan}</td>
                    <td>{row.jenjang}</td>
                    <td>{row.namaSiswa}</td>
                    <td>{row.nisn}</td>
                    <td className="ila-num-col">{row.penghasilanOrtu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {choices.list(S4_QUESTION)}
        </div>
      ) : (
        <DatakuSelfCheck check={SELF_CHECK} selectedId={selfAnswer} onSelect={setSelfAnswer} />
      )}
    </IlaShell>
  );
}
