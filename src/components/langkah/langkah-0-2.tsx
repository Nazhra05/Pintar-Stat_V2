"use client";

import Image from "next/image";
import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import {
  BANSOS,
  BANSOS_QUESTION,
  BANSOS_TITLE,
  BANSOS_WHY,
  BANSOS_WRONG,
  KASUS_02_QUESTION,
  MONTH_RECAP,
  MONTH_ROWS,
  PREDICT_RECAP,
  RECAP_ENTRY_WHY,
  RECAP_EXPECTED,
  RECAP_KECAMATAN,
  RECAP_TOTAL_WHY,
  RECAP_TOTAL_WRONG,
  REGISTER,
  REGISTER_TITLE,
  checkBansosCount,
  checkRecapEntry,
  checkRecapTotal,
  kasus02Reveal,
  recapEntryFeedback,
} from "@/domain/learning/kelas-0";
import { AnswerResult } from "./answer-result";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import { ResultSlot } from "./result-slot";
import { Feedback, LangkahFrame, SampleNote, type FeedbackTone, type LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-2.css";

type Result = { tone: FeedbackTone; text: string; reason: string; n: number };

const DAY_TOTAL = REGISTER.length;
const DAY_MAX = 6;
const MONTH_MAX = 240;
const COUNT_MS = 1200;
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
// Four kecamatan counts, then the total: the answer fields of screen 2 in order.
const TOTAL_FIELD = RECAP_KECAMATAN.length;

function Register() {
  return (
    <div className="lk02-block">
      <h2 className="lk02-h">{REGISTER_TITLE}</h2>
      <table className="lk02-table lk-material">
        <thead>
          <tr>
            <th scope="col">Nama</th>
            <th scope="col">Kecamatan</th>
            <th scope="col">Layanan</th>
          </tr>
        </thead>
        <tbody>
          {REGISTER.map((r, i) => (
            <tr key={i}>
              <td>{r.nama}</td>
              <td>{r.kecamatan}</td>
              <td>{r.layanan}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <SampleNote />
    </div>
  );
}

interface AnswerInputProps {
  id: string;
  label: string;
  value: string;
  done: boolean;
  open: boolean;
  onChange: (value: string) => void;
  onEnter: () => void;
}

function AnswerInput({ id, label, value, done, open, onChange, onEnter }: AnswerInputProps) {
  return (
    <input
      id={id}
      className={done ? "lk02-input lk02-input--ok" : "lk02-input"}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      aria-label={label}
      value={value}
      disabled={!open && !done}
      readOnly={done}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && open) {
          e.preventDefault();
          onEnter();
        }
      }}
    />
  );
}

function Bar({ ratio, lead }: { ratio: number; lead: boolean }) {
  return (
    <div className="lk02-track" aria-hidden="true">
      <span className={lead ? "lk02-bar lk02-bar--lead" : "lk02-bar"} style={{ "--r": ratio } as React.CSSProperties} />
    </div>
  );
}

export function Langkah02({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const reduceMotion = useReducedMotion();
  const [screen, setScreen] = useState(1);
  const [guess, setGuess] = useState<string | null>(null);
  // Screen 2: the four counts and the total, typed and checked one at a time.
  const [values, setValues] = useState<string[]>(() => Array(TOTAL_FIELD + 1).fill(""));
  const [done, setDone] = useState<boolean[]>(() => Array(TOTAL_FIELD + 1).fill(false));
  const [result, setResult] = useState<Result | null>(null);
  // After a right count the next field stays shut until "Berikutnya", so there is time to read.
  const [waiting, setWaiting] = useState(false);
  // Screen 3: the prediction about the month.
  const [lookPick, setLookPick] = useState<string | null>(null);
  const [lookWrongs, setLookWrongs] = useState(0);
  const [lookDone, setLookDone] = useState(false);
  const [bookRows, setBookRows] = useState(DAY_TOTAL);
  // Screen 4: the transfer list.
  const [bansos, setBansos] = useState("");
  const [bansosDone, setBansosDone] = useState(false);
  const [bansosResult, setBansosResult] = useState<Result | null>(null);
  const finishing = useFinishLangkah(0, 2, nextHref, nextLabel);
  const pendingFocus = useRef<string | null>(null);

  const active = done.indexOf(false);
  const allDone = active === -1;

  useEffect(() => {
    const target = pendingFocus.current;
    if (target === null) return;
    pendingFocus.current = null;
    document.getElementById(target)?.focus();
  });

  useEffect(() => {
    if (!lookDone || reduceMotion) return;
    const controls = animate(0, 1, {
      duration: COUNT_MS / 1000,
      ease: EASE_OUT,
      onUpdate: (p) => setBookRows(Math.round(DAY_TOTAL + p * (MONTH_ROWS - DAY_TOTAL))),
    });
    return () => controls.stop();
  }, [lookDone, reduceMotion]);

  function setValue(i: number, value: string) {
    setValues((v) => v.map((x, j) => (j === i ? value : x)));
  }

  function check() {
    if (allDone || waiting || !values[active].trim()) return;
    const n = (result?.n ?? 0) + 1;
    const isTotal = active === TOTAL_FIELD;
    const ok = isTotal ? checkRecapTotal(values[active]).ok : checkRecapEntry(active, values[active]).ok;
    const reason = ok
      ? isTotal
        ? `${kasus02Reveal(guess ?? "")} ${RECAP_TOTAL_WHY}`
        : RECAP_ENTRY_WHY
      : isTotal
        ? RECAP_TOTAL_WRONG
        : recapEntryFeedback(active);
    setResult({ tone: ok ? "right" : "wrong", text: ok ? "Tepat!" : "Belum tepat. Coba lagi.", reason, n });
    if (!ok) return;
    setDone((d) => d.map((x, j) => (j === active ? true : x)));
    setWaiting(!isTotal);
  }

  function next() {
    setWaiting(false);
    setResult(null);
    pendingFocus.current = active === TOTAL_FIELD ? "lk02-in-total" : `lk02-in-${active}`;
  }

  function answerLook(choice: string) {
    if (lookDone) return;
    setLookPick(choice);
    if (choice === PREDICT_RECAP.answer) setLookDone(true);
    else setLookWrongs((n) => n + 1);
  }

  function checkBansos() {
    if (bansosDone || !bansos.trim()) return;
    const n = (bansosResult?.n ?? 0) + 1;
    const ok = checkBansosCount(bansos).ok;
    setBansosResult({
      tone: ok ? "right" : "wrong",
      text: ok ? "Tepat!" : "Belum tepat. Coba lagi.",
      reason: ok ? BANSOS_WHY : BANSOS_WRONG,
      n,
    });
    if (ok) setBansosDone(true);
  }

  const goTo = (n: number) => () => {
    setScreen(n);
    if (n === 2 && !allDone && !waiting) pendingFocus.current = active === TOTAL_FIELD ? "lk02-in-total" : `lk02-in-${active}`;
  };
  const frame = { title } as const;

  if (screen === 1) {
    return (
      <LangkahFrame
        {...frame}
        screen={1}
        pandu={KASUS_02_QUESTION}
        action={{ label: "Lanjut", onClick: goTo(2), disabled: guess === null }}
      >
        <Register />
        <div className="lk02-choices" role="group" aria-label={KASUS_02_QUESTION}>
          {RECAP_KECAMATAN.map((k) => (
            <button key={k} type="button" className="lk02-choice lk-choice" onClick={() => setGuess(k)}>
              {k}
            </button>
          ))}
        </div>
        <ResultSlot signal={guess}>
          {guess ? <Feedback tone="hint" live={false}>{`Tebakanmu ${guess}. Kita buktikan dari buku.`}</Feedback> : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const shown = waiting ? active - 1 : active;
    const pandu = allDone
      ? "Rekapmu sudah cocok dengan isi buku."
      : shown === TOTAL_FIELD
        ? "Jumlahkan angka rekapmu, lalu ketik di Total."
        : `Hitung pasien dari ${RECAP_KECAMATAN[shown]} di buku, lalu ketik angkanya.`;
    return (
      <LangkahFrame
        {...frame}
        screen={2}
        wide
        pandu={pandu}
        action={
          allDone
            ? { label: "Lanjut", onClick: goTo(3) }
            : waiting
              ? { label: "Berikutnya", onClick: next }
              : { label: "Periksa", onClick: check, disabled: !values[active].trim() }
        }
        back={goTo(1)}
      >
        <div className="lk02-stage">
          <div className="lk02-block">
            <Register />
          </div>
          <table className="lk02-table lk02-recap lk-material" aria-label="Rekap kunjungan menurut kecamatan">
            <colgroup>
              <col className="lk02-col-name" />
              <col className="lk02-col-value" />
              <col />
            </colgroup>
            <tbody>
              {RECAP_KECAMATAN.map((k, i) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>
                    <AnswerInput
                      id={`lk02-in-${i}`}
                      label={`Jumlah kunjungan ${k}`}
                      value={values[i]}
                      done={done[i]}
                      open={i === active && !waiting}
                      onChange={(v) => setValue(i, v)}
                      onEnter={check}
                    />
                  </td>
                  <td>
                    <Bar ratio={done[i] ? RECAP_EXPECTED[i] / DAY_MAX : 0} lead={i === 0} />
                  </td>
                </tr>
              ))}
              <tr>
                <th scope="row">Total</th>
                <td>
                  <AnswerInput
                    id="lk02-in-total"
                    label="Total kunjungan"
                    value={values[TOTAL_FIELD]}
                    done={done[TOTAL_FIELD]}
                    open={active === TOTAL_FIELD && !waiting}
                    onChange={(v) => setValue(TOTAL_FIELD, v)}
                    onEnter={check}
                  />
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
        <ResultSlot signal={result ? String(result.n) : null}>
          {result ? <AnswerResult key={result.n} tone={result.tone} text={result.text} reason={result.reason} /> : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    const month = lookDone;
    return (
      <LangkahFrame
        {...frame}
        screen={3}
        pandu={month ? "Datanya makin panjang, statistiknya tetap pendek dan langsung menjawab pertanyaan." : PREDICT_RECAP.question}
        action={{ label: "Lanjut", onClick: goTo(4), disabled: !lookDone }}
        back={goTo(2)}
      >
        <div className="lk02-book">
          <Image className="lk02-book-img" src="/illustrations/kelas-0/buku-register.svg" alt="" width={72} height={72} unoptimized />
          <p className="lk02-book-text">
            Baris di buku <strong className="lk02-book-num">{lookDone && reduceMotion ? MONTH_ROWS : bookRows}</strong>
          </p>
        </div>
        <div className="lk02-block">
          <table className="lk02-table lk02-recap lk-material" aria-label="Rekap kunjungan menurut kecamatan">
            <colgroup>
              <col className="lk02-col-name" />
              <col className="lk02-col-value" />
              <col />
            </colgroup>
            <tbody>
              {RECAP_KECAMATAN.map((k, i) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td className="lk02-num">{month ? MONTH_RECAP[i] : RECAP_EXPECTED[i]}</td>
                  <td>
                    <Bar ratio={month ? MONTH_RECAP[i] / MONTH_MAX : RECAP_EXPECTED[i] / DAY_MAX} lead={i === 0} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <SampleNote />
        </div>
        <div className="lk02-choices">
          {PREDICT_RECAP.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              className="lk02-choice lk-choice"
              data-state={lookDone && choice === PREDICT_RECAP.answer ? "right" : lookPick === choice && !lookDone ? "wrong" : undefined}
              aria-disabled={lookDone || undefined}
              onClick={() => answerLook(choice)}
            >
              {choice}
            </button>
          ))}
        </div>
        <ResultSlot signal={lookDone ? "right" : lookWrongs > 0 ? String(lookWrongs) : null}>
          {lookDone ? (
            <AnswerResult key="right" tone="right" text="Tepat!" reason={PREDICT_RECAP.why} />
          ) : lookWrongs > 0 ? (
            <AnswerResult key={lookWrongs} tone="wrong" text="Belum tepat. Coba lagi." reason={PREDICT_RECAP.wrong} />
          ) : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    return (
      <LangkahFrame
        {...frame}
        screen={4}
        pandu="Coba di data lain: berapa penerima bansos dari Sangir?"
        action={
          bansosDone
            ? { label: "Lanjut", onClick: goTo(5) }
            : { label: "Periksa", onClick: checkBansos, disabled: !bansos.trim() }
        }
        back={goTo(3)}
      >
        <div className="lk02-transfer">
          <h2 className="lk02-h">{BANSOS_TITLE}</h2>
          <table className="lk02-table lk-material">
            <thead>
              <tr>
                <th scope="col">Nama</th>
                <th scope="col">Kecamatan</th>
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
          <AnswerInput
            id="lk02-in-bansos"
            label={BANSOS_QUESTION}
            value={bansos}
            done={bansosDone}
            open
            onChange={setBansos}
            onEnter={checkBansos}
          />
        </div>
        <ResultSlot signal={bansosResult ? String(bansosResult.n) : null}>
          {bansosResult ? (
            <AnswerResult key={bansosResult.n} tone={bansosResult.tone} text={bansosResult.text} reason={bansosResult.reason} />
          ) : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(0, 2)!.takeaway;
  return (
    <LangkahFrame
      {...frame}
      screen={5}
      pandu="Menghitung dan meringkas catatan disebut mengolah data. Hasilnya, seperti rekap tadi, adalah statistik."
      action={finishing.action}
      back={finishing.saved ? undefined : goTo(4)}
    >
      <FinishSummary takeaway={takeaway} saved={finishing.saved} failed={finishing.failed} />
    </LangkahFrame>
  );
}
