"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { writeNumber } from "@/domain/learning/calculator";
import {
  DIRECTIONS,
  DIRECTION_WORDS,
  DONOR_COLUMNS,
  DONOR_COLUMN_WORDS,
  EMPTY_CHANGE,
  FIRST_SENTENCE,
  LESSON_51_TOTAL_STEPS,
  MEMO_ROOM,
  SENTENCES,
  SPOT_LOOK_NAMES,
  canReport,
  changeWords,
  dogChange,
  donorResult,
  donorsMissed,
  marketOf,
  marketOutcome,
  memoCaseOf,
  memoOutcome,
  notebooksOf,
  officerCount,
  rabiesCaseOf,
  rabiesOutcome,
  readWhole,
  registerOf,
  sentencesOf,
  sketchRows,
  temporaryMarket,
  toiletAt,
  type Animal,
  type Change,
  type Direction,
  type DonorColumn,
  type DonorResult,
  type DonorRow,
  type MemoCase,
  type Notebook,
  type Officer,
  type Outcome,
  type SentenceId,
  type SketchRow,
  type Spot,
  type SpotLook,
  type Stall,
} from "@/domain/learning/kelas-5-1";
import "./langkah-5-1.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- People and animals ---------- */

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
  shirt,
}: {
  readonly who: string;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly shirt?: string;
}) {
  const seed = [...who].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const woman = /^(Bu|Uni|Nek)/.test(who);
  const covered = woman && seed % 4 !== 0;
  const hair = who.startsWith("Nek") || seed % 5 === 0 ? "#DCE5EE" : "#2B2118";
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {woman && !covered ? <path d="M-6-10v-12a6 6 0 0 1 12 0v12Z" fill={hair} /> : null}
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={shirt ?? pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {woman && !covered ? <path d="M-4.7-20.5c0-7 9.4-7 9.4 0-3-.6-5-1.8-6-3-1 1.4-2 2.2-3.4 3Z" fill={hair} /> : null}
      {!woman && seed % 3 === 0 ? <path d="M-4.7-21.5v-4.4c3-1.5 6.4-1.5 9.4 0v4.4c-3-1.2-6.4-1.2-9.4 0Z" fill="#0E1A2B" /> : null}
      {!woman && seed % 3 !== 0 ? <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={hair} /> : null}
    </g>
  );
}

/** On 40 by 34. */
const ANIMALS: Readonly<Record<Animal, ReactNode>> = {
  dog: (
    <>
      <path d="M6 16C2 14 2 9 4 7" fill="none" strokeWidth="3" />
      <path d="M8 24v7M12 25v6M20 25v6M24 24v7" fill="none" strokeWidth="3.4" />
      <path d="M5 19c0-4 3-5 6-5h12c3 0 4 2 4 5s-2 7-5 7H10c-3 0-5-3-5-7Z" fill="#D9A05B" />
      <circle cx="27" cy="12" r="7" fill="#D9A05B" />
      <ellipse cx="33.5" cy="14.5" rx="4.4" ry="3.2" fill="#FFF8E6" />
      <circle cx="37" cy="13.4" r="1.2" fill="#0E1A2B" />
      <circle cx="29" cy="10.4" r=".9" fill="#0E1A2B" />
      <path d="M23 6c-4 0-5 6-3 11 3 0 5-5 5-10Z" fill="#8A5A2B" />
    </>
  ),
  cat: (
    <>
      <path d="M8 24C1 23 1 14 5 10c2-2 1-4-1-5" fill="none" strokeWidth="2.8" />
      <path d="M10 25v6M14 26v5M21 26v5M25 25v6" fill="none" strokeWidth="2.6" />
      <path d="M7 21c0-4 3-5 6-5h9c3 0 4 2 4 5s-2 6-5 6h-9c-3 0-5-2-5-6Z" fill="#B8C6D6" />
      <path d="M22 10V2l5 4h4l5-4v8Z" fill="#B8C6D6" />
      <circle cx="29" cy="12" r="7" fill="#B8C6D6" />
      <path d="M13 16v5M17 16v5" fill="none" stroke="#4A5B70" strokeWidth="2" />
      <circle cx="26.4" cy="11" r=".9" fill="#0E1A2B" />
      <circle cx="31.6" cy="11" r=".9" fill="#0E1A2B" />
      <path d="M28 14h2l-1 1.2ZM24 14l-6-1M24 15.6l-6 1M34 14l5-1M34 15.6l5 1" fill="none" strokeWidth=".9" />
    </>
  ),
};

/* ---------- The market, all on 62 by 58 ---------- */

const ROOFS = [
  ["#009FE3", "#BAE6FD", "#0073A8"],
  ["#36B9A0", "#BFE9DE", "#0F766E"],
  ["#FF7970", "#FFC4BF", "#C23B32"],
  ["#8F83F2", "#C7C0FA", "#4C3EC4"],
] as const;
const PLAIN_ROOF = ["#FFC857", "#FFF8E6", "#F59E0B"] as const;
const GOODS = ["#10B981", "#FF7970", "#FFC857", "#8F83F2"];

function Goods({ x, y, seed }: { readonly x: number; readonly y: number; readonly seed: number }) {
  return [0, 5, 10, 2.5, 7.5].map((dx, i) => (
    <circle key={dx} cx={x + dx} cy={y - (i > 2 ? 4 : 0)} r="2.7" fill={pick(GOODS, seed)} strokeWidth=".9" />
  ));
}

function Cardboard({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0h12v10H0Z" fill="#F0C48A" />
      <path d="M0 0l4-4h12l-4 4Z" fill="#FFF8E6" />
      <path d="M12 0l4-4v9l-4 5Z" fill="#D9A05B" />
      <path d="M6 0v4" />
    </g>
  );
}

function Sack({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-8 0c-3-6-2-13 2-15H6c4 2 5 9 2 15Z" fill="#F0C48A" />
      <path d="M-6-15l-2-4h16l-2 4Z" fill="#D9A05B" />
    </g>
  );
}

function Guitar({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-28)`}>
      <path d="M4-1.4h20v2.8H4Z" fill="#8A5A2B" />
      <ellipse cx="0" cy="0" rx="8" ry="6" fill="#F59E0B" />
      <circle r="2" fill="#0E1A2B" />
    </g>
  );
}

/** A little shop: open with someone behind the counter, or with its shutter down. */
function ShopShape({
  roof,
  shutter = 0,
  goods,
  children,
}: {
  readonly roof: readonly [string, string, string];
  /** How far the shutter is down. */
  readonly shutter?: number;
  /** The colour of what lies on the counter; without it there is no counter. */
  readonly goods?: number;
  readonly children?: ReactNode;
}) {
  return (
    <>
      <path d="M6 18h42v37H6Z" fill="#EBF8FE" />
      <path d="M48 18l8-9v37l-8 9Z" fill="#B8C6D6" />
      {children}
      {shutter > 0 ? (
        <>
          <path d={`M6 18h42v${shutter}H6Z`} fill="#DCE5EE" />
          <path
            d={Array.from({ length: Math.floor((shutter - 6) / 5) }, (_, i) => `M8 ${28 + i * 5}h38`).join("")}
            stroke="#7B8CA0"
          />
        </>
      ) : null}
      {goods === undefined ? null : (
        <>
          <path d="M4 42h46v13H4Z" fill="#F0C48A" />
          <path d="M4 42l5-5h46l-5 5Z" fill="#FFF8E6" />
          <path d="M50 42l5-5v12l-5 6Z" fill="#D9A05B" />
          <Goods x={35} y={39} seed={goods} />
        </>
      )}
      <path d="M2 18 10 5h50l-8 13Z" fill={roof[0]} />
      <path d="M2 18h50v6H2Z" fill={roof[1]} />
      <path d="M52 18l8-13v6l-8 13Z" fill={roof[2]} />
    </>
  );
}

/** One spot of the old market, or one figure on a sketch. */
function SpotShape({ look, who, seed }: { readonly look: SpotLook | "helper" | "supplier"; readonly who: string; readonly seed: number }) {
  if (look === "kiosk") {
    return (
      <ShopShape roof={pick(ROOFS, seed)} goods={seed}>
        <Person who={who} x={21} y={55} size={1.1} />
      </ShopShape>
    );
  }
  if (look === "closed") return <ShopShape roof={pick(ROOFS, seed)} shutter={37} />;
  if (look === "storage") {
    return (
      <ShopShape roof={pick(ROOFS, seed)} shutter={17}>
        <path d="M6 30h42v25H6Z" fill="#005A85" />
        <Cardboard x={10} y={45} />
        <Cardboard x={27} y={45} />
        <Cardboard x={18} y={37} />
      </ShopShape>
    );
  }
  if (look === "table") {
    return (
      <>
        <Person who={who} x={30} y={46} size={1.3} />
        <path d="M9 42v13M48 42v13M56 34v13" strokeWidth="2.6" />
        <path d="M5 40 14 31h45l-9 9Z" fill="#F0C48A" />
        <path d="M5 40h45v5H5Z" fill="#D9A05B" />
        <path d="M50 40l9-9v5l-9 9Z" fill="#B9803F" />
        <Goods x={15} y={36} seed={seed} />
        <Goods x={37} y={36} seed={seed} />
      </>
    );
  }
  if (look === "mat") {
    return (
      <>
        <path d="M2 55 14 36h46L48 55Z" fill="#C7C0FA" />
        <path d="M8 52 16 39M42 52l8-13" stroke="#6758E8" strokeWidth="2" />
        <Person who={who} x={32} y={44} size={1.2} />
        <ellipse cx="32" cy="43" rx="10" ry="4" fill="#4A5B70" />
        <Goods x={12} y={51} seed={seed} />
        <Goods x={31} y={52} seed={seed + 1} />
      </>
    );
  }
  if (look === "cart") {
    return (
      <>
        <Person who={who} x={51} y={54} size={1.3} />
        <path d="M8 34V10M38 34V10" strokeWidth="1.8" />
        <path d="M2 14C6 3 40 3 44 14Z" fill={pick(ROOFS, seed)[0]} />
        <path d="M10 22h18v12H10Z" fill="#BAE6FD" />
        <path d="M13 30h4M20 28h4" strokeWidth="2.4" stroke="#F59E0B" />
        <path d="M4 34h38v14H4Z" fill="#FFFFFF" />
        <path d="M4 38h38" stroke={pick(ROOFS, seed)[0]} strokeWidth="2.6" />
        <circle cx="13" cy="50" r="6" fill="#4A5B70" />
        <circle cx="33" cy="50" r="6" fill="#4A5B70" />
      </>
    );
  }
  return (
    <>
      <ellipse cx="31" cy="55" rx="17" ry="3" fill="#DCE5EE" stroke="none" />
      <Person who={who} x={28} y={55} size={1.7} />
      {look === "porter" ? <Sack x={42} y={30} /> : null}
      {look === "singer" ? <Guitar x={27} y={42} /> : null}
      {look === "supplier" ? (
        <>
          <Cardboard x={34} y={45} />
          <Cardboard x={34} y={35} />
        </>
      ) : null}
      {look === "helper" ? <path d="M20 41h16l-2 10H22ZM22 41c0-8 12-8 12 0" fill="#FFF8E6" /> : null}
    </>
  );
}

/** What stands in a stall of the temporary market. */
function StallShape({ spot, use }: { readonly spot: Spot; readonly use: Stall["use"] }) {
  if (use === "empty") {
    return (
      <ShopShape roof={PLAIN_ROOF}>
        <path d="M8 52l9-7M39 52l9-7M10 30l6 5M15 30l-5 5" fill="none" stroke="#7B8CA0" />
      </ShopShape>
    );
  }
  if (use === "seller") {
    return (
      <ShopShape roof={PLAIN_ROOF} goods={spot.info.length}>
        <Person who={spot.seller ?? ""} x={21} y={55} size={1.1} />
      </ShopShape>
    );
  }
  return (
    <ShopShape roof={PLAIN_ROOF}>
      {spot.look === "storage" ? (
        <>
          <Cardboard x={9} y={45} />
          <Cardboard x={27} y={45} />
          <Cardboard x={17} y={34} />
        </>
      ) : null}
      {spot.look === "porter" ? (
        <>
          <Sack x={34} y={54} />
          <g transform="translate(35 49) rotate(-72)">
            <Person who={spot.info} x={0} y={0} />
          </g>
          <path d="M9 29h4l-4 4h4M15 26h3l-3 3h3" fill="none" />
        </>
      ) : null}
      {spot.look === "singer" ? (
        <>
          <Person who={spot.info} x={23} y={55} size={1.15} />
          <Guitar x={22} y={46} />
          <path d="M37 38v-8l5-1v8M10 36v-7" fill="none" />
          <circle cx="35.6" cy="38" r="1.6" fill="#0E1A2B" />
          <circle cx="40.6" cy="37" r="1.6" fill="#0E1A2B" />
          <circle cx="8.6" cy="36" r="1.6" fill="#0E1A2B" />
        </>
      ) : null}
    </ShopShape>
  );
}

const IDLE_WORDS: Partial<Record<SpotLook, string>> = { storage: "kardus", porter: "tidur", singer: "konser" };

function MarketArt({ children }: { readonly children: ReactNode }) {
  return (
    <svg className="l51-art" viewBox="0 0 62 58" aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

/* ---------- Pictures of 104 by 94 ---------- */

const OLD_MARKET = (
  <>
    <path d="M2 66 52 42l50 24-50 26Z" fill="#DCE5EE" />
    <g transform="translate(6 14)">
      <ShopShape roof={ROOFS[0]} goods={1}>
        <Person who="Uni Lis" x={21} y={55} size={1.1} />
      </ShopShape>
    </g>
    <path d="M70 80 78 30M94 84 88 32M73 64h19M75 48h15" fill="none" stroke="#F59E0B" strokeWidth="3.4" />
  </>
);

const TOILET = (
  <>
    <path d="M4 74 52 54l48 20-48 18Z" fill="#BFE9DE" />
    <path d="M24 32h44v48H24Z" fill="#FFFFFF" />
    <path d="M68 32l16-12v48L68 80Z" fill="#B8C6D6" />
    <path d="M18 32 34 16h56L74 32Z" fill="#009FE3" />
    <path d="M30 42h14v38H30ZM49 42h14v38H49Z" fill="#BAE6FD" />
    <path d="M41 62h.1M60 62h.1" strokeWidth="3" />
    <circle cx="37" cy="49" r="2" fill="#0E1A2B" />
    <circle cx="56" cy="49" r="2" fill="#0E1A2B" />
    <path d="M37 52v6M56 51l-3 6h6Z" fill="#0E1A2B" />
  </>
);

function Beast({ kind, x, y }: { readonly kind: Animal; readonly x: number; readonly y: number }) {
  return <g transform={`translate(${x} ${y}) scale(.8)`}>{ANIMALS[kind]}</g>;
}

const COAT = "#FFFFFF";

/** What the head of the office did with the report. */
const RABIES_SCENES: Readonly<Record<Direction | "right", { readonly art: ReactNode; readonly words: string }>> = {
  up: {
    words: "Satu petugas, dan antreannya sampai ke jalan.",
    art: (
      <>
        <path d="M2 64 52 38l50 26-50 27Z" fill="#DCE5EE" />
        <Person who="Pak Ari" x={14} y={62} size={1.4} shirt={COAT} />
        <Beast kind="dog" x={24} y={24} />
        <Beast kind="cat" x={60} y={26} />
        <Beast kind="dog" x={34} y={42} />
        <Beast kind="dog" x={68} y={46} />
        <Beast kind="dog" x={42} y={62} />
      </>
    ),
  },
  down: {
    words: "Petugasnya berderet mengerumuni seekor anjing.",
    art: (
      <>
        <path d="M2 64 52 38l50 26-50 27Z" fill="#DCE5EE" />
        {["Pak Ari", "Bu Mia", "Pak Tono", "Bu Nia", "Pak Jo"].map((who, i) => (
          <Person key={who} who={who} x={14 + i * 19} y={48 + (i % 2) * 8} size={1.3} shirt={COAT} />
        ))}
        <Beast kind="dog" x={36} y={58} />
      </>
    ),
  },
  same: {
    words: "Petugas dan jadwalnya masih yang tahun lalu.",
    art: (
      <>
        <path d="M2 64 52 38l50 26-50 27Z" fill="#DCE5EE" />
        <path d="M8 14h40v32H8Z" fill="#FFFFFF" />
        <path d="M8 14h40v9H8Z" fill="#E5484D" />
        <path d="M14 30h28M14 37h28" stroke="#7B8CA0" strokeDasharray="3 4" strokeWidth="3" />
        <Person who="Bu Mia" x={72} y={66} size={1.5} shirt={COAT} />
        <Beast kind="dog" x={28} y={54} />
      </>
    ),
  },
  right: {
    words: "Petugasnya pas, dan antreannya lancar.",
    art: (
      <>
        <path d="M2 64 52 38l50 26-50 27Z" fill="#BFE9DE" />
        <Person who="Pak Ari" x={24} y={54} size={1.4} shirt={COAT} />
        <Person who="Bu Mia" x={76} y={54} size={1.4} shirt={COAT} />
        <Beast kind="dog" x={12} y={54} />
        <Beast kind="dog" x={62} y={54} />
        <path d="M50 28c-5-4-8-7-8-11 0-5 6-6 8-2 2-4 8-3 8 2 0 4-3 7-8 11Z" fill="#FF7970" />
      </>
    ),
  },
};

const LETTER = (
  <>
    <path d="M14 16l6-3 76 38-6 3Z" fill="#FFC857" />
    <path d="M90 54l6-3v32l-6 3Z" fill="#F59E0B" />
    <path d="M14 16 90 54v32L14 48Z" fill="#FFF8E6" />
    <path d="M14 48 42 46M90 86 62 56" fill="none" />
    <path d="M14 16 52 57l38-3Z" fill="#FFFFFF" />
  </>
);

const NOTEBOOK = (
  <>
    <path d="M10 50v10l40 22V72Z" fill="#0073A8" />
    <path d="M50 72v10l44-24V48Z" fill="#FFFFFF" />
    <path d="M10 50 54 26l40 22-44 24Z" fill="#009FE3" />
    <path d="M36 47l18-10 16 9-18 10Z" fill="#FFF8E6" />
  </>
);

function Art({ children }: { readonly children: ReactNode }) {
  return (
    <svg className="l51-art" viewBox="0 0 104 94" aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

/** What is going on, with its picture; after sending, what happened. */
function Strip({ art, wrong = false, children }: { readonly art: ReactNode; readonly wrong?: boolean; readonly children: ReactNode }) {
  return (
    <div className={`l51-strip ${wrong ? "l51-here" : ""}`}>
      <Art>{art}</Art>
      <p aria-live="polite">{children}</p>
    </div>
  );
}

/* ---------- Screen 1 ---------- */

function OldMarket({
  market,
  tagged,
  onChange,
}: {
  readonly market: readonly Spot[];
  readonly tagged: readonly number[];
  readonly onChange: (tagged: readonly number[]) => void;
}) {
  const [asked, setAsked] = useState<number | null>(null);
  return (
    <>
      <Strip art={OLD_MARKET}>Pasar ini diperbaiki. Di pasar sementara harus ada satu tempat untuk tiap orang yang berjualan.</Strip>
      <ul className="l51-market">
        {market.map(({ look, info, seller }, i) => {
          const place = `tempat ${i + 1}, ${SPOT_LOOK_NAMES[look]}`;
          const number = tagged.indexOf(i) + 1;
          return (
            <li key={info}>
              <button
                type="button"
                className="l51-spot"
                aria-label={`Lihat ${place}`}
                aria-expanded={asked === i}
                onClick={() => setAsked(asked === i ? null : i)}
              >
                <MarketArt>
                  <SpotShape look={look} who={seller ?? info} seed={i} />
                </MarketArt>
                {number > 0 ? <span className="l51-number">{number}</span> : null}
              </button>
              <div className="l51-info" aria-live="polite">
                {asked === i ? <p>{info}</p> : null}
              </div>
              <button
                type="button"
                className="l51-tag"
                aria-label={number > 0 ? `Lepas nomor dari ${place}` : `Beri nomor ke ${place}`}
                aria-pressed={number > 0}
                onClick={() => onChange(number > 0 ? tagged.filter((one) => one !== i) : [...tagged, i])}
              >
                {number > 0 ? "Lepas" : "Beri nomor"}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function NewMarket({ market, tagged }: { readonly market: readonly Spot[]; readonly tagged: readonly number[] }) {
  const { stalls, outside } = temporaryMarket(market, tagged);
  return (
    <div className="l51-moved" aria-live="polite">
      <ul className="l51-stalls" aria-label="Pasar sementara">
        {stalls.map(({ spot, use }) => (
          <li key={spot} className={use === "seller" ? "" : "l51-here"}>
            <MarketArt>
              <StallShape spot={market[spot]} use={use} />
            </MarketArt>
            {use === "seller" ? market[spot].seller : use === "empty" ? "kosong" : IDLE_WORDS[market[spot].look]}
          </li>
        ))}
      </ul>
      {outside.length > 0 ? (
        <ul className="l51-outside" aria-label="Di luar, kehujanan">
          {outside.map((spot, i) => {
            const who = market[spot].seller ?? "";
            return (
              <li key={spot}>
                <svg className="l51-art" viewBox="0 0 50 58" aria-hidden="true">
                  <g {...INK}>
                    <ellipse cx="25" cy="54" rx="20" ry="3.4" fill="#BAE6FD" stroke="#009FE3" />
                    <Person who={who} x={25} y={54} size={1.45} />
                    <path d="M3 18C10 5 38 3 48 14c-12 3-30 7-45 4Z" fill="#10B981" />
                    <path d="M3 18c14-2 30-4 45-4M36 15v24" fill="none" />
                    <path
                      className="l51-rain"
                      style={{ animationDelay: `${i * -170}ms` }}
                      d="M6 26v5M12 36v5M43 24v5M46 38v5M9 2v4M24 0v4M41 3v4M4 44v5"
                      stroke="#009FE3"
                      strokeWidth="1.8"
                    />
                  </g>
                </svg>
                {who}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

/* ---------- Screen 2 ---------- */

const OFFICERS: readonly Officer[] = ["rudi", "sari"];
const OFFICER_NAMES: Readonly<Record<Officer, string>> = { rudi: "Rudi", sari: "Sari" };

/** One market as it was drawn; after sending, whom its officer counted. */
function Sketch({
  officer,
  place,
  rows,
  total,
  toilet,
}: {
  readonly officer: Officer;
  readonly place: string;
  readonly rows: readonly SketchRow[];
  /** Null until the memo has been sent. */
  readonly total: number | null;
  readonly toilet: boolean;
}) {
  const name = OFFICER_NAMES[officer];
  return (
    <section className="l51-sketch" aria-label={`Pasar ${place}`}>
      {total === null ? null : <div className="l51-toilet">{toilet ? <Art>{TOILET}</Art> : null}</div>}
      <h2>{place}</h2>
      <p>
        {total === null ? (
          `Dihitung ${name}`
        ) : (
          <>
            {name} menghitung <strong>{total}</strong>
          </>
        )}
      </p>
      <ul>
        {rows.map(({ kind, caption, size, counted }) => {
          const left = total !== null && !counted;
          const words = `${size} ${caption}`;
          return (
            <li key={kind} className={left ? "l51-left-out" : ""}>
              <span>
                {Array.from({ length: size }, (_, i) => (
                  <MarketArt key={i}>
                    <SpotShape look={kind === "open" ? "kiosk" : kind} who={`${(i + size) % 2 ? "Bu" : "Pak"} ${kind}${i}`} seed={i + size} />
                  </MarketArt>
                ))}
              </span>
              {left ? <s>{words}</s> : words}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function MemoScene({
  current,
  offered,
  memo,
  sent,
  onChange,
}: {
  readonly current: MemoCase;
  readonly offered: readonly SentenceId[];
  readonly memo: readonly SentenceId[];
  readonly sent: boolean;
  readonly onChange: (memo: readonly SentenceId[]) => void;
}) {
  return (
    <>
      {sent ? null : <Strip art={TOILET}>Toilet baru dibangun di pasar yang pedagangnya terbanyak. Rudi dan Sari menghitung menurut memomu.</Strip>}
      <div className="l51-sketches" aria-live="polite">
        {OFFICERS.map((officer) => (
          <Sketch
            key={officer}
            officer={officer}
            place={current.markets[officer].place}
            rows={sketchRows(current, memo, officer)}
            total={sent ? officerCount(current, memo, officer) : null}
            toilet={sent && toiletAt(current, memo) === officer}
          />
        ))}
      </div>
      <div className="l51-memo" role="group" aria-label="Memo untuk Rudi dan Sari">
        <p>{FIRST_SENTENCE}</p>
        {Array.from({ length: MEMO_ROOM }, (_, i) => {
          const id = memo[i];
          if (!id) return <span key={i} className="l51-line" />;
          return (
            <button key={id} type="button" className="l51-line" disabled={sent} onClick={() => onChange(memo.filter((one) => one !== id))}>
              {SENTENCES[id]}
              {sent ? null : <span>Hapus</span>}
            </button>
          );
        })}
      </div>
      {sent ? null : (
        <div className="l51-sentences" role="group" aria-label="Kalimat untuk memomu">
          {offered
            .filter((id) => !memo.includes(id))
            .map((id) => (
              <button key={id} type="button" className="l51-button" disabled={memo.length === MEMO_ROOM} onClick={() => onChange([...memo, id])}>
                {SENTENCES[id]}
              </button>
            ))}
        </div>
      )}
    </>
  );
}

/* ---------- Screen 3 ---------- */

const ANIMAL_NAMES: Readonly<Record<Animal, string>> = { dog: "anjing", cat: "kucing" };

function Book({ name, head, animals }: Notebook) {
  const [open, setOpen] = useState(false);
  return (
    <div className="l51-book">
      <button type="button" className="l51-cover" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? null : <Art>{NOTEBOOK}</Art>}
        <strong>{name}</strong>
        {animals.length} ekor
      </button>
      {open ? (
        <div className="l51-page">
          <p>{head}</p>
          <ul>
            {animals.map((animal, i) => (
              <li key={i}>
                <svg className="l51-art" viewBox="0 0 40 34" role="img" aria-label={ANIMAL_NAMES[animal]}>
                  <g {...INK}>{ANIMALS[animal]}</g>
                </svg>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function RabiesScene({
  notebooks,
  change,
  sent,
  outcome,
  onChange,
}: {
  readonly notebooks: readonly Notebook[];
  readonly change: Change;
  readonly sent: boolean;
  readonly outcome: Outcome | null;
  readonly onChange: (next: Partial<Change>) => void;
}) {
  const scene = RABIES_SCENES[outcome && change.direction ? change.direction : "right"];
  return (
    <>
      {sent ? (
        <Strip key="sent" art={scene.art} wrong={outcome !== null}>
          {scene.words}
        </Strip>
      ) : (
        <Strip key="asked" art={LETTER}>
          Pak Kepala bertanya: “Dihitung dengan cara yang sama, vaksinasi rabies naik atau turun berapa dari tahun lalu?”
        </Strip>
      )}
      <div className="l51-books">
        {notebooks.map((notebook) => (
          <Book key={notebook.name} {...notebook} />
        ))}
      </div>
      <div className="l51-report">
        <p>Dibanding tahun lalu</p>
        <div className="l51-directions" role="group" aria-label="Dibanding tahun lalu">
          {DIRECTIONS.map((direction) => (
            <button
              key={direction}
              type="button"
              className="l51-button"
              aria-pressed={change.direction === direction}
              disabled={sent}
              onClick={() => onChange({ direction })}
            >
              {DIRECTION_WORDS[direction]}
            </button>
          ))}
        </div>
        {change.direction === "same" ? null : (
          <p className="l51-amount">
            <AmountInput name="Berapa ekor" value={change.amount} locked={sent} framed={outcome !== null} onChange={(amount) => onChange({ amount })} />
            ekor
          </p>
        )}
      </div>
    </>
  );
}

/* ---------- Screen 4 ---------- */

function DonorScene({
  register,
  answers,
  onChange,
}: {
  readonly register: readonly DonorRow[];
  readonly answers: Readonly<Record<DonorColumn, string>>;
  readonly onChange: (next: Partial<Record<DonorColumn, string>>) => void;
}) {
  return (
    <div className="l51-donors">
      <table className="l51-register">
        <caption>Buku donor darah</caption>
        <thead>
          <tr>
            <th scope="col">Bulan</th>
            <th scope="col">Nama</th>
            <th scope="col">Darahnya</th>
            <th scope="col">Pertama kali</th>
          </tr>
        </thead>
        <tbody>
          {register.map(({ month, name, taken, firstTime }, i) => (
            <tr key={i}>
              <td>{month}</td>
              <td>{name}</td>
              <td>{taken ? "diambil" : "ditolak"}</td>
              <td>{firstTime ? "ya" : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="l51-template" role="group" aria-label="Templat yang diminta">
        {DONOR_COLUMNS.map((column) => {
          const { name, definition } = DONOR_COLUMN_WORDS[column];
          return (
            <div key={column}>
              <label htmlFor={`l51-${column}`}>{name}</label>
              <p>{definition}</p>
              <AmountInput id={`l51-${column}`} value={answers[column]} locked={false} onChange={(text) => onChange({ [column]: text })} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** On 26 by 30: what was made or needed because of the figure. */
const PIECES: Readonly<Record<DonorColumn, ReactNode>> = {
  bags: (
    <>
      <path d="M10 5V1h6v4" fill="#FFFFFF" />
      <path d="M4 8c0-2 1-3 3-3h12c2 0 3 1 3 3v12c0 4-4 5-9 5s-9-1-9-5Z" fill="#E5484D" />
      <path d="M8 10h10v6H8Z" fill="#FFFFFF" />
      <path d="M13 25v4" fill="none" />
    </>
  ),
  donors: (
    <>
      <path d="M3 12h20v15H3Z" fill="#8F83F2" />
      <path d="M2 8h22v5H2Z" fill="#C7C0FA" />
      <path d="M13 8v19M13 8C6 8 6 1 10 2c2 1 3 4 3 6 0-2 1-5 3-6 4-1 4 6-3 6Z" fill="#FFC857" />
    </>
  ),
  fresh: (
    <>
      <path d="M1 7h24v17H1Z" fill="#FFFFFF" />
      <path d="M1 7h24v4H1Z" fill="#009FE3" />
      <path d="M8 21c-3-2-4-4-4-5 0-2 3-3 4-1 1-2 4-1 4 1 0 1-1 3-4 5Z" fill="#E5484D" />
      <path d="M15 15h7M15 19h5" stroke="#7B8CA0" />
    </>
  ),
};
/** Nobody counts more than these on the stage. */
const MOST_PIECES = 12;

function DonorResults({ results }: { readonly results: readonly DonorResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan tiga angkamu">
      <ul className="l51-outcomes">
        {results.map(({ column, right, label, yours, real, why }) => (
          <li key={column} className={right ? "l51-outcome--right" : "l51-outcome--wrong"}>
            <h2>{DONOR_COLUMN_WORDS[column].name}</h2>
            <div className="l51-pieces" aria-hidden="true">
              {Array.from({ length: Math.min(MOST_PIECES, Math.max(yours, real)) }, (_, i) => (
                <svg key={i} className={i < Math.min(yours, real) ? "" : "l51-odd"} viewBox="0 0 26 30">
                  <g {...INK}>{PIECES[column]}</g>
                </svg>
              ))}
            </div>
            <p>{label}</p>
            {right ? null : (
              <dl>
                <dt>Tulisanmu</dt>
                <dd>{writeNumber(yours)}</dd>
                <dt>Menurut bukunya</dt>
                <dd>{real}</dd>
              </dl>
            )}
            {why ? <p>{why}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** A rope around those who count; the boxes and the porter stay outside it. */
function SummaryArt() {
  return (
    <svg
      className="l51-summary-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Tali mengelilingi tiga penjual yang dihitung. Gudang dan kuli angkut ada di luar tali."
    >
      <ellipse cx="150" cy="86" rx="146" ry="80" fill="#EBF8FE" stroke="#009FE3" strokeWidth="5" strokeDasharray="13 9" />
      {(["kiosk", "mat", "cart"] as const).map((look, i) => (
        <g key={look} {...INK}>
          <g transform={`translate(${32 + i * 80} 50) scale(1.2)`}>
            <SpotShape look={look} who={["Pak Rizal", "Bu Erna", "Mas Budi"][i]} seed={i + 1} />
          </g>
          <circle cx={70 + i * 80} cy="34" r="13" fill="#FFC857" />
          <text x={70 + i * 80} y="40" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0E1A2B" stroke="none">
            {i + 1}
          </text>
        </g>
      ))}
      <g {...INK}>
        <g transform="translate(304 58) scale(1.15)">
          <SpotShape look="storage" who="" seed={3} />
        </g>
        <g transform="translate(372 58) scale(1.15)">
          <SpotShape look="porter" who="Da Men" seed={0} />
        </g>
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  /** In the order in which the numbers were given. */
  readonly tagged: readonly number[];
  readonly memo: readonly SentenceId[];
  readonly change: Change;
  readonly donors: Readonly<Record<DonorColumn, string>>;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  tagged: [],
  memo: [],
  change: EMPTY_CHANGE,
  donors: { bags: "", donors: "", fresh: "" },
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_51_TOTAL_STEPS }, () => newWork(0));

export function Langkah51({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-5-1", LESSON_51_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(5, 1)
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
    const market = marketOf(round);
    instruction = {
      task: "Bagikan nomor untuk pasar sementara.",
      how: "Satu nomor berarti satu tempat. Ketuk gambarnya kalau kamu mau tahu siapa yang ada di situ.",
    };
    if (sent) {
      hint = {
        explain: "Bentuk tempatnya tidak menunjukkan siapa yang berjualan. Ketuk semua gambarnya, lalu baca keterangannya dan nama orangnya.",
        ask: "Apakah ada yang berjualan di sini, dan apakah orang itu sudah dapat nomor?",
      };
      judge(marketOutcome(market, work.tagged), "Coba di pasar lain", {
        kind: "right",
        label: "Setiap penjual dapat satu tempat.",
        whyText: "Kamu menghitung orang yang berjualan, bukan kios atau mejanya.",
      });
    } else {
      primaryLabel = "Kirim nomornya";
      primaryDisabled = work.tagged.length === 0;
    }
    screen = (
      <section className="ila-card l51-stage" aria-label={sent ? "Pasar sementara" : "Pasar yang diperbaiki"}>
        {sent ? (
          <NewMarket market={market} tagged={work.tagged} />
        ) : (
          <OldMarket key={round} market={market} tagged={work.tagged} onChange={(tagged) => change({ tagged })} />
        )}
      </section>
    );
  } else if (step === 1) {
    const current = memoCaseOf(round);
    instruction = {
      task: "Tulis memo untuk Rudi dan Sari.",
      how: "Mereka menghitung pedagang di dua pasar. Tambahkan paling banyak tiga kalimat, lalu kirim memonya.",
    };
    if (sent) {
      const [rudi, sari] = OFFICERS.map((officer) => officerCount(current, work.memo, officer));
      hint = {
        explain: "Rudi dan Sari hanya punya memomu untuk memutuskan siapa yang dihitung. Baca tulisan di bawah gambar kedua pasar, lalu cari kalimat tentang orang-orang itu.",
        ask: "Siapa di gambar itu yang bisa dihitung Rudi, tetapi tidak oleh Sari?",
      };
      judge(memoOutcome(current, work.memo), "Coba di dua pasar lain", {
        kind: "right",
        label: `Toiletnya dibangun di ${current.markets.sari.place}, ${sari} lawan ${rudi}.`,
        whyText: "Rudi dan Sari memakai batas yang sama, jadi angka mereka bisa dibandingkan.",
        term: {
          lead: "Penjelasan yang memberi batas apa yang masuk dan apa yang tidak namanya",
          name: "Definisi",
        },
      });
    } else {
      primaryLabel = "Kirim memonya";
    }
    screen = (
      <section className="ila-card l51-stage" aria-label="Dua pasar dan memomu">
        <MemoScene current={current} offered={sentencesOf(round)} memo={work.memo} sent={sent} onChange={(memo) => change({ memo })} />
      </section>
    );
  } else if (step === 2) {
    const current = rabiesCaseOf(round);
    const outcome = sent ? rabiesOutcome(current, work.change) : null;
    instruction = {
      task: "Jawab pertanyaan Pak Kepala.",
      how: "Ada dua buku catatan vaksinasi rabies, dan keduanya bisa dibuka. Tulis naik atau turun berapa.",
    };
    if (sent) {
      hint = {
        explain: "Angka di sampul menghitung semua hewan di buku itu. Ketuk kedua bukunya, lalu bandingkan tulisan “Yang dicatat” di atas halamannya.",
        ask: "Hewan apa yang dicatat di kedua tahun, dan berapa banyaknya di tiap buku?",
      };
      judge(outcome, "Buka dua buku lain", {
        kind: "right",
        label: `${changeWords(dogChange(current))}.`,
        whyText: `Anjing dicatat di kedua tahun: ${current.lastDogs}, lalu ${current.dogs}. Kucing baru dicatat tahun ini. Kalau definisinya berubah, angkanya tidak bisa langsung dibandingkan.`,
      });
    } else {
      primaryLabel = "Kirim jawabannya";
      primaryDisabled = !canReport(work.change);
    }
    screen = (
      <section className="ila-card l51-stage" aria-label="Dua buku vaksinasi rabies">
        <RabiesScene
          key={round}
          notebooks={notebooksOf(current)}
          change={work.change}
          sent={sent}
          outcome={outcome}
          onChange={(next) => change({ change: { ...work.change, ...next } })}
        />
      </section>
    );
  } else {
    const register = registerOf(round);
    const { donors } = work;
    if (!sent) {
      instruction = {
        task: "Isi tiga kolom dari satu buku.",
        how: "Ketiganya diambil dari buku donor darah yang sama. Isi semuanya, lalu kirim sekaligus.",
      };
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = DONOR_COLUMNS.some((column) => Number.isNaN(readWhole(donors[column])));
      screen = (
        <section className="ila-card l51-stage" aria-label="Buku donor darah dan templatnya">
          <DonorScene register={register} answers={donors} onChange={(next) => change({ donors: { ...donors, ...next } })} />
        </section>
      );
    } else {
      const results = DONOR_COLUMNS.map((column) => donorResult(register, column, donors[column]));
      const missed = donorsMissed(results);
      if (missed) {
        hint = {
          explain: "Satu baris berarti satu kedatangan, jadi nama yang sama bisa muncul lagi. Untuk tiap kolom, baca penjelasan di bawah judulnya, lalu periksa semua baris bukunya.",
          ask: "Menurut penjelasan itu, apakah baris ini ikut dihitung?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Terima buku baru";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Satu buku, tiga angka yang cocok.",
          whyText: "Angkanya berbeda karena tiap kolom punya definisinya sendiri.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <DonorResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="5.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_51_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan tiga angkamu."}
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
          conceptTitle="Definisi"
          visual={<SummaryArt />}
          ruleText="Tulis batasnya sebelum menghitung: siapa yang ikut dan siapa yang tidak. Kalau batasnya berubah, angkanya tidak bisa langsung dibandingkan."
          conceptNote={
            <>
              Sebelum menulis <strong>definisi</strong> sendiri, lihat dulu apakah BPS sudah punya.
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
