"use client";

import { motion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  CHOICE_SAME,
  CHOICE_SHIFT,
  COVERAGE,
  DEFINITIONS_04,
  KASUS_04,
  PATH_ANSWER,
  PATH_QUESTION,
  PATH_STOPS,
  PATH_WHY,
  PATH_WRONG,
  TRANSFER_CASE,
  TRANSFER_QUESTION,
  TYPO_CASES,
  TYPO_QUESTION,
  formatValue,
  isRightChoice,
  recipientOf,
  typoRows,
  typoShiftsDecision,
  type Dataset,
  type Reading,
  type Term04,
} from "@/domain/learning/kelas-0-4";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { practiceOrder, requeueFirst } from "@/domain/learning/practice-queue";
import { AnswerResult } from "./answer-result";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import { Feedback, LangkahFrame, SampleNote, type LangkahPlayerProps } from "./langkah-frame";
import { useDropTargets } from "./use-drop-targets";
import "./langkah-0-4.css";

const FIXED_END = [TRANSFER_CASE];
const TERMS = DEFINITIONS_04.map((d) => d.term);

/**
 * The reserved result area. The chart makes these screens taller than a phone, so a new result
 * (a changed `signal`) is scrolled into view above the dock instead of waiting below the fold.
 */
function ResultSlot({ signal, children }: { signal: string | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (signal !== null) ref.current?.scrollIntoView({ block: "nearest" });
  }, [signal]);
  return (
    <div ref={ref} className="lk-result-slot lk04-slot" role="status">
      {children}
    </div>
  );
}

/** Plain HTML bars: the typo'd bar is orange; in Kasus every bar is a choice. */
function Chart({
  dataset,
  rows,
  typoLabel,
  pick,
}: {
  dataset: Dataset;
  rows: Reading[];
  typoLabel?: string;
  pick?: { picked: string | null; lowest: string; onPick: (label: string) => void };
}) {
  const target = dataset.target;
  return (
    <figure className="lk04-chart lk-material" style={target ? { ["--target" as string]: `${(target.value / dataset.scaleMax) * 100}%` } : undefined}>
      <p className="lk04-rule">{dataset.rule}</p>
      <figcaption className="lk04-title">{dataset.title}</figcaption>
      {target ? (
        <div className="lk04-axis" aria-hidden="true">
          <span className="lk04-target-label">{target.label}</span>
        </div>
      ) : null}
      <ul className="lk04-bars" aria-label={dataset.title}>
        {rows.map((r) => {
          const inner = (
            <>
              <span className="lk04-name">{r.label}</span>
              <span className="lk04-track">
                <span
                  className="lk04-bar"
                  data-typo={r.label === typoLabel || undefined}
                  style={{ width: `${(r.value / dataset.scaleMax) * 100}%` }}
                />
              </span>
              <span className="lk04-value">{formatValue(r.value)}</span>
            </>
          );
          if (!pick) {
            return (
              <li key={r.label} className="lk04-row">
                {inner}
              </li>
            );
          }
          const state =
            pick.picked === null ? undefined : r.label === pick.lowest ? "right" : r.label === pick.picked ? "wrong" : undefined;
          return (
            <li key={r.label}>
              <button
                type="button"
                className="lk04-row lk-choice"
                data-state={state}
                aria-label={`${r.label}, ${r.value}%`}
                // aria-disabled, not disabled: a pressed bar keeps keyboard focus; the handler ignores it.
                aria-disabled={pick.picked !== null || undefined}
                onClick={() => pick.onPick(r.label)}
              >
                {inner}
              </button>
            </li>
          );
        })}
      </ul>
      <SampleNote />
    </figure>
  );
}

export function Langkah04({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const [screen, setScreen] = useState(1);
  const [kasusPick, setKasusPick] = useState<string | null>(null);

  // Coba: cases 1 to 3 are shuffled once with no answer pattern, the transfer case stays last.
  const [queue, setQueue] = useState(() =>
    practiceOrder(
      TYPO_CASES.map((_, i) => i),
      (i) => (typoShiftsDecision(TYPO_CASES[i]) ? "bergeser" : "sama"),
      Math.random,
      FIXED_END,
    ),
  );
  const [sentBack, setSentBack] = useState<number[]>([]);
  const [casePick, setCasePick] = useState<string | null>(null);

  // Lihat
  const [stopWrong, setStopWrong] = useState<string[]>([]);
  const [stopMisses, setStopMisses] = useState(0);
  const [stopRight, setStopRight] = useState(false);

  // Namai: definitions are named one at a time, in a fresh order each visit.
  const [defOrder] = useState(() => (Math.random() < 0.5 ? [0, 1] : [1, 0]));
  const [defNamed, setDefNamed] = useState<number[]>([]);
  const [defMiss, setDefMiss] = useState<{ def: number; n: number } | null>(null);
  // A named definition stays on screen until "Berikutnya", so the learner has time to read it.
  const [defPause, setDefPause] = useState<number | null>(null);
  const blank = useDropTargets<"blank">();

  const finishing = useFinishLangkah(0, 4, nextHref, nextLabel);
  const base = { title } as const;
  const goTo = (n: number) => () => setScreen(n);

  if (screen === 1) {
    const lowest = recipientOf(COVERAGE.rows, COVERAGE.pick);
    return (
      <LangkahFrame
        {...base}
        screen={1}
        pandu={KASUS_04.question}
        action={{ label: "Lanjut", onClick: goTo(2), disabled: kasusPick === null }}
      >
        <Chart
          dataset={COVERAGE}
          rows={COVERAGE.rows}
          pick={{ picked: kasusPick, lowest, onPick: (label) => setKasusPick((p) => p ?? label) }}
        />
        <ResultSlot signal={kasusPick}>
          {kasusPick !== null ? (
            <Feedback tone={kasusPick === lowest ? "right" : "hint"} live={false}>
              {KASUS_04.reveal}
            </Feedback>
          ) : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const current = queue[0];
    const c = TYPO_CASES[current];
    const answered = casePick !== null;
    const right = answered && isRightChoice(c, casePick);
    const returns = !sentBack.includes(current) && requeueFirst(queue, FIXED_END)[0] !== current;
    const rows = typoRows(c);
    const last = queue.length === 1;

    function next() {
      if (!right && returns) {
        setQueue(requeueFirst(queue, FIXED_END));
        setSentBack((s) => [...s, current]);
      } else if (!last) setQueue(queue.slice(1));
      else setScreen(3);
      setCasePick(null);
      window.scrollTo({ top: 0 });
    }

    return (
      <LangkahFrame
        {...base}
        screen={2}
        pandu={current === TRANSFER_CASE ? TRANSFER_QUESTION : TYPO_QUESTION}
        action={{
          label: last ? "Lanjut" : "Berikutnya",
          onClick: next,
          disabled: !answered,
        }}
        back={goTo(1)}
      >
        <Chart dataset={c.dataset} rows={rows} typoLabel={c.typo.label} />
        <p className="lk04-typo">
          {c.typo.label}: yang benar {formatValue(c.dataset.rows.find((r) => r.label === c.typo.label)!.value)}, terketik{" "}
          {formatValue(c.typo.typed)}.
        </p>
        <div className="lk04-choices">
          {[CHOICE_SAME, CHOICE_SHIFT].map((choice) => (
            <button
              key={choice}
              type="button"
              className="lk04-choice lk-choice"
              data-state={casePick === choice ? (right ? "right" : "wrong") : undefined}
              // A pick locks the case (only two options, so a second try proves little).
              aria-disabled={answered || undefined}
              onClick={() => setCasePick((p) => p ?? choice)}
            >
              {choice}
            </button>
          ))}
        </div>
        <ResultSlot signal={answered ? `${current}-${sentBack.length}` : null}>
          {answered ? (
            <AnswerResult
              key={`${current}-${sentBack.length}`}
              tone={right ? "right" : "wrong"}
              text={right ? "Tepat!" : returns ? "Belum tepat. Kasus ini muncul sekali lagi nanti." : "Belum tepat."}
              reason={c.consequence}
            />
          ) : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    return (
      <LangkahFrame
        {...base}
        screen={3}
        pandu={PATH_QUESTION}
        action={{ label: "Lanjut", onClick: goTo(4), disabled: !stopRight }}
        back={goTo(2)}
      >
        <ol className="lk04-stops">
          {PATH_STOPS.map((stop) => (
            <li key={stop}>
              <button
                type="button"
                className="lk04-stop lk-choice"
                data-state={stopRight && stop === PATH_ANSWER ? "right" : stopWrong.includes(stop) ? "wrong" : undefined}
                aria-disabled={stopRight || undefined}
                onClick={() => {
                  if (stopRight) return;
                  if (stop === PATH_ANSWER) setStopRight(true);
                  else {
                    setStopWrong((w) => (w.includes(stop) ? w : [...w, stop]));
                    setStopMisses((n) => n + 1);
                  }
                }}
              >
                {stop}
              </button>
            </li>
          ))}
        </ol>
        <ResultSlot signal={stopRight ? "right" : stopMisses > 0 ? `miss-${stopMisses}` : null}>
          {stopRight ? (
            <AnswerResult key="right" tone="right" text="Tepat!" reason={PATH_WHY} />
          ) : stopMisses > 0 ? (
            <AnswerResult key={stopMisses} tone="wrong" text="Belum tepat. Coba lagi." reason={PATH_WRONG} />
          ) : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    const open = defPause ?? defOrder.find((d) => !defNamed.includes(d));
    const allNamed = open === undefined;
    const lastDef = defNamed.length === DEFINITIONS_04.length;
    function nameDef(def: number, term: Term04) {
      // A drag that ends on the blank can also fire a click; answer each definition once.
      if (defNamed.includes(def)) return;
      if (DEFINITIONS_04[def].term === term) {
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
          <div className="lk04-terms">
            {DEFINITIONS_04.map((d) => (
              <article key={d.term} className="lk04-term lk-material">
                <h2 className="lk04-term-name">{d.term}</h2>
                <p className="lk04-term-def">{d.text}</p>
              </article>
            ))}
          </div>
        ) : (
          <>
            {/* Retrieval practice: the definition is the question and the biggest text; the terms are small
                pills dragged (or tapped) into its blank. Only "disebut" is added to the source wording. */}
            <p className="lk04-def lk-material">
              {DEFINITIONS_04[open].text.replace(/\.$/, ",")} <span className="lk04-def-join">disebut</span>{" "}
              <span
                ref={blank.target("blank")}
                className="lk-blank"
                data-over={blank.over === "blank" || undefined}
                data-state={defPause === open ? "right" : undefined}
              >
                {defPause === open ? DEFINITIONS_04[open].term : "........"}
              </span>
              .
            </p>
            <div className="lk04-pills">
              {TERMS.map((term) => (
                <motion.button
                  key={`${open}-${term}`}
                  type="button"
                  className="lk04-pill lk-object"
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
                  reason={DEFINITIONS_04[open].mistake}
                />
              ) : defPause === open ? (
                <Feedback tone="right" live={false}>{`Tepat! Ini definisi ${DEFINITIONS_04[open].term}.`}</Feedback>
              ) : null}
            </ResultSlot>
          </>
        )}
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(0, 4)!.takeaway;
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
