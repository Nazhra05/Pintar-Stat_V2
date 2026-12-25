"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useDragControls, type PanInfo } from "motion/react";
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
  ACTIONS,
  ACTION_NAMES,
  LESSON_83_TOTAL_STEPS,
  NO_DECISION,
  bannerOf,
  noteText,
  proposalCaseOf,
  proposalResults,
  repairCaseOf,
  repairOutcome,
  tableCaseOf,
  tableOutcome,
  type Cargo,
  type Decision,
  type Mishap,
  type Proposal,
  type ProposalResult,
  type Repair,
  type RepairCase,
  type Scene,
  type StuckNote,
  type TableArt,
  type TableCase,
  type TopicArt,
} from "@/domain/learning/kelas-8-3";
import "./langkah-8-3.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l83-art ${className}`} viewBox={box} aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- People, standing on (x, y), about 26 high ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

type Mood = "glad" | "sad";

function Person({ seed, x, y, size = 1.7, mood = "glad", hair = "#2B2118", shirt, children }: {
  readonly seed: number;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly mood?: Mood;
  readonly hair?: string;
  readonly shirt?: string;
  /** What this person holds or wears, in front of them. */
  readonly children?: ReactNode;
}) {
  const covered = seed % 3 === 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={shirt ?? pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {covered ? null : <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={hair} />}
      <path
        d={mood === "glad" ? "M-1.6 0c.8 1.3 2.4 1.3 3.2 0" : "M-1.6 1c.8-1.2 2.4-1.2 3.2 0"}
        transform={`translate(0 ${covered ? -20 : -18.8})`}
        fill="none"
        strokeWidth=".9"
      />
      {children}
    </g>
  );
}

const GRAY = "#DCE5EE";
const PARTY_HAT = <path d="M-4-24.5 0-35l4 10.5Z" fill="#FFC857" />;
const UMBRELLA = (
  <>
    <path d="M9-9v-23" strokeWidth="1.4" />
    <path d="M-8-30c3-13 31-13 34 0-4-3-7-3-10 0-4-3-10-3-14 0-3-3-6-3-10 0Z" fill="#4A5B70" />
  </>
);
const TEARS = <path d="M-2.4-18v3M2.4-18v3" stroke="#009FE3" strokeWidth="1.3" />;
const TIE = <path d="M-1.4-14.6h2.8L2-7 0-4.6-2-7Z" fill="#C23B32" strokeWidth=".8" />;

const QUESTION = (
  <>
    <path d="M-10-20h20v15H1l-5 5v-5h-6Z" fill="#FFFFFF" />
    <path d="M-2.8-14.5c0-3.4 5.6-3.4 5.6 0 0 2.2-2.8 1.9-2.8 4M0-8v.1" fill="none" strokeWidth="1.7" />
  </>
);

function Words({ x, y, size = 14, children }: { readonly x: number; readonly y: number; readonly size?: number; readonly children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill="#0E1A2B" stroke="none">
      {children}
    </text>
  );
}

const ground = (fill: string) => <path d="M4 122 160 76l156 46-156 44Z" fill={fill} />;

const MOON = <path d="M10-12a13 13 0 1 0 4 19A11 11 0 0 1 10-12Z" fill="#FFC857" />;

/* ---------- Screen 1: what the office does with the table ---------- */

/** A coconut palm on (0, 0), about 100 high. */
const PALM = (
  <>
    <path d="M-5 0c3-34 3-62 8-88l6 1C7-60 7-32 6 0Z" fill="#B87F42" />
    <path d="M0-20h6M1-40h6M3-60h5" />
    <path d="M6-88c-14-14-30-10-36 2 14-6 24-4 36-2ZM6-88C0-106-14-110-24-104c14 2 22 8 30 16ZM6-88c2-18 18-24 30-16-14 0-22 8-30 16ZM6-88c14-10 30-6 36 6-14-8-24-8-36-6Z" fill="#36B9A0" />
    <circle cx="1" cy="-83" r="4" fill="#7A4E22" />
    <circle cx="10" cy="-82" r="4" fill="#7A4E22" />
  </>
);

/** A tower on (0, 0) with waves around its top. */
const TOWER = (
  <>
    <path d="M-16 0-3-84h6L16 0M-13-20h26M-10-40h20M-7-60h14M-13-20 10-40M13-20-10-40M-10-40 7-60M10-40-7-60" fill="none" strokeWidth="2.6" />
    <circle cy="-88" r="5" fill="#FF7970" />
    <g className="l83-pulses" fill="none" stroke="#009FE3" strokeWidth="2.6">
      <path d="M-12-98a16 16 0 0 0 0 20M12-98a16 16 0 0 1 0 20M-20-105a26 26 0 0 0 0 34M20-105a26 26 0 0 1 0 34" />
    </g>
  </>
);

const CAKE = (
  <>
    <path d="M-30 0v-16h60V0c-12 7-48 7-60 0Z" fill="#FFC4BF" />
    <path d="M-30-16c12 7 48 7 60 0-12-6-48-6-60 0Z" fill="#FFFFFF" />
    <path d="M-18-18v-14h36v14c-8 4-28 4-36 0Z" fill="#FF7970" />
    <path d="M-18-32c8 4 28 4 36 0-8-4-28-4-36 0Z" fill="#FFFFFF" />
    <path d="M-9-33v-9M0-32v-11M9-33v-9" strokeWidth="2.4" stroke="#009FE3" />
    <path d="M-9-44v-2M0-45v-2M9-44v-2" strokeWidth="3.4" stroke="#F59E0B" />
  </>
);

/** With `training` two small wheels beside the back one. */
function Bicycle({ training = false, ribbon = false }: { readonly training?: boolean; readonly ribbon?: boolean }) {
  return (
    <>
      <g fill="none" strokeWidth="2.4">
        <circle cx="-15" cy="-10" r="10" />
        <circle cx="15" cy="-10" r="10" />
      </g>
      <path d="M-15-10-7-26h16L0-10h-15M-7-26 0-10M9-26l6 16M9-26l-1-6h7M-11-29h8" fill="none" stroke="#C23B32" strokeWidth="2.6" />
      {training ? (
        <>
          <path d="M-15-10h-9v4" fill="none" strokeWidth="1.8" />
          <circle cx="-24" cy="-4" r="4" fill="#FFC857" />
          <circle cx="-9" cy="-4" r="4" fill="#FFC857" />
        </>
      ) : null}
      {ribbon ? <path d="M0-22c-9-9-15 3 0 3s9-12 0-3l-6 13M0-20l6 11" fill="none" strokeWidth="3" /> : null}
    </>
  );
}

const TROPHY = (
  <>
    <path d="M-18 0h36v-8h-36ZM-4-8v-12h8v12Z" fill="#B87F42" />
    <path d="M-20-62c-14 0-12 24 6 24M20-62c14 0 12 24-6 24" fill="none" strokeWidth="3" />
    <path d="M-20-68h40c0 28-6 48-20 48s-20-20-20-48Z" fill="#FFC857" />
  </>
);

const STAIRS = <path d="M-44 0v-12h22v-12H0v-12h22v-12h22V0Z" fill="#B8C6D6" />;

const RAIN = (
  <path
    d="M8 0 4 10M26 4l-4 10M44 0l-4 10M62 4l-4 10M80 0l-4 10M16 24l-4 10M34 28l-4 10M54 24l-4 10M72 28l-4 10M90 24l-4 10"
    stroke="#009FE3"
    strokeWidth="2.2"
  />
);

const LENS = (
  <>
    <circle cx="13" cy="-9" r="4.6" fill="#E6F6FE" strokeWidth="1.6" />
    <path d="M9.6-5.8 6-3" strokeWidth="2.4" />
  </>
);

/** Left what the office does, right those who are not in the figure: they stay the same. */
const TABLE_SCENES: Readonly<Record<TableArt, (fooled: boolean) => ReactNode>> = {
  phone: (fooled) => (
    <>
      <g transform="translate(262 134)">{PALM}</g>
      {fooled ? (
        <>
          <g transform="translate(100 132) scale(1.15)">{CAKE}</g>
          <Person seed={0} x={42} y={132}>{PARTY_HAT}</Person>
          <Person seed={3} x={158} y={130}>{PARTY_HAT}</Person>
          <Person seed={2} x={190} y={142}>{PARTY_HAT}</Person>
          <g className="l83-climbs">
            <Person seed={5} x={268} y={98} size={1.4} mood="sad"><path d="M4-12c6-1 6-6 4-9M7-22l3 3" fill="none" strokeWidth="2.6" /></Person>
          </g>
          <g transform="translate(296 60)">{QUESTION}</g>
        </>
      ) : (
        <>
          <g className="l83-grows" transform="translate(148 130) scale(1.1)">{TOWER}</g>
          <Person seed={0} x={60} y={132}><path d="M5-22h4v7H5Z" fill="#009FE3" /></Person>
          <Person seed={5} x={216} y={146}><path d="M5-22h4v7H5Z" fill="#009FE3" /></Person>
        </>
      )}
    </>
  ),
  bicycle: (fooled) => (
    <>
      {fooled ? (
        <>
          <path d="M66 132v-16h70v16Z" fill="#7B8CA0" />
          <g transform="translate(101 116) scale(1.15)"><Bicycle ribbon /></g>
          <Person seed={0} x={34} y={138} mood="sad" shirt="#4A5B70">{TEARS}{UMBRELLA}</Person>
          <Person seed={3} x={166} y={136} mood="sad" shirt="#4A5B70">{TEARS}{UMBRELLA}</Person>
          <path d="M214 134c0-22 84-22 84 0s-84 22-84 0Z" fill="none" strokeDasharray="4 6" strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M70 140l6-17 6 17ZM132 148l6-17 6 17Z" fill="#F59E0B" />
          <Person seed={3} x={190} y={136}><path d="M6-10l9-6" fill="none" strokeWidth="2.6" /></Person>
        </>
      )}
      <g className="l83-rolls">
        <g transform="translate(256 142) scale(1.2)"><Bicycle training /></g>
        <Person seed={2} x={252} y={114} size={1.2} mood={fooled ? "sad" : "glad"} />
      </g>
    </>
  ),
  exercise: (fooled) => (
    <>
      <g transform="translate(252 142)">{STAIRS}</g>
      {fooled ? (
        <>
          <g className="l83-grows" transform="translate(96 134) scale(1.1)">{TROPHY}</g>
          <Person seed={0} x={40} y={134}>{PARTY_HAT}</Person>
          <Person seed={3} x={154} y={134}>{PARTY_HAT}</Person>
          <Person seed={2} x={240} y={118} mood="sad">
            <path d="M-9-25l-3-2M-9-20h-4M9-25l3-2M9-20h4" stroke="#009FE3" strokeWidth="1.6" />
          </Person>
          <g transform="translate(276 72)">{QUESTION}</g>
        </>
      ) : (
        [36, 86, 136, 186].map((x, i) => (
          <g key={x} className="l83-hops">
            <Person seed={[0, 3, 5, 2][i]} x={x} y={i % 2 ? 144 : 132}>
              <path d="M-5-11-12-23M5-11l7-12" fill="none" strokeWidth="2.8" />
            </Person>
          </g>
        ))
      )}
    </>
  ),
  shelter: (fooled) => (
    <>
      <path d="M214 134h84v-7h-84Z" fill="#D9A05B" />
      <path d="M222 134v10M290 134v10" strokeWidth="3" />
      <path d="M306 146V66" strokeWidth="3" />
      <circle cx="306" cy="62" r="10" fill="#009FE3" />
      {fooled ? (
        <>
          <path d="M78 136l64-20 34 22-62 18Z" fill="#FFE08A" stroke="none" />
          <Person seed={0} x={52} y={132}>{LENS}</Person>
          <Person seed={3} x={128} y={122}>{LENS}</Person>
          <Person seed={4} x={92} y={156}>{LENS}</Person>
          <g transform="translate(148 74)">{QUESTION}</g>
          <Person seed={2} x={244} y={130} mood="sad" />
          <Person seed={5} x={272} y={130} mood="sad" />
          <g className="l83-falls" transform="translate(212 56)">{RAIN}</g>
        </>
      ) : (
        <>
          <Person seed={2} x={244} y={130} />
          <Person seed={5} x={272} y={130} />
          <g className="l83-arrives">
            <path d="M220 134V78M294 134V78" strokeWidth="3" />
            <path d="M206 80l14-16h74l14 16Z" fill="#FF7970" />
          </g>
          <g transform="translate(212 24)">{RAIN}</g>
          <Person seed={3} x={150} y={142}><path d="M6-10l8-8M11-21l6 6" fill="none" strokeWidth="3" /></Person>
          <path d="M60 144h58l-8-9H68Z" fill="#FF7970" />
        </>
      )}
    </>
  ),
};

const TABLE_GROUND: Readonly<Record<TableArt, string>> = {
  phone: "#BFE9DE",
  bicycle: "#DCE5EE",
  exercise: "#F0E2CC",
  shelter: "#DCE5EE",
};

function TableScene({ current, fooled }: { readonly current: TableCase; readonly fooled: boolean }) {
  return (
    <Art box="0 0 320 168" className="l83-scene">
      {ground(TABLE_GROUND[current.art])}
      {TABLE_SCENES[current.art](fooled)}
      {fooled ? (
        <g className="l83-arrives">
          <path d="M8 16 34 28M178 28l26-12" fill="none" strokeWidth="2" />
          <path d="M34 14h144v32H34Z" fill={bannerOf(current).startsWith("Naik") ? "#FFC857" : "#DCE5EE"} />
          <Words x={106} y={37} size={20}>{bannerOf(current)}</Words>
        </g>
      ) : null}
    </Art>
  );
}

/** The table on the desk. Without `held` the years cannot be pressed; without `onTake` nothing can. */
function YearTable({ current, note, held = null, over = null, onStick, onTake }: {
  readonly current: TableCase;
  readonly note: StuckNote | null;
  readonly held?: number | null;
  readonly over?: number | null;
  readonly onStick?: (year: number) => void;
  readonly onTake?: () => void;
}) {
  const { title, total, unit, years, values, sentences } = current;
  return (
    <div className="l83-table" role="group" aria-label={`Tabel ${title}`}>
      <h2>{title}</h2>
      <p>Dari {total} {unit}</p>
      {years.map((year, at) => (
        <div key={year} className={`l83-row ${over === at ? "l83-row--over" : ""}`} data-year>
          <button
            type="button"
            className="l83-year"
            aria-label={`Tahun ${year}: ${values[at]} ${unit}`}
            disabled={held === null}
            onClick={() => onStick?.(at)}
          >
            <span>{year}</span>
            <strong>{values[at]}</strong>
          </button>
          {note?.year === at ? (
            <button
              type="button"
              className="l83-stuck"
              aria-label={`Lepas catatan dari ${year}: ${sentences[note.sentence].text}`}
              disabled={!onTake}
              onClick={onTake}
            >
              {sentences[note.sentence].text}
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

const PAD = (
  <>
    <path d="M6 8 36 4l6 28-30 5Z" fill="#F6D365" />
    <path d="M5 6 35 3l4 27-30 4Z" fill="#FFE58F" />
    <path d="M11 14l20-2.4M12 20l20-2.4M13 26l12-1.4" fill="none" />
    <path d="M44 8 32 27l-4 3 1-5L41 6Z" fill="#FF7970" />
  </>
);

const yearAt = (event: Event, info: PanInfo) =>
  dropTargetAt((event.target as Element).closest(".l83-stage")?.querySelectorAll("[data-year]"), info);

/** A sentence of the pad: tap it and then a year, or drag it there. */
function Slip({ text, held, onTap, onHover, onDrop }: {
  readonly text: string;
  readonly held: boolean;
  readonly onTap: () => void;
  readonly onHover: (year: number | null) => void;
  readonly onDrop: (year: number | null) => void;
}) {
  const dragged = useRef(false);
  const controls = useDragControls();
  return (
    <motion.button
      type="button"
      className="l83-slip"
      aria-pressed={held}
      drag
      dragControls={controls}
      dragListener={false}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 0.94, zIndex: 20 }}
      onPointerDown={(event) => {
        dragged.current = false;
        // The words have to let the page scroll: five slips fill the screen of a phone
        if (event.pointerType === "mouse" || (event.target as Element).closest(".l83-grip")) controls.start(event);
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(yearAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(yearAt(event, info));
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <svg className="l83-grip" viewBox="0 0 16 24" aria-hidden="true">
        <path d="M5 6h.1M11 6h.1M5 12h.1M11 12h.1M5 18h.1M11 18h.1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span>{text}</span>
    </motion.button>
  );
}

function PublishScene({ current, note, onNote }: {
  readonly current: TableCase;
  readonly note: StuckNote | null;
  readonly onNote: (note: StuckNote | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const stick = (sentence: number | null, year: number | null) => {
    if (sentence === null || year === null) return;
    onNote({ sentence, year });
    setHeld(null);
  };
  return (
    <>
      <div className="l83-strip">
        <Art box="0 0 44 58"><Person seed={3} x={22} y={57} size={1.95} /></Art>
        <p>Rekanmu: “{current.colleague}”</p>
      </div>
      <YearTable
        current={current}
        note={note}
        held={held}
        over={over}
        onStick={(year) => stick(held, year)}
        onTake={() => {
          setHeld(note?.sentence ?? null);
          setOpen(true);
          onNote(null);
        }}
      />
      <div className="l83-desk">
        <button type="button" className="l83-pad" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Art box="0 0 48 40">{PAD}</Art>
          Kertas catatan
        </button>
        {open ? (
          <div className="l83-slips" role="group" aria-label="Lima kalimat">
            <p>Pilih satu kalimat, lalu tempel di salah satu tahun.</p>
            {current.sentences.map(({ text }, at) =>
              note?.sentence === at ? null : (
                <Slip
                  key={text}
                  text={text}
                  held={held === at}
                  onTap={() => {
                    setHeld(held === at ? null : at);
                    // On a phone the years are above the edge by now
                    if (held !== at) {
                      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                      document.querySelector(".l83-table")?.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" });
                    }
                  }}
                  onHover={setOver}
                  onDrop={(year) => stick(at, year)}
                />
              )
            )}
          </div>
        ) : null}
      </div>
    </>
  );
}

/* ---------- Screens 2 and 3: small pictures, 48 by 48 ---------- */

const SCOOTER = (
  <>
    <circle cx="12" cy="37" r="6.5" fill="#4A5B70" />
    <circle cx="38" cy="37" r="6.5" fill="#4A5B70" />
    <path d="M8 31c0-8 5-10 13-10l3 10h7l3-17h-5M34 14l5 17" fill="none" strokeWidth="2.4" />
    <path d="M7 31c0-9 6-10 14-10l3 10Z" fill="#FF7970" />
    <path d="M7 19h13v-4H7Z" fill="#7A4E22" />
  </>
);

const BOWL = (
  <>
    <path d="M7 24h34c0 11-7 17-17 17S7 35 7 24Z" fill="#009FE3" />
    <circle cx="16" cy="22" r="5.5" fill="#B87F42" />
    <circle cx="27" cy="20" r="5.5" fill="#D9A05B" />
    <circle cx="35" cy="23" r="4.5" fill="#B87F42" />
    <path d="M7 24h34c0 2-34 2-34 0Z" fill="#BAE6FD" />
    <path d="M18 11c-3-3 3-4 0-7M28 10c-3-3 3-4 0-7" fill="none" />
  </>
);

const FAN = (
  <>
    <path d="M21 34h6v7h8v4H13v-4h8Z" fill="#7B8CA0" />
    <circle cx="24" cy="19" r="15" fill="#EBF8FE" />
    <path d="M24 19c-3-9 1-12 5-10s1 7-5 10Zm0 0c9-2 12 2 9 6s-7 0-9-6Zm0 0c-6 7-11 5-10 0s6-5 10 0Z" fill="#009FE3" />
  </>
);

const PAN = (
  <>
    <path d="M6 24h28c0 9-6 14-14 14S6 33 6 24Z" fill="#4A5B70" />
    <path d="M34 25l11-5" strokeWidth="4" />
    <path d="M14 15c-3-3 3-4 0-8M24 15c-3-3 3-4 0-8" fill="none" />
  </>
);

const TOPIC_ART: Readonly<Record<TopicArt, ReactNode>> = {
  shop: (
    <>
      <path d="M9 22h30v20H9Z" fill="#FFFFFF" />
      <path d="M5 22l5-11h28l5 11Z" fill="#FF7970" />
      <path d="M17 11l-2 11M24 11v11M31 11l2 11M13 28h13v7H13ZM30 42V28h6v14" fill="#BAE6FD" />
    </>
  ),
  code: (
    <>
      <path d="M9 5h30v38H9Z" fill="#FFFFFF" />
      <path d="M9 5h30v8H9Z" fill="#009FE3" />
      <path d="M14 20h4M14 27h4M14 34h4M23 20h11M23 27h11" strokeWidth="2.2" />
      <path d="M22 31h13v7H22Z" fill="#FFE58F" strokeDasharray="2.4 2" />
    </>
  ),
  house: (
    <>
      <path d="M5 24h38v14H5Z" fill="#D9A05B" />
      <path d="M2 24 9 11h30l7 13Z" fill="#7A4E22" />
      <path d="M9 38v6M24 38v6M39 38v6M10 28h6v5h-6ZM21 28h6v5h-6ZM32 28h6v5h-6Z" fill="#FFE08A" />
    </>
  ),
  waterfall: (
    <>
      <path d="M4 42V10l12-4v36ZM32 42V6l12 6v30Z" fill="#7B8CA0" />
      <path d="M16 8h16v32H16Z" fill="#BAE6FD" />
      <path d="M20 12v24M25 10v26M29 13v22" stroke="#009FE3" strokeWidth="1.8" />
      <path d="M8 42c6-5 26-5 32 0Z" fill="#FFFFFF" />
    </>
  ),
  pan: PAN,
  ball: (
    <>
      <circle cx="24" cy="24" r="16" fill="#D9A05B" />
      <path d="M10 17c10-2 20 4 26 17M9 28c8-8 18-12 28-11M18 9c-2 10 2 22 11 30M30 9c-8 6-14 16-15 28" fill="none" strokeWidth="1.8" />
    </>
  ),
  tree: (
    <>
      <path d="M21 44V22h6v22Z" fill="#7A4E22" />
      <path d="M24 3c-11 0-16 9-14 17 1 8 7 12 14 12s13-4 14-12c2-8-3-17-14-17Z" fill="#36B9A0" />
    </>
  ),
  bowl: BOWL,
  durian: (
    <>
      <path d="M14 44v-7h20v7Z" fill="#B8C6D6" />
      <path d="M24 9l4-3 1 4 5-1 0 5 5 1-2 4 4 4-4 3 2 5-5 1-1 4-4-1-5 3-5-3-4 1-1-4-5-1 2-5-4-3 4-4-2-4 5-1 0-5 5 1 1-4Z" fill="#8DB548" />
      <path d="M19 18l2 3 2-3M26 18l2 3 2-3M16 26l2 3 2-3M23 26l2 3 2-3M30 26l2 3" fill="none" />
    </>
  ),
  fan: FAN,
  pond: (
    <>
      <path d="M3 33 24 24l21 9-21 10Z" fill="#7DD3FC" />
      <path d="M8 26 30 6v24" fill="none" strokeWidth="2" />
      <path d="M22 34c5-5 10-3 12 0-2 3-7 5-12 0Zm0 0-5-3v6Z" fill="#FF7970" />
    </>
  ),
  photo: (
    <>
      <path d="M13 4h22v40H13Z" fill="#4A5B70" />
      <path d="M16 9h16v26H16Z" fill="#BAE6FD" />
      <circle cx="24" cy="18" r="4" fill="#F3D3B5" />
      <path d="M17 34c0-13 14-13 14 0Z" fill="#6758E8" />
    </>
  ),
  bridge: (
    <>
      <path d="M2 36c10-5 34-5 44 0v6H2Z" fill="#7DD3FC" />
      <path d="M3 26h42v6H3Z" fill="#D9A05B" />
      <path d="M5 26C10 8 38 8 43 26M14 26V16M24 26V12M34 26V16M10 32v7M38 32v7" fill="none" strokeWidth="2.2" />
    </>
  ),
  vitamin: (
    <>
      <path d="M14 16h20v27H14Z" fill="#FFFFFF" />
      <path d="M16 7h16v9H16Z" fill="#FF7970" />
      <path d="M14 22h20v14H14Z" fill="#FFC857" />
      <path d="M24 25v8M20 29h8" strokeWidth="2.6" />
    </>
  ),
  drum: (
    <>
      <circle cx="24" cy="24" r="18" fill="#B87F42" />
      <circle cx="24" cy="24" r="13" fill="#FFF3D6" />
      <path d="M8 18l5 2M8 30l5-2M40 18l-5 2M40 30l-5-2" stroke="#FFC857" strokeWidth="3.4" />
    </>
  ),
  scooter: SCOOTER,
  playground: (
    <>
      <path d="M11 44V12M20 44V12M11 20h9M11 28h9M11 36h9" fill="none" strokeWidth="2.4" />
      <path d="M20 12c12 2 10 24 25 26v5C28 42 32 20 20 20Z" fill="#FFC857" />
    </>
  ),
  park: (
    <>
      <path d="M3 36 24 28l21 8-21 9Z" fill="#BFE9DE" />
      <path d="M13 36V22M35 36V24" strokeWidth="3" stroke="#7A4E22" />
      <circle cx="13" cy="16" r="9" fill="#36B9A0" />
      <circle cx="35" cy="19" r="8" fill="#36B9A0" />
      <path d="M19 39h11M20 39v4M29 39v4" strokeWidth="2.2" />
    </>
  ),
};

/** The picture of a topic, standing on (x, y). */
function Topic({ art, x, y, size = 1 }: { readonly art: TopicArt; readonly x: number; readonly y: number; readonly size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size}) translate(-24 -44)`}>{TOPIC_ART[art]}</g>;
}

/* ---------- Screens 2 and 3: what is delivered ---------- */

const PINGPONG = (
  <>
    <path d="M-40-20v18M40-20v18M0-6V14M0-36v14" strokeWidth="3" />
    <path d="M-54-24 0-42l54 18L0-6Z" fill="#0073A8" />
    <path d="M-54-24v4L0-2l54-18v-4L0-6Z" fill="#005A85" />
    <path d="M-27-33 27-15" stroke="#FFFFFF" strokeWidth="1.6" />
    <path d="M-27-15v-11l54-18v11Z" fill="#FFFFFF" fillOpacity=".85" />
  </>
);
const PADDLE = (
  <>
    <path d="M7-10l4-4" strokeWidth="2.6" />
    <circle cx="13" cy="-16" r="4.4" fill="#FF7970" />
  </>
);
const PADDLE_LEFT = <g transform="scale(-1 1)">{PADDLE}</g>;

const SLIDE = (
  <>
    <path d="M-34 0v-62M-20 0v-62M-34-12h14M-34-25h14M-34-38h14M-34-51h14" fill="none" strokeWidth="3" />
    <path d="M-36-62h22v5h-22Z" fill="#FF7970" />
    <path d="M-14-62C10-58 10-12 48-6v8C-2 0 2-46-14-50Z" fill="#FFC857" />
  </>
);

const CARPET = (
  <>
    <path d="M-60 0 0-22 60 0 0 22Z" fill="#C23B32" />
    <path d="M-44 0 0-16 44 0 0 16Z" fill="#FFC857" />
    <path d="M-26 0 0-9 26 0 0 9Z" fill="#6758E8" />
  </>
);

const ENVELOPE = (
  <>
    <path d="M-22-28h44V0h-44Z" fill="#FFFFFF" />
    <path d="M-22-28 0-11l22-17" fill="none" />
    <circle cy="-11" r="4" fill="#FF7970" />
  </>
);

const CARGO: Readonly<Record<Cargo, ReactNode>> = {
  pingpong: <g transform="scale(.72)">{PINGPONG}</g>,
  slide: <g transform="scale(.82)">{SLIDE}</g>,
  carpet: (
    <>
      <path d="M-34-18h62v18h-62Z" fill="#C23B32" />
      <path d="M-20-18v18M10-18v18" stroke="#FFC857" strokeWidth="4" />
      <ellipse cx="28" cy="-9" rx="6" ry="9" fill="#FFC4BF" />
      <path d="M28-9c3-2 3 4 0 4s-4-8 0-9" fill="none" />
    </>
  ),
  cake: CAKE,
  vitamin: (
    <>
      <Topic art="vitamin" x={-16} y={1} />
      <Topic art="vitamin" x={14} y={1} />
    </>
  ),
  letter: ENVELOPE,
};

const DEER = (
  <>
    <path d="M-13 0v-15M-8 0v-15M8 0v-15M12 0v-15" strokeWidth="2.6" />
    <path d="M-17-26c4-4 24-4 31 0 3 6 0 12-3 13h-25c-4-2-5-8-3-13Z" fill="#D9A05B" />
    <path d="M9-24l7-16h8l5 6-9 3-3 13Z" fill="#D9A05B" />
    <path d="M18-41c-2-6-6-8-4-15M15-49l-5-3M21-41c1-6 6-8 5-15M23-49l6-3" fill="none" strokeWidth="2" />
    <path d="M21-37h.1" strokeWidth="2.4" />
    <path d="M-9-22h.1M-2-19h.1M4-23h.1" stroke="#FFFFFF" strokeWidth="3" />
  </>
);

/** What is delivered, at the place where it belongs. */
const DELIVERED: Readonly<Record<RepairCase["delivery"], ReactNode>> = {
  pingpong: (
    <>
      <g transform="translate(160 134)">{PINGPONG}</g>
      <circle className="l83-bounces" cx="160" cy="76" r="3.4" fill="#FFFFFF" />
      <Person seed={0} x={82} y={132} size={1.5}>{PADDLE}</Person>
      <Person seed={4} x={238} y={132} size={1.5}>{PADDLE_LEFT}</Person>
      <Person seed={2} x={284} y={128} size={1.2} />
      <Person seed={3} x={38} y={128} size={1.2} />
    </>
  ),
  slide: (
    <>
      <g transform="translate(150 140) scale(1.25)">{SLIDE}</g>
      <g className="l83-slides"><Person seed={2} x={176} y={112} size={1.15} /></g>
      <Person seed={4} x={118} y={62} size={1.1} />
      <Person seed={0} x={78} y={140} size={1.2} />
      <Person seed={3} x={48} y={136} size={1.2} />
      <Person seed={1} x={254} y={136} />
    </>
  ),
  takraw: (
    <>
      <path d="M160 142V88M160 90h-6" strokeWidth="3" />
      <path d="M136 82l48 14v18l-48-14Z" fill="#FFFFFF" fillOpacity=".85" />
      <g className="l83-bounces" transform="translate(150 34) scale(.45)">{TOPIC_ART.ball}</g>
      {[[62, 134], [100, 146], [222, 134], [260, 128]].map(([x, y], i) => (
        <Person key={x} seed={[0, 3, 2, 5][i]} x={x} y={y}><path d="M3 0 12-7" strokeWidth="3.4" /></Person>
      ))}
    </>
  ),
  carpet: (
    <>
      <g className="l83-arrives" transform="translate(160 124) scale(1.7)">{CARPET}</g>
      {[96, 138, 182, 226].map((x, i) => (
        <Person key={x} seed={[0, 3, 4, 2][i]} x={x} y={i % 2 ? 122 : 132} size={1.5} />
      ))}
    </>
  ),
};

/* ---------- Screens 2 and 3: what went wrong ---------- */

/** A sheet with one word or figure on it, standing on (x, y). */
function Sheet({ x, y, children }: { readonly x: number; readonly y: number; readonly children: string }) {
  const width = Math.max(44, children.length * 11 + 14);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-width / 2}-52h${width}V0h${-width}Z`} fill="#FFFFFF" />
      <path d={`M${-width / 2}-52h${width}v11h${-width}Z`} fill="#009FE3" />
      <Words x={0} y={-13} size={children.length > 3 ? 15 : 22}>{children}</Words>
    </g>
  );
}

type SceneProps = Pick<Mishap, "cargo" | "figures"> & { readonly art: TopicArt };

const SCENES: Readonly<Record<Scene, (props: SceneProps) => ReactNode>> = {
  meeting: ({ art }) => (
    <>
      <path d="M122 2h76v58h-76Z" fill="#FFFFFF" />
      <Topic art={art} x={160} y={54} size={1.05} />
      {times(6).map((i) => <Person key={i} seed={i * 2} x={50 + i * 44} y={112} size={1.5} mood="sad" />)}
      <path d="M18 102h284l14 34H4Z" fill="#D9A05B" />
      <path d="M4 136h312v8H4Z" fill="#B87F42" />
      <g className="l83-arrives">
        {times(12).map((i) => (
          <g key={i} transform={`translate(${i < 6 ? 38 + i * 44 : 32 + (i - 6) * 47} ${i < 6 ? 107 : 121})`}>
            <path d="M0 0h20l3 9H-3Z" fill="#FFFFFF" />
            <path d="M3 3h6v3H3Z" fill="#FF7970" strokeWidth=".8" />
            <path d="M12 3h5v3h-5Z" fill="#36B9A0" strokeWidth=".8" />
          </g>
        ))}
      </g>
      {times(6).map((i) => <Person key={i} seed={i * 2 + 3} x={42 + i * 47} y={176} size={1.5} mood="sad" />)}
    </>
  ),
  truck: ({ cargo }) => (
    <>
      <path d="M30 120c0-34 260-34 260 0s-260 40-260 0Z" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="10 9" />
      <g className="l83-rolls">
        <g transform="translate(134 116)">{cargo ? CARGO[cargo] : null}</g>
        <path d="M78 116h112v14H78Z" fill="#0073A8" />
        <path d="M190 130V86h28l18 22v22Z" fill="#009FE3" />
        <path d="M198 92h17l13 16h-30Z" fill="#EBF8FE" />
        <circle cx="209" cy="102" r="5.5" fill="#D9A679" />
        {[100, 126, 212].map((x) => <circle key={x} cx={x} cy="133" r="10" fill="#4A5B70" />)}
      </g>
      <g transform="translate(244 76) scale(1.3)">{QUESTION}</g>
      <path d="M284 146v-44M268 100h34v-13h-34ZM36 142v-38M20 102h34V89H20Z" fill="#FFFFFF" strokeWidth="2" />
      <Words x={285} y={98} size={11}>?</Words>
      <Words x={37} y={100} size={11}>?</Words>
    </>
  ),
  clash: ({ art, figures = ["", ""] }) => (
    <>
      <Topic art={art} x={160} y={76} size={1.45} />
      <Person seed={0} x={42} y={140} mood="sad" />
      <Person seed={3} x={278} y={140} mood="sad" />
      <g className="l83-meets-left"><Sheet x={92} y={140}>{figures[0]}</Sheet></g>
      <g className="l83-meets-right"><Sheet x={228} y={140}>{figures[1]}</Sheet></g>
      <path d="M166 92l-14 22h14l-8 22 20-28h-14l10-16Z" fill="#FFC857" />
    </>
  ),
  clerks: ({ art, figures = ["", ""] }) => (
    <>
      <Topic art={art} x={160} y={140} size={1.6} />
      <Person seed={0} x={72} y={142} size={1.9} mood="sad"><path d="M6-10l12-5" fill="none" strokeWidth="2.8" /></Person>
      <Person seed={5} x={248} y={142} size={1.9} mood="sad"><path d="M-6-10l-12-5" fill="none" strokeWidth="2.8" /></Person>
      <g className="l83-arrives">
        <path d="M34 24h80v36H84l-10 11-2-11H34Z" fill="#FFFFFF" />
        <Words x={74} y={48} size={17}>{figures[0]}</Words>
        <path d="M206 24h80v36h-38l-2 11-10-11h-30Z" fill="#FFFFFF" />
        <Words x={246} y={48} size={17}>{figures[1]}</Words>
      </g>
    </>
  ),
  reader: ({ figures = ["", ""] }) => (
    <>
      <g transform="translate(284 26)">{MOON}</g>
      <Sheet x={78} y={138}>{figures[0]}</Sheet>
      <path d="M210 72h70v50h-70ZM236 122h18v12h-18ZM226 134h38v5h-38Z" fill="#4A5B70" />
      <path d="M215 77h60v40h-60Z" fill="#EBF8FE" />
      <Words x={245} y={105} size={22}>{figures[1]}</Words>
      <g className="l83-sways">
        <Person seed={2} x={150} y={148} size={2.2} mood="sad">{LENS}</Person>
      </g>
      <g transform="translate(170 78) scale(1.25)">{QUESTION}</g>
    </>
  ),
  searcher: ({ art }) => (
    <>
      <path d="M170 20h112v116H170Z" fill="#FFFFFF" />
      <path d="M170 20h112v16H170Z" fill="#009FE3" />
      <path d="M182 52h58M182 70h72M182 88h50M182 106h66M182 122h44M262 52h8M262 70h8M262 88h8M262 106h8M262 122h8" strokeWidth="2.6" stroke="#B8C6D6" />
      <path d="M58 6h70v58h-24l-8 11-4-11H58Z" fill="#FFFFFF" />
      <Topic art={art} x={93} y={58} size={1.05} />
      <g className="l83-sways">
        <Person seed={1} x={112} y={150} size={2.4} mood="sad">{LENS}</Person>
      </g>
    </>
  ),
  pingpong: () => (
    <>
      <g transform="translate(160 134)">{PINGPONG}</g>
      <circle className="l83-bounces" cx="160" cy="76" r="3.4" fill="#FFFFFF" />
      <Person seed={0} x={76} y={138} size={1.9} hair={GRAY}>{PADDLE}<path d="M-2.6-17.4c1.8-1.4 3.4-1.4 5.2 0" stroke={GRAY} strokeWidth="1.8" fill="none" /></Person>
      <Person seed={3} x={244} y={138} size={1.9} hair={GRAY}>{PADDLE_LEFT}<path d="M-2.6-17.4c1.8-1.4 3.4-1.4 5.2 0" stroke={GRAY} strokeWidth="1.8" fill="none" /></Person>
      <Person seed={2} x={290} y={128} size={1.5} hair={GRAY}><path d="M8 0v-12c0-3 4-3 4 0" fill="none" strokeWidth="1.8" /></Person>
      <Person seed={5} x={34} y={128} size={1.5} hair={GRAY}><path d="M-8 0v-12c0-3-4-3-4 0" fill="none" strokeWidth="1.8" /></Person>
    </>
  ),
  slide: () => (
    <>
      <g transform="translate(150 140) scale(1.25)">{SLIDE}</g>
      <g className="l83-slides"><Person seed={2} x={176} y={114} size={1.5} shirt="#FFFFFF">{TIE}</Person></g>
      <Person seed={5} x={117} y={62} size={1.4} shirt="#FFFFFF">{TIE}</Person>
      {[84, 56, 28].map((x, i) => (
        <Person key={x} seed={[0, 3, 2][i]} x={x} y={142} size={1.6} shirt="#FFFFFF">{TIE}<path d="M6-7h7v6H6Z" fill="#7A4E22" /></Person>
      ))}
      <path d="M250 134h50v-8h-50Z" fill="#D9A05B" />
      <path d="M262 126h26v-20h-26Z" fill="#EBF8FE" />
      <path d="M256 134v10M294 134v10" strokeWidth="3" />
    </>
  ),
  carpet: () => (
    <>
      <g className="l83-meets-left">
        <path d="M22 120 124 82l-8 16 14 12-12 14 12 16-6 18Z" fill="#C23B32" />
        <path d="M50 120l64-24-4 8 10 8-10 12 10 13-6 7Z" fill="#FFC857" />
      </g>
      <g className="l83-meets-right">
        <path d="M298 120 196 82l-8 16 14 12-12 14 12 16-6 18Z" fill="#C23B32" />
        <path d="M270 120l-64-24-10 8 14 8-10 12 10 13-4 7Z" fill="#FFC857" />
      </g>
      <Person seed={0} x={70} y={124} mood="sad" />
      <Person seed={3} x={250} y={124} mood="sad" />
      <g transform="translate(160 76)">
        <path d="M-5 6 10-40M5 6-10-40" strokeWidth="4.4" />
        <circle cx="-8" cy="13" r="7" fill="#FF7970" />
        <circle cx="8" cy="13" r="7" fill="#FF7970" />
      </g>
    </>
  ),
  cake: () => (
    <>
      <g className="l83-meets-left" transform="translate(108 138)"><g transform="scale(1.35)">{CAKE}</g></g>
      <g className="l83-meets-right" transform="translate(208 138)"><g transform="scale(1.35)">{CAKE}</g></g>
      <Person seed={0} x={40} y={138} mood="sad">{PARTY_HAT}</Person>
      <Person seed={3} x={278} y={138} mood="sad">{PARTY_HAT}</Person>
      <g transform="translate(158 62) scale(1.4)">{QUESTION}</g>
    </>
  ),
  vitamin: () => (
    <>
      <Topic art="vitamin" x={136} y={142} size={1.1} />
      <Topic art="vitamin" x={172} y={150} size={1.1} />
      <g className="l83-hops"><g transform="translate(78 136) scale(1.5)">{DEER}</g></g>
      <g className="l83-hops"><g transform="translate(240 136) scale(-1.5 1.5)">{DEER}</g></g>
      <g fill="none" stroke="#B87F42" strokeWidth="4"><path d="M8 124h304M8 142h304M20 112v44M300 112v44M160 118v44" /></g>
    </>
  ),
  letter: () => (
    <>
      <g className="l83-meets-left" transform="translate(96 84)"><g transform="scale(1.5)">{ENVELOPE}</g></g>
      <g className="l83-meets-right" transform="translate(224 84)"><g transform="scale(1.5)">{ENVELOPE}</g></g>
      <Person seed={0} x={160} y={150} size={2.1} mood="sad"><path d="M-5-10-15-18M5-10l10-8" fill="none" strokeWidth="2.8" /></Person>
      <Person seed={3} x={70} y={142} mood="sad">{PARTY_HAT}</Person>
      <Person seed={2} x={252} y={142} mood="sad">{PARTY_HAT}</Person>
    </>
  ),
  laundry: () => (
    <>
      <g transform="translate(176 62) scale(1.75)">{SCOOTER}</g>
      <path d="M184 118c4-12 18-8 20 0 8-8 20-4 22 4 10-6 22 0 20 10h-66c-4-6-2-12 4-14Z" fill="#FFFFFF" />
      <Person seed={5} x={290} y={142}><path d="M-6-10l-9-3" fill="none" strokeWidth="3" /></Person>
      <path className="l83-falls" d="M262 118C214 40 120 40 84 92M262 120C216 58 138 60 118 104" fill="none" stroke="#7DD3FC" strokeWidth="5" />
      {[[44, 138], [88, 146], [128, 138]].map(([x, y], i) => (
        <Person key={x} seed={[0, 2, 4][i]} x={x} y={y} size={1.4} mood="sad"><path d="M-9-9l9 3 9-3v8L0 2l-9-3ZM0-6v8" fill="#FFFFFF" /></Person>
      ))}
      <path d="M36 144v7M52 146v7M82 152v7M98 152v7M132 146v7" stroke="#009FE3" strokeWidth="2.6" />
    </>
  ),
  pans: () => (
    <>
      <path d="M206 34h90v106h-90Z" fill="#FFF3D6" />
      <path d="M198 34l12-14h82l12 14Z" fill="#FF7970" />
      <path d="M228 66h46v74h-46Z" fill="#B87F42" />
      <path d="M244 98v-6a7 7 0 0 1 14 0v6" fill="none" strokeWidth="3" />
      <path d="M240 98h22v17h-22Z" fill="#FFC857" />
      {[34, 80, 126, 172].map((x, i) => (
        <Person key={x} seed={[0, 3, 1, 2][i]} x={x} y={i % 2 ? 148 : 138} mood="sad">
          <g transform="translate(2 -18) scale(.42)">{PAN}</g>
        </Person>
      ))}
    </>
  ),
  takraw: () => (
    <>
      <path d="M22 122 160 82l138 40-138 38Z" fill="#7DD3FC" />
      <path d="M160 132V78" strokeWidth="3" />
      <path d="M136 72l48 14v18l-48-14Z" fill="#FFFFFF" fillOpacity=".85" />
      {[[74, 122], [114, 140], [212, 138], [250, 122]].map(([x, y], i) => (
        <g key={x} className="l83-hops">
          <Person seed={[0, 3, 2, 5][i]} x={x} y={y} mood="sad" />
          <ellipse cx={x} cy={y - 8} rx="17" ry="7" fill="none" strokeWidth="8.6" />
          <ellipse cx={x} cy={y - 8} rx="17" ry="7" fill="none" stroke="#FF7970" strokeWidth="6" />
          <ellipse cx={x} cy={y - 8} rx="17" ry="7" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="9 10" strokeLinecap="butt" />
        </g>
      ))}
      <g transform="translate(150 24) scale(.45)">{TOPIC_ART.ball}</g>
    </>
  ),
  stump: () => (
    <>
      <path d="M130 134c4-10 6-18 6-30h48c0 12 2 20 6 30-14 8-46 8-60 0Z" fill="#7A4E22" />
      <ellipse cx="160" cy="104" rx="24" ry="9" fill="#F0C48A" />
      <path d="M150 104c0-4 20-4 20 0s-20 4-20 0M157 104h5" fill="none" />
      {[[58, 142], [96, 154], [228, 154], [268, 142]].map(([x, y], i) => (
        <Person key={x} seed={[0, 3, 2, 5][i]} x={x} y={y}>
          <path d="M-5-23.5H5v6H-5Z" fill="#4A5B70" />
          <circle cy="-20.5" r="2.2" fill="#BAE6FD" />
        </Person>
      ))}
      <path className="l83-pulses" d="M160 62v-22M132 70l-12-16M188 70l12-16M118 88l-18-6M202 88l18-6" stroke="#F59E0B" strokeWidth="4" />
    </>
  ),
  salon: () => (
    <>
      <path d="M20 30h76v106H20Z" fill="#FFC4BF" />
      <path d="M32 46h52v54H32Z" fill="#EBF8FE" />
      <path d="M40 90 62 54" stroke="#FFFFFF" strokeWidth="4" />
      {[126, 190, 254].map((x, i) => (
        <g key={x} className="l83-arrives">
          <Person seed={[0, 3, 2][i]} x={x} y={142} size={2}>
            {[[-6, -20], [-6, -25], [-2, -28], [3, -28], [6.4, -25], [6.4, -20]].map(([cx, cy]) => (
              <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="3" fill="#7A4E22" />
            ))}
            <g transform="translate(4 -19) scale(.4)">{FAN}</g>
          </Person>
        </g>
      ))}
    </>
  ),
  sketch: () => (
    <>
      <path d="M196 144l22-96 22 96M218 60v84" fill="none" strokeWidth="3" />
      <path d="M176 34h86v72h-86Z" fill="#FFFFFF" />
      <g className="l83-arrives" fill="none" strokeWidth="2.4">
        <circle cx="202" cy="58" r="8" />
        <circle cx="236" cy="58" r="8" />
        <path d="M202 66v20M236 66v20M190 74h58M194 98l8-12 8 12M228 98l8-12 8 12M199 57h.1M205 57h.1M233 57h.1M239 57h.1M199 61h6M233 61h6" />
      </g>
      <Person seed={0} x={70} y={144} size={2.1} shirt="#4A5B70"><path d="M-4.6-24.6h9.2v-4h-9.2Z" fill="#2B2118" /></Person>
      <Person seed={2} x={122} y={144} size={2.1} shirt="#FFFFFF">
        <path d="M-5-25l2.4-5 2.6 3 2.6-3 2.4 5Z" fill="#FFC857" />
        <path d="M6-10l9-6M15-16l4-3" strokeWidth="2.4" />
      </Person>
    </>
  ),
  waiting: ({ art }) => (
    <>
      <g transform="translate(278 30) scale(1.3)">{MOON}</g>
      <path d="M226 22h.1M200 46h.1M300 64h.1M30 30h.1" stroke="#F59E0B" strokeWidth="4" />
      <path d="M118 4h76v60h-28l-10 12-4-12h-34Z" fill="#FFFFFF" />
      <Topic art={art} x={156} y={58} size={1.05} />
      <path d="M56 124h208v9H56Z" fill="#D9A05B" />
      <path d="M70 133v18M250 133v18" strokeWidth="4" />
      {[92, 138, 184, 230].map((x, i) => (
        <Person key={x} seed={[0, 3, 5, 2][i]} x={x} y={126} mood="sad"><path d="M-3-21h2M1-21h2" strokeWidth="1.3" /></Person>
      ))}
      <Words x={250} y={74} size={16}>z z</Words>
    </>
  ),
  cat: () => (
    <>
      <g transform="translate(150 134) scale(1.35)">{SLIDE}</g>
      <g transform="translate(196 118)">
        <path d="M-16 8c-2-14 6-18 14-18s16 4 14 18Z" fill="#F59E0B" />
        <circle cx="-8" cy="-14" r="10" fill="#F59E0B" />
        <path d="M-17-19l-1-10 8 5M-6-24l7-5v10M-12-15h.1M-5-15h.1M-10-10c1 1 2 1 3 0M12 4c10 0 10-10 5-13" strokeWidth="1.8" fill="#F59E0B" />
      </g>
      <path d="M62 150c-8-18 6-30 18-26 4-14 26-14 30 0 12-4 22 8 16 26ZM206 156c-6-16 6-26 16-22 6-12 24-10 28 2 12-2 18 10 12 20Z" fill="#36B9A0" />
      <Person seed={0} x={284} y={140}><path d="M-6-9l-6-5" strokeWidth="2.6" /><path d="M-17-12h10v9h-10Z" fill="#009FE3" /></Person>
    </>
  ),
  pots: () => (
    <>
      <g className="l83-arrives">
        {times(33).map((i) => (
          <g key={i} transform={`translate(${104 + (i % 11) * 19 - Math.floor(i / 11) * 6} ${92 + Math.floor(i / 11) * 28})`}>
            <path d="M0-10c-6-2-6-10 0-9 0-7 9-7 9 0 6-1 6 7 0 9Z" fill={pick(["#FF7970", "#FFC857", "#6758E8"], i)} />
            <path d="M-3-9h15l-3 15H0Z" fill="#D9A05B" />
          </g>
        ))}
      </g>
      <Person seed={2} x={48} y={146} size={2.1} mood="sad" />
      <Sheet x={60} y={70}>7,00</Sheet>
    </>
  ),
};

function MishapScene({ mishap, art }: { readonly mishap: Mishap; readonly art: TopicArt }) {
  const { scene, cargo, figures } = mishap;
  return (
    <div className="l83-here">
      <Art box="0 0 320 168" className="l83-scene">
        {ground("#DCE5EE")}
        {SCENES[scene]({ art, cargo, figures })}
      </Art>
    </div>
  );
}

/* ---------- Screens 2 and 3: the desk ---------- */

const allDecided = (decisions: readonly Decision[]): decisions is readonly (Decision & { readonly action: NonNullable<Decision["action"]> })[] =>
  decisions.every(({ action }) => action !== null);

function DecisionList({ topics, decisions, noteOf, onChange }: {
  readonly topics: readonly (Repair | Proposal)[];
  readonly decisions: readonly Decision[];
  /** With it a sheet for a note lies beside every topic. */
  readonly noteOf?: (at: number) => string;
  readonly onChange: (decisions: readonly Decision[]) => void;
}) {
  const change = (at: number, next: Partial<Decision>) =>
    onChange(decisions.map((one, i) => (i === at ? { ...one, ...next } : one)));
  return (
    <ul className="l83-topics">
      {topics.map(({ art, name, text }, at) => {
        const { action, noted } = decisions[at];
        return (
          <li key={name}>
            <Art box="0 0 48 48">{TOPIC_ART[art]}</Art>
            <p>
              <strong>{name}</strong> {text}
            </p>
            <div className="l83-actions" role="group" aria-label={name}>
              {ACTIONS.map((one) => (
                <button
                  key={one}
                  type="button"
                  className="l83-button"
                  aria-pressed={action === one}
                  onClick={() => change(at, { action: action === one ? null : one })}
                >
                  {ACTION_NAMES[one]}
                </button>
              ))}
            </div>
            {noteOf ? (
              <button
                type="button"
                className={`l83-sheet ${noted ? "l83-sheet--written" : ""}`}
                aria-label={`Kertas catatan, ${name}${noted ? `: ${noteOf(at)}` : ""}`}
                aria-pressed={noted}
                onClick={() => change(at, { noted: !noted })}
              >
                <Art box="0 0 48 40">{PAD}</Art>
                {noted ? noteOf(at) : "Kertas catatan"}
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function ProposalResults({ results }: { readonly results: readonly ProposalResult[] }) {
  return (
    <ul className="l83-outcomes">
      {results.map(({ proposal: { art, name, done }, mishap, yours, fits }) => (
        <li key={name} className={mishap ? "l83-outcome--wrong" : "l83-outcome--right"}>
          <Art box="0 0 48 48">{TOPIC_ART[art]}</Art>
          <div>
            <h2>{name}</h2>
            <p>{mishap ? mishap.label : done}</p>
            <dl>
              <dt>Jawabanmu</dt>
              <dd>{yours}</dd>
              {mishap ? (
                <>
                  <dt>Yang pas</dt>
                  <dd>{fits}</dd>
                </>
              ) : null}
            </dl>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The reader has the old and the new figure, and the sheet that lies between them. */
function ExplainedScene({ proposals }: { readonly proposals: readonly Proposal[] }) {
  const [before, after] = proposals.find(({ silent }) => silent)?.silent?.figures ?? ["", ""];
  return (
    <Art box="0 0 320 168" className="l83-scene">
      {ground("#BFE9DE")}
      <Sheet x={66} y={138}>{before}</Sheet>
      <Sheet x={254} y={138}>{after}</Sheet>
      <path d="M94 62c30-34 100-34 130-2m-2-13 3 14-14-1" fill="none" stroke="#009FE3" strokeWidth="4" />
      <g className="l83-arrives" transform="translate(128 12) scale(1.35)">{PAD}</g>
      <Person seed={0} x={130} y={150} size={2} />
      <Person seed={1} x={188} y={150} size={2} />
    </Art>
  );
}

/* ---------- Summary ---------- */

/** A row that changed with a note on it, and two offices with one list between them. */
function SummaryArt() {
  return (
    <svg
      className="l83-summary-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Satu baris tabel diperbaiki dan diberi catatan, dan dua kantor memegang satu daftar yang sama."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M22 18h132v136H22Z" fill="#FFFFFF" />
        <path d="M22 18h132v22H22Z" fill="#009FE3" />
        <path d="M22 84h132v28H22Z" fill="#BAE6FD" />
        <path d="M36 62h40M36 98h40M36 133h40M116 62h22M116 133h22" strokeWidth="4" stroke="#B8C6D6" />
        <Words x={104} y={104} size={16}>14</Words>
        <path d="M92 104l24-12" stroke="#C23B32" strokeWidth="2.6" />
        <Words x={135} y={104} size={16}>12</Words>
        <path d="M150 62l74-10 10 68-74 11Z" fill="#FFE58F" />
        <path d="M164 82l40-6M167 98l50-7M169 113l32-5" fill="none" strokeWidth="2.6" />
        <circle cx="224" cy="58" r="15" fill="#FFFFFF" />
        <path d="M224 49v9l7 4" fill="none" strokeWidth="2.6" />
        <g strokeWidth=".9">
          <Person seed={0} x={292} y={152} size={3.2} />
          <Person seed={1} x={404} y={152} size={3.2} />
        </g>
        <path d="M322 72h52v66h-52Z" fill="#FFFFFF" />
        <path d="M322 72h52v14h-52Z" fill="#36B9A0" />
        <path d="M331 99h8M331 112h8M331 125h8M346 99h20M346 112h20M346 125h14" strokeWidth="2.6" />
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly note: StuckNote | null;
  readonly decisions: readonly Decision[];
  readonly sent: boolean;
}

/** How many decisions each screen asks for. */
const DECISIONS_ON = [0, 3, 4];
const newWork = (step: number, round: number): Work => ({
  round,
  note: null,
  decisions: times(DECISIONS_ON[step]).map(() => NO_DECISION),
  sent: false,
});
const FIRST_WORK: readonly Work[] = times(LESSON_83_TOTAL_STEPS).map((step) => newWork(step, 0));

export function Langkah83({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-8-3", LESSON_83_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(8, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const { round, note, decisions, sent } = works[step];
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const changeAndLook = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one, i) => newWork(i, one.round + 1)));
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

  const tryAgain = (label: string) => {
    primaryLabel = label;
    onPrimary = () => changeAndLook(newWork(step, round + 1));
  };
  const goOn = () => {
    primaryLabel = "Lanjut";
    onPrimary = () => setStep(step + 1);
  };

  if (step === 0) {
    const current = tableCaseOf(round);
    instruction = {
      task: "Terbitkan tabel ini.",
      how: "Tabelnya ditunggu banyak pembaca.",
    };
    if (sent) {
      const outcome = tableOutcome(current, note);
      if (outcome) {
        hint = {
          explain: "Pembaca hanya melihat tabelnya, tidak mendengar penjelasan rekanmu. Buka “Kertas catatan”, lalu tempel kalimat yang isinya cocok dengan penjelasan itu.",
          ask: "Dari tabelmu, tahukah pembaca apa yang berubah, mulai kapan, dan kenapa?",
        };
        feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
        tryAgain("Coba tabel lain");
      } else {
        feedback = {
          kind: "right",
          label: current.done.label,
          whyText: current.done.why,
          term: {
            lead: "Angka yang boleh dibandingkan dari tahun ke tahun, itu namanya",
            name: "Keterbandingan",
            note: "Kalau aturannya berganti, pembaca harus diberi tahu.",
          },
        };
        goOn();
      }
      screen = (
        <section className="ila-card l83-stage" aria-label="Yang terjadi setelah tabelnya terbit">
          <div className={outcome ? "l83-here" : ""}>
            <TableScene current={current} fooled={outcome !== null} />
          </div>
          <YearTable current={current} note={note} />
        </section>
      );
    } else {
      primaryLabel = "Terbitkan";
      screen = (
        <section className="ila-card l83-stage" aria-label="Tabel di mejamu">
          <PublishScene key={round} current={current} note={note} onNote={(next) => change({ note: next })} />
        </section>
      );
    }
  } else if (step === 1) {
    const current = repairCaseOf(round);
    instruction = {
      task: "Selesaikan tiga temuan reviu.",
      how: "Ubah sendiri lalu kirim ulang, bicarakan dulu lewat Diskominfo, atau biarkan. Ketiganya dikirim sekaligus.",
    };
    if (sent && allDecided(decisions)) {
      const outcome = repairOutcome(current, decisions.map(({ action }) => action));
      if (outcome) {
        hint = {
          explain: "Lihat dulu apakah memang ada yang perlu diperbaiki. Kalau ada, cari siapa yang memakainya: kantormu saja, atau kantor lain juga.",
          ask: "Kalau kamu mengubahnya sendiri, apakah jadi berbeda dengan yang dipakai kantor lain?",
        };
        feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
        tryAgain("Coba temuan lain");
      } else {
        feedback = { kind: "right", label: current.done.label, whyText: current.done.why, term: current.term };
        goOn();
      }
      screen = (
        <section className="ila-card l83-stage" aria-label="Yang terjadi setelah dikirim">
          {outcome ? (
            <MishapScene mishap={outcome} art={current.repairs[outcome.at].art} />
          ) : (
            <Art box="0 0 320 168" className="l83-scene">
              {ground("#BFE9DE")}
              {DELIVERED[current.delivery]}
            </Art>
          )}
        </section>
      );
    } else {
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = !allDecided(decisions);
      screen = (
        <section className="ila-card l83-stage" aria-label="Tiga temuan">
          <DecisionList key={round} topics={current.repairs} decisions={decisions} onChange={(next) => change({ decisions: next })} />
        </section>
      );
    }
  } else {
    const proposals = proposalCaseOf(round);
    if (sent && allDecided(decisions)) {
      const results = proposalResults(proposals, decisions);
      const wrong = results.filter(({ mishap }) => mishap !== null);
      const first = wrong[0];
      if (first?.mishap) {
        hint = {
          explain: "Lihat alasannya: ada yang perlu diperbaiki, atau cuma soal selera. Lihat juga apakah OPD lain memakainya. “Kertas catatan” bisa diketuk untuk menulis alasan perubahannya.",
          ask: "Kalau warga masih memegang angka lama, dari mana mereka tahu kenapa angkanya berubah?",
        };
        feedback = {
          kind: "wrong",
          label: first.mishap.label,
          whyText: `${first.mishap.why}${wrong.length > 1 ? " Itu belum semuanya, lihat daftarnya." : ""}`,
        };
        tryAgain("Coba usul lain");
      } else {
        feedback = {
          kind: "right",
          label: "Tidak ada yang bertanya “Yang mana?”.",
          whyText: "Setiap perubahan ada alasannya, dan alasannya bisa dibaca. Yang dipakai bersama dibicarakan dulu.",
          term: { lead: "Memperbaiki data yang sudah terbit, dengan waktu dan alasannya, itu namanya", name: "Revisi Data" },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = (
        <section className="ila-card l83-stage" aria-label="Yang terjadi dengan empat usul">
          {first?.mishap ? (
            <MishapScene mishap={first.mishap} art={first.proposal.art} />
          ) : (
            <ExplainedScene proposals={proposals} />
          )}
          <ProposalResults results={results} />
        </section>
      );
    } else {
      instruction = {
        task: "Putuskan empat usul.",
        how: "Ubah, bicarakan dulu, atau biarkan. Keempatnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = !allDecided(decisions);
      screen = (
        <section className="ila-card l83-stage" aria-label="Empat usul">
          <DecisionList
            key={round}
            topics={proposals}
            decisions={decisions}
            noteOf={(at) => {
              const { action } = decisions[at];
              return action === null ? "Siap ditulis setelah kamu memutuskan." : noteText(proposals[at], action);
            }}
            onChange={(next) => change({ decisions: next })}
          />
        </section>
      );
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="8.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_83_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan keputusanmu."}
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
          conceptTitle="Pemutakhiran"
          visual={<SummaryArt />}
          ruleText="Perbaiki datamu sendiri, dan bicarakan dulu lewat Diskominfo kalau aturannya dipakai bersama. Tulis apa yang berubah, mulai kapan, dan kenapa."
          conceptNote={
            <>
              Dasarnya hasil reviu, paling sedikit setahun sekali. Diskominfo mengurusnya sebagai <strong>walidata</strong>. Kalau reviu tidak menemukan alasannya, biarkan.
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
