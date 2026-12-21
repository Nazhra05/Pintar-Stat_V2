"use client";

import { useEffect, useRef, useState } from "react";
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
  DAMAGED_ROAD_ROWS,
  SCREEN_1_OPTIONS,
  SCREEN_2_OPTIONS,
  SCREEN_3_OPTIONS,
  SCREEN_4_OPTIONS,
  SCREEN_5_OPTIONS,
  evaluateStep12Screen1,
  evaluateStep12Screen2,
  evaluateStep12Screen3,
  evaluateStep12Screen4,
  evaluateStep12Screen5,
  projectPuskesmasChart,
  projectRoadChart,
  projectRoadUnitView,
  type Screen1ChoiceId,
  type Screen2ChoiceId,
  type Screen3ChoiceId,
  type Screen4ChoiceId,
  type Screen5ChoiceId,
  type UnitBarRow,
} from "@/domain/learning/kelas-1-2";

export interface Langkah12Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const TOTAL_STEPS = 6;

type CheckStatus = "idle" | "wrong" | "right";

function CleanUnitBarChart({
  rows,
  maxValue,
  unitSuffix,
}: {
  readonly rows: readonly UnitBarRow[];
  readonly maxValue: number;
  readonly unitSuffix?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const safeMax = Math.max(maxValue, 0.001);
  const barWidth = 172;

  return (
    <svg
      viewBox={`0 0 380 ${Math.max(120, rows.length * 38 + 16)}`}
      width="100%"
      role="img"
      aria-label="Grafik perbandingan antar kecamatan"
      style={{ display: "block", overflow: "visible" }}
    >
      {rows.map((row, idx) => {
        const y = 8 + idx * 38;
        const ratio = Math.max(0.015, Math.min(1, row.value / safeMax));
        return (
          <g key={row.id} transform={`translate(0, ${y})`}>
            <text
              x="0"
              y="18"
              fontSize="12"
              fontWeight={row.focus ? "700" : "600"}
              fill="var(--color-ink-primary, #0e1a2b)"
            >
              {row.region.length > 18 ? `${row.region.slice(0, 17)}…` : row.region}
            </text>
            <rect
              x="126"
              y="4"
              width={barWidth}
              height="18"
              rx="6"
              fill="var(--color-surface-muted, #eef3f8)"
            />
            <motion.rect
              x="126"
              y="4"
              width={barWidth}
              height="18"
              rx="6"
              fill={
                row.focus
                  ? "var(--color-brand-action, #0073a8)"
                  : "var(--color-brand-core, #009fe3)"
              }
              style={{ transformOrigin: "126px 13px" }}
              initial={false}
              animate={{ scaleX: ratio }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
            />
            <text
              x="306"
              y="18"
              fontSize="11.5"
              fontWeight="700"
              fill="var(--color-ink-secondary, #4a5b70)"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatIdNumber(row.value)}
              {unitSuffix ? ` ${unitSuffix}` : ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Langkah12({ title, nextHref, nextLabel }: Langkah12Props) {
  const [step, setStep] = useLessonStepPersistence("kelas-1-langkah-2", TOTAL_STEPS);

  // Screen 1: open prediction (any choice accepted)
  const [s1Choice, setS1Choice] = useState<Screen1ChoiceId | null>(null);
  const [s1Revealed, setS1Revealed] = useState(false);

  // Screen 2: fix Pauh Duo (km inside m column)
  const [s2Choice, setS2Choice] = useState<Screen2ChoiceId | null>(null);
  const [s2Status, setS2Status] = useState<CheckStatus>("idle");
  const [s2Attempts, setS2Attempts] = useState(0);
  const [s2Why, setS2Why] = useState("");
  const [s2WhyOpen, setS2WhyOpen] = useState(false);

  // Screen 3: healthy trap (already matching km)
  const [s3Choice, setS3Choice] = useState<Screen3ChoiceId | null>(null);
  const [s3Status, setS3Status] = useState<CheckStatus>("idle");
  const [s3Attempts, setS3Attempts] = useState(0);
  const [s3Why, setS3Why] = useState("");
  const [s3WhyOpen, setS3WhyOpen] = useState(false);

  // Screen 4: changing column unit touches every row
  const [s4Choice, setS4Choice] = useState<Screen4ChoiceId | null>(null);
  const [s4Status, setS4Status] = useState<CheckStatus>("idle");
  const [s4Attempts, setS4Attempts] = useState(0);
  const [s4Why, setS4Why] = useState("");
  const [s4WhyOpen, setS4WhyOpen] = useState(false);

  // Screen 5: transfer (Puskesmas distance)
  const [s5Choice, setS5Choice] = useState<Screen5ChoiceId | null>(null);
  const [s5Status, setS5Status] = useState<CheckStatus>("idle");
  const [s5Attempts, setS5Attempts] = useState(0);
  const [s5Why, setS5Why] = useState("");
  const [s5WhyOpen, setS5WhyOpen] = useState(false);

  // Persistence on final summary card
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savedOnceRef = useRef(false);

  const persistCompletion = async () => {
    setSaveState("saving");
    try {
      await completeLangkah(1, 2);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  };

  useEffect(() => {
    if (step !== TOTAL_STEPS - 1 || savedOnceRef.current) return;
    savedOnceRef.current = true;
    void persistCompletion();
  }, [step]);

  const handleReplay = () => {
    savedOnceRef.current = false;
    setSaveState("idle");
    setS1Choice(null);
    setS1Revealed(false);
    setS2Choice(null);
    setS2Status("idle");
    setS2Attempts(0);
    setS2Why("");
    setS2WhyOpen(false);
    setS3Choice(null);
    setS3Status("idle");
    setS3Attempts(0);
    setS3Why("");
    setS3WhyOpen(false);
    setS4Choice(null);
    setS4Status("idle");
    setS4Attempts(0);
    setS4Why("");
    setS4WhyOpen(false);
    setS5Choice(null);
    setS5Status("idle");
    setS5Attempts(0);
    setS5Why("");
    setS5WhyOpen(false);
    setStep(0);
  };

  // ---------- Screen 6: Summary Flashcard ----------
  if (step >= TOTAL_STEPS - 1) {
    return (
      <IlaShell
        title={title}
        currentStep={TOTAL_STEPS - 1}
        totalSteps={TOTAL_STEPS}
        isCompleteView
        primaryLabel={nextLabel}
        primaryHref={nextHref}
      >
        <IlaSummaryCard
          conceptTitle="Standar Data: Ukuran dan Satuan"
          saveState={saveState}
          onRetrySave={() => void persistCompletion()}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
          visual={
            <svg
              viewBox="0 0 440 164"
              width="100%"
              role="img"
              aria-label="Ilustrasi menyamakan satuan agar perbandingan grafik adil"
              style={{ display: "block" }}
            >
              {/* Subtle orbital background path inspired by editorial vector style */}
              <ellipse
                cx="220"
                cy="86"
                rx="186"
                ry="54"
                fill="none"
                stroke="#0e1a2b"
                strokeWidth="1.2"
                strokeDasharray="4 5"
                opacity="0.22"
                transform="rotate(3 220 86)"
              />

              {/* Small floating geometric accents */}
              <g transform="translate(382 18)">
                <polygon points="10,0 20,6 10,12 0,6" fill="#ebf8fe" stroke="#0e1a2b" strokeWidth="1.4" strokeLinejoin="round" />
                <polygon points="0,6 10,12 10,22 0,16" fill="#bae6fd" stroke="#0e1a2b" strokeWidth="1.4" strokeLinejoin="round" />
                <polygon points="20,6 10,12 10,22 20,16" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.4" strokeLinejoin="round" />
              </g>
              <circle cx="38" cy="30" r="5" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.4" />
              <rect x="206" y="18" width="10" height="10" rx="2.5" fill="#bae6fd" stroke="#0e1a2b" strokeWidth="1.2" transform="rotate(24 211 23)" />

              {/* Left tilted chart card: mixed unit sliver */}
              <g transform="rotate(-3.5 102 88)">
                <rect x="30" y="42" width="144" height="96" rx="14" fill="#0e1a2b" />
                <rect x="26" y="38" width="144" height="96" rx="14" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
                <rect x="36" y="48" width="124" height="18" rx="6" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1" />
                <text x="44" y="61" fontSize="9.5" fontWeight="700" fill="#b45309">Kolom m (campur)</text>

                <line x1="42" y1="112" x2="154" y2="112" stroke="#0e1a2b" strokeWidth="1.4" />
                <rect x="48" y="76" width="22" height="36" rx="4" fill="#bae6fd" stroke="#0e1a2b" strokeWidth="1.2" />
                <rect x="82" y="84" width="22" height="28" rx="4" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.2" />
                <rect x="116" y="106" width="22" height="6" rx="2" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.2" />
                <text x="127" y="126" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b45309">52,6 km</text>
              </g>

              {/* Center curved sync button */}
              <g transform="translate(194 64)">
                <rect x="3" y="3" width="46" height="46" rx="14" fill="#0e1a2b" />
                <rect x="0" y="0" width="46" height="46" rx="14" fill="#0073a8" stroke="#0e1a2b" strokeWidth="1.8" />
                <path
                  d="M15 20a9 9 0 0 1 15-4l2 2m-1-5v5h-5M31 26a9 9 0 0 1-15 4l-2-2m1 5v-5h5"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Right crisp chart card: unified meter scale */}
              <g transform="rotate(2.5 338 86)">
                <rect x="266" y="36" width="150" height="102" rx="14" fill="#0e1a2b" />
                <rect x="262" y="32" width="150" height="102" rx="14" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
                <rect x="272" y="42" width="130" height="18" rx="6" fill="#ebf8fe" stroke="#bae6fd" strokeWidth="1" />
                <text x="280" y="55" fontSize="9.5" fontWeight="700" fill="#0073a8">Kolom m (seragam)</text>

                <line x1="278" y1="112" x2="396" y2="112" stroke="#0e1a2b" strokeWidth="1.4" />
                <rect x="286" y="70" width="24" height="42" rx="4" fill="#bae6fd" stroke="#0e1a2b" strokeWidth="1.2" />
                <rect x="322" y="78" width="24" height="34" rx="4" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.2" />
                <rect x="358" y="88" width="24" height="24" rx="4" fill="#0073a8" stroke="#0e1a2b" strokeWidth="1.2" />
                <text x="337" y="126" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">Skala adil dan seimbang</text>
              </g>
            </svg>
          }
          ruleText="Satu kolom wajib satu satuan. Jika judul kolom berubah, seluruh angka ikut menyesuaikan."
          conceptNote={
            <>
              Menyamakan <strong>satuan</strong> (meter, km) pada satu <strong>ukuran</strong>{" "}
              (panjang jalan) adalah bagian dari <strong>Standar Data</strong> agar perbandingan
              antar kecamatan di grafik tetap adil.
            </>
          }
        />
      </IlaShell>
    );
  }

  let prompt = "";
  let subprompt: string | undefined;
  let wide = false;
  let feedback: IlaDockFeedback | null = null;
  let whyOpen = false;
  let onToggleWhy: (() => void) | undefined;
  let primaryLabel = "Periksa";
  let primaryDisabled = false;
  let onPrimary = () => {};

  if (step === 0) {
    prompt = "Menurut grafik ini, Pauh Duo hampir tidak punya jalan kabupaten yang baik. Apa penyebab yang paling mungkin?";
    wide = true;
    if (s1Revealed && s1Choice) {
      feedback = {
        kind: "info",
        label: evaluateStep12Screen1(s1Choice).revealText,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(1);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !s1Choice;
      onPrimary = () => setS1Revealed(true);
    }
  } else if (step === 1) {
    prompt = "Kolom ini memakai satuan meter. Berapa nilai yang tepat untuk baris Pauh Duo?";
    subprompt = "Catatan petugas lapangan menyebutkan panjang jalan Pauh Duo adalah 52,6 km.";
    wide = true;
    whyOpen = s2WhyOpen;
    onToggleWhy = () => setS2WhyOpen((v) => !v);

    if (s2Status === "wrong") {
      feedback = { kind: "wrong", label: "Belum tepat.", showWhy: s2Attempts >= 2, whyText: s2Why };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS2Status("idle");
        setS2WhyOpen(false);
      };
    } else if (s2Status === "right") {
      feedback = { kind: "right", label: "Tepat!", showWhy: true, whyText: s2Why };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(2);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !s2Choice;
      onPrimary = () => {
        if (!s2Choice) return;
        const res = evaluateStep12Screen2(s2Choice);
        setS2Why(res.whyText);
        if (res.correct) {
          setS2Status("right");
          setS2WhyOpen(false);
        } else {
          setS2Attempts((a) => a + 1);
          setS2Status("wrong");
          setS2WhyOpen(false);
        }
      };
    }
  } else if (step === 2) {
    prompt = "Lihat baris Sangir Balai Janggo yang nilainya kecil dibanding kecamatan lain. Apakah nilainya perlu diubah?";
    subprompt = "Catatan petugas lapangan: panjang jalan rusak ringan Sangir Balai Janggo adalah 0,8 km.";
    whyOpen = s3WhyOpen;
    onToggleWhy = () => setS3WhyOpen((v) => !v);

    if (s3Status === "wrong") {
      feedback = { kind: "wrong", label: "Belum tepat.", showWhy: s3Attempts >= 2, whyText: s3Why };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS3Status("idle");
        setS3WhyOpen(false);
      };
    } else if (s3Status === "right") {
      feedback = { kind: "right", label: "Tepat!", showWhy: true, whyText: s3Why };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(3);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !s3Choice;
      onPrimary = () => {
        if (!s3Choice) return;
        const res = evaluateStep12Screen3(s3Choice);
        setS3Why(res.whyText);
        if (res.correct) {
          setS3Status("right");
          setS3WhyOpen(false);
        } else {
          setS3Attempts((a) => a + 1);
          setS3Status("wrong");
          setS3WhyOpen(false);
        }
      };
    }
  } else if (step === 3) {
    prompt = "Jika pimpinan meminta tabel jalan baik tadi ditampilkan dalam kilometer, apa yang harus diubah?";
    wide = true;
    whyOpen = s4WhyOpen;
    onToggleWhy = () => setS4WhyOpen((v) => !v);

    if (s4Status === "wrong") {
      feedback = { kind: "wrong", label: "Belum tepat.", showWhy: s4Attempts >= 2, whyText: s4Why };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS4Status("idle");
        setS4WhyOpen(false);
      };
    } else if (s4Status === "right") {
      feedback = { kind: "right", label: "Tepat!", showWhy: true, whyText: s4Why };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(4);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !s4Choice;
      onPrimary = () => {
        if (!s4Choice) return;
        const res = evaluateStep12Screen4(s4Choice);
        setS4Why(res.whyText);
        if (res.correct) {
          setS4Status("right");
          setS4WhyOpen(false);
        } else {
          setS4Attempts((a) => a + 1);
          setS4Status("wrong");
          setS4WhyOpen(false);
        }
      };
    }
  } else {
    prompt = "Satu kasus lagi dari data kesehatan. Berapa nilai yang tepat untuk baris Pauh Duo di kolom kilometer ini?";
    subprompt = "Catatan petugas lapangan menyebutkan jarak rata-rata rumah ke Puskesmas Pauh Duo adalah 850 m.";
    wide = true;
    whyOpen = s5WhyOpen;
    onToggleWhy = () => setS5WhyOpen((v) => !v);

    if (s5Status === "wrong") {
      feedback = { kind: "wrong", label: "Belum tepat.", showWhy: s5Attempts >= 2, whyText: s5Why };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS5Status("idle");
        setS5WhyOpen(false);
      };
    } else if (s5Status === "right") {
      feedback = { kind: "right", label: "Tepat!", showWhy: true, whyText: s5Why };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => setStep(5);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !s5Choice;
      onPrimary = () => {
        if (!s5Choice) return;
        const res = evaluateStep12Screen5(s5Choice);
        setS5Why(res.whyText);
        if (res.correct) {
          setS5Status("right");
          setS5WhyOpen(false);
        } else {
          setS5Attempts((a) => a + 1);
          setS5Status("wrong");
          setS5WhyOpen(false);
        }
      };
    }
  }

  return (
    <IlaShell
      title={title}
      currentStep={step}
      totalSteps={TOTAL_STEPS}
      prompt={prompt}
      subprompt={subprompt}
      wide={wide}
      canGoBack={step > 0}
      onBack={() => setStep(Math.max(0, step - 1))}
      feedback={feedback}
      whyOpen={whyOpen}
      onToggleWhy={onToggleWhy}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {/* Screen 1: Discovery chart */}
      {step === 0 ? (() => {
        const proj = projectRoadChart(false);
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="ila-stage-grid">
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="ila-table-wrap">
                  <table className="ila-table">
                    <thead>
                      <tr>
                        <th>Kecamatan</th>
                        <th className="ila-num-col">{proj.header}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {proj.rows.map((r) => (
                        <tr key={r.id}>
                          <td>{r.region}</td>
                          <td className="ila-num-col ila-metric">{formatIdNumber(r.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="ila-table-note">Angka contoh</p>
              </div>
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
                <strong style={{ fontSize: 14 }}>Grafik panjang jalan baik</strong>
                <CleanUnitBarChart rows={proj.rows} maxValue={proj.maxValue} />
              </div>
            </div>

            <div className="ila-choice-list" role="radiogroup" aria-label="Pilih penyebab yang paling mungkin">
              {SCREEN_1_OPTIONS.map((opt) => {
                const isSelected = s1Choice === opt.id;
                let cls = "ila-choice-card";
                if (isSelected) cls += " ila-choice-card--selected";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={s1Revealed}
                    onClick={() => setS1Choice(opt.id)}
                    className={cls}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })() : null}

      {/* Screen 2: Fix Pauh Duo in meter column */}
      {step === 1 ? (() => {
        const proj = projectRoadChart(s2Status === "right");
        const locked = s2Status !== "idle";
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="ila-stage-grid">
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="ila-table-wrap">
                  <table className="ila-table">
                    <thead>
                      <tr>
                        <th>Kecamatan</th>
                        <th className="ila-num-col">{proj.header}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {proj.rows.map((r) => (
                        <tr key={r.id} className={r.focus ? "ila-row-focus" : undefined}>
                          <td>{r.region}</td>
                          <td className="ila-num-col ila-metric">{formatIdNumber(r.value)}</td>
                        </tr>
                      ))}
                      <tr className="ila-sum-row">
                        <td>Total</td>
                        <td className="ila-num-col ila-metric">{formatIdNumber(proj.total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="ila-table-note">Angka contoh</p>
              </div>
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
                <strong style={{ fontSize: 14 }}>Grafik panjang jalan baik</strong>
                <CleanUnitBarChart rows={proj.rows} maxValue={proj.maxValue} />
              </div>
            </div>

            <div className="ila-choice-grid" role="radiogroup" aria-label="Pilih nilai yang benar untuk Pauh Duo dalam meter">
              {SCREEN_2_OPTIONS.map((opt) => {
                const isSelected = s2Choice === opt.id;
                let cls = "ila-choice-card";
                if (s2Status === "right" && isSelected) cls += " ila-choice-card--right";
                else if (s2Status === "wrong" && isSelected) cls += " ila-choice-card--wrong";
                else if (isSelected) cls += " ila-choice-card--selected";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={locked}
                    onClick={() => setS2Choice(opt.id)}
                    className={cls}
                    style={{ alignItems: "center", textAlign: "center", fontSize: 18 }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })() : null}

      {/* Screen 3: Healthy trap (already km) */}
      {step === 2 ? (() => {
        const locked = s3Status !== "idle";
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="ila-table-wrap">
                <table className="ila-table">
                  <thead>
                    <tr>
                      <th>Kecamatan</th>
                      <th className="ila-num-col">Panjang jalan rusak ringan (km)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DAMAGED_ROAD_ROWS.map((r) => (
                      <tr key={r.id} className={r.focus ? "ila-row-focus" : undefined}>
                        <td>{r.region}</td>
                        <td className="ila-num-col ila-metric">{formatIdNumber(r.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="ila-table-note">Angka contoh</p>
            </div>

            <div className="ila-choice-list" role="radiogroup" aria-label="Pilih keputusan untuk nilai Sangir Balai Janggo">
              {SCREEN_3_OPTIONS.map((opt) => {
                const isSelected = s3Choice === opt.id;
                let cls = "ila-choice-card";
                if (s3Status === "right" && isSelected) cls += " ila-choice-card--right";
                else if (s3Status === "wrong" && isSelected) cls += " ila-choice-card--wrong";
                else if (isSelected) cls += " ila-choice-card--selected";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={locked}
                    onClick={() => setS3Choice(opt.id)}
                    className={cls}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })() : null}

      {/* Screen 4: Changing column unit touches every row */}
      {step === 3 ? (() => {
        const inKm = s4Status === "right";
        const proj = projectRoadUnitView(inKm);
        const locked = s4Status !== "idle";
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="ila-stage-grid">
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="ila-table-wrap">
                  <table className="ila-table">
                    <thead>
                      <tr>
                        <th>Kecamatan</th>
                        <th className="ila-num-col">{proj.header}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {proj.rows.map((r) => (
                        <tr key={r.id}>
                          <td>{r.region}</td>
                          <td className="ila-num-col ila-metric">{formatIdNumber(r.value)}</td>
                        </tr>
                      ))}
                      <tr className="ila-sum-row">
                        <td>Total</td>
                        <td className="ila-num-col ila-metric">{formatIdNumber(proj.total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="ila-table-note">Angka contoh</p>
              </div>
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
                <strong style={{ fontSize: 14 }}>
                  {inKm ? "Bentuk grafik tetap sama" : "Grafik saat ini (meter)"}
                </strong>
                <CleanUnitBarChart
                  rows={proj.rows}
                  maxValue={proj.maxValue}
                  unitSuffix={inKm ? "km" : "m"}
                />
              </div>
            </div>

            <div className="ila-choice-list" role="radiogroup" aria-label="Pilih apa yang harus diubah">
              {SCREEN_4_OPTIONS.map((opt) => {
                const isSelected = s4Choice === opt.id;
                let cls = "ila-choice-card";
                if (s4Status === "right" && isSelected) cls += " ila-choice-card--right";
                else if (s4Status === "wrong" && isSelected) cls += " ila-choice-card--wrong";
                else if (isSelected) cls += " ila-choice-card--selected";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={locked}
                    onClick={() => setS4Choice(opt.id)}
                    className={cls}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })() : null}

      {/* Screen 5: Health transfer (Puskesmas distance) */}
      {step === 4 ? (() => {
        const proj = projectPuskesmasChart(s5Status === "right");
        const locked = s5Status !== "idle";
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="ila-stage-grid">
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="ila-table-wrap">
                  <table className="ila-table">
                    <thead>
                      <tr>
                        <th>Kecamatan</th>
                        <th className="ila-num-col">{proj.header}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {proj.rows.map((r) => (
                        <tr key={r.id} className={r.focus ? "ila-row-focus" : undefined}>
                          <td>{r.region}</td>
                          <td className="ila-num-col ila-metric">{formatIdNumber(r.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="ila-table-note">Angka contoh</p>
              </div>
              <div className="ila-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
                <strong style={{ fontSize: 14 }}>Grafik jarak ke Puskesmas</strong>
                <CleanUnitBarChart rows={proj.rows} maxValue={proj.maxValue} unitSuffix="km" />
              </div>
            </div>

            <div className="ila-choice-grid" role="radiogroup" aria-label="Pilih nilai yang benar untuk Pauh Duo dalam km">
              {SCREEN_5_OPTIONS.map((opt) => {
                const isSelected = s5Choice === opt.id;
                let cls = "ila-choice-card";
                if (s5Status === "right" && isSelected) cls += " ila-choice-card--right";
                else if (s5Status === "wrong" && isSelected) cls += " ila-choice-card--wrong";
                else if (isSelected) cls += " ila-choice-card--selected";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={locked}
                    onClick={() => setS5Choice(opt.id)}
                    className={cls}
                    style={{ alignItems: "center", textAlign: "center", fontSize: 18 }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })() : null}
    </IlaShell>
  );
}
