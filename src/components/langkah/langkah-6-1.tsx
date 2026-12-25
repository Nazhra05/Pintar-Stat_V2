"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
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
import { MONTHS } from "@/domain/learning/kelas-4-2";
import {
  EMPTY_READING,
  FOLDER_IDS,
  FOLDER_NAMES,
  GIFTS,
  LESSON_61_TOTAL_STEPS,
  NOBODY_ASSIGNED,
  NO_GIFTS,
  READING_PARTS,
  READING_PART_NAMES,
  cakeCaseOf,
  cakeFolders,
  cakeOutcome,
  foundIn,
  giveTo,
  guestCaseOf,
  guestResults,
  guestsMissed,
  isOldest,
  readingCaseOf,
  readingOutcome,
  schoolCaseOf,
  schoolOutcome,
  tripCaseOf,
  tripOutcome,
  type Assignment,
  type CakeCase,
  type FolderId,
  type Folders,
  type Gift,
  type Gifts,
  type GuestCase,
  type GuestResult,
  type Outcome,
  type Reading,
  type ReadingCase,
  type ReadingPart,
  type SchoolCase,
  type SchoolPlace,
  type SchoolThing,
  type TripCase,
  type TripThing,
} from "@/domain/learning/kelas-6-1";
import "./langkah-6-1.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l61-art ${className}`} viewBox={box} aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

/* ---------- People ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/** Stands with the feet on (x, y). The name decides the looks, so the same person always looks the same. */
function Person({
  who,
  x,
  y,
  size = 1,
  woman = /^(Bu|Uni|Nek|Rika)/.test(who),
  old = who.startsWith("Nek"),
}: {
  readonly who: string;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly woman?: boolean;
  readonly old?: boolean;
}) {
  const seed = [...who].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const covered = woman && seed % 4 !== 0;
  const hair = old ? "#DCE5EE" : "#2B2118";
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {woman && !covered ? <path d="M-6-10v-12a6 6 0 0 1 12 0v12Z" fill={hair} /> : null}
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {woman && !covered ? <path d="M-4.7-20.5c0-7 9.4-7 9.4 0-3-.6-5-1.8-6-3-1 1.4-2 2.2-3.4 3Z" fill={hair} /> : null}
      {!woman && !old && seed % 3 === 0 ? <path d="M-4.7-21.5v-4.4c3-1.5 6.4-1.5 9.4 0v4.4c-3-1.2-6.4-1.2-9.4 0Z" fill="#0E1A2B" /> : null}
      {!woman && (old || seed % 3 !== 0) ? <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={hair} /> : null}
    </g>
  );
}

/** A child from the waist up, behind whatever ends at y. */
function Child({ seed, x, y }: { readonly seed: number; readonly x: number; readonly y: number }) {
  const covered = seed % 3 === 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-5.5 0v-3a5.5 5.5 0 0 1 11 0v3Z" fill="#FFFFFF" />
      {covered ? <path d="M-5.6-4c-1-8 1.6-12 5.6-12s6.6 4 5.6 12c-3.4 2-7.8 2-11.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-10.4" r={covered ? 3.4 : 4.5} fill={pick(SKINS, seed * 7 + 1)} />
      {covered ? null : <path d="M-4.6-10.4c-.4-7 9.6-7 9.2 0-1.6-.6-2.6-1.6-3-2.6-1.8 1.4-3.8 2-6.2 2.6Z" fill="#2B2118" />}
    </g>
  );
}

/* ---------- Things, standing on (0, 0) ---------- */

const TROPHY = (
  <>
    <path d="M-7 0h14v-4H-7Z" fill="#0073A8" />
    <path d="M-2-4h4v-5h-4Z" fill="#F59E0B" />
    <path d="M-8-22c-6-1-6 8 2 8M8-22c6-1 6 8-2 8" fill="none" strokeWidth="1.8" />
    <path d="M-8-25H8c0 10-3 16-8 16s-8-6-8-16Z" fill="#FFC857" />
  </>
);

const BOOK_COLORS = ["#009FE3", "#FF7970", "#36B9A0", "#8F83F2"];

function Books({ count }: { readonly count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <g key={i} transform={`translate(${(i % 2) * 2 - 1} ${i * -5})`}>
      <path d="M-11 0v-5h22v5Z" fill={pick(BOOK_COLORS, i)} />
      <path d="M-11-5l4-3h22l-4 3Z" fill="#FFF8E6" />
      <path d="M11-5l4-3v5l-4 3Z" fill="#FFFFFF" />
    </g>
  ));
}

const COMPUTER = (
  <>
    <path d="M-5 0H5L3-5h-6Z" fill="#7B8CA0" />
    <path d="M-13-23h26v18h-26Z" fill="#4A5B70" />
    <path d="M-10-20h20v12h-20Z" fill="#BAE6FD" />
    <path d="M13-23l4-3v18l-4 3Z" fill="#0E1A2B" />
  </>
);

function Balls({ count }: { readonly count: number }) {
  return Array.from({ length: count }, (_, i) => {
    const row = i < 4 ? 0 : i < 7 ? 1 : 2;
    const x = [i, i - 3.5, i - 6][row] * 11 - 16;
    return (
      <g key={i} transform={`translate(${x} ${-5.5 - row * 9})`}>
        <circle r="5.5" fill="#FFFFFF" />
        <path d="M0-2.4 2.3-.7 1.4 2h-2.8l-.9-2.7Z" fill="#0E1A2B" />
      </g>
    );
  });
}

/** What the learner sends. */
const HELP_ART: Readonly<Record<SchoolThing, ReactNode>> = {
  teacher: (
    <>
      <Person who="Pak Rendi" x={-4} y={0} size={1.25} />
      <path d="M6-13v-3h6v3" fill="none" />
      <path d="M2-13h14V0H2Z" fill="#D9A05B" />
      <path d="M2-7h14" />
    </>
  ),
  book: <Books count={4} />,
  computer: COMPUTER,
  ball: (
    <>
      <path d="M-10 0c-4-8-2-17 3-19H7c5 2 7 11 3 19Z" fill="#F0C48A" />
      <path d="M-7-19l-2-5H9l-2 5Z" fill="#D9A05B" />
      <circle cy="-26" r="5.5" fill="#FFFFFF" />
      <path d="M0-28.4 2.3-26.7 1.4-24h-2.8l-.9-2.7Z" fill="#0E1A2B" />
    </>
  ),
};

/* ---------- Three folders behind a table ---------- */

const FOLDER_COLORS: Readonly<Record<FolderId, readonly [string, string]>> = {
  collecting: ["#BFE9DE", "#36B9A0"],
  columns: ["#BAE6FD", "#009FE3"],
  counting: ["#C7C0FA", "#8F83F2"],
};

function FolderArt({ id }: { readonly id: FolderId }) {
  const [front, back] = FOLDER_COLORS[id];
  return (
    <Art box="0 0 40 32" className="l61-folder-art">
      <path d="M3 28V5h11l4 4h17v19Z" fill={back} />
      <path d="M8 8h22v14H8Z" fill="#FFFFFF" />
      <path d="M3 29 8 14h31l-5 15Z" fill={front} />
    </Art>
  );
}

function FolderRow({ folders }: { readonly folders: Folders }) {
  const [open, setOpen] = useState<FolderId | null>(null);
  return (
    <div className="l61-folders">
      {FOLDER_IDS.map((id) => (
        <Fragment key={id}>
          <button type="button" className="l61-folder" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>
            <FolderArt id={id} />
            {FOLDER_NAMES[id]}
          </button>
          {open === id ? (
            <dl className="l61-sheet">
              {folders[id].map(([entry, text]) => (
                <div key={entry}>
                  <dt>{entry}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </Fragment>
      ))}
    </div>
  );
}

/** A table with nothing but one name and its figure. */
function OneFigure({ name, figure }: { readonly name: string; readonly figure: string }) {
  return (
    <table className="l61-table l61-table--one">
      <tbody>
        <tr>
          <th scope="row">{name}</th>
          <td>{figure}</td>
        </tr>
      </tbody>
    </table>
  );
}

function Strip({ art, children }: { readonly art: ReactNode; readonly children: ReactNode }) {
  return (
    <div className="l61-strip">
      {art}
      <p>{children}</p>
    </div>
  );
}

/* ---------- Something to carry ---------- */

function targetAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l61-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-target]"), info);
}

/** Tap it and then a target, or drag it there. Once it lies on one, a tap takes it back. */
function Tile({
  label,
  held,
  placed,
  locked = false,
  onTap,
  onLift,
  onHover,
  onDrop,
  children,
}: {
  readonly label: string;
  readonly held: boolean;
  readonly placed: boolean;
  readonly locked?: boolean;
  readonly onTap: () => void;
  readonly onLift: () => void;
  readonly onHover: (target: number | null) => void;
  readonly onDrop: (target: number | null) => void;
  readonly children: ReactNode;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l61-tile"
      aria-label={label}
      aria-pressed={placed ? undefined : held}
      disabled={locked}
      drag={!locked}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.04, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
        onLift();
      }}
      onDrag={(event, info) => onHover(targetAt(event, info))}
      onDragEnd={(event, info) => onDrop(targetAt(event, info))}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      {children}
    </motion.button>
  );
}

/* ---------- Screen 1 ---------- */

/** How many children there are, from the best place to the neediest, where the figure counts children. */
const CROWDS = [3, 5, 9, 12];
const IN_WINDOWS = [37, 49, 68, 80, 99, 111].map((x) => [x, 88] as const);
const ON_ROOF = [50, 84, 118].map((x) => [x, 28] as const);
const IN_LINE = [52, 66, 80, 94].map((x) => [x, 122] as const);

function School({ thing, place, holds }: { readonly thing: SchoolThing; readonly place: SchoolPlace; readonly holds: Gift }) {
  const counted = thing === "teacher" || thing === "computer";
  const spots = thing === "computer" ? [...IN_LINE, ...IN_WINDOWS, ...ON_ROOF] : [...IN_WINDOWS, ...ON_ROOF, ...IN_LINE];
  // Beside a pile of books or balls always the same four, right of the pile
  const children = (counted ? spots.slice(0, CROWDS[place.rank]) : IN_WINDOWS.slice(2)).map(([x, y], i) => ({ x, y, seed: i + place.rank }));
  const draw = (behind: boolean) =>
    children.filter(({ y }) => (y === 122) !== behind).map(({ x, y, seed }) => <Child key={`${x} ${y}`} seed={seed} x={x} y={y} />);
  return (
    <Art box="0 0 172 134">
      <path d="M2 106 86 78l84 28-84 27Z" fill="#BFE9DE" />
      <path d="M22 50h104v56H22Z" fill="#EBF8FE" />
      <path d="M126 50l18-14v56l-18 14Z" fill="#B8C6D6" />
      <path d="M30 62h26v26H30ZM61 62h26v26H61ZM92 62h26v26H92Z" fill="#005A85" />
      <path d="M14 50 36 26h118l-20 24Z" fill="#FF7970" />
      <path d="M14 50h120v6H14Z" fill="#FFC4BF" />
      <path d="M134 50l20-24v6l-20 24Z" fill="#C23B32" />
      {draw(true)}
      <path d="M28 88h92v4H28Z" fill="#FFFFFF" />
      {thing === "teacher" ? <Person who="Bu Hilda" x={128} y={122} size={1.25} /> : null}
      <g transform="translate(30 124)">
        {thing === "book" ? <Books count={place.figure} /> : null}
        {thing === "computer" ? COMPUTER : null}
        {thing === "ball" ? <Balls count={place.figure} /> : null}
      </g>
      {draw(false)}
      {holds === "trophy" ? (
        <g className="l61-arrives">
          <g transform="translate(74 112)">{TROPHY}</g>
        </g>
      ) : (
        <g className="l61-arrives">
          <g transform="translate(150 120)">{HELP_ART[thing]}</g>
        </g>
      )}
    </Art>
  );
}

function SchoolScene({
  current,
  gifts,
  sent,
  onChange,
}: {
  readonly current: SchoolCase;
  readonly gifts: Gifts;
  readonly sent: boolean;
  readonly onChange: (gifts: Gifts) => void;
}) {
  const [held, setHeld] = useState<Gift | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const { thing, measure, help, places, folders } = current;
  const words: Readonly<Record<Gift, string>> = { trophy: "piala", help };
  const give = (gift: Gift, row: number | null) => {
    if (row !== null) onChange(giveTo(gifts, gift, row));
    setHeld(null);
    setOver(null);
  };
  const tile = (gift: Gift) => {
    const row = gifts[gift];
    return (
      <Tile
        key={gift}
        label={row === null ? `Pegang ${words[gift]}` : `Ambil kembali ${words[gift]} dari ${places[row].place}`}
        held={held === gift}
        placed={row !== null}
        locked={sent}
        onTap={() => (row === null ? setHeld(held === gift ? null : gift) : onChange(giveTo(gifts, gift, null)))}
        onLift={() => setHeld(gift)}
        onHover={setOver}
        onDrop={(at) => give(gift, at)}
      >
        <Art box="-19 -34 38 36">{gift === "trophy" ? TROPHY : HELP_ART[thing]}</Art>
        {row === null ? <span>{words[gift]}</span> : null}
      </Tile>
    );
  };
  return (
    <>
      {sent ? (
        <div className="l61-schools" aria-live="polite">
          {GIFTS.map((gift) => {
            const place = places[gifts[gift] ?? 0];
            const fits = place.rank === (gift === "trophy" ? 0 : 3);
            return (
              <figure key={gift} className={fits ? "" : "l61-here"}>
                <School thing={thing} place={place} holds={gift} />
                <figcaption>{place.place}</figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <>
          <p className="l61-words">Pialanya untuk kecamatan yang paling baik, {help} untuk yang paling membutuhkan.</p>
          <div className="l61-tray" role="group" aria-label="Yang dibagikan">
            {GIFTS.map((gift) => (gifts[gift] === null ? tile(gift) : <span key={gift} />))}
          </div>
        </>
      )}
      <table className="l61-table">
        <thead>
          <tr>
            <th scope="col">Kecamatan</th>
            <th scope="col">{measure}</th>
            <th scope="col">Kiriman</th>
          </tr>
        </thead>
        <tbody>
          {places.map(({ place, figure }, row) => {
            const here = GIFTS.find((gift) => gifts[gift] === row);
            return (
              <tr key={place} data-target={row} className={over === row ? "l61-over" : ""}>
                <th scope="row">{place}</th>
                <td>{figure}</td>
                <td>
                  <div className={`l61-slot ${here ? "l61-slot--full" : ""}`}>
                    {here ? tile(here) : null}
                    {held !== null && !sent ? (
                      <button type="button" className="l61-give" aria-label={`Kirim ke ${place}`} onClick={() => give(held, row)} />
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <FolderRow folders={folders} />
    </>
  );
}

/* ---------- Screen 2 ---------- */

/** More than these do not fit on the cake. */
const MOST_CANDLES = 60;

function Cake({ candles }: { readonly candles: number }) {
  return (
    <>
      <path d="M-22-16v12c0 7 44 7 44 0v-12Z" fill="#FFC4BF" />
      <ellipse cy="-16" rx="22" ry="5.6" fill="#FFFFFF" />
      <path d="M-22-13c4 6 7 1 11 5s7 0 11 2 7-1 11-2 7-1 11-5" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      {Array.from({ length: Math.min(candles, MOST_CANDLES) }, (_, i) => (
        <g key={i} transform={`translate(${((i % 15) + Math.max(0, 15 - candles) / 2) * 2.3 - 17} ${Math.floor(i / 15) * 2 - 19.5})`} strokeWidth=".5">
          <path d="M0 0v-7h1.5v7Z" fill={pick(["#FF7970", "#009FE3", "#36B9A0"], i)} />
          <circle cx=".75" cy="-8.6" r="1.1" fill="#FFC857" stroke="#F59E0B" />
        </g>
      ))}
    </>
  );
}

function CakeDoor({ current, row }: { readonly current: CakeCase; readonly row: number }) {
  const { name, woman, shown, age } = current.residents[row];
  const passedOver = shown !== current.code && !isOldest(current, row);
  const oldest = current.residents.find((_, i) => isOldest(current, i));
  return (
    <Art box="0 0 190 122" className="l61-door">
      <path d="M2 108 96 84l92 24-92 14Z" fill="#BFE9DE" />
      <path d="M18 40h112v68H18Z" fill="#FFF8E6" />
      <path d="M130 40l18-13v68l-18 13Z" fill="#F0C48A" />
      <path d="M8 40 32 12h126l-18 28Z" fill="#009FE3" />
      <path d="M8 40h132v6H8Z" fill="#BAE6FD" />
      <path d="M140 40l18-28v6l-18 28Z" fill="#0073A8" />
      <path d="M72 54h36v54H72Z" fill="#005A85" />
      <path d="M72 54 58 60v52l14-4Z" fill="#D9A05B" />
      <Person who={name} woman={woman} old={age >= 60} x={90} y={108} size={age < 15 ? 1.25 : 1.75} />
      <path d="M24 58h26v26H24Z" fill="#005A85" />
      {passedOver && oldest ? (
        <svg x="24" y="58" width="26" height="26" viewBox="0 0 26 26">
          <Person who={oldest.name} woman={oldest.woman} old x={13} y={40} size={1.35} />
        </svg>
      ) : null}
      <path d="M22 84h30v4H22Z" fill="#FFFFFF" />
      <g className="l61-arrives">
        <g transform="translate(140 116)">
          <Cake candles={shown} />
        </g>
      </g>
    </Art>
  );
}

function CakeScene({
  current,
  row,
  outcome,
  sent,
  onChoose,
}: {
  readonly current: CakeCase;
  readonly row: number | null;
  readonly outcome: Outcome | null;
  readonly sent: boolean;
  readonly onChoose: (row: number | null) => void;
}) {
  return (
    <>
      {sent && row !== null ? (
        <div className={outcome ? "l61-here" : ""}>
          <CakeDoor current={current} row={row} />
        </div>
      ) : (
        <Strip art={<Art box="-26 -32 52 36"><Cake candles={12} /></Art>}>
          Satu kue untuk warga yang paling tua di jorong ini. Lilinnya sebanyak umur di tabel.
        </Strip>
      )}
      <table className="l61-table l61-table--people">
        <thead>
          <tr>
            <th scope="col">Nama</th>
            <th scope="col">Umur</th>
            <th scope="col">Kue</th>
          </tr>
        </thead>
        <tbody>
          {current.residents.map(({ name, shown }, i) => (
            <tr key={name} className={row === i ? "l61-chosen" : ""}>
              <th scope="row">{name}</th>
              <td>{shown}</td>
              <td>
                <button
                  type="button"
                  className="l61-button"
                  aria-label={`Antar kue ke ${name}`}
                  aria-pressed={row === i}
                  disabled={sent}
                  onClick={() => onChoose(row === i ? null : i)}
                >
                  Antar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <FolderRow folders={cakeFolders(current)} />
    </>
  );
}

/* ---------- Screen 3 ---------- */

function Calendar({ month }: { readonly month: string }) {
  return (
    <Art box="0 0 76 72">
      <path d="M8 14h54v50H8Z" fill="#FFFFFF" />
      <path d="M62 14l8-6v50l-8 6Z" fill="#B8C6D6" />
      <path d="M8 14l8-6h54l-8 6Z" fill="#FFFFFF" />
      <path d="M8 14h54v14H8Z" fill="#FF7970" />
      <path d="M22 18V8M48 18V8" strokeWidth="2.4" />
      <text x="35" y="52" textAnchor="middle" fontSize="19" fontWeight="700" fill="#0E1A2B" stroke="none">
        {month.slice(0, 3)}
      </text>
    </Art>
  );
}

/** One piece of what lies on the vehicle, about 14 wide, standing on (0, 0). */
const LOADS: Readonly<Record<TripThing, ReactNode>> = {
  durian: (
    <>
      <path d="M-8-1l1-4-2-2 3-2v-3l4 1 2-3 2 3 4-1v3l3 2-2 2 1 4Z" fill="#B7A93A" />
      <path d="M-4-1c1-6 7-6 8 0Z" fill="#FFF8E6" />
    </>
  ),
  kite: (
    <>
      <path d="M0-14 7-7 0 0-7-7Z" fill="#8F83F2" />
      <path d="M0-14V0M-7-7H7" />
    </>
  ),
  angler: (
    <>
      <path d="M-5-13H5L3 0h-6Z" fill="#F59E0B" />
      <path d="M-6-13H6M1-13l3-6" />
    </>
  ),
  tent: (
    <>
      <path d="M-8-7H5v7H-8Z" fill="#D9A05B" />
      <ellipse cx="5" cy="-3.5" rx="2.6" ry="3.5" fill="#FFF8E6" />
    </>
  ),
};

/** Those whom the vehicle comes for, standing on (0, 0). */
function Visitor({ thing, i }: { readonly thing: TripThing; readonly i: number }) {
  if (thing === "tent") {
    return (
      <>
        <path d="M-11 0 0-20 11 0Z" fill={pick(SHIRTS, i)} />
        <path d="M11 0 0-20l7-3 11 19Z" fill="#DCE5EE" />
        <path d="M-4 0 0-11 4 0Z" fill="#0E1A2B" />
      </>
    );
  }
  return (
    <>
      <Person who={`${i % 2 ? "Bu" : "Pak"} ${"DGHJL"[i % 5]}${i}`} x={0} y={0} />
      {thing === "durian" ? <g transform="translate(9 0) scale(.9)">{LOADS.durian}</g> : null}
      {thing === "kite" ? (
        <>
          <path d="M5-10 11-34" fill="none" strokeWidth=".8" />
          <g transform="translate(11 -32) scale(.7)">{LOADS.kite}</g>
        </>
      ) : null}
      {thing === "angler" ? <path d="M4-10 14-28c3 6 3 14 2 26" fill="none" /> : null}
    </>
  );
}

const SLEEPING_CAT = (
  <>
    <path d="M14-3c8 0 9-8 4-9" fill="none" strokeWidth="3" />
    <path d="M-15 0c-4-12 6-15 14-14 10 0 16 4 16 14Z" fill="#F0A050" />
    <path d="M-20-9l1-6 4 3h4l4-3 1 6c1 12-15 12-14 0Z" fill="#F0A050" />
    <path d="M-17-7h3M-11-7h3" />
    <path d="M22-20h5l-5 6h5M30-31h6l-6 7h6" fill="none" />
  </>
);

/** Whether the vehicle brings its load, instead of fetching it. */
const BRINGS: Readonly<Record<TripThing, boolean>> = { durian: false, kite: false, angler: true, tent: true };

function Trip({ current, month }: { readonly current: TripCase; readonly month: number }) {
  const { thing, count, near } = current;
  const found = foundIn(current, month);
  const crowd = found === count ? 9 : found === near ? 5 : found;
  const busy = found === count ? 14 : found === near ? 5 : 0;
  const load = BRINGS[thing] ? 14 - busy : busy;
  return (
    <Art box="0 0 220 104" className="l61-trip">
      <path d="M0 92 52 48h168l-34 52H0Z" fill="#DCE5EE" stroke="none" />
      {Array.from({ length: crowd }, (_, i) => (
        <g key={i} transform={`translate(${144 + (i % 3) * 25 - Math.floor(i / 3) * 5} ${58 + Math.floor(i / 3) * 18})`}>
          <Visitor thing={thing} i={i} />
        </g>
      ))}
      <g className="l61-drives">
        {Array.from({ length: load }, (_, i) => (
          <g key={i} transform={`translate(${16 + (i % 7) * 11 + (i > 6 ? 4 : 0)} ${i > 6 ? 46 : 56})`}>
            {LOADS[thing]}
          </g>
        ))}
        {found !== count && found !== near ? (
          <g transform={`translate(46 ${load > 7 ? 36 : 54})`}>{SLEEPING_CAT}</g>
        ) : null}
        <path d="M8 54h82v24H8Z" fill="#36B9A0" />
        <path d="M8 62h82M34 54v24M62 54v24" stroke="#0F766E" />
        <path d="M90 78V42h20l14 18v18Z" fill="#FFC857" />
        <path d="M97 47h11l9 12H97Z" fill="#BAE6FD" />
        <circle cx="28" cy="80" r="9" fill="#4A5B70" />
        <circle cx="28" cy="80" r="3" fill="#FFFFFF" />
        <circle cx="104" cy="80" r="9" fill="#4A5B70" />
        <circle cx="104" cy="80" r="3" fill="#FFFFFF" />
      </g>
    </Art>
  );
}

function TripScene({
  current,
  month,
  outcome,
  sent,
  onChoose,
}: {
  readonly current: TripCase;
  readonly month: number | null;
  readonly outcome: Outcome | null;
  readonly sent: boolean;
  readonly onChoose: (month: number) => void;
}) {
  const { name, count, now, plan, folders } = current;
  return (
    <>
      {sent && month !== null ? (
        <div className={outcome ? "l61-here" : ""}>
          <Trip current={current} month={month} />
        </div>
      ) : (
        <Strip art={<Calendar month={MONTHS[now]} />}>
          Sekarang bulan {MONTHS[now]}. {plan}
        </Strip>
      )}
      <OneFigure name={name} figure={String(count)} />
      <FolderRow folders={folders} />
      <div className="l61-months" role="group" aria-label="Bulan datangnya">
        {MONTHS.map((one, i) => (
          <button key={one} type="button" className="l61-button" aria-pressed={month === i} disabled={sent} onClick={() => onChoose(i)}>
            {one}
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- Screen 4 ---------- */

/** What each reader holds after reading: something that fits, or not. */
const ACT_ART: Readonly<Record<ReadingPart, Readonly<Record<"right" | "wrong", ReactNode>>>> = {
  meaning: {
    right: (
      <>
        <path d="M36 44V30h12v14ZM50 44V30h12v14ZM43 28V14h12v14Z" fill="#F0C48A" />
        <path d="M42 30v5M56 30v5M49 14v5" />
      </>
    ),
    wrong: (
      <>
        <path d="M36 44V30h12v14Z" fill="#F0C48A" />
        <path d="M42 30v5" />
        <path d="M50 44V30h12v14ZM43 28V14h12v14Z" fill="none" stroke="#F59E0B" strokeDasharray="3 3" strokeWidth="1.8" />
      </>
    ),
  },
  direction: {
    right: (
      <>
        <path d="M44 28l-4 16 9-4 9 4-4-16Z" fill="#009FE3" />
        <circle cx="49" cy="22" r="11" fill="#FFC857" />
        <path d="M43 22l4 4 8-8" fill="none" strokeWidth="2.4" />
      </>
    ),
    wrong: (
      <>
        <path d="M44 28l-4 16 9-4 9 4-4-16Z" fill="#009FE3" />
        <circle cx="49" cy="22" r="11" fill="#FFC857" />
        <path d="M50 11l-4 7 6 4-5 11" fill="none" strokeWidth="2" />
      </>
    ),
  },
  limit: {
    right: (
      <>
        <path d="M34 10h30v20H46l-8 7v-7h-4Z" fill="#FFFFFF" />
        <path d="M46 17c0-4 7-4 7 0 0 3-3.5 2-3.5 5M49.5 25.5v.1" fill="none" strokeWidth="2.2" />
      </>
    ),
    wrong: (
      <>
        <path d="M34 10l6 2 4-5 5 4 6-5 2 6 7 1-3 6 4 5-7 2-1 6-7-3-6 4-3-5-8 7 2-9-5-3 5-4Z" fill="#FFC4BF" />
        <path d="M44 14v8M44 25.5v.1M54 14v8M54 25.5v.1" strokeWidth="2.6" />
      </>
    ),
  },
};

function ReadingScene({
  current,
  reading,
  sent,
  onChange,
}: {
  readonly current: ReadingCase;
  readonly reading: Reading;
  readonly sent: boolean;
  readonly onChange: (next: Partial<Reading>) => void;
}) {
  const { name, percent, readers, options, folders } = current;
  return (
    <>
      <ul className="l61-readers" aria-live="polite">
        {READING_PARTS.map((part) => {
          const chosen = sent ? options[part][reading[part] ?? 0] : null;
          return (
            <li key={part} className={chosen && !chosen.right ? "l61-here" : ""}>
              <Art box={chosen ? "0 0 68 48" : "0 0 34 48"}>
                <Person who={readers[part].name} x={17} y={46} size={1.55} />
                {chosen ? ACT_ART[part][chosen.right ? "right" : "wrong"] : null}
              </Art>
              <p>{chosen ? chosen.act : readers[part].plan}</p>
            </li>
          );
        })}
      </ul>
      <OneFigure name={name} figure={`${percent}%`} />
      <FolderRow folders={folders} />
      <div className="l61-note">
        {READING_PARTS.map((part) => (
          <div key={part} role="group" aria-label={READING_PART_NAMES[part]}>
            <h2>{READING_PART_NAMES[part]}</h2>
            {options[part].map(({ text }, i) => (
              <button
                key={text}
                type="button"
                className="l61-button"
                aria-pressed={reading[part] === i}
                disabled={sent}
                onClick={() => onChange({ [part]: i })}
              >
                {text}
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- Screen 5 ---------- */

function GuestScene({
  current,
  assignment,
  onChange,
}: {
  readonly current: GuestCase;
  readonly assignment: Assignment;
  readonly onChange: (assignment: Assignment) => void;
}) {
  const [held, setHeld] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const { table, guests } = current;
  const assign = (guest: number, folder: FolderId | null) =>
    onChange(assignment.map((one, i) => (i === guest ? folder : one)));
  const give = (guest: number, target: number | null) => {
    if (target !== null) assign(guest, FOLDER_IDS[target]);
    setHeld(null);
    setOver(null);
  };
  const tile = (guest: number) => {
    const { name, question } = guests[guest];
    const folder = assignment[guest];
    return (
      <Tile
        key={name}
        label={folder === null ? `Pilih ${name}: ${question}` : `Ambil kembali ${name} dari ${FOLDER_NAMES[folder]}: ${question}`}
        held={held === guest}
        placed={folder !== null}
        onTap={() => (folder === null ? setHeld(held === guest ? null : guest) : assign(guest, null))}
        onLift={() => setHeld(guest)}
        onHover={setOver}
        onDrop={(target) => give(guest, target)}
      >
        <Art box="0 0 26 40">
          <Person who={name} x={13} y={39} size={1.3} />
        </Art>
        <span>
          <strong>{name}</strong> {question}
        </span>
      </Tile>
    );
  };
  return (
    <>
      <p className="l61-words">Keempat tamu memegang tabel yang sama: {table}.</p>
      <div className="l61-guests" role="group" aria-label="Tamu yang menunggu">
        {guests.map((_, i) => (assignment[i] === null ? tile(i) : null))}
      </div>
      <div className="l61-targets">
        {FOLDER_IDS.map((id, target) => (
          <div
            key={id}
            data-target={target}
            className={`l61-target ${over === target ? "l61-over" : ""}`}
            role="group"
            aria-label={`Map ${FOLDER_NAMES[id]}`}
          >
            <h2>
              <FolderArt id={id} />
              {FOLDER_NAMES[id]}
            </h2>
            {guests.map((_, i) => (assignment[i] === id ? tile(i) : null))}
            {held !== null ? (
              <button
                type="button"
                className="l61-give"
                aria-label={`Beri ${guests[held].name} map ${FOLDER_NAMES[id]}`}
                onClick={() => give(held, target)}
              />
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}

function GuestResults({ results }: { readonly results: readonly GuestResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat tamu">
      <ul className="l61-outcomes">
        {results.map(({ name, right, found, act, yours, real }) => (
          <li key={name} className={right ? "l61-outcome--right" : "l61-outcome--wrong"}>
            <Art box="0 0 26 40">
              <Person who={name} x={13} y={39} size={1.3} />
            </Art>
            <div>
              <h2>{act}</h2>
              <p>Di mapnya tertulis: “{found}”</p>
              {right ? null : (
                <dl>
                  <dt>Map darimu</dt>
                  <dd>{FOLDER_NAMES[yours]}</dd>
                  <dt>Jawabannya di</dt>
                  <dd>{FOLDER_NAMES[real]}</dd>
                </dl>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** One table with its three folders. */
function SummaryArt() {
  return (
    <svg
      className="l61-summary-art"
      viewBox="0 0 440 176"
      role="img"
      aria-label="Satu tabel dengan tiga map: metadata kegiatan, metadata variabel, dan metadata indikator."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M150 12h140v62H150Z" fill="#FFFFFF" />
        <path d="M290 12l12-8v62l-12 8ZM150 12l12-8h140l-12 8Z" fill="#DCE5EE" />
        <path d="M150 12h140v16H150Z" fill="#BAE6FD" />
        <path d="M150 43h140M150 58h140M220 12v62" />
        <path d="M220 74v14M72 100V88h296v12M220 88v12" fill="none" stroke="#7B8CA0" />
      </g>
      {FOLDER_IDS.map((id, i) => {
        const [front, back] = FOLDER_COLORS[id];
        return (
          <g key={id} transform={`translate(${22 + i * 148} 98)`}>
            <g {...INK} strokeWidth="1.8">
              <path d="M0 54V4h30l8 8h58v42Z" fill={back} />
              <path d="M10 9h74v32H10Z" fill="#FFFFFF" />
              <path d="M0 56 10 24h96L96 56Z" fill={front} />
              {id === "collecting" ? <path d="M42 33h18v14H42ZM42 38h18M47 33v-3M55 33v-3" fill="#FFFFFF" /> : null}
              {id === "columns" ? <path d="M42 31h20v17H42ZM42 36h20M52 31v17" fill="#FFFFFF" /> : null}
              {id === "counting" ? <path d="M43 40h18M52 33.5v.1M52 46.5v.1" strokeWidth="3.4" /> : null}
            </g>
            <text x="48" y="73" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0E1A2B">
              {{ collecting: "Kegiatan", columns: "Variabel", counting: "Indikator" }[id]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly gifts: Gifts;
  readonly resident: number | null;
  readonly month: number | null;
  readonly reading: Reading;
  readonly assignment: Assignment;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  gifts: NO_GIFTS,
  resident: null,
  month: null,
  reading: EMPTY_READING,
  assignment: NOBODY_ASSIGNED,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_61_TOTAL_STEPS }, () => newWork(0));

export function Langkah61({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-6-1", LESSON_61_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(6, 1)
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

  /** The result card and the button after sending, on the first four screens. */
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
    const current = schoolCaseOf(round);
    const { trophy, help } = work.gifts;
    instruction = {
      task: "Bagikan satu piala dan satu bantuan.",
      how: "Tiap kecamatan menerima paling banyak satu kiriman. Ketuk kirimannya, lalu ketuk tempatnya.",
    };
    if (sent && trophy !== null && help !== null) {
      hint = {
        explain: "Angka besar bisa berarti kabar baik, bisa juga kabar buruk. Cara membacanya dicatat di salah satu map di bawah tabel. Ketuk mapnya untuk membuka.",
        ask: "Kalau angkanya makin besar, keadaan muridnya makin baik atau makin buruk?",
      };
      judge(schoolOutcome(current, trophy, help), "Coba di sekolah lain", {
        kind: "right",
        label: `Piala untuk ${current.places[trophy].place}, ${current.help} untuk ${current.places[help].place}.`,
        whyText: `Untuk ${current.measure.toLowerCase()}, makin ${current.good === "low" ? "kecil" : "besar"} makin baik. Di tabel lain bisa sebaliknya.`,
        term: { lead: "Cara menghitung dan membaca sebuah angka dicatat di", name: "Metadata indikator" },
      });
    } else {
      primaryLabel = "Kirim keduanya";
      primaryDisabled = trophy === null || help === null;
    }
    screen = (
      <section className="ila-card l61-stage" aria-label="Piala dan bantuan untuk empat kecamatan">
        <SchoolScene key={round} current={current} gifts={work.gifts} sent={sent} onChange={(gifts) => change({ gifts })} />
      </section>
    );
  } else if (step === 1) {
    const current = cakeCaseOf(round);
    const { resident } = work;
    const outcome = sent && resident !== null ? cakeOutcome(current, resident) : null;
    instruction = {
      task: "Antar kue untuk warga tertua.",
      how: "Kuenya cuma satu. Pilih satu warga dari tabel, lalu kirim.",
    };
    if (sent && resident !== null) {
      const { name, shown } = current.residents[resident];
      hint = {
        explain: "Tidak semua angka di kolom umur itu umur sungguhan. Di tiap tabel angkanya bisa lain, jadi ketuk map di bawah tabel untuk mencari artinya.",
        ask: "Angka mana yang bukan umur, dan siapa yang tertua di antara sisanya?",
      };
      judge(outcome, "Coba di jorong lain", {
        kind: "right",
        label: `${name} meniup ${shown} lilin sampai habis.`,
        whyText: `Di kolom umur ini, ${current.code} berarti umurnya tidak diketahui. Itu kode, bukan umur. Di tabel lain kodenya bisa berbeda.`,
        term: { lead: "Arti dan aturan isi satu kolom dicatat di", name: "Metadata variabel" },
      });
    } else {
      primaryLabel = "Kirim kuenya";
      primaryDisabled = resident === null;
    }
    screen = (
      <section className="ila-card l61-stage" aria-label="Kue untuk warga tertua">
        <CakeScene key={round} current={current} row={resident} outcome={outcome} sent={sent} onChoose={(row) => change({ resident: row })} />
      </section>
    );
  } else if (step === 2) {
    const current = tripCaseOf(round);
    const { month } = work;
    const outcome = sent && month !== null ? tripOutcome(current, month) : null;
    instruction = {
      task: "Pilih bulan mobilnya datang.",
      how: "Mobilnya cuma jalan satu kali. Pilih satu bulan, lalu kirim.",
    };
    if (sent && month !== null) {
      hint = {
        explain: "Angka di tabel dihitung satu kali, jadi hanya menceritakan keadaan waktu itu. Di bulan lain bisa jauh berbeda. Ketuk map di bawah tabel untuk mencari keterangannya.",
        ask: "Kapan angka di tabel itu dihitung?",
      };
      judge(outcome, "Kirim mobil lain", {
        kind: "right",
        label: `${current.vehicle} datang di bulan ${MONTHS[month]}, dan ${current.fullTrip}.`,
        whyText: `Angka ${current.count} dicatat di bulan itu. Setiap angka lahir dari satu kegiatan, dengan waktu dan tempatnya.`,
        term: { lead: "Kapan, di mana, dan bagaimana datanya dikumpulkan dicatat di", name: "Metadata kegiatan" },
      });
    } else {
      primaryLabel = "Kirim mobilnya";
      primaryDisabled = month === null;
    }
    screen = (
      <section className="ila-card l61-stage" aria-label="Mobil yang datang sekali">
        <TripScene key={round} current={current} month={month} outcome={outcome} sent={sent} onChoose={(one) => change({ month: one })} />
      </section>
    );
  } else if (step === 3) {
    const current = readingCaseOf(round);
    const { reading } = work;
    instruction = {
      task: "Tulis cara membaca angka ini.",
      how: "Pilih satu kalimat di tiap bagian. Tiga orang membacanya, lalu bertindak.",
    };
    if (sent) {
      hint = {
        explain: "Baca rumusnya di map “Cara menghitungnya”: di sana terlihat apa yang dibagi, dan dari mana saja asalnya. Untuk “Arah yang baik”, bayangkan angkanya naik.",
        ask: "Kalau tiga orang ini mengikuti kalimatmu persis, apa yang akan mereka lakukan?",
      };
      judge(readingOutcome(current, reading), "Tulis untuk angka lain", {
        kind: "right",
        label: "Tiga orang membaca angkamu dengan tepat.",
        whyText: "Kamu menulis artinya, arah yang baik, dan batasnya.",
        term: {
          lead: "Di metadata indikator, isian ini namanya",
          name: "Interpretasi",
          note: "Isian ini yang paling sering kosong.",
        },
      });
    } else {
      primaryLabel = "Kirim tulisannya";
      primaryDisabled = READING_PARTS.some((part) => reading[part] === null);
    }
    screen = (
      <section className="ila-card l61-stage" aria-label="Cara membaca satu angka">
        <ReadingScene
          key={round}
          current={current}
          reading={reading}
          sent={sent}
          onChange={(next) => change({ reading: { ...reading, ...next } })}
        />
      </section>
    );
  } else {
    const current = guestCaseOf(round);
    const { assignment } = work;
    if (!sent) {
      instruction = {
        task: "Beri tiap tamu satu map.",
        how: "Mereka hanya sempat membaca satu map. Ketuk tamunya, lalu ketuk mapnya. Kirim keempatnya sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = assignment.includes(null);
      screen = (
        <section className="ila-card l61-stage" aria-label="Empat tamu dan tiga map">
          <GuestScene key={round} current={current} assignment={assignment} onChange={(next) => change({ assignment: next })} />
        </section>
      );
    } else {
      const results = guestResults(current, assignment);
      const missed = guestsMissed(results);
      if (missed) {
        hint = {
          explain: "Kapan, di mana, dan siapa yang mencatat masuk “Cara mengumpulkannya”. Kode dan satuan masuk “Arti kolomnya”. Rumus dan baik buruknya angka masuk “Cara menghitungnya”.",
          ask: "Tamu ini bertanya tentang pencatatannya, isi kolomnya, atau hitungannya?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Terima tamu baru";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Keempat tamu pulang dengan jawabannya.",
          whyText: "Kamu tahu di metadata mana jawabannya dicatat.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <GuestResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="6.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_61_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan tamu-tamumu."}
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
          conceptTitle="Jenis Metadata"
          visual={<SummaryArt />}
          ruleText="Kapan dan bagaimana datanya dikumpulkan ada di metadata kegiatan. Arti isi kolomnya ada di metadata variabel. Cara menghitung dan membaca angkanya ada di metadata indikator."
          conceptNote={
            <>
              Kalau kamu mengisi metadata indikator, jangan lewatkan <strong>Interpretasi</strong>. Isian itu yang paling sering kosong.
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
