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
  BUYERS,
  PLACES,
  FEVER_STARTS,
  FEVER_TOP,
  HOURS,
  LESSON_32_TOTAL_STEPS,
  PLOT,
  ROAD_MONEY,
  SEATS,
  carOutcome,
  carsOf,
  chartResult,
  departures,
  drawnHeight,
  fanCaseOf,
  feverOf,
  feverOutcome,
  feverWords,
  honestAxes,
  meetingOf,
  newLamps,
  posterOutcome,
  priceCaseOf,
  ridersOf,
  savingOf,
  ticksOf,
  type Axis,
  type FanCase,
  type MeetingChart,
  type Outcome,
  type Topic,
} from "@/domain/learning/kelas-3-2";
import "./langkah-3-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- The chart ---------- */

const PLOT_LEFT = 44;
const PLOT_TOP = 12;
const FLOOR = PLOT_TOP + PLOT.height;
const BAR_COLORS = ["#009FE3", "#FFC857", "#FF7970"];

/** Every chart of this Langkah. The heights come from the same functions that judge them. */
function Chart({
  line = false,
  title,
  caption,
  labels,
  values,
  axis,
  notes,
  compact = false,
}: {
  readonly line?: boolean;
  readonly title: string;
  /** What stands above it, when that is not the title; empty for nothing. */
  readonly caption?: string;
  readonly labels: readonly string[];
  readonly values: readonly number[];
  readonly axis: Axis;
  /** The figures, written small under the names. */
  readonly notes?: readonly string[];
  /** Half as wide: larger letters, and only the two ends of the axis. */
  readonly compact?: boolean;
}) {
  const slot = PLOT.width / values.length;
  const yOf = (value: number) => FLOOR - drawnHeight(value, axis) * PLOT.height;
  const xOf = (i: number) => PLOT_LEFT + (i + 0.5) * slot;
  const ticks = compact ? [axis.start, axis.top] : ticksOf(axis);
  const size = compact ? 26 : 13;
  const left = compact ? -42 : 0;
  const height = FLOOR + (compact ? 38 : 24) + (notes ? 18 : 0);
  const read = labels.map((label, i) => `${label} ${writeNumber(values[i])}`).join(", ");
  const above = caption ?? title;
  return (
    <figure className="l32-chart">
      {above ? <figcaption>{above}</figcaption> : null}
      <svg
        viewBox={`${left} 0 ${PLOT_LEFT + PLOT.width + 8 - left} ${height}`}
        role="img"
        aria-label={`${title}. Sumbunya ${writeNumber(axis.start)} sampai ${writeNumber(axis.top)}. ${read}.`}
      >
        <g fontSize={size} fill="#0E1A2B" textAnchor="end">
          {ticks.map((tick) => (
            <g key={tick}>
              <path d={`M${PLOT_LEFT} ${yOf(tick)}h${PLOT.width}`} stroke="#DCE5EE" strokeWidth="1.2" />
              <text x={PLOT_LEFT - 7} y={yOf(tick) + size * 0.35}>
                {writeNumber(tick)}
              </text>
            </g>
          ))}
        </g>
        {line ? (
          <g {...INK}>
            <path
              className="l32-line"
              d={values.map((value, i) => `${i === 0 ? "M" : "L"}${xOf(i)} ${yOf(value)}`).join("")}
              fill="none"
              stroke="#0073A8"
              strokeWidth={compact ? 6 : 4}
            />
            {values.map((value, i) => (
              <circle key={labels[i]} className="l32-dot" cx={xOf(i)} cy={yOf(value)} r={compact ? 7 : 5} fill="#FFFFFF" />
            ))}
          </g>
        ) : (
          values.map((value, i) => (
            <rect
              key={labels[i]}
              className="l32-bar"
              x={xOf(i) - slot * 0.29}
              y={yOf(value)}
              width={slot * 0.58}
              height={FLOOR - yOf(value)}
              fill={BAR_COLORS[i]}
              {...INK}
            />
          ))
        )}
        <path d={`M${PLOT_LEFT} ${PLOT_TOP - 6}V${FLOOR}h${PLOT.width}`} fill="none" stroke="#0E1A2B" strokeWidth="2" />
        <g textAnchor="middle" fill="#0E1A2B">
          {labels.map((label, i) => (
            <g key={label}>
              <text x={xOf(i)} y={FLOOR + size + 5} fontSize={size} fontWeight="600">
                {label}
              </text>
              {notes ? (
                <text x={xOf(i)} y={FLOOR + size + 21} fontSize="12" fill="#4A5B70">
                  {notes[i]}
                </text>
              ) : null}
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}

/** Where the axis starts, in steps. */
function StartSlider({
  starts,
  start,
  unit,
  locked,
  onChange,
}: {
  readonly starts: readonly number[];
  readonly start: number;
  readonly unit: string;
  readonly locked: boolean;
  readonly onChange: (start: number) => void;
}) {
  return (
    <div className="l32-control">
      <p>
        Grafik mulai dari <strong>{writeNumber(start)}</strong> {unit}
      </p>
      <input
        type="range"
        className="l32-range"
        aria-label="Grafik mulai dari"
        aria-valuetext={`${writeNumber(start)} ${unit}`}
        min={0}
        max={starts.length - 1}
        value={starts.indexOf(start)}
        disabled={locked}
        onChange={(event) => onChange(starts[Number(event.target.value)])}
      />
    </div>
  );
}

/* ---------- Screen 1: the bus stop in Sangir ---------- */

const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95"];

/** The head of somebody in the crowd: a headscarf, a peci, hair or a cap. */
function Head({ look, x, y }: { readonly look: number; readonly x: number; readonly y: number }) {
  const cloth = SHIRTS[(look + 2) % SHIRTS.length];
  const kind = look % 4;
  return (
    <g transform={`translate(${x} ${y})`}>
      {kind === 0 ? <path d="M-6.4 8c-1-10 2-15 6.4-15S7.4-2 6.4 8c-4 2.6-8.8 2.6-12.8 0Z" fill={cloth} /> : null}
      <circle r={kind === 0 ? 3.7 : 4.6} fill={SKINS[look % 3]} />
      {kind === 1 ? <path d="M-4.6-1.4v-4.2c3-1.6 6.2-1.6 9.2 0v4.2c-3-1.2-6.2-1.2-9.2 0Z" fill="#0E1A2B" /> : null}
      {kind === 2 ? <path d="M-4.8 0c-.6-9 10.2-9 9.6 0C3.2-1.2 2.2-2.6 1.8-3.6.2-2-2.2-1-4.8 0Z" fill="#4A3426" /> : null}
      {kind === 3 ? <path d="M-4.8-1.6C-4.4-7.4 4-7.4 4.6-1.6h4" fill={cloth} /> : null}
    </g>
  );
}

function Buyer({ look, bag }: { readonly look: number; readonly bag: boolean }) {
  return (
    <svg className="l32-person" viewBox="0 0 26 36" aria-hidden="true">
      <g {...INK}>
        <path d="M5 33V22a6 6 0 0 1 12 0v11Z" fill={SHIRTS[look % SHIRTS.length]} />
        <Head look={look} x={11} y={12} />
        {bag ? (
          <>
            <path d="M17 24c1-3 5-3 6 0" fill="none" />
            <path d="M15.5 24h9l-1 9h-7Z" fill="#E5484D" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

/** A motorbike taxi with a buyer on the back seat. */
function Ojek({ look }: { readonly look: number }) {
  return (
    <svg className="l32-ojek" viewBox="0 0 46 42" style={{ animationDelay: `${look * 110}ms` }} aria-hidden="true">
      <g {...INK}>
        <path d="M9 24v-7a5 5 0 0 1 10 0v7Z" fill={SHIRTS[(look + 1) % SHIRTS.length]} />
        <Head look={look} x={14} y={9} />
        <path d="M21 25l1-9a4.5 4.5 0 0 1 8 0l1 4h5v3h-7l-1 3Z" fill="#36B9A0" />
        <circle cx="26" cy="9" r="4.6" fill="#D9A679" />
        <path d="M20.8 9c-.4-8 11-8 10.8-.6l-4.6-.4Z" fill="#36B9A0" />
        <path d="M4 30c0-5 4-6 9-6h13l5 5 3-12 4 1-2 14H20l-3 3H9Z" fill="#E5484D" />
        <circle cx="10" cy="35" r="5.4" fill="#0E1A2B" />
        <circle cx="37" cy="35" r="5.4" fill="#0E1A2B" />
        <circle cx="10" cy="35" r="1.6" fill="#FFFFFF" stroke="none" />
        <circle cx="37" cy="35" r="1.6" fill="#FFFFFF" stroke="none" />
      </g>
    </svg>
  );
}

/** The chili stall in Sangir; `sold` leaves the crates empty. */
function Stall({ sold }: { readonly sold: boolean }) {
  return (
    <svg className="l32-stall" viewBox="0 -18 96 100" aria-hidden="true">
      <g {...INK}>
        <path d="M4 60 48 40l44 20-44 21Z" fill="#DCE5EE" />
        <path d="M14 60V8M82 60V8" strokeWidth="2.6" />
        <path d="M39 56V43a8 8 0 0 1 16 0v13Z" fill="#6758E8" />
        <circle cx="47" cy="34" r="5.6" fill="#D9A679" />
        <path d="M44.4 36c1.4 1.8 3.8 1.8 5.2 0" fill="none" />
        <path d="M16 54 48 69v9L16 63Z" fill="#F0C48A" />
        <path d="M48 69l32-15v9L48 78Z" fill="#D9A05B" />
        <path d="M16 54l32-9 32 9-32 15Z" fill="#FFF8E6" />
        <path d="M22 55l13-5 12 6-13 6Z" fill="#B97A3C" />
        <path d="M49 56l13-6 12 5-13 6Z" fill="#B97A3C" />
        {sold ? null : (
          <>
            <path d="M23 55c2-11 20-12 23 1l-12 5.5Z" fill="#E5484D" />
            <path d="M50 56c2-12 20-12 23-1l-12 5.5Z" fill="#E5484D" />
            <path d="M29 53l5-3M34 57l5-3M56 53l5-3M62 57l5-3" fill="none" stroke="#FFB4A8" />
          </>
        )}
        <path d="M6 2v6l42 20v-6Z" fill="#C23B32" />
        <path d="M90 2v6L48 28v-6Z" fill="#E5484D" />
        <path d="M6 2 48-16 90 2 48 22Z" fill="#E5484D" />
        <path d="M14.4-1.6l8.4-3.6L64.8 14l-8.4 4ZM31.2-8.8l8.4-3.6L81.6 6l-8.4 4Z" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

function BusStopScene({ riders }: { readonly riders: number | null }) {
  const gone = riders ?? 0;
  let words = `${BUYERS} orang di halte Sangir mau beli cabai sekilo.`;
  if (riders === 0) words = "Semuanya belanja di Sangir. Ojeknya istirahat.";
  else if (riders !== null) words = `${riders} orang pergi naik ojek, ${BUYERS - riders} orang belanja di Sangir.`;
  return (
    <div className="l32-scene">
      <div className="l32-market">
        <Stall sold={riders === 0} />
        <div className="l32-crowd">
          {Array.from({ length: BUYERS - gone }, (_, i) => (
            <Buyer key={i} look={gone + i} bag={riders !== null} />
          ))}
        </div>
      </div>
      <div className="l32-road">
        <div className="l32-riders">
          {Array.from({ length: gone }, (_, i) => (
            <Ojek key={i} look={i} />
          ))}
        </div>
        <span>ke Pauh Duo</span>
      </div>
      <p>{words}</p>
    </div>
  );
}

/* ---------- Screen 2: the supporters ---------- */

const FAN_COLORS = [
  { light: "#009FE3", dark: "#0073A8" },
  { light: "#FF7970", dark: "#C23B32" },
];

/** Parked, leaving with ten singing supporters, or leaving with only the driver. */
function Minibus({ side, load, order }: { readonly side: number; readonly load: "parked" | "full" | "empty"; readonly order: number }) {
  const { light, dark } = load === "empty" ? { light: "#EEF3F8", dark: "#B8C6D6" } : FAN_COLORS[side];
  return (
    <svg
      className={`l32-bus ${load === "parked" ? "" : "l32-bus--off"}`}
      viewBox="0 0 44 38"
      style={{ animationDelay: `${order * 45}ms` }}
      aria-hidden="true"
    >
      <g {...INK}>
        {load === "full" ? (
          <>
            <path d="M8 14V2" />
            <path d="M8 2h11l-3 3 3 3H8Z" fill={light} />
          </>
        ) : null}
        <path d="M3 14h29l8 9v9H3Z" fill={light} />
        <path d="M3 27h37v5H3Z" fill={dark} />
        <path d="M6 17h7v7H6ZM15 17h7v7h-7Z" fill="#FFFFFF" />
        <path d="M24 17h7l6 7H24Z" fill="#EBF8FE" />
        {load === "full" ? (
          <g strokeWidth="1">
            {[8, 11.4, 17, 20.4].map((x, i) => (
              <circle key={x} cx={x} cy="21.6" r="2.3" fill={SKINS[i % 3]} />
            ))}
          </g>
        ) : null}
        {load === "parked" ? null : <circle cx="28" cy="21.4" r="2.4" fill="#D9A679" strokeWidth="1" />}
        <circle cx="11" cy="32" r="3.8" fill="#0E1A2B" />
        <circle cx="32" cy="32" r="3.8" fill="#0E1A2B" />
      </g>
    </svg>
  );
}

/** Ten supporters who found no seat, with their flag down. */
function LeftBehind({ side, look }: { readonly side: number; readonly look: number }) {
  return (
    <svg className="l32-left" viewBox="0 0 44 38" aria-hidden="true">
      <g {...INK}>
        <path d="M4 35V25a5.5 5.5 0 0 1 11 0v10ZM28 35V25a5.5 5.5 0 0 1 11 0v10Z" fill={FAN_COLORS[side].dark} />
        <path d="M15 36V25a6.5 6.5 0 0 1 13 0v11Z" fill={FAN_COLORS[side].light} />
        <Head look={look} x={9.5} y={15} />
        <Head look={look + 1} x={33.5} y={15} />
        <Head look={look + 2} x={21.5} y={13} />
        <path d="M40 34V16" />
        <path d="M40 17c4 2 3 7 1 11Z" fill={FAN_COLORS[side].light} />
      </g>
    </svg>
  );
}

function ConvoyScene({ current, cars, sent }: { readonly current: FanCase; readonly cars: number; readonly sent: boolean }) {
  const all = carsOf(current);
  const sides = departures(current, cars);
  const left = sides.some((side) => side.left > 0);
  let words = `Ada ${all} mobil. Tiap mobil muat ${SEATS} orang.`;
  if (sent) words = left ? `Satu rombongan di pinggir jalan berisi ${SEATS} orang.` : "Semuanya berangkat ke stadion sambil bernyanyi.";
  return (
    <div className="l32-scene">
      {PLACES.map((place, i) => {
        const given = i === 0 ? cars : all - cars;
        const { full, empty, left: people } = sides[i];
        return (
          <div key={place} className={`l32-convoy ${sent && people > 0 ? "l32-here" : ""}`}>
            <p>
              <strong>{place}</strong> {given} mobil
            </p>
            <div
              key={sent ? "leaving" : "parked"}
              role="img"
              aria-label={
                sent ? `${place}: ${full} mobil penuh, ${empty} mobil kosong, ${people} orang tertinggal` : `${place}: ${given} mobil`
              }
            >
              {Array.from({ length: given }, (_, car) => (
                <Minibus key={car} side={i} order={car} load={!sent ? "parked" : car < full ? "full" : "empty"} />
              ))}
              {sent
                ? Array.from({ length: people / SEATS }, (_, group) => (
                    <LeftBehind key={`left-${group}`} side={i} look={group * 3 + i} />
                  ))
                : null}
            </div>
          </div>
        );
      })}
      <p>{words}</p>
    </div>
  );
}

function CarDivider({
  all,
  cars,
  locked,
  onChange,
}: {
  readonly all: number;
  readonly cars: number;
  readonly locked: boolean;
  readonly onChange: (cars: number) => void;
}) {
  return (
    <div className="l32-control">
      <p>
        Mobil untuk Sangir <strong>{cars}</strong>, untuk Pauh Duo <strong>{all - cars}</strong>
      </p>
      <div className="l32-divide">
        <button
          type="button"
          className="l32-step"
          aria-label="Kurangi satu mobil untuk Sangir"
          disabled={locked || cars === 0}
          onClick={() => onChange(cars - 1)}
        >
          −
        </button>
        <input
          type="range"
          className="l32-range"
          aria-label="Mobil untuk Sangir"
          aria-valuetext={`Sangir ${cars} mobil, Pauh Duo ${all - cars} mobil`}
          min={0}
          max={all}
          value={cars}
          disabled={locked}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <button
          type="button"
          className="l32-step"
          aria-label="Tambah satu mobil untuk Sangir"
          disabled={locked || cars === all}
          onClick={() => onChange(cars + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}

/* ---------- Screen 3: the room of Naufal ---------- */

type Night = "waiting" | "passed" | "helped";

const NIGHT_WORDS: Readonly<Record<Night, string>> = {
  waiting: "Petugas jaga malam melihat grafiknya sekilas dari pintu.",
  passed: "Malam itu petugasnya lewat saja. Paginya Naufal ditolong.",
  helped: "Petugasnya langsung masuk dan menolong Naufal malam itu juga.",
};

function Officer() {
  return (
    <g {...INK}>
      <path d="M-9 58V26a9 9 0 0 1 18 0v32Z" fill="#FFFFFF" />
      <path d="M-9 44H9" stroke="#36B9A0" strokeWidth="3" />
      <path d="M-8.6 21C-10 6-5-3 0-3S10 6 8.6 21c-5 4-12 4-17.2 0Z" fill="#36B9A0" />
      <circle cy="8" r="5.4" fill="#E9BE95" />
      <path d="M-14 28h11v14h-11Z" fill="#FFC857" />
      <path d="M-11.5 32h6M-11.5 36h6" fill="none" />
    </g>
  );
}

function RoomScene({ night, fever, axis }: { readonly night: Night; readonly fever: readonly number[]; readonly axis: Axis }) {
  const [low, high] = [fever[0], fever[fever.length - 1]].map((value) => 52 - drawnHeight(value, axis) * 30);
  return (
    <div className="l32-scene">
      <svg key={night} className="l32-room" viewBox="0 0 320 124" role="img" aria-label={NIGHT_WORDS[night]}>
        <rect width="320" height="100" rx="12" fill="#E3EAF4" />
        <path d="M0 92h320v20a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12Z" fill="#C9D6E4" />
        <g {...INK}>
          <path d="M20 14h52v44H20Z" fill="#24385A" />
          <path d="M56 22a9 9 0 1 0 8 13 7.6 7.6 0 0 1-8-13Z" fill="#FFC857" />
          <path d="M30 26v.1M38 44v.1M28 48v.1" stroke="#FFFFFF" strokeWidth="2.4" />
          {night === "passed" ? (
            <g className="l32-morning">
              <path d="M20 14h52v44H20Z" fill="#BAE6FD" />
              <path d="M32 58a14 14 0 0 1 28 0Z" fill="#FFC857" />
              <path d="M46 38v-6M30 45l-4-4M62 45l4-4" stroke="#F59E0B" strokeWidth="2.4" />
            </g>
          ) : null}
          <path d="M46 14v44M20 36h52" strokeWidth="2" />
          {/* His chart on the wall, drawn the way the learner made it */}
          <path d="M188 16h44v42h-44Z" fill="#FFFFFF" />
          <path d="M194 22v30h32" fill="none" stroke="#7B8CA0" />
          <path d={`M197 ${low}L224 ${high}`} fill="none" stroke="#0073A8" strokeWidth="2.8" />
          <path d="M258 20h46v80h-46Z" fill="#4A5B70" />
          <path d="M304 20l10 8v78l-10-6Z" fill="#D9A05B" />
          {night === "helped" ? <circle cx="116" cy="62" r="28" fill="#FFF8E6" stroke="none" /> : null}
          <path d="M84 52h7v56h-7Z" fill="#D9A05B" />
          <path d="M176 78h7v30h-7Z" fill="#D9A05B" />
          <path d="M91 84h85v14H91Z" fill="#FFFFFF" />
          <path d="M93 74h30v11H93Z" fill="#EBF8FE" />
          <circle cx="108" cy="69" r="8.6" fill="#E9BE95" />
          <path d="M99 68c-1-13 19-13 18 0-4-1-7-3-8-5-2 3-6 4-10 5Z" fill="#4A3426" />
          <path
            d={night === "waiting" ? "M105 74h6" : "M104.6 72.6c2 2.4 5 2.4 7 0"}
            fill="none"
          />
          <path d="M118 80c16-9 40-8 60 0v18h-60Z" fill="#8F83F2" />
          <path d="M118 80c16-9 40-8 60 0v5c-20-7-44-7-60 0Z" fill="#C7C0FA" />
        </g>
        {night === "helped" ? null : (
          <g transform="translate(281 46)">
            <g className={night === "passed" ? "l32-leaving" : ""}>
              <Officer />
            </g>
          </g>
        )}
        {night === "waiting" ? null : (
          <g transform="translate(200 54)">
            <g className={night === "passed" ? "l32-morning" : "l32-enter"}>
              <Officer />
            </g>
          </g>
        )}
      </svg>
      <p>{NIGHT_WORDS[night]}</p>
    </div>
  );
}

/* ---------- Screen 4: three charts for the meeting ---------- */

const TOPIC_TABS: Readonly<Record<Topic, string>> = {
  road: "Jalan rusak",
  fridge: "Lemari vaksin",
  lamps: "Lampu jalan",
};

/** What the meeting decides with this chart. */
function decisionOf(chart: MeetingChart): string {
  if (chart.topic === "road") return `Rapat membagi ${ROAD_MONEY} miliar untuk memperbaiki jalan.`;
  if (chart.topic === "fridge") return "Rapat memutuskan apakah lemari vaksinnya perlu diperiksa.";
  return `Rapat membagi ${newLamps(chart)} lampu baru untuk Sangir dan Pauh Duo.`;
}

const TOPIC_ART: Readonly<Record<Topic, { readonly right: ReactNode; readonly wrong: ReactNode }>> = {
  road: {
    right: (
      <>
        <path d="M4 40 40 20l36 20-36 20Z" fill="#4A5B70" />
        <path d="M22 30l36 20" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="7 6" />
        <path d="M4 40v5l36 20v-5ZM76 40v5L40 65v-5Z" fill="#7B8CA0" />
      </>
    ),
    // A pothole so old that a duck has moved in
    wrong: (
      <>
        <path d="M4 40 40 20l36 20-36 20Z" fill="#4A5B70" />
        <path d="M4 40v5l36 20v-5ZM76 40v5L40 65v-5Z" fill="#7B8CA0" />
        <path d="M20 41c4-9 34-11 40-1-4 10-34 11-40 1Z" fill="#62D3E8" />
        <path d="M29 38c0-4 5-5 9-3-1-8 9-11 12-4l5 1-4 3c1 7-4 9-10 9-7 0-12-2-12-6Z" fill="#FFC857" />
        <path d="M46 31v.1" strokeWidth="2.4" />
      </>
    ),
  },
  fridge: {
    right: (
      <>
        <path d="M18 16 42 28v38L18 54Z" fill="#FFFFFF" />
        <path d="M42 28l20-10v38L42 66Z" fill="#DCE5EE" />
        <path d="M18 16 38 6l24 12-20 10Z" fill="#EBF8FE" />
        <path d="M30 32v14M24 36l12 7M36 34.5 24 43.5" fill="none" stroke="#009FE3" strokeWidth="2.6" />
      </>
    ),
    wrong: (
      <>
        <path d="M6 60c6-9 60-10 68 0-6 9-60 9-68 0Z" fill="#62D3E8" />
        <path d="M18 16 42 28v38L18 54Z" fill="#FFFBEB" />
        <path d="M42 28l20-10v38L42 66Z" fill="#F0C48A" />
        <path d="M18 16 38 6l24 12-20 10Z" fill="#FFFFFF" />
        <path d="M25 34v.1M34 38.5v.1" strokeWidth="3.4" />
        <path d="M25 46c2-4 7-1 9 3" fill="none" strokeWidth="2.2" />
        <path d="M66 30c4 5 4 9 0 9s-4-4 0-9Z" fill="#62D3E8" />
      </>
    ),
  },
  lamps: {
    right: (
      <>
        <circle cx="52" cy="20" r="17" fill="#FFF8E6" stroke="none" />
        <path d="M8 58l30-14 30 14-30 12Z" fill="#DCE5EE" />
        <path d="M30 58V12c0-7 14-7 20-1" fill="none" strokeWidth="4" />
        <path d="M44 14l14-5 3 8-14 5Z" fill="#FFC857" />
      </>
    ),
    wrong: (
      <>
        <path d="M4 58l36-16 36 16-36 14Z" fill="#B8C6D6" />
        <path d="M20 58V12c0-7 12-7 18-1" fill="none" strokeWidth="4" />
        <path d="M32 14l14-5 3 8-14 5Z" fill="#4A5B70" />
        <path d="M40 48l14 6v12l-14-6ZM54 54l14-6v12l-14 6ZM40 48l14-6 14 6-14 6Z" fill="#F0C48A" />
        <path d="M45 35l10 4v10l-10-4ZM55 39l10-4v10l-10 4ZM45 35l10-4 10 4-10 4Z" fill="#FFC857" />
      </>
    ),
  },
};

function Stepper({
  label,
  what,
  value,
  options,
  onChange,
}: {
  readonly label: string;
  /** For the names of the buttons: "awal grafik jalan rusak". */
  readonly what: string;
  readonly value: number;
  readonly options: readonly number[];
  readonly onChange: (value: number) => void;
}) {
  const at = options.indexOf(value);
  return (
    <div className="l32-stepper" role="group" aria-label={`${label} ${writeNumber(value)}`}>
      <span>{label}</span>
      <button
        type="button"
        className="l32-step"
        aria-label={`Turunkan ${what}`}
        disabled={at === 0}
        onClick={() => onChange(options[at - 1])}
      >
        −
      </button>
      <output aria-live="polite">{writeNumber(value)}</output>
      <button
        type="button"
        className="l32-step"
        aria-label={`Naikkan ${what}`}
        disabled={at === options.length - 1}
        onClick={() => onChange(options[at + 1])}
      >
        +
      </button>
    </div>
  );
}

function MeetingEditor({
  chart,
  axes,
  onChange,
}: {
  readonly chart: MeetingChart;
  readonly axes: readonly Axis[];
  readonly onChange: (part: number, axis: Axis) => void;
}) {
  return (
    <>
      <p className="l32-words">{decisionOf(chart)}</p>
      <div className={`l32-parts ${chart.parts.length > 1 ? "l32-parts--pair" : ""}`}>
        {chart.parts.map((part, i) => (
          <div key={part.name} className="l32-part">
            <div className="l32-paper">
              <Chart
                line={chart.topic === "fridge"}
                title={part.title}
                labels={part.labels}
                values={part.values}
                axis={axes[i]}
                compact={chart.parts.length > 1}
              />
            </div>
            <div className="l32-steppers">
              <Stepper
                label="Mulai dari"
                what={`awal grafik ${part.name}`}
                value={axes[i].start}
                options={part.starts}
                onChange={(start) => onChange(i, { ...axes[i], start })}
              />
              <Stepper
                label="Sampai"
                what={`ujung grafik ${part.name}`}
                value={axes[i].top}
                options={part.tops}
                onChange={(top) => onChange(i, { ...axes[i], top })}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/** Their charts beside honest ones, for a chart that misled the meeting. */
function Comparison({ chart, axes }: { readonly chart: MeetingChart; readonly axes: readonly Axis[] }) {
  const pair = chart.parts.length > 1;
  return (
    <div className={`l32-compare ${pair ? "l32-compare--pair" : ""}`}>
      {[
        { name: "Grafikmu", shown: axes },
        { name: "Seharusnya", shown: honestAxes(chart) },
      ].map(({ name, shown }) => (
        <div key={name}>
          <p>{name}</p>
          <div className="l32-paper">
            {chart.parts.map((part, i) => (
              <Chart
                key={part.name}
                line={chart.topic === "fridge"}
                title={part.title}
                caption={pair ? PLACES[i] : ""}
                labels={part.labels}
                values={part.values}
                axis={shown[i]}
                compact
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Summary ---------- */

function SummaryArt() {
  const { prices, top } = priceCaseOf(0);
  const shown = [prices[0], prices[2]];
  return (
    <div className="l32-summary-art">
      {[46, 0].map((start) => (
        <div key={start} className="l32-paper">
          <Chart
            title="Harga cabai sekilo (ribu rupiah)"
            caption={`Mulai dari ${start}`}
            labels={shown.map(({ place }) => place)}
            values={shown.map(({ price }) => price)}
            axis={{ start, top }}
            compact
          />
        </div>
      ))}
    </div>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was set, and whether it was sent. */
interface Work {
  readonly round: number;
  /** Where the axis starts on screens 1 and 3; null while it is as the app has set it. */
  readonly start: number | null;
  readonly cars: number | null;
  readonly axes: readonly (readonly Axis[])[];
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  start: null,
  cars: null,
  axes: meetingOf(round).map(({ parts }) => parts.map(({ sent }) => sent)),
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_32_TOTAL_STEPS }, () => newWork(0));
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

export function Langkah32({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-3-2", LESSON_32_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  const [view, setView] = useState(0);

  const save = () => {
    completeLangkah(3, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = () => {
    change({ sent: true });
    toTop();
  };

  const nextRound = () => {
    setView(0);
    change(newWork(work.round + 1));
    toTop();
  };

  const showView = (next: number) => {
    setView(next);
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setView(0);
    setWorks(works.map(({ round }) => newWork(round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button of the first three screens. */
  const judge = (sendLabel: string, outcome: Outcome | null, right: IlaDockFeedback) => {
    if (!work.sent) {
      primaryLabel = sendLabel;
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Coba dengan angka baru";
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const current = priceCaseOf(work.round);
    const { prices, starts, top, fare } = current;
    const start = work.start ?? starts[starts.length - 1];
    const outcome = work.sent ? posterOutcome(current, start) : null;
    instruction = {
      task: "Siapkan papan harga cabai.",
      how: "Geser angka awal grafiknya sampai menurutmu pas, lalu pasang di halte Sangir. Pembeli melihatnya sambil lewat.",
    };
    hint = {
      explain: "Pembeli yang lewat membandingkan tinggi batang, bukan angkanya. Bagian di bawah angka awal tidak ikut tergambar. Akibatnya, beda harga yang kecil terlihat lebih besar.",
      ask: "Di angka awal yang kamu pilih, apakah masih ada bagian bawah batang yang terpotong?",
    };
    judge("Pasang di halte", outcome, {
      kind: "right",
      label: "Semua belanja di Sangir, tidak ada ongkos terbuang.",
      whyText: `Cabai Pauh Duo hanya lebih murah ${savingOf(current)} ribu, ojeknya ${fare} ribu. Orang membaca batang dari tingginya, jadi batangnya harus utuh, mulai dari 0.`,
      term: { lead: "Garis berangka di sisi kiri grafik namanya", name: "Sumbu" },
    });
    screen = (
      <section className="ila-card l32-stage" aria-label="Papan harga cabai">
        <BusStopScene riders={work.sent ? ridersOf(current, start) : null} />
        <div className={`l32-paper ${outcome ? "l32-here" : ""}`}>
          <Chart
            title="Harga cabai sekilo (ribu rupiah)"
            labels={prices.map(({ place }) => place)}
            values={prices.map(({ price }) => price)}
            notes={prices.map(({ price }) => String(price))}
            axis={{ start, top }}
          />
        </div>
        <StartSlider starts={starts} start={start} unit="ribu" locked={work.sent} onChange={(next) => change({ start: next })} />
      </section>
    );
  } else if (step === 1) {
    const current = fanCaseOf(work.round);
    const { fans, axis } = current;
    const cars = work.cars ?? 0;
    instruction = {
      task: "Bagi mobil untuk menjemput suporter.",
      how: "Panitia piala bupati mengirim grafik jumlah suporternya. Geser untuk membagi mobil, lalu berangkatkan.",
    };
    hint = {
      explain: "Baca jumlah orangnya dari angka di sisi kiri, bukan dari tinggi batang. Dari puncak batang, ikuti garis tipis ke angkanya. Satu mobil muat 10 orang.",
      ask: "Berapa orang dari Sangir, dan berapa mobil yang mereka butuhkan?",
    };
    judge("Berangkatkan mobilnya", work.sent ? carOutcome(current, cars) : null, {
      kind: "right",
      label: "Semua suporter berangkat, tidak ada mobil kosong.",
      whyText: `Beda tinggi batangnya jauh, tetapi sumbunya mulai dari ${axis.start}. Angkanya ${fans[0]} dan ${fans[1]} orang, jadi ${fans[0] / SEATS} dan ${fans[1] / SEATS} mobil.`,
    });
    // Nothing leaves before the learner has divided anything
    primaryDisabled = work.cars === null;
    screen = (
      <section className="ila-card l32-stage" aria-label="Jemput suporter">
        <ConvoyScene current={current} cars={cars} sent={work.sent} />
        <div className="l32-paper">
          <Chart title="Suporter yang mau menonton (orang)" labels={PLACES} values={fans} axis={axis} />
        </div>
        <CarDivider all={carsOf(current)} cars={cars} locked={work.sent} onChange={(next) => change({ cars: next })} />
      </section>
    );
  } else if (step === 2) {
    const fever = feverOf(work.round);
    const start = work.start ?? FEVER_STARTS[0];
    const axis = { start, top: FEVER_TOP };
    const outcome = work.sent ? feverOutcome(fever, start) : null;
    let night: Night = "waiting";
    if (work.sent) night = outcome ? "passed" : "helped";
    instruction = {
      task: "Siapkan grafik suhu Naufal.",
      how: "Naufal dirawat di Puskesmas. Geser angka awal grafiknya, lalu tempel untuk petugas jaga malam.",
    };
    hint = {
      explain: "Garis tidak punya tinggi yang bisa terpotong seperti batang. Yang dibaca petugas hanya naik turunnya. Semakin banyak ruang kosong di bawah garis, semakin datar garisnya terlihat.",
      ask: "Berapa suhu terendah Naufal, dan seberapa jauh angka awal grafikmu dari situ?",
    };
    judge("Tempel di dinding", outcome, {
      kind: "right",
      label: "Naufal ditolong malam itu juga.",
      whyText: `Garisnya terlihat naik, ${feverWords(fever)}. Paginya ia sudah pulih. Garis dibaca dari naik turunnya, jadi sumbunya boleh tidak mulai dari 0, asal angkanya tertulis.`,
    });
    screen = (
      <section className="ila-card l32-stage" aria-label="Suhu Naufal">
        <RoomScene night={night} fever={fever} axis={axis} />
        <div className={`l32-paper ${outcome ? "l32-here" : ""}`}>
          <Chart
            line
            title="Suhu Naufal hari ini (°C)"
            labels={HOURS}
            values={fever}
            notes={fever.map(writeNumber)}
            axis={axis}
          />
        </div>
        <StartSlider
          starts={FEVER_STARTS}
          start={start}
          unit="derajat"
          locked={work.sent}
          onChange={(next) => change({ start: next })}
        />
      </section>
    );
  } else if (!work.sent) {
    const charts = meetingOf(work.round);
    instruction = {
      task: work.round === 0 ? "Siapkan tiga grafik untuk rapat." : "Siapkan tiga grafik rapat yang baru.",
      how: "Tiga grafik ini kiriman kantor lain. Atur sumbunya kalau perlu, lalu kirim ketiganya sekaligus.",
    };
    const last = view === charts.length - 1;
    primaryLabel = last ? "Kirim ketiganya" : "Grafik berikutnya";
    if (!last) onPrimary = () => showView(view + 1);
    screen = (
      <section className="ila-card l32-stage" aria-label="Tiga grafik untuk rapat">
        <div className="l32-tabs" role="group" aria-label="Pilih grafik">
          {charts.map(({ topic }, i) => (
            <button key={topic} type="button" className="l32-tab" aria-pressed={i === view} onClick={() => showView(i)}>
              {TOPIC_TABS[topic]}
            </button>
          ))}
        </div>
        <MeetingEditor
          chart={charts[view]}
          axes={work.axes[view]}
          onChange={(part, axis) =>
            change({
              axes: work.axes.map((axes, i) => (i === view ? axes.map((one, j) => (j === part ? axis : one)) : axes)),
            })
          }
        />
      </section>
    );
  } else {
    const results = meetingOf(work.round).map((chart, i) => ({
      chart,
      axes: work.axes[i],
      result: chartResult(chart, work.axes[i]),
    }));
    const missed = results.filter(({ result }) => !result.right).length;
    if (missed > 0) {
      hint = {
        explain: "“Mulai dari” dan “Sampai” bisa diubah di tiap grafik. Batang harus utuh, sedangkan garis harus terlihat naik turunnya. Kalau dua grafik berdampingan, batang yang sama tinggi harus berarti angka yang sama.",
        ask: "Grafik mana yang kesannya berbeda dari angkanya?",
      };
      feedback = { kind: "wrong", label: `${COUNT_WORDS[missed]} grafik menipu mata peserta rapat.` };
      primaryLabel = "Terima tiga grafik baru";
      onPrimary = nextRound;
    } else {
      feedback = {
        kind: "right",
        label: "Rapatnya mengambil keputusan yang pas.",
        whyText:
          "Yang kamu periksa: sumbunya mulai dari mana, sampai berapa, dan apakah sama dengan grafik di sebelahnya.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = (
      <section className="ila-card" aria-label="Hasil rapat">
        <ul className="l32-outcomes">
          {results.map(({ chart, axes, result }) => (
            <li key={chart.topic} className={result.right ? "l32-outcome--right" : "l32-outcome--wrong"}>
              <svg className="l32-topic-art" viewBox="0 0 80 74" aria-hidden="true">
                <g {...INK}>{TOPIC_ART[chart.topic][result.right ? "right" : "wrong"]}</g>
              </svg>
              <div>
                <p>
                  <strong>{result.label}</strong>
                </p>
                {result.why ? <p>{result.why}</p> : null}
              </div>
              {result.right ? null : <Comparison chart={chart} axes={axes} />}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="3.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_32_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi setelah rapat."}
      canGoBack={step > 0}
      onBack={() => (instruction && step === 3 && view > 0 ? showView(view - 1) : setStep(step - 1))}
      feedback={feedback}
      hint={hint}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Sumbu Grafik"
          visual={<SummaryArt />}
          ruleText="Sumbu grafik batang mulai dari 0. Grafik garis boleh mulai dari angka lain, asal tertulis. Baca angka di sumbunya sebelum membandingkan."
          conceptNote="Dua grafik berdampingan perlu sumbu yang sama: mulai dari angka yang sama, dan sampai angka yang sama. Kalau berbeda, tinggi batangnya tidak bisa dibandingkan."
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
