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
  JOB_NAMES,
  LESSON_81_TOTAL_STEPS,
  NO_CHOICES,
  NO_DECISIONS,
  NO_WEEKS,
  ROUTES,
  ROUTE_NAMES,
  itemCaseOf,
  itemResults,
  itemsOutcome,
  jobCaseOf,
  placeJob,
  planCaseOf,
  runOutcome,
  runWeeks,
  takeJob,
  visitResult,
  type Chase,
  type Choice,
  type Choices,
  type Decisions,
  type Guest,
  type Item,
  type ItemArt,
  type ItemResult,
  type Job,
  type JobCase,
  type Mishap,
  type Note,
  type OtherPlan,
  type Outcome,
  type Plan,
  type PlanCase,
  type TopicArt,
  type Trouble,
  type VisitResult,
  type Weeks,
} from "@/domain/learning/kelas-8-1";
import "./langkah-8-1.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l81-art ${className}`} viewBox={box} aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- People and animals, standing on (0, 0) ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

function Person({ seed, x, y, size = 1, mood = "glad", children }: {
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
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {covered ? null : <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill="#2B2118" />}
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

const SWEAT = <path d="M7.5-25c1.6 2 1.6 3.6 0 3.6s-1.6-1.6 0-3.6Z" fill="#BAE6FD" strokeWidth=".8" />;
const ARMS_UP = <path d="M-6-10l-6-9M6-10l6-9" strokeWidth="2.4" />;
const PLATE = (
  <>
    <ellipse cx="9" cy="-8" rx="7" ry="2.6" fill="#FFFFFF" />
    <path d="M4-9c0-4 5-4 5 0ZM8.5-9c0-4.6 5.4-4 5.4 0Z" fill="#E0A33E" strokeWidth=".9" />
  </>
);
const CUP = <path d="M6-13h7l-1 8H7ZM13-11.5c3 0 3 4-.6 4" fill="#B0652B" strokeWidth=".9" />;
const CLIPBOARD = (
  <>
    <path d="M4-14h9v11H4Z" fill="#FFFFFF" strokeWidth=".9" />
    <path d="M6-11h5M6-8.6h5M6-6.2h3" stroke="#009FE3" strokeWidth=".9" />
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

const GOOSE = (
  <>
    <path d="M-3 0v-5M3 0v-5" strokeWidth="1.8" stroke="#F59E0B" />
    <path d="M-13-15c4 3 8 2 13 1 4-2 3-9 3-15 0-7 9-7 9 0 0 5-3 6-3 12 0 9-4 13-11 13-6 0-10-4-11-11Z" fill="#FFFFFF" />
    <path d="M-8-10c3 3 8 3 11-1" fill="none" />
    <path d="M12-31l8 1-1 1.6-7 1.4ZM12-27l6 2.4" fill="#F59E0B" />
    <circle cx="8.4" cy="-30" r=".9" fill="#0E1A2B" />
  </>
);

const GUESTS: Readonly<Record<Guest, ReactNode>> = {
  hen: HEN,
  cat: (
    <>
      <path d="M-8-2c-8-1-7-11-3-13" fill="none" strokeWidth="2.6" />
      <path d="M-8 0c-1-11 3-15 8-15s8 5 7 15Z" fill="#F59E0B" />
      <path d="M-7-18c0-3 0-7 1-9l4 3h4l4-3c1 2 1 6 1 9 0 8-14 8-14 0Z" fill="#F59E0B" />
      <path d="M-3-19h.1M3-19h.1M-1.4-15.6c.6 1 2.2 1 2.8 0M-7-16l-4-1M7-16l4-1" fill="none" strokeWidth="1.4" />
    </>
  ),
  goat: (
    <>
      <path d="M-10 0v-8M-5 0v-7M4 0v-7M8 0v-8" strokeWidth="2.4" />
      <path d="M-14-17c5-3 13-2 18-1l4-9h7l3 6-6 3c-1 8-4 12-11 12h-9c-5 0-7-5-6-11Z" fill="#DCE5EE" />
      <path d="M8-27c-1-5-4-6-6-6M11-27c0-5-2-7-4-8M15-18l-1 5" fill="none" strokeWidth="1.8" />
      <circle cx="12.4" cy="-23" r=".9" fill="#0E1A2B" />
    </>
  ),
  duck: (
    <>
      <path d="M-3 0v-4M3 0v-4" strokeWidth="1.8" stroke="#F59E0B" />
      <path d="M-12-12c4 2 7 1 10-1 3-1 2-4 2-7 0-6 10-6 10 0 0 3-2 4-1 8 0 6-4 9-10 9-6 1-10-3-11-9Z" fill="#FFC857" />
      <path d="M10-21l7 1.4-1 2-6 .6Z" fill="#F59E0B" />
      <circle cx="6.6" cy="-20.6" r=".9" fill="#0E1A2B" />
    </>
  ),
};

/** A question in a balloon, its point at the lower left. */
const QUESTION = (
  <>
    <path d="M-10-20h20v15H1l-5 5v-5h-6Z" fill="#FFFFFF" />
    <path d="M-2.8-14.5c0-3.4 5.6-3.4 5.6 0 0 2.2-2.8 1.9-2.8 4M0-8v.1" fill="none" strokeWidth="1.7" />
  </>
);

/** A sheet of questions around (0, 0). */
const FORM = (
  <>
    <path d="M-7-9H7V9H-7Z" fill="#FFFFFF" />
    <path d="M-4-5.5h8M-4-2h8M-4 1.5h5M-4 5h7" stroke="#009FE3" />
  </>
);

const GROUND = <path d="M2 100 130 62l128 38-128 30Z" fill="#DCE5EE" />;

function Bunting() {
  return (
    <>
      <path d="M6 8c60 20 188 20 248 0" fill="none" strokeWidth="1.6" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 20 + i * 27.5;
        const y = 8 + 15 * (1 - ((x - 130) / 124) ** 2);
        return <path key={x} d={`M${x - 7} ${y}h14l-7 13Z`} fill={pick(SHIRTS, i)} />;
      })}
    </>
  );
}

/* ---------- Screen 1 ---------- */

/** What the three plans are about, about 60 wide, standing on (0, 0). */
const TOPIC_ART: Readonly<Record<TopicArt, ReactNode>> = {
  speaker: (
    <>
      <path d="M-22 0v-42h28V0Z" fill="#4A5B70" />
      <path d="M6-42l8-5v42L6 0Z" fill="#0E1A2B" />
      <circle cx="-8" cy="-14" r="9" fill="#BAE6FD" />
      <circle cx="-8" cy="-14" r="3.4" fill="#0E1A2B" />
      <circle cx="-8" cy="-32" r="5" fill="#BAE6FD" />
      <path d="M22-14v-20l9-3v18" fill="none" strokeWidth="2.2" />
      <ellipse cx="19" cy="-13" rx="3.6" ry="2.8" fill="#FF7970" />
      <ellipse cx="28" cy="-18" rx="3.6" ry="2.8" fill="#FF7970" />
    </>
  ),
  snacks: (
    <>
      <path d="M-24-16V0M24-16V0" strokeWidth="3" />
      <path d="M-30-24h60v9h-60Z" fill="#FF7970" />
      <path d="M-30-24l6-7h48l6 7Z" fill="#FFF8E6" />
      <ellipse cx="0" cy="-31" rx="20" ry="5" fill="#FFFFFF" />
      <path d="M-14-34c6-9 18-9 23 0l7-5v11l-7-4c-6 6-17 6-23-2Z" fill="#7B8CA0" />
      <circle cx="-7" cy="-35" r="1.2" fill="#FFFFFF" />
    </>
  ),
  pedicab: (
    <>
      <path d="M-26-10h26l18-14" fill="none" strokeWidth="3" />
      <path d="M-28-34h26v20h-20c-5 0-6-4-6-8Z" fill="#36B9A0" />
      <path d="M-30-34c2-14 26-16 30 0Z" fill="#FFC857" />
      <path d="M18-24l-4-8M10-32h8" strokeWidth="2.4" />
      <circle cx="-18" cy="-8" r="8" fill="#FFFFFF" strokeWidth="2.4" />
      <circle cx="20" cy="-8" r="8" fill="#FFFFFF" strokeWidth="2.4" />
      <path d="M-18-16V0M-26-8h16M20-16V0M12-8h16" strokeWidth=".9" />
    </>
  ),
  books: (
    <>
      <path d="M-26 0v-48h52V0Z" fill="#D9A05B" />
      <path d="M-22-27v-17h44v17ZM-22-4v-18h44v18Z" fill="#7A4E22" />
      <path d="M-20-27v-14h6v14ZM-2-27v-15h5v15ZM12-27v-13h7v13Z" fill="#009FE3" />
      <path d="M-13-27v-12h5v12ZM4-27v-12h6v12ZM-20-4v-13h7v13Z" fill="#FFC857" />
      <path d="M-11-4v-15h6v15ZM10-4v-14h5v14Z" fill="#FF7970" />
      <path d="M-3-4l4-14 5 2-4 12Z" fill="#36B9A0" />
    </>
  ),
  sluice: (
    <>
      <path d="M-32 0c4-8 12-10 20-8h24c8-2 16 0 20 8Z" fill="#009FE3" />
      <path d="M-20-2v-40h7v40ZM13-2v-40h7v40Z" fill="#B8C6D6" />
      <path d="M-24-48h48v7h-48Z" fill="#7B8CA0" />
      <path d="M-13-36h26v16h-26Z" fill="#7A4E22" />
      <path d="M0-41v-14M-6-55H6" strokeWidth="2.6" />
      <path d="M-11-18v14M-4-18v16M4-18v14M11-18v16" stroke="#BAE6FD" strokeWidth="2.4" />
    </>
  ),
  lamp: (
    <>
      <path d="M-8-44-24 0h32Z" fill="#FFE08A" fillOpacity=".7" stroke="none" />
      <path d="M14 0v-50H-6" fill="none" strokeWidth="4" />
      <path d="M-16-46h16l-3-7h-10Z" fill="#FFC857" />
      <path d="M8 0h12v-5H8Z" fill="#4A5B70" />
    </>
  ),
  goal: (
    <>
      <path d="M-28 0v-36h48V0" fill="#FFFFFF" fillOpacity=".6" strokeWidth="3" />
      <path d="M-20 0v-36M-12 0v-36M-4 0v-36M4 0v-36M12 0v-36M-28-9h48M-28-18h48M-28-27h48" strokeWidth=".7" />
      <circle cx="25" cy="-6" r="6" fill="#FFFFFF" />
      <path d="M25-9l3 2-1 3.4h-4L22-7Z" fill="#0E1A2B" />
    </>
  ),
  bus: (
    <>
      <path d="M-32-8v-28c0-3 2-5 5-5h52c4 0 6 3 6 6v27Z" fill="#FFC857" />
      <path d="M-27-34h10v11h-10ZM-14-34h10v11h-10ZM-1-34h10v11H-1ZM14-34h12v20H14Z" fill="#BAE6FD" />
      <path d="M-32-16h46" stroke="#F59E0B" strokeWidth="2.4" />
      <circle cx="-18" cy="-7" r="7" fill="#0E1A2B" />
      <circle cx="18" cy="-7" r="7" fill="#0E1A2B" />
      <circle cx="-18" cy="-7" r="2.4" fill="#FFFFFF" />
      <circle cx="18" cy="-7" r="2.4" fill="#FFFFFF" />
    </>
  ),
  sprayer: (
    <>
      <path d="M-20 0v-32c0-6 26-6 26 0V0Z" fill="#36B9A0" />
      <path d="M-13-36v-8h12v8" fill="#4A5B70" />
      <path d="M-15-24H1v14h-16Z" fill="#FFFFFF" />
      <path d="M-11-17h.1M-7-20c3-2 6 0 5 3s-4 3-6 2" fill="none" strokeWidth="1.8" />
      <path d="M6-8c14 2 6-28 18-30" fill="none" strokeWidth="2.4" />
      <path d="M26-40l5-5M27-37l7-1M25-43l1-7" stroke="#009FE3" strokeWidth="2" />
    </>
  ),
  stall: (
    <>
      <path d="M-26 0v-34M26 0v-34" strokeWidth="3" />
      <path d="M-28-18h56V-4h-56Z" fill="#D9A05B" />
      <path d="M-32-32l6-16h52l6 16Z" fill="#FFFFFF" />
      <path d="M-32-32l6-16h10l-4 16ZM-8-32l2-16H6l2 16ZM20-32l-4-16h10l6 16Z" fill="#FF7970" />
      <circle cx="-14" cy="-21" r="4" fill="#36B9A0" />
      <circle cx="-4" cy="-21" r="4" fill="#F59E0B" />
      <circle cx="6" cy="-21" r="4" fill="#F59E0B" />
    </>
  ),
  truck: (
    <>
      <path d="M-32-8v-26h38v26Z" fill="#0F766E" />
      <path d="M6-8v-24h13l11 12v12Z" fill="#36B9A0" />
      <path d="M11-28h7l7 8H11Z" fill="#BAE6FD" />
      <path d="M-30-34c2-8 9-9 12-5 4-6 12-5 14 1 4-3 8 0 8 4Z" fill="#7B8CA0" />
      <path d="M-20-20h14M-13-26l-6 6 6 6" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="-20" cy="-7" r="7" fill="#0E1A2B" />
      <circle cx="17" cy="-7" r="7" fill="#0E1A2B" />
    </>
  ),
  feed: (
    <>
      <path d="M-22 0c-5-14-3-28 2-36h26c5 8 7 22 2 36Z" fill="#D9B37A" />
      <path d="M-20-36c6 4 20 4 26 0l3-7h-32Z" fill="#F0C48A" />
      <path d="M-15-16c5-8 14-8 18 0l5-4v9l-5-4c-4 7-13 7-18-1Z" fill="#009FE3" />
      <circle cx="-10" cy="-17" r="1.2" fill="#FFFFFF" />
      <path d="M16-2h.1M21-4h.1M26-1h.1M19-8h.1M25-7h.1" strokeWidth="3.6" stroke="#7A4E22" />
    </>
  ),
};

const HOUSE = (
  <>
    <path d="M70 42l16-8v66l-16 10Z" fill="#E0C9A2" />
    <path d="M8 42h62v68H8Z" fill="#FFF8E6" />
    <path d="M40 16l18-6 32 24-14 10Z" fill="#8F2A23" />
    <path d="M2 44 40 16l36 28Z" fill="#C23B32" />
    <path d="M38 60h28v50H38Z" fill="#7A4E22" />
    <path d="M14 58h16v16H14ZM22 58v16M14 66h16" fill="#BAE6FD" />
  </>
);

function Chasers({ chase }: { readonly chase: Chase }) {
  if (chase === "hose") {
    return (
      <>
        <path d="M66 82c40-34 90-38 132-8M66 86c40-28 90-30 134 2" fill="none" stroke="#009FE3" strokeWidth="3" />
        <path d="M206 66l4-6M212 78l8-2M196 64l-2-7M206 92l6 5" stroke="#009FE3" strokeWidth="2.6" />
      </>
    );
  }
  const animal = chase === "hens" ? HEN : GOOSE;
  return [[104, 126], [138, 118], [172, 127]].map(([x, y]) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(8) scale(1.15)`}>{animal}</g>
  ));
}

function VisitScene({ result: { kind, plan } }: { readonly result: VisitResult }) {
  let scene: ReactNode;
  if (kind === "stray") {
    const { art, guest } = plan.lost;
    scene = (
      <>
        <Bunting />
        <g transform="translate(72 108) scale(1.45)">{TOPIC_ART[art]}</g>
        <Person seed={2} x={142} y={98} size={1.9} mood="sad">{SWEAT}</Person>
        <g className="l81-arrives">
          <g transform="translate(192 118) scale(1.7)">{GUESTS[guest]}</g>
          <g transform="translate(232 104) scale(1.05)">{GUESTS[guest]}</g>
        </g>
      </>
    );
  } else if (kind === "twice") {
    const { gifts, chase, woman } = plan.door!;
    scene = (
      <>
        {HOUSE}
        <Person seed={woman ? 4 : 6} x={52} y={110} size={1.85} mood="sad">
          {chase === "hose" ? <path d="M4-13h7l3-2v5l-3-1H4Z" fill="#4A5B70" /> : null}
        </Person>
        <Person seed={3} x={118} y={86} size={1.5}>{PLATE}</Person>
        {gifts.length > 1 ? <Person seed={0} x={156} y={80} size={1.5}>{CUP}</Person> : null}
        <g className="l81-flees">
          <Chasers chase={chase} />
          <g transform="translate(222 116) rotate(14)">
            <Person seed={2} x={0} y={0} size={1.9} mood="sad">{ARMS_UP}</Person>
          </g>
          {[[196, 42, -20], [226, 34, 14], [248, 56, 30]].map(([x, y, turn]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>{FORM}</g>
          ))}
        </g>
      </>
    );
  } else {
    scene = (
      <>
        {HOUSE}
        <Person seed={plan.door!.woman ? 4 : 6} x={52} y={110} size={1.85}>{ARMS_UP}</Person>
        <g className="l81-arrives">
          <Person seed={2} x={122} y={106} size={1.9}>{PLATE}</Person>
          <Person seed={3} x={174} y={112} size={1.9}>{CLIPBOARD}</Person>
          <Person seed={0} x={222} y={106} size={1.9}>{PLATE}</Person>
        </g>
      </>
    );
  }
  return (
    <Art box="0 0 260 132">
      {GROUND}
      {scene}
    </Art>
  );
}

/** A survey as one row of the list: the title, whose it is, and four facts below the same four heads. */
function Facts({ plan: { title, who, where, when, about }, office }: { readonly plan: Plan; readonly office: string }) {
  return (
    <>
      <span className="l81-plan-title">
        <strong>{title}</strong> <span>{office}</span>
      </span>
      <span>{who}</span>
      <span>{where}</span>
      <span>{when}</span>
      <span>{about}</span>
    </>
  );
}

const HEADS = (
  <div className="l81-row l81-heads" aria-hidden="true">
    <span>Siapa</span>
    <span>Di mana</span>
    <span>Kapan</span>
    <span>Soal apa</span>
  </div>
);

/** Short, so that the list below stays where it is; which office it is shows in the list. */
function Chosen({ choice, others }: { readonly choice: Choice | null; readonly others: readonly OtherPlan[] }) {
  if (choice === null) return <span>Belum dipilih</span>;
  return (
    <span className="l81-decided">
      {choice === "alone" ? "Jalan terus" : <>Bergabung<span className="ila-sr-only"> dengan {others[choice].office}</span></>}
    </span>
  );
}

function PlansScene({ current: { own, others }, choices, onChoose }: {
  readonly current: PlanCase;
  readonly choices: Choices;
  readonly onChoose: (choices: Choices) => void;
}) {
  const [active, setActive] = useState(0);
  const choose = (choice: Choice) =>
    onChoose(choices.map((one, i) => (i !== active ? one : one === choice ? null : choice)));
  return (
    <>
      <div className="l81-own" role="group" aria-label="Tiga rencana kantormu">
        {own.map(({ title, lost: { art } }, at) => (
          <button key={title} type="button" aria-pressed={active === at} onClick={() => setActive(at)}>
            <Art box="-36 -58 72 62">{TOPIC_ART[art]}</Art>
            <strong>{title}</strong>{" "}
            <Chosen choice={choices[at]} others={others} />
          </button>
        ))}
      </div>
      <div className="l81-plans" role="group" aria-label={`Pilihan untuk ${own[active].title}`}>
        {HEADS}
        <div className="l81-row l81-mine" aria-live="polite">
          <Facts plan={own[active]} office="Kantormu" />
        </div>
        {others.map((plan, at) => {
          const { office, title, who, where, when, about } = plan;
          return (
            <button
              key={office}
              type="button"
              className="l81-row"
              aria-label={`Bergabung dengan ${office}: ${title}. ${who}, ${where}, ${when}, ${about}`}
              aria-pressed={choices[active] === at}
              onClick={() => choose(at)}
            >
              <Facts plan={plan} office={office} />
            </button>
          );
        })}
      </div>
      <button type="button" className="l81-button l81-alone" aria-pressed={choices[active] === "alone"} onClick={() => choose("alone")}>
        Jalan terus
      </button>
    </>
  );
}

function VisitView({ result }: { readonly result: VisitResult }) {
  const { kind, plan, joined } = result;
  return (
    <>
      <div className={`l81-visit ${kind === "together" ? "" : "l81-here"}`}>
        <VisitScene result={result} />
      </div>
      <div className="l81-plans">
        {HEADS}
        <div className="l81-row l81-mine">
          <Facts plan={plan} office="Kantormu" />
        </div>
        {joined ? (
          <div className="l81-row">
            <Facts plan={joined} office={joined.office} />
          </div>
        ) : null}
      </div>
    </>
  );
}

/* ---------- Screen 2 ---------- */

const JOB_ART: Readonly<Record<Job, ReactNode>> = {
  send: (
    <>
      <path d="M7 15h30v20H7Z" fill="#BAE6FD" />
      <path d="M7 35h30l5 7H2Z" fill="#7B8CA0" />
      <path d="M15 28V12h14v16Z" fill="#FFFFFF" />
      <path d="M22 25V3m-7 7 7-7 7 7" fill="none" stroke="#0073A8" strokeWidth="3" />
    </>
  ),
  fix: (
    <>
      <path d="M6 4h25v38H6Z" fill="#FFFFFF" />
      <path d="M11 11h15M11 31h15M11 37h9" stroke="#009FE3" strokeWidth="1.8" />
      <path d="M11 21h12" strokeWidth="1.8" />
      <ellipse cx="17" cy="21" rx="11" ry="5.4" fill="none" stroke="#C23B32" strokeWidth="2" />
      <path d="M27 31 39 14l4 3-12 17-5 2Z" fill="#FFC857" />
    </>
  ),
  print: (
    <>
      <path d="M12 3h20v15H12Z" fill="#FFFFFF" />
      <path d="M4 17h36v18H4Z" fill="#0073A8" />
      <path d="M11 28h22v15H11Z" fill="#FFFFFF" />
      <path d="M15 33h14M15 38h9" stroke="#009FE3" strokeWidth="1.8" />
      <circle cx="35" cy="22" r="1.8" fill="#FFC857" />
    </>
  ),
  train: (
    <>
      <path d="M12 4h30v24H12Z" fill="#0F766E" />
      <path d="M24 12c0-5 8-5 8 0 0 3-4 3-4 6M28 22.5v.1" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
      <Person seed={2} x={11} y={43} size={1.25} />
    </>
  ),
  ask: (
    <>
      <Person seed={3} x={11} y={43} size={1.2} />
      <Person seed={1} x={33} y={43} size={1.2} />
      <g transform="translate(23 17) scale(.8)">{QUESTION}</g>
    </>
  ),
  hand: (
    <>
      <path d="M12 6h20v26H12Z" fill="#FFFFFF" />
      <path d="M16 24v-6M22 24V12M28 24v-9" stroke="#009FE3" strokeWidth="3.4" />
      <path d="M3 18h12l4 5h22v19H3Z" fill="#FFC857" />
      <path d="M15 32l5 5 9-10" fill="none" strokeWidth="2.6" />
    </>
  ),
};

/** Tap it or drag it to a week. Once it has one, a tap takes it back. */
function JobTile({ job, week, onTap, onDrop, onHover }: {
  readonly job: Job;
  /** The position of its week; null on the desk. */
  readonly week: number | null;
  readonly onTap: () => void;
  readonly onDrop: (week: number | null) => void;
  readonly onHover: (week: number | null) => void;
}) {
  const dragged = useRef(false);
  const weekAt = (event: Event, info: PanInfo) =>
    dropTargetAt((event.target as Element).closest(".l81-stage")?.querySelectorAll("[data-target]"), info);
  return (
    <motion.button
      type="button"
      className="l81-tile"
      aria-label={week === null ? `Taruh: ${JOB_NAMES[job]}` : `Ambil kembali dari minggu ${week + 1}: ${JOB_NAMES[job]}`}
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
      onDrag={(event, info) => onHover(weekAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(weekAt(event, info));
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <Art box="0 0 44 46">{JOB_ART[job]}</Art>
      <span>{JOB_NAMES[job]}</span>
    </motion.button>
  );
}

function PlanningScene({ desk, weeks, onChange }: {
  readonly desk: JobCase["desk"];
  readonly weeks: Weeks;
  readonly onChange: (weeks: Weeks) => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  const table = useRef<HTMLDivElement>(null);
  const tile = (job: Job, week: number | null) => (
    <JobTile
      key={job}
      job={job}
      week={week}
      onHover={setOver}
      onTap={() => {
        onChange(week === null ? placeJob(weeks, job, weeks.indexOf(null)) : takeJob(weeks, job));
        // The tile that had the focus is gone
        table.current?.focus({ preventScroll: true });
      }}
      onDrop={(target) => onChange(target === null ? takeJob(weeks, job) : placeJob(weeks, job, target))}
    />
  );
  return (
    <>
      <div className="l81-strip">
        <Art box="0 0 72 60">
          <Person seed={2} x={18} y={58} size={1.8}>{CLIPBOARD}</Person>
          <Person seed={1} x={44} y={58} size={1.8}>{CLIPBOARD}</Person>
        </Art>
        <p>Survei jam senam. Petugasmu sudah siap.</p>
        <p className="l81-offer">Percetakan: “Diskon 30% sampai Jumat!”</p>
      </div>
      <div ref={table} className="l81-planning" role="group" aria-label="Enam minggu dan enam pekerjaan" tabIndex={-1}>
        <ol className="l81-weeks">
          {weeks.map((job, week) => (
            <li key={week} className={over === week ? "l81-over" : ""} data-target="">
              <span>Minggu {week + 1}</span>
              {job ? tile(job, week) : null}
            </li>
          ))}
        </ol>
        <ul className="l81-desk" aria-label="Pekerjaan yang belum dapat minggu">
          {desk.map((job) => (
            <li key={job}>{weeks.includes(job) ? null : tile(job, null)}</li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** A week in which all went as planned. */
const JOB_SCENES: Readonly<Record<Job, ReactNode>> = {
  send: (
    <>
      <Person seed={2} x={44} y={104} size={2} />
      <g transform="translate(70 52) scale(1.35)">{JOB_ART.send}</g>
      <path d="M176 104V50h64v54Z" fill="#FFFFFF" />
      <path d="M170 50 208 26l38 24Z" fill="#0073A8" />
      <path d="M184 104V58M198 104V58M218 104V58M232 104V58" strokeWidth="5" stroke="#BAE6FD" />
      <path d="M202 104V80h12v24Z" fill="#7A4E22" />
      <g className="l81-flees"><g transform="translate(152 42) rotate(12) scale(1.2)">{FORM}</g></g>
    </>
  ),
  fix: (
    <>
      <Person seed={2} x={70} y={112} size={2.2} />
      <g transform="translate(106 26) scale(1.95)">{JOB_ART.fix}</g>
    </>
  ),
  print: (
    <>
      <g transform="translate(42 20) scale(2.1)">{JOB_ART.print}</g>
      <g className="l81-arrives">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M158 ${108 - i * 7}l34-12 34 12-34 12Z`} fill="#FFFFFF" />
        ))}
      </g>
    </>
  ),
  train: (
    <>
      <path d="M84 24h92v52H84Z" fill="#0F766E" />
      <path d="M122 42c0-12 18-12 18 0 0 7-9 7-9 13M131 65v.1" fill="none" stroke="#FFFFFF" strokeWidth="4" />
      <Person seed={2} x={60} y={104} size={2} />
      {[110, 152, 194].map((x, i) => <Person key={x} seed={i + 3} x={x} y={120 - i * 4} size={1.8}>{CLIPBOARD}</Person>)}
    </>
  ),
  ask: (
    <>
      {HOUSE}
      <Person seed={4} x={52} y={110} size={1.85} />
      <Person seed={2} x={128} y={112} size={2}>{CLIPBOARD}</Person>
      <g transform="translate(150 60) scale(1.5)">{QUESTION}</g>
      <Person seed={1} x={210} y={104} size={1.7} />
    </>
  ),
  hand: (
    <>
      <Person seed={2} x={60} y={110} size={2.1}>{ARMS_UP}</Person>
      <g transform="translate(92 30) scale(1.8)">{JOB_ART.hand}</g>
      <Person seed={7} x={210} y={106} size={2.1} />
    </>
  ),
};

const PEANUT = <path d="M-4 0c-1-4 3-5 4-2 2-3 6-1 4 2-2 4-7 4-8 0Z" fill="#D9A05B" strokeWidth=".9" />;

/** A questionnaire, rolled up and full of peanuts. */
const CONE = (
  <>
    <path d="M-9-20 0 4l9-24Z" fill="#FFFFFF" />
    <path d="M-6-14H6M-4.6-10h9M-3-6h5" stroke="#009FE3" />
    <g transform="translate(-4 -21)">{PEANUT}</g>
    <g transform="translate(4 -21)">{PEANUT}</g>
    <g transform="translate(0 -25)">{PEANUT}</g>
  </>
);

const PARROT = (
  <>
    <path d="M-4 6-8 20l5-3 3-9Z" fill="#0F766E" />
    <path d="M-6-4c0-10 13-10 13 0 0 8-3 13-8 13S-6 3-6-4Z" fill="#36B9A0" />
    <path d="M6-6c5-1 6 4 2 6L5-2Z" fill="#F59E0B" />
    <circle cx="2.6" cy="-5" r="1.2" fill="#0E1A2B" />
  </>
);

const TROUBLE_SCENES: Readonly<Record<Trouble, ReactNode>> = {
  noNote: (
    <>
      <path d="M134 118V74h9v44Z" fill="#7A4E22" />
      <path d="M96 74V50c0-20 34-20 34 0v24Z" fill="#0E1A2B" />
      <path d="M113 35h48c18 0 18 6 18 15v24h-49V50c0-9-5-15-17-15Z" fill="#009FE3" />
      <path d="M96 74h34l-6 12H88Z" fill="#0073A8" />
      <path d="M98 40c8 8 20 8 30 2M100 52c8 6 20 6 28 0M113 36v34M100 42l24 26" fill="none" stroke="#B8C6D6" strokeWidth=".9" />
      <g className="l81-arrives">
        <path d="M113 36v24" strokeWidth=".9" stroke="#B8C6D6" />
        <circle cx="113" cy="64" r="4.6" fill="#FF7970" />
        <path d="M109 62l-6-3M109 65l-6 1M109 67l-5 5M117 62l6-3M117 65l6 1M117 67l5 5" stroke="#FF7970" strokeWidth="1.4" />
      </g>
      <Person seed={2} x={56} y={116} size={2.3} mood="sad">{SWEAT}</Person>
    </>
  ),
  peanuts: (
    <>
      <path d="M58 116v-34M146 116v-34" strokeWidth="4" stroke="#7A4E22" />
      <path d="M48 78h108v24H48Z" fill="#FFC857" />
      <path d="M44 42l10-20h96l10 20Z" fill="#FFFFFF" />
      <path d="M44 42l10-20h16l-6 20ZM84 42l3-20h16l1 20ZM126 42l-3-20h16l8 20Z" fill="#FF7970" />
      <path d="M52 42v36M152 42v36" strokeWidth="2.4" />
      <Person seed={1} x={102} y={88} size={1.7} />
      <path d="M48 78h108v24H48Z" fill="#FFC857" />
      <g className="l81-arrives">
        {[62, 82, 122, 142].map((x) => <g key={x} transform={`translate(${x} 78) scale(1.05)`}>{CONE}</g>)}
        <g transform="translate(238 88) scale(1.2)">{CONE}</g>
      </g>
      <Person seed={2} x={196} y={114} size={2.1} mood="sad">{SWEAT}</Person>
      <Person seed={3} x={234} y={118} size={1.6} />
    </>
  ),
  oldScript: (
    <>
      <Person seed={2} x={66} y={116} size={2.2} />
      <Person seed={4} x={118} y={110} size={2.2} />
      <g transform="translate(74 56) scale(1.35)">{QUESTION}</g>
      <g transform="translate(128 50) scale(1.35)">{QUESTION}</g>
      <path d="M186 116V72M166 72h40M174 116h24" strokeWidth="3.4" stroke="#7A4E22" />
      <g className="l81-arrives">
        <g transform="translate(186 56) scale(1.7)">{PARROT}</g>
        <g transform="translate(218 36) scale(1.35)">{QUESTION}</g>
      </g>
    </>
  ),
  late: (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M30 ${108 - i * 8}l36-12 36 12-36 12Z`} fill={i % 2 ? "#EBF8FE" : "#FFFFFF"} />
      ))}
      <path d="M52 50l8 7 16-14" fill="none" stroke="#36B9A0" strokeWidth="4" />
      <Person seed={2} x={134} y={114} size={2.1} mood="sad">{SWEAT}</Person>
      <g className="l81-arrives">
        <path d="M184 40c-4-16 12-24 24-12M208 30c10-16 28-8 24 8" fill="#FFFFFF" />
        <path d="M184 44c6-10 34-12 48-2 6-4 12-3 14-1-3 1-5 3-6 5-6 12-46 14-56-2Z" fill="#FFFFFF" />
        <path d="M184 44l-12 2 11 4Z" fill="#F59E0B" />
        <circle cx="191" cy="43" r="1.4" fill="#0E1A2B" />
        <path d="M172 54h32v22h-32Z" fill="#FFC857" />
        <path d="M172 54l16 12 16-12" fill="none" />
      </g>
    </>
  ),
  unread: (
    <>
      <path d="M6 88h66v7H6ZM12 95v24M66 95v24" fill="#D9A05B" strokeWidth="2" />
      <path d="M20 86l10-6h30l-8 6Z" fill="#FFC857" />
      <path d="M32 60h16l-2 21H34ZM48 64c8 0 8 11-1 11" fill="#FF7970" />
      <path d="M36 55c-3-4 3-5 0-9M43 55c-3-4 3-5 0-9" fill="none" stroke="#7B8CA0" strokeWidth="1.8" />
      <Person seed={2} x={120} y={114} size={2.1}>{CLIPBOARD}</Person>
      <Person seed={4} x={204} y={114} size={2.1} mood="sad"><path d="M6-10l5-6-4-6" fill="none" strokeWidth="2.2" /></Person>
      <g className="l81-arrives"><g transform="translate(222 58) scale(1.9)">{QUESTION}</g></g>
    </>
  ),
  emptyHands: (
    <>
      {HOUSE}
      <Person seed={4} x={52} y={110} size={1.85} mood="sad" />
      <g className="l81-arrives">
        <Person seed={2} x={138} y={114} size={2.1} mood="sad"><path d="M-6-9l-8 3M6-9l8 3" strokeWidth="2.4" /></Person>
        <Person seed={3} x={208} y={108} size={2.1}>
          <path d="M8-15h7l-1 10H9Z" fill="#FFFFFF" />
          <path d="M8.4-11h6.2l-.6 6H9Z" fill="#BAE6FD" />
        </Person>
      </g>
    </>
  ),
  untrained: (
    <>
      <Person seed={2} x={80} y={116} size={2.3} mood="sad">{SWEAT}</Person>
      <g transform="translate(122 72) rotate(180) scale(2)">
        <path d="M-10-13h20v26h-20Z" fill="#FFFFFF" />
        <path d="M-7-10H7v5H-7Z" fill="#009FE3" />
        <path d="M-7-1H7M-7 3H7M-7 7H1" />
        <path d="M4 7c0-2 3-2 3 0 0 1-1.5 1-1.5 2M5.5 11v.1" fill="none" />
      </g>
      <path d="M172 118V84h8v18h34v16M176 104h36" fill="none" strokeWidth="4" stroke="#7A4E22" />
      <g transform="translate(194 104) rotate(-16)"><Person seed={4} x={0} y={0} size={2} mood="sad" /></g>
      <path className="l81-arrives" d="M206 48h12l-12 14h12M226 30h9l-9 11h9M242 16h7l-7 8h7" fill="none" strokeWidth="2.8" />
    </>
  ),
  emptyFolder: (
    <>
      <path d="M44 88h150v10H44ZM54 98v22M184 98v22" fill="#D9A05B" strokeWidth="2" />
      <Person seed={7} x={210} y={118} size={2.2} mood="sad"><path d="M-6-9l-8 1" strokeWidth="2.4" /></Person>
      <path d="M72 84V36h34l8 9h52v39Z" fill="#F59E0B" />
      <path d="M60 86l12-34h104l-10 34Z" fill="#FFC857" />
      <path className="l81-arrives" d="M108 74l18-12c7-4 11 3 5 7l-14 9c-3 2-6-1-3-4l12-8" fill="none" stroke="#4A5B70" strokeWidth="2.6" />
      <Person seed={2} x={26} y={114} size={2} mood="sad">{SWEAT}</Person>
    </>
  ),
};

const HANDED_IN = (
  <>
    {[30, 78, 182, 230].map((x, i) => (
      <Person key={x} seed={i + 3} x={x} y={i % 2 ? 118 : 108} size={2}>{i % 2 ? CLIPBOARD : ARMS_UP}</Person>
    ))}
    <g className="l81-arrives">
      <g transform="translate(130 66)">
        <path d="M-28-44h56v88h-56Z" fill="#FFFFFF" />
        <path d="M-28-44h56v17h-56Z" fill="#009FE3" />
        <path d="M-20-35h26M-20-16h40M-20-4h40M-20 8h24" strokeWidth="2.4" />
        <circle cx="13" cy="26" r="12" fill="#36B9A0" />
        <path d="M7 26l5 5 8-10" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      </g>
    </g>
  </>
);

/** The weeks one after another; the last one shows where it stopped. */
function RunScene({ jobs, week, trouble, note }: {
  readonly jobs: readonly Job[];
  readonly week: number;
  /** Null while it runs, and when all went well. */
  readonly trouble: Trouble | null;
  readonly note: Note;
}) {
  const fixed = jobs.slice(0, week + 1).includes("fix") && trouble !== "noNote" && trouble !== "peanuts";
  return (
    <>
      <div className={`l81-visit ${trouble ? "l81-here" : ""}`}>
        <Art key={week} box="0 0 260 132" className="l81-week-scene">
          {GROUND}
          {trouble ? TROUBLE_SCENES[trouble] : week === jobs.length - 1 ? HANDED_IN : JOB_SCENES[jobs[week]]}
        </Art>
      </div>
      <ol className="l81-run" aria-label="Enam minggu">
        {jobs.map((job, at) => (
          <li
            key={job}
            className={at > week ? "l81-ahead" : at === week ? (trouble ? "l81-stopped" : "l81-now") : ""}
            aria-current={at === week ? "step" : undefined}
          >
            <Art box="0 0 44 46">{JOB_ART[job]}</Art>
            <span>{at + 1}</span>
            <span className="ila-sr-only">{JOB_NAMES[job]}</span>
          </li>
        ))}
      </ol>
      <div className="l81-form" role="group" aria-label="Kuesioner">
        <p>
          Nomor rekomendasi: <strong>{fixed ? note.number : "belum ada"}</strong>
        </p>
        <p>{fixed ? note.fresh : note.old}</p>
      </div>
    </>
  );
}

/* ---------- Screen 3 ---------- */

const ITEM_ART: Readonly<Record<ItemArt, ReactNode>> = {
  phone: (
    <>
      <path d="M10 2h24v42H10Z" fill="#0E1A2B" />
      <path d="M13 7h18v31H13Z" fill="#FFFFFF" />
      <path d="M15 21v-8h14v8Z" fill="#FFC857" />
      <path d="M17 15h4v3h-4ZM23 15h4v3h-4Z" fill="#BAE6FD" strokeWidth=".8" />
      <circle cx="18.5" cy="21.5" r="1.7" fill="#0E1A2B" />
      <circle cx="25.5" cy="21.5" r="1.7" fill="#0E1A2B" />
      <path d="M16 28h12M16 33h8" stroke="#009FE3" strokeWidth="1.8" />
    </>
  ),
  coffee: (
    <>
      <ellipse cx="20" cy="38" rx="18" ry="5" fill="#FFFFFF" />
      <path d="M7 18h26l-3 18H10Z" fill="#FF7970" />
      <path d="M33 21c9 0 8 11-1.5 11" fill="none" strokeWidth="2.4" />
      <ellipse cx="20" cy="18" rx="13" ry="3.6" fill="#5B3A1E" />
      <path d="M15 12c-3-4 3-5 0-9M24 12c-3-4 3-5 0-9" fill="none" stroke="#7B8CA0" strokeWidth="1.8" />
    </>
  ),
  counter: (
    <>
      <path d="M2 27h40v16H2Z" fill="#D9A05B" />
      <circle cx="13" cy="15" r="10" fill="#FFC857" />
      <circle cx="32" cy="15" r="10" fill="#FF7970" />
      <path d="M9.5 13v.1M16.5 13v.1M28.5 13v.1M35.5 13v.1" strokeWidth="2.8" />
      <path d="M8.5 17c2 4 7 4 9 0M27.5 20.5c2-4 7-4 9 0" fill="none" strokeWidth="1.8" />
      <path d="M7 32h12M7 37h8" stroke="#FFFFFF" strokeWidth="2.2" />
    </>
  ),
  stage: (
    <>
      <path d="M5 30V8h34v22" fill="#FFF8E6" />
      <path d="M2 3h40v7H2Z" fill="#C23B32" />
      <path d="M5 10c7 3 7 12 4 20H5ZM39 10c-7 3-7 12-4 20h4Z" fill="#FF7970" />
      <path d="M2 30h40v11H2Z" fill="#D9A05B" />
      <path d="M22 30V19M19 30h6" strokeWidth="2" />
      <circle cx="22" cy="17" r="2.8" fill="#4A5B70" />
    </>
  ),
  reports: (
    <>
      <path d="M16 3h24v28H16Z" fill="#BAE6FD" />
      <path d="M10 8h24v28H10Z" fill="#FFF8E6" />
      <path d="M4 13h24v29H4Z" fill="#FFFFFF" />
      <path d="M4 13h24v7H4Z" fill="#36B9A0" />
      <path d="M4 27.5h24M4 35h24M13 20v22" strokeWidth="1.2" />
    </>
  ),
  crowd: (
    <>
      <Person seed={1} x={12} y={32} size={1.05} />
      <Person seed={5} x={32} y={32} size={1.05} />
      <Person seed={3} x={8} y={43} size={1.05} />
      <Person seed={2} x={22} y={43} size={1.05} />
      <Person seed={4} x={36} y={43} size={1.05} />
    </>
  ),
  bed: (
    <>
      <path d="M3 10v32M41 24v18" strokeWidth="3.4" />
      <path d="M3 28h38v8H3Z" fill="#36B9A0" />
      <path d="M17 28c0-9 24-9 24 0Z" fill="#BFE9DE" />
      <path d="M5 28c0-5 10-5 10 0Z" fill="#FFFFFF" />
      <path d="M25 3h6v5h5v6h-5v5h-6v-5h-5V8h5Z" fill="#FF7970" />
    </>
  ),
  wheel: (
    <>
      <circle cx="22" cy="23" r="19" fill="none" strokeWidth="6" />
      <circle cx="22" cy="23" r="19" fill="none" stroke="#4A5B70" strokeWidth="3.6" />
      <path d="M4 22h36M22 24v17" strokeWidth="5" />
      <circle cx="22" cy="23" r="7" fill="#FFC857" />
    </>
  ),
  corn: (
    <>
      <path d="M22 3c10 5 10 26 0 36-10-10-10-31 0-36Z" fill="#FFC857" />
      <path d="M17 12h10M15.5 18h13M15.5 24h13M18 30h8M22 5v32M18 8v26M26 8v26" fill="none" stroke="#F59E0B" />
      <path d="M22 43C8 40 6 28 8 20c7 3 12 11 14 23ZM22 43c14-3 16-15 14-23-7 3-12 11-14 23Z" fill="#36B9A0" />
    </>
  ),
  tent: (
    <>
      <path d="M22 9 42 20 22 31 2 20Z" fill="#FF7970" />
      <path d="M22 9v22L12 25.5 12 14.5ZM22 9l10 5.5v11L22 31" fill="#FFFFFF" />
      <path d="M2 20v18M22 31v13M42 20v18" strokeWidth="2.4" />
      <path d="M22 9V3l7 2-7 3" fill="#FFC857" />
    </>
  ),
  map: (
    <>
      <path d="M3 9l13-5 13 5 12-5v32l-12 5-13-5-13 5Z" fill="#FFFFFF" />
      <path d="M3 9l13-5v14l-6 7-7-2Z" fill="#36B9A0" />
      <path d="M16 4l13 5v11l-8 4-5-6Z" fill="#FFC857" />
      <path d="M29 20l12-6v22l-12 5Z" fill="#BAE6FD" />
      <path d="M16 4v32M29 9v32" fill="none" strokeWidth=".9" />
    </>
  ),
  ticket: (
    <>
      <path d="M8 16 36 5l5 13-28 11Z" fill="#BAE6FD" />
      <path d="M3 21h34v6a3.5 3.5 0 0 0 0 7v7H3v-7a3.5 3.5 0 0 0 0-7Z" fill="#FFC857" />
      <path d="M27 23v16" fill="none" strokeWidth="1.8" strokeDasharray="3 3" />
      <path d="M9 28h12M9 34h8" strokeWidth="2" />
    </>
  ),
  breakfast: (
    <>
      <ellipse cx="22" cy="27" rx="20" ry="14" fill="#FFFFFF" />
      <path d="M8 27c-1-8 7-6 9-9 5-5 11 0 12 4 7 1 6 10-1 11-7 4-19 3-20-6Z" fill="#FFF8E6" />
      <circle cx="19" cy="26" r="5" fill="#FFC857" />
      <path d="M31 17c5 2 7 7 6 12" fill="none" stroke="#36B9A0" strokeWidth="3" />
    </>
  ),
  tap: (
    <>
      <path d="M2 12h20c9 0 13 4 13 12h-9c0-3-1-4-4-4H2Z" fill="#7B8CA0" />
      <path d="M15 12V6M9 5h12" strokeWidth="3" />
      <path d="M30 28c5 6 6 14 0 14s-5-8 0-14Z" fill="#009FE3" />
      <path d="M2 9v14" strokeWidth="3" />
    </>
  ),
  bus: (
    <>
      <path d="M2 9c0-3 2-4 4-4h31c4 0 5 5 5 10v21H2Z" fill="#FFC857" />
      <path d="M6 11h8v9H6ZM17 11h8v9h-8ZM28 11h10l1 9H28Z" fill="#BAE6FD" />
      <path d="M2 26h40" strokeWidth="2" />
      <circle cx="12" cy="37" r="5" fill="#4A5B70" />
      <circle cx="32" cy="37" r="5" fill="#4A5B70" />
    </>
  ),
  cake: (
    <>
      <path d="M5 24h34v17H5Z" fill="#FFC4BF" />
      <path d="M5 24c0-6 34-6 34 0v5c-3 4-6 0-8 0s-4 5-8 2-6 1-9 0-6 1-9-2Z" fill="#FFFFFF" />
      <path d="M14 20v-9M22 19V9M30 20v-9" stroke="#6758E8" strokeWidth="3" />
      <path d="M14 8c-2-3 0-4 0-5 0 1 2 2 0 5ZM22 6c-2-3 0-4 0-5 0 1 2 2 0 5ZM30 8c-2-3 0-4 0-5 0 1 2 2 0 5Z" fill="#F59E0B" />
    </>
  ),
  lamp: (
    <>
      <path d="M12 43V9c0-7 16-7 18 1" fill="none" strokeWidth="4" />
      <path d="M22 11h17l-3 8H25Z" fill="#7B8CA0" />
      <path d="M25 19h11c0 7-11 7-11 0Z" fill="#DCE5EE" />
      <path d="M5 40h14v4H5Z" fill="#4A5B70" />
      <path d="M26 30l9 9M35 30l-9 9" stroke="#C23B32" strokeWidth="2.8" />
    </>
  ),
  mountain: (
    <>
      <path d="M1 42 21 6l22 36Z" fill="#0F766E" />
      <path d="M21 6l8 13-5 4-4-5-5 4-2-2Z" fill="#FFFFFF" />
      <path d="M20 5c-4-3 2-5 6-3 6-3 11 2 5 4-5 1-8 1-11-1Z" fill="#DCE5EE" />
    </>
  ),
};

/** What became of it, right of the thing. */
const SERVED = <Person seed={3} x={72} y={43} size={1.45}>{ARMS_UP}</Person>;

const MISHAP_ART: Readonly<Record<Mishap, ReactNode>> = {
  unannounced: (
    <>
      <g transform="translate(58 43) scale(.95)">{HEN}</g>
      <g transform="translate(84 43) rotate(12)"><Person seed={2} x={0} y={0} size={1.25} mood="sad">{ARMS_UP}</Person></g>
    </>
  ),
  guessed: (
    <>
      <path d="M58 20l14-7 14 7-14 7Z" fill="#FFFFFF" />
      <path d="M58 20l14 7v16l-14-7Z" fill="#EBF8FE" />
      <path d="M86 20l-14 7v16l14-7Z" fill="#BAE6FD" />
      <path d="M72 20h.1M62 27h.1M68 36h.1M65 31.5h.1M76 31h.1M82 33h.1" strokeWidth="3.4" />
    </>
  ),
  paperwork: (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${52 + (i % 2) * 2} ${40 - i * 6}h26v-6H${52 + (i % 2) * 2}Z`} fill={i % 2 ? "#BAE6FD" : "#FFFFFF"} />
      ))}
      <Person seed={7} x={88} y={43} size={1.15} mood="sad">{SWEAT}</Person>
    </>
  ),
  outdated: (
    <>
      <path d="M56 10h30v32H56Z" fill="#EAD9AE" />
      <path d="M61 17h20M61 23h20M61 29h13" stroke="#9A6000" />
      <path d="M86 10c-8 0-14 5-15 13M86 16c-5 0-9 3-10 8M86 10 71 26M86 10l-7 17" fill="none" stroke="#7B8CA0" />
      <circle cx="71" cy="36" r="2.6" fill="#0E1A2B" />
      <path d="M71 26v7M67 34l-3-2M67 37l-3 2M75 34l3-2M75 37l3 2" fill="none" />
    </>
  ),
  counting: (
    <>
      <circle cx="62" cy="17" r="11" fill="#FFFFFF" />
      <path d="M62 10v7l5 4" fill="none" strokeWidth="2" />
      <Person seed={6} x={84} y={43} size={1.35} mood="sad">{SWEAT}</Person>
    </>
  ),
};

function ItemsScene({ items, decisions, onDecide }: {
  readonly items: readonly Item[];
  readonly decisions: Decisions;
  readonly onDecide: (decisions: Decisions) => void;
}) {
  return (
    <ul className="l81-items">
      {items.map(({ art, name, text }, at) => (
        <li key={name}>
          <Art box="0 0 44 46">{ITEM_ART[art]}</Art>
          <p>
            <strong>{name}</strong> {text}
          </p>
          <div role="group" aria-label={name}>
            {ROUTES.map((route) => (
              <button
                key={route}
                type="button"
                className="l81-button"
                aria-pressed={decisions[at] === route}
                onClick={() => onDecide(decisions.map((one, i) => (i !== at ? one : one === route ? null : route)))}
              >
                {ROUTE_NAMES[route]}
              </button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The counter of BPS, with every plan that was sent there. What did not have to come lies on top. */
function CounterScene({ results }: { readonly results: readonly ItemResult[] }) {
  const sent = results.filter(({ yours }) => yours === "romantik");
  const needless = sent.filter(({ mishap }) => mishap !== null);
  const needed = sent.filter(({ mishap }) => mishap === null);
  const forms = (row: readonly ItemResult[], onTop: boolean) =>
    row.map(({ item: { art, name } }, i) => (
      <g key={name} className="l81-arrives" style={{ animationDelay: `${150 + (onTop ? needed.length + i : i) * 130}ms` }}>
        <g
          transform={
            onTop
              ? `translate(${134 + (i - (row.length - 1) / 2) * 42} 92) rotate(${i % 2 ? 7 : -8}) scale(1.25)`
              : `translate(${130 + (i - (row.length - 1) / 2) * 42} 98)`
          }
        >
          <path d="M-17-23h34v46h-34Z" fill="#FFFFFF" />
          <path d="M-17-23h34v6h-34Z" fill="#009FE3" />
          <g transform="translate(-13 -13) scale(.6)">{ITEM_ART[art]}</g>
          <path d="M-12 18h24" stroke="#7B8CA0" strokeWidth="1.6" />
        </g>
      </g>
    ));
  return (
    <Art box="0 0 260 132">
      <path d="M44 2h172v18H44Z" fill="#0073A8" />
      <text x="130" y="15.5" textAnchor="middle" fill="#FFFFFF" stroke="none" fontSize="13" fontWeight="700">BPS</text>
      <Person seed={7} x={130} y={88} size={2.2} mood={needless.length > 0 || sent.length === 0 ? "sad" : "glad"}>
        {needless.length > 0 ? SWEAT : null}
      </Person>
      <path d="M14 84h232l10 10H4Z" fill="#F0C48A" />
      <path d="M4 94h252v34H4Z" fill="#D9A05B" />
      {sent.length === 0 ? <g className="l81-arrives"><g transform="translate(190 86) scale(1.3)">{HEN}</g></g> : null}
      {forms(needed, false)}
      {forms(needless, true)}
    </Art>
  );
}

function ItemsView({ results, wrong }: { readonly results: readonly ItemResult[]; readonly wrong: boolean }) {
  return (
    <>
      <div className={`l81-visit ${wrong ? "l81-here" : ""}`}>
        <CounterScene results={results} />
      </div>
      <ul className="l81-outcomes">
        {results.map(({ item: { art, name, fits, acts }, yours, mishap }) => (
          <li key={name} className={mishap ? "l81-outcome--wrong" : "l81-outcome--right"}>
            <Art box="0 0 98 46">
              {ITEM_ART[art]}
              {mishap ? MISHAP_ART[mishap] : SERVED}
            </Art>
            <div>
              <h2>{name}</h2>
              <p>{acts[yours]}</p>
              <dl>
                <dt>Pilihanmu</dt>
                <dd>{ROUTE_NAMES[yours]}</dd>
                {mishap ? (
                  <>
                    <dt>Yang pas</dt>
                    <dd>{ROUTE_NAMES[fits]}</dd>
                  </>
                ) : null}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Summary ---------- */

/** A plan goes to BPS, a note comes back, and somebody opens the door. */
function SummaryArt() {
  return (
    <svg
      className="l81-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Rancangan survei dikirim ke BPS, catatannya kembali, lalu petugas menanyai warga."
    >
      <g {...INK}>
        <g transform="translate(16 40) scale(2.3)">{JOB_ART.fix}</g>
        <path d="M128 78h34m-10-9 11 9-11 9M162 112h-34m10-9-11 9 11 9" fill="none" strokeWidth="3.2" />
        <path d="M184 146V72h84v74Z" fill="#FFFFFF" />
        <path d="M176 72 226 40l50 32Z" fill="#0073A8" />
        <path d="M196 146V82M214 146V82M238 146V82M256 146V82" strokeWidth="7" stroke="#BAE6FD" />
        <circle cx="226" cy="108" r="17" fill="#36B9A0" />
        <path d="M217 108l7 7 12-14" fill="none" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M292 96h28m-10-9 11 9-11 9" fill="none" strokeWidth="3.2" />
        <Person seed={2} x={348} y={146} size={2.7}>{CLIPBOARD}</Person>
        <Person seed={4} x={412} y={146} size={2.7} />
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** How long a week takes, in milliseconds. */
const WEEK_PACE = 1100;

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly choices: Choices;
  readonly weeks: Weeks;
  /** The week that is shown while the plan runs. */
  readonly week: number;
  readonly decisions: Decisions;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  choices: NO_CHOICES,
  weeks: NO_WEEKS,
  week: 0,
  decisions: NO_DECISIONS,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_81_TOTAL_STEPS }, () => newWork(0));

export function Langkah81({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-8-1", LESSON_81_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(8, 1)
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

  // The weeks of the second screen run one after another, up to the first trouble
  const jobs = works[1].weeks.filter((job) => job !== null);
  const run = runWeeks(jobs);
  const running = step === 1 && works[1].sent && works[1].week < run.last;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setWorks((now) => now.map((one, i) => (i === 1 ? { ...one, week: one.week + 1 } : one))),
      WEEK_PACE
    );
    return () => clearInterval(timer);
  }, [running]);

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
  const judge = (outcome: Outcome | null, retryLabel: string, retry: Partial<Work>, right: IlaDockFeedback) => {
    if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = () => changeAndLook(retry);
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const current = planCaseOf(round);
    const { choices } = work;
    const chosen = choices.filter((one) => one !== null);
    instruction = {
      task: "Putuskan tiga rencana survei kantormu.",
      how: "Di bawahnya ada rencana kantor lain. Ketuk satu rencanamu, lalu pilih: jalan terus, atau bergabung dengan satu kantor lain.",
    };
    if (sent) {
      const result = visitResult(current, chosen);
      hint = {
        explain: "Bandingkan empat kolomnya dengan baris kantormu, jangan judulnya. Kata di “Soal apa” boleh beda, asal maksudnya sama. Kalau satu kolom saja tidak cocok, jawabannya tidak bisa kamu pakai.",
        ask: "Untuk rencana ini, adakah kantor yang keempat kolomnya cocok?",
      };
      judge(result.kind === "together" ? null : result, "Putuskan yang lain", newWork(round + 1), {
        kind: "right",
        label: result.label,
        whyText: result.why,
        term: { lead: "Tujuan, orang, tempat, dan waktunya sama. Itu namanya", name: "Duplikasi" },
      });
      screen = (
        <section className="ila-card l81-stage" aria-label="Yang terjadi dengan rencanamu">
          <VisitView result={result} />
        </section>
      );
    } else {
      primaryLabel = "Jalankan ketiganya";
      primaryDisabled = chosen.length < choices.length;
      screen = (
        <section className="ila-card l81-stage" aria-label="Tiga rencanamu dan lima rencana kantor lain">
          <PlansScene key={round} current={current} choices={choices} onChoose={(next) => change({ choices: next })} />
        </section>
      );
    }
  } else if (step === 1) {
    const { desk, note } = jobCaseOf(round);
    const { weeks, week } = work;
    instruction = {
      task: "Atur enam pekerjaan untuk enam minggu.",
      how: "Ketuk satu pekerjaan, atau geser ke minggunya. Yang sudah ditaruh boleh diambil lagi.",
    };
    if (sent) {
      if (running) {
        primaryLabel = "Sedang berjalan";
        primaryDisabled = true;
      } else {
        // The order stays, because the learner repairs their own plan; the desk and the note of BPS are new
        hint = {
          explain: "Kebanyakan pekerjaan butuh hasil dari pekerjaan lain. BPS juga bisa mengubah pertanyaanmu, dan semua yang sudah memakai pertanyaan lama jadi sia-sia. Telusuri lagi dari “Minggu 1”.",
          ask: "Untuk tiap pekerjaan, apa yang harus sudah selesai lebih dulu?",
        };
        judge(runOutcome(run, note), "Atur ulang", { round: round + 1, week: 0, sent: false }, {
          kind: "right",
          label: "300 kuesioner terpakai semua.",
          whyText: "Catatan BPS datang sebelum ada yang dicetak, dan nomor rekomendasinya ada di setiap kuesioner.",
          term: {
            lead: "Lewat aplikasi ini BPS memeriksa rancangan sebelum dijalankan. Namanya",
            name: "ROMANTIK",
            note: "Singkatan dari Rekomendasi Kegiatan Statistik.",
          },
        });
      }
      screen = (
        <section className="ila-card l81-stage" aria-label="Rencanamu berjalan">
          <RunScene jobs={jobs} week={week} trouble={running ? null : run.trouble} note={note} />
        </section>
      );
    } else {
      primaryLabel = "Jalankan";
      primaryDisabled = jobs.length < weeks.length;
      screen = (
        <section className="ila-card l81-stage" aria-label="Enam pekerjaan">
          <PlanningScene desk={desk} weeks={weeks} onChange={(next) => change({ weeks: next })} />
        </section>
      );
    }
  } else {
    const items = itemCaseOf(round);
    const { decisions } = work;
    const decided = decisions.filter((one) => one !== null);
    if (!sent) {
      instruction = {
        task: "Putuskan enam rencana di mejamu.",
        how: "Pilih satu jalan untuk tiap rencana. Keenamnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keenamnya";
      primaryDisabled = decided.length < decisions.length;
      screen = (
        <section className="ila-card l81-stage" aria-label="Enam rencana">
          <ItemsScene key={round} items={items} decisions={decisions} onDecide={(next) => change({ decisions: next })} />
        </section>
      );
    } else {
      const results = itemResults(items, decided);
      const outcome = itemsOutcome(results);
      if (outcome) {
        hint = {
          explain: "Nama rencana bisa menipu, jadi baca kalimatnya. Angka yang sudah terbit tidak perlu dicari lagi. Yang diperiksa BPS itu survei: menanyai sebagian orang untuk tahu keadaan semuanya.",
          ask: "Sudah terbitkah angkanya, dan kalau belum, apakah rencana ini survei?",
        };
        feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
        primaryLabel = "Putuskan yang lain";
        onPrimary = () => changeAndLook(newWork(round + 1));
      } else {
        feedback = {
          kind: "right",
          label: "Di meja BPS cuma ada yang perlu dibaca BPS.",
          whyText: "Yang kamu ajukan itu survei: menanyai sebagian orang untuk tahu keadaan semuanya. Itu perlu rekomendasi, juga kalau hasilnya cuma untuk kantormu. Merekap laporan yang sudah masuk (Kompromin) tidak perlu.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = (
        <section className="ila-card l81-stage" aria-label="Yang terjadi dengan enam rencana">
          <ItemsView results={results} wrong={outcome !== null} />
        </section>
      );
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="8.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_81_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan keenam rencanamu."}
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
          conceptTitle="ROMANTIK"
          visual={<SummaryArt />}
          ruleText="Cek dulu apakah kantor lain merencanakan survei yang sama. Lalu beri tahu BPS sebelum kuesioner dicetak, ikuti catatannya, dan serahkan hasilnya."
          conceptNote={
            <>
              Sesudah kamu kirim, walidata mengecek apakah ada yang sama, lalu BPS memeriksa rancangannya. Ini berlaku untuk semua survei kantormu,
              juga yang hasilnya cuma dipakai sendiri. <strong>ROMANTIK</strong> berisi rencana sebelum mulai. <strong>Metadata</strong> melaporkan kegiatannya dari awal sampai akhir.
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
