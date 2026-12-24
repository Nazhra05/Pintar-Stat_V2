"use client";

import { useCallback, useState } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  formatIdNumber,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import {
  KECAMATAN_RECORDS,
  S2_QUESTION,
  S3_LATE_SUBMISSION_ID,
  S3_QUESTION,
  S4_ROWS,
  SELF_CHECK,
  TOTAL_STEPS,
  computeS3Records,
  evaluateS1Tap,
  judgeS4Pick,
  kecamatanName,
  sumReportedKecamatan,
  type KecamatanId,
} from "@/domain/learning/kelas-7-2";
import { DatakuSelfCheck } from "./dataku-self-check";
import { useChoiceAnswers } from "./langkah-7-choice";
import "./langkah-7-2.css";

const REPORTED = KECAMATAN_RECORDS.filter((record) => record.reportedValue !== null);
const AFTER_LATE_REPORT = computeS3Records(KECAMATAN_RECORDS);

function KelengkapanSummaryArt() {
  return (
    <svg
      className="l72-summary-svg"
      viewBox="0 0 360 156"
      fill="none"
      role="img"
      aria-label="Ilustrasi tujuh petak wilayah Solok Selatan dengan petak terakhir masuk tepat ke tempatnya"
    >
      {/* Subtle connection lines between territory tiles */}
      <path
        d="M84 56L136 52M136 52L204 54M136 96L204 76M204 54L266 44M204 76L266 96"
        stroke="#DCE5EE"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Tile 1: Koto Parik Gadang Diateh (West) - Teal */}
      <rect x="44" y="34" width="46" height="82" rx="10" fill="#0E1A2B" />
      <rect
        x="42"
        y="30"
        width="46"
        height="82"
        rx="10"
        fill="#36B9A0"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="52" y="42" width="18" height="6" rx="3" fill="#FFFFFF" opacity="0.85" />

      {/* Tile 2: Sungai Pagu (Center-West) - Sky Soft */}
      <rect x="100" y="32" width="54" height="36" rx="10" fill="#0E1A2B" />
      <rect
        x="98"
        y="28"
        width="54"
        height="36"
        rx="10"
        fill="#BAE6FD"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="109" y="41" width="22" height="5" rx="2.5" fill="#0E1A2B" opacity="0.22" />

      {/* Tile 3: Pauh Duo (South-West) - White */}
      <rect x="100" y="80" width="54" height="40" rx="10" fill="#0E1A2B" />
      <rect
        x="98"
        y="76"
        width="54"
        height="40"
        rx="10"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="109" y="92" width="26" height="5" rx="2.5" fill="#009FE3" opacity="0.55" />

      {/* Tile 4: Sangir (Center) - Plum */}
      <rect x="164" y="36" width="58" height="72" rx="12" fill="#0E1A2B" />
      <rect
        x="162"
        y="32"
        width="58"
        height="72"
        rx="12"
        fill="#A855F7"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="191" cy="60" r="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" />
      <rect x="176" y="78" width="30" height="5" rx="2.5" fill="#FFFFFF" opacity="0.85" />

      {/* Tile 5: Sangir Batang Hari (North-East) - White */}
      <rect x="234" y="24" width="60" height="36" rx="10" fill="#0E1A2B" />
      <rect
        x="232"
        y="20"
        width="60"
        height="36"
        rx="10"
        fill="#FFFFFF"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="244" y="34" width="24" height="5" rx="2.5" fill="#0E1A2B" opacity="0.2" />

      {/* Tile 6: Sangir Jujuan (East) - Teal Soft */}
      <rect x="234" y="70" width="60" height="34" rx="10" fill="#0E1A2B" />
      <rect
        x="232"
        y="66"
        width="60"
        height="34"
        rx="10"
        fill="#36B9A0"
        opacity="0.32"
        stroke="#0E1A2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Open target slot for Tile 7 (South-East) */}
      <rect
        x="232"
        y="110"
        width="62"
        height="30"
        rx="9"
        fill="#EBF8FE"
        stroke="#009FE3"
        strokeWidth="1.8"
        strokeDasharray="5 4"
      />

      {/* Tile 7: Clicking cleanly into place - Sky Azure */}
      <g transform="translate(248 92) rotate(-6)">
        <rect x="2" y="4" width="62" height="30" rx="9" fill="#0E1A2B" />
        <rect
          x="0"
          y="0"
          width="62"
          height="30"
          rx="9"
          fill="#009FE3"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="11" y="12" width="28" height="5" rx="2.5" fill="#FFFFFF" />
      </g>

      {/* Warm Amber snap-spark accents (no gradients, no filters) */}
      <path
        d="M318 84L326 78M322 98L332 98M308 74L310 64"
        stroke="#F59E0B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="29" cy="112" r="4" fill="#F59E0B" />
      <circle cx="152" cy="16" r="3.5" fill="#009FE3" />
    </svg>
  );
}

export function Langkah72({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-2", TOTAL_STEPS);
  const choices = useChoiceAnswers();
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const [found, setFound] = useState<readonly KecamatanId[]>([]);
  const [s1LastWrongId, setS1LastWrongId] = useState<KecamatanId | null>(null);
  const [s1Feedback, setS1Feedback] = useState<IlaDockFeedback | null>(null);
  const [s4Pick, setS4Pick] = useState<KecamatanId | null>(null);
  const [selfAnswer, setSelfAnswer] = useState<string | null>(null);

  const s1Complete = found.length === KECAMATAN_RECORDS.length - REPORTED.length;
  const s4Result = s4Pick ? judgeS4Pick(s4Pick) : null;
  const s4Solved = Boolean(s4Result?.isCorrect);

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
    setIsCompleteView(true);
    void saveCompletion();
  };

  const handleS1Tap = (id: KecamatanId) => {
    if (s1Complete) return;
    const result = evaluateS1Tap(KECAMATAN_RECORDS, found, id);
    setFound(result.found);
    setS1LastWrongId(result.isCorrect ? null : id);
    setS1Feedback({
      kind: result.isCorrect ? "right" : "wrong",
      label: result.label,
      whyText: result.whyText,
    });
  };

  const handleReplay = () => {
    setFound([]);
    setS1LastWrongId(null);
    setS1Feedback(null);
    setS4Pick(null);
    setSelfAnswer(null);
    choices.reset();
    setSaveState("idle");
    setIsCompleteView(false);
    clearStep();
  };

  const screens = [
    {
      prompt: "Kecamatan mana yang tidak ada di tabel ini?",
      subprompt: "Tabel bantuan pangan ini akan direkap. Cocokkan dengan daftar kecamatan di bawahnya.",
      feedback: s1Feedback,
      primaryLabel: "Lanjut",
      primaryDisabled: !s1Complete,
      onPrimary: () => setStep(1),
    },
    {
      prompt: S2_QUESTION.prompt,
      subprompt: S2_QUESTION.subprompt,
      ...choices.dock(S2_QUESTION, () => setStep(2)),
    },
    {
      prompt: S3_QUESTION.prompt,
      subprompt: S3_QUESTION.subprompt,
      ...choices.dock(S3_QUESTION, () => setStep(3)),
    },
    {
      prompt: "Satu angka di tabel ini tidak boleh ikut terkirim. Yang mana?",
      subprompt: "Rekap siswa SD yang putus sekolah dari Dinas Pendidikan.",
      feedback: s4Result
        ? ({
            kind: s4Result.isCorrect ? "right" : "wrong",
            label: s4Result.isCorrect ? "Tepat!" : "Belum tepat.",
            whyText: s4Result.whyText,
          } satisfies IlaDockFeedback)
        : null,
      primaryLabel: "Lanjut",
      primaryDisabled: !s4Solved,
      onPrimary: () => setStep(4),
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
      totalSteps={TOTAL_STEPS}
      isCompleteView={isCompleteView}
      prompt={screen.prompt}
      subprompt={screen.subprompt}
      canGoBack={!isCompleteView && step > 0}
      onBack={() => setStep(step - 1)}
      feedback={isCompleteView ? null : screen.feedback}
      primaryLabel={screen.primaryLabel}
      primaryDisabled={screen.primaryDisabled}
      onPrimary={screen.onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Kelengkapan Data"
          visual={<KelengkapanSummaryArt />}
          ruleText="Pastikan seluruh cakupan wilayah atau unit pelapor tercatat lengkap dan kosongnya laporan ditandai jelas sebelum tabel dikompilasi."
          conceptNote="Baris yang hilang terlihat kalau kamu cocokkan dengan daftar lengkap. Angka 0 hasil laporan berbeda dari laporan yang belum masuk."
          saveState={saveState}
          onRetrySave={() => void saveCompletion()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : step === 0 ? (
        <>
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col" className="ila-num-col">
                    Penerima (keluarga)
                  </th>
                </tr>
              </thead>
              <tbody>
                {REPORTED.map((record) => (
                  <tr key={record.id}>
                    <td>{record.name}</td>
                    <td className="ila-num-col">{formatIdNumber(record.reportedValue!)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="l72-list" role="group" aria-label="Daftar kecamatan di Solok Selatan">
            {KECAMATAN_RECORDS.map((record) => {
              const isFound = found.includes(record.id);
              return (
                <button
                  key={record.id}
                  type="button"
                  aria-pressed={isFound}
                  className={`l72-chip ${
                    isFound ? "l72-chip--found" : s1LastWrongId === record.id ? "l72-chip--wrong" : ""
                  }`}
                  onClick={() => handleS1Tap(record.id)}
                >
                  {record.name}
                </button>
              );
            })}
          </div>
        </>
      ) : step === 1 ? (
        <>
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col" className="ila-num-col">
                    Penerima (keluarga)
                  </th>
                </tr>
              </thead>
              <tbody>
                {REPORTED.map((record) => (
                  <tr key={record.id}>
                    <td>{record.name}</td>
                    <td className="ila-num-col">{formatIdNumber(record.reportedValue!)}</td>
                  </tr>
                ))}
                <tr className="ila-sum-row">
                  <td>Total Kabupaten Solok Selatan</td>
                  <td className="ila-num-col">
                    {formatIdNumber(sumReportedKecamatan(KECAMATAN_RECORDS))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          {choices.list(S2_QUESTION)}
        </>
      ) : step === 2 ? (
        <>
          <div className="ila-table-wrap">
            <table className="ila-table">
              <thead>
                <tr>
                  <th scope="col">Kecamatan</th>
                  <th scope="col" className="ila-num-col">
                    Penerima (keluarga)
                  </th>
                </tr>
              </thead>
              <tbody>
                {AFTER_LATE_REPORT.map((record) => (
                  <tr
                    key={record.id}
                    className={record.id === S3_LATE_SUBMISSION_ID ? "l72-row-new" : undefined}
                  >
                    <td>{record.name}</td>
                    <td className="ila-num-col">
                      {record.reportedValue !== null
                        ? formatIdNumber(record.reportedValue)
                        : "belum ada"}
                    </td>
                  </tr>
                ))}
                <tr className="ila-sum-row">
                  <td>Total sementara</td>
                  <td className="ila-num-col">
                    {formatIdNumber(sumReportedKecamatan(AFTER_LATE_REPORT))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          {choices.list(S3_QUESTION)}
        </>
      ) : step === 3 ? (
        <div className="ila-table-wrap">
          <table className="ila-table l72-dropout">
            <thead>
              <tr>
                <th scope="col">Kecamatan</th>
                <th scope="col" className="ila-num-col">
                  Siswa
                </th>
                <th scope="col">Laporan masuk</th>
              </tr>
            </thead>
            <tbody>
              {S4_ROWS.map((row) => {
                const picked = s4Pick === row.id;
                return (
                  <tr key={row.id}>
                    <td>{kecamatanName(row.id)}</td>
                    <td className="ila-num-col">
                      <button
                        type="button"
                        disabled={s4Solved}
                        aria-label={`${kecamatanName(row.id)}: ${row.value} siswa`}
                        className={`ila-select-cell l72-cell-btn ${
                          picked
                            ? s4Solved
                              ? "ila-select-cell--right"
                              : "ila-select-cell--wrong-locked"
                            : ""
                        }`}
                        onClick={() => setS4Pick(row.id)}
                      >
                        {picked && s4Solved ? "kosong" : row.value}
                      </button>
                    </td>
                    <td>{row.receivedOn ?? "belum ada"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <DatakuSelfCheck check={SELF_CHECK} selectedId={selfAnswer} onSelect={setSelfAnswer} />
      )}
    </IlaShell>
  );
}
