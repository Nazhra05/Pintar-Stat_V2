"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import {
  ASK_FOR_NOTES,
  EMPTY_REPLY,
  FIRST_ROPE,
  LAST_ROPE,
  LESSON_52_TOTAL_STEPS,
  START_ROPES,
  TOPIC_WISHES,
  ageToPlace,
  beltCaseOf,
  beltItems,
  beltOutcome,
  boxesFor,
  floatsNeededAt,
  groupsOf,
  guestCaseOf,
  isReplied,
  moveRope,
  openSpring,
  orderOutcome,
  placeToRope,
  poolsCaseOf,
  rangeWords,
  readWhole,
  requestResult,
  requestsMissed,
  requestsOf,
  yearWords,
  type AgeGroup,
  type BeltCase,
  type BoxLabel,
  type GuestCase,
  type ItemId,
  type Outcome,
  type PlaceTable,
  type PoolsCase,
  type Reply,
  type Request,
  type RequestPicture,
  type RequestResult,
  type Ropes,
  type Topic,
} from "@/domain/learning/kelas-5-2";
import "./langkah-5-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- People, on 40 by 56 ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C98F62"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

type Holding = "float" | "ticket" | "coin" | "helmet";

function sizeOf(age: number): number {
  if (age < 2) return 0.58;
  if (age < 5) return 0.66;
  if (age < 10) return 0.76;
  return age < 15 ? 0.88 : 1;
}

function DuckFloat() {
  return (
    <>
      <circle cx="32" cy="38" r="5" fill="#FFC857" />
      <path d="M36.4 36.6l3.6 1.8-4 1.6Z" fill="#F97316" />
      <circle cx="33" cy="37" r=".7" fill="#0E1A2B" />
    </>
  );
}

const HOLDINGS: Readonly<Record<Exclude<Holding, "float">, ReactNode>> = {
  ticket: (
    <>
      <path d="M25 37l13-3 2 8-13 3Z" fill="#FFC857" />
      <path d="M29.5 36.4l1.8 7.6" strokeDasharray="1.6 1.8" />
    </>
  ),
  coin: <circle cx="33" cy="41" r="4.6" fill="#F59E0B" />,
  helmet: (
    <>
      <path d="M8.6 17.6a11.4 11.4 0 0 1 22.8 0Z" fill="#009FE3" />
      <path d="M15 8v9M20 6.4v10.8M25 8v9" stroke="#0073A8" strokeWidth="2" />
    </>
  ),
};

/** Drawn within an svg of its own or within a larger picture. */
function PersonShape({
  age,
  look,
  holding,
  sad = false,
}: {
  readonly age: number;
  readonly look: number;
  readonly holding?: Holding;
  readonly sad?: boolean;
}) {
  const shirt = SHIRTS[look % SHIRTS.length];
  const hair = age >= 55 ? "#DCE5EE" : look % 3 === 0 ? "#4A3426" : "#0E1A2B";
  // Small children wear no headscarf and no cap
  const style = age < 5 ? ["bob", "short"][look % 2] : ["scarf", "short", "cap", "bob"][look % 4];
  return (
    <g transform={`translate(20 55) scale(${sizeOf(age)}) translate(-20 -55)`}>
      {style === "bob" ? <path d="M8.6 29V17a11.4 11.4 0 0 1 22.8 0v12Z" fill={hair} /> : null}
      <path d="M9 54V38a11 11 0 0 1 22 0v16Z" fill={shirt} />
      {style === "scarf" ? (
        <path d="M9 35C6.6 14 11 7 20 7s13.4 7 11 28c-6 4-16 4-22 0Z" fill={SHIRTS[(look + 2) % SHIRTS.length]} />
      ) : null}
      <circle cx="20" cy="19.5" r={style === "scarf" ? 7.4 : 9.4} fill={SKINS[look % SKINS.length]} />
      {style === "short" ? <path d="M10.4 19C8.6 4.6 31.4 4.6 29.6 19c-3-1.6-5-4-6-6.4-3 3-8 5-13.2 6.4Z" fill={hair} /> : null}
      {style === "bob" ? <path d="M10.6 18c4 0 8.4-2 9.4-4.6 1 2.6 5.4 4.6 9.4 4.6-.6-11-18.2-11-18.8 0Z" fill={hair} /> : null}
      {style === "cap" ? <path d="M11 14.6V8c6-2.6 12-2.6 18 0v6.6c-6-2-12-2-18 0Z" fill="#0E1A2B" /> : null}
      <g strokeWidth="1.2">
        <circle cx="17" cy="20" r=".8" fill="#0E1A2B" />
        <circle cx="23" cy="20" r=".8" fill="#0E1A2B" />
        <path d={sad ? "M17.4 25q2.6-2.4 5.2 0" : "M17.4 23.4q2.6 2.4 5.2 0"} fill="none" />
      </g>
      {holding === "float" ? (
        <>
          <ellipse cx="20" cy="45" rx="15.5" ry="6.6" fill="#FFC857" />
          <path d="M10.4 43.6c2-3 17.2-3 19.2 0-3 2.6-16.2 2.6-19.2 0Z" fill={shirt} />
          <DuckFloat />
        </>
      ) : null}
      {holding && holding !== "float" ? HOLDINGS[holding] : null}
    </g>
  );
}

function Person(props: { readonly age: number; readonly look: number; readonly holding?: Holding; readonly sad?: boolean }) {
  return (
    <svg className="l52-person" viewBox="0 0 40 56" aria-hidden="true">
      <g {...INK}>
        <PersonShape {...props} />
      </g>
    </svg>
  );
}

function FloatAlone() {
  return (
    <svg className="l52-float" viewBox="2 30 40 24" aria-hidden="true">
      <g {...INK}>
        <ellipse cx="20" cy="45" rx="15.5" ry="6.6" fill="#FFC857" />
        <ellipse cx="20" cy="43.6" rx="9" ry="2.8" fill="#FFF8E6" />
        <DuckFloat />
      </g>
    </svg>
  );
}

/* ---------- The donated things, on 40 by 40 ---------- */

const SHIRT = "M13 6 4 12l4 8 4-2.4V35h16V17.6l4 2.4 4-8-9-6c-2 4-12 4-14 0Z";
const BOOK = "M7 7h22l4 3v25H11l-4-3Z";

const ITEM_ART: Readonly<Record<ItemId, ReactNode>> = {
  "child-shirt": (
    <g transform="translate(6.6 11) scale(.67)">
      <path d={SHIRT} fill="#FF7970" strokeWidth="2.1" />
      <circle cx="20" cy="23" r="4" fill="#FFC857" strokeWidth="2" />
    </g>
  ),
  "adult-shirt": (
    <>
      <path d={SHIRT} fill="#009FE3" />
      <path d="M20 10v25M20 16h.1M20 22h.1M20 28h.1" fill="none" />
    </>
  ),
  rice: (
    <>
      <path d="M11 13c-5 7-6 17-2 22h22c4-5 3-15-2-22Z" fill="#FFF8E6" />
      <path d="M11 13l3-7h12l3 7Z" fill="#F0C48A" />
      <path d="M15 24l2-2M20 28l2-2M24 22l2-2M16 31l2-2" stroke="#D9A05B" strokeWidth="2" />
    </>
  ),
  noodles: (
    <>
      <path d="M6 9h28v23H6Z" fill="#E5484D" />
      <path d="M10 18c3-4 5 4 8 0s5 4 8 0 3 0 4 0M10 25c3-4 5 4 8 0s5 4 8 0 3 0 4 0" fill="none" stroke="#FFC857" strokeWidth="2.4" />
    </>
  ),
  porridge: (
    <>
      <path d="M28 16 35 5" strokeWidth="3" />
      <path d="M5 20h30c0 9-6 14-15 14S5 29 5 20Z" fill="#62D3E8" />
      <ellipse cx="20" cy="20" rx="15" ry="4.6" fill="#FFF8E6" />
      <circle cx="16" cy="28" r=".8" fill="#0E1A2B" />
      <circle cx="24" cy="28" r=".8" fill="#0E1A2B" />
      <path d="M18 30q2 1.6 4 0" fill="none" />
    </>
  ),
  "story-book": (
    <>
      <path d={BOOK} fill="#6758E8" />
      <path d="M20 13l2 4.4 4.6.4-3.5 3 1.1 4.6-4.2-2.4-4.2 2.4 1.1-4.6-3.5-3 4.6-.4Z" fill="#FFC857" />
    </>
  ),
  "cook-book": (
    <>
      <path d={BOOK} fill="#36B9A0" />
      <path d="M14 18h12v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4ZM26 20h3M17 14v-2M21 14v-2" fill="#FFFFFF" />
    </>
  ),
  pan: (
    <>
      <path d="M27 20h11" strokeWidth="3.6" />
      <path d="M5 16h23v12a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5Z" fill="#B8C6D6" />
      <path d="M4 16c2-6 23-6 25 0Z" fill="#7B8CA0" />
      <circle cx="16.5" cy="9.6" r="1.8" fill="#0E1A2B" />
    </>
  ),
  ball: (
    <>
      <circle cx="20" cy="21" r="14" fill="#FFFFFF" />
      <path d="M20 7c-7 8-7 20 0 28 7-8 7-20 0-28Z" fill="#FF7970" />
      <path d="M6 21c4-3 9-4 14-4s10 1 14 4" fill="none" />
    </>
  ),
  doll: (
    <>
      <circle cx="12" cy="8" r="4" fill="#B9803F" />
      <circle cx="28" cy="8" r="4" fill="#B9803F" />
      <ellipse cx="20" cy="29" rx="10" ry="8.6" fill="#D9A05B" />
      <circle cx="20" cy="14" r="9.6" fill="#D9A05B" />
      <ellipse cx="20" cy="17" rx="4" ry="3" fill="#FFF8E6" />
      <path d="M16.6 12h.1M23.4 12h.1M20 16h.1" strokeWidth="2.4" />
    </>
  ),
  pencil: (
    <>
      <path d="M8 26 26 8l6 6-18 18-8 2Z" fill="#FFC857" />
      <path d="M26 8l3-3 6 6-3 3Z" fill="#FF7970" />
      <path d="M6 34l1-4 3 3Z" fill="#0E1A2B" />
    </>
  ),
  "school-bag": (
    <>
      <path d="M14 9c0-6 12-6 12 0" fill="none" strokeWidth="2.6" />
      <path d="M8 16a8 8 0 0 1 8-8h8a8 8 0 0 1 8 8v19H8Z" fill="#E5484D" />
      <path d="M12 22h16v10H12Z" fill="#FFC857" />
      <path d="M20 22v4" />
    </>
  ),
  "school-shoes": (
    <>
      <path d="M5 14h10l5 7c5 2 13 1 15 7v2H5Z" fill="#0E1A2B" />
      <path d="M4 30h32v4H4Z" fill="#FFFFFF" />
      <path d="M15 20l4-2M18 23l4-2" stroke="#FFFFFF" />
    </>
  ),
  "rain-boots": (
    <>
      <path d="M10 5h12v18c3 2 12 1 12 9H10Z" fill="#FFC857" />
      <path d="M10 5h12v5H10Z" fill="#F59E0B" />
      <path d="M9 32h26v3H9Z" fill="#0E1A2B" />
    </>
  ),
  blanket: (
    <>
      <path d="M5 26h30v8H5Z" fill="#6758E8" />
      <path d="M5 18h30v8H5Z" fill="#C7C0FA" />
      <path d="M5 18l5-7h30l-5 7Z" fill="#8F83F2" transform="translate(-2)" />
      <path d="M5 30h30M5 22h30" stroke="#4C3EC4" strokeDasharray="3 3" />
    </>
  ),
  pillow: (
    <>
      <path d="M5 12c10 3 20 3 30 0-3 6-3 11 0 18-10-3-20-3-30 0 3-7 3-12 0-18Z" fill="#EBF8FE" />
      <path d="M14 19c4 2 8 2 12 0" fill="none" stroke="#009FE3" />
    </>
  ),
  towel: (
    <>
      <path d="M10 5h20v28H10Z" fill="#36B9A0" />
      <path d="M10 10h20M10 14h20M10 26h20" stroke="#FFFFFF" strokeWidth="2.4" />
      <path d="M12 33v4M17 33v4M23 33v4M28 33v4" />
    </>
  ),
  soap: (
    <>
      <path d="M6 24a6 6 0 0 1 6-6h16a6 6 0 0 1 0 14H12a6 6 0 0 1-6-8Z" fill="#FFC4BF" />
      <circle cx="13" cy="11" r="4" fill="#EBF8FE" />
      <circle cx="22" cy="8" r="2.8" fill="#EBF8FE" />
      <circle cx="28" cy="13" r="2" fill="#EBF8FE" />
    </>
  ),
  plate: (
    <>
      <ellipse cx="20" cy="22" rx="16.5" ry="11" fill="#FFFFFF" />
      <ellipse cx="20" cy="21" rx="9.6" ry="6" fill="#BAE6FD" />
    </>
  ),
};

function Item({ id }: { readonly id: ItemId }) {
  return (
    <svg className="l52-item" viewBox="0 0 40 40" aria-hidden="true">
      <g {...INK}>{ITEM_ART[id]}</g>
    </svg>
  );
}

/* ---------- Schools and the pictures of screen 4 ---------- */

type SchoolState = "damaged" | "repaired" | "bare" | "flag";

/** On 40 by 56, like a person. */
function SchoolShape({ state }: { readonly state: SchoolState }) {
  return (
    <>
      <path d="M3 32 20 40v14L3 46Z" fill="#FFFFFF" />
      <path d="M37 32 20 40v14l17-8Z" fill="#EEF3F8" />
      <path d="M26 42l5-2.4v7.6L26 49.6Z" fill="#7B8CA0" />
      <path d="M7 37l4 2v5l-4-2ZM13 40l4 2v5l-4-2Z" fill="#BAE6FD" />
      <path d="M1 31 20 21l19 10-19 10Z" fill={state === "damaged" ? "#B8C6D6" : "#FF7970"} />
      {state === "damaged" ? <path d="M14 30l6-4 3 3 5-1-4 5-5 1-1-3Z" fill="#0E1A2B" /> : null}
      {state === "repaired" ? <path d="M30 54 24 28M35 52 29 26M28.6 46l5-2M27 39l5-2M25.6 32l5-2" stroke="#D9A05B" strokeWidth="2" /> : null}
      {state === "flag" ? (
        <>
          <path d="M20 30V4" strokeWidth="1.8" />
          <path d="M20 4h14v5H20Z" fill="#E5484D" />
          <path d="M20 9h14v5H20Z" fill="#FFFFFF" />
        </>
      ) : null}
    </>
  );
}

function ThingShape({ topic, served, i }: { readonly topic: Topic; readonly served: boolean; readonly i: number }) {
  if (topic === "helmets") return <PersonShape age={[8, 11, 6, 3, 7][i]} look={i + 1} holding={served ? "helmet" : undefined} sad={!served} />;
  if (topic === "flags") return <SchoolShape state={served ? "flag" : "bare"} />;
  return <SchoolShape state={served ? "repaired" : "damaged"} />;
}

/** What is left over: helmets, flags, or ladders without work. */
const LEFTOVERS: Readonly<Record<Topic, ReactNode>> = {
  helmets: <path d="M0 12a10 10 0 0 1 20 0Z" fill="#009FE3" />,
  flags: (
    <>
      <path d="M0 0h16v5H0Z" fill="#E5484D" />
      <path d="M0 5h16v5H0Z" fill="#FFFFFF" />
    </>
  ),
  repairs: <path d="M0 12 14 0M5 14 19 2M4 9l5 3M9 4.6l5 3" fill="none" stroke="#D9A05B" strokeWidth="2.4" />,
};

const CLOCK = (
  <>
    <circle cx="16" cy="16" r="13" fill="#FFFFFF" />
    <path d="M16 8v8l6 4" fill="none" strokeWidth="2.2" />
  </>
);

/** Three of them, with or without what they were promised. */
function RequestArt({ topic, picture }: { readonly topic: Topic; readonly picture: RequestPicture }) {
  const served = { enough: 3, short: 2, over: 3, late: 0, queue: 0 }[picture];
  const things = picture === "queue" ? 5 : 3;
  return (
    <svg className="l52-request-art" viewBox="0 0 200 58" aria-hidden="true">
      <g {...INK}>
        {Array.from({ length: things }, (_, i) => (
          <g key={i} transform={`translate(${i * 39} 0)`}>
            <ThingShape topic={topic} served={i < served} i={i} />
          </g>
        ))}
        {picture === "over"
          ? [[128, 40], [152, 40], [176, 40], [140, 25], [164, 25]].map(([x, y]) => (
              <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
                {LEFTOVERS[topic]}
              </g>
            ))
          : null}
        {picture === "late" ? <g transform="translate(136 16)">{CLOCK}</g> : null}
      </g>
    </svg>
  );
}

/* ---------- Screen 1: ropes across the hot spring ---------- */

const TICKS = [0, 5, 10, 30, 50, 60, 70, 80];
const ROPE_NAMES = ["Tali kiri", "Tali kanan"] as const;
/** The room one person needs on the line. */
const ELBOW_ROOM = 0.079;

/** Who would bump into a neighbour steps back a row. */
function lanesOf(ages: readonly number[]): readonly number[] {
  const last: number[] = [];
  return ages.map((age) => {
    const place = ageToPlace(age);
    const free = last.findIndex((taken) => place - taken >= ELBOW_ROOM);
    const lane = free < 0 ? last.length : free;
    last[lane] = place;
    return lane;
  });
}

function Rope({
  which,
  ropes,
  onMove,
}: {
  readonly which: 0 | 1;
  readonly ropes: Ropes;
  readonly onMove: (to: number) => void;
}) {
  const at = ropes[which];
  /** How far from the middle of the handle it was taken. */
  const grip = useRef(0);
  const lineOf = (handle: Element) => handle.closest(".l52-pool")!.getBoundingClientRect();

  const press = (event: KeyboardEvent) => {
    const steps: Partial<Record<string, number>> = {
      ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1,
      PageUp: at + 10, PageDown: at - 10, Home: FIRST_ROPE, End: LAST_ROPE,
    };
    const to = steps[event.key];
    if (to === undefined) return;
    event.preventDefault();
    onMove(to);
  };

  return (
    <div className={`l52-rope l52-rope--${which === 0 ? "top" : "bottom"}`} style={{ left: `${ageToPlace(at) * 100}%` }}>
      <div
        role="slider"
        tabIndex={0}
        className="l52-handle"
        aria-label={ROPE_NAMES[which]}
        aria-valuemin={which === 0 ? FIRST_ROPE : ropes[0] + 1}
        aria-valuemax={which === 0 ? ropes[1] - 1 : LAST_ROPE}
        aria-valuenow={at}
        aria-valuetext={`mulai umur ${at} tahun`}
        onKeyDown={press}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const line = lineOf(event.currentTarget);
          grip.current = event.clientX - (line.left + ageToPlace(at) * line.width);
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const line = lineOf(event.currentTarget);
          onMove(placeToRope((event.clientX - grip.current - line.left) / line.width));
        }}
        // A tap on the handle is not a tap on the water
        onClick={(event) => event.stopPropagation()}
      >
        {at}
      </div>
    </div>
  );
}

function SpringPool({
  ages,
  ropes,
  onChange,
}: {
  readonly ages: readonly number[];
  readonly ropes: Ropes;
  readonly onChange: (ropes: Ropes) => void;
}) {
  const lanes = lanesOf(ages);
  return (
    <>
      <div
        className="l52-pool"
        style={{ "--l52-lanes": Math.max(...lanes) + 1 } as CSSProperties}
        onClick={(event) => {
          const line = event.currentTarget.getBoundingClientRect();
          const place = (event.clientX - line.left) / line.width;
          const [left, right] = ropes.map((rope) => Math.abs(ageToPlace(rope) - place));
          onChange(moveRope(ropes, left <= right ? 0 : 1, placeToRope(place)));
        }}
      >
        <ul className="l52-guests" aria-label="Umur pengunjung">
          {ages.map((age, i) => (
            <li
              key={i}
              style={{ left: `${ageToPlace(age + 0.5) * 100}%`, "--l52-lane": lanes[i], zIndex: 9 - lanes[i] } as CSSProperties}
            >
              <Person age={age} look={i} />
              <span>{age}</span>
            </li>
          ))}
        </ul>
        <div className="l52-ticks" aria-hidden="true">
          {TICKS.map((age) => (
            <span key={age} style={{ left: `${ageToPlace(age) * 100}%` }}>
              {age}
            </span>
          ))}
        </div>
        {([0, 1] as const).map((which) => (
          <Rope key={which} which={which} ropes={ropes} onMove={(to) => onChange(moveRope(ropes, which, to))} />
        ))}
      </div>
      <div className="l52-steppers">
        {([0, 1] as const).map((which) => {
          const name = ROPE_NAMES[which].toLowerCase();
          return (
            <div key={which}>
              <button type="button" aria-label={`Geser ${name} ke kiri`} onClick={() => onChange(moveRope(ropes, which, ropes[which] - 1))}>
                −
              </button>
              <span>{ROPE_NAMES[which]}</span>
              <button type="button" aria-label={`Geser ${name} ke kanan`} onClick={() => onChange(moveRope(ropes, which, ropes[which] + 1))}>
                +
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

/** All that is left of the guests: three figures. */
function GuestBook({ groups }: { readonly groups: readonly AgeGroup[] }) {
  return (
    <ol className="l52-book" aria-label="Buku tamu">
      {groups.map((group, i) => (
        <li key={i}>
          <span>{yearWords(group)}</span>
          <strong>{group.count}</strong>
        </li>
      ))}
    </ol>
  );
}

const floatRule = (below: number) => `Pelampung untuk umur ${rangeWords({ from: 0, to: below - 1 })}`;
const ticketRule = (from: number) => `Gratis mulai umur ${from}`;

/** One of the two at the gate, with everybody who got something or should have got it. */
function Gate({
  title,
  wrong,
  guests,
}: {
  readonly title: string;
  readonly wrong: boolean;
  readonly guests: readonly { readonly age: number; readonly look: number; readonly holding?: Holding; readonly odd: boolean }[];
}) {
  return (
    <div className={`l52-gate ${wrong ? "l52-here" : ""}`}>
      <h2>{title}</h2>
      <ul>
        {guests.map(({ age, look, holding, odd }, i) => (
          <li key={look} className={odd ? "l52-odd" : ""} style={{ animationDelay: `${i * 60}ms` }}>
            <Person age={age} look={look} holding={holding} sad={odd && holding !== "float" && holding !== "ticket"} />
            <span>{age}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type SpringPhase = "arranging" | "saved" | "opened";

function SpringScene({
  current,
  ropes,
  phase,
  onChange,
}: {
  readonly current: GuestCase;
  readonly ropes: Ropes;
  readonly phase: SpringPhase;
  readonly onChange: (ropes: Ropes) => void;
}) {
  const { ages, floatBelow, freeFrom } = current;
  const book = <GuestBook groups={groupsOf(ages, ropes)} />;
  if (phase === "opened") {
    const { floats, floatsNeeded, tickets, ticketsNeeded } = openSpring(current, ropes);
    const guests = ages.map((age, look) => ({ age, look }));
    return (
      <>
        <Gate
          title={floatRule(floatBelow)}
          wrong={floats !== floatsNeeded}
          guests={guests.slice(0, Math.max(floats, floatsNeeded)).map((guest) => {
            const has = guest.look < floats;
            return { ...guest, holding: has ? "float" : undefined, odd: has !== guest.age < floatBelow };
          })}
        />
        <Gate
          title={ticketRule(freeFrom)}
          wrong={tickets !== ticketsNeeded}
          guests={guests.slice(ages.length - Math.max(tickets, ticketsNeeded)).map((guest) => {
            const has = guest.look >= ages.length - tickets;
            return { ...guest, holding: has ? "ticket" : "coin", odd: has !== guest.age >= freeFrom };
          })}
        />
        {book}
      </>
    );
  }
  return (
    <>
      {phase === "saved" ? (
        <Strip art={EMPTY_SPRING} title="Orangnya pulang, bukunya tinggal">
          Besok mereka datang lagi. Dua petugas menyiapkan pelampung dan karcis dari buku ini.
        </Strip>
      ) : null}
      <ul className="l52-board" aria-label="Papan di pintu kolam">
        <li>
          <FloatAlone />
          {floatRule(floatBelow)}
        </li>
        <li>
          <svg className="l52-float" viewBox="22 31 21 16" aria-hidden="true">
            <g {...INK}>{HOLDINGS.ticket}</g>
          </svg>
          {ticketRule(freeFrom)}
        </li>
      </ul>
      {phase === "arranging" ? <SpringPool ages={ages} ropes={ropes} onChange={onChange} /> : null}
      {book}
    </>
  );
}

/* ---------- Shared: a picture with what is going on ---------- */

const EMPTY_SPRING = (
  <>
    <path d="M2 58 52 32l50 26-50 27Z" fill="#B8C6D6" />
    <path d="M13 58 52 38l39 20-39 21Z" fill="#62D3E8" />
    <path d="M36 60l10-5M52 67l12-6M58 52l8-4" stroke="#FFFFFF" strokeWidth="2.4" />
    <path d="M36 34c-6-6 6-10 0-18M52 28c-6-6 6-10 0-18M68 34c-6-6 6-10 0-18" fill="none" stroke="#7B8CA0" strokeWidth="2.6" />
  </>
);

function Strip({ art, title, children }: { readonly art: ReactNode; readonly title: string; readonly children: ReactNode }) {
  return (
    <div className="l52-strip">
      <svg viewBox="0 0 104 94" aria-hidden="true">
        <g {...INK}>{art}</g>
      </svg>
      <div aria-live="polite">
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  );
}

/* ---------- Screen 2: three pools, one order ---------- */

const THREE_FLOATS = (
  <>
    {[[4, -6], [44, 14], [2, 32]].map(([x, y]) => (
      <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(1.3)`}>
        <g transform="translate(-2 -14)">
          <ellipse cx="20" cy="45" rx="15.5" ry="6.6" fill="#FFC857" />
          <ellipse cx="20" cy="43.6" rx="9" ry="2.8" fill="#FFF8E6" />
          <DuckFloat />
        </g>
      </g>
    ))}
  </>
);
/** More than this is told, not drawn. */
const MOST_FLOATS = 14;

function OrderScene({
  current,
  order,
  sent,
  framed,
  onChange,
}: {
  readonly current: PoolsCase;
  readonly order: string;
  readonly sent: boolean;
  /** The pool that the result card talks about. */
  readonly framed: number | undefined;
  readonly onChange: (order: string) => void;
}) {
  const [opened, setOpened] = useState<readonly string[]>([]);
  const { pools, floatBelow } = current;
  const children = pools.flatMap(({ ages }) => ages.filter((age) => age < floatBelow));
  const ordered = readWhole(order);
  const left = ordered - floatsNeededAt(current);
  return (
    <>
      {sent ? (
        <div className="l52-arrival" aria-live="polite">
          <div className="l52-water">
            {children.slice(0, ordered).map((age, i) => (
              <Person key={i} age={age} look={i} holding="float" />
            ))}
          </div>
          {left < 0 ? (
            <div className="l52-edge">
              {children.slice(ordered).map((age, i) => (
                <Person key={i} age={age} look={ordered + i} sad />
              ))}
            </div>
          ) : null}
          {left > 0 ? (
            <div className="l52-edge">
              {Array.from({ length: Math.min(left, MOST_FLOATS) }, (_, i) => (
                <FloatAlone key={i} />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <Strip art={THREE_FLOATS} title={`${floatRule(floatBelow)} tahun`}>
          Tiga kolam memesan bersama. Tiap kolam punya buku tamu sendiri.
        </Strip>
      )}
      {pools.map(({ name, ages, ropes }, i) => {
        const open = opened.includes(name);
        return (
          <section key={name} className={`l52-recap ${framed === i ? "l52-here" : ""}`} aria-label={name}>
            <h2>{name}</h2>
            <button
              type="button"
              className="l52-button"
              aria-label={`${open ? "Tutup" : "Minta"} catatan ${name}`}
              aria-expanded={open}
              onClick={() => setOpened(open ? opened.filter((one) => one !== name) : [...opened, name])}
            >
              {open ? "Tutup" : "Minta"} catatan
            </button>
            <ol>
              {groupsOf(ages, ropes).map((group) => (
                <li key={group.from} style={{ width: `${(ageToPlace(group.to === null ? 81 : group.to + 1) - ageToPlace(group.from)) * 100}%` }}>
                  <span>{rangeWords(group)}</span>
                  <strong>{group.count}</strong>
                </li>
              ))}
            </ol>
            {open ? <p>Umur satu per satu: {ages.join(", ")}</p> : null}
          </section>
        );
      })}
      <div className="l52-order">
        <label htmlFor="l52-order">Pelampung yang dipesan</label>
        <AmountInput id="l52-order" value={order} locked={sent} framed={sent && left !== 0} onChange={onChange} />
      </div>
    </>
  );
}

/* ---------- Screen 3: the conveyor ---------- */

/** Time between two things on the belt, in milliseconds. */
const BELT_PACE = 480;
type Boxes = readonly (BoxLabel | null)[];
const EMPTY_BOXES: Boxes = [null, null, null];

/** Tap it to put it on the next empty box, or drag it to one. On a box, a tap takes it back. */
function LabelTag({
  label,
  used,
  full,
  onTap,
  onHover,
  onDrop,
}: {
  readonly label: BoxLabel;
  readonly used: boolean;
  readonly full: boolean;
  readonly onTap: () => void;
  readonly onHover: (box: number | null) => void;
  readonly onDrop: (box: number | null) => void;
}) {
  const dragged = useRef(false);
  const boxAt = (event: Event, info: PanInfo) =>
    dropTargetAt((event.target as Element).closest(".l52-stage")?.querySelectorAll("[data-box]"), info);
  return (
    <motion.button
      type="button"
      className="l52-tag"
      aria-pressed={used}
      disabled={full && !used}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(boxAt(event, info))}
      onDragEnd={(event, info) => onDrop(boxAt(event, info))}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      {label.name}
    </motion.button>
  );
}

function BeltScene({
  current,
  boxes,
  running,
  done,
  onChange,
  onDone,
}: {
  readonly current: BeltCase;
  readonly boxes: Boxes;
  readonly running: boolean;
  readonly done: boolean;
  readonly onChange: (boxes: Boxes) => void;
  readonly onDone: () => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  const [counted, setCounted] = useState(0);
  const items = beltItems(current);
  const passed = done ? items.length : running ? counted : 0;
  const labels = boxes.flatMap((label) => (label ? [label] : []));

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => (counted < items.length ? setCounted(counted + 1) : onDone()), BELT_PACE);
    return () => clearTimeout(timer);
  }, [running, counted, items.length, onDone]);

  /** The things that have come by so far, for one box or for the floor. */
  const landed = (here: (fitting: readonly number[]) => boolean) =>
    items.slice(0, passed).flatMap(({ id }, i) => {
      const fitting = boxesFor(id, labels);
      return here(fitting) ? [{ id, i, twice: fitting.length > 1 }] : [];
    });
  const things = (list: ReturnType<typeof landed>) =>
    list.map(({ id, i, twice }) => (
      <span key={i} className={`l52-landed ${twice ? "l52-landed--twice" : ""}`}>
        <Item id={id} />
      </span>
    ));

  const put = (label: BoxLabel, box: number) =>
    onChange(boxes.map((one, i) => (i === box ? label : one === label ? null : one)));
  const takeBack = (label: BoxLabel) => onChange(boxes.map((one) => (one === label ? null : one)));
  const onFloor = landed((fitting) => fitting.length === 0);
  const still = !running && !done;

  return (
    <>
      <div className={`l52-belt ${running ? "l52-belt--running" : ""}`} aria-hidden="true">
        {/* The first one lies at the right end, and every one that passes moves the rest up by its own width */}
        <div style={{ transform: `translateX(${(passed / items.length) * 100}%)` }}>
          {items.map(({ id }, i) => (
            <Item key={i} id={id} />
          ))}
        </div>
      </div>
      <p className="l52-cargo">{current.kinds.map(({ name, count }) => `${count} ${name}`).join(", ")}</p>
      <div className="l52-boxes">
        {boxes.map((label, i) => {
          const inside = label ? landed((fitting) => fitting.includes(i)) : [];
          const name = !label
            ? `Kotak ${i + 1}, belum berlabel`
            : done
              ? `Kotak ${label.name}: ${inside.length} barang`
              : `Kotak ${i + 1}, ${label.name}. Lepas labelnya`;
          return (
            <button
              key={i}
              type="button"
              data-box={i}
              className={`l52-box ${over === i ? "l52-box--over" : ""}`}
              aria-label={name}
              disabled={!still || !label}
              onClick={() => label && takeBack(label)}
            >
              <span className="l52-inside">{things(inside)}</span>
              <span className={`l52-front ${label ? "l52-front--named" : ""}`}>{label?.name ?? "Taruh label"}</span>
              {done ? <strong>{inside.length}</strong> : null}
            </button>
          );
        })}
      </div>
      {still ? (
        <div className="l52-tags" role="group" aria-label="Label">
          {current.labels.map((label) => {
            const used = boxes.includes(label);
            return (
              <LabelTag
                key={label.name}
                label={label}
                used={used}
                full={labels.length === boxes.length}
                onTap={() => (used ? takeBack(label) : put(label, boxes.indexOf(null)))}
                onHover={setOver}
                onDrop={(box) => {
                  setOver(null);
                  if (box !== null) put(label, box);
                }}
              />
            );
          })}
        </div>
      ) : (
        <div className={`l52-floor ${done && onFloor.length > 0 ? "l52-here" : ""}`} role="img" aria-label={`Di lantai: ${onFloor.length} barang`}>
          {things(onFloor)}
        </div>
      )}
    </>
  );
}

/* ---------- Screen 4: three requests ---------- */

function CountTable({ table, unit }: { readonly table: PlaceTable; readonly unit: string }) {
  return (
    <table className="l52-table">
      <caption>{table.place}</caption>
      <tbody>
        {table.rows.map(({ label, count }) => (
          <tr key={label}>
            <th scope="row">
              {label}
              {unit}
            </th>
            <td>{count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function RequestsScene({
  requests,
  replies,
  onChange,
}: {
  readonly requests: readonly Request[];
  readonly replies: readonly Reply[];
  readonly onChange: (replies: readonly Reply[]) => void;
}) {
  return requests.map(({ topic, what, tables }, i) => {
    const { figure, notes } = replies[i];
    const reply = (next: Reply) => onChange(replies.map((one, j) => (j === i ? next : one)));
    return (
      <div key={topic} className="l52-request" role="group" aria-label={capital(what)}>
        <div className="l52-ask">
          <svg viewBox="0 0 40 56" aria-hidden="true">
            <g {...INK}>
              <ThingShape topic={topic} served i={0} />
            </g>
          </svg>
          <div>
            <h2>Berapa {what}?</h2>
            <p>{TOPIC_WISHES[topic]}</p>
          </div>
        </div>
        <div className="l52-tables">
          {tables.map((table) => (
            <CountTable key={table.place} table={table} unit={topic === "helmets" ? " tahun" : ""} />
          ))}
        </div>
        <div className="l52-reply">
          <AmountInput
            name={`Jumlah ${what}`}
            value={figure}
            locked={false}
            onChange={(next) => reply({ figure: next, notes: false })}
          />
          <span>atau</span>
          <button
            type="button"
            className="l52-button"
            aria-pressed={notes}
            onClick={() => reply({ figure: "", notes: !notes })}
          >
            {ASK_FOR_NOTES}
          </button>
        </div>
      </div>
    );
  });
}

function Results({ requests, results }: { readonly requests: readonly Request[]; readonly results: readonly RequestResult[] }) {
  return (
    <section className="ila-card" aria-label="Kabar dari tiga permintaan">
      <ul className="l52-outcomes">
        {results.map(({ right, picture, label, yours, real, why }, i) => (
          <li key={requests[i].topic} className={right ? "l52-outcome--right" : "l52-outcome--wrong"}>
            <RequestArt topic={requests[i].topic} picture={picture} />
            <h2>{label}</h2>
            {yours ? (
              <dl>
                <dt>Jawabanmu</dt>
                <dd>{yours}</dd>
                <dt>Yang pas</dt>
                <dd>{real}</dd>
              </dl>
            ) : null}
            {why ? <p>{why}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** Three books with the ropes at the same places, so that they add up to one. */
function SummaryArt() {
  const columns = [
    { x: 96, width: 88, words: "0-4", fill: "#BAE6FD", counts: [7, 10, 4] },
    { x: 184, width: 132, words: "5-59", fill: "#FFFFFF", counts: [6, 3, 5] },
    { x: 316, width: 112, words: "60 ke atas", fill: "#FFF8E6", counts: [1, 2, 3] },
  ];
  const rowAt = (i: number) => 34 + i * 40;
  return (
    <svg
      className="l52-summary-art"
      viewBox="0 0 440 214"
      role="img"
      aria-label="Tiga kolam memakai kelompok umur yang sama: 0-4, 5-59, dan 60 ke atas. Baris 0-4 berisi 7, 10, dan 4, bersama-sama 21."
    >
      {columns.map(({ x, width, words, fill, counts }) => (
        <g key={words}>
          {counts.map((count, i) => (
            <g key={i}>
              <rect x={x} y={rowAt(i)} width={width} height="32" fill={fill} {...INK} />
              <text x={x + width / 2} y={rowAt(i) + 23} fontSize="19" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
                {count}
              </text>
            </g>
          ))}
          <text x={x + width / 2} y="22" fontSize="16" fontWeight="600" textAnchor="middle" fill="#0E1A2B">
            {words}
          </text>
          <text x={x + width / 2} y="194" fontSize="28" fontWeight="700" textAnchor="middle" fill="#0073A8">
            {counts.reduce((sum, count) => sum + count, 0)}
          </text>
        </g>
      ))}
      {["Kolam A", "Kolam B", "Kolam C"].map((name, i) => (
        <text key={name} x="8" y={rowAt(i) + 22} fontSize="16" fontWeight="500" fill="#0E1A2B">
          {name}
        </text>
      ))}
      <text x="8" y="192" fontSize="16" fontWeight="700" fill="#0E1A2B">
        Bersama
      </text>
      <path d="M184 28v138M316 28v138" fill="none" stroke="#E5484D" strokeWidth="5" strokeDasharray="7 6" />
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was done, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly ropes: Ropes;
  readonly order: string;
  readonly boxes: Boxes;
  readonly replies: readonly Reply[];
  readonly sent: boolean;
  /** The pool has opened, or the belt has stopped: something still happens after sending. */
  readonly played: boolean;
}

const newWork = (round: number): Work => ({
  round,
  ropes: START_ROPES,
  order: "",
  boxes: EMPTY_BOXES,
  replies: [EMPTY_REPLY, EMPTY_REPLY, EMPTY_REPLY],
  sent: false,
  played: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_52_TOTAL_STEPS }, () => newWork(0));

export function Langkah52({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-5-2", LESSON_52_TOTAL_STEPS);
  const prefersReduced = Boolean(useReducedMotion());
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(5, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, sent, played } = work;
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
    const current = guestCaseOf(round);
    const phase: SpringPhase = !sent ? "arranging" : played ? "opened" : "saved";
    instruction = {
      task: "Bagi pengunjung kolam dalam tiga kelompok umur.",
      how: "Geser dua tali, atau ketuk airnya. Buku tamu hanya menyimpan jumlah tiap kelompok.",
    };
    if (phase === "arranging") {
      primaryLabel = "Simpan";
      primaryDisabled = work.ropes === START_ROPES;
    } else if (phase === "saved") {
      primaryLabel = "Buka kolamnya";
      onPrimary = () => changeAndLook({ played: true });
    } else {
      hint = {
        explain: "Orang yang umurnya sama dengan angka di tali masuk kelompok kanan. Petugas hanya membaca jumlah di buku, bukan umur tiap orang.",
        ask: "Berapa orang yang perlu pelampung dan berapa yang gratis, dan apakah angka itu ada di bukumu?",
      };
      judge(openSpring(current, work.ropes).outcome, "Terima tamu lain", {
        kind: "right",
        label: "Pelampung dan karcisnya pas.",
        whyText: "Batas kelompokmu sama dengan batas yang dipakai kedua petugas.",
        term: {
          lead: "Membagi data ke dalam kelompok namanya",
          name: "Klasifikasi",
          note: "Umur dihitung pada ulang tahun terakhir, dibulatkan ke bawah.",
        },
      });
    }
    screen = (
      <section className="ila-card l52-stage" aria-label="Kolam air panas">
        <SpringScene current={current} ropes={work.ropes} phase={phase} onChange={(ropes) => change({ ropes })} />
      </section>
    );
  } else if (step === 1) {
    const current = poolsCaseOf(round);
    const order = readWhole(work.order);
    const outcome = sent ? orderOutcome(current, order) : null;
    instruction = {
      task: "Pesan pelampung untuk tiga kolam sekaligus.",
      how: "Baca rekap tiap kolam, lalu tulis satu angka. Catatan tiap kolam bisa kamu minta.",
    };
    if (sent) {
      hint = {
        explain: "Bandingkan umur tiap kelompok dengan umur yang perlu pelampung. Kalau kelompoknya juga berisi anak yang lebih besar, “Minta catatan” menunjukkan umurnya satu per satu.",
        ask: "Di kolam ini, kelompok mana saja yang berisi anak yang perlu pelampung?",
      };
      judge(outcome, "Terima pesanan lain", {
        kind: "right",
        label: `${order} pelampung, semua anak kebagian.`,
        whyText: "Kelompok kecil bisa digabung. Kelompok besar hanya bisa dipecah lewat catatannya.",
      });
    } else {
      primaryLabel = "Kirim pesanan";
      primaryDisabled = Number.isNaN(order);
    }
    screen = (
      <section className="ila-card l52-stage" aria-label="Rekap tiga kolam">
        <OrderScene
          key={round}
          current={current}
          order={work.order}
          sent={sent}
          framed={outcome?.pool}
          onChange={(next) => change({ order: next })}
        />
      </section>
    );
  } else if (step === 2) {
    const current = beltCaseOf(round);
    const labels = work.boxes.flatMap((label) => (label ? [label] : []));
    instruction = {
      task: "Pilih label untuk tiga kotak.",
      how: "Barang sumbangan masuk ke setiap kotak yang labelnya cocok. Ketuk atau seret tiga label, lalu jalankan bannya.",
    };
    if (played) {
      hint = {
        explain: "Cocokkan tiap barang dari daftar di bawah ban dengan ketiga labelmu. Yang cocok dengan beberapa label ditulis lebih dari sekali, yang tidak cocok jatuh ke lantai.",
        ask: "Untuk tiap barang, ada berapa label yang cocok?",
      };
      judge(beltOutcome(current, labels), "Terima barang lain", {
        kind: "right",
        label: "Rekapnya 10, barangnya 10.",
        whyText: "Tiap barang punya tepat satu kotak.",
        term: {
          lead: "Barang yang jarang ada boleh punya kotak",
          name: "Lainnya",
          note: "Asal isinya tetap sedikit.",
        },
      });
    } else {
      primaryLabel = "Jalankan";
      primaryDisabled = sent || labels.length < work.boxes.length;
      onPrimary = () => changeAndLook({ sent: true, played: prefersReduced });
    }
    screen = (
      <section className="ila-card l52-stage" aria-label="Ban berjalan">
        <BeltScene
          key={round}
          current={current}
          boxes={work.boxes}
          running={sent && !played}
          done={played}
          onChange={(boxes) => change({ boxes })}
          onDone={() => change({ played: true })}
        />
      </section>
    );
  } else {
    const requests = requestsOf(round);
    const { replies } = work;
    if (!sent) {
      instruction = {
        task: "Jawab tiga permintaan.",
        how: "Tulis jumlah untuk Sangir dan Pauh Duo bersama, atau minta catatannya. Catatan baru datang bulan depan.",
      };
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = !replies.every(isReplied);
      screen = (
        <section className="ila-card l52-stage" aria-label="Tiga permintaan">
          <RequestsScene requests={requests} replies={replies} onChange={(next) => change({ replies: next })} />
        </section>
      );
    } else {
      const results = requests.map((request, i) => requestResult(request, replies[i]));
      const missed = requestsMissed(results);
      if (missed) {
        hint = {
          explain: "Cocokkan nama barisnya, bukan urutannya. Beberapa baris boleh dijumlahkan. Kalau satu baris mencampur yang diminta dengan yang lain, jumlahnya tidak terlihat di tabel.",
          ask: "Di tiap tabel, bisakah yang diminta dihitung dari baris-barisnya?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Terima permintaan baru";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Ketiga permintaan beres.",
          whyText: "Kamu mencocokkan isi barisnya, dan meminta catatan hanya kalau kelompoknya tidak bisa dicocokkan.",
          term: {
            lead: "Kelompok yang sama untuk semua kantor namanya",
            name: "Klasifikasi baku",
            note: "Dengan itu, semua tabel bisa langsung dijumlahkan.",
          },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <Results requests={requests} results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="5.2"
      howToCount="Ketuk angka pertama, tandanya, lalu angka berikutnya. Ketuk kotak isian untuk menulis hasilnya."
      resultCard
      currentStep={step}
      totalSteps={LESSON_52_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini kabar dari ketiga permintaan."}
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
          conceptTitle="Klasifikasi"
          visual={<SummaryArt />}
          ruleText="Setiap hal masuk tepat satu kelompok, dan semua kantor memakai kelompok yang sama."
          conceptNote={
            <>
              Banyak kelompok sudah ada di katalog BPS. Kondisi bangunan, misalnya: <strong>baik</strong>,{" "}
              <strong>rusak ringan</strong>, <strong>rusak sedang</strong>, <strong>rusak berat</strong>, dan{" "}
              <strong>kritis</strong>.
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
