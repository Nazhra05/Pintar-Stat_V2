"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { DeskCalculator } from "@/components/langkah/ila/desk-calculator";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { CALCULATOR_OFF, pressKey, type Calculator } from "@/domain/learning/calculator";
import {
  BEND_AT,
  CLIFF_METERS,
  FENCE_PLACES,
  LESSON_12_TOTAL_STEPS,
  ORDER_IDS,
  WATER_NEED,
  broughtLiters,
  calculatorResult,
  fenceOutcome,
  harvestCaseOf,
  harvestOutcome,
  inTons,
  orderOf,
  orderProblem,
  readNumber,
  tankEmptyAt,
  topPlace,
  waterCaseOf,
  waterOutcome,
  writeHarvest,
  writeNumber,
  type HarvestNote,
  type HarvestOutcome,
  type Order,
  type OrderId,
  type WaterCase,
} from "@/domain/learning/kelas-1-2";
import "./langkah-1-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function isNumber(text: string): boolean {
  return !Number.isNaN(readNumber(text));
}

/** A tap writes down what the calculator says and clears it; typing works as well. */
function AmountInput({
  id,
  name,
  value,
  locked,
  framed = false,
  calculator,
  onChange,
  onTaken,
}: {
  readonly id?: string;
  /** For a field without a label of its own */
  readonly name?: string;
  readonly value: string;
  readonly locked: boolean;
  readonly framed?: boolean;
  readonly calculator: Calculator;
  readonly onChange: (value: string) => void;
  readonly onTaken: () => void;
}) {
  return (
    <input
      id={id}
      aria-label={name}
      className={`l12-input ${framed ? "l12-here" : ""}`}
      type="text"
      // The calculator is the keyboard here; the one of the phone would cover it
      inputMode="none"
      autoComplete="off"
      maxLength={8}
      value={value}
      disabled={locked}
      onClick={() => {
        const result = calculatorResult(calculator);
        if (result === null) return;
        onChange(result);
        onTaken();
      }}
      onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ""))}
    />
  );
}

function PhoneButton({ who, off, onCall }: { readonly who: string; readonly off: boolean; readonly onCall: () => void }) {
  return (
    <button type="button" className="l12-phone" aria-label={`Telepon ${who}`} aria-disabled={off} onClick={onCall}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M7.2 3.5 9.8 8 7.9 10c1.2 2.7 3.4 4.9 6.1 6.1l2-1.9 4.5 2.6c-.3 2.3-2 3.9-4.2 3.7C9.5 19.9 4.1 14.5 3.5 7.7 3.3 5.5 4.9 3.8 7.2 3.5Z"
          fill="#FFFFFF"
          {...INK}
        />
      </svg>
    </button>
  );
}

/* ---------- Screen 1 ---------- */

type Point = readonly [x: number, y: number];

/** The edge of the cliff at so many meters from Sangir: straight up to the bend, then around it. */
function edgeAt(meters: number): Point {
  if (meters <= BEND_AT) {
    const part = meters / BEND_AT;
    return [28 + 276 * part, 60 + 22 * part];
  }
  const t = (meters - BEND_AT) / (CLIFF_METERS - BEND_AT);
  const bezier = (a: number, b: number, c: number, d: number) =>
    a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t ** 2 * (1 - t) + d * t ** 3;
  return [bezier(304, 332, 354, 358), bezier(82, 84, 74, 46)];
}

function edgeTo(meters: number): readonly Point[] {
  const steps = Array.from({ length: Math.floor(meters / 20) + 1 }, (_, i) => i * 20);
  return [...steps, meters].map(edgeAt);
}

function line(points: readonly Point[], dx = 0, dy = 0): string {
  return points.map(([x, y]) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`).join(" ");
}

const EDGE = edgeTo(CLIFF_METERS);
const EDGE_BACK = [...EDGE].reverse();

function CliffRoad({ ordered }: { readonly ordered: number }) {
  const prefersReduced = Boolean(useReducedMotion());
  const built = Math.min(ordered, CLIFF_METERS);
  const complete = built === CLIFF_METERS;
  const posts = Array.from({ length: Math.floor(built / 20) + 1 }, (_, i) => edgeAt(i * 20));
  const rail = edgeTo(built);
  return (
    <div className="l12-road">
      <svg
        viewBox="0 18 380 94"
        role="img"
        aria-label={`Jalan di tepi jurang dengan tikungan di Sungai Pagu. ${
          ordered === 0
            ? "Belum ada pagar."
            : complete
              ? "Pagarnya sampai di ujung jurang."
              : `Pagarnya baru ${writeNumber(built)} meter dari Sangir.`
        }`}
      >
        <polygon points={`${line(EDGE)} ${line(EDGE_BACK, 0, 27)}`} fill="#BFE9DE" {...INK} />
        <polygon points={`${line(EDGE)} ${line(EDGE_BACK, -20, -17)}`} fill="#EEF3F8" {...INK} />
        <polyline
          points={line(EDGE, -10, -8.5)}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeDasharray="8 6"
        />
        {[120, 200].map((meters) => {
          const [x, y] = edgeAt(meters);
          return <path key={meters} d={`M${x} ${y}v27`} {...INK} strokeDasharray="3 3" />;
        })}

        <motion.g
          initial={false}
          animate={complete ? { x: [248, 300, 328], y: [70, 73, 64] } : { x: 248, y: 70 }}
          transition={{ duration: complete && !prefersReduced ? 1.3 : 0, delay: complete && !prefersReduced ? 1.2 : 0 }}
        >
          <g {...INK} strokeWidth="1.2">
            <path d="M-17-17 13-14.6V0L-17-2.4Z" fill="#FFC857" />
            <path d="M13-14.6 19-18V-3.4L13 0Z" fill="#F59E0B" />
            <path d="M-17-17-11-20.4 19-18 13-14.6Z" fill="#FFFFFF" />
            <path d="M-14-14.2 9-12.4v5L-14-9.2Z" fill="#BAE6FD" />
            <circle cx="-10" cy="-1.5" r="2.6" fill="#0E1A2B" />
            <circle cx="7" cy="-.2" r="2.6" fill="#0E1A2B" />
          </g>
        </motion.g>

        {ordered > CLIFF_METERS ? (
          <g {...INK}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M232 ${52 - i * 7}l22-9 26 6-22 9Z`} fill="#009FE3" />
            ))}
          </g>
        ) : null}

        {built > 0 ? (
          <g key={built} style={{ "--l12-draw": `${(1.3 * built) / CLIFF_METERS}s` } as CSSProperties}>
            {posts.map(([x, y], i) => (
              <path
                key={i}
                className="l12-post"
                style={{ animationDelay: `${(1.3 * i * 20) / CLIFF_METERS}s` }}
                d={`M${x} ${y}v-13`}
                {...INK}
              />
            ))}
            {[-4, -9].map((height) => (
              <g key={height} fill="none" strokeLinejoin="round">
                <polyline className="l12-rail" pathLength={1} points={line(rail, 0, height)} stroke="#0E1A2B" strokeWidth="4.4" />
                <polyline className="l12-rail" pathLength={1} points={line(rail, 0, height)} stroke="#009FE3" strokeWidth="2.2" />
              </g>
            ))}
          </g>
        ) : null}

        {built > 0 && !complete ? (
          <rect className="l12-gap" x="297" y="24" width="74" height="85" rx="16" fill="none" stroke="#F59E0B" strokeWidth="3" />
        ) : null}
      </svg>
      <div className="l12-road-places" aria-hidden="true">
        {FENCE_PLACES.map(({ place }) => (
          <span key={place}>{place}</span>
        ))}
      </div>
    </div>
  );
}

function FenceScreen({
  built,
  openNotes,
  field,
  tools,
  onNote,
}: {
  /** What stands along the cliff: the order once it was sent. */
  readonly built: number;
  readonly openNotes: readonly number[];
  readonly field: ReactNode;
  readonly tools: ReactNode;
  readonly onNote: (note: number) => void;
}) {
  return (
    <section className="ila-card l12-stage" aria-label="Pagar tepi jurang">
      <CliffRoad ordered={built} />
      <div className="l12-desk">
        <div className="l12-papers">
          <table className="l12-recap">
            <caption>Rekap pagar tepi jurang</caption>
            <tbody>
              {FENCE_PLACES.map(({ place, recap }) => (
                <tr key={place}>
                  <th scope="row">{place}</th>
                  <td>{recap}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="l12-notes">
            {FENCE_PLACES.map(({ place, note }, i) => {
              const open = openNotes.includes(i);
              return (
                <button
                  key={place}
                  type="button"
                  className={`l12-note ${open ? "l12-note--open" : ""}`}
                  aria-expanded={open}
                  aria-label={`Catatan ${place}${open ? `: ${note.join(", ")}` : ""}`}
                  onClick={() => onNote(i)}
                >
                  <span>Catatan {place}</span>
                  {open ? (
                    note.map((words) => <strong key={words}>{words}</strong>)
                  ) : (
                    <svg viewBox="0 0 48 30" aria-hidden="true">
                      <path d="M4 8 24 2l20 6v16l-20 4L4 24Z" fill="#FFF8E6" {...INK} />
                      <path d="M4 8l20 6 20-6M24 14v14" fill="none" {...INK} />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="l12-count">
          {field}
          {tools}
        </div>
      </div>
    </section>
  );
}

/* ---------- Screen 2 ---------- */

type TankLook = "closed" | "full" | "empty";

function Tank({ look }: { readonly look: TankLook }) {
  return (
    <svg className="l12-strip-art" viewBox="0 0 96 74" aria-hidden="true">
      <g {...INK}>
        {look === "empty" ? <circle cx="83" cy="11" r="7" fill="#FFC857" /> : null}
        <path d="M8 32 48 50v21L8 53Z" fill="#DCE5EE" />
        <path d="M88 32 48 50v21l40-18Z" fill="#B8C6D6" />
        <path d="M48 14 88 32 48 50 8 32Z" fill="#FFFFFF" />
        {look === "closed" ? (
          <path d="M42 30.5l6-2.7 6 2.7-6 2.7Z" fill="#0073A8" />
        ) : (
          <path d="M48 20 75 32 48 44 21 32Z" fill={look === "full" ? "#009FE3" : "#7B8CA0"} />
        )}
        {look === "full" ? <path d="M38 32l7-3M48 36l8-3.5" stroke="#FFFFFF" /> : null}
      </g>
    </svg>
  );
}

function Jerigen() {
  return (
    <svg viewBox="0 0 44 48" aria-hidden="true">
      <g {...INK}>
        <path d="M6 18 26 25v20L6 38Z" fill="#009FE3" />
        <path d="M38 19 26 25v20l12-6Z" fill="#0073A8" />
        <path d="M6 18l12-6 20 7-12 6Z" fill="#BAE6FD" />
        <path d="M13 15v-6l12 4v6" fill="none" strokeWidth="3" />
        <path d="M30 17.5v-5l4 1v5Z" fill="#FFC857" />
      </g>
    </svg>
  );
}

function WaterScreen({
  current,
  phoned,
  total,
  field,
  tools,
  onCall,
}: {
  readonly current: WaterCase;
  readonly phoned: readonly number[];
  /** All the water in the tank, once the order was sent. */
  readonly total: number | null;
  readonly field: ReactNode;
  readonly tools: ReactNode;
  readonly onCall: (nagari: number) => void;
}) {
  const sent = total !== null;
  const emptyAt = sent ? tankEmptyAt(total) : null;
  const dry = emptyAt !== null;
  let words = `Posko butuh ${WATER_NEED} liter sehari, dan baknya hanya muat segitu.`;
  if (dry) words = `Pukul ${emptyAt}, orang di posko mengantre di bak yang kosong.`;
  else if (sent) words = "Baknya penuh, cukup sampai sore.";
  return (
    <section className="ila-card l12-stage" aria-label="Air untuk posko">
      <div className={`l12-strip ${dry ? "l12-strip--wrong" : ""}`} aria-live="polite">
        <Tank look={dry ? "empty" : sent ? "full" : "closed"} />
        <p>{words}</p>
      </div>
      <div className="l12-nagari">
        {current.nagari.map(({ name, liters, written }, i) => {
          const known = phoned.includes(i) || sent;
          return (
            <div key={name} className="l12-sender" role="group" aria-label={name}>
              <h2>{name}</h2>
              {/* The can takes its real size once the content is known */}
              <span className="l12-can" style={{ scale: known ? 0.55 + liters / 45 : 1 }}>
                <Jerigen />
              </span>
              <p>
                {current.jerigens} jerigen{written ? `, isi ${liters} liter` : ""}
              </p>
              <PhoneButton who={name} off={known} onCall={() => onCall(i)} />
              <p className="l12-said" role="status">
                {known ? <span>Isinya {liters} liter</span> : null}
              </p>
            </div>
          );
        })}
      </div>
      <div className="l12-desk">
        {field}
        {tools}
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

type FloorLook = "planned" | "rain" | "beans";

function DryingFloor({ look }: { readonly look: FloorLook }) {
  return (
    <svg className="l12-strip-art" viewBox="0 0 96 74" aria-hidden="true">
      {look === "planned" ? (
        <path d="M48 24 86 42 48 60 10 42Z" fill="#FFFFFF" {...INK} strokeDasharray="5 4" />
      ) : (
        <g {...INK}>
          <path d="M10 42 48 60v7L10 49Z" fill="#DCE5EE" />
          <path d="M86 42 48 60v7l38-18Z" fill="#B8C6D6" />
          <path d="M48 24 86 42 48 60 10 42Z" fill="#FFFFFF" />
        </g>
      )}
      {look === "beans" ? (
        <g {...INK}>
          <path d="M48 30 73 42 48 54 23 42Z" fill="#C2783A" />
          <path d="M40 40l3 1M50 37l3 1M48 45l3 1M58 42l3 1" stroke="#FFFFFF" />
          <circle cx="83" cy="12" r="7" fill="#FFC857" />
        </g>
      ) : null}
      {look === "rain" ? (
        <g {...INK}>
          <path d="M30 20a9 9 0 0 1 9-9 11 11 0 0 1 20-1 8 8 0 0 1 7 10Z" fill="#B8C6D6" />
          <path d="M36 26l-3 8M48 26l-3 8M60 26l-3 8" stroke="#009FE3" strokeWidth="2.2" />
        </g>
      ) : null}
    </svg>
  );
}

function HarvestScreen({
  notes,
  outcome,
  solved,
  field,
  tools,
}: {
  readonly notes: readonly HarvestNote[];
  readonly outcome: HarvestOutcome | null;
  readonly solved: boolean;
  readonly field: (row: number) => ReactNode;
  readonly tools: ReactNode;
}) {
  const best = topPlace(notes.map(inTons));
  const builtAt = solved ? best : (outcome?.builtAt ?? null);
  let look: FloorLook = "planned";
  let words = "Tempat jemur kopi dibangun di kecamatan dengan panen terbanyak.";
  if (builtAt !== null) {
    look = builtAt === best ? "beans" : "rain";
    words = `Dibangun di ${notes[builtAt].place}.${builtAt === best ? "" : ` Kopi ${notes[best].place} kehujanan.`}`;
  } else if (outcome) {
    words = "Belum ada yang dibangun.";
  }
  return (
    <section className="ila-card l12-stage" aria-label="Panen kopi">
      <div className={`l12-strip ${outcome ? "l12-strip--wrong" : ""}`} aria-live="polite">
        <DryingFloor look={look} />
        <p>{words}</p>
      </div>
      <div className="l12-desk">
        <table className="l12-harvest">
          <thead>
            <tr>
              <th scope="col">Kecamatan</th>
              <th scope="col">Catatan</th>
              <th scope="col">Panen (ton)</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((note, row) => (
              <tr key={note.place}>
                <th scope="row">{note.place}</th>
                <td>{writeHarvest(note)}</td>
                <td>{field(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {tools}
      </div>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

const ORDER_ART: Readonly<Record<OrderId, ReactNode>> = {
  road: (
    <>
      <path d="M4 26 34 6l14 6-30 22Z" fill="#7B8CA0" />
      <path d="M4 26v5l14 8v-5ZM18 34v5l30-22v-5Z" fill="#4A5B70" />
      <path d="M13 28l6-4.5M25 19.5l6-4.5" stroke="#FFFFFF" strokeWidth="2.2" />
    </>
  ),
  rice: (
    <>
      <path d="M9 14c-3 8-3 16 0 22 9 4 21 4 30 0 3-6 3-14 0-22-9 4-21 4-30 0Z" fill="#FFF8E6" />
      <path d="M9 14c4-4 8-3 9-9h12c1 6 5 5 9 9-9 4-21 4-30 0Z" fill="#FFC857" />
      <path d="M18 26h12" stroke="#B45309" strokeWidth="2.4" />
    </>
  ),
  blankets: (
    <>
      <path d="M4 26 24 34v7L4 33ZM44 24 24 34v7l20-10Z" fill="#4C3EC4" />
      <path d="M4 19 24 27v7L4 26ZM44 17 24 27v7l20-10Z" fill="#6758E8" />
      <path d="M4 19l20-10 20 8-20 10Z" fill="#C7C0FA" />
    </>
  ),
};

function OrderArt({ id }: { readonly id: OrderId }) {
  return (
    <svg className="l12-order-art" viewBox="0 0 52 44" aria-hidden="true">
      <g {...INK}>{ORDER_ART[id]}</g>
    </svg>
  );
}

function OrderScreen({
  orders,
  asked,
  field,
  tools,
  onCall,
}: {
  readonly orders: readonly Order[];
  readonly asked: readonly OrderId[];
  readonly field: (order: Order) => ReactNode;
  readonly tools: ReactNode;
  readonly onCall: (id: OrderId) => void;
}) {
  return (
    <section className="ila-card l12-stage" aria-label="Pesanan">
      <div className="l12-desk">
        <div className="l12-orders">
          {orders.map((order) => (
            <div key={order.id} className="l12-order" role="group" aria-label={order.name}>
              <OrderArt id={order.id} />
              <div>
                <h2>{order.name}</h2>
                <p>{order.note}</p>
              </div>
              <PhoneButton
                who={`pencatat ${order.name.toLowerCase()}`}
                off={asked.includes(order.id)}
                onCall={() => onCall(order.id)}
              />
              <p className="l12-said" role="status">
                {asked.includes(order.id) ? <span>{order.answer}</span> : null}
              </p>
              <span className="l12-order-total">
                {field(order)} {order.unit}
              </span>
            </div>
          ))}
        </div>
        {tools}
      </div>
    </section>
  );
}

function OrderResults({
  orders,
  totals,
}: {
  readonly orders: readonly Order[];
  readonly totals: Readonly<Partial<Record<OrderId, string>>>;
}) {
  return (
    <section className="ila-card" aria-label="Hasil pesananmu">
      <ul className="l12-outcomes">
        {orders.map((order) => {
          const sent = readNumber(totals[order.id] ?? "");
          const problem = orderProblem(order, sent);
          return (
            <li key={order.id} className={problem ? "l12-outcome--wrong" : "l12-outcome--right"}>
              <OrderArt id={order.id} />
              <div>
                <p>
                  {order.name}: kamu menulis {writeNumber(sent)} {order.unit}.
                </p>
                <p>
                  <strong>{problem ?? "Jumlahnya pas."}</strong>
                </p>
                {problem ? (
                  <p>
                    {order.id === "blankets" ? `${order.answer} ` : ""}
                    Hitungannya {order.sum}.
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** The same column twice: another unit in the head, so every figure changes along. */
function SummaryArt() {
  const columns = [
    { x: 24, head: "Panjang (m)", figures: ["2.000", "800", "3.500"], fill: "#BAE6FD" },
    { x: 266, head: "Panjang (km)", figures: ["2", "0,8", "3,5"], fill: "#FFC857" },
  ];
  return (
    <svg
      className="l12-summary-art"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Kolom Panjang (m) berisi 2.000, 800, dan 3.500. Sebagai Panjang (km) isinya 2, 0,8, dan 3,5."
    >
      {columns.map(({ x, head, figures, fill }) => (
        <g key={head} {...INK} strokeWidth="1.8">
          <path d={`M${x} 144l10 10h150V26l-10-10v128Z`} fill="#DCE5EE" />
          <rect x={x} y="16" width="150" height="128" fill="#FFFFFF" />
          <rect x={x} y="16" width="150" height="35" fill={fill} />
          <path d={`M${x} 82h150M${x} 113h150`} stroke="#DCE5EE" />
          <g stroke="none" fill="#0E1A2B" textAnchor="middle" fontWeight="700">
            <text x={x + 75} y="39" fontSize="16">
              {head}
            </text>
            {figures.map((figure, i) => (
              <text key={figure} x={x + 75} y={73 + i * 31} fontSize="18">
                {figure}
              </text>
            ))}
          </g>
        </g>
      ))}
      <path d="M200 76h30v-9l18 15-18 15v-9h-30Z" fill="#009FE3" {...INK} strokeWidth="1.8" />
    </svg>
  );
}

const HOW_TO_COUNT = "Hitung di sini, lalu ketuk kotak yang mau diisi.";
const AMOUNT_WORDS = ["", "Satu", "Dua", "Tiga"];
const NO_TONS: readonly string[] = ["", "", "", ""];

export function Langkah12({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-2", LESSON_12_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [calculator, setCalculator] = useState(CALCULATOR_OFF);

  const [openNotes, setOpenNotes] = useState<readonly number[]>([]);
  const [fence, setFence] = useState("");
  const [fenceSent, setFenceSent] = useState(false);

  const [waterRound, setWaterRound] = useState(0);
  const [phoned, setPhoned] = useState<readonly number[]>([]);
  const [water, setWater] = useState("");
  const [waterSent, setWaterSent] = useState(false);

  const [harvestRound, setHarvestRound] = useState(0);
  const [tons, setTons] = useState(NO_TONS);
  const [tonsSent, setTonsSent] = useState(false);

  const [orderRound, setOrderRound] = useState(0);
  const [orderIds, setOrderIds] = useState(ORDER_IDS);
  const [asked, setAsked] = useState<readonly OrderId[]>([]);
  const [totals, setTotals] = useState<Readonly<Partial<Record<OrderId, string>>>>({});
  const [ordersSent, setOrdersSent] = useState(false);

  const save = () => {
    completeLangkah(1, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const clearCalculator = () => setCalculator(CALCULATOR_OFF);

  const goTo = (next: number) => {
    clearCalculator();
    setStep(next);
  };

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down to the calculator
  const send = (setSent: (sent: boolean) => void) => {
    setSent(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const nextWater = () => {
    clearCalculator();
    setWaterRound(waterRound + 1);
    setPhoned([]);
    setWater("");
    setWaterSent(false);
  };

  const nextHarvest = () => {
    clearCalculator();
    setHarvestRound(harvestRound + 1);
    setTons(NO_TONS);
    setTonsSent(false);
  };

  const nextOrders = (ids: readonly OrderId[]) => {
    clearCalculator();
    setOrderRound(orderRound + 1);
    setOrderIds(ids);
    setAsked([]);
    setTotals({});
    setOrdersSent(false);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setOpenNotes([]);
    setFence("");
    setFenceSent(false);
    nextWater();
    nextHarvest();
    nextOrders(ORDER_IDS);
    setIsCompleteView(false);
    clearStep();
  };

  const tools = (locked: boolean, paperName: string, paper: ReactNode) => (
    <DeskCalculator
      calculator={calculator}
      onKey={(key) => !locked && setCalculator(pressKey(calculator, key))}
      paperName={paperName}
      paper={paper}
    />
  );
  const taking = { calculator, onTaken: clearCalculator };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => goTo(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    const ordered = readNumber(fence);
    instruction = {
      task: "Berapa meter pagar yang kamu pesan?",
      how: "Tepi jurang di tiga kecamatan akan dipagari, dan rekapnya sudah di mejamu. Hitung di kalkulator, lalu ketuk kotak pesanan.",
    };
    const outcome = fenceSent ? fenceOutcome(ordered) : null;
    if (!fenceSent) {
      primaryLabel = "Kirim pesanan";
      primaryDisabled = !(ordered > 0);
      onPrimary = () => send(setFenceSent);
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Ganti pesanan";
      onPrimary = () => {
        clearCalculator();
        setFenceSent(false);
      };
    } else {
      feedback = {
        kind: "right",
        label: "Pagarnya sampai di ujung jurang.",
        whyText: "Angka 100 di rekap itu lembar, bukan meter. 100 lembar × 4 meter = 400 meter.",
        term: {
          lead: "Meter dan lembar namanya",
          name: "Satuan",
          note: "Yang diukur, misalnya panjang, namanya ukuran.",
        },
      };
    }
    screen = (
      <FenceScreen
        built={fenceSent ? ordered : 0}
        openNotes={openNotes}
        onNote={(note) =>
          setOpenNotes(openNotes.includes(note) ? openNotes.filter((other) => other !== note) : [...openNotes, note])
        }
        field={
          <div className="l12-field">
            <label htmlFor="l12-fence">Total pagar yang dipesan</label>
            <span>
              <AmountInput id="l12-fence" value={fence} locked={fenceSent} onChange={setFence} {...taking} /> meter
            </span>
          </div>
        }
        tools={tools(fenceSent, "Cara memakai kalkulator", HOW_TO_COUNT)}
      />
    );
  } else if (step === 1) {
    const current = waterCaseOf(waterRound);
    const extra = readNumber(water);
    instruction = {
      task: "Berapa liter air lagi yang harus dikirim ke posko?",
      how: `Tiga nagari sudah mengirim masing-masing ${current.jerigens} jerigen. Kalau itu sudah cukup, tulis 0.`,
    };
    const outcome = waterSent ? waterOutcome(current, extra) : null;
    if (!waterSent) {
      primaryLabel = "Kirim";
      primaryDisabled = Number.isNaN(extra);
      onPrimary = () => send(setWaterSent);
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Bantu posko lain";
      onPrimary = nextWater;
    } else {
      const [a, b, c] = current.nagari.map(({ liters }) => liters);
      feedback = {
        kind: "right",
        label: "Airnya cukup sampai sore.",
        whyText: `Sama-sama jerigen, tetapi isinya ${a}, ${b}, dan ${c} liter. Kalau isinya tidak ditulis, tanyakan dulu.`,
      };
    }
    screen = (
      <WaterScreen
        current={current}
        phoned={phoned}
        total={waterSent ? broughtLiters(current) + extra : null}
        onCall={(nagari) => !waterSent && !phoned.includes(nagari) && setPhoned([...phoned, nagari])}
        field={
          <div className="l12-field">
            <label htmlFor="l12-water">Air yang masih harus dikirim</label>
            <span>
              <AmountInput id="l12-water" value={water} locked={waterSent} onChange={setWater} {...taking} /> liter
            </span>
          </div>
        }
        tools={tools(waterSent, "Cara memakai kalkulator", HOW_TO_COUNT)}
      />
    );
  } else if (step === 2) {
    const notes = harvestCaseOf(harvestRound);
    const outcome = tonsSent ? harvestOutcome(notes, tons.map(readNumber)) : null;
    instruction = {
      task: "Di mana tempat jemur kopi dibangun?",
      how: "Isi kolom Panen (ton) dari catatan tiap kecamatan. Yang panennya paling banyak mendapat tempat jemur.",
    };
    if (!tonsSent) {
      primaryLabel = "Kirim tabel";
      primaryDisabled = !tons.every(isNumber);
      onPrimary = () => send(setTonsSent);
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Isi tabel musim lain";
      onPrimary = nextHarvest;
    } else {
      const smallest = notes.reduce((least, note) => (inTons(note) < inTons(least) ? note : least));
      const small = writeNumber(inTons(smallest));
      feedback = {
        kind: "right",
        label: `Tempat jemurnya dibangun di ${notes[topPlace(notes.map(inTons))].place}.`,
        whyText: `Satu kolom, satu satuan. Angka ${small} memang kecil, tetapi tidak keliru: ${writeHarvest(smallest)} sama dengan ${small} ton.`,
      };
    }
    screen = (
      <HarvestScreen
        notes={notes}
        outcome={outcome}
        solved={tonsSent && outcome === null}
        field={(row) => (
          <AmountInput
            name={`Panen ${notes[row].place} dalam ton`}
            value={tons[row]}
            locked={tonsSent}
            framed={outcome?.row === row}
            onChange={(value) => setTons(tons.map((other, i) => (i === row ? value : other)))}
            {...taking}
          />
        )}
        tools={tools(
          tonsSent,
          "Kertas satuan berat",
          <>
            1 ton = 10 kuintal
            <br />1 ton = 1.000 kg
          </>
        )}
      />
    );
  } else {
    const orders = orderIds.map((id) => orderOf(id, orderRound));
    if (!ordersSent) {
      const first = orderIds.length === ORDER_IDS.length;
      instruction = {
        task: `${AMOUNT_WORDS[orders.length]} pesanan ${first ? "menunggu totalnya" : "datang dengan angka baru"}.`,
        how: first
          ? "Isi totalnya, lalu kirim sekaligus. Akibatnya terlihat sesudah itu."
          : "Isi totalnya, lalu kirim lagi.",
      };
      primaryLabel = "Kirim pesanan";
      primaryDisabled = !orders.every(({ id }) => isNumber(totals[id] ?? ""));
      onPrimary = () => send(setOrdersSent);
      screen = (
        <OrderScreen
          orders={orders}
          asked={asked}
          onCall={(id) => !asked.includes(id) && setAsked([...asked, id])}
          field={({ id, name, unit }) => (
            <AmountInput
              name={`Total ${name.toLowerCase()} dalam ${unit}`}
              value={totals[id] ?? ""}
              locked={false}
              onChange={(value) => setTotals({ ...totals, [id]: value })}
              {...taking}
            />
          )}
          tools={tools(false, "Kertas satuan panjang", "1 km = 1.000 m")}
        />
      );
    } else {
      const missed = orders.filter((order) => orderProblem(order, readNumber(totals[order.id] ?? "")) !== null);
      if (missed.length > 0) {
        feedback = { kind: "wrong", label: `${AMOUNT_WORDS[missed.length]} pesanan belum pas.` };
        primaryLabel = "Terima pesanan baru";
        onPrimary = () => nextOrders(missed.map(({ id }) => id));
      } else {
        feedback = {
          kind: "right",
          label: "Semua pesanan pas.",
          whyText: "Km selalu bisa diubah ke m. KK tidak, karena isi tiap keluarga beda, jadi harus ditanyakan.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <OrderResults orders={orders} totals={totals} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="1.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_12_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan pesananmu."}
      canGoBack={step > 0}
      onBack={() => goTo(step - 1)}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Satuan"
          visual={<SummaryArt />}
          ruleText="Satu kolom, satu satuan, tertulis di judul kolom. Samakan dulu satuannya sebelum menjumlahkan, dan tanyakan kalau isinya belum jelas."
          conceptNote={
            <>
              Kalau satuan di judul kolom diganti, <strong>semua angkanya ikut diganti</strong>. Panjang adalah
              ukuran, yaitu apa yang diukur; m dan km adalah satuannya.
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
