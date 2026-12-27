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
  type IlaInstructionText,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { MONTHS } from "@/domain/beranda/period";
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
  cakeHint,
  cakeOutcome,
  folderHint,
  foundIn,
  giveTo,
  guestCaseOf,
  guestResults,
  guestsMissed,
  isOldest,
  readingCaseOf,
  readingHint,
  readingOutcome,
  schoolCaseOf,
  schoolHint,
  schoolOutcome,
  tripCaseOf,
  tripHint,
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
import { CARD } from "./cards/card-6-1";
import "./langkah-6-1.css";

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- People ---------- */

/** The readers of screen 4 and the guests of screen 5: the same name is always the same person. */
const LOOKS: Readonly<Record<string, PersonName>> = {
  "Bu Nur": "cleaner",
  "Pak Wen": "head",
  "Pak Den": "courier",
  "Uni Lis": "clerk",
  "Pak Jo": "farmer",
  "Bu Mia": "treasurer",
  "Mas Budi": "analyst",
  "Bu Ros": "resident",
  "Pak Gun": "storekeeper",
  "Bu Eli": "office-head",
  "Pak Syaf": "grandfather",
  "Pak Tam": "farmer",
  "Bu Ida": "resident",
  Rika: "announcer",
  "Da Ison": "driver",
  "Bu Mai": "treasurer",
  "Uni Eva": "clerk",
  "Nek Ijah": "grandmother",
  "Pak Yus": "courier",
  "Bu Neli": "cleaner",
  "Pak Zul": "driver",
  "Pak Leman": "grandfather",
  "Uni Rat": "announcer",
};

const CHILDREN: readonly PersonName[] = [
  "girl-white-scarf",
  "boy-dark-hair",
  "girl-bun",
  "boy-peci",
  "girl-blue-scarf",
  "boy-brown-hair",
  "girl-brown-bun",
  "boy-side-parting",
  "pupil",
];

const TEACHER: PersonName = "clerk";
const NEW_TEACHER: PersonName = "analyst";

/* ---------- What the learner sends ---------- */

const HELP_PICTURES: Readonly<Record<SchoolThing, string>> = {
  teacher: personSrc(NEW_TEACHER, "usual"),
  book: sceneSrc("book-pile-4"),
  computer: sceneSrc("desktop-computer"),
  ball: sceneSrc("football-bag"),
};

/* ---------- Three folders behind a table ---------- */

const FOLDER_PICTURES: Readonly<Record<FolderId, string>> = {
  collecting: "open-folder-green",
  columns: "open-folder-blue",
  counting: "open-folder-purple",
};

function FolderArt({ id }: { readonly id: FolderId }) {
  return <Scene className="l61-folder-art" name={FOLDER_PICTURES[id]} width={120} height={96} />;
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
function OneFigure({ name, head, figure }: { readonly name: string; readonly head: string; readonly figure: number }) {
  return (
    <table className="l61-table l61-table--one">
      <thead>
        <tr>
          <th scope="col">Yang dihitung</th>
          <th scope="col">{head}</th>
        </tr>
      </thead>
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

/** The rows of children in the window, the front one first; from the best place to the neediest, where the figure counts children. */
const CROWDS = [[3], [3, 2], [3, 3, 3], [4, 4, 4]] as const;

/** A school with one wide window; what it has stands on the left, what arrives on the right. */
function School({ thing, place, holds, mood }: {
  readonly thing: SchoolThing;
  readonly place: SchoolPlace;
  readonly holds: Gift;
  readonly mood: Mood;
}) {
  const counted = thing === "teacher" || thing === "computer";
  // Beside a pile of books or balls always the same four
  const crowd: readonly number[] = counted ? CROWDS[place.rank] : [4];
  const children = crowd.flatMap((inRow, row) =>
    Array.from({ length: inRow }, (_, i) => ({
      x: 46 + (i - (inRow - 1) / 2) * 32 + (row % 2 && inRow === crowd[0] ? 14 : 0),
      y: 46 - row * 22,
      who: pick(CHILDREN, i + row * crowd[0] + place.rank),
    }))
  );
  return (
    <svg className="l61-art" viewBox="0 0 172 164" aria-hidden="true">
      <image href={sceneSrc("school-front")} width="172" height="164" />
      {/* The window cuts off who stands in it */}
      <svg x="18" y="32" width="136" height="95" viewBox="0 0 136 95">
        {children.reverse().map(({ x, y, who }) => (
          <image key={`${x} ${y}`} href={personSrc(who, mood)} x={x} y={y} width="44" height="53" />
        ))}
      </svg>
      {thing === "teacher" ? <image href={personSrc(TEACHER, mood)} x="0" y="113" width="42" height="51" /> : null}
      {thing === "computer" ? <image href={sceneSrc("desktop-computer")} x="2" y="122" width="48" height="40" /> : null}
      {thing === "book" ? <image href={sceneSrc(`book-pile-${place.figure}`)} x="0" y="102" width="44" height="60" /> : null}
      {thing === "ball" ? <image href={sceneSrc(`football-pile-${place.figure}`)} x="0" y="102" width="44" height="60" /> : null}
      {holds === "trophy" ? (
        <image className="l61-arrives" href={sceneSrc("trophy")} x="69" y="104" width="34" height="37.4" />
      ) : (
        <image className="l61-arrives" href={HELP_PICTURES[thing]} x="128" y="111" width="42" height="51" />
      )}
    </svg>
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
  const { thing, measure, unit, help, places, folders } = current;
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={gift === "trophy" ? sceneSrc("trophy") : HELP_PICTURES[thing]} alt="" width={52} height={52} draggable={false} />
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
                <School thing={thing} place={place} holds={gift} mood={fits ? "glad" : "worried"} />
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
            <th scope="col">
              {measure} ({unit})
            </th>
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

const CANDLES = ["red", "blue", "green"];

/** Stands on (0, 0), 52 wide. */
function Cake({ candles }: { readonly candles: number }) {
  return (
    <>
      <image href={sceneSrc("birthday-cake")} x="-26" y="-32" width="52" height="36" />
      {Array.from({ length: Math.min(candles, MOST_CANDLES) }, (_, i) => (
        <image
          key={i}
          href={sceneSrc(`candle-${pick(CANDLES, i)}`)}
          x={((i % 15) + Math.max(0, 15 - candles) / 2) * 2.3 - 17.3}
          y={Math.floor(i / 15) * 2 - 26}
          width="2.4"
          height="7.7"
        />
      ))}
    </>
  );
}

/** Who opens the door, by the real age. */
function residentLook({ woman, age }: CakeCase["residents"][number], row: number): PersonName {
  if (age >= 60) return woman ? "grandmother" : "grandfather";
  if (age < 18) return woman ? "girl-bun" : "boy-side-parting";
  return pick<PersonName>(woman ? ["resident", "clerk", "treasurer"] : ["driver", "analyst", "storekeeper"], row);
}

function CakeDoor({ current, row }: { readonly current: CakeCase; readonly row: number }) {
  const resident = current.residents[row];
  const right = isOldest(current, row);
  const isCode = resident.shown === current.code;
  const oldest = current.residents.findIndex((_, i) => isOldest(current, i));
  return (
    <svg className="l61-art l61-door" viewBox="0 0 190 122" aria-hidden="true">
      <image href={sceneSrc("house-front")} width="190" height="122" />
      {/* The door and the window cut off who stands in them */}
      <svg x="92.5" y="38" width="67.5" height="61" viewBox="0 0 67.5 61">
        <image href={personSrc(residentLook(resident, row), right ? "glad" : isCode ? "worried" : "usual")} x="4" y="-3" width="60" height="72" />
      </svg>
      {right || isCode ? null : (
        <svg x="24.5" y="43" width="51.5" height="40" viewBox="0 0 51.5 40">
          <image href={personSrc(residentLook(current.residents[oldest], oldest), "worried")} x="5" y="0" width="42" height="50.4" />
        </svg>
      )}
      <g className="l61-arrives">
        <g transform="translate(126 109) scale(.9)">
          <Cake candles={resident.shown} />
        </g>
      </g>
    </svg>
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
        <Strip art={
            <svg className="l61-art" viewBox="-26 -32 52 36" aria-hidden="true">
              <Cake candles={12} />
            </svg>
          }>
          Kuenya cuma satu. Lilinnya sebanyak umur di tabel.
        </Strip>
      )}
      <table className="l61-table l61-table--people">
        <thead>
          <tr>
            <th scope="col">Nama</th>
            <th scope="col">Umur (tahun)</th>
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
    <svg className="l61-art" viewBox="0 0 76 72" aria-hidden="true">
      <image href={sceneSrc("calendar-page")} width="76" height="72" />
      <text x="38" y="52" textAnchor="middle" fontSize="21" fontWeight="700" fill="#0E1A2B">
        {month.slice(0, 3)}
      </text>
    </svg>
  );
}

/** The vehicle on its way home: in the right month, one month beside it, and in every other month. */
const VEHICLES: Readonly<Record<TripThing, { readonly right: string; readonly near: string; readonly far: string }>> = {
  durian: { right: "truck-durian-full", near: "truck-durian-few", far: "truck-empty-cat" },
  kite: { right: "truck-kites-full", near: "truck-kites-few", far: "truck-empty-cat" },
  angler: { right: "truck-emptied", near: "truck-tea-left", far: "truck-tea-cat" },
  tent: { right: "truck-emptied", near: "truck-wood-left", far: "truck-wood-cat" },
};

const VISITORS: readonly PersonName[] = [
  "resident",
  "storekeeper",
  "grandfather",
  "clerk",
  "driver",
  "cleaner",
  "farmer",
  "announcer",
  "analyst",
];
const TENTS = ["blue", "yellow", "red"];

/** Those whom the vehicle comes for, in a place of 38 by 44. */
function Visitor({ thing, i, mood }: { readonly thing: TripThing; readonly i: number; readonly mood: Mood }) {
  if (thing === "tent") return <image href={sceneSrc(`tent-${pick(TENTS, i)}`)} x="-2" y="8" width="42" height="35" />;
  return (
    <>
      <image href={personSrc(VISITORS[i], mood)} width="36" height="43.2" />
      {thing === "durian" ? <image href={sceneSrc("durian")} x="20" y="26" width="17" height="17" /> : null}
      {thing === "kite" ? <image href={sceneSrc("kite")} x="25" y="-9" width="16" height="24" /> : null}
      {thing === "angler" ? <image href={sceneSrc("fishing-rod")} x="23" y="2" width="22" height="38.5" /> : null}
    </>
  );
}

function Trip({ current, month }: { readonly current: TripCase; readonly month: number }) {
  const { thing, count, near } = current;
  const found = foundIn(current, month);
  const when = found === count ? "right" : found === near ? "near" : "far";
  const crowd = { right: 9, near: 5, far: found }[when];
  return (
    <svg className="l61-art l61-trip" viewBox="0 -10 220 116" aria-hidden="true">
      {Array.from({ length: crowd }, (_, i) => (
        <g key={i} transform={`translate(${102 + (i % 3) * 36 + (Math.floor(i / 3) % 2) * 8} ${(crowd > 6 ? 14 : crowd > 3 ? 28 : 48) + Math.floor(i / 3) * 23})`}>
          <Visitor thing={thing} i={i} mood={when === "right" ? "glad" : "worried"} />
        </g>
      ))}
      <image className="l61-drives" href={sceneSrc(VEHICLES[thing][when])} x="-6" y="18" width="116" height="82.9" />
    </svg>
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
  const { name, unit, count, now, plan, folders } = current;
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
      <OneFigure name={name} head={`Jumlah (${unit})`} figure={count} />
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
const ACT_PICTURES: Readonly<Record<ReadingPart, Readonly<Record<"right" | "wrong", string>>>> = {
  meaning: { right: "parcels-back", wrong: "parcels-missing" },
  direction: { right: "rosette", wrong: "rosette-cracked" },
  limit: { right: "bubble-question", wrong: "bubble-shout" },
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
  const [open, setOpen] = useState<ReadingPart>(READING_PARTS.find((part) => reading[part] === null) ?? "meaning");
  const choose = (part: ReadingPart, place: number) => {
    onChange({ [part]: place });
    const next = READING_PARTS.find((one) => one !== part && reading[one] === null);
    if (next === undefined) return;
    setOpen(next);
    // The button that was pressed goes away with its part
    document.getElementById(`l61-part-${next}`)?.focus({ preventScroll: true });
  };
  return (
    <>
      {sent ? (
        <ul className="l61-readers" aria-live="polite">
          {READING_PARTS.map((part) => {
            const { text, act, right } = options[part][reading[part] ?? 0];
            return (
              <li key={part} className={right ? "" : "l61-here"}>
                <Person name={LOOKS[readers[part].name]} mood={right ? "glad" : "worried"} />
                <Scene name={ACT_PICTURES[part][right ? "right" : "wrong"]} width={144} height={120} />
                <p>
                  <span>Kamu menulis: “{text}”</span>
                  {act}
                </p>
              </li>
            );
          })}
        </ul>
      ) : null}
      <OneFigure name={name} head="Persentase (%)" figure={percent} />
      <FolderRow folders={folders} />
      {sent ? null : (
        <div className="l61-note">
          {READING_PARTS.map((part) => {
            const chosen = reading[part];
            return (
              <Fragment key={part}>
                <button
                  type="button"
                  id={`l61-part-${part}`}
                  className="l61-part"
                  aria-expanded={open === part}
                  onClick={() => setOpen(part)}
                >
                  <Person name={LOOKS[readers[part].name]} mood="thinking" />
                  <span>
                    <strong>{READING_PART_NAMES[part]}</strong>
                    {open === part || chosen === null ? readers[part].plan : `“${options[part][chosen].text}”`}
                  </span>
                </button>
                {open === part ? (
                  <div className="l61-sentences" role="group" aria-label={READING_PART_NAMES[part]}>
                    {options[part].map(({ text }, i) => (
                      <button key={text} type="button" className="l61-button" aria-pressed={chosen === i} onClick={() => choose(part, i)}>
                        {text}
                      </button>
                    ))}
                  </div>
                ) : null}
              </Fragment>
            );
          })}
        </div>
      )}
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
        <Person name={LOOKS[name]} mood={folder === null ? "thinking" : "usual"} />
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
            <Person name={LOOKS[name]} mood={right ? "glad" : "worried"} />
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

/* ---------- The Langkah ---------- */

/** What only shows once something is sent. */
const LATER_PICTURES = [
  ...["school-front", "house-front", "book-pile-2", "book-pile-7", "book-pile-9"].map(sceneSrc),
  ...["football-pile-1", "football-pile-3", "football-pile-5", "football-pile-8"].map(sceneSrc),
  ...["durian", "kite", "fishing-rod", "tent-blue", "tent-yellow", "tent-red"].map(sceneSrc),
  ...Object.values(VEHICLES).flatMap(({ right, near, far }) => [right, near, far].map(sceneSrc)),
  ...Object.values(ACT_PICTURES).flatMap(({ right, wrong }) => [right, wrong].map(sceneSrc)),
  ...[...CHILDREN, ...VISITORS, ...Object.values(LOOKS)].flatMap((who) => [personSrc(who, "glad"), personSrc(who, "worried")]),
];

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

  usePicturesReady(LATER_PICTURES);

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

  let instruction: IlaInstructionText | undefined;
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
      onStage: "Siapa terbaik, siapa paling membutuhkan? Cara membaca angkanya ada di map.",
      how: "Tiap kecamatan paling banyak satu. Ketuk kirimannya, lalu ketuk tempatnya.",
    };
    if (sent && trophy !== null && help !== null) {
      const outcome = schoolOutcome(current, trophy, help);
      if (outcome) hint = schoolHint(current, trophy, help);
      judge(outcome, "Coba di sekolah lain", {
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
      onStage: "Antar kue ke warga yang paling tua. Penjelasan tabelnya ada di map.",
      how: "Pilih satu warga dari tabel, lalu kirim.",
    };
    if (sent && resident !== null) {
      const { name, shown } = current.residents[resident];
      if (outcome) hint = cakeHint(current, resident);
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
      // The same in every round: a new task would open the instruction again
      task: "Pilih bulan kendaraannya datang.",
      onStage: `Pilih bulan supaya ${current.vehicle.toLowerCase()} tidak datang sia-sia. Cek juga mapnya.`,
      how: "Ketuk satu bulan, lalu kirim.",
    };
    if (sent && month !== null) {
      if (outcome) hint = tripHint(current, month);
      judge(outcome, "Coba kiriman lain", {
        kind: "right",
        label: `${current.vehicle} datang di bulan ${MONTHS[month]}, dan ${current.fullTrip}.`,
        whyText: `Angka ${current.count} dicatat di bulan itu. Setiap angka lahir dari satu kegiatan, dengan waktu dan tempatnya.`,
        term: { lead: "Kapan, di mana, dan bagaimana datanya dikumpulkan dicatat di", name: "Metadata kegiatan" },
      });
    } else {
      primaryLabel = "Kirim kendaraannya";
      primaryDisabled = month === null;
    }
    screen = (
      <section className="ila-card l61-stage" aria-label="Kendaraan yang datang sekali">
        <TripScene key={round} current={current} month={month} outcome={outcome} sent={sent} onChoose={(one) => change({ month: one })} />
      </section>
    );
  } else if (step === 3) {
    const current = readingCaseOf(round);
    const { reading } = work;
    instruction = {
      task: "Tulis cara membaca angka ini.",
      onStage: "Tiga orang bertindak menurut tulisanmu. Pilih kalimatnya, dan cek juga mapnya.",
      how: "Pilih satu kalimat di tiap bagian.",
    };
    if (sent) {
      const outcome = readingOutcome(current, reading);
      if (outcome) hint = readingHint(current, reading);
      judge(outcome, "Tulis untuk angka lain", {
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
        onStage: "Ketuk tamu, lalu ketuk map yang berisi jawabannya.",
        how: "Tiap tamu punya satu pertanyaan. Kirim keempatnya sekaligus.",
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
        hint = folderHint(results.find(({ right }) => !right)!);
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
