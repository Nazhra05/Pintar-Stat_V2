"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  SPLIT_CHOICE_OPTIONS,
  evaluateStep11Screen1,
  evaluateStep11Screen2,
  evaluateStep11Screen3,
  projectPosyanduTable,
  projectSdTable,
  projectSplitChart,
  type SplitChoiceId,
} from "@/domain/learning/kelas-1-1";

export interface Langkah11Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const TOTAL_STEPS = 4;

type CheckStatus = "idle" | "wrong" | "right";

function CleanBarChart({
  bars,
  maxValue,
}: {
  readonly bars: readonly { readonly id: string; readonly label: string; readonly value: number }[];
  readonly maxValue: number;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const safeMax = Math.max(maxValue, 1);
  const barWidth = 176;

  return (
    <svg
      viewBox={`0 0 360 ${Math.max(120, bars.length * 36 + 16)}`}
      width="100%"
      role="img"
      aria-label="Grafik batang per kecamatan"
      style={{ display: "block", overflow: "visible" }}
    >
      {bars.map((bar, idx) => {
        const y = 8 + idx * 36;
        const ratio = Math.max(0, Math.min(1, bar.value / safeMax));
        return (
          <g key={bar.id} transform={`translate(0, ${y})`}>
            <text
              x="0"
              y="18"
              fontSize="12"
              fontWeight="600"
              fill="var(--color-ink-primary, #0e1a2b)"
            >
              {bar.label.length > 18 ? `${bar.label.slice(0, 17)}…` : bar.label}
            </text>
            <rect
              x="128"
              y="4"
              width={barWidth}
              height="18"
              rx="6"
              fill="var(--color-surface-muted, #eef3f8)"
            />
            {bar.value > 0 ? (
              <motion.rect
                x="128"
                y="4"
                width={barWidth}
                height="18"
                rx="6"
                fill="var(--color-brand-core, #009fe3)"
                style={{ transformOrigin: "128px 13px" }}
                initial={false}
                animate={{ scaleX: ratio }}
                transition={resolveMotionTransition("springLayout", prefersReduced)}
              />
            ) : null}
            <text
              x="312"
              y="18"
              fontSize="12"
              fontWeight="700"
              fill="var(--color-ink-secondary, #4a5b70)"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {bar.value > 0 ? bar.value : "—"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Langkah11({ title, nextHref, nextLabel }: Langkah11Props) {
  const [step, setStep] = useLessonStepPersistence("kelas-1-langkah-1", TOTAL_STEPS);

  // Screen 1: detect skipped cells (SD table)
  const [s1Selected, setS1Selected] = useState<string[]>([]);
  const [s1Status, setS1Status] = useState<CheckStatus>("idle");
  const [s1Attempts, setS1Attempts] = useState(0);
  const [s1Why, setS1Why] = useState("");
  const [s1WhyOpen, setS1WhyOpen] = useState(false);

  // Screen 2: split combined row
  const [s2Choice, setS2Choice] = useState<SplitChoiceId | null>(null);
  const [s2Status, setS2Status] = useState<CheckStatus>("idle");
  const [s2Attempts, setS2Attempts] = useState(0);
  const [s2Why, setS2Why] = useState("");
  const [s2WhyOpen, setS2WhyOpen] = useState(false);

  // Screen 3: transfer (health posyandu table)
  const [s3Selected, setS3Selected] = useState<string[]>([]);
  const [s3Status, setS3Status] = useState<CheckStatus>("idle");
  const [s3Attempts, setS3Attempts] = useState(0);
  const [s3Why, setS3Why] = useState("");
  const [s3WhyOpen, setS3WhyOpen] = useState(false);

  // Persistence on final summary card
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savedOnceRef = useRef(false);

  const persistCompletion = async () => {
    setSaveState("saving");
    try {
      await completeLangkah(1, 1);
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

  const toggleId = (list: string[], id: string) =>
    list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

  const handleReplay = () => {
    savedOnceRef.current = false;
    setSaveState("idle");
    setS1Selected([]);
    setS1Status("idle");
    setS1Attempts(0);
    setS1Why("");
    setS1WhyOpen(false);
    setS2Choice(null);
    setS2Status("idle");
    setS2Attempts(0);
    setS2Why("");
    setS2WhyOpen(false);
    setS3Selected([]);
    setS3Status("idle");
    setS3Attempts(0);
    setS3Why("");
    setS3WhyOpen(false);
    setStep(0);
  };

  // ---------- Screen 4: Summary Flashcard ----------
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
          conceptTitle="Interoperabilitas Data"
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
              aria-label="Ilustrasi perubahan tabel bercampur teks menjadi struktur angka konsisten"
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
                transform="rotate(-4 220 86)"
              />

              {/* Small floating geometric accents */}
              <g transform="translate(36 22)">
                <polygon points="10,0 20,6 10,12 0,6" fill="#ebf8fe" stroke="#0e1a2b" strokeWidth="1.4" strokeLinejoin="round" />
                <polygon points="0,6 10,12 10,22 0,16" fill="#bae6fd" stroke="#0e1a2b" strokeWidth="1.4" strokeLinejoin="round" />
                <polygon points="20,6 10,12 10,22 20,16" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.4" strokeLinejoin="round" />
              </g>
              <circle cx="404" cy="30" r="5" fill="#f59e0b" stroke="#0e1a2b" strokeWidth="1.4" />
              <circle cx="212" cy="24" r="3.5" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1.2" />

              {/* Left tilted card: mixed text & merged row */}
              <g transform="rotate(-4 102 88)">
                <rect x="30" y="42" width="144" height="96" rx="14" fill="#0e1a2b" />
                <rect x="26" y="38" width="144" height="96" rx="14" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
                <rect x="36" y="48" width="124" height="18" rx="6" fill="#eef3f8" />
                <text x="44" y="61" fontSize="9.5" fontWeight="700" fill="#4a5b70">Sebelum</text>
                <rect x="36" y="72" width="124" height="20" rx="6" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.2" />
                <text x="44" y="85" fontSize="10" fontWeight="700" fill="#b45309">28 sekolah</text>
                <rect x="36" y="96" width="124" height="20" rx="6" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.2" />
                <text x="44" y="109" fontSize="9.5" fontWeight="700" fill="#b45309">2 wilayah gabung</text>
                <text x="158" y="128" textAnchor="end" fontSize="10" fontWeight="700" fill="#4a5b70">Total 68</text>
              </g>

              {/* Center curved arrow pill */}
              <g transform="translate(194 64)">
                <rect x="3" y="3" width="46" height="46" rx="14" fill="#0e1a2b" />
                <rect x="0" y="0" width="46" height="46" rx="14" fill="#0073a8" stroke="#0e1a2b" strokeWidth="1.8" />
                <path
                  d="M12 23h21m0 0l-7-7m7 7l-7 7"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Right crisp card: clean consistent rows + rising bars */}
              <g transform="rotate(2.5 338 86)">
                <rect x="266" y="36" width="150" height="102" rx="14" fill="#0e1a2b" />
                <rect x="262" y="32" width="150" height="102" rx="14" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.8" />
                <rect x="272" y="42" width="130" height="18" rx="6" fill="#ebf8fe" stroke="#bae6fd" strokeWidth="1" />
                <text x="280" y="55" fontSize="9.5" fontWeight="700" fill="#0073a8">Sesudah (unit)</text>

                {/* Clean numeric mini rows */}
                <text x="276" y="76" fontSize="10" fontWeight="600" fill="#0e1a2b">Sangir</text>
                <text x="336" y="76" textAnchor="end" fontSize="10" fontWeight="700" fill="#0073a8">28</text>
                <text x="276" y="92" fontSize="10" fontWeight="600" fill="#0e1a2b">Pauh Duo</text>
                <text x="336" y="92" textAnchor="end" fontSize="10" fontWeight="700" fill="#0073a8">13</text>
                <text x="276" y="108" fontSize="10" fontWeight="600" fill="#0e1a2b">Koto P.</text>
                <text x="336" y="108" textAnchor="end" fontSize="10" fontWeight="700" fill="#0073a8">18</text>

                {/* Mini rising bar chart on right side */}
                <rect x="348" y="88" width="12" height="22" rx="3" fill="#bae6fd" stroke="#0e1a2b" strokeWidth="1" />
                <rect x="366" y="78" width="12" height="32" rx="3" fill="#009fe3" stroke="#0e1a2b" strokeWidth="1" />
                <rect x="384" y="68" width="12" height="42" rx="3" fill="#0073a8" stroke="#0e1a2b" strokeWidth="1" />

                <line x1="272" y1="116" x2="402" y2="116" stroke="#dce5ee" strokeWidth="1.2" />
                <text x="398" y="128" textAnchor="end" fontSize="10" fontWeight="700" fill="#047857">Total 125</text>
              </g>
            </svg>
          }
          ruleText="Isi sel dengan angka murni, taruh satuan di judul kolom, satu baris satu wilayah."
          conceptNote={
            <>
              Susunan konsisten seperti tadi membuat datamu bisa langsung dibaca dan digabung
              sistem lain tanpa dirapikan ulang. Itulah <strong>interoperabilitas data</strong>.
            </>
          }
        />
      </IlaShell>
    );
  }

  // ---------- Determine active screen prompt, dock feedback & actions ----------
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
    prompt = "Total di bawah tabel hanya 68, dan tiga batang di grafik hilang. Sel mana saja yang membuat total tidak cocok?";
    subprompt = "Ketuk sel-sel yang bermasalah di kolom Jumlah SD negeri.";
    wide = true;
    whyOpen = s1WhyOpen;
    onToggleWhy = () => setS1WhyOpen((v) => !v);

    if (s1Status === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: s1Attempts >= 2,
        whyText: s1Why,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS1Status("idle");
        setS1WhyOpen(false);
      };
    } else if (s1Status === "right") {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: s1Why,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(1);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = s1Selected.length === 0;
      onPrimary = () => {
        const res = evaluateStep11Screen1(s1Selected);
        setS1Why(res.whyText);
        if (res.correct) {
          setS1Status("right");
          setS1WhyOpen(false);
        } else {
          setS1Attempts((a) => a + 1);
          setS1Status("wrong");
          setS1WhyOpen(false);
        }
      };
    }
  } else if (step === 1) {
    prompt = "Baris terakhir masih menggabungkan dua kecamatan (Pauh Duo 13, Koto Parik G. D. 18). Bagaimana sebaiknya baris ini ditulis ulang?";
    subprompt = "Tujuannya agar pimpinan bisa membandingkan setiap kecamatan di grafik.";
    wide = true;
    whyOpen = s2WhyOpen;
    onToggleWhy = () => setS2WhyOpen((v) => !v);

    if (s2Status === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: s2Attempts >= 2,
        whyText: s2Why,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS2Status("idle");
        setS2WhyOpen(false);
      };
    } else if (s2Status === "right") {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: s2Why,
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(2);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = !s2Choice;
      onPrimary = () => {
        if (!s2Choice) return;
        const res = evaluateStep11Screen2(s2Choice);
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
  } else {
    prompt = "Satu kasus lagi dari data kesehatan. Sel mana saja di tabel posyandu ini yang tidak ikut dijumlahkan?";
    subprompt = "Ketuk semua sel yang perlu dirapikan.";
    wide = true;
    whyOpen = s3WhyOpen;
    onToggleWhy = () => setS3WhyOpen((v) => !v);

    if (s3Status === "wrong") {
      feedback = {
        kind: "wrong",
        label: "Belum tepat.",
        showWhy: s3Attempts >= 2,
        whyText: s3Why,
      };
      primaryLabel = "Coba lagi";
      onPrimary = () => {
        setS3Status("idle");
        setS3WhyOpen(false);
      };
    } else if (s3Status === "right") {
      feedback = {
        kind: "right",
        label: "Tepat!",
        showWhy: true,
        whyText: s3Why,
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => setStep(3);
    } else {
      primaryLabel = "Periksa";
      primaryDisabled = s3Selected.length === 0;
      onPrimary = () => {
        const res = evaluateStep11Screen3(s3Selected);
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
      {/* Screen 1: SD table detection */}
      {step === 0 ? (() => {
        const proj = projectSdTable(s1Status === "right");
        const locked = s1Status !== "idle";
        return (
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
                    {proj.rows.map((row) => {
                      const isSelected = s1Selected.includes(row.id);
                      let cls = "ila-select-cell";
                      if (s1Status === "right" && isSelected) {
                        cls += " ila-select-cell--right";
                      } else if (s1Status === "wrong" && isSelected) {
                        cls += " ila-select-cell--wrong-locked";
                      } else if (isSelected) {
                        cls += " ila-select-cell--selected";
                      }
                      return (
                        <tr key={row.id}>
                          <td>{row.region}</td>
                          <td className="ila-num-col">
                            <button
                              type="button"
                              className={cls}
                              disabled={locked}
                              aria-pressed={isSelected}
                              onClick={() => setS1Selected((prev) => toggleId(prev, row.id))}
                            >
                              {row.displayText}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="ila-sum-row">
                      <td>Total</td>
                      <td className="ila-num-col ila-metric">{proj.total}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="ila-table-note">Angka contoh</p>
            </div>

            <div className="ila-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
              <strong style={{ fontSize: 14 }}>Batang yang muncul di grafik</strong>
              <CleanBarChart
                maxValue={34}
                bars={proj.rows.map((r) => ({
                  id: r.id,
                  label: r.region,
                  value: r.chartValue,
                }))}
              />
            </div>
          </div>
        );
      })() : null}

      {/* Screen 2: Split combined row */}
      {step === 1 ? (() => {
        const chart = projectSplitChart(s2Status === "right");
        const locked = s2Status !== "idle";
        return (
          <div className="ila-stage-grid">
            <div className="ila-choice-list" role="radiogroup" aria-label="Pilih cara menulis ulang baris gabungan">
              {SPLIT_CHOICE_OPTIONS.map((opt) => {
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
                  >
                    <span>{opt.caption}</span>
                    <table className="ila-mini-table">
                      <tbody>
                        {opt.previewRows.map((row) => (
                          <tr key={row.region}>
                            <td>{row.region}</td>
                            <td>{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </button>
                );
              })}
            </div>

            <div className="ila-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <strong style={{ fontSize: 14 }}>Grafik perbandingan</strong>
                <span className="ila-metric" style={{ fontSize: 13.5, fontWeight: 700, color: "var(--color-brand-action)" }}>
                  Total {chart.total}
                </span>
              </div>
              <CleanBarChart maxValue={34} bars={chart.bars} />
            </div>
          </div>
        );
      })() : null}

      {/* Screen 3: Transfer (Posyandu) */}
      {step === 2 ? (() => {
        const proj = projectPosyanduTable(s3Status === "right");
        const locked = s3Status !== "idle";
        return (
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
                    {proj.rows.map((row) => {
                      const isSelected = s3Selected.includes(row.id);
                      let cls = "ila-select-cell";
                      if (s3Status === "right" && isSelected) {
                        cls += " ila-select-cell--right";
                      } else if (s3Status === "wrong" && isSelected) {
                        cls += " ila-select-cell--wrong-locked";
                      } else if (isSelected) {
                        cls += " ila-select-cell--selected";
                      }
                      return (
                        <tr key={row.id}>
                          <td>{row.region}</td>
                          <td className="ila-num-col">
                            <button
                              type="button"
                              className={cls}
                              disabled={locked}
                              aria-pressed={isSelected}
                              onClick={() => setS3Selected((prev) => toggleId(prev, row.id))}
                            >
                              {row.displayText}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="ila-sum-row">
                      <td>Total</td>
                      <td className="ila-num-col ila-metric">{proj.total}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="ila-table-note">Angka contoh</p>
            </div>

            <div className="ila-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
              <strong style={{ fontSize: 14 }}>Batang yang muncul di grafik</strong>
              <CleanBarChart
                maxValue={14}
                bars={proj.rows.map((r) => ({
                  id: r.id,
                  label: r.region,
                  value: r.chartValue,
                }))}
              />
            </div>
          </div>
        );
      })() : null}
    </IlaShell>
  );
}
