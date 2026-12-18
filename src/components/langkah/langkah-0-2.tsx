"use client";

import Image from "next/image";
import { animate, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import {
  BANSOS,
  BANSOS_QUESTION,
  BANSOS_TITLE,
  BANSOS_WRONG,
  KASUS_02_QUESTION,
  MONTH_RECAP,
  MONTH_ROWS,
  PREDICT_RECAP,
  RECAP_EXPECTED,
  RECAP_KECAMATAN,
  RECAP_TOTAL_WRONG,
  REGISTER,
  REGISTER_TITLE,
  checkBansosCount,
  checkRecapEntry,
  checkRecapTotal,
  kasus02Reveal,
  recapEntryFeedback,
} from "@/domain/learning/kelas-0";
import { retryStage } from "@/domain/learning/retry-feedback";
import { FinishCard } from "./finish-card";
import { Feedback, LangkahFrame, SampleNote } from "./langkah-frame";
import type { DockFeedback, FeedbackTone, LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-2.css";

type Message = { tone: FeedbackTone; text: string } | null;
type Entry = { value: string; done: boolean; wrong: number; message: Message };
type Stage = "day" | "scrolling" | "done";
type Beat = "predict" | "month" | "bansos";

const EMPTY_ENTRY: Entry = { value: "", done: false, wrong: 0, message: null };
const DAY_TOTAL = REGISTER.length;
const DAY_MAX = 6;
const MONTH_MAX = 240;
const SCROLL_MS = 1200;
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

function CheckIcon() {
  return (
    <svg className="lk02-check-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface EntryInputProps {
  id: string;
  label: string;
  entry: Entry;
  locked: boolean;
  onChange: (value: string) => void;
  onEnter: () => void;
}

function EntryInput({ id, label, entry, locked, onChange, onEnter }: EntryInputProps) {
  return (
    <div className="lk02-cellwrap">
      <input
        id={id}
        className={`lk02-input${entry.done ? " lk02-input--ok" : ""}${entry.message?.tone === "wrong" ? " lk02-input--wrong" : ""}`}
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        aria-label={label}
        value={entry.value}
        disabled={locked && !entry.done}
        readOnly={entry.done || locked}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !entry.done && !locked) {
            e.preventDefault();
            onEnter();
          }
        }}
      />
      {entry.done ? <CheckIcon /> : null}
    </div>
  );
}

export function Langkah02({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const reduce = useReducedMotion();
  const [screen, setScreen] = useState(1);
  const [guess, setGuess] = useState<string | null>(null);
  const [rows, setRows] = useState<Entry[]>(() => RECAP_KECAMATAN.map(() => EMPTY_ENTRY));
  const [total, setTotal] = useState<Entry>(EMPTY_ENTRY);
  const [stage, setStage] = useState<Stage>("day");
  const [bansosBeat, setBansosBeat] = useState(false);
  const [predictWrongs, setPredictWrongs] = useState(0);
  const [transfer, setTransfer] = useState<Entry>(EMPTY_ENTRY);

  const pendingFocus = useRef<"total" | number | null>(null);
  const countRef = useRef<HTMLElement | null>(null);

  const active = rows.findIndex((r) => !r.done);
  const allRecapDone = active === -1;
  const totalDone = total.done;
  const beat: Beat = stage === "day" ? "predict" : bansosBeat ? "bansos" : "month";
  const monthView = screen === 4 && beat === "month";

  useEffect(() => {
    const target = pendingFocus.current;
    if (target === null) return;
    pendingFocus.current = null;
    document.getElementById(`lk02-in-${target}`)?.focus();
  });

  useEffect(() => {
    if (stage !== "scrolling") return;
    const counter = countRef.current;
    const controls = animate(0, 1, {
      duration: SCROLL_MS / 1000,
      ease: EASE_OUT,
      onUpdate: (p) => {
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
      if (i + 1 < rows.length) pendingFocus.current = i + 1;
      return;
    }
    const wrong = entry.wrong + 1;
    // No highlight or hint here (owner, 2026-12-18): the learner counts from the register alone.
    if (retryStage(wrong) !== "answer") {
      updateRow(i, { wrong, message: { tone: "wrong", text: recapEntryFeedback(i) } });
    } else {
      updateRow(i, {
        wrong,
        value: String(RECAP_EXPECTED[i]),
        done: true,
        message: { tone: "right", text: `Jawabannya ${RECAP_EXPECTED[i]}. Kita lanjut.` },
      });
      if (i + 1 < rows.length) pendingFocus.current = i + 1;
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
    if (stageNow === "message") {
      setTotal({ ...total, wrong, message: { tone: "wrong", text: RECAP_TOTAL_WRONG } });
    } else if (stageNow === "hint") {
      setTotal({ ...total, wrong, message: { tone: "hint", text: `${RECAP_TOTAL_WRONG} Tambahkan keempat angka di rekap.` } });
    } else {
      setTotal({
        value: String(DAY_TOTAL),
        done: true,
        wrong,
        message: { tone: "right", text: `Jawabannya ${DAY_TOTAL}. Kita lanjut.` },
      });
    }
  }

  function answerPredict(choice: string) {
    if (choice === PREDICT_RECAP.answer) {
      setStage(reduce ? "done" : "scrolling");
    } else {
      setPredictWrongs((n) => n + 1);
    }
  }

  function checkTransfer() {
    if (!transfer.value.trim()) {
      setTransfer({ ...transfer, message: { tone: "hint", text: "Ketik angkanya dulu." } });
      return;
    }
    if (checkBansosCount(transfer.value).ok) {
      setTransfer({ ...transfer, done: true, message: null });
      return;
    }
    const wrong = transfer.wrong + 1;
    const stageNow = retryStage(wrong);
    if (stageNow === "message") {
      setTransfer({ ...transfer, wrong, message: { tone: "wrong", text: BANSOS_WRONG } });
    } else if (stageNow === "hint") {
      setTransfer({ ...transfer, wrong, message: { tone: "hint", text: `${BANSOS_WRONG} Petunjuk: hitung hanya baris dengan kecamatan Sangir.` } });
    } else {
      setTransfer({ value: "3", done: true, wrong, message: { tone: "right", text: "Jawabannya 3. Kita lanjut." } });
    }
  }

  function goTo(next: number) {
    setScreen(next);
    if (next === 2 && !allRecapDone) pendingFocus.current = active;
    if (next === 3 && !totalDone) pendingFocus.current = "total";
  }

  function recapAction() {
    if (screen === 2 && !allRecapDone) checkRow(active);
    else if (screen === 3 && !totalDone) checkTotal();
    else goTo(screen + 1);
  }

  let action: { label: string; onClick: () => void } | undefined;
  if (screen === 1) {
    // The Kasus guess comes first; it is checked once the recap is done.
    action = guess ? { label: "Lanjut", onClick: () => goTo(2) } : undefined;
  } else if (screen <= 3) {
    const checking = (screen === 2 && !allRecapDone) || (screen === 3 && !totalDone);
    action = { label: checking ? "Periksa" : "Lanjut", onClick: recapAction };
  } else if (screen === 4) {
    if (beat === "month" && stage === "done") action = { label: "Lanjut", onClick: () => setBansosBeat(true) };
    if (beat === "bansos") {
      action = {
        label: transfer.done ? "Lanjut" : "Periksa",
        onClick: () => (transfer.done ? goTo(5) : checkTransfer()),
      };
    }
  }

  const pandu =
    screen === 1
      ? guess
        ? "Ayo buktikan tebakanmu. Kita hitung dari buku."
        : KASUS_02_QUESTION
      : screen === 2
        ? allRecapDone
          ? "Semua kecamatan sudah kamu hitung. Lanjut ke Total."
          : `Hitung pasien dari ${RECAP_KECAMATAN[active]} di buku, lalu ketik angkanya.`
        : screen === 3
          ? "Jumlahkan angka rekapmu, lalu ketik di Total."
          : screen === 4
            ? beat === "predict"
              ? PREDICT_RECAP.question
              : beat === "month"
                ? "Datanya makin panjang, statistiknya tetap pendek dan langsung menjawab pertanyaan."
                : "Coba di data lain: berapa penerima bansos dari Sangir?"
            : "Sekarang kita beri nama.";

  // Register: full on screens 1 and 2, collapsed to the book icon afterwards.
  const registerFull = screen <= 2;
  const showCount = totalDone && screen >= 3;
  const countShown = stage === "done" ? MONTH_ROWS : DAY_TOTAL;
  const checkRows = monthView ? MONTH_ROWS : DAY_TOTAL;
  const showCheck = totalDone && stage !== "scrolling" && screen >= 3;

  const registerBlock = registerFull ? (
    <div className="lk02-block">
      <h2 className="lk02-h">{REGISTER_TITLE}</h2>
      <table className="lk02-sheet lk02-register">
        <thead>
          <tr className="lk02-letters">
            <th scope="col" className="lk02-corner" />
            {["A", "B", "C"].map((l) => (
              <th key={l} scope="col">
                {l}
              </th>
            ))}
          </tr>
          <tr className="lk02-headrow">
            <th scope="row">1</th>
            <td>Nama</td>
            <td>Kecamatan</td>
            <td>Layanan</td>
          </tr>
        </thead>
        <tbody>
          {REGISTER.map((r, i) => (
            <tr key={i}>
              <th scope="row">{i + 2}</th>
              <td>{r.nama}</td>
              <td>{r.kecamatan}</td>
              <td>{r.layanan}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <div className={`lk02-mini${monthView ? " lk02-mini--big" : ""}`}>
      <Image className="lk02-mini-img" src="/illustrations/kelas-0/buku-register.svg" alt="" width={72} height={72} unoptimized />
      <div className="lk02-mini-text">
        <h2 className="lk02-h">{REGISTER_TITLE}</h2>
        {showCount ? (
          <p className="lk02-count">
            Baris di buku{" "}
            <strong ref={countRef} className="lk02-count-num">
              {countShown}
            </strong>
          </p>
        ) : null}
        {monthView ? <p className="lk02-caption">Sebulan nanti, bukumu sepanjang ini.</p> : null}
      </div>
    </div>
  );

  function barRatio(i: number) {
    if (monthView) return MONTH_RECAP[i] / MONTH_MAX;
    return rows[i].done ? RECAP_EXPECTED[i] / DAY_MAX : 0;
  }

  const showTotalRow = screen >= 3;
  const recapBlock = (
    <div className="lk02-block">
      <table
        className={`lk02-sheet lk02-recap${monthView ? " lk02-recap--month" : ""}`}
        aria-label={monthView ? "Rekap kunjungan sebulan menurut kecamatan" : "Rekap kunjungan menurut kecamatan"}
      >
        <colgroup>
          <col className="lk02-col-name" />
          <col className="lk02-col-value" />
          <col />
        </colgroup>
        <tbody>
          {RECAP_KECAMATAN.map((k, i) => (
            <Fragment key={k}>
              <tr className={screen === 2 && i === active ? "lk02-activerow" : undefined}>
                <th scope="row">{k}</th>
                <td>
                  {monthView ? (
                    <span className="lk02-num">{MONTH_RECAP[i]}</span>
                  ) : (
                    <EntryInput
                      id={`lk02-in-${i}`}
                      label={`Jumlah kunjungan ${k}`}
                      entry={rows[i]}
                      locked={screen !== 2 || i > active}
                      onChange={(value) => updateRow(i, { value, message: null })}
                      onEnter={() => checkRow(i)}
                    />
                  )}
                </td>
                <td>
                  <div className="lk02-track" aria-hidden="true">
                    <span
                      className={`lk02-bar${i === 0 ? " lk02-bar--lead" : ""}`}
                      style={{ "--r": barRatio(i) } as React.CSSProperties}
                    />
                  </div>
                </td>
              </tr>
              {!monthView && rows[i].message ? (
                <tr className="lk02-fbrow">
                  <td colSpan={3}>
                    <Feedback tone={rows[i].message.tone}>{rows[i].message.text}</Feedback>
                  </td>
                </tr>
              ) : null}
            </Fragment>
          ))}
          {showTotalRow ? (
            <tr className="lk02-totalrow">
              <th scope="row">Total</th>
              <td>
                {monthView ? (
                  <span className="lk02-num">{MONTH_ROWS}</span>
                ) : (
                  <EntryInput
                    id="lk02-in-total"
                    label="Total kunjungan"
                    entry={total}
                    locked={screen !== 3}
                    onChange={(value) => setTotal({ ...total, value, message: null })}
                    onEnter={checkTotal}
                  />
                )}
              </td>
              <td />
            </tr>
          ) : null}
          {showTotalRow && !monthView && total.message ? (
            <tr className="lk02-fbrow">
              <td colSpan={3}>
                <Feedback tone={total.message.tone}>{total.message.text}</Feedback>
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );

  const takeaway = builtLangkah(0, 2)!.takeaway;

  let body: React.ReactNode;
  if (screen === 5) {
    body = (
      <>
        <p className="lk02-namai">
          Menghitung dan meringkas catatan disebut <strong>mengolah data</strong>. Hasil olahannya, seperti rekap
          dan bar ini, adalah <strong>statistik</strong>.
        </p>
        <FinishCard kelas={0} langkah={2} takeaway={takeaway} nextHref={nextHref} nextLabel={nextLabel} />
      </>
    );
  } else if (screen === 4 && beat === "bansos") {
    body = (
      <div className="lk02-transfer">
        <h2 className="lk02-h">{BANSOS_TITLE}</h2>
        <table className="lk02-sheet lk02-bansos">
          <thead>
            <tr className="lk02-headrow">
              <td>Nama</td>
              <td>Kecamatan</td>
            </tr>
          </thead>
          <tbody>
            {BANSOS.map((r) => (
              <tr key={r.nama}>
                <td>{r.nama}</td>
                <td>{r.kecamatan}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <SampleNote />
        <label className="lk02-transfer-q" htmlFor="lk02-in-bansos">
          {BANSOS_QUESTION}
        </label>
        <EntryInput
          id="lk02-in-bansos"
          label={BANSOS_QUESTION}
          entry={transfer}
          locked={false}
          onChange={(value) => setTransfer({ ...transfer, value, message: null })}
          onEnter={checkTransfer}
        />
        {transfer.message ? <Feedback tone={transfer.message.tone}>{transfer.message.text}</Feedback> : null}
      </div>
    );
  } else {
    body = (
      <>
        <div className="lk02-stage">
          {registerBlock}
          {screen === 1 ? (
            <div className="lk02-block">
              <div className="lk02-guesses" role="group" aria-label={KASUS_02_QUESTION}>
                {RECAP_KECAMATAN.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="lk02-choice"
                    aria-pressed={guess === k}
                    onClick={() => setGuess(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            recapBlock
          )}
        </div>
        {screen >= 3 ? (
          <p className="lk02-checkline" data-on={showCheck}>
            <CheckIcon />
            {checkRows} baris = {checkRows} kunjungan
          </p>
        ) : null}
        <SampleNote />
        {screen === 4 && beat === "predict" ? (
          <div className="lk02-choices">
            {PREDICT_RECAP.choices.map((choice) => (
              <button
                key={choice}
                type="button"
                className={
                  retryStage(predictWrongs) === "answer" && choice === PREDICT_RECAP.answer
                    ? "lk02-choice is-help"
                    : "lk02-choice"
                }
                onClick={() => answerPredict(choice)}
              >
                {choice}
              </button>
            ))}
          </div>
        ) : null}
      </>
    );
  }

  let feedback: DockFeedback | null = null;
  if (screen === 4 && beat === "predict" && predictWrongs > 0) {
    const hint = retryStage(predictWrongs) === "hint";
    feedback = {
      tone: hint ? "hint" : "wrong",
      text: hint
        ? `${PREDICT_RECAP.wrong} Petunjuk: rekap menghitung per kecamatan, dan kecamatannya tetap empat.`
        : PREDICT_RECAP.wrong,
    };
  } else if (screen === 3 && totalDone && guess) {
    feedback = { tone: guess === "Sangir" ? "right" : "hint", text: kasus02Reveal(guess) };
  }

  return (
    <LangkahFrame
      kelas={0}
      langkah={2}
      title={title}
      screen={screen}
      pandu={pandu}
      feedback={feedback}
      wide={screen <= 4 && beat !== "bansos"}
      action={action}
      back={screen >= 2 && screen <= 4 ? () => goTo(screen - 1) : undefined}
    >
      {body}
    </LangkahFrame>
  );
}
