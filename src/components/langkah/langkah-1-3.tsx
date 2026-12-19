"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  BAR_MAX,
  CHART_ROWS,
  CODES,
  CODE_HEAD,
  COBA_ITEMS,
  COBA_QUESTION,
  DEFINITIONS_13,
  KASUS_13,
  LIHAT,
  MAIN_HEAD,
  MAIN_ROWS,
  MAIN_TITLE,
  MAIN_TOTAL,
  TRANSFER_CAPTION,
  TRANSFER_ITEMS,
  TRANSFER_TITLE,
  TRANSFER_VALUE_HEAD,
  VALUE_HEAD,
  mergeByCode,
  wrongLine,
  type CobaItem,
  type Term13,
} from "@/domain/learning/kelas-1-3";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { practiceOrder, requeueFirst, shuffled } from "@/domain/learning/practice-queue";
import { AnswerResult } from "./answer-result";
import { ResultSlot } from "./result-slot";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import { Feedback, LangkahFrame, SampleNote, type LangkahPlayerProps } from "./langkah-frame";
import { useDropTargets } from "./use-drop-targets";
import "./langkah-1-3.css";

const TERMS = DEFINITIONS_13.map((d) => d.term);

type SheetRow = { written: string; count: number; code?: string; current?: boolean };

/** A plain HTML table. The Kode column appears when `showCode` is set; an empty code stays blank. */
function Sheet({
  title,
  valueHead,
  rows,
  total,
  showCode,
}: {
  title: string;
  valueHead: string;
  rows: SheetRow[];
  total?: number;
  showCode?: boolean;
}) {
  return (
    <div className="lk13-sheetwrap lk13-late">
      <table className="lk13-sheet lk-material">
        <caption className="lk13-title">{title}</caption>
        <thead>
          <tr>
            <th scope="col">{MAIN_HEAD}</th>
            <th scope="col" className="lk13-value">
              {valueHead}
            </th>
            {showCode ? (
              <th scope="col" className="lk13-codecol">
                {CODE_HEAD}
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.written} data-current={r.current || undefined}>
              <th scope="row">{r.written}</th>
              <td className="lk13-value">{r.count}</td>
              {showCode ? <td className="lk13-codecol">{r.code ?? ""}</td> : null}
            </tr>
          ))}
        </tbody>
        {total !== undefined ? (
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td className="lk13-value" data-total>
                {total}
              </td>
              {showCode ? <td className="lk13-codecol" /> : null}
            </tr>
          </tfoot>
        ) : null}
      </table>
      <SampleNote />
    </div>
  );
}

/** Plain HTML bars from 0 to the merged Sangir count. Rows that keep their label slide to their new place. */
function Chart({ rows }: { rows: { label: string; count: number }[] }) {
  return (
    <div className="lk13-chartwrap">
      <figure className="lk13-chart lk-material">
        <figcaption className="lk13-title">Penerima menurut kecamatan</figcaption>
        <ul className="lk13-bars" aria-label="Grafik batang">
          {rows.map((r) => (
            <motion.li key={r.label} layout="position" transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }} className="lk13-barrow">
              <span className="lk13-name">{r.label}</span>
              <span className="lk13-track">
                <span className="lk13-bar" style={{ width: `${(r.count / BAR_MAX) * 100}%` }} />
              </span>
              <span className="lk13-num">{r.count}</span>
            </motion.li>
          ))}
        </ul>
      </figure>
      <SampleNote />
    </div>
  );
}

export function Langkah13({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const [screen, setScreen] = useState(1);
  const [kasusPick, setKasusPick] = useState<string | null>(null);

  // Coba: the six written names in a shuffled order, then the health table in its fixed order.
  // A missed name returns once: a main name before the health table, a health name at the end of it.
  const [queue, setQueue] = useState<CobaItem[]>(() =>
    practiceOrder([...COBA_ITEMS, ...TRANSFER_ITEMS], (i) => i.code, Math.random, TRANSFER_ITEMS),
  );
  const [sentBack, setSentBack] = useState<string[]>([]);
  const [solved, setSolved] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const item = queue[0];

  // Lihat: one question, wrong choices stay marked.
  const [lihatDone, setLihatDone] = useState(false);
  const [lihatPick, setLihatPick] = useState<string[]>([]);
  const [lihatMiss, setLihatMiss] = useState<{ choice: string; n: number } | null>(null);
  const lihatOptions = useMemo(() => shuffled(LIHAT.choices), []);

  // Namai: definitions are named one at a time, in a fresh order each visit.
  const [defOrder] = useState(() => (Math.random() < 0.5 ? [0, 1] : [1, 0]));
  const [defNamed, setDefNamed] = useState<number[]>([]);
  const [defMiss, setDefMiss] = useState<{ def: number; n: number } | null>(null);
  // A named definition stays on screen until "Berikutnya", so the learner has time to read it.
  const [defPause, setDefPause] = useState<number | null>(null);
  const blank = useDropTargets<"blank">();

  const finishing = useFinishLangkah(1, 3, nextHref, nextLabel);
  const base = { title } as const;
  const goTo = (n: number) => () => setScreen(n);

  if (screen === 1) {
    return (
      <LangkahFrame
        {...base}
        screen={1}
        pandu={KASUS_13.question}
        action={{ label: "Lanjut", onClick: goTo(2), disabled: kasusPick === null }}
      >
        <div className="lk13-board lk13-board--kasus">
          <Sheet title={MAIN_TITLE} valueHead={VALUE_HEAD} rows={MAIN_ROWS} total={MAIN_TOTAL} />
          <p className="lk13-situation lk-material">{KASUS_13.situation}</p>
          <Chart rows={CHART_ROWS.map((r) => ({ label: r.written, count: r.count }))} />
          <div className="lk13-choices">
            {KASUS_13.choices.map((o) => (
              <button
                key={o}
                type="button"
                className="lk13-opt lk-choice"
                data-state={kasusPick === o ? (o === KASUS_13.answer ? "right" : "wrong") : undefined}
                aria-disabled={kasusPick !== null || undefined}
                onClick={() => kasusPick === null && setKasusPick(o)}
              >
                {o}
              </button>
            ))}
          </div>
          <ResultSlot signal={kasusPick}>
            {kasusPick !== null ? (
              <Feedback tone={kasusPick === KASUS_13.answer ? "right" : "hint"} live={false}>
                {KASUS_13.reveal}
              </Feedback>
            ) : null}
          </ResultSlot>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const isTransfer = TRANSFER_ITEMS.includes(item);
    const answered = choice !== null;
    const right = choice === item.code;
    const returns = answered && !right && !sentBack.includes(item.id);
    const last = queue.length === 1;
    const sheetRows: SheetRow[] = (isTransfer ? TRANSFER_ITEMS : MAIN_ROWS.map((r) => COBA_ITEMS.find((i) => i.written === r.written)!)).map(
      (i) => ({ written: i.written, count: i.count, code: solved[i.id], current: i.id === item.id }),
    );

    function pick(code: string) {
      if (answered) return;
      setChoice(code);
      if (code === item.code) setSolved((s) => ({ ...s, [item.id]: code }));
    }

    function next() {
      if (returns) {
        setQueue(isTransfer ? [...queue.slice(1), item] : requeueFirst(queue, TRANSFER_ITEMS));
        setSentBack((s) => [...s, item.id]);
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
        pandu={isTransfer ? `${TRANSFER_CAPTION} ${COBA_QUESTION}` : COBA_QUESTION}
        action={{ label: last && !returns ? "Lanjut" : "Berikutnya", onClick: next, disabled: !answered }}
        back={goTo(1)}
      >
        <div className="lk13-board lk13-board--coba">
          <p className="lk13-item lk-material">
            <span className="lk13-item-name">{item.written}</span> <span className="lk13-item-count">({item.count})</span>
          </p>
          <div className="lk13-codes">
            {CODES.map((c) => (
              <button
                key={`${item.id}-${c.code}`}
                type="button"
                className="lk13-code lk-choice"
                data-state={choice === c.code ? (right ? "right" : "wrong") : undefined}
                // aria-disabled, not disabled: an answered code keeps keyboard focus; pick() ignores it.
                aria-disabled={answered || undefined}
                onClick={() => pick(c.code)}
              >
                <span className="lk13-code-num">{c.code}</span> <span className="lk13-code-name">{c.name}</span>
              </button>
            ))}
          </div>
          <ResultSlot signal={answered ? `${item.id}-${attempt}` : null}>
            {answered ? (
              <AnswerResult
                key={`${item.id}-${attempt}`}
                tone={right ? "right" : "wrong"}
                text={right ? "Tepat!" : returns ? "Belum tepat. Soal ini muncul sekali lagi nanti." : "Belum tepat."}
                reason={right ? item.line : wrongLine(item)}
              />
            ) : null}
          </ResultSlot>
          <Sheet
            key={isTransfer ? "transfer" : "main"}
            title={isTransfer ? TRANSFER_TITLE : MAIN_TITLE}
            valueHead={isTransfer ? TRANSFER_VALUE_HEAD : VALUE_HEAD}
            rows={sheetRows}
            total={isTransfer ? undefined : MAIN_TOTAL}
            showCode
          />
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    const chartRows = lihatDone
      ? mergeByCode(MAIN_ROWS).map((r) => ({ label: r.name, count: r.count }))
      : CHART_ROWS.map((r) => ({ label: r.written, count: r.count }));
    function pickLihat(c: string) {
      if (lihatDone) return;
      if (c === LIHAT.answer) setLihatDone(true);
      else {
        setLihatPick((p) => (p.includes(c) ? p : [...p, c]));
        setLihatMiss((m) => ({ choice: c, n: (m?.n ?? 0) + 1 }));
      }
    }
    return (
      <LangkahFrame
        {...base}
        screen={3}
        wide
        pandu={LIHAT.question}
        action={{ label: "Lanjut", onClick: goTo(4), disabled: !lihatDone }}
        back={goTo(2)}
      >
        <div className="lk13-board lk13-board--lihat">
          <Sheet
            title={MAIN_TITLE}
            valueHead={VALUE_HEAD}
            rows={MAIN_ROWS.map((r) => ({ written: r.written, count: r.count, code: r.code }))}
            total={MAIN_TOTAL}
            showCode
          />
          <Chart rows={chartRows} />
          <div className="lk13-choices">
            {lihatOptions.map((c) => (
              <button
                key={c}
                type="button"
                className="lk13-opt lk-choice"
                data-state={lihatDone && c === LIHAT.answer ? "right" : lihatPick.includes(c) ? "wrong" : undefined}
                aria-disabled={lihatDone || undefined}
                onClick={() => pickLihat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <ResultSlot signal={lihatDone ? "right" : lihatMiss ? `miss-${lihatMiss.n}` : null}>
            {lihatDone ? (
              <AnswerResult key="right" tone="right" text={LIHAT.right} />
            ) : lihatMiss ? (
              <AnswerResult
                key={lihatMiss.n}
                tone="wrong"
                text="Belum tepat. Coba lagi."
                reason={LIHAT.wrong[lihatMiss.choice]}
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
    const lastDef = defNamed.length === DEFINITIONS_13.length;
    function nameDef(def: number, term: Term13) {
      // A drag that ends on the blank can also fire a click; answer each definition once.
      if (defNamed.includes(def)) return;
      if (DEFINITIONS_13[def].term === term) {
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
          <div className="lk13-terms">
            {DEFINITIONS_13.map((d) => (
              <article key={d.term} className="lk13-term lk-material">
                <h2 className="lk13-term-name">{d.term}</h2>
                <p className="lk13-term-def">{d.lead}.</p>
              </article>
            ))}
          </div>
        ) : (
          <>
            <p className="lk13-def lk-material">
              {DEFINITIONS_13[open].lead}, <span className="lk13-def-join">disebut</span>{" "}
              <span
                ref={blank.target("blank")}
                className="lk-blank"
                data-over={blank.over === "blank" || undefined}
                data-state={defPause === open ? "right" : undefined}
              >
                {defPause === open ? DEFINITIONS_13[open].term : "........"}
              </span>
              .
            </p>
            <div className="lk13-pills">
              {TERMS.map((term) => (
                <motion.button
                  key={`${open}-${term}`}
                  type="button"
                  className="lk13-pill lk-object"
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
                  reason={DEFINITIONS_13[open].mistake}
                />
              ) : defPause === open ? (
                <Feedback tone="right" live={false}>{`Tepat! Ini definisi ${DEFINITIONS_13[open].term}.`}</Feedback>
              ) : null}
            </ResultSlot>
          </>
        )}
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(1, 3)!.takeaway;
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
