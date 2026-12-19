"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import {
  BAR_MAX_METERS,
  CASES,
  caseQuestion,
  DEFINITIONS_12,
  HEAD_KM,
  HEAD_M,
  KASUS_12,
  LIHAT_BEATS,
  MAIN_TITLE,
  ODD_KECAMATAN,
  ROAD_ROWS_FIXED,
  ROAD_ROWS_START,
  SHUFFLED_CASES,
  TRANSFER_CASE,
  formatNumber,
  toKm,
  totalOf,
  type CaseId,
  type CaseRowData,
  type RoadRow,
  type Term12,
} from "@/domain/learning/kelas-1-2";
// The option shuffle lives in Langkah 1.1's domain file (exported, not copied here): see the ticket Report.
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { practiceOrder, requeueFirst, shuffled } from "@/domain/learning/practice-queue";
import { AnswerResult } from "./answer-result";
import { ResultSlot } from "./result-slot";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import { Feedback, LangkahFrame, SampleNote, type LangkahPlayerProps } from "./langkah-frame";
import { useDropTargets } from "./use-drop-targets";
import "./langkah-1-2.css";

const TERMS = DEFINITIONS_12.map((d) => d.term);
const START_TOTAL = totalOf(ROAD_ROWS_START);
const FIXED_TOTAL = totalOf(ROAD_ROWS_FIXED);

type Unit = "m" | "km";

function roadTexts(rows: RoadRow[], unit: Unit): CaseRowData[] {
  return rows.map((r) => ({ kecamatan: r.kecamatan, text: formatNumber(unit === "km" ? toKm(r.meters) : r.meters) }));
}

/** A plain HTML table; the row the operator wrote in another unit is marked (`odd`). */
function RoadTable({ title, head, rows, total }: { title: string; head: string; rows: CaseRowData[]; total?: string }) {
  return (
    <div className="lk12-sheetwrap">
      <table className="lk12-sheet lk-material">
        <caption className="lk12-title">{title}</caption>
        <thead>
          <tr>
            <th scope="col">Kecamatan</th>
            <th scope="col" className="lk12-value">
              {head}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.kecamatan} data-odd={r.odd || undefined}>
              <th scope="row">{r.kecamatan}</th>
              <td className="lk12-value">{r.text}</td>
            </tr>
          ))}
        </tbody>
        {total !== undefined ? (
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td className="lk12-value" data-total>
                {total}
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
      <SampleNote />
    </div>
  );
}

/** Plain HTML bars from 0 to the longest road; only the number beside a bar follows the unit. */
function Chart({ rows, unit, pulse }: { rows: RoadRow[]; unit: Unit; pulse?: boolean }) {
  return (
    <figure className="lk12-chart lk-material">
      <ul className="lk12-bars" aria-label="Grafik batang">
        {rows.map((r) => (
          <li key={r.kecamatan} className="lk12-barrow">
            <span className="lk12-name">{r.kecamatan}</span>
            <span className="lk12-track">
              <span
                className="lk12-bar"
                data-pulse={pulse && r.kecamatan === ODD_KECAMATAN ? true : undefined}
                style={{ width: `${(r.meters / BAR_MAX_METERS) * 100}%` }}
              />
            </span>
            <span className="lk12-num">{formatNumber(unit === "km" ? toKm(r.meters) : r.meters)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Options({
  options,
  picked,
  answer,
  locked,
  onPick,
}: {
  options: readonly string[];
  picked: string | null;
  answer: string;
  locked: boolean;
  onPick: (option: string) => void;
}) {
  return (
    <div className="lk12-choices">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          className="lk12-opt lk-choice"
          data-state={picked === o ? (o === answer ? "right" : "wrong") : undefined}
          // aria-disabled, not disabled: an answered option keeps keyboard focus; the handler ignores it.
          aria-disabled={locked || undefined}
          onClick={() => !locked && onPick(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function Langkah12({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const reduceMotion = useReducedMotion();
  const [screen, setScreen] = useState(1);
  const [kasusPick, setKasusPick] = useState<string | null>(null);

  // Coba: A and C in a shuffled order, the health case B last. A missed case returns once before B.
  const [queue, setQueue] = useState<CaseId[]>(() =>
    practiceOrder<CaseId>([...SHUFFLED_CASES, TRANSFER_CASE], (id) => CASES[id].answer, Math.random, [TRANSFER_CASE]),
  );
  const [sentBack, setSentBack] = useState<CaseId[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const caseId = queue[0];
  const options = useMemo(() => shuffled(CASES[caseId].options), [caseId]);

  // Lihat: two beats, one at a time. The total counts up after beat 1; the column turns into km after beat 2.
  const [beat, setBeat] = useState(0);
  const [beatRight, setBeatRight] = useState([false, false]);
  const [lihatPick, setLihatPick] = useState<string[]>([]);
  const [lihatMiss, setLihatMiss] = useState<{ choice: string; n: number } | null>(null);
  // null until beat 1 is right: the old sum is not shown as fact once Pauh Duo is fixed.
  const [lihatTotal, setLihatTotal] = useState<number | null>(null);
  const beatOptions = useMemo(() => LIHAT_BEATS.map((b) => shuffled(b.choices)), []);

  // Namai: definitions are named one at a time, in a fresh order each visit.
  const [defOrder] = useState(() => (Math.random() < 0.5 ? [0, 1] : [1, 0]));
  const [defNamed, setDefNamed] = useState<number[]>([]);
  const [defMiss, setDefMiss] = useState<{ def: number; n: number } | null>(null);
  // A named definition stays on screen until "Berikutnya", so the learner has time to read it.
  const [defPause, setDefPause] = useState<number | null>(null);
  const blank = useDropTargets<"blank">();

  const finishing = useFinishLangkah(1, 2, nextHref, nextLabel);
  const base = { title } as const;
  const goTo = (n: number) => () => setScreen(n);

  if (screen === 1) {
    return (
      <LangkahFrame
        {...base}
        screen={1}
        wide
        pandu={KASUS_12.question}
        action={{ label: "Lanjut", onClick: goTo(2), disabled: kasusPick === null }}
      >
        <div className="lk12-board lk12-board--kasus">
          <RoadTable
            title={MAIN_TITLE}
            head={HEAD_M}
            rows={roadTexts(ROAD_ROWS_START, "m")}
            total={formatNumber(START_TOTAL)}
          />
          <Chart rows={ROAD_ROWS_START} unit="m" pulse />
          <Options
            options={KASUS_12.choices}
            picked={kasusPick}
            answer={KASUS_12.choices[2]}
            locked={kasusPick !== null}
            onPick={setKasusPick}
          />
          <ResultSlot signal={kasusPick}>
            {kasusPick !== null ? (
              <Feedback tone={kasusPick === KASUS_12.choices[2] ? "right" : "hint"} live={false}>
                {KASUS_12.reveal}
              </Feedback>
            ) : null}
          </ResultSlot>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const c = CASES[caseId];
    const answered = choice !== null;
    const right = choice === c.answer;
    const returns = answered && !right && !sentBack.includes(caseId);
    const last = queue.length === 1;
    // Case A: once solved, the Pauh Duo cell reads 52.600 and its bar grows; the total waits for Lihat.
    const fixed = caseId === "A" && right;
    const rows = fixed ? c.rows.map((r) => (r.odd ? { ...r, text: formatNumber(52600) } : r)) : c.rows;

    function next() {
      if (returns) {
        setQueue(queue.length > 1 ? requeueFirst(queue, [TRANSFER_CASE]) : queue);
        setSentBack((s) => [...s, caseId]);
      } else if (!last) setQueue(queue.slice(1));
      else setScreen(3);
      setAttempt((n) => n + 1);
      setChoice(null);
      window.scrollTo({ top: 0 });
    }

    return (
      <LangkahFrame
        {...base}
        screen={2}
        wide
        pandu={caseQuestion(c)}
        action={{ label: last && !returns ? "Lanjut" : "Berikutnya", onClick: next, disabled: !answered }}
        back={goTo(1)}
      >
        <div className="lk12-board lk12-board--coba">
          <RoadTable
            key={`${caseId}-${attempt}`}
            title={c.title}
            head={c.head}
            rows={rows}
            total={caseId === "A" ? (fixed ? "..." : formatNumber(START_TOTAL)) : undefined}
          />
          {caseId === "A" ? <Chart rows={fixed ? ROAD_ROWS_FIXED : ROAD_ROWS_START} unit="m" /> : null}
          <p className="lk12-note lk-material">{c.note}</p>
          <Options options={options} picked={choice} answer={c.answer} locked={answered} onPick={setChoice} />
          <ResultSlot signal={answered ? `${caseId}-${attempt}` : null}>
            {answered ? (
              <AnswerResult
                key={`${caseId}-${attempt}`}
                tone={right ? "right" : "wrong"}
                text={right ? "Tepat!" : returns ? "Belum tepat. Soal ini muncul sekali lagi nanti." : "Belum tepat."}
                reason={right ? c.right : c.wrong[choice]}
              />
            ) : null}
          </ResultSlot>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    const b = LIHAT_BEATS[beat];
    const done = beatRight[beat];
    const unit: Unit = beatRight[1] ? "km" : "m";
    function pickBeat(c: string) {
      if (done) return;
      if (c === b.answer) {
        setBeatRight((r) => r.map((v, i) => v || i === beat));
        if (beat === 0 && reduceMotion) setLihatTotal(FIXED_TOTAL);
        else if (beat === 0) {
          animate(START_TOTAL, FIXED_TOTAL, {
            duration: 0.6,
            ease: [0.2, 0, 0, 1],
            onUpdate: (v) => setLihatTotal(Math.round(v)),
            onComplete: () => setLihatTotal(FIXED_TOTAL),
          });
        }
      } else {
        setLihatPick((p) => (p.includes(c) ? p : [...p, c]));
        setLihatMiss((m) => ({ choice: c, n: (m?.n ?? 0) + 1 }));
      }
    }
    function nextBeat() {
      setBeat(1);
      setLihatPick([]);
      setLihatMiss(null);
      window.scrollTo({ top: 0 });
    }
    return (
      <LangkahFrame
        {...base}
        screen={3}
        wide
        pandu={b.question}
        action={
          beat === 0 && done
            ? { label: "Berikutnya", onClick: nextBeat }
            : { label: "Lanjut", onClick: goTo(4), disabled: !done }
        }
        back={goTo(2)}
      >
        <div className="lk12-board lk12-board--lihat">
          <RoadTable
            title={MAIN_TITLE}
            head={unit === "km" ? HEAD_KM : HEAD_M}
            rows={roadTexts(ROAD_ROWS_FIXED, unit)}
            total={lihatTotal === null ? "..." : formatNumber(unit === "km" ? toKm(lihatTotal) : lihatTotal)}
          />
          <Chart rows={ROAD_ROWS_FIXED} unit={unit} />
          <div className="lk12-choices">
            {beatOptions[beat].map((c) => (
              <button
                key={c}
                type="button"
                className="lk12-opt lk-choice"
                data-state={done && c === b.answer ? "right" : lihatPick.includes(c) ? "wrong" : undefined}
                aria-disabled={done || undefined}
                onClick={() => pickBeat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <ResultSlot signal={done ? `right-${beat}` : lihatMiss ? `miss-${beat}-${lihatMiss.n}` : null}>
            {done ? (
              <AnswerResult key={`right-${beat}`} tone="right" text={b.right} />
            ) : lihatMiss ? (
              <AnswerResult
                key={`${beat}-${lihatMiss.n}`}
                tone="wrong"
                text="Belum tepat. Coba lagi."
                reason={b.wrong[lihatMiss.choice]}
              />
            ) : null}
          </ResultSlot>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    const open = defPause ?? defOrder.find((d) => !defNamed.includes(d));
    const allNamed = open === undefined;
    const lastDef = defNamed.length === DEFINITIONS_12.length;
    function nameDef(def: number, term: Term12) {
      // A drag that ends on the blank can also fire a click; answer each definition once.
      if (defNamed.includes(def)) return;
      if (DEFINITIONS_12[def].term === term) {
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
          <div className="lk12-terms">
            {DEFINITIONS_12.map((d) => (
              <article key={d.term} className="lk12-term lk-material">
                <h2 className="lk12-term-name">{d.term}</h2>
                <p className="lk12-term-def">{d.text}</p>
              </article>
            ))}
          </div>
        ) : (
          <>
            <p className="lk12-def lk-material">
              {DEFINITIONS_12[open].text.replace(/\.$/, ",")} <span className="lk12-def-join">disebut</span>{" "}
              <span
                ref={blank.target("blank")}
                className="lk-blank"
                data-over={blank.over === "blank" || undefined}
                data-state={defPause === open ? "right" : undefined}
              >
                {defPause === open ? DEFINITIONS_12[open].term : "........"}
              </span>
              .
            </p>
            <div className="lk12-pills">
              {TERMS.map((term) => (
                <motion.button
                  key={`${open}-${term}`}
                  type="button"
                  className="lk12-pill lk-object"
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
                  reason={DEFINITIONS_12[open].mistake}
                />
              ) : defPause === open ? (
                <Feedback tone="right" live={false}>{`Tepat! Ini definisi ${DEFINITIONS_12[open].term}.`}</Feedback>
              ) : null}
            </ResultSlot>
          </>
        )}
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(1, 2)!.takeaway;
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
