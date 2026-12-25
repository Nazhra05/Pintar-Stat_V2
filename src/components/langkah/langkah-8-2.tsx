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
  LESSON_82_TOTAL_STEPS,
  NO_PINS,
  NO_VERDICTS,
  VERDICTS,
  VERDICT_NAMES,
  fileCaseOf,
  fileResults,
  filesOutcome,
  guideCaseOf,
  guideOutcome,
  pinPhoto,
  sheetCaseOf,
  sheetOutcome,
  toggle,
  type DataFile,
  type FileArt,
  type FileResult,
  type GuideCase,
  type GuideScene,
  type Outcome,
  type PhotoArt,
  type Pins,
  type Place,
  type PlaceArt,
  type SheetScene,
  type Verdicts,
  type WifiPoint,
} from "@/domain/learning/kelas-8-2";
import "./langkah-8-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const LETTERS = { stroke: "none", fill: "#0E1A2B", fontWeight: 700, textAnchor: "middle" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l82-art ${className}`} viewBox={box} aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

function At({ x, y, size = 1, children }: { readonly x: number; readonly y: number; readonly size?: number; readonly children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>{children}</g>;
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- People, standing on (0, 0) ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

function Person({ seed, x, y, size = 1, mood, children }: {
  readonly seed: number;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly mood?: "glad" | "sad";
  /** What this person holds or wears, in front of them. */
  readonly children?: ReactNode;
}) {
  const covered = seed % 3 === 1;
  return (
    <At x={x} y={y} size={size}>
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {covered ? null : <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill="#2B2118" />}
      {mood ? (
        <path
          d={mood === "glad" ? "M-1.6 0c.8 1.3 2.4 1.3 3.2 0" : "M-1.6 1c.8-1.2 2.4-1.2 3.2 0"}
          transform={`translate(0 ${covered ? -20 : -18.8})`}
          fill="none"
          strokeWidth=".9"
        />
      ) : null}
      {children}
    </At>
  );
}

const PHONE = <path d="M2-13h6v9H2Z" fill="#009FE3" />;
const CLIPBOARD = <path d="M1-13h9v11H1ZM3-10h5M3-7h5" fill="#FFFFFF" strokeWidth=".9" />;
const GROUND = <path d="M2 96 130 52l128 44-128 42Z" fill="#BFE9DE" />;

/* ---------- Animals and things that come back ---------- */

const GOAT = (
  <>
    <path d="M-12 0v-8M-7 0v-8M5 0v-8M10 0v-8" strokeWidth="2.4" />
    <path d="M-14-16c0-5 24-5 26 0v7c-4 3-22 3-26 0Z" fill="#FFFFFF" />
    <path d="M-14-15l-4-4" strokeWidth="2.4" />
    <path d="M9-15l3-11c1-4 9-3 10 0l2 6c-1 3-6 4-8 2l-2 6Z" fill="#FFFFFF" />
    <path d="M13-27c-1-5 1-8 4-8M17-27c0-4 2-7 5-6" fill="none" strokeWidth="2" stroke="#7A4E22" />
    <path d="M18-23h.1M20-17v4" fill="none" strokeWidth="1.8" />
  </>
);

const HEN = (
  <>
    <path d="M-13-10c-4-6-3-9-5-13 6 1 8 5 12 6 5 1 6-8 11-8 6 0 6 5 5 9-1 10-6 14-13 14-5 0-9-3-10-8Z" fill="#FFFFFF" />
    <path d="M2-25c0-4 3-4 3-1 1-4 5-3 3 1Z" fill="#FF7970" />
    <path d="M10-21l5 2-5 2ZM-5-11c3 4 7 3 9 0" fill="#FFC857" />
    <path d="M6-21h.1" strokeWidth="1.8" />
  </>
);

const CAT = (
  <>
    <path d="M-9 0c-1-10 2-14 9-14s10 4 9 14Z" fill="#F59E0B" />
    <path d="M9-2c8 1 9-6 5-10" fill="none" strokeWidth="3" />
    <path d="M-8-14v-13l5 4h6l5-4v13c-3 5-13 5-16 0Z" fill="#F59E0B" />
    <path d="M-3.5-18h.1M3.5-18h.1M-2-14.5c1 1.4 3 1.4 4 0M-7-15h-5M7-15h5" fill="none" strokeWidth="1.4" />
    <path d="M0-26-8-31v9ZM0-26l8-5v9Z" fill="#FF7970" />
  </>
);

const FAX = (
  <>
    <path d="M-28-4 0 8l28-12v-14L0-30l-28 12Z" fill="#DCE5EE" />
    <path d="M-28-18 0-6l28-12M0-6V8" fill="none" />
    <text transform="matrix(1 .43 0 1 -14 0)" fontSize="9" {...LETTERS}>FAKS</text>
    <path d="M7-3h.1M13-5.6h.1M19-8.2h.1M7 1.4h.1M13-1.2h.1M19-3.8h.1" strokeWidth="2.8" />
    <path d="M-20-20c6-5 34-5 40 0-4 5-36 5-40 0Z" fill="#FFC857" />
    <path d="M-20-20l-4-3M20-20l5-2M-12-18l-6 4M12-18l5 4" stroke="#D99A2B" strokeWidth="1.8" />
    <At x={0} y={-20} size={1.1}>{HEN}</At>
  </>
);

const TYPEWRITER = (
  <>
    <path d="M-10-20v-20M2-20v-26M13-20v-17" stroke="#0F766E" strokeWidth="2.4" />
    <path d="M-10-28c-5 0-7-3-7-6 4 0 7 2 7 6ZM2-32c5 0 8-3 8-7-5 0-8 3-8 7Z" fill="#36B9A0" />
    {[[-10, -42, "#FF7970"], [2, -49, "#FFC857"], [13, -39, "#C7C0FA"]].map(([x, y, fill]) => (
      <At key={x} x={Number(x)} y={Number(y)}>
        <path d="M0 0c-3-7 3-7 0 0 7-3 7 3 0 0 3 7-3 7 0 0-7 3-7-3 0 0Z" fill={String(fill)} strokeWidth="1" transform="scale(1.7)" />
        <circle r="2" fill="#FFFFFF" />
      </At>
    ))}
    <path d="M-22-20h44v8h-44Z" fill="#7A4E22" />
    <path d="M-26-17h4M22-17h5" strokeWidth="3" />
    <path d="M-24-12h48l6 14h-60Z" fill="#0073A8" />
    <path d="M-18-7h.1M-9-7h.1M0-7h.1M9-7h.1M18-7h.1M-21-2h.1M-11-2h.1M0-2h.1M11-2h.1M21-2h.1" stroke="#FFFFFF" strokeWidth="3.4" />
  </>
);

const PADLOCK = (
  <>
    <path d="M-4-6v-4c0-6 8-6 8 0v4" fill="none" strokeWidth="2" />
    <path d="M-6-6H6V4H-6Z" fill="#FFC857" />
    <path d="M0-2v2.5" strokeWidth="1.8" />
  </>
);

const DURIAN = (
  <>
    <path d="M0-17l3 3 5-1v5l4 3-4 3 1 5-5 0-4 3-4-3-5 0 1-5-4-3 4-3v-5l5 1Z" fill="#8FB339" />
    <path d="M0-17v-4M-4-9h.1M3-10h.1M0-4h.1" strokeWidth="1.9" />
  </>
);

const DRUM = (
  <>
    <path d="M-12-12V0c0 6 24 6 24 0v-12Z" fill="#FF7970" />
    <ellipse cy="-12" rx="12" ry="4.6" fill="#FFFFFF" />
    <path d="M-12-6l6 9 6-8 6 8 6-9" fill="none" stroke="#FFFFFF" />
    <path d="M-4-13l-10-9M4-13l9-10" strokeWidth="2" stroke="#7A4E22" />
  </>
);

const BIKE = (
  <>
    <circle cx="-10" cy="-5" r="5" fill="#4A5B70" />
    <circle cx="11" cy="-5" r="5" fill="#4A5B70" />
    <path d="M-10-6l3-8h11l3-6h4l2 13H-3Z" fill="#FF7970" />
    <path d="M-9-15h11M6-21l-4-2" strokeWidth="2.6" />
    {[[-13, -13, 4], [-4, -4, 4.6], [3, -2, 3.4], [15, -13, 3.4], [9, -16, 2.6]].map(([cx, cy, r]) => (
      <circle key={cx} cx={cx} cy={cy} r={r} fill="#FFFFFF" strokeWidth=".9" />
    ))}
  </>
);

/** What stands in front of a place, on (0, 0). */
const PLACE_ART: Readonly<Record<PlaceArt, ReactNode>> = {
  book: (
    <>
      <path d="M-13 0v-15c5-3 9-2 13 1 4-3 8-4 13-1V0C8-2 4-2 0 1-4-2-8-2-13 0Z" fill="#FFFFFF" />
      <path d="M0-14V1M-9-10h5M-9-6h5M4-10h5M4-6h5" />
    </>
  ),
  cup: (
    <>
      <path d="M8-9c8-2 7 7-1 6" fill="none" strokeWidth="2" />
      <path d="M-9-12H9C9-3 6 1 0 1s-9-4-9-13Z" fill="#009FE3" />
      <path d="M-4-16c-3-3 3-4 0-8M3-16c-3-3 3-4 0-8" fill="none" stroke="#7B8CA0" strokeWidth="1.6" />
    </>
  ),
  bike: BIKE,
  log: (
    <>
      <path d="M-11-26H11M-9-26V1M9-26V1" strokeWidth="2.6" stroke="#7A4E22" />
      <path d="M0-26v5" />
      <path d="M-4-21h8v15h-8Z" fill="#D9A05B" />
      <path d="M0-17v8" strokeWidth="2.4" />
    </>
  ),
  bus: (
    <>
      <path d="M-15-2v-14c0-2 1-3 3-3h21l6 9v8Z" fill="#36B9A0" />
      <path d="M-12-16h7v6h-7ZM-3-16h7v6h-7Z" fill="#E6F6FE" />
      <circle cx="-8" cy="-1" r="3.6" fill="#0E1A2B" />
      <circle cx="8" cy="-1" r="3.6" fill="#0E1A2B" />
    </>
  ),
  wrench: (
    <>
      <circle cx="-5" cy="-7" r="8.5" fill="#4A5B70" />
      <circle cx="-5" cy="-7" r="3.6" fill="#DCE5EE" />
      <path d="M5 0l6-13c-3-4-1-8 3-9l-1 5 3 1 3-4c2 4-1 8-4 8L9 2Z" fill="#DCE5EE" />
    </>
  ),
  flag: (
    <>
      <path d="M-5 1v-29" strokeWidth="2.2" />
      <path d="M-5-28H11v6H-5Z" fill="#FF7970" />
      <path d="M-5-22H11v6H-5Z" fill="#FFFFFF" />
    </>
  ),
  scissors: (
    <>
      <path d="M-4-5 9-24M4-5-9-24" strokeWidth="2.6" />
      <circle cx="-6" cy="-3" r="4" fill="#FF7970" />
      <circle cx="6" cy="-3" r="4" fill="#FF7970" />
    </>
  ),
  bowl: (
    <>
      <path d="M-13-10h26c0 7-5 11-13 11s-13-4-13-11Z" fill="#FFFFFF" />
      <path d="M-13-10c5-4 21-4 26 0-5 3-21 3-26 0Z" fill="#FFC857" />
      <path d="M-5-15c-3-3 3-4 0-8M4-15c-3-3 3-4 0-8" fill="none" stroke="#7B8CA0" strokeWidth="1.6" />
    </>
  ),
  goat: <At x={-5} y={0} size={0.85}>{GOAT}</At>,
  cross: (
    <>
      <path d="M-11-22h22V0h-22Z" fill="#FFFFFF" />
      <path d="M-3-19h6v5h5v6H3v5h-6v-5h-5v-6h5Z" fill="#FF7970" />
    </>
  ),
  bottle: (
    <>
      <path d="M-11 1v-12l3-4v-5h4v5l3 4V1Z" fill="#F59E0B" />
      <path d="M2 1v-12l3-4v-5h4v5l3 4V1Z" fill="#8FB339" />
      <path d="M-11-8H-1v5h-10ZM2-8h10v5H2Z" fill="#FFFFFF" />
    </>
  ),
  durian: (
    <>
      <At x={-8} y={0} size={0.8}>{DURIAN}</At>
      <At x={9} y={0} size={0.8}>{DURIAN}</At>
      <At x={1} y={-9} size={0.8}>{DURIAN}</At>
    </>
  ),
  letter: (
    <>
      <path d="M-14-18h28V0h-28Z" fill="#FFFFFF" />
      <path d="M-14-18 0-7l14-11" fill="none" />
      <path d="M0-5h.1" stroke="#FF7970" strokeWidth="4.4" />
    </>
  ),
  basket: (
    <>
      <circle cx="-6" cy="-13" r="5" fill="#FF7970" />
      <circle cx="5" cy="-13" r="5" fill="#FFC857" />
      <circle cx="-1" cy="-17" r="5" fill="#8FB339" />
      <path d="M-14-11h28L10 1h-20Z" fill="#D9A05B" />
      <path d="M-11-6h23M-6-11l1 12M5-11 4 1" stroke="#7A4E22" />
    </>
  ),
  ball: (
    <>
      <circle cy="-9" r="10" fill="#FFFFFF" />
      <path d="M0-19c-4 6-4 14 0 20M-10-10c7-3 13-3 20 0" fill="none" />
      <path d="M-3-12h6l2 5-5 4-5-4Z" fill="#0E1A2B" />
    </>
  ),
  bread: (
    <>
      <path d="M-14 0v-9c-4-9 32-9 28 0v9Z" fill="#D9A05B" />
      <path d="M-7-13l3 6M0-14l3 6M7-13l3 6" stroke="#7A4E22" strokeWidth="1.8" />
    </>
  ),
  drum: DRUM,
};

/** A house in two tones that stands on (0, 0). */
function House({ wall, children }: { readonly wall: string; readonly children?: ReactNode }) {
  return (
    <>
      <path d="M-30-2 0 12v-33l-30-14Z" fill={wall} />
      <path d="M30-2 0 12v-33l30-14Z" fill={wall} />
      <path d="M30-2 0 12v-33l30-14Z" fill="#0E1A2B" fillOpacity=".12" stroke="none" />
      <path d="M8 8.3 19 3v-19L8-10.6Z" fill="#7A4E22" />
      <path d="M-23-9l12 6v-12l-12-6Z" fill="#E6F6FE" />
      <path d="M-35-35 0-18V-54Z" fill="#FF7970" />
      <path d="M35-35 0-18V-54Z" fill="#D9584F" />
      {children}
    </>
  );
}

function PlacePicture({ place: { wall, art }, number }: { readonly place: Place; readonly number?: number }) {
  return (
    <>
      <At x={44} y={68}><House wall={wall} /></At>
      <At x={88} y={82}>{PLACE_ART[art]}</At>
      {number === undefined ? null : (
        <>
          <path d="M14 88V68" strokeWidth="2.4" />
          <circle cx="14" cy="62" r="10.5" fill="#0073A8" />
          <text x="14" y="67" fontSize="14" {...LETTERS} fill="#FFFFFF">{number}</text>
        </>
      )}
    </>
  );
}

/* ---------- Screen 1: what comes of the sheet ---------- */

const WIFI = <path d="M0 0h.1M-6-6c4-4 8-4 12 0M-11-11c7-7 15-7 22 0" fill="none" stroke="#009FE3" strokeWidth="3" />;

/** A low table with open books; the pupils sit behind it. */
function Homework({ wet = false }: { readonly wet?: boolean }) {
  return (
    <>
      <Person seed={0} x={-17} y={2} size={1.5} mood={wet ? "sad" : "glad"} />
      <Person seed={4} x={17} y={2} size={1.5} mood={wet ? "sad" : "glad"} />
      <path d="M-36 0v12M36 0v12M0 14v10" strokeWidth="2.6" />
      <path d="M-40 0 0-13 40 0 0 15Z" fill="#D9A05B" />
      {[-17, 17].map((x) => (
        <At key={x} x={x} y={0}>
          <path d="M-10 0 0-4l10 4L0 5Z" fill={wet ? "#BAE6FD" : "#FFFFFF"} />
          <path d="M0-4v9" />
          {wet ? <path d="M-8 5v5M-3 7v7M4 7v5M9 5v7" stroke="#009FE3" strokeWidth="2.2" /> : null}
        </At>
      ))}
    </>
  );
}

const PEG = <path d="M-1.3-20.5h2.6v7.5h-2.6Z" fill="#FFC857" strokeWidth=".8" />;

const SHEET_SCENES: Readonly<Record<SheetScene | "calm", ReactNode>> = {
  wet: (
    <>
      {GROUND}
      <At x={52} y={92} size={1.15}><House wall="#FFE9C7" /></At>
      <At x={104} y={116} size={1.35}>{BIKE}</At>
      <Person seed={3} x={140} y={98} size={1.6}><path d="M5-10l10-6" strokeWidth="3" /></Person>
      <path d="M104 126c30 8 48-6 36-22" fill="none" stroke="#0F766E" strokeWidth="2.6" />
      <At x={206} y={100}><Homework wet /></At>
      <g className="l82-splash" fill="none" stroke="#009FE3" strokeWidth="3.2">
        <path d="M164 71c10-14 26-20 40-12M164 73c12-8 28-8 40 6M166 76c12-3 20 2 26 12" />
        <path d="M212 48v.1M222 58v.1M214 72v.1M230 74v.1M198 46v.1" strokeWidth="5" />
      </g>
    </>
  ),
  goat: (
    <>
      {GROUND}
      <At x={56} y={92} size={1.15}><House wall="#C7C0FA" /></At>
      <path d="M92 118V98M112 124v-20M88 106l30 8M88 114l30 8" stroke="#7A4E22" strokeWidth="3" />
      <At x={142} y={122} size={1.7}>{GOAT}</At>
      <g className="l82-arrives">
        <path d="M170 90l18-4 5 14-17 5-3-5 3-2-5-3Z" fill="#FFFFFF" />
        <path d="M178 92l8-2M179 97l9-2" />
        <path d="M168 112l4-2 1 4ZM184 116l5 1-3 3ZM196 108l4 2-4 2Z" fill="#FFFFFF" />
      </g>
      <Person seed={0} x={214} y={112} size={1.8} mood="sad" />
      <Person seed={1} x={238} y={102} size={1.6} mood="sad" />
    </>
  ),
  durian: (
    <>
      {GROUND}
      <At x={52} y={90} size={1.15}><House wall="#BFE9DE" /></At>
      {[[96, 118], [118, 122], [140, 118], [107, 104], [129, 106], [118, 90]].map(([x, y]) => (
        <At key={`${x} ${y}`} x={x} y={y}>{DURIAN}</At>
      ))}
      <path d="M104 74c-5-6 5-8 0-15M120 70c-5-6 5-8 0-15M136 76c-5-6 5-8 0-15" fill="none" stroke="#8FB339" strokeWidth="2.4" className="l82-arrives" />
      <Person seed={2} x={174} y={112} size={1.9}>{PEG}</Person>
      <Person seed={4} x={204} y={108} size={1.9}>{PEG}</Person>
      <Person seed={1} x={232} y={102} size={1.9}>{PEG}</Person>
    </>
  ),
  drum: (
    <>
      {GROUND}
      <At x={50} y={90} size={1.15}><House wall="#BAE6FD" /></At>
      <Person seed={2} x={108} y={108} size={1.8} mood="glad" />
      <At x={110} y={120} size={1.5}>{DRUM}</At>
      <path d="M140 78c7 8 7 20 0 28M150 70c11 13 11 31 0 44M160 62c15 17 15 43 0 60" fill="none" stroke="#FF7970" strokeWidth="3" className="l82-arrives" />
      {[[0, 192], [3, 226]].map(([seed, x]) => (
        <Person key={x} seed={seed} x={x} y={106} size={1.9} mood="sad">
          <path d="M-5-10l-3-9 3-2M5-10l3-9-3-2" fill="none" strokeWidth="2.2" />
        </Person>
      ))}
      <path d="M182 122v10M238 122v10" strokeWidth="2.6" />
      <path d="M172 112h76v11h-76Z" fill="#D9A05B" />
      <path d="M180 94h26l-2 18h-22ZM214 94h26l-2 18h-22Z" fill="#7B8CA0" />
    </>
  ),
  fishing: (
    <>
      <path d="M2 84 130 44l128 42-128 48Z" fill="#BAE6FD" />
      <path d="M150 78c5-3 9 3 14 0M196 92c5-3 9 3 14 0M156 112c5-3 9 3 14 0" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
      <path d="M22 86l72-24 34 12-74 26Z" fill="#D9A05B" />
      <path d="M22 86l32 14v7L22 93ZM54 100l74-26v7l-74 26Z" fill="#B87F42" />
      <Person seed={2} x={98} y={78} size={2.1} mood="glad">
        <path d="M4-21h3v7H4Z" fill="#009FE3" />
        <path d="M5-9l10-3" strokeWidth="2.4" />
      </Person>
      <path d="M128 54 196 18" strokeWidth="2.6" stroke="#7A4E22" />
      <path d="M196 18v44" />
      <g className="l82-arrives">
        <path d="M186 72c0-9 20-9 20 0 0 7-20 7-20 0Z" fill="#FFC857" transform="rotate(-70 196 72)" />
        <path d="M190 82l-6 8h13Z" fill="#FFC857" />
        <path d="M197 64h.1" strokeWidth="2.4" />
      </g>
      <path d="M124 26c2-3 4-3 5 0M133 20c3-5 8-4 9 1" fill="none" strokeWidth="2.2" stroke="#F59E0B" />
    </>
  ),
  night: (
    <>
      <path d="M2 14c0-6 4-10 10-10h236c6 0 10 4 10 10v112c0 6-4 10-10 10H12c-6 0-10-4-10-10Z" fill="#1E3350" />
      <path d="M12 100 130 62l118 38-118 34Z" fill="#2F4B6E" />
      <path d="M222 16c-10 4-10 20 2 24-16 4-26-18-2-24Z" fill="#FFC857" />
      <At x={62} y={96} size={1.2}><House wall="#7B8CA0" /></At>
      {[[0, 124, 112], [4, 164, 116], [1, 204, 108]].map(([seed, x, y]) => (
        <g key={x}>
          <circle cx={x + 8} cy={y - 16} r="17" fill="#FFE08A" fillOpacity=".3" stroke="none" />
          <Person seed={seed} x={x} y={y} size={1.8} mood="sad"><path d="M2-13h6v9H2Z" fill="#FFE08A" /></Person>
        </g>
      ))}
      <g stroke="#FFFFFF" className="l82-buzz">
        {[[112, 56], [146, 42], [180, 58], [222, 66], [160, 70]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y}l5 3M${x + 1} ${y - 1}c0-5 4-5 4 1M${x + 3} ${y}c2-5 6-3 3 2`} fill="none" strokeWidth="1.5" />
        ))}
      </g>
    </>
  ),
  queue: (
    <>
      {GROUND}
      <circle cx="226" cy="24" r="12" fill="#FFC857" />
      <path d="M226 6V2M206 24h-4M250 24h-4M212 10l-3-3M240 38l3 3M240 10l3-3" stroke="#F59E0B" strokeWidth="2.4" />
      <At x={62} y={96} size={1.4}>
        <House wall="#BAE6FD"><At x={13.5} y={-2} size={0.8}>{PADLOCK}</At></House>
      </At>
      <g className="l82-arrives">
        {[2, 1, 4, 0, 3].map((seed, i) => (
          <Person key={seed} seed={seed} x={116 + i * 27} y={118 - i * 4} size={1.7} mood="sad" />
        ))}
      </g>
      <path d="M124 122h14v6h-14Z" fill="#6758E8" />
    </>
  ),
  technician: (
    <>
      {GROUND}
      <At x={78} y={96} size={1.45}><House wall="#FFE9C7" /></At>
      <path d="M112 128 128 36M126 128l16-92M115 112h14M118 96h14M120 80h14M123 64h14M126 48h14" stroke="#7A4E22" strokeWidth="2.8" fill="none" />
      <Person seed={3} x={132} y={64} size={1.7}><path d="M-5.6-22c0-8 11.2-8 11.2 0Z" fill="#FFC857" /></Person>
      <g className="l82-arrives">
        <path d="M150 34h34l6 12h-46Z" fill="#FFFFFF" />
        <path d="M156 34V18M178 34V18M152 40h.1M159 40h.1M166 40h8" strokeWidth="2.6" fill="none" />
        <path d="M152 46c-8 18 10 20 2 36M166 46c-6 14 8 18 0 30M182 46c10 16-6 22 4 38" fill="none" stroke="#FF7970" strokeWidth="2.4" />
      </g>
      <Person seed={0} x={204} y={112} size={1.8} mood="sad">{PHONE}</Person>
      <Person seed={1} x={232} y={102} size={1.7} mood="sad">{PHONE}</Person>
    </>
  ),
  roof: (
    <>
      {GROUND}
      <path d="M66 100 130 124V72L66 50Z" fill="#FFE9C7" />
      <path d="M194 100l-64 24V72l64-22Z" fill="#F0C48A" />
      <path d="M58 48 130 74l72-26-72-24Z" fill="#FF7970" />
      <path d="M58 48v5l72 26v-5ZM202 48v5l-72 26v-5Z" fill="#D9584F" />
      <path d="M78 72l18 7v16l-18-7ZM146 82l16-6v36l-16 6Z" fill="#E6F6FE" />
      <g className="l82-arrives">
        {[[0, 92, 54], [1, 126, 48], [4, 132, 68], [3, 166, 54]].map(([seed, x, y]) => (
          <Person key={seed} seed={seed} x={x} y={y} size={1.4} mood="sad">
            <path d="M5-10l5-13" strokeWidth="2.4" />
            <path d="M7-31h6v9H7Z" fill="#009FE3" />
          </Person>
        ))}
      </g>
      <path d="M210 124l-22-70M224 120l-22-70M206 110l13-4M201 96l13-4M197 82l13-4M192 68l13-4" stroke="#7A4E22" strokeWidth="2.6" fill="none" />
    </>
  ),
  calm: (
    <>
      {GROUND}
      <At x={64} y={98} size={1.25}><House wall="#BAE6FD" /></At>
      <g className="l82-arrives"><At x={64} y={24} size={1.1}>{WIFI}</At></g>
      <Person seed={1} x={120} y={118} size={1.8} mood="glad">{PHONE}</Person>
      <At x={196} y={98}><Homework /></At>
    </>
  ),
};

function Happening({ amiss, children }: { readonly amiss: boolean; readonly children: ReactNode }) {
  return (
    <div className={`l82-happening ${amiss ? "l82-here" : ""}`}>
      <Art box="0 0 260 140">{children}</Art>
    </div>
  );
}

/* ---------- Screen 1 ---------- */

const PAST_YEARS = [2024, 2025];
const THIS_YEAR = 2026;
const INITIALS = <path d="M4 22C8 2 16 2 14 16s-8 8-2 0 10-14 12-4-6 12 0 4 8-8 10 0 6 2 14-6" fill="none" stroke="#0073A8" strokeWidth="2.4" />;

function Sheet({ points, marked, signed, onToggle }: {
  readonly points: readonly WifiPoint[];
  readonly marked: readonly number[];
  readonly signed: boolean;
  readonly onToggle: (row: number) => void;
}) {
  return (
    <section className="l82-sheet" aria-label="Lembar reviu tahunan">
      <h2>Reviu tahunan titik wifi, Januari {THIS_YEAR}</h2>
      <ol>
        {points.map(({ listed }, row) => (
          <li key={listed.name} className={marked.includes(row) ? "l82-marked" : ""}>
            <Art box="4 10 102 82"><PlacePicture place={listed} /></Art>
            <p>
              <strong>{row + 1}. {listed.name}</strong>
              <span>Penjaga {listed.keeper}</span>
              <span>Nyala {listed.hours}</span>
            </p>
            <button
              type="button"
              className="l82-button"
              aria-label={`Tidak cocok: ${listed.name}`}
              aria-pressed={marked.includes(row)}
              disabled={signed}
              onClick={() => onToggle(row)}
            >
              Tidak cocok
            </button>
          </li>
        ))}
      </ol>
      <dl>
        {[...PAST_YEARS, THIS_YEAR].map((year) => (
          <div key={year}>
            <dt>Paraf {year}</dt>
            <dd className={year === THIS_YEAR ? "l82-arrives" : ""} key={String(signed)}>
              {year < THIS_YEAR || signed ? <Art box="0 0 52 28">{INITIALS}</Art> : null}
              <span className="ila-sr-only">{year < THIS_YEAR || signed ? "sudah diparaf" : "masih kosong"}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Town({ points }: { readonly points: readonly WifiPoint[] }) {
  const [visited, setVisited] = useState<number | null>(null);
  const point = visited === null ? null : points[visited];
  return (
    <div className="l82-town">
      <div className="l82-map" role="group" aria-label="Kota hari ini">
        {points.map(({ today, listed }, at) => (
          <button
            key={listed.name}
            type="button"
            aria-label={`Datangi titik ${at + 1}`}
            aria-pressed={visited === at}
            onClick={() => setVisited(visited === at ? null : at)}
          >
            <Art box="0 8 110 90"><PlacePicture place={today} number={at + 1} /></Art>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {point && visited !== null ? (
          <figure key={visited} className="l82-visit l82-arrives">
            <Art box="0 8 128 90">
              <PlacePicture place={point.today} number={visited + 1} />
              <Person seed={visited * 3 + (/^(Bu|Uni) /.test(point.today.keeper) ? 1 : 0)} x={112} y={96} size={1.5} mood="glad" />
            </Art>
            <figcaption>
              <strong>{point.today.name}</strong>
              <span>“Saya {point.today.keeper}, saya yang menjaga wifi di sini.”</span>
              <span>Di pintu tertulis: wifi nyala {point.today.hours}.</span>
              <span>{point.remark}</span>
            </figcaption>
          </figure>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- Screen 2: photos of today ---------- */

const wall = (fill: string, floor: string) => (
  <g stroke="none">
    <path d="M0 0h120v84H0Z" fill={fill} />
    <path d="M0 62h120v22H0Z" fill={floor} />
  </g>
);
const INDOORS = wall("#FFE9C7", "#D9A05B");
const OUTDOORS = wall("#E6F6FE", "#BFE9DE");

const PHOTOS: Readonly<Record<PhotoArt, ReactNode>> = {
  phones: (
    <>
      {INDOORS}
      <path d="M10 66V38c0-6 100-6 100 0v28Z" fill="#6758E8" />
      {[[3, 26], [1, 49], [0, 72], [2, 95]].map(([seed, x], i) => (
        <Person key={x} seed={seed} x={x} y={72} size={i === 2 ? 1.45 : 1.8}>
          <path d="M-3.5-13h7v10h-7Z" fill="#009FE3" />
          <path d="M-1.5-10.5h3" stroke="#FFFFFF" />
        </Person>
      ))}
    </>
  ),
  gate: (
    <>
      {OUTDOORS}
      <path d="M44 84l10-22h12l10 22Z" fill="#DCE5EE" />
      <path d="M16 80V26h10v54ZM94 80V26h10v54Z" fill="#FF7970" />
      <path d="M8 28 60 4l52 24Z" fill="#FFC857" />
      <path d="M12 28h96v17H12Z" fill="#FFFFFF" />
      <text x="60" y="40.5" fontSize="11" {...LETTERS}>NAGARI BARU</text>
      <text x="60" y="24" fontSize="10" {...LETTERS}>2024</text>
      <path d="M26 62c20 8 48 8 68 0" fill="none" stroke="#C23B32" strokeWidth="3" />
      <path d="M60 68c-12-8-12 8 0 0 12-8 12 8 0 0Z" fill="#C23B32" />
    </>
  ),
  fax: (
    <>
      {INDOORS}
      <path d="M8 62h104v7H8ZM16 69v15M104 69v15" fill="#B87F42" strokeWidth="2" />
      <At x={56} y={56} size={1.05}>{FAX}</At>
      <path d="M96 62c-6 0-6-10 0-10s6 10 0 10Z" fill="#FFFFFF" />
      <path d="M20 62c-5 0-5-9 0-9s5 9 0 9Z" fill="#FFFFFF" />
    </>
  ),
  sandals: (
    <>
      <path d="M0 0h120v84H0Z" fill="#BFE9DE" stroke="none" />
      <path d="M0 44h120v40H0Z" fill="#F0C48A" stroke="none" />
      <path d="M38 44V4h44v40Z" fill="#7A4E22" />
      <path d="M43 8h15v32H43ZM62 8h15v32H62Z" fill="#B87F42" />
      <path d="M30 46h60l6 8H24Z" fill="#009FE3" />
      {[[14, 66, "#FF7970"], [38, 72, "#6758E8"], [62, 66, "#36B9A0"], [86, 72, "#FFC857"], [106, 64, "#FF7970"]].map(([x, y, fill]) => (
        <g key={x}>
          {[-5, 5].map((side) => (
            <g key={side}>
              <ellipse cx={Number(x) + side} cy={Number(y)} rx="4" ry="7.5" fill={String(fill)} />
              <path d={`M${Number(x) + side - 3.5} ${Number(y)}l3.5-4 3.5 4`} fill="none" strokeWidth="1.6" />
            </g>
          ))}
        </g>
      ))}
    </>
  ),
  locked: (
    <>
      {OUTDOORS}
      <path d="M20 72V34h62v38Z" fill="#FFC4BF" />
      <path d="M12 36 51 8l39 28Z" fill="#4A5B70" />
      <path d="M42 72V44h18v28Z" fill="#7A4E22" />
      <At x={51} y={60} size={1.1}>{PADLOCK}</At>
      <path d="M26 44h11v11H26ZM65 44h11v11H65Z" fill="#7B8CA0" />
      <path d="M26 44l11 11M37 44 26 55M65 44l11 11M76 44 65 55" />
      <path d="M94 76V40M116 76V40M94 43h22" strokeWidth="2" />
      <path d="M98 43h7v13h-7ZM108 43h6v9h-6Z" fill="#009FE3" />
    </>
  ),
  kitchen: (
    <>
      {INDOORS}
      <path d="M4 6h58v46H4Z" fill="#FFFFFF" />
      <Person seed={1} x={26} y={54} size={1.7} mood="glad" />
      <path d="M38 40h20v12H38Z" fill="#7B8CA0" />
      <path d="M36 40h24M44 34c-3-4 3-5 0-9M52 34c-3-4 3-5 0-9" fill="none" strokeWidth="1.8" />
      <path d="M0 52h68v10H0Z" fill="#B87F42" />
      {[72, 91, 109].map((x, i) => (
        <Person key={x} seed={3} x={x} y={78 - i * 3} size={1.6}>
          <path d="M-5.6-20c0-9 11.2-9 11.2 0Z" fill="#0F766E" />
          <path d="M-5-11H5v9H-5Z" fill="#FFC857" />
          <path d="M-2-11c0-4 4-4 4 0" fill="none" />
        </Person>
      ))}
    </>
  ),
  price: (
    <>
      {INDOORS}
      <path d="M12 6h96v50H12Z" fill="#1E3350" strokeWidth="3" stroke="#7A4E22" />
      <text x="60" y="24" fontSize="11" {...LETTERS} fill="#FFFFFF">Nasi rendang</text>
      <text x="60" y="47" fontSize="21" {...LETTERS} fill="#FFC857">25.000</text>
      <path d="M36 70h48c0 9-8 12-24 12s-24-3-24-12Z" fill="#FFFFFF" />
      <path d="M38 70c6-8 38-8 44 0Z" fill="#B0652B" />
    </>
  ),
  salon: (
    <>
      {OUTDOORS}
      <path d="M12 76V22h96v54Z" fill="#FFC4BF" />
      <path d="M8 8h104v17H8Z" fill="#FFFFFF" />
      <text x="60" y="21" fontSize="11.5" {...LETTERS}>SALON KUCING</text>
      <path d="M20 32h50v36H20Z" fill="#E6F6FE" />
      <At x={45} y={66} size={1.05}>{CAT}</At>
      <path d="M80 76V34h20v42Z" fill="#7A4E22" />
      <path d="M85 50l9-9M85 41l9 9" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="84" cy="53" r="2.6" fill="#FFFFFF" />
      <circle cx="95" cy="53" r="2.6" fill="#FFFFFF" />
    </>
  ),
  satay: (
    <>
      {OUTDOORS}
      <path d="M50 18h62l6 14H44Z" fill="#C23B32" />
      <path d="M50 32v46M112 32v46" strokeWidth="2.4" />
      <Person seed={2} x={84} y={62} size={1.7} mood="glad" />
      <path d="M50 56h62v16H50Z" fill="#7B8CA0" />
      {[58, 68, 78, 88, 98].map((x) => (
        <g key={x}>
          <path d={`M${x} 62 ${x + 6} 46`} strokeWidth="1.6" />
          <path d={`M${x + 2} 57 ${x + 5} 49`} stroke="#7A4E22" strokeWidth="4.6" />
        </g>
      ))}
      <Person seed={0} x={24} y={76} size={2}>{CLIPBOARD}</Person>
    </>
  ),
  shut: (
    <>
      {wall("#FFE08A", "#F0C48A")}
      <circle cx="102" cy="44" r="11" fill="#F59E0B" />
      <path d="M0 62h120" />
      <path d="M14 72V30h66v42Z" fill="#BAE6FD" />
      <path d="M8 20h78l6 13H2Z" fill="#0073A8" />
      <path d="M22 36h50v30H22Z" fill="#DCE5EE" />
      <path d="M22 42h50M22 48h50M22 54h50M22 60h50" />
      <path d="M34 45h26v12H34Z" fill="#FFFFFF" />
      <text x="47" y="54" fontSize="7.5" {...LETTERS}>TUTUP</text>
      <At x={98} y={78} size={0.9}>{HEN}</At>
    </>
  ),
  card: (
    <>
      {INDOORS}
      <path d="M4 10h30v44H4Z" fill="#B87F42" />
      <path d="M8 14h4v14H8ZM13 14h5v14h-5ZM20 14h4v14h-4ZM8 34h6v14H8ZM16 34h4v14h-4ZM22 34h6v14h-6Z" fill="#FF7970" />
      <Person seed={4} x={26} y={76} size={1.9} mood="glad" />
      <Person seed={1} x={102} y={76} size={1.8} mood="glad" />
      <path d="M44 12h38v62H44Z" fill="#0E1A2B" />
      <path d="M48 18h30v48H48Z" fill="#FFFFFF" />
      <path d="M48 18h30v11H48Z" fill="#009FE3" />
      <text x="63" y="26" fontSize="6.4" {...LETTERS} fill="#FFFFFF">KARTU</text>
      <path d="M53 34v15M57 34v15M60 34v15M65 34v15M68 34v15M73 34v15" strokeWidth="2" />
      <path d="M56 58l5 5 9-9" fill="none" stroke="#36B9A0" strokeWidth="3" />
      <path d="M38 52l8 2M92 54l-10 4" strokeWidth="3" />
    </>
  ),
  sunday: (
    <>
      <path d="M0 0h120v84H0Z" fill="#BAE6FD" stroke="none" />
      <path d="M22 84V6h76v78Z" fill="#7A4E22" />
      <path d="M28 12h31v72H28ZM61 12h31v72H61Z" fill="#B87F42" />
      <path d="M44 24 60 14l16 10" fill="none" />
      <path d="M32 24h56v32H32Z" fill="#FFFFFF" />
      <text x="60" y="38" fontSize="12" {...LETTERS}>MINGGU</text>
      <text x="60" y="51" fontSize="12" {...LETTERS} fill="#C23B32">TUTUP</text>
      <At x={60} y={70} size={1.2}>{PADLOCK}</At>
    </>
  ),
  typewriter: (
    <>
      {INDOORS}
      <path d="M8 68h104v7H8ZM16 75v9M104 75v9" fill="#B87F42" strokeWidth="2" />
      <At x={60} y={65} size={1.12}>{TYPEWRITER}</At>
    </>
  ),
  torn: (
    <>
      <path d="M0 0h120v84H0Z" fill="#D9A05B" stroke="none" />
      <path d="M14 22c16-8 32-6 46 2 14-8 30-10 46-2v46c-16-7-32-5-46 3-14-8-30-10-46-3Z" fill="#0073A8" />
      <path d="M18 20c14-7 28-5 42 3v44c-14-8-28-9-42-3Z" fill="#FFFFFF" />
      <path d="M60 23c10-6 20-8 28-7l-3 9 6 6-7 7 6 8-8 6 3 8-1 2c-8-1-16 1-24 5Z" fill="#FFFFFF" />
      <path d="M25 30c8-3 18-2 27 2M25 38c8-3 18-2 27 2M25 46c8-3 18-2 27 2M67 32l12-3M67 41l10-2M67 50l12-3" fill="none" />
      <path d="M98 20l9 3-6 10 5 6-9 6-4-9 4-7Z" fill="#FFFFFF" />
    </>
  ),
  cupboard: (
    <>
      {INDOORS}
      <path d="M30 76V8h60v68Z" fill="#7B8CA0" />
      <path d="M34 12h25v60H34ZM61 12h25v60H61Z" fill="#DCE5EE" />
      <path d="M39 20h15M39 25h15M66 20h15M66 25h15" />
      <At x={60} y={46} size={1.5}>{PADLOCK}</At>
      <path d="M100 76V60h14v16Z" fill="#FF7970" />
      <path d="M107 60c-8-6-6-12-8-16M107 60c0-8 2-14 6-18" fill="none" stroke="#0F766E" strokeWidth="2.4" />
    </>
  ),
};

/* ---------- Screen 2: what comes of the instruction ---------- */

const LAKE_HOUSE = (
  <>
    <path d="M-12-4 0 2v-13l-12-6ZM12-4 0 2v-13l12-6Z" fill="#FFE9C7" />
    <path d="M-15-17 0-10V-26ZM15-17 0-10V-26Z" fill="#FF7970" />
    <path d="M-18 2c6-4 10 4 18 1s12 3 18-1" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
  </>
);

const TRUCK = (
  <>
    <path d="M-44-34c4-12 10-8 14-14 8-6 14 2 20-2 8 0 10 6 14 16Z" fill="#8FB339" />
    <path d="M-34-40h8M-20-44h8M-14-38h9" stroke="#0F766E" strokeWidth="2.2" />
    <path d="M-48-34H6v26h-54Z" fill="#FFC857" />
    <path d="M6-30h16l12 12v10H6Z" fill="#009FE3" />
    <path d="M12-26h8l8 8H12Z" fill="#E6F6FE" />
    <circle cx="-32" cy="-7" r="8" fill="#0E1A2B" />
    <circle cx="20" cy="-7" r="8" fill="#0E1A2B" />
  </>
);

const GUIDE_SCENES: Readonly<Record<GuideScene | "noted", ReactNode>> = {
  gong: (
    <>
      {GROUND}
      <path d="M46 114V38h70v76" fill="none" stroke="#7A4E22" strokeWidth="6" />
      <path d="M70 38v14M92 38v14" strokeWidth="2" />
      <circle cx="81" cy="74" r="25" fill="#F59E0B" />
      <circle cx="81" cy="74" r="8" fill="#FFC857" />
      <Person seed={3} x={24} y={118} size={2.1}><path d="M5-10l15-8" strokeWidth="3" /><circle cx="21" cy="-18.5" r="3.4" fill="#FF7970" /></Person>
      <path d="M126 50c10 14 10 36 0 50M138 42c14 20 14 46 0 66" fill="none" stroke="#F59E0B" strokeWidth="3.4" className="l82-arrives" />
      {[[0, 168, 116], [1, 196, 112], [2, 222, 104], [4, 244, 98]].map(([seed, x, y]) => (
        <Person key={x} seed={seed} x={x} y={y} size={1.8}><path d="M-3.5-13h7v10h-7Z" fill="#009FE3" /></Person>
      ))}
    </>
  ),
  lake: (
    <>
      <path d="M2 92 130 46l128 46-128 46Z" fill="#8FD0F5" />
      <g className="l82-arrives">
        {[[62, 88], [104, 70], [148, 66], [196, 86], [112, 104], [160, 98]].map(([x, y]) => (
          <At key={x} x={x} y={y} size={1.15}>{LAKE_HOUSE}</At>
        ))}
      </g>
      <Person seed={0} x={128} y={128} size={1.7} mood="sad"><path d="M3-14h12v8H3ZM3-14l6 5 6-5" fill="#FFFFFF" /></Person>
      <path d="M100 118c8 14 48 14 56 0-14 5-42 5-56 0Z" fill="#7A4E22" />
    </>
  ),
  nest: (
    <>
      <path d="M2 96 130 52l128 44-128 42Z" fill="#F0C48A" />
      <At x={102} y={100} size={1.8}>{FAX}</At>
      <g className="l82-arrives" fill="#FFFFFF">
        <path d="M58 62l22-8 6 12-22 8ZM118 56l22 6-5 13-21-7ZM86 72l26-3 2 12-26 3Z" />
        <path d="M63 63l12-4M66 67l12-4M122 61l12 4M92 75l15-2" />
      </g>
      <path d="M150 118c-8 0-8-14 0-14s8 14 0 14ZM166 112c-8 0-8-14 0-14s8 14 0 14Z" fill="#FFFFFF" />
      <Person seed={2} x={206} y={114} size={2.2} mood="sad">{CLIPBOARD}</Person>
    </>
  ),
  trucks: (
    <>
      {GROUND}
      <g className="l82-arrives">
        <At x={62} y={92}>{TRUCK}</At>
        <At x={112} y={124} size={1.1}>{TRUCK}</At>
      </g>
      <Person seed={1} x={196} y={112} size={2.1} mood="sad">
        <path d="M4-11h14c0 6-14 6-14 0Z" fill="#7B8CA0" />
      </Person>
      <Person seed={3} x={232} y={100} size={1.8} mood="sad"><path d="M-5-11H5v9H-5Z" fill="#FFC857" /></Person>
    </>
  ),
  cheap: (
    <>
      {GROUND}
      <path d="M16 20h74v34H16ZM30 54v52M76 54v44" fill="#1E3350" strokeWidth="2.4" />
      <text x="53" y="46" fontSize="24" {...LETTERS} fill="#FFC857">2.500</text>
      <Person seed={1} x={84} y={104} size={2} mood="sad" />
      <path d="M58 100h52v18H58Z" fill="#B87F42" />
      <path d="M68 90h32v10H68Z" fill="#7B8CA0" />
      <path d="M68 90c6-6 26-6 32 0Z" fill="#B0652B" />
      <g className="l82-arrives">
        {[[0, 134, 122], [2, 158, 118], [4, 180, 112], [3, 202, 106], [1, 224, 100], [0, 244, 94]].map(([seed, x, y]) => (
          <Person key={x} seed={seed} x={x} y={y} size={1.7} mood="glad" />
        ))}
      </g>
    </>
  ),
  ribbon: (
    <>
      {GROUND}
      <At x={52} y={90} size={1.3}><House wall="#FFC4BF" /></At>
      <Person seed={0} x={128} y={122} size={2.7} mood="sad" />
      <g className="l82-arrives"><At x={164} y={112} size={1.7}>{CAT}</At></g>
      <path d="M138 90c10 2 14 8 18 16" fill="none" strokeWidth="6" />
      <Person seed={1} x={226} y={102} size={1.8} mood="glad" />
    </>
  ),
  gym: (
    <>
      <path d="M2 96 130 52l128 44-128 42Z" fill="#D9A05B" />
      <path d="M46 78V20l60-14v52ZM154 58V6l60 14v58Z" fill="#B87F42" />
      {[0, 1].map((row) => (
        <path
          key={row}
          d={`M52 ${40 + row * 24}l48-12M160 ${28 + row * 24}l48 12`}
          stroke={row ? "#009FE3" : "#FF7970"}
          strokeWidth="11"
          strokeDasharray="4 3"
          strokeLinecap="butt"
        />
      ))}
      <g className="l82-hops">
        {[[2, 66, 108], [0, 106, 118], [3, 148, 118], [4, 188, 108]].map(([seed, x, y]) => (
          <Person key={x} seed={seed} x={x} y={y} size={2} mood="glad">
            <path d="M-5-10l-7-11M5-10l7-11" strokeWidth="2.6" />
            <path d="M-4.8-22h9.6" stroke="#FF7970" strokeWidth="2.2" />
          </Person>
        ))}
      </g>
      <Person seed={0} x={236} y={104} size={1.5} mood="sad">{PHONE}</Person>
    </>
  ),
  visitor: (
    <>
      {GROUND}
      <At x={78} y={98} size={1.6}>
        <House wall="#BAE6FD"><At x={13.5} y={-2} size={0.8}>{PADLOCK}</At></House>
      </At>
      <g className="l82-arrives"><At x={148} y={122} size={1.7}>{GOAT}</At></g>
      <Person seed={2} x={212} y={112} size={2.2}>{CLIPBOARD}</Person>
    </>
  ),
  petals: (
    <>
      <path d="M2 96 130 52l128 44-128 42Z" fill="#F0C48A" />
      <Person seed={4} x={72} y={100} size={2.4} mood="sad" />
      <path d="M56 98h104l12 12H44Z" fill="#B87F42" />
      <At x={112} y={102} size={1.35}>{TYPEWRITER}</At>
      <path d="M86 82l12 6" strokeWidth="6" />
      <g className="l82-arrives">
        <path d="M186 74h40v52h-40Z" fill="#FFFFFF" />
        <path d="M192 104c4-8 12-4 16-9 6-3 10 6 12 11 0 7-28 7-28-2Z" fill="#7A4E22" />
        <path d="M196 84c6-5 9 3 3 5ZM210 82c7-1 5 7-1 5ZM202 92c7 0 4 6-1 5Z" fill="#FF7970" />
      </g>
    </>
  ),
  meeting: (
    <>
      <path d="M2 96 130 52l128 44-128 42Z" fill="#DCE5EE" />
      <circle cx="222" cy="28" r="18" fill="#FFFFFF" strokeWidth="2" />
      <path d="M222 16v12l8 6" fill="none" strokeWidth="2.4" className="l82-ticks" />
      {[[0, 84, 82], [1, 128, 74], [2, 172, 82]].map(([seed, x, y]) => <Person key={x} seed={seed} x={x} y={y} size={1.9} mood="sad" />)}
      <path d="M48 96 130 66l82 30-82 30Z" fill="#B87F42" />
      <path d="M48 96v6l82 30 82-30v-6l-82 30Z" fill="#7A4E22" />
      <path d="M112 94l20-9 18 9-20 9Z" fill="#FFFFFF" />
      <path d="M118 94l13-6 12 6-13 6Z" fill="#009FE3" />
      <Person seed={3} x={64} y={126} size={2} />
      <Person seed={4} x={196} y={126} size={2} />
    </>
  ),
  noted: (
    <>
      {GROUND}
      <path d="M84 12h92v112H84Z" fill="#FFFFFF" strokeWidth="1.8" />
      <path d="M94 24h56M94 34h40M94 60h32M94 92h32" stroke="#7B8CA0" strokeWidth="3" />
      <g className="l82-arrives">
        {[[134, 40], [134, 68], [134, 96]].map(([x, y], i) => (
          <g key={y}>
            <path d={`M${x} ${y}h34v24h-34Z`} fill="#FFFFFF" />
            <path d={`M${x + 3} ${y + 3}h28v15h-28Z`} fill={pick(["#009FE3", "#FFC857", "#FF7970"], i)} />
            <circle cx={x + 17} cy={y} r="3" fill="#C23B32" />
          </g>
        ))}
      </g>
      <Person seed={2} x={48} y={118} size={2.4} mood="glad"><path d="M5-10l9-7" strokeWidth="2.4" /></Person>
      <Person seed={1} x={212} y={114} size={2.2} mood="glad" />
    </>
  ),
};

/* ---------- Screen 2 ---------- */

function lineUnder(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l82-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-target]"), info);
}

function GuideWork({ current, pins, onPins }: {
  readonly current: GuideCase;
  readonly pins: Pins;
  readonly onPins: (pins: Pins) => void;
}) {
  const [active, setActive] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const dragged = useRef(false);
  const { title, year, lines, photos } = current;

  const carry = (photo: number) => ({
    drag: true,
    dragSnapToOrigin: true,
    dragMomentum: false,
    whileDrag: { scale: 0.8, zIndex: 20 },
    onDragStart: () => {
      dragged.current = true;
    },
    onDrag: (event: Event, info: PanInfo) => setOver(lineUnder(event, info)),
    onDragEnd: (event: Event, info: PanInfo) => {
      setOver(null);
      setActive(photo);
      const line = lineUnder(event, info);
      if (line !== null && pins[photo] !== line) onPins(pinPhoto(pins, photo, line));
    },
  });

  return (
    <div className="l82-guide">
      <div className="l82-photos">
        <motion.figure key={active} className="l82-photo" {...carry(active)}>
          <Art box="0 0 120 84">{PHOTOS[photos[active].art]}</Art>
          <figcaption aria-live="polite">{photos[active].caption}</figcaption>
        </motion.figure>
        <div className="l82-tray" role="group" aria-label="Lima foto">
          {photos.map(({ art, caption }, photo) => (
            <motion.button
              key={art}
              type="button"
              className={pins[photo] === null ? "" : "l82-used"}
              aria-label={`Foto: ${caption}`}
              aria-pressed={active === photo}
              {...carry(photo)}
              onPointerDown={() => {
                dragged.current = false;
              }}
              onClick={(event) => {
                // The click that follows a drag is not a tap; one from the keyboard has no detail
                if (dragged.current && event.detail > 0) return;
                setActive(photo);
              }}
            >
              <Art box="0 0 120 84">{PHOTOS[art]}</Art>
            </motion.button>
          ))}
        </div>
      </div>
      <section className="l82-paper" aria-label="Petunjuk">
        <h2>{title}, {year}</h2>
        <ol>
          {lines.map(({ text }, line) => (
            <li key={text} data-target={line} className={over === line ? "l82-over" : ""}>
              <button type="button" aria-label={`Baris: ${text}`} aria-pressed={pins[active] === line} onClick={() => onPins(pinPhoto(pins, active, line))}>
                {text}
              </button>
              {photos.map(({ art, caption }, photo) =>
                pins[photo] === line ? (
                  <button
                    key={art}
                    type="button"
                    className="l82-pinned"
                    aria-label={`Lepaskan foto: ${caption}`}
                    onClick={() => {
                      setActive(photo);
                      onPins(pinPhoto(pins, photo, line));
                    }}
                  >
                    <Art box="0 0 120 84">{PHOTOS[art]}</Art>
                  </button>
                ) : null
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ---------- Screen 3: files ---------- */

const FILE_ART: Readonly<Record<FileArt, ReactNode>> = {
  waterfall: (
    <>
      <path d="M2 42V12c4-6 10-6 13-2v32ZM42 42V10c-4-6-10-5-13-1v33Z" fill="#7B8CA0" />
      <path d="M15 10c4-3 10-3 14 0v30H15Z" fill="#BAE6FD" />
      <path d="M19 14v20M24 12v24" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M8 42c4-7 24-7 28 0Z" fill="#009FE3" />
    </>
  ),
  volleyball: (
    <>
      <path d="M1 34 22 24l21 10-21 10Z" fill="#F0C48A" />
      <path d="M8 36V12M36 36V12" strokeWidth="2.4" />
      <path d="M8 13h28v9H8ZM13 13v9M18 13v9M23 13v9M28 13v9M32 13v9M8 17.5h28" fill="#FFFFFF" strokeWidth=".9" />
      <circle cx="27" cy="5" r="4" fill="#FFC857" />
    </>
  ),
  photo: (
    <>
      <path d="M3 14h38v26H3ZM12 14l3-6h12l3 6" fill="#4A5B70" />
      <circle cx="21" cy="27" r="9.5" fill="#DCE5EE" />
      <circle cx="21" cy="27" r="5" fill="#009FE3" />
      <path d="M34 19h3" stroke="#FFC857" strokeWidth="2.6" />
    </>
  ),
  pottery: (
    <>
      <path d="M12 8h20M14 8c2 6-10 10-10 20 0 8 6 14 18 14s18-6 18-14C40 18 28 14 30 8Z" fill="#C56A3A" />
      <path d="M5 24c10 4 24 4 34 0M6 32c10 4 22 4 32 0" fill="none" stroke="#FFE9C7" strokeWidth="2" />
    </>
  ),
  film: (
    <>
      <path d="M3 18h38v24H3Z" fill="#4A5B70" />
      <path d="M3 18 38 6l2 7L5 24Z" fill="#FFFFFF" />
      <path d="M12 15l4 6M21 12l4 6M30 9l4 6" strokeWidth="3.4" />
      <path d="M18 27v10l9-5Z" fill="#FFC857" />
    </>
  ),
  leak: (
    <>
      <path d="M8 42V20h28v22Z" fill="#FFE9C7" />
      <path d="M2 22 22 5l20 17Z" fill="#FF7970" />
      <path d="M22 5l-3 7 5 3-3 6" fill="none" strokeWidth="2" />
      <path d="M21 25v3M21 31v2" stroke="#009FE3" strokeWidth="2.6" />
      <path d="M15 35h13l-2 7h-9Z" fill="#7B8CA0" />
    </>
  ),
  bridge: (
    <>
      <path d="M0 30h9v13H0ZM35 30h9v13h-9Z" fill="#8FB339" />
      <path d="M8 30V9M36 30V9" strokeWidth="2.8" />
      <path d="M8 10c6 14 22 14 28 0M8 30c8 8 20 8 28 0M14 18v15M22 21v15M30 18v15" fill="none" strokeWidth="1.8" />
      <path d="M8 30c8 8 20 8 28 0" fill="none" stroke="#7A4E22" strokeWidth="3.4" />
    </>
  ),
  slide: (
    <>
      <path d="M8 42V12M17 42V12M8 20h9M8 27h9M8 34h9" strokeWidth="2.2" />
      <path d="M8 12h9c8 4 10 26 25 26v5C22 43 20 20 8 18Z" fill="#FFC857" />
    </>
  ),
  stop: (
    <>
      <path d="M6 42V14M38 42V14" strokeWidth="2.4" />
      <path d="M1 8h42v7H1Z" fill="#0073A8" />
      <path d="M12 30h20v4H12ZM14 34v8M30 34v8" fill="#D9A05B" />
      <path d="M12 18h9v9h-9Z" fill="#FFC857" />
    </>
  ),
  cave: (
    <>
      <path d="M2 43C2 18 12 5 23 5s19 13 19 38Z" fill="#7B8CA0" />
      <path d="M12 43c0-16 4-24 11-24s10 8 10 24Z" fill="#0E1A2B" />
      <path d="M17 24l2 6 2-9M26 21l1 7 2-5" fill="#7B8CA0" />
    </>
  ),
  cassette: (
    <>
      <path d="M2 11h40v26H2Z" fill="#6758E8" />
      <path d="M8 16h28v12H8Z" fill="#FFFFFF" />
      <circle cx="15" cy="22" r="3.6" fill="#0E1A2B" />
      <circle cx="29" cy="22" r="3.6" fill="#0E1A2B" />
      <path d="M12 37l3-5h14l3 5" fill="#C7C0FA" />
    </>
  ),
  computer: (
    <>
      <path d="M6 5h32v23H6Z" fill="#DCE5EE" />
      <path d="M10 9h24v15H10Z" fill="#1E3350" />
      <path d="M2 30h40v12H2Z" fill="#DCE5EE" />
      <path d="M22 35h14M7 35h.1M7 38h8" strokeWidth="2.2" />
    </>
  ),
};

const LELE = (
  <>
    <path d="M-10 0c4-6 14-6 17 0-3 5-13 5-17 0ZM-10 0l-5-4v8Z" fill="#4A5B70" />
    <path d="M7-1l5-3M7 1l5 3M3-1h.1" stroke="#0E1A2B" strokeWidth="1.3" />
  </>
);

/** What comes of a file that went back to the cupboard although it no longer fits. Right of the topic. */
const LEFT_ALONE: Partial<Record<FileArt, ReactNode>> = {
  volleyball: (
    <>
      <path d="M50 40c8-10 34-10 44 0Z" fill="#FFC857" />
      <path d="M56 38h.1M64 35h.1M74 34h.1M84 37h.1" strokeWidth="2.4" stroke="#D99A2B" />
      <Person seed={2} x={62} y={36} size={1.15}><path d="M-5-10l-5-8M5-10l5-8" strokeWidth="2" /></Person>
      <circle cx="75" cy="8" r="4" fill="#FFFFFF" />
      <At x={86} y={41} size={0.7}>{HEN}</At>
    </>
  ),
  photo: (
    <>
      <path d="M54 6h26v34H54Z" fill="#FFFFFF" strokeWidth="2.4" />
      <Person seed={0} x={67} y={40} size={1.35}><path d="M0-17.5c-2-2-5 0-6-2 1 4 5 4 6 2 1 2 5 2 6-2-1 2-4 0-6 2Z" fill="#0E1A2B" /></Person>
      <path d="M84 40l8-20" strokeWidth="3" stroke="#7A4E22" />
      <path d="M92 20l3-6-5 3Z" fill="#FF7970" />
    </>
  ),
  film: (
    <>
      <Person seed={2} x={72} y={45} size={1.3}>
        <circle cx="-5.5" cy="-22" r="3.6" fill="#36B9A0" />
        <circle cx="5.5" cy="-22" r="3.6" fill="#36B9A0" />
        <path d="M-3.5-26 0-34l3.5 8Z" fill="#FFC857" />
        <circle cy="-20" r="1.7" fill="#FF7970" />
      </Person>
      <path d="M88 44V20" />
      <circle cx="88" cy="14" r="6" fill="#6758E8" />
    </>
  ),
  slide: (
    <>
      <ellipse cx="73" cy="33" rx="24" ry="11" fill="#8FD0F5" />
      <Person seed={3} x={73} y={35} size={1.2} mood="sad"><path d="M-5-10l-6-6M5-10l6-6" strokeWidth="2" /></Person>
      <At x={60} y={36} size={0.8}>{LELE}</At>
      <At x={87} y={33} size={0.8}>{LELE}</At>
      <At x={75} y={40} size={0.8}>{LELE}</At>
    </>
  ),
  stop: (
    <>
      <path d="M50 8h26c3 0 4 3 4 6v12H50Z" fill="#36B9A0" />
      <path d="M53 12h8v7h-8ZM64 12h8v7h-8Z" fill="#E6F6FE" />
      <circle cx="57" cy="27" r="3.4" fill="#0E1A2B" />
      <circle cx="73" cy="27" r="3.4" fill="#0E1A2B" />
      <Person seed={1} x={90} y={44} size={1.1} mood="sad"><path d="M-5-10l-5-9" strokeWidth="2.2" /></Person>
      <Person seed={0} x={74} y={46} size={0.9} mood="sad"><path d="M5-10l5-9" strokeWidth="2.2" /></Person>
    </>
  ),
  computer: (
    <>
      <Person seed={4} x={73} y={30} size={1.05} mood="sad" />
      <path d="M60 24h26v5H60Z" fill="#FFFFFF" />
      <path d="M54 30h38l4 12H50Z" fill="#7A4E22" />
      <path d="M58 34h.1M65 34h.1M72 34h.1M79 34h.1M86 34h.1M57 38.5h.1M66 38.5h.1M75 38.5h.1M84 38.5h.1" stroke="#FFFFFF" strokeWidth="2.8" />
    </>
  ),
};

/** Somebody went out to count once more. */
const COUNTED_AGAIN = (
  <>
    <Person seed={2} x={66} y={44} size={1.5} mood="sad">{CLIPBOARD}</Person>
    <circle cx="89" cy="16" r="6" fill="#E6F6FE" strokeWidth="2.2" />
    <path d="M85 21l-6 7" strokeWidth="3" />
    <path d="M56 12v3M53 20v3M76 8v3" stroke="#009FE3" strokeWidth="2.6" />
  </>
);

/** Three days around a table. */
const MET = (
  <>
    <Person seed={0} x={58} y={33} mood="sad" />
    <Person seed={1} x={74} y={30} mood="sad" />
    <Person seed={3} x={90} y={33} mood="sad" />
    <path d="M50 34 74 25l24 9-24 10Z" fill="#B87F42" />
    <path d="M67 34l7-3 7 3-7 3Z" fill="#FFFFFF" />
  </>
);

const RIGHTLY = (
  <>
    <Person seed={4} x={64} y={44} size={1.4} mood="glad" />
    <circle cx="87" cy="25" r="9" fill="#009FE3" />
    <path d="M83 25l3 3.5 5.5-7" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
  </>
);

function afterwards({ file, yours, right }: FileResult): ReactNode {
  if (right) return RIGHTLY;
  if (yours === "fits") return LEFT_ALONE[file.art];
  return yours === "figure" ? COUNTED_AGAIN : MET;
}

function FilesWork({ files, verdicts, onVerdicts }: {
  readonly files: readonly DataFile[];
  readonly verdicts: Verdicts;
  readonly onVerdicts: (verdicts: Verdicts) => void;
}) {
  return (
    <ul className="l82-files">
      {files.map(({ art, name, count, before, ruleYear, counted, seen }, at) => (
        <li key={name}>
          <Art box="0 0 44 46">{FILE_ART[art]}</Art>
          <div>
            <h2>{name}: {count}{before === undefined ? "" : `, tahun lalu ${before}`}</h2>
            <p>Aturannya dari {ruleYear}. Yang dihitung: {counted}.</p>
            <p className="l82-seen">{seen}</p>
          </div>
          <div role="group" aria-label={name}>
            {VERDICTS.map((verdict) => (
              <button
                key={verdict}
                type="button"
                className="l82-button"
                aria-pressed={verdicts[at] === verdict}
                onClick={() => onVerdicts(verdicts.map((one, i) => (i !== at ? one : one === verdict ? null : verdict)))}
              >
                {VERDICT_NAMES[verdict]}
              </button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function FileResults({ results }: { readonly results: readonly FileResult[] }) {
  return (
    <ul className="l82-outcomes">
      {results.map((result) => {
        const { file, yours, right, act } = result;
        return (
          <li key={file.name} className={right ? "l82-outcome--right" : "l82-outcome--wrong"}>
            <Art box="0 0 98 46">
              {FILE_ART[file.art]}
              {afterwards(result)}
            </Art>
            <div>
              <h2>{file.name}</h2>
              <p>{act}</p>
              <dl>
                <dt>Jawabanmu</dt>
                <dd>{VERDICT_NAMES[yours]}</dd>
                {right ? null : (
                  <>
                    <dt>Yang pas</dt>
                    <dd>{VERDICT_NAMES[file.truth]}</dd>
                  </>
                )}
              </dl>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Summary ---------- */

/** The sheet in one hand, the place itself in front: one row does not match any more. */
function SummaryArt() {
  return (
    <svg
      className="l82-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Seseorang memegang lembar daftar di depan tempatnya, dan menandai satu baris."
    >
      <g {...INK}>
        <path d="M200 124 310 86l126 38-116 40Z" fill="#BFE9DE" />
        <path d="M26 16h92v136H26Z" fill="#FFFFFF" strokeWidth="1.8" />
        <path d="M26 16h92v18H26Z" fill="#009FE3" strokeWidth="1.8" />
        {times(4).map((row) => (
          <g key={row}>
            {row === 2 ? <path d="M28 97h88v25H28Z" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.4" /> : null}
            <path d={`M36 ${50 + row * 28}h42M36 ${58 + row * 28}h28`} stroke="#7B8CA0" strokeWidth="3" />
            {row === 2 ? (
              <path d="M94 104l11 11M105 104l-11 11" stroke="#B45309" strokeWidth="3.4" />
            ) : (
              <path d={`M93 ${53 + row * 28}l5 6 9-11`} fill="none" stroke="#0073A8" strokeWidth="3.4" />
            )}
          </g>
        ))}
        <g strokeWidth=".55"><Person seed={1} x={172} y={150} size={3.7}><path d="M5-10l8-5" strokeWidth="1.8" /></Person></g>
        <At x={296} y={122} size={1.5}><House wall="#FFE9C7" /></At>
        <At x={372} y={138} size={1.9}>{BIKE}</At>
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly marked: readonly number[];
  readonly pins: Pins;
  readonly verdicts: Verdicts;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({ round, marked: [], pins: NO_PINS, verdicts: NO_VERDICTS, sent: false });
const FIRST_WORK: readonly Work[] = times(LESSON_82_TOTAL_STEPS).map(() => newWork(0));

export function Langkah82({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-8-2", LESSON_82_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(8, 2)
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
  const changeAndLook = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const nextRound = () => changeAndLook(newWork(round + 1));

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one) => newWork(one.round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = () => changeAndLook({ sent: true });
  let screen: ReactNode = null;

  /** The result card and the button after sending, on the first two screens. */
  const judge = (outcome: Outcome<string> | null, retryLabel: string, right: IlaDockFeedback) => {
    if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const points = sheetCaseOf(round);
    const { marked } = work;
    instruction = {
      task: "Selesaikan lembar reviu tahunan.",
      how: "Di lembar itu ada enam titik wifi. Barisnya boleh kamu tandai, dan tempatnya boleh kamu datangi. Kalau sudah selesai, beri paraf.",
    };
    const sheet = <Sheet points={points} marked={marked} signed={sent} onToggle={(row) => change({ marked: toggle(marked, row) })} />;
    if (sent) {
      const outcome = sheetOutcome(points, marked);
      hint = {
        explain: "Ketuk tiap tempat di gambar kota, lalu bandingkan keterangannya dengan baris yang nomornya sama. Kalau tempat, penjaga, atau jam nyalanya beda, ketuk “Tidak cocok”. Hal lain biarkan saja.",
        ask: "Masih samakah baris ini dengan keadaan di tempatnya?",
      };
      judge(outcome, "Coba daftar lain", {
        kind: "right",
        label: "Orang datang ke tempat yang benar-benar ada wifinya.",
        whyText: "Kertasnya kamu bandingkan dengan keadaan hari ini, bukan dengan kertas tahun lalu.",
        term: { lead: "Memeriksa ulang seperti itu namanya", name: "Reviu" },
      });
      screen = (
        <section className="ila-card l82-stage" aria-label="Yang terjadi sesudah diparaf">
          <Happening amiss={outcome !== null}>{SHEET_SCENES[outcome?.scene ?? "calm"]}</Happening>
          {sheet}
        </section>
      );
    } else {
      primaryLabel = "Paraf";
      screen = (
        <section className="ila-card l82-stage l82-review" aria-label="Kota hari ini dan lembar reviu">
          <Town key={round} points={points} />
          {sheet}
        </section>
      );
    }
  } else if (step === 1) {
    const current = guideCaseOf(round);
    const { pins } = work;
    instruction = {
      task: "Baca petunjuknya bersama lima foto hari ini.",
      how: "Kalau sebuah foto membantah satu baris, tempelkan di baris itu. Ketuk fotonya, lalu barisnya, atau geser.",
    };
    if (sent) {
      const outcome = guideOutcome(current, pins);
      hint = {
        explain: "Ketuk fotonya supaya terlihat besar, lalu baca enam barisnya satu per satu. Foto yang cocok dengan sebuah baris tidak perlu ditempel.",
        ask: "Menurut foto itu, apakah petugas yang mengikuti baris ini akan gagal atau keliru?",
      };
      judge(outcome, "Baca petunjuk lain", {
        kind: "right",
        label: "Tiga baris tercatat, masing-masing dengan buktinya.",
        whyText: "Mencatat dengan teliti saja belum cukup, kalau aturannya tidak cocok lagi dengan hari ini. Karena itu aturannya ikut direviu.",
      });
      screen = (
        <section className="ila-card l82-stage" aria-label="Yang terjadi dengan petunjuknya">
          <Happening amiss={outcome !== null}>{GUIDE_SCENES[outcome?.scene ?? "noted"]}</Happening>
        </section>
      );
    } else {
      primaryLabel = "Kirim catatan";
      screen = (
        <section className="ila-card l82-stage" aria-label="Lima foto dan petunjuk">
          <GuideWork key={round} current={current} pins={pins} onPins={(next) => change({ pins: next })} />
        </section>
      );
    }
  } else {
    const files = fileCaseOf(round);
    const { verdicts } = work;
    const given = verdicts.filter((one) => one !== null);
    if (sent) {
      const results = fileResults(files, given);
      const wrong = filesOutcome(results);
      if (wrong) {
        hint = {
          explain: "Aturan yang tua dan angka yang turun belum membuktikan apa-apa. Baca “Yang dihitung” dan keterangan di bawahnya.",
          ask: "Kalau dihitung ulang dengan aturan itu, apakah angkanya berubah, atau ada yang tetap terlewat?",
        };
        feedback = { kind: "wrong", label: wrong };
        primaryLabel = "Buka berkas lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Yang perlu ditulis sudah tertulis, dan sisanya dibiarkan tenang.",
          whyText: "Yang tua belum tentu usang, dan yang turun jauh belum tentu keliru. Keadaan hari ini yang menentukan.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = (
        <section className="ila-card" aria-label="Yang terjadi dengan empat berkas">
          <FileResults results={results} />
        </section>
      );
    } else {
      instruction = {
        task: "Reviu empat berkas.",
        how: "Pilih satu jawaban untuk tiap berkas. Keempatnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = given.length < verdicts.length;
      screen = (
        <section className="ila-card l82-stage" aria-label="Empat berkas">
          <FilesWork key={round} files={files} verdicts={verdicts} onVerdicts={(next) => change({ verdicts: next })} />
        </section>
      );
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="8.2"
      resultCard
      wide
      currentStep={step}
      totalSteps={LESSON_82_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan keempat berkasnya."}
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
          conceptTitle="Reviu Data"
          visual={<SummaryArt />}
          ruleText="Paling sedikit setahun sekali, bandingkan data dan aturannya dengan keadaan hari ini. Catat baris yang tidak cocok lagi, dengan buktinya. Yang tua belum tentu usang."
          conceptNote={
            <>
              Yang direviu bukan cuma angkanya, tetapi juga <strong>standar data, metadata, dan kode referensi</strong>. Reviu hanya menemukan dan mencatat. Memperbaikinya dilakukan sesudah itu.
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
