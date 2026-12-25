"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { writeNumber } from "@/domain/learning/calculator";
import {
  DAYS,
  LESSON_74_TOTAL_STEPS,
  NONE_NAME,
  NO_ANSWERS,
  NO_PICKS,
  SOURCES,
  SOURCE_NAMES,
  errandOf,
  errandOutcome,
  eventCaseOf,
  eventOutcome,
  eventReason,
  eventResult,
  lastDayOf,
  pickSource,
  shelfCaseOf,
  shelfOutcome,
  shelfResults,
  thingCaseOf,
  thingResults,
  thingsOutcome,
  totalOn,
  writeAnswer,
  type Answer,
  type Answers,
  type Errand,
  type ErrandArt,
  type EventArt,
  type EventCase,
  type Mishap,
  type Outcome,
  type Picks,
  type RackTable,
  type RequestResult,
  type ShelfCase,
  type Thing,
  type ThingArt,
  type ThingResult,
  type TopicArt,
} from "@/domain/learning/kelas-7-4";
import "./langkah-7-4.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l74-art ${className}`} viewBox={box} aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- People, standing on (0, 0) ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

type Mood = "glad" | "sad";

function Person({ seed, x, y, size = 1, mood, children }: {
  readonly seed: number;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly mood?: Mood;
  /** What this person holds or wears, in front of them. */
  readonly children?: ReactNode;
}) {
  const covered = seed % 3 === 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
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
    </g>
  );
}

const QUESTION = (
  <>
    <path d="M-10-20h20v15H1l-5 5v-5h-6Z" fill="#FFFFFF" />
    <path d="M-2.8-14.5c0-3.4 5.6-3.4 5.6 0 0 2.2-2.8 1.9-2.8 4M0-8v.1" fill="none" strokeWidth="1.7" />
  </>
);

/* ---------- Screen 1: things and places ---------- */

const RING = (
  <>
    <circle r="9" fill="none" strokeWidth="8" />
    <circle r="9" fill="none" stroke="#FF7970" strokeWidth="5.6" />
    <circle r="9" fill="none" stroke="#FFFFFF" strokeWidth="5.6" strokeDasharray="7 7.14" strokeLinecap="butt" />
  </>
);

const SCISSORS = (
  <>
    <path d="M0 0 14-12M0-6 15-4" strokeWidth="2.6" />
    <circle cx="-3.5" cy="2.5" r="3.2" fill="#FF7970" />
    <circle cx="-3.8" cy="-7" r="3.2" fill="#FF7970" />
  </>
);

/** A tray on legs; `soggy` after the rain. */
function Tray({ x, y, soggy }: { readonly x: number; readonly y: number; readonly soggy: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-24 0v14M0 11v14M24 0v14" strokeWidth="2.2" />
      <path d="M-28 0 0-13 28 0 0 13Z" fill="#D9A05B" />
      <path d="M-28 0v4L0 17l28-13V0L0 13Z" fill="#B87F42" />
      {soggy ? (
        <path d="M-19 0c4-6 10-3 14-7 5-3 9 3 13 3 7 1 12 5 5 7-5 1-7 6-13 5-7-1-17-3-19-8ZM-12 8c-1 4 2 8-1 12M8 9c2 4-1 6 1 10" fill="#E4D9B8" />
      ) : (
        [[-13, 0], [0, -6], [0, 6], [13, 0]].map(([cx, cy]) => (
          <g key={`${cx} ${cy}`}>
            <ellipse cx={cx} cy={cy} rx="6.6" ry="4" fill="#FFE08A" />
            <path d={`M${cx - 2} ${cy}h.1M${cx + 2} ${cy + 1}h.1`} strokeWidth="1.8" stroke="#F59E0B" />
          </g>
        ))
      )}
    </g>
  );
}

function Scarecrow({ laundry = false }: { readonly laundry?: boolean }) {
  return (
    <>
      <path d="M0 0v-50" strokeWidth="4.4" stroke="#7A4E22" />
      <path d="M-26-36h52" strokeWidth="4.4" stroke="#7A4E22" />
      <path d="M-13-41h26l-3 26h-20Z" fill="#6758E8" />
      <path d="M-13-41h-9v10h10ZM13-41h9v10H12Z" fill="#6758E8" />
      <path d="M-5-28h6v6h-6Z" fill="#FFC857" />
      <path d="M-26-41l-6-3M-26-36h-8M-26-32l-6 4M26-41l6-3M26-36h8M26-32l6 4" stroke="#D99A2B" strokeWidth="1.8" />
      <circle cy="-51" r="8.4" fill="#F0C48A" />
      <path d="M-4-52l2 2m0-2-2 2M2-52l2 2m0-2-2 2M-4-46.5c2 2 6 2 8 0" fill="none" />
      <path d="M-15-56 0-70l15 14c-9 3-21 3-30 0Z" fill="#FFC857" />
      {laundry ? (
        <g className="l74-swings">
          <path d="M-33-36h13v20h-13Z" fill="#FF7970" />
          <path d="M20-36h5l2 3 2-3h5l3 6-3 2v14H20v-14l-3-2Z" fill="#FFFFFF" />
          <path d="M-10-19h8l3 14h-5l-2-8-2 8h-5Z" fill="#BAE6FD" />
        </g>
      ) : null}
    </>
  );
}

const BIRD = <path d="M-9-3c4-3 7-2 9 2 2-4 5-5 9-2-4 0-6 2-7 5 0 3-4 3-4 0-1-3-3-5-7-5Z" fill="#4A5B70" />;

const ASKERS: Readonly<Record<ErrandArt, ReactNode>> = {
  swim: (
    <>
      <Person seed={3} x={22} y={56} size={1.75}><path d="M-4.8-21c0-7 9.6-7 9.6 0Z" fill="#FFC857" /></Person>
      <g transform="translate(50 42) scale(1.05)">{RING}</g>
    </>
  ),
  barber: (
    <>
      <Person seed={2} x={22} y={56} size={1.75} />
      <g transform="translate(46 44) scale(1.3)">{SCISSORS}</g>
    </>
  ),
  crackers: (
    <>
      <Person seed={4} x={20} y={56} size={1.75} />
      <g transform="translate(46 38) scale(.72)"><Tray x={0} y={0} soggy={false} /></g>
    </>
  ),
  scarecrow: <g transform="translate(35 57) scale(.76)"><Scarecrow /></g>,
};

/** Arms of somebody who swims butterfly, on the water line at (0, 0). */
function Swimmer({ x, y, seed, ring = false }: { readonly x: number; readonly y: number; readonly seed: number; readonly ring?: boolean }) {
  const skin = pick(SKINS, seed);
  const arms = "M-4-3C-9-15-17-14-20-4M4-3C9-15 17-14 20-4";
  return (
    <g transform={`translate(${x} ${y})`}>
      {ring ? <g transform="translate(0 1) scale(1.25 .62)">{RING}</g> : (
        <>
          <path d={arms} fill="none" strokeWidth="5.4" />
          <path d={arms} fill="none" stroke={skin} strokeWidth="3.2" />
          <path d="M-24-1c2-3 5-3 7 0M17-1c2-3 5-3 7 0" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        </>
      )}
      <circle cy="-7" r="6.4" fill={skin} />
      <path d="M-6.4-8c0-9 12.8-9 12.8 0Z" fill={pick(SHIRTS, seed)} />
      <path d="M-2.4-6.4h.1M2.4-6.4h.1M-2-3.6c1 1.2 3 1.2 4 0" fill="none" strokeWidth="1.4" />
    </g>
  );
}

const MOP = <path d="M-6-13c-3-14 2-17 6-17s9 3 6 17l-2-4-2 4-2-4-2 4-2-4Z" fill="#2B2118" />;

const POLE = (
  <>
    <path d="M-4-44h8V0h-8Z" fill="#FFFFFF" />
    <path d="M-4-36l8-7M-4-24l8-7M-4-12l8-7M-4-1l8-7" stroke="#C23B32" strokeWidth="3.4" />
    <path d="M-6-48h12v5H-6ZM-6-1h12v5H-6Z" fill="#4A5B70" />
  </>
);

const RICE = [[30, 104], [62, 114], [92, 120], [178, 118], [208, 110], [236, 100], [150, 126]] as const;

/** What the visitor finds. `needed` is the one place where somebody was waiting. */
const VISITS: Readonly<Record<ErrandArt, (needed: boolean) => ReactNode>> = {
  swim: (needed) => (
    <>
      <path d="M2 88 104 40l154 34-100 54Z" fill="#DCE5EE" />
      <path d="M22 88 106 49l132 27-82 44Z" fill="#BAE6FD" />
      <path d="M60 92c5-3 9 3 14 0M182 92c5-3 9 3 14 0M112 60c5-3 9 3 14 0" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      {needed ? (
        <>
          <Swimmer x={92} y={80} seed={0} ring />
          <Swimmer x={136} y={72} seed={1} ring />
          <Swimmer x={186} y={82} seed={2} ring />
          <Swimmer x={136} y={104} seed={7} ring />
          <Person seed={3} x={34} y={92} size={1.7}><path d="M-4.8-21c0-7 9.6-7 9.6 0ZM5-9l8-9" fill="#FFC857" strokeWidth="1.6" /></Person>
        </>
      ) : (
        <g className="l74-arrives">
          <Swimmer x={84} y={84} seed={0} />
          <Swimmer x={122} y={68} seed={1} />
          <Swimmer x={204} y={83} seed={2} />
          <g transform="translate(138 108) scale(1.35)">
            <Swimmer x={0} y={0} seed={3} ring />
          </g>
          <g transform="translate(163 90)">{QUESTION}</g>
        </g>
      )}
    </>
  ),
  barber: (needed) => (
    <>
      <path d="M2 96 128 58l130 36-128 36Z" fill="#F0C48A" />
      <g transform="translate(34 98) scale(1.2)">{POLE}</g>
      {needed ? (
        <>
          <Person seed={2} x={82} y={112} size={1.8} />
          <g transform="translate(98 84) scale(1.1)">{SCISSORS}</g>
          <path d="M98 118c5-6 12-6 20 0Z" fill="#2B2118" />
          {[128, 166, 204, 238].map((x, i) => (
            <Person key={x} seed={[3, 5, 0, 8][i]} x={x} y={114 - i * 5} size={1.7}>{MOP}</Person>
          ))}
        </>
      ) : (
        <g className="l74-arrives">
          <Person seed={2} x={100} y={114} size={2} />
          <Person seed={0} x={172} y={114} size={2} />
          <path d="M110 94 146 66M162 94 126 66" strokeWidth="5.4" />
          <path d="M110 94 146 66" stroke="#FF7970" strokeWidth="3.2" />
          <path d="M162 94 126 66" stroke="#6758E8" strokeWidth="3.2" />
          <g transform="translate(150 67)">{SCISSORS}</g>
          <g transform="translate(122 67) scale(-1 1)">{SCISSORS}</g>
          <path d="M112 118c5-4 9-4 14 0ZM150 120c5-4 9-4 14 0Z" fill="#2B2118" />
          <Person seed={4} x={226} y={102} size={1.4} />
        </g>
      )}
    </>
  ),
  crackers: (needed) => (
    <>
      <path d="M2 96 128 56l130 38-128 36Z" fill="#BFE9DE" />
      {needed ? (
        <>
          <circle cx="222" cy="26" r="13" fill="#FFC857" />
          <path d="M222 6V2M222 50v-4M202 26h-4M246 26h-4M208 12l-3-3M239 43l-3-3M236 12l3-3M205 43l3-3" strokeWidth="2.4" stroke="#F59E0B" />
        </>
      ) : null}
      <Tray x={86} y={84} soggy={!needed} />
      <Tray x={150} y={78} soggy={!needed} />
      <Tray x={118} y={102} soggy={!needed} />
      <Person seed={4} x={206} y={110} size={1.8} mood={needed ? "glad" : "sad"} />
      {needed ? null : (
        <g className="l74-arrives">
          <path d="M66 34c-14 0-14-17 0-17 2-14 24-16 30-5 10-8 26-2 25 8 14 0 14 14 0 14Z" fill="#B8C6D6" />
          <path d="M150 40c-11 0-11-14 0-14 3-11 21-11 25-2 9-5 21 0 19 7 9 1 8 9 0 9Z" fill="#7B8CA0" />
          <path d="M70 42l-5 12M88 42l-5 12M106 42l-5 12M154 47l-5 12M172 47l-5 12M190 47l-5 12M78 60l-4 10M122 50l-4 10M206 58l-4 10" stroke="#009FE3" strokeWidth="2.2" />
        </g>
      )}
    </>
  ),
  scarecrow: (needed) => (
    <>
      <path d="M2 96 128 56l130 38-128 36Z" fill="#BFE9DE" />
      {RICE.map(([x, y]) => (
        <path key={x} d={`M${x} ${y}c-1-10-5-14-10-15M${x} ${y}v-19M${x} ${y}c1-10 5-14 10-15`} fill="none" stroke="#D99A2B" strokeWidth="2.4" />
      ))}
      <g transform="translate(128 116) scale(1.25)"><Scarecrow laundry={!needed} /></g>
      {needed ? (
        <g className="l74-flees" transform="translate(0 4)">
          {[[186, 40], [214, 24], [226, 50], [196, 12], [246, 30]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(1.15)`}>{BIRD}</g>
          ))}
        </g>
      ) : (
        <>
          <Person seed={1} x={198} y={112} size={1.7}><path d="M5-9l8-8" fill="none" strokeWidth="2" /></Person>
          <g transform="translate(128 26)">{BIRD}</g>
        </>
      )}
    </>
  ),
};

function Strip({ art, children }: { readonly art: ReactNode; readonly children: ReactNode }) {
  return (
    <div className="l74-strip">
      {art}
      <p>{children}</p>
    </div>
  );
}

function OpenTable({
  table,
  places,
  chosen,
  onChoose,
}: {
  readonly table: RackTable;
  readonly places: readonly string[];
  readonly chosen: number | null;
  /** Without it the table lies there to be looked at. */
  readonly onChoose?: (place: number | null) => void;
}) {
  return (
    <div className="l74-open" role="group" aria-label={`Tabel: ${table.title}`}>
      <h2>{table.title}</h2>
      {places.map((place, at) => (
        <button
          key={place}
          type="button"
          aria-label={`Ke ${place}: ${writeNumber(table.values[at])} ${table.unit}`}
          aria-pressed={chosen === at}
          disabled={!onChoose}
          onClick={() => onChoose?.(chosen === at ? null : at)}
        >
          <span>{place}</span>
          <span>
            <strong>{writeNumber(table.values[at])}</strong> {table.unit}
          </span>
        </button>
      ))}
    </div>
  );
}

function ErrandScene({
  errand,
  taken,
  place,
  onChange,
}: {
  readonly errand: Errand;
  readonly taken: number | null;
  readonly place: number | null;
  readonly onChange: (next: { readonly taken?: number | null; readonly place: number | null }) => void;
}) {
  const { art, who, ask, tables, places } = errand;
  return (
    <>
      <Strip art={<Art box="0 0 72 60">{ASKERS[art]}</Art>}>
        {who}: “{ask}”
      </Strip>
      <div className="l74-rack l74-rack--five" role="group" aria-label="Lima tabel di rak">
        {tables.map(({ title }, at) => (
          <button
            key={title}
            type="button"
            className="l74-sheet"
            aria-pressed={taken === at}
            onClick={() => onChange({ taken: taken === at ? null : at, place: null })}
          >
            <strong>{title}</strong>
          </button>
        ))}
      </div>
      {taken === null ? null : (
        <OpenTable key={taken} table={tables[taken]} places={places} chosen={place} onChoose={(next) => onChange({ place: next })} />
      )}
    </>
  );
}

function VisitScene({ errand, taken, place, right }: {
  readonly errand: Errand;
  readonly taken: number;
  readonly place: number;
  readonly right: boolean;
}) {
  const { art, tables, places, needed, elsewhere } = errand;
  return (
    <>
      <figure className={`l74-visit ${right ? "" : "l74-here"}`}>
        <Art box="0 0 260 132">{VISITS[art](place === needed)}</Art>
        <figcaption>
          <strong>{places[place]}</strong>
          {place === needed ? null : ` ${elsewhere}`}
        </figcaption>
      </figure>
      <OpenTable table={tables[taken]} places={places} chosen={place} />
    </>
  );
}

/* ---------- Screen 2 ---------- */

const NEST = (
  <>
    <path d="M0-20c9 0 12 6 11 12S6 4 0 4-10-2-11-8s2-12 11-12Z" fill="#F0C48A" />
    <path d="M-10-12c6 3 14 3 20 0M-11-6c7 3 15 3 22 0M-8 0c5 2 11 2 16 0" fill="none" stroke="#7A4E22" />
    <circle cy="-4" r="2.6" fill="#5B3A1E" />
  </>
);

const WASP = (
  <>
    <path d="M-1-2c-3-6 4-7 3-1" fill="#FFFFFF" />
    <path d="M-5 0c0-4 9-4 10 0-1 4-10 4-10 0Z" fill="#FFC857" />
    <path d="M-1.6-2.6v5.2M1.6-2.6v5.2" strokeWidth="1.5" />
  </>
);

const HEN = (
  <>
    <path d="M-3 0v-5M3 0v-5" strokeWidth="1.8" stroke="#F59E0B" />
    <path d="M-10-14c4 4 7 1 10-1l2-7c1-4 7-4 8 0l1 5c1 9-4 13-9 13-7 0-11-4-12-10Z" fill="#FFFFFF" />
    <path d="M4-24c0-4 3-3 3-1 2-3 4-1 3 1Z" fill="#C23B32" />
    <path d="M11-20l5 1.6-5 1.6Z" fill="#F59E0B" />
    <circle cx="7" cy="-20" r=".9" fill="#0E1A2B" />
  </>
);

const BRIDGE = (
  <>
    <path d="M2 38c10-4 30-4 40 0v5H2Z" fill="#BAE6FD" />
    <path d="M2 22h40v6H2Z" fill="#C23B32" />
    <path d="M8 28v12h5V28M31 28v12h5V28" fill="#7B8CA0" />
    <path d="M2 22C10 4 34 4 42 22M10 22v-7M18 22V10M26 22V10M34 22v-7" fill="none" strokeWidth="1.8" />
  </>
);

const HILL = (
  <>
    <path d="M2 42C8 28 14 8 22 8s14 20 20 34Z" fill="#36B9A0" />
    <path d="M15 18c4 4 10 4 14 0-2-6-4-10-7-10s-5 4-7 10Z" fill="#BFE9DE" />
    <path d="M22 8V1l8 3-8 3" fill="#FF7970" />
  </>
);

const TENT = (
  <>
    <path d="M22 4v5M22 4l7 2-7 2" fill="#FFC857" />
    <path d="M22 9 40 24H4Z" fill="#FF7970" />
    <path d="M22 9 28 24H16Z" fill="#FFFFFF" />
    <path d="M6 24h32v18H6Z" fill="#FFF8E6" />
    <path d="M12 24v18M32 24v18" stroke="#FF7970" strokeWidth="3.4" />
    <path d="M18 42c0-10 1-14 4-14s4 4 4 14Z" fill="#4C3EC4" />
  </>
);

const BANANAS = (
  <>
    <path d="M20 8c-2 14-8 22-17 25 3 4 14 4 22-7M22 8c1 16-2 26-9 32 6 2 15-4 17-18M24 8c5 10 6 20 3 30 6-1 12-10 8-22-2-5-6-7-11-8Z" fill="#FFC857" />
    <path d="M19 9l1-6h4l1 6Z" fill="#7A4E22" />
  </>
);

const PLATE = (
  <>
    <ellipse cx="22" cy="36" rx="20" ry="6.5" fill="#FFFFFF" />
    <path d="M10 34c0-10 12-12 12-2ZM22 34c0-10 13-11 12-1ZM15 36c0-10 13-10 12 0Z" fill="#E0A33E" />
  </>
);

const THING_ART: Readonly<Record<ThingArt, ReactNode>> = {
  wasps: (
    <>
      <path d="M2 8c12-4 26-2 40 0M30 7c2-3 5-4 8-4" fill="none" strokeWidth="3.4" stroke="#7A4E22" />
      <g transform="translate(20 34) scale(1.15)">{NEST}</g>
      <g transform="translate(37 24)">{WASP}</g>
      <g transform="translate(5 40)">{WASP}</g>
    </>
  ),
  pupils: (
    <>
      <path d="M4 42V22h36v20Z" fill="#FFF8E6" />
      <path d="M1 22 22 9l21 13Z" fill="#C23B32" />
      <path d="M18 42V31h8v11Z" fill="#0073A8" />
      <path d="M8 28h6v6H8ZM30 28h6v6h-6Z" fill="#BAE6FD" />
      <path d="M22 9V1h8v5h-8" fill="#FF7970" />
    </>
  ),
  bridge: BRIDGE,
  distance: (
    <>
      <path d="M2 43c10-16 16-10 20-18s8-8 18-10l2 6c-8 2-10 2-13 9-4 8-9 4-14 13Z" fill="#7B8CA0" />
      <path d="M8 14c0-9 12-9 12 0 0 5-6 11-6 11S8 19 8 14Z" fill="#FF7970" />
      <circle cx="14" cy="13.5" r="2.2" fill="#FFFFFF" />
      <path d="M31 9c0-8 11-8 11 0 0 4-5.5 9-5.5 9S31 13 31 9Z" fill="#FFC857" />
      <circle cx="36.5" cy="8.5" r="2" fill="#FFFFFF" />
    </>
  ),
  river: (
    <>
      <path d="M2 24c7-5 13 5 20 0s13 5 20 0v18H2Z" fill="#BAE6FD" />
      <path d="M6 34c5-4 9 3 14 0M24 38c5-4 9 3 14 0" fill="none" stroke="#009FE3" strokeWidth="1.8" />
      <path d="M19 4h7v36h-7Z" fill="#FFFFFF" />
      <path d="M19 10h4M19 16h4M19 22h4M19 28h4M19 34h4" stroke="#C23B32" strokeWidth="1.8" />
    </>
  ),
  teachers: (
    <>
      <path d="M12 6h30v22H12Z" fill="#0F766E" />
      <path d="M21 13h15M21 19h10" stroke="#FFFFFF" strokeWidth="1.8" />
      <Person seed={7} x={12} y={43} size={1.3} />
    </>
  ),
  tofu: PLATE,
  hill: HILL,
  circus: TENT,
  drums: (
    <>
      <path d="M6 20v16c0 8 30 8 30 0V20Z" fill="#FF7970" />
      <path d="M6 24l7 17 8-15 8 15 7-17" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
      <ellipse cx="21" cy="20" rx="15" ry="5.5" fill="#FFF8E6" />
      <path d="M17 17 4 6M25 17 40 5" strokeWidth="2.6" />
    </>
  ),
  bananas: BANANAS,
  building: (
    <>
      <path d="M4 42V24h36v18Z" fill="#FFF8E6" />
      <path d="M2 24 22 8l20 16Z" fill="#7B8CA0" />
      <path d="M9 42V26M16 42V26M28 42V26M35 42V26" strokeWidth="3.4" stroke="#DCE5EE" />
      <path d="M19 42V31h6v11Z" fill="#7A4E22" />
      <path d="M1 42h42" strokeWidth="2.4" />
    </>
  ),
};

/** Somebody who has been served, or who has not, right of the thing. */
const SERVED = (
  <Person seed={3} x={70} y={43} size={1.45} mood="glad">
    <path d="M-6-10l-6-9M6-10l6-9" strokeWidth="2.4" />
  </Person>
);

const THING_MISHAPS: Readonly<Partial<Record<ThingArt, ReactNode>>> = {
  wasps: (
    <>
      <Person seed={5} x={70} y={45} size={1.1}><path d="M-1.5-18h3" /></Person>
      <g transform="translate(70 16) scale(.8)">{NEST}</g>
      <g transform="translate(86 12)">{WASP}</g>
      <g transform="translate(55 24)">{WASP}</g>
    </>
  ),
  pupils: (
    <Person seed={3} x={72} y={44} size={1.5}>
      <path d="M-9-13h15v11H-9Z" fill="#C68F63" />
      <path d="M-6-10h9M-6-7h9M-6-4h5" stroke="#FFFFFF" />
    </Person>
  ),
  river: (
    <>
      <path d="M48 30c7-5 13 5 20 0s13 5 26 0v12H48Z" fill="#009FE3" />
      <g className="l74-leaves">
        <path d="M60 30v-9h24v9c-6 3-18 3-24 0ZM65 21v-7h14v7Z" fill="#FFFFFF" />
        <path d="M60 25c4 3 8-2 12 1s8-2 12 0M65 17c4 3 9 2 14 0" fill="none" stroke="#FF7970" strokeWidth="2.2" />
        <path d="M70 14V8M74 14V8" strokeWidth="2.2" />
      </g>
    </>
  ),
  teachers: (
    <>
      <ellipse cx="72" cy="37" rx="18" ry="5.5" fill="#FFFFFF" />
      <path d="M66 36c-1-6 4-9 8-7s6 7 2 8-9 2-10-1Z" fill="#FFE08A" />
      <path d="M72 22v-3M62 25l-2-3M82 25l2-3" stroke="#F59E0B" strokeWidth="1.8" />
    </>
  ),
  tofu: (
    <>
      <path d="M54 38c-2-14 34-16 34-3 0 8-32 10-34 3Z" fill="#E0A33E" />
      <ellipse cx="82" cy="35" rx="5.5" ry="7" fill="#5B3A1E" />
      <path d="M68 16c0-4 7-4 7 0 0 3-3.5 2-3.5 4.5M71.5 23.5v.1" fill="none" strokeWidth="2.2" />
    </>
  ),
  circus: (
    <>
      <path d="M48 42h46" strokeWidth="2" />
      <g transform="translate(72 41) scale(1.25)">{HEN}</g>
      <path d="M52 20l3 4M58 14l1 5M92 18l-3 4" stroke="#F59E0B" strokeWidth="2" />
    </>
  ),
  drums: (
    <Person seed={0} x={72} y={45} size={1.35}>
      <path d="M-6.5-22h13v-7h-13ZM6.5-27h8" fill="#B8C6D6" strokeWidth="1.6" />
    </Person>
  ),
  bananas: (
    <>
      <path d="M50 24h26v16H50Z" fill="#BFE9DE" />
      <circle cx="63" cy="32" r="4.5" fill="#FFFFFF" />
      <path d="M80 40c-4-6-1-16 3-20 0 8 0 10 4 12 3 2 5 4 6 8-4-3-7-3-8 0Z" fill="#FFC857" />
    </>
  ),
};

/** The whole day went into measuring. */
const WASTED = (
  <>
    <circle cx="60" cy="18" r="11" fill="#FFFFFF" />
    <path d="M60 11v7l5 4" fill="none" strokeWidth="2" />
    <Person seed={6} x={82} y={44} size={1.35}><path d="M-2-17.8h4M7-24c1.6 2 1.6 3.6 0 3.6s-1.6-1.6 0-3.6Z" fill="#BAE6FD" /></Person>
  </>
);

function ThingScene({ things, picks, onPick }: {
  readonly things: readonly Thing[];
  readonly picks: Picks;
  readonly onPick: (picks: Picks) => void;
}) {
  // Whose day went to another thing just now
  const [dropped, setDropped] = useState<string | null>(null);
  return (
    <>
      <Strip
        art={
          <Art box="0 0 60 48">
            <circle cx="24" cy="25" r="19" fill="#FFFFFF" />
            <path d="M24 13v12l8 6M24 6.5v3M24 40.5v3M5.5 25h3M39.5 25h3" fill="none" strokeWidth="2.2" />
            <path d="M40 44 54 24l4 3-14 19-5 1Z" fill="#FFC857" />
          </Art>
        }
      >
        <span aria-live="polite">
          Hari ini kamu cuma sempat mencatat satu hal.
          {dropped ? ` ${dropped} tidak jadi dicatat hari ini.` : ""}
        </span>
      </Strip>
      <ul className="l74-things">
        {things.map(({ art, name, ask }, at) => (
          <li key={name}>
            <Art box="0 0 44 46">{THING_ART[art]}</Art>
            <p>
              <strong>{name}</strong> {ask}
            </p>
            <div role="group" aria-label={name}>
              {SOURCES.map((source) => (
                <button
                  key={source}
                  type="button"
                  className="l74-button"
                  aria-pressed={picks[at] === source}
                  onClick={() => {
                    const before = picks.indexOf("today");
                    setDropped(source === "today" && before >= 0 && before !== at ? things[before].name : null);
                    onPick(pickSource(picks, at, source));
                  }}
                >
                  {SOURCE_NAMES[source]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ThingResults({ results }: { readonly results: readonly ThingResult[] }) {
  return (
    <ul className="l74-outcomes">
      {results.map(({ thing: { art, name }, yours, right, act }) => (
        <li key={name} className={right ? "l74-outcome--right" : "l74-outcome--wrong"}>
          <Art box="0 0 98 46">
            {THING_ART[art]}
            {right ? SERVED : yours === "today" ? WASTED : THING_MISHAPS[art]}
          </Art>
          <div>
            <h2>
              {name}, {SOURCE_NAMES[yours].toLowerCase()}
            </h2>
            <p>{act}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Screen 3 ---------- */

function Glass({ full }: { readonly full: boolean }) {
  return (
    <>
      <path d="M-5-14H5L3.5 0h-7Z" fill={full ? "#FF7970" : "#FFFFFF"} />
      {full ? (
        <>
          <path d="M-5-14c0-5 10-5 10 0Z" fill="#FFC4BF" />
          <path d="M1-16l4-8" strokeWidth="1.6" />
          <circle cx="-1.5" cy="-7" r="1.5" fill="#36B9A0" />
        </>
      ) : null}
    </>
  );
}

const SACK = (
  <>
    <path d="M-8 2c-3-8-1-14 1-17H7c2 3 4 9 1 17Z" fill="#D9B37A" />
    <path d="M-7-15c4 2 10 2 14 0M-4-8h8M-4-4h6" fill="none" stroke="#7A4E22" />
  </>
);

const HAT = <path d="M-10 0C-7-3-6-7 0-8c6 1 7 5 10 8-6 2.5-14 2.5-20 0Z" fill="#F0C48A" />;

const CRAYONS = (
  <>
    <path d="M-6-13v-5l1.5-3 1.5 3v5M-1.5-13v-5l1.5-3 1.5 3v5M3-13v-5l1.5-3L6-18v5" fill="#009FE3" />
    <path d="M-8-14H8V0H-8Z" fill="#FFC857" />
    <path d="M-5-9H5v4H-5Z" fill="#FFFFFF" />
  </>
);

const GOODS: Readonly<Record<EventArt, ReactNode>> = { ice: <Glass full />, sack: SACK, hat: HAT, crayon: CRAYONS };

/** Somebody at the event, with the goods or with what they found instead. */
function Guest({ art, seed, x, y, has }: { readonly art: EventArt; readonly seed: number; readonly x: number; readonly y: number; readonly has: boolean }) {
  const own: Readonly<Record<EventArt, ReactNode>> = {
    ice: <g transform="translate(9 -5) scale(.62)"><Glass full={has} /></g>,
    sack: has ? (
      <g transform="translate(0 1) scale(1.1 .8)">{SACK}</g>
    ) : (
      <path d="M-8 2c0-6 1-10 2-13H6c1 3 2 7 2 13ZM-7-3H7M-3-11v13M3-11v13" fill="#C7C0FA" stroke="#4C3EC4" />
    ),
    hat: has ? (
      <g transform="translate(0 -22)">{HAT}</g>
    ) : (
      <path d="M-13-21c4-8 20-10 27-3-7 5-20 7-27 3ZM-13-21c9-1 18-2 27-3" fill="#36B9A0" />
    ),
    crayon: has ? (
      <g transform="translate(9 -5) scale(.65)">{CRAYONS}</g>
    ) : (
      <>
        <path d="M6-5v-9l2-2v-3h3v3l2 2v9Z" fill="#C23B32" />
        <path d="M-8-5c2-3 3 1 5-2s3 1 5-1" fill="none" stroke="#C23B32" strokeWidth="1.8" />
      </>
    ),
  };
  return (
    <Person seed={seed} x={x} y={art === "sack" && has ? y - 7 : y} size={1.7} mood={has ? "glad" : "sad"}>
      {own[art]}
    </Person>
  );
}

/** Place and row of the goods in a pile, and how high one row is. */
const HEAP = [[0, 0], [22, 0], [44, 0], [66, 0], [11, 1], [33, 1], [55, 1], [22, 2], [44, 2]] as const;
const ROW_HEIGHTS: Readonly<Record<EventArt, number>> = { ice: 17, sack: 18, hat: 9, crayon: 17 };

function EventScene({ current, day, note }: { readonly current: EventCase; readonly day: number; readonly note: readonly string[] }) {
  const { art } = current;
  const { late, forgotten, doubled, missedInTime } = eventResult(current, day, note);
  const heap = (x: number, y: number) => (
    <g className="l74-arrives">
      {HEAP.map(([dx, row]) => (
        <g key={`${dx} ${row}`} transform={`translate(${x + dx} ${y - row * ROW_HEIGHTS[art]}) scale(1.15)`}>{GOODS[art]}</g>
      ))}
    </g>
  );
  let people: ReactNode;
  if (late) {
    // Everybody has gone home; what is left are the flags and the goods
    people = (
      <>
        {heap(136, 112)}
        <Person seed={2} x={104} y={116} size={1.8} mood="sad" />
        <path d="M28 106l8-3 5 5-8 3ZM54 118l7-2 3 5-7 2ZM70 98l6-1 1 5-6 1Z" fill="#FFFFFF" />
        <g transform="translate(46 100)">{HEN}</g>
      </>
    );
  } else if (forgotten.length > 0) {
    people = [30, 72, 114, 166, 208].map((x, i) => <Guest key={x} art={art} seed={i + 2} x={x} y={110 + (i % 2) * 8} has={i < 3} />);
  } else if (doubled.length > 0) {
    people = (
      <>
        {[26, 64, 102].map((x, i) => <Guest key={x} art={art} seed={i + 2} x={x} y={110 + (i % 2) * 8} has />)}
        {heap(146, 114)}
        <g transform={`translate(179 ${114 - 3 * ROW_HEIGHTS[art]})`}>{HEN}</g>
      </>
    );
  } else if (missedInTime > 0) {
    people = (
      <>
        <Person seed={2} x={130} y={92} size={2} mood="sad" />
        {heap(34, 118)}
        {heap(144, 118)}
        <g transform="translate(152 42) scale(1.2)">{QUESTION}</g>
      </>
    );
  } else {
    people = [30, 78, 126, 174, 222].map((x, i) => <Guest key={x} art={art} seed={i + 2} x={x} y={110 + (i % 2) * 8} has />);
  }
  return (
    <Art box="0 0 260 132">
      <path d="M2 102 128 64l130 38-128 28Z" fill="#DCE5EE" />
      <path d="M6 14c60 22 188 22 248 0" fill="none" strokeWidth="1.6" />
      {times(9).map((i) => {
        const x = 20 + i * 27;
        const y = 14 + 16 * (1 - ((x - 130) / 124) ** 2);
        return <path key={x} d={`M${x - 7} ${y}h14l-7 14Z`} fill={pick(SHIRTS, i)} />;
      })}
      {people}
    </Art>
  );
}

function Letter({ current, day, note }: { readonly current: EventCase; readonly day: number; readonly note: readonly string[] }) {
  return (
    <div className="l74-letter" role="group" aria-label="Pesan untuk dikirim" aria-live="polite">
      <p>
        Untuk {current.seller.toLowerCase()}, hari {DAYS[day]}: <strong>{writeNumber(totalOn(current, day))} {current.people}</strong>
      </p>
      <p>{note.length > 0 ? `Belum termasuk ${note.join(", ")}.` : "Tanpa catatan."}</p>
    </div>
  );
}

const WEEK = DAYS.slice(0, 6);

function ReportScene({ current, day, note, onWait, onNote }: {
  readonly current: EventCase;
  readonly day: number;
  readonly note: readonly string[];
  readonly onWait: () => void;
  readonly onNote: (note: readonly string[]) => void;
}) {
  const { art, event, seller, people, reports, deadline, eventDay } = current;
  return (
    <>
      <Strip art={<Art box="0 0 60 48"><Person seed={2} x={18} y={46} size={1.5} /><g transform="translate(44 44) scale(1.3)">{GOODS[art]}</g></Art>}>
        {event} hari {DAYS[eventDay]}. {seller} butuh jumlah {people} paling lambat {DAYS[deadline]}.
      </Strip>
      <ol className="l74-week" aria-label={`Hari ini ${DAYS[day]}`}>
        {WEEK.map((name, at) => (
          <li key={name} className={at === day ? "l74-now" : at < day ? "l74-past" : ""} aria-current={at === day ? "date" : undefined}>
            <span>
              {name.slice(0, 3)}
              <span className="ila-sr-only">{name.slice(3)}</span>
            </span>
            {at === deadline ? (
              <>
                <Art box="0 0 24 24"><path d="M6 23V2M6 3h14l-4 5 4 5H6" fill="#FF7970" strokeWidth="1.6" /></Art>
                <span className="ila-sr-only">, paling lambat</span>
              </>
            ) : null}
            {at === eventDay ? (
              <>
                <Art box="-14 -26 28 28">{GOODS[art]}</Art>
                <span className="ila-sr-only">, {event.toLowerCase()}</span>
              </>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="l74-reports" role="group" aria-label="Laporan tujuh nagari">
        {reports.map(({ nagari, count, day: comes }) => {
          const isIn = comes <= day;
          return (
            <button
              key={nagari}
              type="button"
              className="l74-button"
              aria-pressed={note.includes(nagari)}
              onClick={() => onNote(reports.map((one) => one.nagari).filter((one) => (one === nagari) !== note.includes(one)))}
            >
              <span>{nagari}</span>{" "}
              {isIn ? <strong key="in" className={comes === day ? "l74-comes" : ""}>{count} {people}</strong> : <span>belum ada</span>}
            </button>
          );
        })}
      </div>
      <p className="l74-hint">Ketuk nagari untuk menyebutnya di catatan.</p>
      <Letter current={current} day={day} note={note} />
      {day < lastDayOf(current) ? (
        <button type="button" className="l74-button l74-wait" onClick={onWait}>
          Tunggu sampai {DAYS[day + 1]}
        </button>
      ) : null}
    </>
  );
}

/* ---------- Screen 4 ---------- */

const TOPIC_ART: Readonly<Record<TopicArt, ReactNode>> = {
  signal: (
    <>
      <path d="M22 16 12 43h20ZM16 32h12M18.5 25h7" fill="#DCE5EE" strokeWidth="1.8" />
      <circle cx="22" cy="13" r="3" fill="#FF7970" />
      <path d="M14 20c-4-4-4-10 0-14M30 20c4-4 4-10 0-14M9 24C2 17 2 9 9 2M35 24c7-7 7-15 0-22" fill="none" stroke="#009FE3" strokeWidth="2" />
    </>
  ),
  restaurant: (
    <>
      <path d="M4 26h36c0 10-8 16-18 16S4 36 4 26Z" fill="#009FE3" />
      <path d="M6 26c2-8 10-9 14-6 4-5 16-3 18 6Z" fill="#FFFFFF" />
      <path d="M14 14c-3-4 3-5 0-10M22 13c-3-4 3-5 0-10M30 14c-3-4 3-5 0-10" fill="none" stroke="#7B8CA0" strokeWidth="1.8" />
    </>
  ),
  monkey: (
    <>
      <path d="M34 40c10-2 8-16 2-16" fill="none" strokeWidth="2.6" stroke="#7A4E22" />
      <path d="M12 42c-1-14 21-14 20 0Z" fill="#7A4E22" />
      <circle cx="9" cy="17" r="5" fill="#E9BE95" />
      <circle cx="35" cy="17" r="5" fill="#E9BE95" />
      <circle cx="22" cy="17" r="12.5" fill="#7A4E22" />
      <path d="M13 17c0-7 8-6 9-2 1-4 9-5 9 2 0 14-18 14-18 0Z" fill="#E9BE95" />
      <path d="M18 17h.1M26 17h.1M18 22.5c2 2.6 6 2.6 8 0" fill="none" strokeWidth="2.2" />
    </>
  ),
  waterfall: (
    <>
      <path d="M2 42V12c4-6 10-6 13-2v32ZM42 42V10c-4-6-10-5-13-1v33Z" fill="#7B8CA0" />
      <path d="M15 10c4-3 10-3 14 0v30H15Z" fill="#BAE6FD" />
      <path d="M19 14v20M24 12v24" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M8 42c4-7 24-7 28 0Z" fill="#009FE3" />
    </>
  ),
  tailor: (
    <>
      <path d="M12 8h18v5H12ZM12 33h18v5H12Z" fill="#F0C48A" />
      <path d="M14 13h14v20H14Z" fill="#6758E8" />
      <path d="M14 18h14M14 23h14M14 28h14" stroke="#C7C0FA" />
      <path d="M28 26c12-2 2 12 8 14" fill="none" stroke="#6758E8" strokeWidth="1.8" />
      <path d="M36 44V16" strokeWidth="2.4" />
    </>
  ),
  minibus: (
    <>
      <path d="M3 34V14c0-3 2-4 4-4h22l11 12v12Z" fill="#36B9A0" />
      <path d="M8 15h8v8H8ZM19 15h8v8h-8ZM30 15l6 8h-6Z" fill="#BAE6FD" />
      <path d="M3 28h37" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="12" cy="35" r="5" fill="#0E1A2B" />
      <circle cx="31" cy="35" r="5" fill="#0E1A2B" />
    </>
  ),
  snake: (
    <>
      <ellipse cx="21" cy="37" rx="17" ry="6" fill="#36B9A0" />
      <ellipse cx="21" cy="31" rx="12" ry="5" fill="#BFE9DE" />
      <path d="M17 31c-4-10 10-10 4-18-3-5 0-9 6-9 8 0 10 7 4 9-2 7-1 8-3 13-1 4-4 6-11 5Z" fill="#36B9A0" />
      <path d="M28 8h.1" strokeWidth="2.6" />
      <path d="M34 10l6 1M37 10.5l2-2" stroke="#C23B32" strokeWidth="1.6" fill="none" />
    </>
  ),
  firefly: (
    <>
      <path d="M2 3h40v40H2Z" fill="#0E1A2B" />
      <path d="M2 43c4-12 8-12 11-3 3-14 8-14 11 0 4-10 9-9 18 3Z" fill="#0F766E" />
      {[[10, 12], [22, 20], [33, 10], [35, 25], [14, 26]].map(([x, y]) => (
        <g key={x} stroke="none">
          <circle cx={x} cy={y} r="4" fill="#FFC857" fillOpacity=".35" />
          <circle cx={x} cy={y} r="1.9" fill="#FFE08A" />
        </g>
      ))}
    </>
  ),
  satay: (
    <>
      {[10, 22, 34].map((x) => (
        <g key={x}>
          <path d={`M${x} 3v40`} strokeWidth="2" stroke="#7A4E22" />
          <path d={`M${x - 4.5} 6h9v7h-9ZM${x - 4.5} 15h9v7h-9ZM${x - 4.5} 24h9v7h-9Z`} fill="#B0652B" />
        </g>
      ))}
    </>
  ),
  swing: (
    <>
      <path d="M4 43 12 4h20l8 39" fill="none" strokeWidth="3.2" stroke="#0073A8" />
      <path d="M17 5v24M27 5v14" strokeWidth="1.6" />
      <path d="M14 27l13 9-2 3-13-9Z" fill="#FFC857" />
      <path d="M27 22v3M27 28v2" strokeWidth="1.6" />
    </>
  ),
  cave: (
    <>
      <path d="M2 43C2 18 12 5 23 5s19 13 19 38Z" fill="#7B8CA0" />
      <path d="M12 43c0-16 4-24 11-24s10 8 10 24Z" fill="#0E1A2B" />
      <path d="M17 24l2 6 2-9M26 21l1 7 2-5" fill="#7B8CA0" />
      <path d="M22 43c0-8 6-7 14-6" fill="none" stroke="#FFC857" strokeWidth="2" />
    </>
  ),
  bee: (
    <>
      <path d="M17 18C8 6 20 0 23 14c5-13 16-6 6 5Z" fill="#E6F6FE" />
      <path d="M7 27c0-14 30-14 31 0-1 14-31 14-31 0Z" fill="#FFC857" />
      <path d="M18 17v20M26 17v20" strokeWidth="4" />
      <path d="M12 25h.1M10 30c1 2 3 2 4 1M38 27l4 1" fill="none" strokeWidth="2.2" />
    </>
  ),
  guard: (
    <>
      <path d="M7 43V20M37 43V20" strokeWidth="3" stroke="#7A4E22" />
      <path d="M5 34h34v6H5Z" fill="#D9A05B" />
      <path d="M1 21 22 6l21 15Z" fill="#C23B32" />
      <path d="M22 21v3" />
      <path d="M17 24h10v5H17Z" fill="#7A4E22" />
      <path d="M19 26.5h6" stroke="#FFC857" />
    </>
  ),
  music: (
    <>
      <path d="M14 34V8l22-5v26" fill="none" strokeWidth="3" />
      <path d="M14 13l22-5" strokeWidth="3" />
      <ellipse cx="9" cy="35" rx="6.5" ry="5" fill="#6758E8" />
      <ellipse cx="31" cy="30" rx="6.5" ry="5" fill="#6758E8" />
    </>
  ),
  honey: (
    <>
      <path d="M8 16h28v22c0 6-28 6-28 0Z" fill="#FFC857" />
      <path d="M10 8h24v8H10Z" fill="#C23B32" />
      <path d="M13 22h18v11H13Z" fill="#FFFFFF" />
      <path d="M22 24.5l4 2v3l-4 2-4-2v-3Z" fill="#F59E0B" />
    </>
  ),
};

/** What became of the one who asked, right of the topic. */
const SHELF_MISHAPS: Readonly<Record<Mishap, ReactNode>> = {
  place: (
    <>
      <path d="M84 44V8" strokeWidth="3" stroke="#7A4E22" />
      <path d="M74 9h17l5 5-5 5H74Z" fill="#FFC857" />
      <path d="M94 23H77l-5 5 5 5h17Z" fill="#BAE6FD" />
      <Person seed={3} x={60} y={44} size={1.3} mood="sad" />
    </>
  ),
  year: (
    <>
      <path d="M54 8h30v35H54Z" fill="#EAD9AE" />
      <path d="M59 16h20M59 22h20M59 28h14" stroke="#9A6000" />
      <path d="M84 8c-8 0-14 5-15 13M84 14c-5 0-9 3-10 8M84 8 69 24M84 8l-7 17" fill="none" stroke="#7B8CA0" />
      <circle cx="69" cy="35" r="2.6" fill="#0E1A2B" />
      <path d="M69 24v8M65 33l-3-2M65 36l-3 2M73 33l3-2M73 36l3 2" fill="none" />
    </>
  ),
  topic: (
    <>
      <Person seed={5} x={62} y={44} size={1.4} mood="sad" />
      <g transform="translate(83 22)">{QUESTION}</g>
    </>
  ),
  alone: (
    <>
      <Person seed={6} x={62} y={44} size={1.4}><path d="M-2-17.8h4" /></Person>
      <circle cx="82" cy="22" r="8" fill="#E6F6FE" strokeWidth="2.6" />
      <path d="M76 28 68 37" strokeWidth="3.6" />
    </>
  ),
};

function ShelfScene({ current, answers, onAnswer }: {
  readonly current: ShelfCase;
  readonly answers: Answers;
  readonly onAnswer: (answers: Answers) => void;
}) {
  const [active, setActive] = useState(0);
  const { tables, requests } = current;
  const { who, ask } = requests[active];
  const choose = (answer: Answer) =>
    onAnswer(answers.map((one, i) => (i !== active ? one : one === answer ? null : answer)));
  return (
    <>
      <div className="l74-askers" role="group" aria-label="Empat penanya">
        {requests.map((request, at) => {
          const answer = answers[at];
          return (
            <button
              key={request.who}
              type="button"
              aria-label={`${request.who}, ${answer === null ? "belum dijawab" : `jawabanmu: ${writeAnswer(current, answer)}`}`}
              aria-pressed={active === at}
              onClick={() => setActive(at)}
            >
              <Art box="0 0 72 48">
                {TOPIC_ART[request.art]}
                {answer === null ? (
                  <g transform="translate(58 24)">{QUESTION}</g>
                ) : (
                  <g transform="translate(48 6)">
                    <path d="M0 0h20v26H0Z" fill="#FFFFFF" />
                    {answer === "none" ? <path d="M5 13h10" strokeWidth="2.4" /> : <path d="M0 0h20v6H0ZM4 11h12M4 16h12M4 21h8" fill="#009FE3" />}
                  </g>
                )}
              </Art>
              {request.who}
            </button>
          );
        })}
      </div>
      <p className="l74-ask" aria-live="polite">
        {who}: “{ask}”
      </p>
      <div className="l74-rack l74-rack--six" role="group" aria-label={`Jawaban untuk ${who}`}>
        {tables.map(({ title, area, year }, at) => (
          <button
            key={writeAnswer(current, at)}
            type="button"
            className="l74-sheet"
            aria-label={writeAnswer(current, at)}
            aria-pressed={answers[active] === at}
            onClick={() => choose(at)}
          >
            <strong>{title}</strong>
            <span>{area}</span>
            <span>{year}</span>
          </button>
        ))}
        <button type="button" className="l74-button" aria-pressed={answers[active] === "none"} onClick={() => choose("none")}>
          {NONE_NAME}
        </button>
      </div>
    </>
  );
}

function ShelfResults({ current, results }: { readonly current: ShelfCase; readonly results: readonly RequestResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat permintaan">
      <ul className="l74-outcomes">
        {results.map(({ request: { art, who, ask }, yours, fits, mishap, act }) => (
          <li key={who} className={mishap ? "l74-outcome--wrong" : "l74-outcome--right"}>
            <Art box="0 0 98 46">
              {TOPIC_ART[art]}
              {mishap ? SHELF_MISHAPS[mishap] : SERVED}
            </Art>
            <div>
              <h2>
                {who}: “{ask}”
              </h2>
              <p>{act}</p>
              <dl>
                <dt>Jawabanmu</dt>
                <dd>{writeAnswer(current, yours)}</dd>
                {mishap ? (
                  <>
                    <dt>Yang pas</dt>
                    <dd>{writeAnswer(current, fits)}</dd>
                  </>
                ) : null}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** Somebody asks, one table on the rack answers, and it arrives in time. */
function SummaryArt() {
  return (
    <svg
      className="l74-summary-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Seseorang bertanya, satu tabel di rak menjawabnya, dan tabel itu sampai tepat waktu."
    >
      <g {...INK} strokeWidth="1.8">
        <g strokeWidth=".9">
          <Person seed={1} x={52} y={150} size={3.6} />
          <g transform="translate(98 62) scale(2.2)">{QUESTION}</g>
        </g>
        <path d="M136 142h166v10H136Z" fill="#B87F42" />
        <path d="M136 142l12-8h166l-12 8ZM302 142l12-8v10l-12 8Z" fill="#D9A05B" />
        {[150, 254].map((x) => (
          <g key={x}>
            <path d={`M${x} 80h40v58h-40Z`} fill="#FFFFFF" />
            <path d={`M${x} 80h40v13h-40ZM${x + 7} 104h26M${x + 7} 115h26M${x + 7} 126h16`} fill="#DCE5EE" />
          </g>
        ))}
        <path d="M198 42h48v68h-48Z" fill="#FFFFFF" />
        <path d="M198 42h48v16h-48ZM206 72h32M206 84h32M206 96h20" fill="#009FE3" />
        <path d="M222 132v-14M215 124l7-7 7 7" fill="none" stroke="#009FE3" strokeWidth="3.4" />
        <path d="M324 88h26m-9-8 10 8-10 8" fill="none" strokeWidth="3" />
        <circle cx="394" cy="88" r="33" fill="#FFFFFF" />
        <path d="M394 66v22l15 10M394 58v4M394 114v4M364 88h4M420 88h4" fill="none" strokeWidth="3.4" />
        <path d="M394 88V60a28 28 0 0 1 24 42Z" fill="#BAE6FD" fillOpacity=".7" stroke="none" />
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly taken: number | null;
  readonly place: number | null;
  readonly picks: Picks;
  readonly day: number;
  readonly note: readonly string[];
  readonly answers: Answers;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  taken: null,
  place: null,
  picks: NO_PICKS,
  day: 0,
  note: [],
  answers: NO_ANSWERS,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_74_TOTAL_STEPS }, () => newWork(0));

export function Langkah74({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-4", LESSON_74_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 4)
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

  /** The result card and the button after sending, on the first three screens. */
  const judge = (outcome: Outcome | null, retryLabel: string, right: IlaDockFeedback) => {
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
    const errand = errandOf(round);
    const { taken, place } = work;
    instruction = {
      task: "Jawab satu permintaan data.",
      how: "Ada lima tabel di rak. Buka satu, lalu ketuk tempat yang harus didatangi. Kamu boleh melihat semuanya dulu.",
    };
    if (sent && taken !== null && place !== null) {
      const outcome = errandOutcome(errand, taken, place);
      hint = {
        explain: "Judul yang mirip belum tentu menjawab. Sebelum membuka tabel, baca lagi apa yang ia cari. Tempat yang pas tidak selalu yang angkanya paling besar.",
        ask: "Tabelnya harus berisi apa, dan ia mencari angka yang besar atau yang kecil?",
      };
      judge(outcome, "Bantu yang lain", {
        kind: "right",
        label: errand.done,
        whyText: "Tabelnya memuat yang ditanyakan. Judul lain boleh mirip, angkanya boleh lebih besar.",
        term: { lead: "Sejauh mana data memenuhi kebutuhan orang yang memakainya, itu namanya", name: "Relevansi" },
      });
      screen = (
        <section className="ila-card l74-stage" aria-label="Yang terjadi di sana">
          <VisitScene errand={errand} taken={taken} place={place} right={outcome === null} />
        </section>
      );
    } else {
      primaryLabel = "Berangkat";
      primaryDisabled = taken === null || place === null;
      screen = (
        <section className="ila-card l74-stage" aria-label="Permintaan dan rak tabel">
          <ErrandScene key={round} errand={errand} taken={taken} place={place} onChange={change} />
        </section>
      );
    }
  } else if (step === 1) {
    const things = thingCaseOf(round);
    const { picks } = work;
    const chosen = picks.filter((one) => one !== null);
    instruction = {
      task: "Pilih data untuk tiga permintaan.",
      how: "Pakai tabel yang sudah ada, atau catat hari ini. Mencatat makan waktu seharian, jadi cukup untuk satu hal saja.",
    };
    if (sent) {
      const results = thingResults(things, chosen);
      hint = {
        explain: "Makin cepat sesuatu berubah, makin baru datanya harus. Catat sendiri hanya kalau tabel tahun ini pun sudah ketinggalan.",
        ask: "Hal ini berubah tiap hari, tiap tahun, atau hampir tidak pernah?",
      };
      judge(thingsOutcome(results), "Coba permintaan lain", {
        kind: "right",
        label: "Ketiganya bisa dipakai, dan harimu tidak terbuang.",
        whyText: "Boleh setua apa datanya? Tergantung seberapa cepat hal itu berubah.",
      });
      screen = (
        <section className="ila-card l74-stage" aria-label="Yang terjadi dengan tiga permintaan">
          <ThingResults results={results} />
        </section>
      );
    } else {
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = chosen.length < picks.length;
      screen = (
        <section className="ila-card l74-stage" aria-label="Tiga permintaan">
          <ThingScene key={round} things={things} picks={picks} onPick={(next) => change({ picks: next })} />
        </section>
      );
    }
  } else if (step === 2) {
    const current = eventCaseOf(round);
    const { day, note } = work;
    instruction = {
      task: "Kirim jumlahnya ke yang menunggu.",
      how: "Laporan tujuh nagari masuk sedikit demi sedikit. Kirim hari ini, atau tunggu sampai besok. Catatan boleh diisi, boleh juga tidak.",
    };
    if (sent) {
      const outcome = eventOutcome(current, day, note);
      hint = {
        explain: "Laporan masih bisa bertambah, tetapi angka yang lewat batas tidak terpakai lagi. Di catatan, sebutkan hanya nagari yang masih “belum ada”.",
        ask: "Sampai hari apa kamu boleh menunggu, dan siapa yang belum masuk hari itu?",
      };
      judge(outcome, "Coba acara lain", {
        kind: "right",
        label: current.done,
        whyText: eventReason(current, note),
        term: { lead: "Seberapa cepat data sampai ke yang membutuhkannya, itu namanya", name: "Aktualitas" },
      });
      screen = (
        <section className="ila-card l74-stage" aria-label="Yang terjadi di acaranya">
          <div className={`l74-visit ${outcome ? "l74-here" : ""}`}>
            <EventScene current={current} day={day} note={note} />
          </div>
          <Letter current={current} day={day} note={note} />
        </section>
      );
    } else {
      primaryLabel = "Kirim hari ini";
      screen = (
        <section className="ila-card l74-stage" aria-label="Laporan yang masuk">
          <ReportScene
            key={round}
            current={current}
            day={day}
            note={note}
            onWait={() => change({ day: day + 1 })}
            onNote={(next) => change({ note: next })}
          />
        </section>
      );
    }
  } else {
    const current = shelfCaseOf(round);
    const { answers } = work;
    const given = answers.filter((one) => one !== null);
    if (!sent) {
      instruction = {
        task: "Jawab empat permintaan.",
        how: "Ketuk penanyanya, lalu pilih satu tabel dari rak, atau jawab belum ada. Keempatnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = given.length < answers.length;
      screen = (
        <section className="ila-card l74-stage" aria-label="Empat permintaan dan enam tabel">
          <ShelfScene key={round} current={current} answers={answers} onAnswer={(next) => change({ answers: next })} />
        </section>
      );
    } else {
      const results = shelfResults(current, given);
      const wrong = shelfOutcome(results);
      if (wrong) {
        hint = {
          explain: "Judul tabel bisa memakai kata lain, jadi cocokkan artinya. Cocokkan juga wilayahnya, dan tahunnya kalau disebut. “Belum ada” juga jawaban, tetapi periksa dulu seluruh raknya.",
          ask: "Ada tabel yang cocok di semuanya, atau hanya mirip?",
        };
        feedback = { kind: "wrong", label: wrong };
        primaryLabel = "Jawab yang lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Tidak ada yang berangkat ke tempat yang keliru.",
          whyText: "Kamu melihat isi, wilayah, dan tahunnya. Kalau tabelnya tidak ada, penanyanya tahu harus bertanya ke tempat lain.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <ShelfResults current={current} results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.4"
      resultCard
      currentStep={step}
      totalSteps={LESSON_74_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan jawabanmu."}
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
          conceptTitle="Relevansi dan Aktualitas"
          visual={<SummaryArt />}
          ruleText="Pilih data yang menjawab pertanyaannya, bukan yang judulnya mirip. Makin cepat sesuatu berubah, makin baru datanya harus. Kalau belum lengkap, beri catatan. Kalau tidak ada, jawab belum ada."
          conceptNote={
            <>
              Aktualitas dilihat dari <strong>jeda antara akhir periode data dan hari terbitnya</strong>. Makin pendek jedanya, makin aktual.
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
