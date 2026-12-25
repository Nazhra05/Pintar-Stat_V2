"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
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
import { calculatorResult, readNumber, writeNumber } from "@/domain/learning/calculator";
import {
  BOOKS_PER_VISITOR,
  EMPTY_REPORT,
  GIFTS,
  LESSON_24_TOTAL_STEPS,
  POST_NAMES,
  bookCaseOf,
  bookOutcome,
  booksAfter,
  calendarOf,
  canSendPosts,
  certificateResult,
  chairCaseOf,
  chairOutcome,
  chairsResult,
  differenceOf,
  extraChairs,
  guestsOf,
  lowOf,
  monthName,
  monthOutcome,
  percentOf,
  postsOf,
  reportResult,
  reportWords,
  withoutSign,
  type Calendar,
  type Direction,
  type Gift,
  type MonthPicture,
  type Outcome,
  type Post,
  type PostReport,
  type Result,
  type Sharing,
} from "@/domain/learning/kelas-2-4";
import "./langkah-2-4.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- Drawings ---------- */

/** The library van: a side that opens over a shelf of books. */
function VanShape() {
  return (
    <>
      <ellipse cx="24" cy="66" rx="6.5" ry="8" fill="#0E1A2B" />
      <ellipse cx="52" cy="80" rx="6.5" ry="8" fill="#0E1A2B" />
      <path d="M8 28 62 55v26L8 54Z" fill="#009FE3" />
      <path d="M62 55 96 38v26L62 81Z" fill="#0073A8" />
      <path d="M8 28 42 11l54 27-34 17Z" fill="#BAE6FD" />
      <path d="M67 57.5 91 45.5v9L67 66.5Z" fill="#EBF8FE" />
      <path d="M66 73l5-2.5M87 62.5l5-2.5" stroke="#FFC857" strokeWidth="3.4" />
      <path d="M15 36.5 50 54v15L15 51.5Z" fill="#FFF8E6" />
      <path d="M18 40.5l4 2v10.5l-4-2Z" fill="#E5484D" />
      <path d="M22 42.5l4 2v10.5l-4-2Z" fill="#FFC857" />
      <path d="M26 46l4 2v9l-4-2Z" fill="#36B9A0" />
      <path d="M32 47.5l4 2V60l-4-2Z" fill="#6758E8" />
      <path d="M36 51l4 2v9l-4-2Z" fill="#FFC857" />
      <path d="M42 52.5l4 2V65l-4-2Z" fill="#E5484D" />
      <path d="M15 36.5 50 54l-9 7L6 43.5Z" fill="#FFC857" />
      <circle cx="24" cy="66" r="2" fill="#FFFFFF" stroke="none" />
      <circle cx="52" cy="80" r="2" fill="#FFFFFF" stroke="none" />
    </>
  );
}

function Van({ broken = false }: { readonly broken?: boolean }) {
  return (
    <svg className="l24-van" viewBox="0 0 104 92" aria-hidden="true">
      <g {...INK}>
        <VanShape />
        {broken ? (
          <>
            <path d="M80 34c-4-5 4-7 0-13M88 37c-4-5 4-7 0-13" fill="none" stroke="#7B8CA0" strokeWidth="2.4" />
            <path d="M74 82l12-7 12 7-12 7Z" fill="#F59E0B" />
            <path d="M80 81 86 60l6 21-6 3Z" fill="#F59E0B" />
            <path d="M82.6 72l3.4 1.8 3.4-1.8M81.3 77l4.7 2.4 4.7-2.4" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const HEADS = 4;

/** Visitors differ in dress and in what they wear on their head. */
function Person({ look, book, seat }: { readonly look: number; readonly book?: "has" | "without"; readonly seat?: "sitting" | "standing" }) {
  const without = book === "without" || seat === "standing";
  const shirt = without ? "#B8C6D6" : SHIRTS[look % SHIRTS.length];
  const cloth = without ? "#7B8CA0" : SHIRTS[(look + 2) % SHIRTS.length];
  const head = look % HEADS;
  return (
    <svg className="l24-person" viewBox="0 0 22 34" style={{ animationDelay: `${Math.min(look * 18, 600)}ms` }} aria-hidden="true">
      <g {...INK}>
        {seat === "sitting" ? <path d="M3 15h4v14h11v4H3Z" fill="#0073A8" /> : null}
        <path d="M5 31V20a6 6 0 0 1 12 0v11Z" fill={shirt} />
        {head === 0 ? <path d="M4.6 19c-1-10 2-15 6.4-15s7.4 5 6.4 15c-4 2.6-8.8 2.6-12.8 0Z" fill={cloth} /> : null}
        <circle cx="11" cy="11" r={head === 0 ? 3.7 : 4.6} fill={["#F3D3B5", "#D9A679", "#E9BE95"][look % 3]} />
        {head === 1 ? <path d="M6.4 9.6V5.4c3-1.6 6.2-1.6 9.2 0v4.2c-3-1.2-6.2-1.2-9.2 0Z" fill="#0E1A2B" /> : null}
        {head === 2 ? <path d="M6.2 11c-.6-9 10.2-9 9.6 0-1.6-1.2-2.6-2.6-3-3.6-1.6 1.6-4 2.6-6.6 3.6Z" fill="#4A3426" /> : null}
        {head === 3 ? <path d="M6.2 9.4C6.6 3.6 15 3.6 15.6 9.4h4" fill={cloth} /> : null}
        {book === "has" ? <path d="M6.5 22.5 11 24l4.5-1.5v6L11 30l-4.5-1.5ZM11 24v6" fill="#FFC857" /> : null}
      </g>
    </svg>
  );
}

function Chair({ empty }: { readonly empty: boolean }) {
  return (
    <svg className="l24-person" viewBox="0 0 22 34" aria-hidden="true">
      <g {...INK}>
        <path d="M5 26v7M17 26v7M8.5 28v3.5M13.5 28v3.5" fill="none" />
        <path d="M4 23h14v4.5H4Z" fill={empty ? "#F59E0B" : "#009FE3"} />
        <path d="M5 12h12v11H5Z" fill={empty ? "#FFFBEB" : "#BAE6FD"} />
      </g>
    </svg>
  );
}

function BookPile() {
  return (
    <svg className="l24-pile" viewBox="0 0 60 50" aria-hidden="true">
      <g {...INK}>
        {["#E5484D", "#FFC857", "#36B9A0", "#6758E8"].map((color, i) => (
          <g key={color} transform={`translate(${i % 2 ? 3 : 0} ${-i * 7})`}>
            <path d="M6 32v6l22 10v-6Z" fill={color} />
            <path d="M28 42v6l24-11v-6Z" fill="#FFFFFF" />
            <path d="M6 32 30 21l22 10-24 11Z" fill={color} />
          </g>
        ))}
      </g>
    </svg>
  );
}

const MONTH_ART: Readonly<Record<MonthPicture | "asking" | "found", ReactNode>> = {
  asking: <VanShape />,
  found: <VanShape />,
  // The second van, parked under its roof
  garage: (
    <>
      <path d="M4 66 52 42l48 24-48 24Z" fill="#DCE5EE" />
      <path d="M52 42V14" strokeWidth="3" />
      <g transform="translate(21 28) scale(.6)">
        <VanShape />
      </g>
      <path d="M8 66V30M96 66V30M52 88V50" strokeWidth="3" />
      <path d="M2 25v6l50 25v-6Z" fill="#7B8CA0" />
      <path d="M102 25v6L52 56v-6Z" fill="#4A5B70" />
      <path d="M2 25 52 1l50 24-50 25Z" fill="#B8C6D6" />
    </>
  ),
  swapped: (
    <>
      <path d="M6 56 44 38l44 20-38 20Z" fill="#DCE5EE" />
      <path d="M16 40v20l22 11V51Z" fill="#F0C48A" />
      <path d="M38 51v20l24-12V39Z" fill="#D9A05B" />
      <path d="M16 40l24-12 22 11-24 12Z" fill="#FFF8E6" />
      <path d="M22 39l12-13 6 3-10 14Z" fill="#E5484D" />
      <path d="M32 43l8-17 7 3-8 17Z" fill="#6758E8" />
      <path d="M42 45l5-15 7 3-5 13Z" fill="#36B9A0" />
      <path d="M66 58v14l14 7V65ZM80 65v14l16-8V57ZM66 58l16-8 14 7-16 8Z" fill="#FFC857" />
    </>
  ),
  waiting: (
    <>
      <path d="M4 66 50 43l46 23-46 23Z" fill="#BFE9DE" />
      <path d="M24 66V22" strokeWidth="4" />
      <path d="M12 12h26v16H12Z" fill="#009FE3" />
      <path d="M18 17c3-1.5 5-1 7 .5 2-1.5 4-2 7-.5v7c-3-1.5-5-1-7 .5-2-1.5-4-2-7-.5Z" fill="#FFFFFF" />
      <path d="M46 74V56a7 7 0 0 1 14 0v18Z" fill="#6758E8" />
      <path d="M45.5 55c-1-12 2.5-17 7.5-17s8.5 5 7.5 17c-5 3-10 3-15 0Z" fill="#FFC857" />
      <circle cx="53" cy="46.5" r="4.6" fill="#F3D3B5" />
      <path d="M67 75V64a5.5 5.5 0 0 1 11 0v11Z" fill="#FF7970" />
      <circle cx="72.5" cy="55" r="5" fill="#D9A679" />
      <path d="M67.5 54c0-8 10-8 10 0-3-1.5-7-1.5-10 0Z" fill="#4A3426" />
    </>
  ),
  returned: (
    <>
      <path d="M4 62 50 39l46 23-46 23Z" fill="#DCE5EE" />
      <path d="M22 52 50 38l28 16-28 15Z" fill="#FFFFFF" />
      <path d="M34 52l12-6M39 55.5l18-9M45 59l12-6" fill="none" stroke="#7B8CA0" strokeWidth="2.2" />
      <path d="M86 34C82 14 58 10 46 26" fill="none" stroke="#F59E0B" strokeWidth="4" />
      <path d="M44 14v14h14" fill="none" stroke="#F59E0B" strokeWidth="4" />
    </>
  ),
};

/** A reading post: a small open hut with a shelf. */
function Hut({ look }: { readonly look: number }) {
  const [light, dark] = [["#009FE3", "#0073A8"], ["#36B9A0", "#0F766E"], ["#8F83F2", "#4C3EC4"]][look];
  return (
    <svg className="l24-hut" viewBox="0 0 84 66" aria-hidden="true">
      <g {...INK}>
        <path d="M4 48 42 29l38 19-38 17Z" fill="#DCE5EE" />
        <path d="M18 30 42 42v18L18 48Z" fill="#FFFFFF" />
        <path d="M66 30 42 42v18l24-12Z" fill="#EEF3F8" />
        <path d="M22 35.5 37 43v11L22 46.5Z" fill="#FFF8E6" />
        <path d="M24 38.5l3.5 1.7v7L24 45.5Z" fill="#E5484D" />
        <path d="M27.5 40.2l3.5 1.7v7l-3.5-1.7Z" fill="#FFC857" />
        <path d="M31 43.5l3.5 1.7v5.5L31 49Z" fill={light} />
        <path d="M48 44l10-5v13l-10 5Z" fill="#7B8CA0" />
        <path d="M10 30 42 46V24L30 8Z" fill={light} />
        <path d="M74 30 42 46V24L54 8Z" fill={dark} />
        <path d="M30 8h24L42 24Z" fill={dark} />
      </g>
    </svg>
  );
}

const GIFT_ART: Readonly<Record<Gift, ReactNode>> = {
  chairs: (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i * 5} ${-i * 5})`}>
          <path d="M8 34v8M22 40v8M34 34v8" fill="none" strokeWidth="2.2" />
          <path d="M8 32 20 26l14 6-12 7Z" fill="#009FE3" />
          <path d="M20 26V14l14 6v12Z" fill="#BAE6FD" />
        </g>
      ))}
    </>
  ),
  certificate: (
    <>
      <path d="M5 12h42v28H5Z" fill="#FFF8E6" />
      <path d="M9 16h34v20H9Z" fill="none" stroke="#FFC857" strokeWidth="2" />
      <path d="M16 22h20M19 27.5h9" fill="none" stroke="#7B8CA0" strokeWidth="2.2" />
      <path d="M34 34l-2 12 5-3 5 3-2-12Z" fill="#E5484D" />
      <circle cx="37" cy="32" r="6" fill="#FFC857" />
    </>
  ),
};

function GiftArt({ gift }: { readonly gift: Gift }) {
  return (
    <svg className="l24-gift-art" viewBox="0 0 52 50" aria-hidden="true">
      <g {...INK}>{GIFT_ART[gift]}</g>
    </svg>
  );
}

/* ---------- Naik or Turun ---------- */

function DirectionChoice({
  value,
  locked,
  onChange,
}: {
  readonly value: Direction | null;
  readonly locked: boolean;
  readonly onChange: (direction: Direction) => void;
}) {
  return (
    <span className="l24-direction" role="group" aria-label="Naik atau turun">
      {(["up", "down"] as const).map((direction) => (
        <button
          key={direction}
          type="button"
          aria-pressed={value === direction}
          disabled={locked}
          onClick={() => onChange(direction)}
        >
          {direction === "up" ? "Naik" : "Turun"}
        </button>
      ))}
    </span>
  );
}

/* ---------- Screen 1 ---------- */

const PEOPLE_PER_BOOK_PICTURE = 10;

function BookScene({ round, percent }: { readonly round: number; readonly percent: number | null }) {
  const current = bookCaseOf(round);
  const { before, now } = current;
  const books = percent === null ? null : booksAfter(current, percent);
  const needed = now * BOOKS_PER_VISITOR;
  const served = books === null ? 0 : Math.min(now, Math.floor(books / BOOKS_PER_VISITOR));
  const off = books !== null && books !== needed;
  let words = `Tiap orang meminjam dua buku. Satu gambar untuk ${PEOPLE_PER_BOOK_PICTURE} orang.`;
  if (books !== null) {
    if (books < needed) words = `${served} orang pulang membawa dua buku.`;
    else words = books > needed ? `Semua orang dapat, dan ${writeNumber(books - needed)} buku tersisa.` : "Semua orang pulang membawa dua buku.";
  }
  return (
    <div className="l24-scene">
      <div className="l24-road">
        <Van />
        <table className="l24-table">
          <thead>
            <tr>
              <td />
              <th scope="col">Pengunjung</th>
              <th scope="col">Buku</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Tahun lalu</th>
              <td>{before}</td>
              <td>{before * BOOKS_PER_VISITOR}</td>
            </tr>
            <tr>
              <th scope="row">Tahun ini</th>
              <td>{now}</td>
              <td className={off ? "l24-here" : ""}>{books === null ? "?" : writeNumber(books)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="l24-crowd" key={books === null ? "waiting" : "served"}>
        {Array.from({ length: now / PEOPLE_PER_BOOK_PICTURE }, (_, i) => (
          <Person
            key={i}
            look={i}
            book={books === null ? undefined : (i + 1) * PEOPLE_PER_BOOK_PICTURE <= served ? "has" : "without"}
          />
        ))}
        {books !== null && books > needed ? <BookPile /> : null}
      </div>
      <p>{words}</p>
    </div>
  );
}

/* ---------- Screen 2 ---------- */

const PEOPLE_PER_CHAIR_PICTURE = 5;
/** More chairs than this no longer fit in the yard; the number below it stays exact. */
const MOST_CHAIR_PICTURES = 60;

function ChairScene({ round, chairs, sent }: { readonly round: number; readonly chairs: number; readonly sent: boolean }) {
  const current = chairCaseOf(round);
  const { usual, percent } = current;
  const guests = guestsOf(current);
  const seated = sent ? Math.floor(Math.min(chairs, guests) / PEOPLE_PER_CHAIR_PICTURE) : 0;
  const standing = sent ? guests / PEOPLE_PER_CHAIR_PICTURE - seated : 0;
  const empty = Math.min(
    MOST_CHAIR_PICTURES - seated,
    Math.ceil((sent ? Math.max(0, chairs - guests) : chairs) / PEOPLE_PER_CHAIR_PICTURE)
  );
  const months = [
    { name: "Biasanya", what: "mobil datang", visitors: usual, known: true },
    { name: "Bulan lalu", what: `mobil rusak, turun ${percent}%`, visitors: lowOf(current), known: sent },
    { name: "Bulan ini", what: `mobil jalan, naik ${percent}%`, visitors: guests, known: sent },
  ];
  return (
    <div className="l24-scene">
      <ol className="l24-story">
        {months.map(({ name, what, visitors, known }, i) => (
          <li key={name}>
            <Van broken={i === 1} />
            <h2>{name}</h2>
            <p>{what}</p>
            <strong>{known ? `${visitors} orang` : "? orang"}</strong>
          </li>
        ))}
      </ol>
      <div
        className="l24-yard"
        role="img"
        aria-label={sent ? `${guests} orang datang, ${writeNumber(chairs)} kursi` : `${writeNumber(chairs)} kursi di halaman`}
      >
        {Array.from({ length: seated }, (_, i) => (
          <Person key={`seated-${i}`} look={i} seat="sitting" />
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <Chair key={`empty-${i}`} empty={sent} />
        ))}
        {Array.from({ length: standing }, (_, i) => (
          <Person key={`standing-${i}`} look={seated + i} seat="standing" />
        ))}
      </div>
      <p>
        {sent
          ? `${guests} orang datang, kursinya ${writeNumber(chairs)}.`
          : `Satu kursi untuk tiap orang, dipinjam dari balai nagari. Satu gambar untuk ${PEOPLE_PER_CHAIR_PICTURE} kursi.`}
      </p>
    </div>
  );
}

/* ---------- Screen 3 ---------- */

const PICTURE_WORDS: Readonly<Record<MonthPicture, string>> = {
  garage: "Mobil kedua tidak pernah keluar garasi.",
  swapped: "Buku yang masih bagus masuk gudang.",
  waiting: "Di satu nagari, orang masih menunggu mobilnya.",
  returned: "Laporannya kembali ke mejamu.",
};
/** Room for the number on top of the highest bar, in percent. */
const HIGHEST_BAR = 84;

function CalendarScene({
  calendar,
  chosen,
  outcome,
  sent,
  onChoose,
}: {
  readonly calendar: Calendar;
  readonly chosen: number | null;
  readonly outcome: { readonly picture: MonthPicture } | null;
  readonly sent: boolean;
  readonly onChoose: (month: number) => void;
}) {
  const now = calendar[12];
  const most = Math.max(...calendar.map(({ visitors }) => visitors));
  const years = calendar.filter(({ lastYear }) => lastYear).length;
  const picture = !sent ? "asking" : (outcome?.picture ?? "found");
  let words = `${now.name} ini datang ${now.visitors} orang. Kantor menunggu kabarmu.`;
  if (sent) words = outcome ? PICTURE_WORDS[outcome.picture] : "Mobilnya kembali mendatangi nagari itu.";
  return (
    <div className="l24-scene">
      <div className={`l24-strip ${outcome ? "l24-strip--wrong" : ""}`}>
        <svg key={picture} viewBox="0 0 104 94" aria-hidden="true">
          <g {...INK}>{MONTH_ART[picture]}</g>
        </svg>
        <p>{words}</p>
      </div>
      <div className="l24-chart" role="group" aria-label="Pengunjung tiap bulan">
        {calendar.map((month, i) => {
          const { name, visitors, fact } = month;
          const contest = fact === "lomba membaca";
          const bar = (
            <>
              <span className="l24-bar-room">
                {fact && !contest ? <em>{fact}</em> : null}
                <b>{visitors}</b>
                <span className="l24-bar" style={{ height: `${(visitors / most) * HIGHEST_BAR}%` }}>
                  {contest ? <em>{fact}</em> : null}
                </span>
              </span>
              <span>{name.slice(0, 3)}</span>
            </>
          );
          const label = `${monthName(month)}, ${visitors} orang${fact ? `, ${fact}` : ""}`;
          if (i === 12) {
            return (
              <div key={i} className="l24-month l24-month--now" role="img" aria-label={`Sekarang: ${label}`}>
                {bar}
              </div>
            );
          }
          return (
            <button
              key={i}
              type="button"
              className={`l24-month ${sent && outcome && chosen === i ? "l24-here" : ""}`}
              aria-label={label}
              aria-pressed={chosen === i}
              disabled={sent}
              onClick={() => onChoose(i)}
            >
              {bar}
            </button>
          );
        })}
        <p style={{ gridColumn: `1 / span ${years}` }}>Tahun lalu</p>
        <p style={{ gridColumn: `${years + 1} / span ${13 - years}` }}>{years > 11 ? "Ini" : "Tahun ini"}</p>
      </div>
    </div>
  );
}

/* ---------- Screen 4 ---------- */

const PLACED_WORDS: Readonly<Record<Gift, string>> = { chairs: "kursi", certificate: "piagam" };

function postAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l24-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-post]"), info);
}

/** Tap it and then a post, or drag it there. Once it lies at a post, a tap takes it back. */
function GiftTile({
  gift,
  words,
  held,
  at,
  onTap,
  onLift,
  onHover,
  onDrop,
}: {
  readonly gift: Gift;
  readonly words: string;
  readonly held: boolean;
  /** The name of the post where it lies. */
  readonly at: string | null;
  readonly onTap: () => void;
  readonly onLift: () => void;
  readonly onHover: (post: number | null) => void;
  readonly onDrop: (post: number | null) => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l24-gift"
      aria-label={at === null ? `Pegang ${words}` : `Ambil kembali ${words} dari ${at}`}
      aria-pressed={at === null ? held : undefined}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
        onLift();
      }}
      onDrag={(event, info) => onHover(postAt(event, info))}
      onDragEnd={(event, info) => onDrop(postAt(event, info))}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <GiftArt gift={gift} />
      <span>{at === null ? words : PLACED_WORDS[gift]}</span>
    </motion.button>
  );
}

function SharingScene({
  posts,
  reports,
  sharing,
  onShare,
}: {
  readonly posts: readonly Post[];
  readonly reports: readonly PostReport[];
  readonly sharing: Sharing;
  readonly onShare: (gift: Gift, post: number | null) => void;
}) {
  const [held, setHeld] = useState<Gift | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const words: Readonly<Record<Gift, string>> = {
    chairs: `${extraChairs(posts)} kursi tambahan`,
    certificate: "piagam tumbuh paling cepat",
  };
  const give = (gift: Gift, post: number | null) => {
    if (post !== null) onShare(gift, post);
    setHeld(null);
    setOver(null);
  };
  const tile = (gift: Gift) => {
    const at = sharing[gift];
    return (
      <GiftTile
        key={gift}
        gift={gift}
        words={words[gift]}
        held={held === gift}
        at={at === null ? null : posts[at].name}
        onTap={() => (at === null ? setHeld(held === gift ? null : gift) : onShare(gift, null))}
        onLift={() => setHeld(gift)}
        onHover={setOver}
        onDrop={(post) => give(gift, post)}
      />
    );
  };
  return (
    <>
      <p className="l24-words">Tahun lalu kursi di tiap pos pas, satu untuk tiap orang.</p>
      {/* Above the posts, where an open calculator does not cover it */}
      <div className="l24-tray" role="group" aria-label="Yang dibagikan">
        {GIFTS.map((gift) => (sharing[gift] === null ? tile(gift) : <span key={gift} />))}
      </div>
      <div className="l24-posts">
        {posts.map((post, i) => (
          <div
            key={post.name}
            data-post={i}
            className={`l24-post ${over === i ? "l24-post--over" : ""}`}
            role="group"
            aria-label={`Pos ${post.name}`}
          >
            <Hut look={i} />
            <h2>{post.name}</h2>
            <p>
              {post.before} jadi {post.now} orang
            </p>
            <p>{reportWords(reports[i]) ?? "laporan belum lengkap"}</p>
            <div className="l24-slot">{GIFTS.filter((gift) => sharing[gift] === i).map(tile)}</div>
            {held !== null ? (
              <button
                type="button"
                className="l24-give"
                aria-label={`Berikan ke ${post.name}`}
                onClick={() => give(held, i)}
              />
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}

function Results({ results }: { readonly results: readonly { readonly art: ReactNode; readonly result: Result }[] }) {
  return (
    <section className="ila-card" aria-label="Hasil laporanmu">
      <ul className="l24-outcomes">
        {results.map(({ art, result }) => (
          <li key={result.label} className={result.right ? "l24-outcome--right" : "l24-outcome--wrong"}>
            {art}
            <div>
              <p>
                <strong>{result.label}</strong>
              </p>
              {result.yours ? (
                <dl>
                  <dt>Laporanmu</dt>
                  <dd>{result.yours}</dd>
                  <dt>Seharusnya</dt>
                  <dd>{result.real}</dd>
                </dl>
              ) : null}
              {result.why ? <p>{result.why}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** Last year is four blocks of 50, this year five: one block more on four. */
function SummaryArt() {
  const columns = [
    { x: 100, blocks: 4, name: "Tahun lalu", visitors: 200 },
    { x: 294, blocks: 5, name: "Tahun ini", visitors: 250 },
  ];
  return (
    <svg
      className="l24-summary-art"
      viewBox="0 0 440 190"
      role="img"
      aria-label="Tahun lalu 200, digambar sebagai empat kotak berisi 50. Tahun ini 250, lima kotak. Yang bertambah satu kotak dari empat, jadi naik 25%."
    >
      <g {...INK} strokeWidth="1.8">
        {columns.map(({ x, blocks }) =>
          Array.from({ length: blocks }, (_, i) => {
            const y = 132 - i * 25;
            const extra = i === 4;
            return (
              <g key={`${x} ${i}`}>
                <path d={`M${x} ${y}l41 14v25l-41-14Z`} fill={extra ? "#FFC857" : "#009FE3"} />
                <path d={`M${x + 41} ${y + 14}l41-14v25l-41 14Z`} fill={extra ? "#F59E0B" : "#0073A8"} />
                {i === blocks - 1 ? (
                  <path d={`M${x} ${y}l41-14 41 14-41 14Z`} fill={extra ? "#FFF8E6" : "#BAE6FD"} />
                ) : null}
              </g>
            );
          })
        )}
      </g>
      <g fill="#0E1A2B" fontWeight="700">
        {columns.map(({ x, name, visitors }) => (
          <text key={name} x={x - 12} y="100" textAnchor="end" fontSize="15">
            {name}
            <tspan x={x - 12} dy="24" fontSize="21">
              {visitors}
            </tspan>
          </text>
        ))}
        <text x="384" y="44" fontSize="21" fill="#B45309">
          +25%
        </text>
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly amount: string;
  readonly month: number | null;
  readonly direction: Direction | null;
  readonly reports: readonly PostReport[];
  readonly sharing: Sharing;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  amount: "",
  month: null,
  direction: null,
  reports: POST_NAMES.map(() => EMPTY_REPORT),
  sharing: { chairs: null, certificate: null },
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_24_TOTAL_STEPS }, () => newWork(0));
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima"];
/** The last view of screen 4: the chairs and the certificate. */
const SHARING_VIEW = POST_NAMES.length;

export function Langkah24({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-2-4", LESSON_24_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  const [view, setView] = useState(0);

  const save = () => {
    completeLangkah(2, 4)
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

  const goTo = (next: number) => {
    setStep(next);
  };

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

  const field = (name: string, value: string, onChange: (value: string) => void, framed = false) => (
    <AmountInput
      name={name}
      value={value}
      locked={work.sent}
      framed={framed}
      read={(calculator) => calculatorResult(withoutSign(calculator))}
      onChange={onChange}
    />
  );
  const GROWTH = "Selisih dibagi angka sebelum berubah, lalu dikali 100.";

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button of the first three screens. */
  const judge = (sendLabel: string, ready: boolean, outcome: Outcome | null, right: IlaDockFeedback) => {
    if (!work.sent) {
      primaryLabel = sendLabel;
      primaryDisabled = !ready;
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Coba dengan angka baru";
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => goTo(step + 1);
    }
  };
  const amount = readNumber(work.amount);
  const filled = !Number.isNaN(amount);

  if (step === 0) {
    const current = bookCaseOf(work.round);
    const { before } = current;
    const [difference, percent] = [differenceOf(current), writeNumber(percentOf(current))];
    const outcome = work.sent ? bookOutcome(current, amount) : null;
    instruction = {
      task: "Tambah buku di perpustakaan keliling.",
      how: "Tulis berapa persen pengunjungnya naik. Bukunya akan ditambah sebesar persen itu juga.",
    };
    hint = {
      explain: "Hitung dulu berapa orang tambahannya, lalu bagi dengan pengunjung tahun lalu. Misalnya dari 20 jadi 22 orang: tambahannya 2, dan 2 dari 20 itu 10%.",
      ask: "Tambahan tahun ini berapa persen dari pengunjung tahun lalu?",
    };
    judge("Tambah bukunya", filled, outcome, {
      kind: "right",
      label: "Semua orang dapat buku.",
      whyText: `Tahun lalu ${before} orang, lalu bertambah ${difference}. ${difference} dari ${before} itu ${percent}%.`,
      term: { lead: "Perubahan dalam persen dari keadaan sebelumnya namanya", name: "Pertumbuhan" },
    });
    screen = (
      <section className="ila-card l24-stage" aria-label="Perpustakaan keliling">
        <BookScene round={work.round} percent={work.sent ? amount : null} />
        <div className="l24-sentence">
          <p>
            Pengunjung naik {field("Pengunjung naik berapa persen", work.amount, (next) => change({ amount: next }), outcome !== null)} %
          </p>
          <p>Bukunya ditambah sebesar itu juga.</p>
        </div>
      </section>
    );
  } else if (step === 1) {
    const current = chairCaseOf(work.round);
    const { usual, percent } = current;
    const [low, guests] = [lowOf(current), guestsOf(current)];
    const chairs = filled ? Math.round(amount) : 0;
    const outcome = work.sent ? chairOutcome(current, chairs) : null;
    instruction = {
      task: "Siapkan kursi untuk pengunjung bulan ini.",
      how: "Bulan lalu mobilnya rusak, sekarang sudah jalan lagi. Tulis berapa kursi yang dipinjam.",
    };
    hint = {
      explain: "Turun 10% dari 30 orang itu berkurang 3, jadi tinggal 27. Persen naiknya dihitung dari pengunjung bulan lalu, bukan dari yang biasanya.",
      ask: "Jadi berapa orang yang datang bulan lalu, waktu mobilnya rusak?",
    };
    judge("Siapkan kursinya", filled, outcome, {
      kind: "right",
      label: "Semua orang duduk, tidak ada kursi kosong.",
      whyText: `Turun ${percent}% dari ${usual} jadi ${low}. Naik ${percent}% dari ${low} jadi ${guests}. Persennya sama, tetapi dihitung dari angka yang berbeda.`,
    });
    screen = (
      <section className="ila-card l24-stage" aria-label="Kursi untuk pengunjung">
        <ChairScene round={work.round} chairs={chairs} sent={work.sent} />
        <div className="l24-sentence">
          <p>
            Pinjam {field("Jumlah kursi yang dipinjam", work.amount, (next) => change({ amount: next }), outcome !== null)} kursi
          </p>
        </div>
      </section>
    );
  } else if (step === 2) {
    const calendar = calendarOf(work.round);
    const now = calendar[12];
    const { month, direction } = work;
    const complete = month !== null && direction !== null && filled;
    const outcome = work.sent && complete ? monthOutcome(calendar, { month, direction, percent: amount }) : null;
    const [first, second] = calendar;
    instruction = {
      task: "Laporkan perubahan pengunjung bulan ini.",
      how: "Ketuk bulan yang mau kamu jadikan pembanding, lalu tulis perubahannya. Kantor bertindak menurut laporanmu.",
    };
    hint = outcome?.picture === "returned"
      ? {
        explain: "Bulan yang kamu ketuk jadi angka awalnya. Cari selisihnya dengan angka bulan ini, lalu bagi selisih itu dengan angka awalnya.",
        ask: "Dari angka awal ke angka bulan ini, pengunjungnya naik atau turun?",
      }
      : {
        explain: "Ramai atau sepi bisa ikut musim, misalnya karena libur sekolah atau lomba. Supaya adil, bandingkan bulan ini dengan waktu yang musimnya sama.",
        ask: "Sebelum bulan ini, kapan terakhir kali musimnya sama?",
      };
    judge("Kirim laporan", complete, outcome, {
      kind: "right",
      label: "Kantor tahu apa yang berubah.",
      whyText: `Dibanding ${monthName(first)} turun ${writeNumber(percentOf({ before: first.visitors, now: now.visitors }))}%. Ternyata sejak ${monthName(second)} satu nagari tidak lagi didatangi.`,
      term: {
        lead: "Bulan yang kamu pilih tadi jadi",
        name: "waktu pembanding",
        note: "Sebutkan di laporanmu, supaya pembaca tahu dibanding kapan.",
      },
    });
    screen = (
      <section className="ila-card l24-stage" aria-label="Pengunjung tiap bulan">
        <CalendarScene
          calendar={calendar}
          chosen={month}
          outcome={outcome}
          sent={work.sent}
          onChoose={(next) => change({ month: next })}
        />
        <div className="l24-sentence">
          <p aria-live="polite">
            Dibanding <strong>{month === null ? "bulan yang kamu ketuk" : monthName(calendar[month])}</strong>, {now.name} ini
          </p>
          <p>
            <DirectionChoice value={direction} locked={work.sent} onChange={(next) => change({ direction: next })} />
            {field(
              "Berubah berapa persen",
              work.amount,
              (next) => change({ amount: next }),
              outcome?.picture === "returned"
            )}
            %
          </p>
        </div>
      </section>
    );
  } else if (!work.sent) {
    const posts = postsOf(work.round);
    const { reports, sharing } = work;
    instruction = {
      task: work.round === 0 ? "Laporkan tiga pos baca." : "Laporkan tiga pos baca yang baru.",
      how: `Tulis selisih dan persen tiap pos. Lalu bagikan ${extraChairs(posts)} kursi tambahan dan piagam tumbuh paling cepat.`,
    };
    if (view < SHARING_VIEW) {
      primaryLabel = view + 1 < SHARING_VIEW ? `Buka ${POST_NAMES[view + 1]}` : "Bagikan kursi dan piagam";
      onPrimary = () => showView(view + 1);
    } else {
      primaryLabel = "Kirim semuanya";
      primaryDisabled = !canSendPosts(reports, sharing);
    }
    const setReport = (next: Partial<PostReport>) =>
      change({ reports: reports.map((report, i) => (i === view ? { ...report, ...next } : report)) });
    screen = (
      <section className="ila-card l24-stage" aria-label="Tiga pos baca">
        <div className="l24-tabs" role="group" aria-label="Pilih yang mau diisi">
          {[...POST_NAMES, "Kursi dan piagam"].map((name, i) => (
            <button key={name} type="button" className="l24-tab" aria-pressed={i === view} onClick={() => showView(i)}>
              {name}
            </button>
          ))}
        </div>
        {view < SHARING_VIEW ? (
          <>
            <div className="l24-road">
              <Hut look={view} />
              <table className="l24-table">
                <caption className="ila-sr-only">Pengunjung pos {posts[view].name}</caption>
                <tbody>
                  <tr>
                    <th scope="row">Tahun lalu</th>
                    <td>{posts[view].before} orang</td>
                  </tr>
                  <tr>
                    <th scope="row">Tahun ini</th>
                    <td>{posts[view].now} orang</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="l24-sentence">
              <p>
                <DirectionChoice
                  value={reports[view].direction}
                  locked={false}
                  onChange={(direction) => setReport({ direction })}
                />
              </p>
              <p>
                {field("Selisih orang", reports[view].amount, (next) => setReport({ amount: next }))} orang, atau
              </p>
              <p>{field("Selisih dalam persen", reports[view].percent, (next) => setReport({ percent: next }))} %</p>
            </div>
          </>
        ) : (
          <SharingScene
            posts={posts}
            reports={reports}
            sharing={sharing}
            onShare={(gift, post) => change({ sharing: { ...sharing, [gift]: post } })}
          />
        )}
      </section>
    );
  } else {
    const posts = postsOf(work.round);
    const { chairs, certificate } = work.sharing;
    const results = [
      ...(chairs === null ? [] : [{ art: <GiftArt gift="chairs" />, result: chairsResult(posts, chairs) }]),
      ...(certificate === null
        ? []
        : [{ art: <GiftArt gift="certificate" />, result: certificateResult(posts, certificate) }]),
      ...posts.map((post, i) => ({ art: <Hut look={i} />, result: reportResult(post, work.reports[i]) })),
    ];
    const missed = results.filter(({ result }) => !result.right).length;
    if (missed > 0) {
      hint = {
        explain: "Persen tiap pos dihitung dari angka tahun lalu di pos itu. Selisih menunjukkan berapa orang yang berubah, persen menunjukkan seberapa besar perubahannya dibanding dulu.",
        ask: "Kursi dibagikan menurut selisih atau persen, dan piagam menurut yang mana?",
      };
      feedback = { kind: "wrong", label: `${COUNT_WORDS[missed]} hal belum pas.` };
      primaryLabel = "Terima tiga pos baru";
      onPrimary = nextRound;
    } else {
      feedback = {
        kind: "right",
        label: "Laporan dan pembagiannya pas.",
        whyText:
          "Kursi mengikuti jumlah orang yang bertambah, piagam mengikuti persennya. Selisih dan persen menjawab pertanyaan yang berbeda.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = <Results results={results} />;
  }

  return (
    <IlaShell
      title={title}
      stepId="2.4"
      howToCount={step === 1 ? "30% dari 90 dihitung begini: 90 × 30 ÷ 100." : GROWTH}
      resultCard
      currentStep={step}
      totalSteps={LESSON_24_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan laporanmu."}
      canGoBack={step > 0}
      onBack={() => (instruction && step === 3 && view > 0 ? showView(view - 1) : goTo(step - 1))}
      feedback={feedback}
      hint={hint}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Pertumbuhan"
          visual={<SummaryArt />}
          ruleText="Pertumbuhan dihitung dari keadaan sebelumnya. Tulis selisihnya dan persennya, dan sebutkan dibanding kapan."
          conceptNote={
            <>
              Caranya: selisih dibagi angka sebelumnya, lalu dikali 100. Kalau yang berubah sudah berupa persen, misalnya
              dari 10% ke 15%, sebut naik 5 <strong>poin persen</strong>, bukan 5 persen.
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
