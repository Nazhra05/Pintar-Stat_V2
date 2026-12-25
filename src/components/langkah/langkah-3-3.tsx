"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import {
  BRIDGE_PLACES,
  COPY_PLACES,
  COUNT_WORDS,
  LAMPS_PER_POLE,
  LAMP_PLACES,
  LESSON_33_TOTAL_STEPS,
  MOST_QUESTIONS,
  QUESTION_WORDS,
  STREETS,
  answerOf,
  askingOutcome,
  bridgeCaseOf,
  copyCaseOf,
  copyMistakes,
  copyOutcome,
  crewOutcome,
  idleAnswers,
  knownNeeds,
  lampCaseOf,
  lampReadings,
  neediest,
  questionsOf,
  shownPart,
  treeCaseOf,
  treeTotals,
  yearLater,
  type Bridge,
  type LampCase,
  type Letter,
  type Need,
  type Outcome,
  type Part,
  type Phrase,
  type Question,
  type TreeCase,
} from "@/domain/learning/kelas-3-3";
import "./langkah-3-3.css";

/* ---------- Drawings: parts that come back, all in a field of 120 by 90 ---------- */

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const place = (x: number, y: number, size: number) => `translate(${x} ${y}) scale(${size})`;

function Art({ children }: { readonly children: ReactNode }) {
  return (
    <svg className="l33-art" viewBox="0 0 120 90" aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

function Ground({ fill = "#DFF3EA" }: { readonly fill?: string }) {
  return <path d="M4 62 60 35l56 27-56 26Z" fill={fill} />;
}

const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

/** Somebody standing with the feet at x, y. People differ in dress and in what they wear on their head. */
function Figure({ x, y, look, size = 1, helmet = false }: { readonly x: number; readonly y: number; readonly look: number; readonly size?: number; readonly helmet?: boolean }) {
  const cloth = SHIRTS[(look + 2) % SHIRTS.length];
  const head = helmet ? "helmet" : ["hijab", "peci", "hair", "cap"][look % 4];
  return (
    <g transform={place(x - 11 * size, y - 31 * size, size)}>
      <path d="M5 31V20a6 6 0 0 1 12 0v11Z" fill={SHIRTS[look % SHIRTS.length]} />
      {head === "hijab" ? <path d="M4.6 19c-1-10 2-15 6.4-15s7.4 5 6.4 15c-4 2.6-8.8 2.6-12.8 0Z" fill={cloth} /> : null}
      <circle cx="11" cy="11" r={head === "hijab" ? 3.7 : 4.6} fill={["#F3D3B5", "#D9A679", "#E9BE95"][look % 3]} />
      {head === "peci" ? <path d="M6.4 9.6V5.4c3-1.6 6.2-1.6 9.2 0v4.2c-3-1.2-6.2-1.2-9.2 0Z" fill="#0E1A2B" /> : null}
      {head === "hair" ? <path d="M6.2 11c-.6-9 10.2-9 9.6 0-1.6-1.2-2.6-2.6-3-3.6-1.6 1.6-4 2.6-6.6 3.6Z" fill="#4A3426" /> : null}
      {head === "cap" ? <path d="M6.2 9.4C6.6 3.6 15 3.6 15.6 9.4h4" fill={cloth} /> : null}
      {head === "helmet" ? <path d="M4.4 9.8h13.2C17.4 3 4.6 3 4.4 9.8Z" fill="#FFC857" /> : null}
    </g>
  );
}

/** A ladder that stands at x, y. */
function Ladder({ x, y, height = 44 }: { readonly x: number; readonly y: number; readonly height?: number }) {
  const rungs = Array.from({ length: Math.floor(height / 8) }, (_, i) => `M${x + (i * 8 + 5) * 0.12} ${y - i * 8 - 5}h9`).join("");
  return (
    <path
      d={`M${x} ${y}l${height * 0.12} ${-height}M${x + 9} ${y}l${height * 0.12} ${-height}${rungs}`}
      fill="none"
      stroke="#B45309"
      strokeWidth="2.4"
    />
  );
}

function Paper({ x, y, children }: { readonly x: number; readonly y: number; readonly children?: ReactNode }) {
  return (
    <g transform={place(x, y, 1)}>
      <path d="M0 0h30l8 8v42H0Z" fill="#FFFFFF" />
      <path d="M30 0v8h8Z" fill="#DCE5EE" />
      <path d="M6 14h20M6 21h25M6 28h18" fill="none" stroke="#7B8CA0" strokeWidth="2.2" />
      {children}
    </g>
  );
}

function Tree({ x, y, size = 1, state = "green" }: { readonly x: number; readonly y: number; readonly size?: number; readonly state?: "green" | "dry" | "stump" }) {
  return (
    <g transform={place(x, y, size)}>
      {state === "stump" ? (
        <>
          <ellipse cx="0" cy="0" rx="7" ry="3.4" fill="#8A5A34" />
          <path d="M-3.4-1v-5h6.8v5Z" fill="#D9A05B" />
        </>
      ) : (
        <path d="M-2.4 0v-14h4.8V0Z" fill="#8A5A34" />
      )}
      {state === "green" ? (
        <g className="l33-sway">
          <circle cx="0" cy="-24" r="12" fill="#36B9A0" />
          <path d="M-7-27c2-5 6-6 9-6" fill="none" stroke="#9CE7D6" strokeWidth="2.4" />
        </g>
      ) : null}
      {state === "dry" ? <path d="M0-13v-18M0-18l-8-9M0-21l8-8M-5-24l-6 0M5-26l6 1" fill="none" stroke="#8A5A34" strokeWidth="2.6" /> : null}
    </g>
  );
}

/** A street lamp with two heads. */
function Lamp({ x, y, on }: { readonly x: number; readonly y: number; readonly on: readonly [boolean, boolean] }) {
  return (
    <g transform={place(x, y, 1)}>
      {on.map((lit, i) =>
        lit ? <path key={i} d={`M${i * 22 - 14}-39l-5 17h16l-5-17Z`} fill="#FFE08A" stroke="none" /> : null
      )}
      <path d="M0 0v-44M-11-44h22" fill="none" strokeWidth="2.8" />
      {on.map((lit, i) => (
        <path key={i} d={`M${i * 22 - 16}-44h10v5h-10Z`} fill={lit ? "#FFC857" : "#7B8CA0"} />
      ))}
    </g>
  );
}

/** A fire engine, its cabin to the right. */
function Engine({ x, y, size = 1, fresh = false }: { readonly x: number; readonly y: number; readonly size?: number; readonly fresh?: boolean }) {
  return (
    <g transform={place(x, y, size)}>
      <ellipse cx="22" cy="46" rx="6" ry="7.4" fill="#0E1A2B" />
      <ellipse cx="50" cy="60" rx="6" ry="7.4" fill="#0E1A2B" />
      <path d="M8 16 60 42v20L8 36Z" fill="#E5484D" />
      <path d="M60 42 88 28v20L60 62Z" fill="#B4262C" />
      <path d="M8 16 36 2l52 26-28 14Z" fill="#FF9A94" />
      <path d="M64 44.5 84 34.5v8L64 52.5Z" fill="#EBF8FE" />
      <path d="M14 24l38 19v5L14 29Z" fill="#FFFFFF" />
      <path d="M20 13 66 36M28 9l46 23M28 17l8-4M39 22.5l8-4M50 28l8-4M60 33l8-4" fill="none" stroke="#FFC857" strokeWidth="2.4" />
      <path d="M70 24l7-3.5v-6L70 18Z" fill="#009FE3" />
      <circle cx="22" cy="46" r="2" fill="#FFFFFF" stroke="none" />
      <circle cx="50" cy="60" r="2" fill="#FFFFFF" stroke="none" />
      {fresh ? <path d="M34 29v20M34 27c-14-16-18 0 0 2 18-2 14-18 0-2Z" fill="#FFC857" stroke="#B45309" strokeWidth="2.6" /> : null}
    </g>
  );
}

/** An open truck with something in the back. */
function Truck({ children }: { readonly children?: ReactNode }) {
  return (
    <>
      <ellipse cx="32" cy="66" rx="6.5" ry="8" fill="#0E1A2B" />
      <ellipse cx="68" cy="80" rx="6.5" ry="8" fill="#0E1A2B" />
      <path d="M10 40 44 23l46 21-34 17Z" fill="#DCE5EE" />
      {children}
      <path d="M10 40 56 61v16L10 56Z" fill="#009FE3" />
      <path d="M56 40 80 28l28 13-24 12Z" fill="#BAE6FD" />
      <path d="M56 40 84 53v30L56 70Z" fill="#009FE3" />
      <path d="M84 53 108 41v30L84 83Z" fill="#0073A8" />
      <path d="M88 55.5 104 47.5v10L88 65.5Z" fill="#EBF8FE" />
    </>
  );
}

function Sack({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={place(x, y, 1)}>
      <path d="M-9 0c-3-8-1-14 3-17h12c4 3 6 9 3 17-5 3-13 3-18 0Z" fill="#F0C48A" />
      <path d="M-5-17c-3-5 13-5 10 0Z" fill="#D9A05B" />
      <path d="M0-4v-7M0-8c-4 0-4-3-4-3s4-1 4 3c0-4 4-3 4-3s0 3-4 3" fill="none" stroke="#0F766E" strokeWidth="1.8" />
    </g>
  );
}

function Phone({ x, y, size = 1 }: { readonly x: number; readonly y: number; readonly size?: number }) {
  return (
    <g transform={place(x, y, size)}>
      <path d="M2 24 6 10h28l4 14v10H2Z" fill="#009FE3" />
      <circle cx="20" cy="22" r="6.5" fill="#FFFFFF" />
      <path d="M0 10C0-2 40-2 40 10l-9 2-3-6H12L9 12Z" fill="#0073A8" />
    </g>
  );
}

const QUESTION_MARK = "M0-6c0-8 12-8 12 0 0 5-6 5-6 10M6 9.5v.5";

/* ---------- The bridge ---------- */

const DECK = "M30 51Q58 62 84 51l8-5Q64 57 38 46Z";

function BridgeArt({ bridge, crew, mended = false }: { readonly bridge: Bridge; readonly crew: boolean; readonly mended?: boolean }) {
  const broken = bridge === "snapping" && !mended;
  return (
    <Art>
      <path d="M2 62 60 34l58 28-58 27Z" fill="#9ADCF5" />
      <path d="M40 72l9 4M66 74l10-4M56 82l7 2" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
      {[0, 80].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 50v13l18 9V59Z" fill="#2C9C88" />
          <path d="M18 59v13l22-11V48Z" fill="#0F766E" />
          <path d="M0 50 22 39l18 9-22 11Z" fill="#8FDCC9" />
        </g>
      ))}
      <path d="M38 46V25M92 46V25" fill="none" strokeWidth="2.6" />
      <path d={broken ? "M38 25q8 8 9 26M92 25q-14 4-20 20" : "M38 25Q64 46 92 25"} fill="none" stroke="#8A5A34" strokeWidth="2" />
      {broken ? (
        <g className="l33-hang">
          <path d="M30 51 48 70l8-5L38 46Z" fill="#F0C48A" />
          <path d="M84 51 70 68l8-5L92 46Z" fill="#F0C48A" />
          <path d="M36 57l8-5M42 63.5l8-5M79.5 56.5l8-5M75 62l8-5" fill="none" />
        </g>
      ) : (
        <>
          <path d={DECK} fill={mended ? "#FFC857" : "#F0C48A"} />
          <path d="M38 53.7l8-5M46 55.6l8-5M54 56.5l8-5M62 56.3l8-5M70 55l8-5M77 53.3l8-5" fill="none" />
        </>
      )}
      {bridge === "worn" ? (
        <>
          <path d="M49 56l8-5 17 .5-8 5.5Z" fill="#9ADCF5" />
          <path d="M52 68l15-4 3 4-15 4Z" fill="#F0C48A" />
        </>
      ) : null}
      <path d="M30 51V30M84 51V30" fill="none" strokeWidth="2.6" />
      <path d={broken ? "M30 30q7 8 8 24M84 30q-14 5-18 22" : "M30 30Q57 51 84 30"} fill="none" stroke="#8A5A34" strokeWidth="2" />
      {broken ? <path d="M58 40l-4-8M63 38v-9M68 41l5-7" fill="none" stroke="#F59E0B" strokeWidth="3" /> : null}
      {bridge === "loose" ? (
        <>
          <path d="M60 29v22" fill="none" stroke="#7B8CA0" />
          <circle cx="60" cy="16" r="14" fill="#FFFFFF" />
          <g className="l33-turn">
            <path d="M52 9h16v6H52Z" fill="#F59E0B" />
            <path d="M57 15h6v11h-6ZM57 19l6-1.5M57 23l6-1.5" fill="#FFC857" />
          </g>
        </>
      ) : null}
      {/* The goat that nobody has to repair */}
      {bridge === "fine" ? (
        <g className="l33-hop">
          <path d="M55 53v-7M59 54v-7M66 54v-7M69 53v-7" fill="none" strokeWidth="2" />
          <path d="M53 41c0-4 18-4 18 1 0 6-18 6-18 0Z" fill="#FFFFFF" />
          <path d="M68 41l3-9 7 3-1 4-5 1Z" fill="#FFFFFF" />
          <path d="M72 32l-3-6M75 33l1-6" fill="none" stroke="#B45309" strokeWidth="2" />
        </g>
      ) : null}
      {crew ? (
        <g className="l33-come">
          {mended ? null : <Ladder x={24} y={52} height={48} />}
          <Figure x={12} y={56} look={3} size={0.95} helmet />
          <Figure x={24} y={53} look={4} size={0.95} helmet />
          {mended ? <Figure x={60} y={56} look={5} size={0.9} /> : null}
        </g>
      ) : (
        <>
          <Figure x={14} y={56} look={0} size={0.95} />
          <Figure x={24} y={54} look={6} size={0.72} />
        </>
      )}
    </Art>
  );
}

function CrewArt() {
  return (
    <Art>
      <Ground />
      <Ladder x={74} y={66} height={54} />
      <Figure x={38} y={66} look={3} size={1.3} helmet />
      <Figure x={60} y={72} look={4} size={1.3} helmet />
      <path d="M84 66v10l12 6V72ZM96 72v10l12-6V66ZM84 66l12-6 12 6-12 6Z" fill="#E5484D" />
      <path d="M91 65v-5l10 1v5" fill="none" strokeWidth="2" />
    </Art>
  );
}

/* ---------- The three who asked for the table of the lamps ---------- */

const LAMP_ART: readonly { readonly waiting: ReactNode; readonly right: ReactNode; readonly wrong: ReactNode }[] = [
  {
    waiting: (
      <>
        <Ground />
        <Ladder x={70} y={68} height={52} />
        <Figure x={50} y={72} look={3} size={1.5} helmet />
      </>
    ),
    // Everything shines, and a ladder in the middle of it
    wrong: (
      <>
        <Ground fill="#FFF3CC" />
        <Lamp x={24} y={60} on={[true, true]} />
        <Lamp x={96} y={60} on={[true, true]} />
        <Ladder x={56} y={76} height={62} />
        <Figure x={46} y={80} look={3} size={1.1} helmet />
        <path transform="translate(38 32)" d={QUESTION_MARK} fill="none" stroke="#B45309" strokeWidth="3" />
      </>
    ),
    right: (
      <>
        <Ground fill="#4A5B70" />
        <Lamp x={30} y={62} on={[true, true]} />
        <Lamp x={92} y={62} on={[false, false]} />
        <Ladder x={62} y={76} height={48} />
        <Figure x={54} y={80} look={3} size={1.1} helmet />
      </>
    ),
  },
  {
    waiting: (
      <>
        <Ground />
        <Figure x={46} y={72} look={4} size={1.5} />
        <path d="M66 58l6 20h22l6-20Z" fill="#BAE6FD" />
        <path d="M62 58h42M72 58c0-16 22-16 22 0M80 58l2 20M90 58l-2 20" fill="none" strokeWidth="2" />
      </>
    ),
    wrong: (
      <>
        <Ground fill="#4A5B70" />
        <Lamp x={32} y={62} on={[true, false]} />
        <Lamp x={86} y={62} on={[true, false]} />
        <Figure x={50} y={80} look={4} size={1} />
        <path d="M62 68v9l10 5v-9ZM72 73v9l10-5v-9ZM62 68l-5-5 10-5 5 5ZM82 68l5-5-10-5-5 5Z" fill="#F0C48A" />
      </>
    ),
    right: (
      <>
        <Ground fill="#4A5B70" />
        <Lamp x={32} y={62} on={[true, true]} />
        <Lamp x={86} y={62} on={[true, true]} />
        <Figure x={60} y={80} look={4} size={1.05} />
      </>
    ),
  },
  {
    waiting: (
      <>
        <Ground />
        <Figure x={40} y={66} look={0} size={1.4} />
        <path d="M34 56 74 40l34 16-40 16Z" fill="#F0C48A" />
        <path d="M34 56v4l34 16v-4ZM68 72v4l40-16v-4Z" fill="#D9A05B" />
        <path d="M56 55l16-6 14 7-16 6Z" fill="#FFFFFF" />
      </>
    ),
    wrong: (
      <>
        <Ground fill="#DCE5EE" />
        <Paper x={42} y={24} />
        <path d="M100 58C108 26 84 6 52 14" fill="none" stroke="#F59E0B" strokeWidth="4.5" />
        <path d="M62 5 51 14l12 9" fill="none" stroke="#F59E0B" strokeWidth="4.5" />
      </>
    ),
    right: (
      <>
        <Ground />
        <Paper x={42} y={20}>
          <circle cx="30" cy="40" r="11" fill="#009FE3" />
          <path d="M25 40l4 4 7-8" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        </Paper>
      </>
    ),
  },
];

/* ---------- What a wrong part of the old file leads to ---------- */

const ENGINE_WAITS = (
  <>
    <Ground fill="#EEF3F8" />
    <Engine x={14} y={14} />
  </>
);
/** Only in the first case a new one is sent. */
const engineComes = (fresh: boolean) => (
  <>
    <Ground />
    <g className="l33-come">
      <Engine x={6} y={16} size={0.95} fresh={fresh} />
    </g>
    <Figure x={100} y={62} look={4} size={0.95} />
    <Figure x={90} y={74} look={0} size={0.95} />
  </>
);
const FOLDER = (
  <>
    <Ground fill="#EEF3F8" />
    <path d="M28 34V22h22l6 8h38v42H28Z" fill="#D9A05B" />
    <g className="l33-slip">
      <path d="M38 14h40v44H38Z" fill="#FFFFFF" />
      <path d="M44 22h24M44 29h28" fill="none" stroke="#7B8CA0" strokeWidth="2.2" />
    </g>
    <path d="M22 40h70l6 34H30Z" fill="#FFC857" />
    <text x="60" y="63" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0E1A2B" stroke="none">
      2025
    </text>
  </>
);
const NOBODY_KNOWS = (
  <>
    <Ground fill="#EEF3F8" />
    <Phone x={14} y={44} />
    <Figure x={78} y={78} look={2} size={1.6} />
    <path d="M52 6h24v20H62l-6 7v-7h-4Z" fill="#FFFFFF" />
    <path transform="translate(58.5 15) scale(.9)" d={QUESTION_MARK} fill="none" stroke="#B45309" strokeWidth="3" />
  </>
);

/** Per case, in the order of the domain: what is seen for the wrong subject and for the wrong unit. */
const COPY_ART: readonly Readonly<Record<"what" | "unit", ReactNode>>[] = [
  {
    // The new one, with its bow, beside three that all work
    what: (
      <>
        <Ground fill="#EEF3F8" />
        <Engine x={50} y={6} size={0.5} />
        <Engine x={28} y={18} size={0.5} />
        <Engine x={66} y={32} size={0.5} />
        <g className="l33-come">
          <Engine x={32} y={42} size={0.66} fresh />
        </g>
      </>
    ),
    unit: (
      <>
        <Ground fill="#EEF3F8" />
        <path d="M58 58v14h32V58M58 58l16-8h32l-16 8ZM90 58l16-8v14l-16 8Z" fill="#E5484D" />
        <path d="M74 53c0-9 16-9 16 0" fill="none" strokeWidth="2.6" />
        <Figure x={36} y={76} look={3} size={1.6} helmet />
        <path d="M46 52h9v8h-9ZM55 54c5 0 5 4 0 4" fill="#FFFFFF" />
        <path d="M48 47c-2-3 2-4 0-7M53 47c-2-3 2-4 0-7" fill="none" stroke="#7B8CA0" />
      </>
    ),
  },
  {
    what: (
      <>
        <Ground fill="#EEF3F8" />
        <path d="M78 58c0-5 32-5 32 0v14c0 6-32 6-32 0Z" fill="#7B8CA0" />
        <ellipse cx="94" cy="58" rx="16" ry="5" fill="#0E1A2B" />
        {[20, 40, 60].map((x, i) => (
          <g key={x}>
            <Figure x={x} y={62 + i * 6} look={[0, 1, 5][i]} size={1.1} />
            <path d={`M${x + 6} ${54 + i * 6}h12l-2 10h-8Z`} fill="#009FE3" />
            <path d={`M${x + 6} ${54 + i * 6}c0-8 12-8 12 0`} fill="none" />
          </g>
        ))}
      </>
    ),
    // One gallon of drinking water for the next fire
    unit: (
      <>
        <Ground fill="#EEF3F8" />
        <Engine x={4} y={10} size={0.86} />
        <path d="M92 52h10v5c8 2 8 6 8 10v12c0 5-26 5-26 0V67c0-4 0-8 8-10Z" fill="#62D3E8" />
        <path d="M91 47h12v6H91Z" fill="#0073A8" />
        <path d="M89 68v8" stroke="#FFFFFF" strokeWidth="2.6" />
      </>
    ),
  },
  {
    // A dark post with an empty chair
    what: (
      <>
        <Ground fill="#4A5B70" />
        <path d="M22 26v34l36 18V44Z" fill="#7B8CA0" />
        <path d="M58 44v34l38-18V26Z" fill="#4A5B70" />
        <path d="M14 26 58 4l46 22-46 23Z" fill="#B4262C" />
        <path d="M66 50 88 39v21L66 71Z" fill="#0E1A2B" />
        <path d="M30 40l14 7v12l-14-7Z" fill="#0E1A2B" />
        <path d="M72 66V50h3v8l7-3v8" fill="none" stroke="#FFC857" strokeWidth="2.6" />
        <path d="M100 16h7l-7 9h7M111 5h5l-5 7h5" fill="none" stroke="#7B8CA0" strokeWidth="2.4" />
      </>
    ),
    unit: (
      <>
        <Ground fill="#EEF3F8" />
        <path d="M32 18h56v54H32Z" fill="#FFFFFF" />
        <path d="M32 18h56v13H32Z" fill="#E5484D" />
        <path d="M44 12v11M76 12v11" fill="none" strokeWidth="3" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${39 + (i % 4) * 12} ${39 + Math.floor(i / 4) * 14}l6 7m0-7-6 7`} fill="none" stroke="#0073A8" strokeWidth="2.4" />
        ))}
      </>
    ),
  },
  {
    what: (
      <>
        <Ground fill="#EEF3F8" />
        <path d="M34 42h48l-6 40H40Z" fill="#7B8CA0" />
        <path d="M48 48l2 28M58 48v28M68 48l-2 28" fill="none" strokeWidth="2" />
        {[[44, 34], [70, 33], [57, 24]].map(([cx, cy]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r="12" fill="#FFC857" />
            <circle cx={cx} cy={cy} r="6.5" fill="none" stroke="#B45309" />
            <circle cx={cx} cy={cy} r="2.5" fill="#FFFFFF" />
          </g>
        ))}
        <path d="M31 40h54v5H31Z" fill="#4A5B70" />
      </>
    ),
    unit: (
      <>
        <Ground fill="#EEF3F8" />
        <Truck>
          <ellipse cx="46" cy="42" rx="6" ry="4.5" fill="#FFC857" />
          <ellipse cx="46" cy="42" rx="2" ry="1.5" fill="#B45309" />
        </Truck>
      </>
    ),
  },
];

/* ---------- Pak Hendra, and the street a year later ---------- */

function HendraArt({ answered }: { readonly answered: boolean }) {
  return (
    <Art>
      <Ground />
      <Figure x={40} y={74} look={1} size={1.8} />
      <path d="M58 58v14l20 10V68ZM78 68v14l22-11V57Z" fill="#F0C48A" />
      <path d="M58 58l22-11 20 10-22 11Z" fill={answered ? "#D9A05B" : "#FFF8E6"} />
      {answered ? (
        <path d="M68 53l20 10M58 58l22-11" fill="none" stroke="#B45309" strokeWidth="3" />
      ) : (
        <>
          <path d="M72 58v-9h12v9l-6 3Z" fill="#FF7970" />
          <path d="M78 49V36M78 42c-8 0-9-6-9-6s9-1 9 6c0-8 9-7 9-7s0 7-9 7" fill="#36B9A0" />
        </>
      )}
    </Art>
  );
}

const ALONG = [[24, 54], [44, 45], [64, 36], [54, 78], [76, 68], [97, 58]] as const;

function StreetArt({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <Ground />
      <path d="M20 70 78 43.5l14 7L36 77Z" fill="#B8C6D6" />
      <path d="M36 69l8-3.7M52 61.6l8-3.7M68 54.3l8-3.7" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
      {children}
    </>
  );
}

const along = (states: readonly ("green" | "dry" | "stump")[]) =>
  [2, 1, 0, 5, 4, 3].map((i) => <Tree key={i} x={ALONG[i][0]} y={ALONG[i][1]} size={0.8} state={states[i]} />);

const GREEN_STREET = (
  <StreetArt>
    {along(["green", "green", "green", "green", "green", "green"])}
    <Figure x={62} y={64} look={0} size={0.7} />
  </StreetArt>
);

/** Where the successor guessed what the letter means. */
const LETTER_ART: Readonly<Record<Letter, ReactNode>> = {
  hilang: (
    <StreetArt>
      {along(["stump", "stump", "green", "stump", "stump", "stump"])}
      <circle cx="18" cy="18" r="9" fill="#FFC857" />
      <path d="M18 3v3M18 30v3M3 18h3M30 18h3M7.5 7.5l2 2M26.5 26.5l2 2M28.5 7.5l-2 2M9.5 26.5l-2 2" fill="none" stroke="#F59E0B" strokeWidth="2.4" />
      <Figure x={58} y={66} look={4} size={0.8} />
    </StreetArt>
  ),
  hidup: (
    <StreetArt>
      {[[60, 40], [44, 46], [78, 46], [28, 54], [94, 54]].map(([x, y]) => (
        <Tree key={`${x} ${y}`} x={x} y={y} size={0.95} />
      ))}
      <Engine x={42} y={48} size={0.42} />
      {[[34, 74], [88, 72]].map(([x, y]) => (
        <Tree key={`${x} ${y}`} x={x} y={y} size={0.95} />
      ))}
    </StreetArt>
  ),
  "hampir mati": <StreetArt>{along(["dry", "dry", "green", "dry", "green", "dry"])}</StreetArt>,
  // Always written on the table when it means this
  "harus dipangkas": GREEN_STREET,
};

const NEED_ART: Readonly<Record<Exclude<Need, "column">, { readonly right: ReactNode; readonly wrong: ReactNode }>> = {
  what: {
    right: (
      <>
        <Ground />
        <Tree x={88} y={66} size={1.5} />
        <Figure x={40} y={74} look={3} size={1.5} />
        <path d="M54 52l18-16M58 36l14 16" fill="none" stroke="#7B8CA0" strokeWidth="3.4" />
        <circle cx="53" cy="55" r="4" fill="none" stroke="#E5484D" strokeWidth="3" />
        <circle cx="74" cy="55" r="4" fill="none" stroke="#E5484D" strokeWidth="3" />
      </>
    ),
    wrong: (
      <>
        <Ground />
        <Tree x={92} y={62} size={1.6} />
        <Figure x={34} y={74} look={3} size={1.5} />
        <path d="M46 58h30l-5 20H51Z" fill="#F0C48A" />
        <path d="M46 58c0-20 30-20 30 0M49 65h24M51 72h21" fill="none" strokeWidth="2" />
        <path transform="translate(54 20)" d={QUESTION_MARK} fill="none" stroke="#B45309" strokeWidth="3" />
      </>
    ),
  },
  unit: {
    right: (
      <>
        <Ground />
        <Figure x={42} y={74} look={4} size={1.5} />
        <Sack x={74} y={76} />
      </>
    ),
    wrong: (
      <>
        <Ground fill="#EEF3F8" />
        <Truck>
          {[[48, 36], [34, 42], [62, 42], [46, 48], [40, 26], [54, 24]].map(([x, y]) => (
            <Sack key={`${x} ${y}`} x={x} y={y} />
          ))}
        </Truck>
      </>
    ),
  },
  time: {
    right: (
      <>
        <Ground />
        <Tree x={90} y={58} size={1.2} />
        <Figure x={34} y={74} look={0} size={1.5} />
        <path d="M48 44h24v32H48Z" fill="#D9A05B" />
        <path d="M51 48h18v25H51Z" fill="#FFFFFF" />
        <path d="M54 54l2 2 3-4M62 54h5M54 61l2 2 3-4M62 61h5M54 69h4" fill="none" stroke="#0073A8" strokeWidth="1.8" />
      </>
    ),
    wrong: (
      <>
        <Ground fill="#EEF3F8" />
        <path d="M34 14h52v62H34Z" fill="#FFFFFF" />
        <path d="M34 14h52v20H34Z" fill="#F59E0B" />
        <text x="60" y="30" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0E1A2B" stroke="none">
          2027
        </text>
        <path d="M42 44h36M42 52h28" fill="none" stroke="#7B8CA0" strokeWidth="2.4" />
        <path d="M43 68c4-12 8-8 6-2 4-6 7-4 6 1 4-3 6-2 8 0" fill="none" stroke="#0073A8" strokeWidth="2.2" />
      </>
    ),
  },
  source: {
    right: (
      <>
        <Ground />
        <Phone x={14} y={42} size={1.1} />
        <Figure x={84} y={76} look={5} size={1.5} />
      </>
    ),
    wrong: (
      <>
        <Ground fill="#EEF3F8" />
        <Phone x={4} y={42} size={0.8} />
        <Phone x={30} y={56} size={0.8} />
        <Phone x={34} y={26} size={0.8} />
        <Figure x={90} y={76} look={2} size={1.5} />
        <path transform="translate(84 18)" d={QUESTION_MARK} fill="none" stroke="#B45309" strokeWidth="3" />
      </>
    ),
  },
};

/* ---------- Pieces of the stage ---------- */

function Strip({ art, words }: { readonly art: ReactNode; readonly words: string }) {
  return (
    <div className="l33-strip">
      {art}
      <p>{words}</p>
    </div>
  );
}

function Note({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="l33-note" aria-label={title}>
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  );
}

interface ReaderView {
  readonly name: string;
  readonly art: ReactNode;
  readonly label?: string;
  readonly why: string;
  readonly wrong: boolean;
}

/** The three who read the table, side by side. */
function Readers({ readers }: { readonly readers: readonly ReaderView[] }) {
  return (
    <ul className="l33-readers">
      {readers.map(({ name, art, label, why, wrong }) => (
        <li key={name} className={wrong ? "l33-here" : ""}>
          <Art key={label ?? "waiting"}>{art}</Art>
          <h2>{name}</h2>
          {label ? <strong>{label}</strong> : null}
          <p>{why}</p>
        </li>
      ))}
    </ul>
  );
}

/** The figures, with what is written above and below them on the same sheet. */
function Sheet({
  name,
  columns,
  rows,
  heading,
  below,
  over = false,
  chosen,
  here,
  onChoose,
}: {
  readonly name: string;
  readonly columns: readonly string[];
  readonly rows: readonly { readonly name: string; readonly cells: readonly number[]; readonly total?: boolean }[];
  readonly heading?: ReactNode;
  readonly below?: ReactNode;
  /** Something is held above it. */
  readonly over?: boolean;
  readonly chosen?: number | null;
  /** The row that the result card talks about. */
  readonly here?: number | null;
  /** The rows can be tapped; absent once the table has been sent. */
  readonly onChoose?: (row: number) => void;
}) {
  const choosing = chosen !== undefined;
  return (
    <div className={`l33-sheet ${over ? "l33-sheet--over" : ""}`} data-sheet role="group" aria-label={name}>
      {heading ? <div className="l33-heading">{heading}</div> : null}
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.name}
              className={[
                choosing ? "l33-row" : "",
                choosing && chosen === i ? "l33-row--chosen" : "",
                here === i ? "l33-here" : "",
                row.total ? "l33-row--total" : "",
              ].join(" ")}
            >
              <th scope="row">
                {choosing ? (
                  <button
                    type="button"
                    aria-label={`Kirim tukang ke ${row.name}`}
                    aria-pressed={chosen === i}
                    disabled={!onChoose}
                    onClick={() => onChoose?.(i)}
                  >
                    {row.name}
                  </button>
                ) : (
                  row.name
                )}
              </th>
              {row.cells.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {below ? <div className="l33-below">{below}</div> : null}
    </div>
  );
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A part of the caption as it is written on a table: "Judul (satuan), waktu" above, the source below. */
function written(part: Phrase, text: string, first: boolean): string {
  if (part === "unit") return first ? `(${text})` : ` (${text})`;
  if (part === "time") return first ? text : `, ${text}`;
  if (part === "source") return `Sumber: ${text}`;
  return capital(text);
}

/* ---------- Screen 1 ---------- */

function BridgeScene({ round, chosen, sent }: { readonly round: number; readonly chosen: number | null; readonly sent: boolean }) {
  if (!sent || chosen === null) {
    return <Strip art={<CrewArt />} words="Satu rombongan tukang siap berangkat. Cukup untuk satu kecamatan." />;
  }
  const current = bridgeCaseOf(round);
  const { bridge } = crewOutcome(current, chosen);
  const found = chosen === neediest(current);
  return (
    <div className="l33-pair">
      <figure>
        <BridgeArt bridge={bridge} crew mended={found} />
        <figcaption>Di {BRIDGE_PLACES[chosen]}</figcaption>
      </figure>
      {found ? null : (
        <figure>
          <BridgeArt bridge="snapping" crew={false} />
          <figcaption>Di kecamatan lain</figcaption>
        </figure>
      )}
    </div>
  );
}

/* ---------- Screen 2 ---------- */

/** A piece of the note: tap it or drag it to the table; there a tap or a drag takes it off again. */
function PhraseTile({
  text,
  words,
  onTable,
  onHover,
  onMove,
}: {
  readonly text: string;
  /** As it stands in the note, for its name. */
  readonly words: string;
  readonly onTable: boolean;
  readonly onHover: (over: boolean) => void;
  readonly onMove: () => void;
}) {
  const dragged = useRef(false);
  const overSheet = (event: Event, info: PanInfo) => {
    const stage = (event.target as Element).closest(".l33-stage");
    return dropTargetAt(stage?.querySelectorAll("[data-sheet]"), info) !== null;
  };
  return (
    <motion.button
      type="button"
      className={`l33-phrase ${onTable ? "l33-phrase--written" : ""}`}
      aria-label={onTable ? `Hapus dari tabel: ${words}` : `Tulis di tabel: ${words}`}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.05, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(!onTable && overSheet(event, info))}
      onDragEnd={(event, info) => {
        onHover(false);
        if (overSheet(event, info) !== onTable) onMove();
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onMove();
      }}
    >
      {text}
    </motion.button>
  );
}

const REQUESTS = ["mau ke tempat paling gelap", "mau membeli lampu pengganti", "mau menulis laporan bulanan"];

function LampScene({
  current,
  phrases,
  sent,
  onToggle,
}: {
  readonly current: LampCase;
  readonly phrases: readonly Phrase[];
  readonly sent: boolean;
  readonly onToggle: (phrase: Phrase) => void;
}) {
  const [over, setOver] = useState(false);
  const above = (["what", "unit", "time"] as const).filter((phrase) => phrases.includes(phrase));
  const under = (["source", "extra"] as const).filter((phrase) => phrases.includes(phrase));
  const onTable = (phrase: Phrase, first: boolean) => {
    const text = current.words[phrase];
    if (sent) return <span key={phrase}>{written(phrase, text, first)}</span>;
    return (
      <PhraseTile
        key={phrase}
        text={written(phrase, text, true)}
        words={text}
        onTable
        onHover={setOver}
        onMove={() => onToggle(phrase)}
      />
    );
  };
  const inNote = (phrase: Phrase) =>
    phrases.includes(phrase) || sent ? (
      <span className={phrases.includes(phrase) ? "l33-used" : ""}>{current.words[phrase]}</span>
    ) : (
      <PhraseTile
        text={current.words[phrase]}
        words={current.words[phrase]}
        onTable={false}
        onHover={setOver}
        onMove={() => onToggle(phrase)}
      />
    );
  return (
    <>
      <Readers
        readers={lampReadings(current, phrases).map(({ reader, right, label, why }, i) =>
          sent
            ? { name: reader, art: LAMP_ART[i][right ? "right" : "wrong"], label, why, wrong: !right }
            : { name: reader, art: LAMP_ART[i].waiting, why: REQUESTS[i], wrong: false }
        )}
      />
      <Sheet
        name="Tabelmu"
        columns={["Kecamatan", "Jumlah"]}
        rows={LAMP_PLACES.map((name, i) => ({ name, cells: [current.poles[i]] }))}
        over={over}
        heading={above.length > 0 ? above.map((phrase, i) => onTable(phrase, i === 0)) : null}
        below={under.length > 0 ? under.map((phrase) => onTable(phrase, true)) : null}
      />
      <Note title="Catatanmu">
        {inNote("time")}, keliling malam dengan orang {inNote("source")}. Yang kuhitung {inNote("what")}, {inNote("unit")}.
        Hari itu {inNote("extra")}.
      </Note>
    </>
  );
}

/* ---------- Screen 3 ---------- */

function CopyScene({
  round,
  replaced,
  sent,
  onReplace,
}: {
  readonly round: number;
  readonly replaced: readonly Part[];
  readonly sent: boolean;
  readonly onReplace: (part: Part) => void;
}) {
  const current = copyCaseOf(round);
  const mistakes = sent ? copyMistakes(current, replaced) : [];
  const partButton = (part: Part) => {
    const text = shownPart(current, part, replaced);
    const wrong = mistakes.some((mistake) => mistake.part === part);
    return (
      <button
        key={part}
        type="button"
        className={`l33-part ${replaced.includes(part) ? "l33-part--new" : ""} ${wrong ? "l33-here" : ""}`}
        aria-label={`Ganti ${text}`}
        disabled={sent}
        onClick={() => onReplace(part)}
      >
        {/* A tapped part comes back with its other text */}
        <span key={text}>{written(part, text, true)}</span>
      </button>
    );
  };
  let art: ReactNode = ENGINE_WAITS;
  let words = "Pemadam kebakaran menunggu tabelmu.";
  if (sent) {
    const first = mistakes[0]?.part;
    if (first === undefined) art = engineComes(round % COPY_ART.length === 0);
    else if (first === "time") art = FOLDER;
    else if (first === "source") art = NOBODY_KNOWS;
    else art = COPY_ART[round % COPY_ART.length][first];
    words = "Ini yang terjadi sesudah tabelmu dibaca.";
  }
  return (
    <>
      <Strip art={<Art key={String(sent)}>{art}</Art>} words={words} />
      <Sheet
        name="Tabel pemadam kebakaran"
        columns={["Kecamatan", "Jumlah"]}
        rows={COPY_PLACES.map((name, i) => ({ name, cells: [current.values[i]] }))}
        heading={(["what", "unit", "time"] as const).map(partButton)}
        below={partButton("source")}
      />
      <Note title="Catatan hitungan">{current.note}</Note>
    </>
  );
}

/* ---------- Screen 4 ---------- */

function TreeSheet({ current, asked }: { readonly current: TreeCase; readonly asked: readonly Question[] }) {
  const known = knownNeeds(current, asked);
  const line = (need: Need, first: boolean) => {
    const text = answerOf(current, need);
    return (
      <span key={need} className={asked.includes(need) && current.gaps.includes(need) ? "l33-answer" : ""}>
        {need === "column" ? text : written(need, text, first)}
      </span>
    );
  };
  const above = (["what", "unit", "time"] as const).filter((need) => known.includes(need));
  const under = (["column", "source"] as const).filter((need) => known.includes(need));
  const idle = idleAnswers(current, asked);
  const [planted, h] = treeTotals(current);
  return (
    <Sheet
      name="Tabel Pak Hendra"
      columns={["Jalan", "Ditanam", "H"]}
      rows={[
        ...current.rows.map((cells, i) => ({ name: STREETS[i], cells })),
        { name: "Semua", cells: [planted, h], total: true },
      ]}
      heading={above.length > 0 ? above.map((need, i) => line(need, i === 0)) : null}
      below={
        under.length + idle.length > 0 ? (
          <>
            {under.map((need) => line(need, true))}
            {idle.map((question) => (
              <span key={question} className="l33-answer">
                {capital(answerOf(current, question))}
              </span>
            ))}
          </>
        ) : null
      }
    />
  );
}

function AskScene({
  round,
  asked,
  onAsk,
}: {
  readonly round: number;
  readonly asked: readonly Question[];
  readonly onAsk: (question: Question) => void;
}) {
  return (
    <>
      <Strip
        art={<HendraArt answered={false} />}
        words={`Besok Pak Hendra pindah kantor. Ia masih sempat menjawab ${COUNT_WORDS[MOST_QUESTIONS].toLowerCase()} pertanyaan.`}
      />
      <TreeSheet current={treeCaseOf(round)} asked={[]} />
      <div className="l33-questions" role="group" aria-label="Pertanyaan untuk Pak Hendra">
        {questionsOf(round).map((question) => (
          <button
            key={question}
            type="button"
            className="l33-question"
            aria-pressed={asked.includes(question)}
            disabled={asked.length === MOST_QUESTIONS && !asked.includes(question)}
            onClick={() => onAsk(question)}
          >
            {QUESTION_WORDS[question]}
          </button>
        ))}
      </div>
    </>
  );
}

function LaterScene({ round, asked }: { readonly round: number; readonly asked: readonly Question[] }) {
  const current = treeCaseOf(round);
  const artOf = (need: Need, right: boolean) => {
    if (need !== "column") return NEED_ART[need][right ? "right" : "wrong"];
    return right ? GREEN_STREET : LETTER_ART[current.meaning];
  };
  return (
    <>
      <p className="l33-words">Setahun kemudian tiga orang membuka tabel itu.</p>
      <Readers
        readers={yearLater(current, asked).map(({ need, reader, right, label, why }) => ({
          name: reader,
          art: artOf(need, right),
          label,
          why,
          wrong: !right,
        }))}
      />
      <TreeSheet current={current} asked={asked} />
    </>
  );
}

/* ---------- Summary ---------- */

/** One table with its five kinds of information, each named beside it. */
function SummaryArt() {
  const names = [
    { name: "judul", y: 36, color: "#0073A8" },
    { name: "satuan", y: 60, color: "#0F766E" },
    { name: "waktu", y: 84, color: "#4C3EC4" },
    { name: "arti kolom", y: 148, color: "#B45309" },
    { name: "sumber", y: 172, color: "#C23B32" },
  ];
  return (
    <svg
      className="l33-summary-art"
      viewBox="0 0 440 200"
      role="img"
      aria-label="Tabel pohon peneduh dengan judul, satuan batang, waktu 5 Mei 2026, arti kolom H yaitu hilang, dan sumber Dinas Lingkungan Hidup."
    >
      <path d="M22 18h280v178H22Z" fill="#DCE5EE" />
      <path d="M14 10h280v178H14Z" fill="#FFFFFF" {...INK} />
      <path d="M28 94h252M28 118h252" fill="none" stroke="#B8C6D6" strokeWidth="1.4" />
      <g fontSize="16" fontWeight="700">
        <text x="28" y="41" fill="#0073A8">
          Pohon peneduh
        </text>
        <text x="28" y="65" fill="#0F766E">
          (batang)
        </text>
        <text x="116" y="65" fill="#4C3EC4">
          5 Mei 2026
        </text>
        <g fill="#0E1A2B" fontSize="15">
          <text x="28" y="111">
            Jalan Pasar
          </text>
          <text x="196" y="111" textAnchor="end">
            10
          </text>
          <text x="262" y="111" textAnchor="end">
            8
          </text>
          <text x="196" y="88" textAnchor="end">
            Ditanam
          </text>
          <text x="262" y="88" textAnchor="end">
            H
          </text>
        </g>
        <text x="28" y="153" fill="#B45309">
          H = hilang
        </text>
        <text x="28" y="177" fill="#C23B32" fontSize="15">
          Dinas Lingkungan Hidup
        </text>
        {names.map(({ name, y, color }) => (
          <text key={name} x="322" y={y + 5} fill={color} fontSize="17">
            {name}
          </text>
        ))}
      </g>
      {names.map(({ name, y, color }) => (
        <path key={name} d={`M300 ${y}h14`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      ))}
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was done on it, and how far it is. */
interface Work {
  readonly round: number;
  readonly place: number | null;
  readonly noteOpen: boolean;
  readonly phrases: readonly Phrase[];
  readonly replaced: readonly Part[];
  readonly asked: readonly Question[];
  readonly sent: boolean;
  /** Screen 4: a year after the answers. */
  readonly later: boolean;
}

const newWork = (round: number): Work => ({
  round,
  place: null,
  noteOpen: false,
  phrases: [],
  replaced: [],
  asked: [],
  sent: false,
  later: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_33_TOTAL_STEPS }, () => newWork(0));

const toggled = <T,>(list: readonly T[], item: T): readonly T[] =>
  list.includes(item) ? list.filter((one) => one !== item) : [...list, item];

export function Langkah33({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-3-3", LESSON_33_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(3, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, sent } = work;
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const show = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const send = () => show({ sent: true });
  const nextRound = () => show(newWork(round + 1));

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one) => newWork(one.round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string };
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Kirim tabelnya";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button once everything has happened. */
  const judge = (
    wrong: Outcome | null,
    retry: { readonly label: string; readonly go: () => void },
    right: Omit<IlaDockFeedback, "kind">
  ) => {
    if (wrong) {
      feedback = { kind: "wrong", label: wrong.label, whyText: wrong.why };
      primaryLabel = retry.label;
      onPrimary = retry.go;
      return;
    }
    feedback = { kind: "right", ...right };
    primaryLabel = "Lanjut";
    onPrimary = () => setStep(step + 1);
  };

  if (step === 0) {
    const current = bridgeCaseOf(round);
    const outcome = sent && work.place !== null ? crewOutcome(current, work.place) : null;
    const found = work.place === neediest(current);
    instruction = {
      task: "Kirim tukang ke kecamatan yang jembatannya paling parah.",
      how: "Tabel jembatan gantung ini dibuat petugas lapangan. Ketuk satu kecamatan, lalu kirim tukangnya.",
    };
    primaryLabel = "Kirim tukang";
    primaryDisabled = work.place === null;
    if (outcome) {
      hint = {
        explain: "Arti huruf ditentukan oleh pembuat tabel, jadi di tabel lain bisa berbeda. Ketuk “Catatan petugas” di bawah tabel untuk mencari artinya.",
        ask: "Huruf mana yang berarti paling parah, dan di kecamatan mana angkanya paling besar?",
      };
      judge(found ? null : outcome, { label: "Coba tabel lain", go: nextRound }, { label: outcome.label, whyText: outcome.why });
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Jembatan gantung">
        <BridgeScene round={round} chosen={work.place} sent={sent} />
        <Sheet
          name="Tabel jembatan gantung"
          columns={["Kecamatan", ...current.columns.map(({ letter }) => letter)]}
          rows={current.rows.map((cells, i) => ({ name: BRIDGE_PLACES[i], cells }))}
          chosen={work.place}
          here={outcome && !found ? work.place : null}
          onChoose={sent ? undefined : (next) => change({ place: next })}
        />
        <div className="l33-drawer">
          <button
            type="button"
            className="l33-note-button"
            aria-expanded={work.noteOpen}
            onClick={() => change({ noteOpen: !work.noteOpen })}
          >
            Catatan petugas
          </button>
          {work.noteOpen ? <Note title="Dari buku petugas">{current.note}</Note> : null}
        </div>
      </section>
    );
  } else if (step === 1) {
    const current = lampCaseOf(round);
    const guessing = lampReadings(current, work.phrases).filter(({ right }) => !right).length;
    const most = Math.max(...current.poles);
    instruction = {
      task: "Kirim tabel lampu jalanmu.",
      how: "Tiga orang memintanya. Tabelnya bisa ditulisi: ketuk atau seret kata dari catatanmu.",
    };
    if (sent) {
      hint = {
        explain: "Di bawah nama orang yang menebak terlihat apa yang belum ia ketahui. Cari kata yang menjawabnya di “Catatanmu”, lalu ketuk supaya tertulis di tabel.",
        ask: "Kalau kamu hanya menerima tabelnya, apa yang masih harus kamu tanyakan?",
      };
      judge(
        guessing > 0
          ? { label: `${COUNT_WORDS[guessing]} orang menebak sendiri.`, why: "Mereka hanya melihat tabelnya, bukan catatanmu." }
          : null,
        { label: "Perbaiki tabelmu", go: () => show({ sent: false }) },
        {
          label: "Tiga orang paham tanpa bertanya.",
          whyText: `Di ${LAMP_PLACES[current.poles.indexOf(most)]} ${most} tiang, tiap tiang ${LAMPS_PER_POLE} lampu, jadi ${most * LAMPS_PER_POLE} lampu. Semua itu terbaca dari tabelnya sendiri.`,
          term: {
            lead: "Tanggal yang kamu tulis tadi namanya",
            name: "referensi waktu",
            note: "Kapan keadaannya seperti itu, bukan kapan tabelnya diketik.",
          },
        }
      );
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Tabel lampu jalan">
        <LampScene
          current={current}
          phrases={work.phrases}
          sent={sent}
          onToggle={(phrase) => change({ phrases: toggled(work.phrases, phrase) })}
        />
      </section>
    );
  } else if (step === 2) {
    const current = copyCaseOf(round);
    instruction = {
      task: "Kirim tabel pemadam kebakaran.",
      how: "Berkas lama dipakai lagi dan angkanya sudah diganti. Keterangannya juga bisa diganti: ketuk saja.",
    };
    if (sent) {
      hint = {
        explain: "Keterangan lama yang lengkap belum tentu cocok dengan angka yang baru. Baca “Catatan hitungan”, lalu periksa judul, satuan, tahun, dan sumbernya satu per satu. Yang sudah cocok biarkan saja.",
        ask: "Bagian mana saja yang tidak cocok dengan catatannya?",
      };
      judge(
        copyOutcome(current, work.replaced),
        { label: "Coba tabel lain", go: nextRound },
        { label: current.right.label, whyText: current.right.why }
      );
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Tabel dari berkas lama">
        <CopyScene
          round={round}
          replaced={work.replaced}
          sent={sent}
          onReplace={(part) => change({ replaced: toggled(work.replaced, part) })}
        />
      </section>
    );
  } else {
    const current = treeCaseOf(round);
    instruction = {
      task: "Tanyai Pak Hendra sebelum ia pindah.",
      how: `Tabel pohonnya jadi milik kantormu. Pilih ${COUNT_WORDS[MOST_QUESTIONS].toLowerCase()} pertanyaan. Jawabannya ia tulis di tabel itu.`,
    };
    if (!sent) {
      primaryLabel = "Tanyakan";
      primaryDisabled = work.asked.length < MOST_QUESTIONS;
      screen = (
        <AskScene round={round} asked={work.asked} onAsk={(question) => change({ asked: toggled(work.asked, question) })} />
      );
    } else if (!work.later) {
      primaryLabel = "Lihat setahun lagi";
      onPrimary = () => show({ later: true });
      screen = (
        <>
          <Strip art={<HendraArt answered />} words="Pak Hendra menulis jawabannya di tabel, lalu menutup kardusnya." />
          <TreeSheet current={current} asked={work.asked} />
        </>
      );
    } else {
      hint = {
        explain: "Nanti orang hanya punya tabelnya, dan Pak Hendra tidak bisa ditanya lagi. Yang sudah tertulis di atas atau di bawah angkanya tidak perlu ditanyakan.",
        ask: "Jawaban dari pertanyaan ini menjelaskan angka di tabel, atau hal lain?",
      };
      judge(
        askingOutcome(current, work.asked),
        { label: "Terima tabel lain", go: nextRound },
        {
          label: "Tidak ada yang perlu menebak.",
          whyText: "Pak Hendra sudah jauh, tetapi tabelnya bisa menjawab sendiri.",
          term: {
            lead: "Data yang mudah dipahami pembacanya punya",
            name: "interpretabilitas",
            note: "Keterangan yang lebih lengkap ditulis di metadata.",
          },
        }
      );
      if (askingOutcome(current, work.asked) === null) {
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <LaterScene round={round} asked={work.asked} />;
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Tabel pohon">
        {screen}
      </section>
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="3.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_33_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      canGoBack={step > 0}
      onBack={() => setStep(step - 1)}
      feedback={feedback}
      hint={hint}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Keterangan Tabel"
          visual={<SummaryArt />}
          ruleText="Tulis judul, satuan, waktu, sumber, dan arti tiap kolom di tabelnya sendiri, lalu cocokkan dengan isinya."
          conceptNote={
            <>
              Data yang mudah dipahami pembacanya punya <strong>interpretabilitas</strong>. Lapisan berikutnya{" "}
              <strong>metadata</strong>: keterangan lebih lengkap yang menyertai data.
            </>
          }
          saveState={saveState}
          onRetrySave={() => {
            setSaveState("saving");
            save();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : (
        screen
      )}
    </IlaShell>
  );
}
