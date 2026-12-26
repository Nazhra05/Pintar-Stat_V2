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
import { Person, Scene, personSrc, sceneSrc, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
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
import { CARD } from "./cards/card-5-2";
import "./langkah-5-2.css";

/* ---------- Guests and children ---------- */

type Holding = "float" | "ticket" | "coin" | "helmet";

/** Lies over the picture of a guest, which has the same size. */
const HOLDINGS: Readonly<Record<Exclude<Holding, "float">, string>> = {
  ticket: "held-ticket",
  coin: "held-coin",
  helmet: "worn-helmet",
};

/** So many different people of every age. */
const LOOKS = 4;
const GUEST = { width: 100, height: 140 };

function sizeOf(age: number): number {
  if (age < 2) return 0.58;
  if (age < 5) return 0.66;
  if (age < 10) return 0.76;
  return age < 15 ? 0.88 : 1;
}

function generationOf(age: number): "child" | "adult" | "elder" {
  if (age < 15) return "child";
  return age < 55 ? "adult" : "elder";
}

function Guest({ age, look, holding, sad = false }: { readonly age: number; readonly look: number; readonly holding?: Holding; readonly sad?: boolean }) {
  const state = holding === "float" ? "float" : sad ? "sad" : "glad";
  return (
    <span className="l52-person" style={{ "--l52-size": sizeOf(age) } as CSSProperties}>
      <Scene name={`guest-${generationOf(age)}-${look % LOOKS}-${state}`} {...GUEST} />
      {holding && holding !== "float" ? <Scene name={HOLDINGS[holding]} {...GUEST} /> : null}
    </span>
  );
}

function FloatAlone() {
  return <Scene className="l52-float" name="duck-float" width={104} height={84} />;
}

function Item({ id }: { readonly id: ItemId }) {
  return <Scene className="l52-item" name={`donated-${id}`} width={96} height={96} />;
}

/* ---------- The pictures of screen 4 ---------- */

interface TopicArt {
  /** Who tells how it went. */
  readonly who: PersonName;
  readonly served: string;
  readonly waiting: string;
  /** What is left over: helmets, flags, or ladders without work. */
  readonly spare: string;
}

const TOPIC_ART: Readonly<Record<Topic, TopicArt>> = {
  helmets: { who: "pupil", served: "worn-helmet", waiting: "worn-helmet", spare: "spare-helmet" },
  flags: { who: "head", served: "school-new-flag", waiting: "school-plain", spare: "spare-flag" },
  repairs: { who: "courier", served: "school-repaired", waiting: "school-damaged", spare: "spare-ladder" },
};

/** A child or a school, with or without what was promised. */
function Thing({ topic, served, i }: { readonly topic: Topic; readonly served: boolean; readonly i: number }) {
  if (topic === "helmets") return <Guest age={[8, 11, 6, 3, 7][i]} look={i + 1} holding={served ? "helmet" : undefined} sad={!served} />;
  return <Scene className="l52-school" name={TOPIC_ART[topic][served ? "served" : "waiting"]} width={120} height={132} />;
}

/** Three of them, with or without what they were promised, and who tells it. */
function RequestArt({ topic, picture, right }: { readonly topic: Topic; readonly picture: RequestPicture; readonly right: boolean }) {
  const served = { enough: 3, short: 2, over: 3, late: 0, queue: 0 }[picture];
  const things = picture === "queue" ? 5 : 3;
  return (
    <div className="l52-request-art" aria-hidden="true">
      <Person name={TOPIC_ART[topic].who} mood={right ? "glad" : "worried"} />
      <div>
        {Array.from({ length: things }, (_, i) => (
          <Thing key={i} topic={topic} served={i < served} i={i} />
        ))}
        {picture === "over" ? (
          <span className="l52-spares">
            {Array.from({ length: 5 }, (_, i) => (
              <Scene key={i} name={TOPIC_ART[topic].spare} width={56} height={56} />
            ))}
          </span>
        ) : null}
        {picture === "late" ? <Scene className="l52-clock" name="waiting-clock" width={112} height={112} /> : null}
      </div>
    </div>
  );
}

/** Pictures that only show after an answer. */
const LATER_PICTURES = [
  ...["child", "adult", "elder"].flatMap((generation) =>
    Array.from({ length: LOOKS }, (_, i) => ["glad", "sad", "float"].map((state) => `guest-${generation}-${i}-${state}`)).flat()
  ),
  ...Object.values(HOLDINGS),
  "hot-spring",
  "duck-float",
  "waiting-clock",
  ...Object.values(TOPIC_ART).flatMap(({ served, waiting, spare }) => [served, waiting, spare]),
].map(sceneSrc);
const LATER_FACES = ["announcer", "storekeeper", "pupil", "head", "courier"] as const;
const LATER = [
  ...new Set(LATER_PICTURES),
  ...LATER_FACES.flatMap((name) => [personSrc(name, "glad"), personSrc(name, "worried")]),
];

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
              <Guest age={age} look={i} />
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
  officer,
  title,
  wrong,
  guests,
}: {
  readonly officer: PersonName;
  readonly title: string;
  readonly wrong: boolean;
  readonly guests: readonly { readonly age: number; readonly look: number; readonly holding?: Holding; readonly odd: boolean }[];
}) {
  return (
    <div className={`l52-gate ${wrong ? "l52-here" : ""}`}>
      <Person name={officer} mood={wrong ? "worried" : "glad"} />
      <h2>{title}</h2>
      <ul>
        {guests.map(({ age, look, holding, odd }, i) => (
          <li key={look} className={odd ? "l52-odd" : ""} style={{ animationDelay: `${i * 60}ms` }}>
            <Guest age={age} look={look} holding={holding} sad={odd && holding !== "float" && holding !== "ticket"} />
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
          officer="announcer"
          title={floatRule(floatBelow)}
          wrong={floats !== floatsNeeded}
          guests={guests.slice(0, Math.max(floats, floatsNeeded)).map((guest) => {
            const has = guest.look < floats;
            return { ...guest, holding: has ? "float" : undefined, odd: has !== guest.age < floatBelow };
          })}
        />
        <Gate
          officer="storekeeper"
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
        <Strip art="hot-spring" title="Orangnya pulang, bukunya tinggal">
          Besok mereka datang lagi. Dua petugas menyiapkan pelampung dan karcis dari buku ini.
        </Strip>
      ) : null}
      <ul className="l52-board" aria-label="Papan di pintu kolam">
        <li>
          <FloatAlone />
          {floatRule(floatBelow)}
        </li>
        <li>
          <Scene className="l52-float" name="free-ticket" width={104} height={72} />
          {ticketRule(freeFrom)}
        </li>
      </ul>
      {phase === "arranging" ? <SpringPool ages={ages} ropes={ropes} onChange={onChange} /> : null}
      {book}
    </>
  );
}

/* ---------- Shared: a picture with what is going on ---------- */

function Strip({ art, title, children }: { readonly art: string; readonly title: string; readonly children: ReactNode }) {
  return (
    <div className="l52-strip">
      <Scene name={art} width={208} height={188} />
      <div aria-live="polite">
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  );
}

/* ---------- Screen 2: three pools, one order ---------- */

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
              <Guest key={i} age={age} look={i} holding="float" />
            ))}
          </div>
          {left < 0 ? (
            <div className="l52-edge">
              {children.slice(ordered).map((age, i) => (
                <Guest key={i} age={age} look={ordered + i} sad />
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
        <Strip art="duck-floats" title={`${floatRule(floatBelow)} tahun`}>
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
        <Scene className="l52-conveyor" name="conveyor-belt" width={1440} height={64} />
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
              <span className={`l52-front ${label ? "l52-front--named" : ""}`}>
                <Scene name="donation-box" width={420} height={204} />
                <span>{label?.name ?? "Taruh label"}</span>
              </span>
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
          <Thing topic={topic} served i={0} />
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
            <RequestArt topic={requests[i].topic} picture={picture} right={right} />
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

  usePicturesReady(LATER);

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
          card={CARD}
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
