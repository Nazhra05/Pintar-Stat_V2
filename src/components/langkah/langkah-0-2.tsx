"use client";

import { animate, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import {
  MONTH_RECAP,
  MONTH_ROWS,
  RECAP_EXPECTED,
  RECAP_KECAMATAN,
  REGISTER,
  checkRecapEntry,
  checkRecapTotal,
} from "@/domain/learning/kelas-0";
import { retryStage } from "@/domain/learning/retry-feedback";
import { FinishCard } from "./finish-card";
import { Feedback, LangkahFrame, SampleNote } from "./langkah-frame";
import type { FeedbackTone, LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-2.css";

type Message = { tone: FeedbackTone; text: string } | null;
type Entry = { value: string; done: boolean; wrong: number; message: Message };
type Stage = "day" | "scrolling" | "done";

const EMPTY_ENTRY: Entry = { value: "", done: false, wrong: 0, message: null };
const DAY_TOTAL = REGISTER.length;
const DAY_SCALE = { max: 6, step: 2 };
const MONTH_SCALE = { max: 240, step: 80 };
const SCROLL_MS = 1200;
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FILL_NAMES = ["Ny.", "An.", "Tn."];
const FILL_SERVICES = ["Berobat umum", "Imunisasi", "KB", "Periksa hamil"];
const FILL_KECAMATAN = [0, 0, 0, 0, 0, 1, 2, 3, 0, 0];

// Illustrative rows after the real 8, built from the row number so every render is identical.
function registerRow(index: number) {
  if (index < REGISTER.length) {
    const r = REGISTER[index];
    return { nama: r.nama, kecamatan: r.kecamatan, layanan: r.layanan };
  }
  return {
    nama: `${FILL_NAMES[index % 3]} ${String.fromCharCode(65 + ((index * 7) % 26))}`,
    kecamatan: RECAP_KECAMATAN[FILL_KECAMATAN[index % FILL_KECAMATAN.length]],
    layanan: FILL_SERVICES[(index * 3) % FILL_SERVICES.length],
  };
}

function CheckIcon() {
  return (
    <svg className="lk02-check-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface RegisterProps {
  rowCount: number;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}

function Register({ rowCount, scrollRef }: RegisterProps) {
  const rows = useMemo(() => Array.from({ length: rowCount }, (_, i) => registerRow(i)), [rowCount]);
  return (
    <div className="lk02-scroll" ref={scrollRef} tabIndex={0} role="region" aria-label="Register kunjungan, bisa digulir">
      <table className="lk02-sheet">
        <thead>
          <tr className="lk02-letters">
            <th scope="col" className="lk02-corner" />
            {["A", "B", "C", "D"].map((l) => (
              <th key={l} scope="col">
                {l}
              </th>
            ))}
          </tr>
          <tr className="lk02-headrow">
            <th scope="row">1</th>
            <td>No</td>
            <td>Nama</td>
            <td>Kecamatan</td>
            <td>Layanan</td>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{i + 2}</th>
              <td>{i + 1}</td>
              <td>{r.nama}</td>
              <td>{r.kecamatan}</td>
              <td>{r.layanan}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ChartProps {
  title: string;
  values: readonly number[];
  filled: boolean[];
  scale: { max: number; step: number };
}

function BarChart({ title, values, filled, scale }: ChartProps) {
  const ticks = Array.from({ length: scale.max / scale.step + 1 }, (_, i) => i * scale.step);
  const summary = RECAP_KECAMATAN.map((k, i) => `${k} ${filled[i] ? values[i] : "belum diisi"}`).join(", ");
  return (
    <figure className="lk02-chart">
      <figcaption className="lk02-chart-title">{title}</figcaption>
      <div className="lk02-plot-wrap">
        <div className="lk02-yaxis" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} style={{ bottom: `${(t / scale.max) * 100}%` }}>
              {t}
            </span>
          ))}
        </div>
        <div className="lk02-plot" role="img" aria-label={`${title}. ${summary}`}>
          {ticks.map((t) => (
            <i key={t} className="lk02-grid" style={{ bottom: `${(t / scale.max) * 100}%` }} aria-hidden="true" />
          ))}
          {RECAP_KECAMATAN.map((k, i) => {
            const ratio = filled[i] ? values[i] / scale.max : 0;
            return (
              <div
                key={k}
                className={`lk02-col${i === 0 ? " lk02-col--lead" : ""}`}
                style={{ "--r": ratio } as React.CSSProperties}
                aria-hidden="true"
              >
                <span className="lk02-bar" />
                <span className="lk02-value" data-on={filled[i]}>
                  {values[i]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="lk02-xaxis" aria-hidden="true">
        {RECAP_KECAMATAN.map((k) => (
          <span key={k} className="lk02-xlabel">
            {k}
          </span>
        ))}
      </div>
    </figure>
  );
}

export function Langkah02({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const reduce = useReducedMotion();
  const [screen, setScreen] = useState(1);
  const [rows, setRows] = useState<Entry[]>(() => RECAP_KECAMATAN.map(() => EMPTY_ENTRY));
  const [total, setTotal] = useState<Entry>(EMPTY_ENTRY);
  const [hl, setHl] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>("day");

  const pendingFocus = useRef<"total" | number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLElement | null>(null);

  const active = rows.findIndex((r) => !r.done);
  const monthMode = stage !== "day";
  const rowCount = monthMode ? MONTH_ROWS : DAY_TOTAL;

  useEffect(() => {
    const target = pendingFocus.current;
    if (target === null) return;
    pendingFocus.current = null;
    document.getElementById(`lk02-in-${target}`)?.focus();
  });

  // Screen 4: show the daily recap for a moment, then the one authored moment.
  useEffect(() => {
    if (screen !== 4 || stage !== "day") return;
    const t = setTimeout(() => setStage("scrolling"), 1100);
    return () => clearTimeout(t);
  }, [screen, stage]);

  useEffect(() => {
    if (stage !== "scrolling") return;
    const el = scrollRef.current;
    const counter = countRef.current;
    const distance = el ? el.scrollHeight - el.clientHeight : 0;
    const controls = animate(0, 1, {
      duration: SCROLL_MS / 1000,
      ease: EASE_OUT,
      onUpdate: (p) => {
        if (el) el.scrollTop = p * distance;
        if (counter) counter.textContent = String(Math.round(DAY_TOTAL + p * (MONTH_ROWS - DAY_TOTAL)));
      },
      onComplete: () => setStage("done"),
    });
    return () => controls.stop();
  }, [stage]);

  function updateRow(i: number, patch: Partial<Entry>) {
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }

  function checkRow(i: number) {
    const entry = rows[i];
    if (!entry.value.trim()) {
      updateRow(i, { message: { tone: "hint", text: "Ketik angkanya dulu." } });
      return;
    }
    if (checkRecapEntry(i, entry.value).ok) {
      updateRow(i, { done: true, message: null });
      if (i + 1 < rows.length) {
        setHl(i + 1);
        pendingFocus.current = i + 1;
      }
      return;
    }
    const wrong = entry.wrong + 1;
    const stageNow = retryStage(wrong);
    setHl(i);
    // No highlight or hint here (owner, 2026-12-18): the learner counts from the register alone.
    if (stageNow !== "answer") {
      updateRow(i, { wrong, message: { tone: "wrong", text: `Belum pas. Hitung lagi pasien dari ${RECAP_KECAMATAN[i]} di buku.` } });
    } else {
      updateRow(i, {
        wrong,
        value: String(RECAP_EXPECTED[i]),
        done: true,
        message: { tone: "right", text: `Jawabannya ${RECAP_EXPECTED[i]}. Kita lanjut.` },
      });
      if (i + 1 < rows.length) {
        setHl(i + 1);
        pendingFocus.current = i + 1;
      }
    }
  }

  function checkTotal() {
    if (!total.value.trim()) {
      setTotal({ ...total, message: { tone: "hint", text: "Ketik angkanya dulu." } });
      return;
    }
    if (checkRecapTotal(total.value).ok) {
      setTotal({ ...total, done: true, message: null });
      return;
    }
    const wrong = total.wrong + 1;
    const stageNow = retryStage(wrong);
    const base = "Buku berisi 8 baris. Cek lagi angka per kecamatan.";
    if (stageNow === "message") {
      setTotal({ ...total, wrong, message: { tone: "wrong", text: base } });
    } else if (stageNow === "hint") {
      setTotal({ ...total, wrong, message: { tone: "hint", text: `${base} Tambahkan keempat angka di rekap.` } });
    } else {
      setTotal({
        value: String(DAY_TOTAL),
        done: true,
        wrong,
        message: { tone: "right", text: `Jawabannya ${DAY_TOTAL}. Kita lanjut.` },
      });
    }
  }

  function goTo(next: number) {
    setScreen(next);
    setHl(null);
    if (next === 4) setStage(reduce ? "done" : "day");
    if (next === 3) pendingFocus.current = "total";
  }

  const allRecapDone = active === -1;
  const totalDone = total.done;

  function action() {
    if (screen === 2 && !allRecapDone) {
      checkRow(active);
    } else if (screen === 3 && !totalDone) {
      checkTotal();
    } else {
      goTo(screen + 1);
    }
  }

  const values = monthMode ? MONTH_RECAP : RECAP_EXPECTED;
  const filled = RECAP_KECAMATAN.map((_, i) => monthMode || rows[i].done);
  const showCheck = screen >= 4 && stage !== "scrolling";
  const checkRows = monthMode ? MONTH_ROWS : DAY_TOTAL;

  const pandu =
    screen === 1
      ? "Kepala Puskesmas bertanya: dari kecamatan mana saja pasien hari ini? Buku ini belum bisa menjawab dengan cepat."
      : screen === 2
        ? "Hitung pasien dari Sangir di buku, lalu ketik angkanya."
        : screen === 3
          ? "Isi Total. Jumlahnya harus sama dengan banyaknya baris di buku."
          : screen === 4
            ? monthMode
              ? "Datanya makin panjang, statistiknya tetap pendek dan langsung menjawab pertanyaan."
              : "Satu batang naik untuk setiap angka yang benar."
            : "Sekarang kita beri nama.";

  const readout = (
    <>
      <BarChart
        title={monthMode ? "Kunjungan menurut kecamatan, sebulan" : "Kunjungan menurut kecamatan, 16 Desember"}
        values={values}
        filled={filled}
        scale={monthMode ? MONTH_SCALE : DAY_SCALE}
      />
      <p className="lk02-checkline" data-on={showCheck}>
        <CheckIcon />
        {checkRows} baris = {checkRows} kunjungan
      </p>
    </>
  );

  function recapCell(i: number) {
    if (monthMode) return <span className="lk02-num">{MONTH_RECAP[i]}</span>;
    const r = rows[i];
    const locked = screen === 2 ? i > active : true;
    return (
      <div className="lk02-cellwrap">
        <input
          id={`lk02-in-${i}`}
          className={`lk02-input${r.done ? " lk02-input--ok" : ""}${r.message?.tone === "wrong" ? " lk02-input--wrong" : ""}`}
          type="text"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          aria-label={`Jumlah kunjungan ${RECAP_KECAMATAN[i]}`}
          value={r.value}
          disabled={locked && !r.done}
          readOnly={r.done || screen !== 2}
          onFocus={() => screen === 2 && setHl(i)}
          onChange={(e) => updateRow(i, { value: e.target.value, message: null })}
          onKeyDown={(e) => {
            if (e.key === "Enter" && screen === 2 && !r.done) {
              e.preventDefault();
              checkRow(i);
            }
          }}
        />
        {r.done ? <CheckIcon /> : null}
      </div>
    );
  }

  const registerBlock = (
    <div className="lk02-block lk02-block--register">
      <div className="lk02-head">
        <h2 className="lk02-h">Register Kunjungan Puskesmas Sangir, 16 Desember</h2>
        <p className="lk02-count">
          Baris di buku{" "}
          <strong ref={countRef} className="lk02-count-num">
            {rowCount}
          </strong>
        </p>
      </div>
      <Register rowCount={rowCount} scrollRef={scrollRef} />
      {monthMode ? <p className="lk02-caption">Sebulan nanti, bukumu sepanjang ini.</p> : null}
      <SampleNote />
    </div>
  );

  const recapBlock = (
    <div className="lk02-block lk02-block--recap">
      <div className="lk02-head">
        <h2 className="lk02-h">Rekap kunjungan menurut kecamatan</h2>
      </div>
      <table className="lk02-sheet lk02-recap">
        <thead>
          <tr className="lk02-letters">
            <th scope="col" className="lk02-corner" />
            <th scope="col">A</th>
            <th scope="col">B</th>
          </tr>
          <tr className="lk02-headrow">
            <th scope="row">1</th>
            <td>Kecamatan</td>
            <td>Jumlah kunjungan</td>
          </tr>
        </thead>
        <tbody>
          {RECAP_KECAMATAN.map((k, i) => (
            <Fragment key={k}>
              <tr className={screen === 2 && hl === i ? "lk02-activerow" : undefined}>
                <th scope="row">{i + 2}</th>
                <td>{k}</td>
                <td>{recapCell(i)}</td>
              </tr>
              {!monthMode && rows[i].message ? (
                <tr className="lk02-fbrow">
                  <td colSpan={3}>
                    <Feedback tone={rows[i].message.tone}>{rows[i].message.text}</Feedback>
                  </td>
                </tr>
              ) : null}
            </Fragment>
          ))}
          <tr className="lk02-totalrow">
            <th scope="row">6</th>
            <td>Total</td>
            <td>
              {monthMode ? (
                <span className="lk02-num">{MONTH_ROWS}</span>
              ) : screen >= 3 ? (
                <div className="lk02-cellwrap">
                  <input
                    id="lk02-in-total"
                    className={`lk02-input${totalDone ? " lk02-input--ok" : ""}${total.message?.tone === "wrong" ? " lk02-input--wrong" : ""}`}
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="Total kunjungan"
                    value={total.value}
                    readOnly={totalDone || screen !== 3}
                    onChange={(e) => setTotal({ ...total, value: e.target.value, message: null })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && screen === 3 && !totalDone) {
                        e.preventDefault();
                        checkTotal();
                      }
                    }}
                  />
                  {totalDone ? <CheckIcon /> : null}
                </div>
              ) : null}
            </td>
          </tr>
          {!monthMode && total.message ? (
            <tr className="lk02-fbrow">
              <td colSpan={3}>
                <Feedback tone={total.message.tone}>{total.message.text}</Feedback>
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <SampleNote />
    </div>
  );

  const takeaway = builtLangkah(0, 2)!.takeaway;

  return (
    <LangkahFrame
      kelas={0}
      langkah={2}
      title={title}
      screen={screen}
      pandu={pandu}
      readout={readout}
      action={
        screen === 5
          ? undefined
          : {
              label: (screen === 2 && !allRecapDone) || (screen === 3 && !totalDone) ? "Periksa" : "Lanjut",
              onClick: action,
            }
      }
    >
      {screen === 5 ? (
        <>
          <p className="lk02-namai">
            Menghitung dan meringkas catatan disebut <strong>mengolah data</strong>. Hasil olahannya, seperti
            rekap dan grafik ini, adalah <strong>statistik</strong>.
          </p>
          <FinishCard kelas={0} langkah={2} takeaway={takeaway} nextHref={nextHref} nextLabel={nextLabel} />
        </>
      ) : (
        <div className="lk02-sheets">
          {registerBlock}
          {recapBlock}
        </div>
      )}
    </LangkahFrame>
  );
}
