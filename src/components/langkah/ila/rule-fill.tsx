"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import type { RuleFillTask } from "@/components/langkah/cards/langkah-card";
import { cutRule, putWord, ruleHolds, type Filled } from "@/domain/learning/rule-fill";
import { dropTargetAt } from "./drop-target";
import { BulbIcon, HintText } from "./hint";
import { playSound } from "./sound";

/** How long all words are seen in their gaps before they stay or go back, in ms. */
const LOOK = 650;
const MISSES_BEFORE_HINT = 3;
const MOVE = { type: "spring", duration: 0.4, bounce: 0.12 } as const;

/** A word to tap or to drag. It is the same one on its place below and in a gap, so it flies between them. */
function Word({ word, onTap, onDrop }: {
  readonly word: string;
  readonly onTap: () => void;
  readonly onDrop: (info: PanInfo) => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      layoutId={`rule-${word}`}
      className="ila-word"
      transition={MOVE}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ zIndex: 5, scale: 1.04 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(_: unknown, info: PanInfo) => onDrop(info)}
      // The click that follows a drag is not a tap
      onClick={() => !dragged.current && onTap()}
    >
      {word}
    </motion.button>
  );
}

/**
 * The rule of the card with gaps, and the words below it. The words are only looked at together:
 * they all stay, or all go back, so one word never tells whether it is right.
 */
export function RuleFill({ rule, task, note, style, done, onHolds }: {
  readonly rule: string;
  readonly task: RuleFillTask;
  /** Comes in the place of the words once the rule holds. */
  readonly note: ReactNode;
  readonly style: CSSProperties;
  readonly done: boolean;
  readonly onHolds: () => void;
}) {
  const { words, hint } = task;
  const parts = cutRule(rule, words);
  const [filled, setFilled] = useState<Filled>(() => parts.flatMap((part) => ("gap" in part ? [null] : [])));
  const [misses, setMisses] = useState(0);
  const [hinted, setHinted] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const bank = useRef<HTMLUListElement>(null);
  const holds = ruleHolds(parts, filled);

  useEffect(() => {
    if (holds === null || done) return;
    const timer = setTimeout(() => {
      if (holds) {
        void playSound("right");
        onHolds();
      } else {
        void playSound("put");
        setMisses((count) => count + 1);
        setFilled((now) => now.map(() => null));
      }
    }, LOOK);
    return () => clearTimeout(timer);
  }, [holds, done, onHolds]);

  // A word that moves is a new button: the keyboard goes on with the next one
  useEffect(() => {
    if (document.activeElement === document.body) bank.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [filled]);

  const move = (word: string, gap: number | null) => {
    if (holds === null) setFilled(putWord(filled, word, gap));
  };
  const back = (word: string) => {
    if (holds === null) setFilled(filled.map((held) => (held === word ? null : held)));
  };
  const drop = (word: string, info: PanInfo) => {
    const gap = dropTargetAt(box.current?.querySelectorAll(".ila-gap"), info);
    if (gap === null) back(word);
    else move(word, gap);
  };

  // Every gap is as wide as the longest word, so that none tells which one fits
  const width = { "--chars": Math.max(...words.map((word) => word.length)) } as CSSProperties;

  return (
    <>
      <div className="ila-summary-rule-box" ref={box} style={width}>
        <p className="ila-summary-rule ila-summary-rule--gaps">
          {parts.map((part, i) => {
            if ("text" in part) return part.text;
            const word = filled[part.gap];
            const before = parts[i - 1];
            return (
              <Fragment key={part.gap}>
                {/* A sentence that begins with a gap begins on a line of its own */}
                {before && "text" in before && /[.!?]\s$/.test(before.text) ? <br /> : null}
                <span className={`ila-gap ${done ? "ila-gap--done" : ""}`}>
                  {done ? (
                    part.word
                  ) : word ? (
                    <Word word={word} onTap={() => back(word)} onDrop={(info) => drop(word, info)} />
                  ) : (
                    <span className="ila-sr-only">(kosong)</span>
                  )}
                </span>
              </Fragment>
            );
          })}
        </p>
      </div>

      {/* The words and the note share one place, so the buttons stay where they are */}
      <div className="ila-bank-place" style={{ ...style, ...width }}>
        {done ? <p className="ila-summary-note">{note}</p> : null}
        <div className={`ila-bank ${done ? "ila-bank-later" : ""}`}>
          <ul ref={bank} aria-label="Kata untuk melengkapi kalimat">
            {words.map((word) => (
              <li key={word}>
                {filled.includes(word) ? null : (
                  <Word word={word} onTap={() => move(word, null)} onDrop={(info) => drop(word, info)} />
                )}
              </li>
            ))}
          </ul>
          {/* The hint has its room from the start, so nothing moves when it comes */}
          <div className="ila-bank-hint">
            <div className={hinted ? "" : "ila-bank-later"}>
              <HintText hint={hint} />
            </div>
            {misses >= MISSES_BEFORE_HINT && !hinted ? (
              <button type="button" className="ila-hint-open" onClick={() => setHinted(true)}>
                <BulbIcon /> Beri petunjuk
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <p className="ila-sr-only" role="status">
        {done ? "Kalimatnya lengkap." : misses > 0 && holds === null ? `Kata-katanya kembali, percobaan ${misses}.` : ""}
      </p>
    </>
  );
}
