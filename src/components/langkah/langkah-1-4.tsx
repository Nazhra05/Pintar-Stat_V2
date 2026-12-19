"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  COBA_CASES,
  COBA_CHOICES,
  DECEMBER_TITLE,
  DEFINITIONS_14,
  KASUS_14,
  LATE_LINE,
  LIHAT_BEATS,
  LIHAT_RIGHT_1,
  LIHAT_RIGHT_2,
  NOVEMBER,
  SHEET_HEADS,
  SHEET_TITLE,
  SLIP,
  TRANSFER_CAPTION,
  TRANSFER_CASE,
  TRANSFER_TITLE,
  TRANSFER_VALUE_HEAD,
  ZERO,
  EMPTY,
  NOTE_UNREPORTED,
  cobaQuestion,
  formatId,
  novemberWith,
  sheetStats,
  type CobaCase,
  type CobaChoice,
  type Term14,
  type Unit,
} from "@/domain/learning/kelas-1-4";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import {
  practiceOrder,
  requeueFirst,
  shuffled,
} from "@/domain/learning/practice-queue";
import { AnswerResult } from "./answer-result";
import { ResultSlot } from "./result-slot";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import {
  Feedback,
  LangkahFrame,
  SampleNote,
  type LangkahPlayerProps,
} from "./langkah-frame";
import { useDropTargets } from "./use-drop-targets";
import "./langkah-1-4.css";

const TERMS = DEFINITIONS_14.map((d) => d.term);
const TRANSFER_CASES = [TRANSFER_CASE];

type TableRow = {
  name: string;
  value: string;
  note?: string;
  current?: boolean;
};

/** A plain HTML table; a cell is addressed by its spreadsheet reference (B2 is the first value). */
function Table({
  title,
  unitHead,
  valueHead,
  rows,
  showNote,
}: {
  title: string;
  unitHead: string;
  valueHead: string;
  rows: TableRow[];
  showNote?: boolean;
}) {
  return (
    <div className="lk14-sheetwrap lk14-late">
      <table className="lk14-sheet lk-material">
        <caption className="lk14-title">{title}</caption>
        <thead>
          <tr>
            <th scope="col">{unitHead}</th>
            <th scope="col" className="lk14-value">
              {valueHead}
            </th>
            {showNote ? <th scope="col">{SHEET_HEADS.note}</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name} data-current={r.current || undefined}>
              <th scope="row">{r.name}</th>
              <td className="lk14-value" data-cell={`B${i + 2}`}>
                {r.value}
              </td>
              {showNote ? (
                <td data-cell={`C${i + 2}`}>{r.note ?? ""}</td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      <SampleNote />
    </div>
  );
}

const asRows = (units: Unit[]): TableRow[] =>
  units.map((u) => ({
    name: u.name,
    value: u.ha === null ? "" : String(u.ha),
    note: u.note,
  }));

type Live = {
  total: string;
  average: string;
  reported: string;
  totalNote?: string;
};

/** The three live cells under the sheet: what SUM, AVERAGE and COUNT show. */
function LiveCells({ live, lateLine }: { live: Live; lateLine?: boolean }) {
  return (
    <div className="lk14-liveblock lk14-late">
      <dl className="lk14-live lk-material">
        <div>
          <dt>Total</dt>
          <dd data-live="total">{live.total}</dd>
          {live.totalNote ? (
            <span className="lk14-livenote">{live.totalNote}</span>
          ) : null}
        </div>
        <div>
          <dt>Rata-rata per kecamatan</dt>
          <dd data-live="average">{live.average}</dd>
        </div>
        <div>
          <dt>Kecamatan melapor</dt>
          <dd data-live="reported">{live.reported}</dd>
        </div>
      </dl>
      {lateLine ? <p className="lk14-lateline">{LATE_LINE}</p> : null}
    </div>
  );
}

const liveOf = (units: Unit[]): Omit<Live, "totalNote"> => {
  const s = sheetStats(units);
  return {
    total: formatId(s.total),
    average: formatId(s.average, 1),
    reported: `${s.reported} dari ${s.of}`,
  };
};

export function Langkah14({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const [screen, setScreen] = useState(1);
  const [kasusPick, setKasusPick] = useState<string | null>(null);

  // Coba: the four December cases in a shuffled order, then the health case. A missed case returns once.
  const [queue, setQueue] = useState<CobaCase[]>(() =>
    practiceOrder(
      [...COBA_CASES, ...TRANSFER_CASES],
      (c) => c.answer,
      Math.random,
      TRANSFER_CASES,
    ),
  );
  const [sentBack, setSentBack] = useState<string[]>([]);
  const [solved, setSolved] = useState<Record<string, CobaChoice>>({});
  const [attempt, setAttempt] = useState(0);
  const [choice, setChoice] = useState<CobaChoice | null>(null);
  const current = queue[0];

  // Lihat: two beats, each a question with three choices; wrong choices stay marked.
  const [beat, setBeat] = useState(0);
  const [beatDone, setBeatDone] = useState([false, false]);
  const [beatPicks, setBeatPicks] = useState<string[][]>([[], []]);
  const [beatMiss, setBeatMiss] = useState<{
    choice: string;
    n: number;
  } | null>(null);
  const lihatOptions = useMemo(
    () => LIHAT_BEATS.map((b) => shuffled(b.choices)),
    [],
  );

  // Namai: definitions are named one at a time, in a fresh order each visit.
  const [defOrder] = useState(() => (Math.random() < 0.5 ? [0, 1] : [1, 0]));
  const [defNamed, setDefNamed] = useState<number[]>([]);
  const [defMiss, setDefMiss] = useState<{ def: number; n: number } | null>(
    null,
  );
  // A named definition stays on screen until "Berikutnya", so the learner has time to read it.
  const [defPause, setDefPause] = useState<number | null>(null);
  const blank = useDropTargets<"blank">();

  const finishing = useFinishLangkah(1, 4, nextHref, nextLabel);
  const base = { title } as const;
  const goTo = (n: number) => () => setScreen(n);

  if (screen === 1) {
    return (
      <LangkahFrame
        {...base}
        screen={1}
        wide
        pandu={KASUS_14.question}
        action={{
          label: "Lanjut",
          onClick: goTo(2),
          disabled: kasusPick === null,
        }}
      >
        <div className="lk14-board lk14-board--duo">
          <div className="lk14-side">
            <Table
              title={SHEET_TITLE}
              unitHead={SHEET_HEADS.unit}
              valueHead={SHEET_HEADS.value}
              rows={asRows(NOVEMBER)}
            />
            <LiveCells live={liveOf(NOVEMBER)} />
          </div>
          <div className="lk14-side">
            <p className="lk14-situation lk-material">{KASUS_14.situation}</p>
            <div className="lk14-choices">
              {KASUS_14.choices.map((o) => (
                <button
                  key={o}
                  type="button"
                  className="lk14-opt lk-choice"
                  data-state={
                    kasusPick === o
                      ? o === KASUS_14.answer
                        ? "right"
                        : "wrong"
                      : undefined
                  }
                  aria-disabled={kasusPick !== null || undefined}
                  onClick={() => kasusPick === null && setKasusPick(o)}
                >
                  {o}
                </button>
              ))}
            </div>
            <ResultSlot signal={kasusPick}>
              {kasusPick !== null ? (
                <Feedback
                  tone={kasusPick === KASUS_14.answer ? "right" : "hint"}
                  live={false}
                >
                  {KASUS_14.reveal}
                </Feedback>
              ) : null}
            </ResultSlot>
          </div>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const isTransfer = current.id === TRANSFER_CASE.id;
    const answered = choice !== null;
    const right = choice === current.answer;
    const returns = answered && !right && !sentBack.includes(current.id);
    const last = queue.length === 1;
    const tableCases = isTransfer ? TRANSFER_CASES : COBA_CASES;
    const rows: TableRow[] = tableCases.map((c) => ({
      name: c.unit,
      value: solved[c.id] === ZERO ? "0" : "",
      note: solved[c.id] === EMPTY ? NOTE_UNREPORTED : undefined,
      current: c.id === current.id,
    }));

    function pick(c: CobaChoice) {
      if (answered) return;
      setChoice(c);
      if (c === current.answer) setSolved((s) => ({ ...s, [current.id]: c }));
    }

    function next() {
      if (returns) {
        setQueue(
          isTransfer
            ? [...queue.slice(1), current]
            : requeueFirst(queue, TRANSFER_CASES),
        );
        setSentBack((s) => [...s, current.id]);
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
        pandu={
          isTransfer
            ? `${TRANSFER_CAPTION} ${cobaQuestion(current)}`
            : cobaQuestion(current)
        }
        action={{
          label: last && !returns ? "Lanjut" : "Berikutnya",
          onClick: next,
          disabled: !answered,
        }}
        back={goTo(1)}
      >
        <div className="lk14-board">
          <Table
            key={isTransfer ? "transfer" : "december"}
            title={isTransfer ? TRANSFER_TITLE : DECEMBER_TITLE}
            unitHead={isTransfer ? "Puskesmas" : SHEET_HEADS.unit}
            valueHead={isTransfer ? TRANSFER_VALUE_HEAD : SHEET_HEADS.value}
            rows={rows}
            showNote
          />
          <p className="lk14-situation lk-material">{current.situation}</p>
          <div className="lk14-choices">
            {COBA_CHOICES.map((c) => (
              <button
                key={`${current.id}-${c}`}
                type="button"
                className="lk14-opt lk-choice"
                data-state={
                  choice === c ? (right ? "right" : "wrong") : undefined
                }
                // aria-disabled, not disabled: an answered choice keeps keyboard focus; pick() ignores it.
                aria-disabled={answered || undefined}
                onClick={() => pick(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <ResultSlot signal={answered ? `${current.id}-${attempt}` : null}>
            {answered ? (
              <AnswerResult
                key={`${current.id}-${attempt}`}
                tone={right ? "right" : "wrong"}
                text={
                  right
                    ? "Tepat!"
                    : returns
                      ? "Belum tepat. Soal ini muncul sekali lagi nanti."
                      : "Belum tepat."
                }
                reason={current.line}
              />
            ) : null}
          </ResultSlot>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    const b = LIHAT_BEATS[beat];
    const done = beatDone[beat];
    const miss = beatMiss;
    // Beat 1 predicts the average with B5 emptied; beat 2 predicts the total once the late report fills it.
    const units = novemberWith(beat === 1 && beatDone[1] ? "late" : "empty");
    const live: Live = { ...liveOf(units) };
    if (beat === 0 && !beatDone[0]) live.average = "?";
    if (beat === 0 && beatDone[0]) live.totalNote = "dari 6 kecamatan";
    if (beat === 1 && !beatDone[1]) live.total = "?";

    function pickLihat(c: string) {
      if (done) return;
      if (c === b.answer) {
        setBeatDone((d) => d.map((v, i) => v || i === beat));
        setBeatMiss(null);
      } else {
        setBeatPicks((p) =>
          p.map((list, i) =>
            i === beat && !list.includes(c) ? [...list, c] : list,
          ),
        );
        setBeatMiss((m) => ({ choice: c, n: (m?.n ?? 0) + 1 }));
      }
    }
    function nextBeat() {
      setBeat(1);
      setBeatMiss(null);
      window.scrollTo({ top: 0 });
    }

    return (
      <LangkahFrame
        {...base}
        screen={3}
        wide
        pandu={b.question}
        action={
          beat === 0
            ? { label: "Berikutnya", onClick: nextBeat, disabled: !beatDone[0] }
            : { label: "Lanjut", onClick: goTo(4), disabled: !beatDone[1] }
        }
        back={goTo(2)}
      >
        <div className="lk14-board lk14-board--duo">
          <div className="lk14-side">
            <Table
              title={SHEET_TITLE}
              unitHead={SHEET_HEADS.unit}
              valueHead={SHEET_HEADS.value}
              rows={asRows(units)}
              showNote
            />
            <LiveCells live={live} lateLine={beat === 1 && beatDone[1]} />
          </div>
          <div className="lk14-side">
            {beat === 1 ? (
              <p className="lk14-slip lk-material">{SLIP}</p>
            ) : null}
            <div className="lk14-choices">
              {lihatOptions[beat].map((c) => (
                <button
                  key={`${beat}-${c}`}
                  type="button"
                  className="lk14-opt lk-choice"
                  data-state={
                    done && c === b.answer
                      ? "right"
                      : beatPicks[beat].includes(c)
                        ? "wrong"
                        : undefined
                  }
                  aria-disabled={done || undefined}
                  onClick={() => pickLihat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <ResultSlot
              signal={done ? `right-${beat}` : miss ? `miss-${miss.n}` : null}
            >
              {done ? (
                <AnswerResult
                  key={`right-${beat}`}
                  tone="right"
                  text={beat === 0 ? LIHAT_RIGHT_1 : LIHAT_RIGHT_2}
                />
              ) : miss ? (
                <AnswerResult
                  key={miss.n}
                  tone="wrong"
                  text="Belum tepat. Coba lagi."
                  reason={b.wrong[miss.choice]}
                />
              ) : null}
            </ResultSlot>
          </div>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    const open = defPause ?? defOrder.find((d) => !defNamed.includes(d));
    const allNamed = open === undefined;
    const lastDef = defNamed.length === DEFINITIONS_14.length;
    function nameDef(def: number, term: Term14) {
      // A drag that ends on the blank can also fire a click; answer each definition once.
      if (defNamed.includes(def)) return;
      if (DEFINITIONS_14[def].term === term) {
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
        wide
        pandu={
          allNamed
            ? "Dua istilah ini yang baru kamu kenali."
            : "Seret istilah yang pas ke titik-titik."
        }
        action={
          defPause !== null
            ? {
                label: lastDef ? "Lihat ringkasan" : "Berikutnya",
                onClick: () => setDefPause(null),
              }
            : { label: "Lanjut", onClick: goTo(5), disabled: !allNamed }
        }
        back={goTo(3)}
      >
        {allNamed ? (
          <div className="lk14-terms">
            {DEFINITIONS_14.map((d) => (
              <article key={d.term} className="lk14-term lk-material">
                <h2 className="lk14-term-name">{d.term}</h2>
                <p className="lk14-term-def">{d.lead}.</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="lk14-namai">
            <p className="lk14-def lk-material">
              {DEFINITIONS_14[open].lead},{" "}
              <span className="lk14-def-join">disebut</span>{" "}
              <span
                ref={blank.target("blank")}
                className="lk-blank"
                data-over={blank.over === "blank" || undefined}
                data-state={defPause === open ? "right" : undefined}
              >
                {defPause === open ? DEFINITIONS_14[open].term : "........"}
              </span>
              .
            </p>
            <div className="lk14-pills">
              {TERMS.map((term) => (
                <motion.button
                  key={`${open}-${term}`}
                  type="button"
                  className="lk14-pill lk-object"
                  // aria-disabled keeps keyboard focus on the pressed pill; nameDef() ignores a named definition.
                  aria-disabled={defPause !== null || undefined}
                  drag={defPause === null}
                  dragSnapToOrigin
                  dragMomentum={false}
                  whileDrag={{ boxShadow: "0 8px 0 #0d2b45" }}
                  onDrag={(e) => blank.track(e.target as Element)}
                  onDragEnd={(e) => {
                    if (blank.release(e.target as Element) === "blank")
                      nameDef(open, term);
                  }}
                  onClick={() => nameDef(open, term)}
                >
                  {term}
                </motion.button>
              ))}
            </div>
            <ResultSlot
              signal={
                defMiss?.def === open
                  ? `miss-${defMiss.n}`
                  : defPause === open
                    ? `named-${open}`
                    : null
              }
            >
              {defMiss?.def === open ? (
                <AnswerResult
                  key={defMiss.n}
                  tone="wrong"
                  text="Belum tepat. Coba lagi."
                  reason={DEFINITIONS_14[open].mistake}
                />
              ) : defPause === open ? (
                <Feedback
                  tone="right"
                  live={false}
                >{`Tepat! Ini definisi ${DEFINITIONS_14[open].term}.`}</Feedback>
              ) : null}
            </ResultSlot>
          </div>
        )}
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(1, 4)!.takeaway;
  return (
    <LangkahFrame
      {...base}
      screen={5}
      pandu="Ringkasannya sudah siap disimpan."
      action={finishing.action}
      back={finishing.saved ? undefined : goTo(4)}
    >
      <FinishSummary
        takeaway={takeaway}
        saved={finishing.saved}
        failed={finishing.failed}
      />
    </LangkahFrame>
  );
}
