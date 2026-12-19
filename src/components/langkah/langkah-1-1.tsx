"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useMemo, useState } from "react";
import {
  BAR_SCALE_MAX,
  BEAT_QUESTION,
  BEATS,
  B_ANSWER,
  B_CHOICES,
  B_REASON,
  B_TOTAL,
  C_ANSWER,
  C_CHOICES,
  C_NOTE,
  C_REASON,
  C_SHEETS,
  DEFINITIONS_11,
  FIXED_ROWS,
  KASUS_11,
  LIHAT_11,
  POSYANDU_ROWS,
  POSYANDU_TITLE,
  SHEET_TITLE,
  SPLIT_ROWS,
  START_ROWS,
  TRANSFER_BEAT,
  cellReason,
  checkSkipped,
  isPureNumber,
  sumOf,
  type Beat,
  type SheetRow,
  type Term11,
} from "@/domain/learning/kelas-1-1";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { requeueFirst, shuffled } from "@/domain/learning/practice-queue";
import { AnswerResult } from "./answer-result";
import { ResultSlot } from "./result-slot";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import { Feedback, LangkahFrame, SampleNote, type LangkahPlayerProps } from "./langkah-frame";
import { useDropTargets } from "./use-drop-targets";
import "./langkah-1-1.css";

const TERMS = DEFINITIONS_11.map((d) => d.term);
const TOTAL_PENDING = "...";

/**
 * The reserved result area. The sheet and the chart make these screens taller than a phone, so a new
 * result (a changed `signal`) is scrolled into view above the dock instead of waiting below the fold.
 */

type CellPick = {
  picked: number[];
  /** After "Periksa": the cells are locked and the learner's own picks show right or wrong. */
  checked: boolean;
  onToggle: (index: number) => void;
};

/** The sheet: numbers sit right, words sit left. A column B cell is a button while the learner marks cells. */
function Sheet({
  title,
  valueHead,
  rows,
  total,
  cells,
  tall,
}: {
  title: string;
  valueHead: string;
  rows: SheetRow[];
  /** A number, or `null` while the total is hidden ("..."); omitted for a sheet without a total. */
  total?: number | null;
  cells?: CellPick;
  /** Keeps the tap-target row height after the cells turn into plain text, so the rows do not jump. */
  tall?: boolean;
}) {
  const check = cells?.checked ? checkSkipped(rows, cells.picked) : null;
  return (
    <table className="lk11-sheet lk-material" data-tall={tall || cells ? true : undefined}>
      <caption className="lk11-title">{title}</caption>
      <thead>
        <tr>
          <th className="lk11-rn" scope="col" />
          <th scope="col">
            <span className="lk11-col">A</span> Kecamatan
          </th>
          <th scope="col" className="lk11-value">
            <span className="lk11-col">B</span> {valueHead}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const num = isPureNumber(r.text);
          const picked = cells?.picked.includes(i) ?? false;
          const state = cells?.checked && picked ? (check && num ? "wrong" : "right") : undefined;
          return (
            <tr key={r.kecamatan}>
              <td className="lk11-rn">{i + 2}</td>
              <th scope="row">{r.kecamatan}</th>
              <td className="lk11-value" data-num={num || undefined}>
                {cells ? (
                  <button
                    type="button"
                    className="lk11-cell lk-choice"
                    aria-label={`${r.kecamatan}: ${r.text}${state === "right" ? ", benar" : state === "wrong" ? ", salah" : ""}`}
                    aria-pressed={picked}
                    data-state={state}
                    // aria-disabled, not disabled: a locked cell keeps keyboard focus; the handler ignores it.
                    aria-disabled={cells.checked || undefined}
                    onClick={() => !cells.checked && cells.onToggle(i)}
                  >
                    {r.text}
                  </button>
                ) : (
                  r.text
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
      {total !== undefined ? (
        <tfoot>
          <tr>
            <td className="lk11-rn">{rows.length + 2}</td>
            <th scope="row">Total</th>
            <td className="lk11-value" data-num data-total>
              {total === null ? TOTAL_PENDING : total}
            </td>
          </tr>
        </tfoot>
      ) : null}
    </table>
  );
}

/** Plain HTML bars, one per cell that holds a pure number; a new bar grows in when it appears. */
function Chart({ rows }: { rows: SheetRow[] }) {
  return (
    <figure className="lk11-chart lk-material">
      <ul className="lk11-bars" aria-label="Grafik batang">
        {rows
          .filter((r) => isPureNumber(r.text))
          .map((r) => (
            <li key={r.kecamatan} className="lk11-barrow">
              <span className="lk11-name">{r.kecamatan}</span>
              <span className="lk11-track">
                <span className="lk11-bar" style={{ width: `${(Number(r.text) / BAR_SCALE_MAX) * 100}%` }} />
              </span>
              <span className="lk11-num">{r.text}</span>
            </li>
          ))}
      </ul>
    </figure>
  );
}

/** One answer option of a choice question; `state` shows the learner's own answer only. */
function ChoiceButton({
  label,
  state,
  locked,
  onPick,
  children,
}: {
  label: string;
  state?: "right" | "wrong";
  locked: boolean;
  onPick: () => void;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      className="lk11-choice lk-choice"
      data-state={state}
      aria-disabled={locked || undefined}
      onClick={() => !locked && onPick()}
    >
      {label}
      {children}
    </button>
  );
}

/** The two rows of a beat C answer drawn as a small sheet inside its button. */
function MiniSheet({ rows }: { rows: SheetRow[] }) {
  return (
    <span className="lk11-mini" aria-hidden="true">
      {rows.map((r) => (
        <span key={r.kecamatan} className="lk11-mini-row">
          <span>{r.kecamatan}</span>
          <span data-num={isPureNumber(r.text) || undefined}>{r.text}</span>
        </span>
      ))}
    </span>
  );
}

export function Langkah11({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const reduceMotion = useReducedMotion();
  const [screen, setScreen] = useState(1);
  const [kasusPick, setKasusPick] = useState<string | null>(null);

  // Coba: beats A to C change one sheet, D is the transfer table and stays last. A missed beat returns once.
  const [queue, setQueue] = useState<Beat[]>(BEATS);
  const [sentBack, setSentBack] = useState<Beat[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  // Beat B: the total reads "..." until the right answer, then counts up to the real sum.
  const [bTotal, setBTotal] = useState<number | null>(null);
  const bOptions = useMemo(() => shuffled(B_CHOICES), []);
  const cOptions = useMemo(() => shuffled(C_CHOICES), []);

  // Lihat
  const lihatOptions = useMemo(() => shuffled(LIHAT_11.choices), []);
  const [lihatWrong, setLihatWrong] = useState<string[]>([]);
  const [lihatMiss, setLihatMiss] = useState<{ choice: string; n: number } | null>(null);
  const [lihatRight, setLihatRight] = useState(false);

  // Namai: definitions are named one at a time, in a fresh order each visit.
  const [defOrder] = useState(() => (Math.random() < 0.5 ? [0, 1] : [1, 0]));
  const [defNamed, setDefNamed] = useState<number[]>([]);
  const [defMiss, setDefMiss] = useState<{ def: number; n: number } | null>(null);
  // A named definition stays on screen until "Berikutnya", so the learner has time to read it.
  const [defPause, setDefPause] = useState<number | null>(null);
  const blank = useDropTargets<"blank">();

  const finishing = useFinishLangkah(1, 1, nextHref, nextLabel);
  const base = { title } as const;
  const goTo = (n: number) => () => setScreen(n);

  if (screen === 1) {
    return (
      <LangkahFrame
        {...base}
        screen={1}
        pandu={KASUS_11.question}
        action={{ label: "Lanjut", onClick: goTo(2), disabled: kasusPick === null }}
      >
        <div className="lk11-board">
          <div className="lk11-pair">
            <Sheet title={SHEET_TITLE} valueHead="Jumlah SD negeri" rows={START_ROWS} total={sumOf(START_ROWS)} />
            <Chart rows={START_ROWS} />
          </div>
          <SampleNote />
          <div className="lk11-choices">
            {KASUS_11.choices.map((c) => (
              <ChoiceButton
                key={c}
                label={c}
                locked={kasusPick !== null}
                state={kasusPick === null ? undefined : c === KASUS_11.choices[1] ? "right" : c === kasusPick ? "wrong" : undefined}
                onPick={() => setKasusPick(c)}
              />
            ))}
          </div>
          <ResultSlot signal={kasusPick}>
            {kasusPick !== null ? (
              <Feedback tone={kasusPick === KASUS_11.choices[1] ? "right" : "hint"} live={false}>
                {KASUS_11.reveal}
              </Feedback>
            ) : null}
          </ResultSlot>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const beat = queue[0];
    const cellBeat = beat === "A" || beat === TRANSFER_BEAT;
    const pickRows = beat === TRANSFER_BEAT ? POSYANDU_ROWS : START_ROWS;
    const answered = cellBeat ? checked : choice !== null;
    const cellCheck = cellBeat && checked ? checkSkipped(pickRows, picked) : null;
    const right = cellBeat
      ? cellCheck?.right === true
      : beat === "B"
        ? choice === B_ANSWER
        : choice === C_ANSWER;
    const returns = answered && !right && !sentBack.includes(beat);
    const last = queue.length === 1;

    // The sheet of beats A to C is a function of the beat: A starts as it arrived and is fixed once solved,
    // B and C work on the fixed cells, and C splits row 7 once solved. A retried beat looks the same again.
    const rows = beat === "A" ? (right ? FIXED_ROWS : START_ROWS) : beat === "B" ? FIXED_ROWS : right ? SPLIT_ROWS : FIXED_ROWS;
    const total = beat === "A" ? (right ? null : sumOf(START_ROWS)) : beat === "B" ? bTotal : sumOf(rows);

    function next() {
      if (returns) {
        setQueue(queue.length > 1 ? requeueFirst(queue, [TRANSFER_BEAT]) : queue);
        setSentBack((s) => [...s, beat]);
      } else if (!last) setQueue(queue.slice(1));
      else setScreen(3);
      setAttempt((n) => n + 1);
      setPicked([]);
      setChecked(false);
      setChoice(null);
      setBTotal(null);
      window.scrollTo({ top: 0 });
    }

    function pickChoice(c: string) {
      setChoice(c);
      if (beat === "B" && c === B_ANSWER) {
        if (reduceMotion) setBTotal(B_TOTAL);
        else animate(0, B_TOTAL, { duration: 0.6, ease: [0.2, 0, 0, 1], onUpdate: (v) => setBTotal(Math.round(v)) });
      }
    }

    const reason = cellCheck
      ? cellReason(pickRows, cellCheck)
      : choice !== null
        ? beat === "B"
          ? B_REASON[choice]
          : C_REASON[choice]
        : undefined;

    const resultNode = answered ? (
      <AnswerResult
        key={`${beat}-${attempt}`}
        tone={right ? "right" : "wrong"}
        text={right ? "Tepat!" : returns ? "Belum tepat. Soal ini muncul sekali lagi nanti." : "Belum tepat."}
        reason={reason}
      />
    ) : null;

    return (
      <LangkahFrame
        {...base}
        screen={2}
        wide={beat !== TRANSFER_BEAT}
        pandu={BEAT_QUESTION[beat]}
        action={
          cellBeat && !checked
            ? { label: "Periksa", onClick: () => setChecked(true), disabled: picked.length === 0 }
            : { label: last && !returns ? "Lanjut" : "Berikutnya", onClick: next, disabled: !answered }
        }
        back={goTo(1)}
      >
        {beat === TRANSFER_BEAT ? (
          <>
            <Sheet
              key={attempt}
              title={POSYANDU_TITLE}
              valueHead="Jumlah posyandu aktif"
              rows={POSYANDU_ROWS}
              cells={{
                picked,
                checked,
                onToggle: (i) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i])),
              }}
            />
            <SampleNote />
            <ResultSlot signal={answered ? `${beat}-${attempt}` : null}>{resultNode}</ResultSlot>
          </>
        ) : (
          <div className="lk11-board lk11-board--chart-last">
            <div className="lk11-pair lk11-pair--side">
              <Sheet
                key={`${beat}-${attempt}`}
                title={SHEET_TITLE}
                valueHead="Jumlah SD negeri"
                rows={rows}
                total={total}
                tall={beat === "A"}
                cells={
                  beat === "A" && !right
                    ? {
                        picked,
                        checked,
                        onToggle: (i) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i])),
                      }
                    : undefined
                }
              />
              <Chart rows={rows} />
            </div>
            <SampleNote />
            {beat === "B" ? (
              <div className="lk11-choices">
                {bOptions.map((c) => (
                  <ChoiceButton
                    key={c}
                    label={c}
                    locked={choice !== null}
                    state={choice === c ? (right ? "right" : "wrong") : undefined}
                    onPick={() => pickChoice(c)}
                  />
                ))}
              </div>
            ) : null}
            {beat === "C" ? (
              <>
                <p className="lk11-note lk-material">{C_NOTE}</p>
                <div className="lk11-choices lk11-choices--sheets">
                  {cOptions.map((c) => (
                    <ChoiceButton
                      key={c}
                      label={c}
                      locked={choice !== null}
                      state={choice === c ? (right ? "right" : "wrong") : undefined}
                      onPick={() => pickChoice(c)}
                    >
                      <MiniSheet rows={C_SHEETS[c]} />
                    </ChoiceButton>
                  ))}
                </div>
              </>
            ) : null}
            <ResultSlot signal={answered ? `${beat}-${attempt}` : null}>{resultNode}</ResultSlot>
          </div>
        )}
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    function pickBars(c: string) {
      if (lihatRight) return;
      if (c === LIHAT_11.answer) setLihatRight(true);
      else {
        setLihatWrong((w) => (w.includes(c) ? w : [...w, c]));
        setLihatMiss((m) => ({ choice: c, n: (m?.n ?? 0) + 1 }));
      }
    }
    return (
      <LangkahFrame
        {...base}
        screen={3}
        wide
        pandu={LIHAT_11.question}
        action={{ label: "Lanjut", onClick: goTo(4), disabled: !lihatRight }}
        back={goTo(2)}
      >
        <div className="lk11-board">
          <div className="lk11-pair lk11-pair--side">
            <Sheet title={SHEET_TITLE} valueHead="Jumlah SD negeri" rows={SPLIT_ROWS} total={sumOf(SPLIT_ROWS)} />
            <Chart rows={lihatRight ? SPLIT_ROWS : START_ROWS} />
          </div>
          <SampleNote />
          <div className="lk11-choices">
            {lihatOptions.map((c) => (
              <ChoiceButton
                key={c}
                label={c}
                locked={lihatRight}
                state={lihatRight && c === LIHAT_11.answer ? "right" : lihatWrong.includes(c) ? "wrong" : undefined}
                onPick={() => pickBars(c)}
              />
            ))}
          </div>
          <ResultSlot signal={lihatRight ? "right" : lihatMiss ? `miss-${lihatMiss.n}` : null}>
            {lihatRight ? (
              <AnswerResult key="right" tone="right" text={LIHAT_11.right} />
            ) : lihatMiss ? (
              <AnswerResult key={lihatMiss.n} tone="wrong" text="Belum tepat. Coba lagi." reason={LIHAT_11.wrong[lihatMiss.choice]} />
            ) : null}
          </ResultSlot>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    const open = defPause ?? defOrder.find((d) => !defNamed.includes(d));
    const allNamed = open === undefined;
    const lastDef = defNamed.length === DEFINITIONS_11.length;
    function nameDef(def: number, term: Term11) {
      // A drag that ends on the blank can also fire a click; answer each definition once.
      if (defNamed.includes(def)) return;
      if (DEFINITIONS_11[def].term === term) {
        setDefNamed((n) => (n.includes(def) ? n : [...n, def]));
        setDefPause(def);
        setDefMiss(null);
      } else {
        setDefMiss((m) => ({ def, n: (m?.n ?? 0) + 1 }));
      }
    }
    return (
      <LangkahFrame
        {...base}
        screen={4}
        wide={allNamed}
        pandu={allNamed ? "Dua istilah ini yang baru kamu kenali." : "Seret istilah yang pas ke titik-titik."}
        action={
          defPause !== null
            ? { label: lastDef ? "Lihat ringkasan" : "Berikutnya", onClick: () => setDefPause(null) }
            : { label: "Lanjut", onClick: goTo(5), disabled: !allNamed }
        }
        back={goTo(3)}
      >
        {allNamed ? (
          <div className="lk11-terms">
            {DEFINITIONS_11.map((d) => (
              <article key={d.term} className="lk11-term lk-material">
                <h2 className="lk11-term-name">{d.term}</h2>
                <p className="lk11-term-def">{d.text}</p>
              </article>
            ))}
          </div>
        ) : (
          <>
            {/* Retrieval practice: the definition is the question and the biggest text; the terms are small
                pills dragged (or tapped) into its blank. Only "disebut" is added to the source wording. */}
            <p className="lk11-def lk-material">
              {DEFINITIONS_11[open].text.replace(/\.$/, ",")} <span className="lk11-def-join">disebut</span>{" "}
              <span
                ref={blank.target("blank")}
                className="lk-blank"
                data-over={blank.over === "blank" || undefined}
                data-state={defPause === open ? "right" : undefined}
              >
                {defPause === open ? DEFINITIONS_11[open].term : "........"}
              </span>
              .
            </p>
            <div className="lk11-pills">
              {TERMS.map((term) => (
                <motion.button
                  key={`${open}-${term}`}
                  type="button"
                  className="lk11-pill lk-object"
                  // aria-disabled keeps keyboard focus on the pressed pill; nameDef() ignores a named definition.
                  aria-disabled={defPause !== null || undefined}
                  drag={defPause === null}
                  dragSnapToOrigin
                  dragMomentum={false}
                  whileDrag={{ boxShadow: "0 8px 0 #0d2b45" }}
                  onDrag={(e) => blank.track(e.target as Element)}
                  onDragEnd={(e) => {
                    if (blank.release(e.target as Element) === "blank") nameDef(open, term);
                  }}
                  onClick={() => nameDef(open, term)}
                >
                  {term}
                </motion.button>
              ))}
            </div>
            <ResultSlot signal={defMiss?.def === open ? `miss-${defMiss.n}` : defPause === open ? `named-${open}` : null}>
              {defMiss?.def === open ? (
                <AnswerResult
                  key={defMiss.n}
                  tone="wrong"
                  text="Belum tepat. Coba lagi."
                  reason={DEFINITIONS_11[open].mistake}
                />
              ) : defPause === open ? (
                <Feedback tone="right" live={false}>{`Tepat! Ini definisi ${DEFINITIONS_11[open].term}.`}</Feedback>
              ) : null}
            </ResultSlot>
          </>
        )}
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(1, 1)!.takeaway;
  return (
    <LangkahFrame
      {...base}
      screen={5}
      pandu="Ringkasannya sudah siap disimpan."
      action={finishing.action}
      back={finishing.saved ? undefined : goTo(4)}
    >
      <FinishSummary takeaway={takeaway} saved={finishing.saved} failed={finishing.failed} />
    </LangkahFrame>
  );
}
