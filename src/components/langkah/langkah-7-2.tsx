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
  FEWEST,
  FULL_LIST,
  HANDOUTS,
  HANDOUT_NAMES,
  LESSON_72_TOTAL_STEPS,
  MERGED_TABLE,
  NOTHING_DECIDED,
  boardCaseOf,
  boardResult,
  counterCaseOf,
  counterMissed,
  counterResults,
  countCaseOf,
  lineCount,
  lineName,
  mergeLines,
  printResult,
  readerSum,
  safeReason,
  splitLine,
  toggleColumn,
  toggleCover,
  totalOf,
  untouched,
  type ActArt,
  type BoardCase,
  type BoardResult,
  type CountCase,
  type Dish,
  type Handing,
  type Outcome,
  type PrintResult,
  type Printed,
  type ReaderId,
  type Removed,
  type Visitor,
  type VisitorResult,
} from "@/domain/learning/kelas-7-2";
import "./langkah-7-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l72-art ${className}`} viewBox={box} aria-hidden="true">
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
function Person({ who, x, y, size = 1, shirt }: { readonly who: string; readonly x: number; readonly y: number; readonly size?: number; readonly shirt?: string }) {
  const woman = /^(Bu|Uni|Nek|Rika|Salsa)/.test(who);
  const old = who.startsWith("Nek");
  const seed = [...who].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const covered = woman && seed % 4 !== 0;
  const hair = old ? "#DCE5EE" : "#2B2118";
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

/* ---------- Things, standing on (0, 0) ---------- */

/** About 40 wide. */
const DENTURE = (
  <>
    <path d="M-20-21c0-10 9-14 20-14s20 4 20 14Z" fill="#FF9F98" />
    <path d="M-20-21h40l-2 8h-36Z" fill="#FFFFFF" />
    <path d="M-18-11h36l-1 6h-34Z" fill="#FFFFFF" />
    <path d="M-18-5h36c0 4-8 5-18 5s-18-1-18-5Z" fill="#FF9F98" />
    <path d="M-12-21v8M-4-21v8M4-21v8M12-21v8M-11-11v6M-4-11v6M4-11v6M11-11v6" strokeWidth=".9" />
  </>
);

const DISHES: Readonly<Record<Dish, ReactNode>> = {
  rendang: <path d="M-8-1c0-5 5-4 5-1 1-5 6-5 6-1 3-2 6 0 4 3-4 2-11 2-15-1Z" fill="#8A4B20" />,
  corn: (
    <>
      <path d="M-9-2c3-5 13-6 18-2-4 5-14 5-18 2Z" fill="#FFC857" />
      <path d="M-4-5v5M1-6v6M5-5v4" strokeWidth=".7" />
    </>
  ),
  peanuts: <path d="M-8-1a3 3 0 0 1 5-2 3 3 0 0 1 5-1 3 3 0 0 1 6 2c-3 3-13 3-16 1Z" fill="#D9A05B" />,
  satay: (
    <>
      <path d="M-11-1 11-4" strokeWidth="1.6" />
      <path d="M-7-4l5-.7v4l-5 .7ZM0-5l5-.7v4L0-1Z" fill="#8A4B20" />
    </>
  ),
};

const BOWL = (
  <>
    <path d="M-15-9h30c0 9-6 14-15 14S-15 0-15-9Z" fill="#BAE6FD" />
    <ellipse cy="-9" rx="15" ry="4.4" fill="#FFF8E6" />
    <path d="M-5-16c-3-3 3-5 0-9M4-16c-3-3 3-5 0-9" fill="none" stroke="#7B8CA0" />
  </>
);

/** Everybody at one table, and perhaps a bowl for the one who was recognised. */
function Feast({ dish, recognised }: { readonly dish: Dish; readonly recognised: string | null }) {
  const guests = ["Da Rul", recognised ?? "Pak Yus", "Bu Lin", "Pak Bur"];
  return (
    <Art box="0 0 172 134">
      <path d="M4 10c40 18 124 18 164 0" fill="none" />
      {["#FF7970", "#FFC857", "#36B9A0", "#009FE3", "#FF7970", "#FFC857"].map((color, i) => (
        <path key={i} d={`M${17 + i * 25} ${[15, 20, 23, 23, 20, 15][i]}h12l-6 12Z`} fill={color} />
      ))}
      {guests.map((who, i) => (
        <Person key={who} who={who} x={30 + i * 38} y={106} size={i === 1 && recognised ? 1.9 : 1.6} />
      ))}
      <path d="M4 104 18 86h150l-14 18Z" fill="#F0C48A" />
      <path d="M4 104h150v22H4Z" fill="#D9A05B" />
      <path d="M154 104l14-18v22l-14 18Z" fill="#A8713A" />
      {guests.map((who, i) =>
        i === 1 && recognised ? (
          <g key={who} className="l72-arrives">
            <g transform="translate(68 97)">{BOWL}</g>
          </g>
        ) : (
          <g key={who} transform={`translate(${28 + i * 38} 95)`}>
            <ellipse rx="13" ry="4.6" fill="#FFFFFF" />
            {DISHES[dish]}
          </g>
        )
      )}
    </Art>
  );
}

const GROUND = <path d="M2 112 86 84l84 28-84 20Z" fill="#BFE9DE" />;

/** What the reader does with the board: for each the lost way and the found one. */
const READER_ART: Readonly<Record<ReaderId, Readonly<Record<"lost" | "found", ReactNode>>>> = {
  dentist: {
    lost: (
      <>
        <path d="M30 112c-20-16 20-28 44-18s60 4 60 14-40 18-62 10 6-20 24-12" fill="none" strokeDasharray="4 4" />
        {[36, 134].map((x) => (
          <g key={x}>
            <path d={`M${x} 100V44`} strokeWidth="3" />
            <path d={`M${x - 20} 40h34l8 9-8 9h-34Z`} fill="#FFC857" />
            <path d={`M${x - 5} 46c0-5 8-5 8 0 0 3-4 2-4 6M${x - 1} 55v.1`} fill="none" strokeWidth="1.8" />
          </g>
        ))}
        <Person who="Bu Dokter" x={86} y={114} size={1.8} shirt="#FFFFFF" />
      </>
    ),
    found: (
      <>
        <path d="M70 60h64v44H70Z" fill="#FFF8E6" />
        <path d="M134 60l16-10v44l-16 10Z" fill="#F0C48A" />
        <path d="M62 62 80 36h76l-16 26Z" fill="#009FE3" />
        <path d="M104 72h18v32h-18Z" fill="#005A85" />
        <Person who="Pak Syafril" x={113} y={104} size={1.1} />
        <Person who="Bu Dokter" x={44} y={116} size={1.8} shirt="#FFFFFF" />
        <path d="M58 100h18v14H58ZM63 100v-4h8v4" fill="#FF7970" />
        <path d="M67 103v8M63 107h8" stroke="#FFFFFF" strokeWidth="2" />
      </>
    ),
  },
  maker: {
    lost: (
      <>
        <g className="l72-arrives">
          <g transform="translate(108 116) scale(2.5)">{DENTURE}</g>
        </g>
        <Person who="Da Ison" x={30} y={118} size={1.7} />
      </>
    ),
    found: (
      <>
        <Person who="Da Ison" x={30} y={118} size={1.7} />
        {[0.55, 0.75, 1].map((size, i) => (
          <g key={size} transform={`translate(${[66, 98, 140][i]} 114) scale(${size})`}>
            {DENTURE}
          </g>
        ))}
      </>
    ),
  },
  driver: {
    lost: <Minibus heads={[]} />,
    found: <Minibus heads={["Pak Zainal", "Bu Halimah", "Bu Murni"]} />,
  },
  wrapper: {
    lost: (
      <>
        <Person who="Uni Lis" x={30} y={118} size={1.7} />
        <Parcels colors={["#DCE5EE", "#DCE5EE", "#DCE5EE"]} printed />
      </>
    ),
    found: (
      <>
        <Person who="Uni Lis" x={30} y={118} size={1.7} />
        <Parcels colors={["#009FE3", "#FF7970", "#36B9A0"]} />
      </>
    ),
  },
};

function Minibus({ heads }: { readonly heads: readonly string[] }) {
  return (
    <g transform="translate(20 112)">
      <path d="M0-12v-42c0-5 3-8 8-8h88c8 0 12 4 15 12l12 20v18Z" fill="#FFC857" />
      <path d="M8-32v-20h84v20Z" fill="#005A85" />
      {heads.map((who, i) => (
        <svg key={who} x={10 + i * 28} y="-52" width="26" height="20" viewBox="0 0 26 20">
          <Person who={who} x={13} y={31} />
        </svg>
      ))}
      <path d="M36-52v20M64-52v20M98-52h6l9 20H98Z" fill="#BAE6FD" />
      <path d="M0-24h122" />
      {[26, 96].map((x) => (
        <g key={x}>
          <circle cx={x} cy="-10" r="10" fill="#4A5B70" />
          <circle cx={x} cy="-10" r="3.6" fill="#FFFFFF" />
        </g>
      ))}
    </g>
  );
}

function Parcels({ colors, printed = false }: { readonly colors: readonly string[]; readonly printed?: boolean }) {
  return colors.map((color, i) => (
    <g key={i} transform={`translate(${[62, 112, 86][i]} ${[118, 114, 82][i]})`}>
      <path d="M0 0v-26h34V0Z" fill={color} />
      <path d="M0-26l9-8h34l-9 8Z" fill="#FFFFFF" />
      <path d="M34-26l9-8v26L34 0Z" fill="#B8C6D6" />
      {printed ? <path d="M5-20h24M5-15h18M5-10h24M5-5h14" strokeWidth=".8" /> : <path d="M17 0v-26M0-13h34" stroke="#FFFFFF" strokeWidth="2.6" />}
    </g>
  ));
}

function Pair({ children }: { readonly children: ReactNode }) {
  return (
    <div className="l72-pair" aria-live="polite">
      {children}
    </div>
  );
}

function Scene({ amiss, caption, children }: { readonly amiss: boolean; readonly caption: string; readonly children: ReactNode }) {
  return (
    <figure className={amiss ? "l72-here" : ""}>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Strip({ art, children }: { readonly art: ReactNode; readonly children: ReactNode }) {
  return (
    <div className="l72-strip">
      {art}
      <div>{children}</div>
    </div>
  );
}

/* ---------- Something to carry ---------- */

function targetAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l72-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-target]"), info);
}

/** Can be tapped as well as dragged. */
function Tile({
  label,
  held,
  locked = false,
  onTap,
  onHover,
  onDrop,
  children,
}: {
  readonly label: string;
  readonly held?: boolean;
  readonly locked?: boolean;
  readonly onTap: () => void;
  readonly onHover: (target: number | null) => void;
  readonly onDrop: (target: number | null) => void;
  readonly children: ReactNode;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l72-tile"
      aria-label={label}
      aria-pressed={held}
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
      }}
      onDrag={(event, info) => onHover(targetAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(targetAt(event, info));
      }}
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

const READERS: Readonly<Record<ReaderId, string>> = {
  dentist: "Bu Dokter",
  maker: "Da Ison",
  driver: "Pak Wen",
  wrapper: "Uni Lis",
};

const BIN = (
  <>
    <path d="M8 14h24l-3 26H11Z" fill="#BAE6FD" />
    <path d="M5 9h30v5H5ZM16 9V5h8v4" fill="#009FE3" />
    <path d="M15 19l1 16M20 19v16M25 19l-1 16" />
  </>
);

/** The two places a column can be in. */
const BOARD_TARGET = 0;
const BIN_TARGET = 1;

function BoardScene({
  current,
  removed,
  result,
  onChange,
}: {
  readonly current: BoardCase;
  readonly removed: Removed;
  /** Null until the list hangs on the board. */
  readonly result: BoardResult | null;
  readonly onChange: (removed: Removed) => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  const { reader, readerName, plan, columns, rows, feast } = current;
  const kept = columns.map((_, column) => column).filter((column) => !removed.includes(column));
  const tile = (column: number) => {
    const inBin = removed.includes(column);
    const goal = inBin ? BOARD_TARGET : BIN_TARGET;
    return (
      <Tile
        key={columns[column]}
        label={`${inBin ? "Kembalikan" : "Hapus"} kolom ${columns[column]}`}
        onTap={() => onChange(toggleColumn(removed, column))}
        onHover={(target) => setOver(target === goal ? target : null)}
        onDrop={(target) => {
          if (target === goal) onChange(toggleColumn(removed, column));
        }}
      >
        {columns[column]}
      </Tile>
    );
  };
  return (
    <>
      {result ? (
        <Pair>
          <Scene
            amiss={result.recognised !== null}
            caption={
              result.recognised
                ? `${feast.soft.charAt(0).toUpperCase()}${feast.soft.slice(1)} untuk ${result.recognised}`
                : `Semua mendapat ${feast.dishName}`
            }
          >
            <Feast dish={feast.dish} recognised={result.recognised} />
          </Scene>
          <Scene amiss={result.readerLost} caption={readerName}>
            <Art box="0 0 172 134">
              {GROUND}
              {READER_ART[reader][result.readerLost ? "lost" : "found"]}
            </Art>
          </Scene>
        </Pair>
      ) : (
        <Strip
          art={
            <Art box="0 0 34 48">
              <Person who={READERS[reader]} x={17} y={46} size={1.55} shirt={reader === "dentist" ? "#FFFFFF" : undefined} />
            </Art>
          }
        >
          <p>{plan}</p>
        </Strip>
      )}
      <div
        data-target={BOARD_TARGET}
        className={`l72-board ${over === BOARD_TARGET ? "l72-over" : ""}`}
        role="group"
        aria-label="Papan pengumuman"
      >
        <div className="l72-paper">
          <h2>Penerima gigi palsu</h2>
          {kept.length > 0 ? (
            <table className="l72-table l72-table--list">
              <thead>
                <tr>
                  {kept.map((column) => (
                    <th key={column} scope="col">
                      {result ? columns[column] : tile(column)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {kept.map((column) => (
                      <td key={column}>{row[column]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="l72-empty">Tidak ada kolom lagi.</p>
          )}
        </div>
      </div>
      {result ? null : (
        <div
          data-target={BIN_TARGET}
          className={`l72-bin ${over === BIN_TARGET ? "l72-over" : ""}`}
          role="group"
          aria-label="Tempat sampah"
        >
          <Art box="0 0 40 44">{BIN}</Art>
          {removed.length > 0 ? removed.map(tile) : <p>Kolom yang dihapus masuk ke sini.</p>}
        </div>
      )}
    </>
  );
}

/* ---------- Screen 2 ---------- */

function NewspaperReader({ thinks }: { readonly thinks: string }) {
  return (
    <Art box="0 0 172 134">
      {GROUND}
      <path d="M6 6h160v32h-86l-8 11-3-11H6Z" fill="#FFFFFF" />
      <text x="86" y="27" textAnchor="middle" fontSize={thinks.length > 18 ? 12 : 14} fontWeight="700" fill="#0E1A2B" stroke="none">
        {thinks}
      </text>
      <Person who="Pak Mansur" x={68} y={120} size={2.1} />
      <path d="M44 88l24 5 24-5v28l-24 5-24-5Z" fill="#FFFFFF" />
      <path d="M68 93v28M49 95l14 3M49 101l14 3M49 107l14 3M73 98l14-3M73 104l14-3M73 110l14-3" strokeWidth=".9" />
      <path d="M112 116V96h36v20M108 96h44" fill="none" strokeWidth="2.4" />
      <path d="M122 94v-9h12v9ZM134 87c5-1 5 5 0 5" fill="#D9A05B" />
    </Art>
  );
}

function Car({ x, y, color, flip = false }: { readonly x: number; readonly y: number; readonly color: string; readonly flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-22-5v-11h9l7-9h15l7 9h7v11Z" fill={color} />
      <path d="M-9-16l5-6h5v6ZM4-16v-6h4l5 6Z" fill="#BAE6FD" />
      <circle cx="-12" cy="-5" r="5" fill="#4A5B70" />
      <circle cx="13" cy="-5" r="5" fill="#4A5B70" />
    </g>
  );
}

/** Two roads, and two cars that go apart or one behind the other. */
function Cars({ together }: { readonly together: boolean }) {
  return (
    <Art box="0 0 172 134">
      <path d="M72 132c2-28-14-46-60-62l12-14c40 14 58 30 62 46 4-16 22-32 62-46l12 14c-46 16-62 34-60 62Z" fill="#DCE5EE" />
      {[26, 146].map((x) => (
        <g key={x} transform={`translate(${x} 48)`}>
          <path d="M-14 0v-18h28V0Z" fill="#FFF8E6" />
          <path d="M-19-17 0-33l19 16Z" fill="#FF7970" />
          <path d="M-4 0v-11h8V0Z" fill="#005A85" />
        </g>
      ))}
      <g className="l72-arrives">
        <Car x={42} y={82} color="#36B9A0" flip />
        {together ? <Car x={76} y={110} color="#FFC857" flip /> : <Car x={130} y={82} color="#FFC857" />}
      </g>
    </Art>
  );
}

const GRIP = (
  <svg className="l72-grip" viewBox="0 0 10 16" aria-hidden="true">
    {[3, 8, 13].map((y) => (
      <path key={y} d={`M2.5 ${y}v.1M7.5 ${y}v.1`} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    ))}
  </svg>
);

function CountScene({
  current,
  printed,
  result,
  onChange,
}: {
  readonly current: CountCase;
  readonly printed: Printed;
  /** Null until the table stands in the newspaper. */
  readonly result: PrintResult | null;
  readonly onChange: (printed: Printed) => void;
}) {
  const [held, setHeld] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const change = (next: Printed) => {
    onChange(next);
    setHeld(null);
  };
  const small = result?.small ?? null;
  const thinks = !small
    ? "Hmm."
    : small.workedOut
      ? `${readerSum(current, printed)} = ${small.count}`
      : `Cuma ${small.count} orang?`;
  return (
    <>
      {result ? (
        <Pair>
          <Scene amiss={small !== null} caption="Pembaca koran">
            <NewspaperReader thinks={thinks} />
          </Scene>
          <Scene amiss={result.oneFigure} caption="Dua mobil dokter gigi">
            <Cars together={result.oneFigure} />
          </Scene>
        </Pair>
      ) : (
        <Strip
          art={
            <Art box="0 0 34 48">
              <Person who="Bu Dokter" x={17} y={46} size={1.55} shirt="#FFFFFF" />
            </Art>
          }
        >
          <p>Besok tabel ini terbit di koran. Dokter gigi membacanya untuk membagi dua mobilnya.</p>
          <p>Aturan di kantor ini: satu angka paling sedikit {FEWEST} orang.</p>
        </Strip>
      )}
      <div className="l72-paper l72-paper--news">
        <h2>Penerima gigi palsu, {current.month}</h2>
        <table className="l72-table l72-table--counts">
          <thead>
            <tr>
              <th scope="col">Kecamatan</th>
              <th scope="col">Orang</th>
            </tr>
          </thead>
          <tbody>
            {printed.map((line, at) => {
              const name = lineName(current, line.places);
              const count = lineCount(current, line.places);
              return (
                <tr key={line.places.join()} data-target={at} className={over === at ? "l72-over" : ""}>
                  <th scope="row">
                    <div className="l72-line">
                      <Tile
                        label={`Pegang baris ${name}`}
                        held={held === at}
                        locked={result !== null}
                        onTap={() => setHeld(held === at ? null : at)}
                        onHover={(target) => setOver(target === at ? null : target)}
                        onDrop={(target) => {
                          if (target !== null && target !== at) change(mergeLines(printed, at, target));
                        }}
                      >
                        {result ? null : GRIP}
                        <span>{name}</span>
                      </Tile>
                      {held !== null && held !== at ? (
                        <button
                          type="button"
                          className="l72-give"
                          aria-label={`Gabungkan dengan ${name}`}
                          onClick={() => change(mergeLines(printed, held, at))}
                        />
                      ) : null}
                    </div>
                    {line.places.length > 1 && !result ? (
                      <button type="button" className="l72-split" aria-label={`Pisahkan ${name}`} onClick={() => change(splitLine(printed, at))}>
                        Pisahkan lagi
                      </button>
                    ) : null}
                  </th>
                  <td>
                    <button
                      type="button"
                      className={`l72-figure ${line.covered ? "l72-figure--covered" : ""}`}
                      aria-label={line.covered ? `Buka angka ${name}` : `Tutup angka ${name}: ${count}`}
                      disabled={result !== null}
                      onClick={() => change(toggleCover(printed, at))}
                    >
                      {line.covered ? null : count}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total, sudah diumumkan di radio</th>
              <td>{totalOf(current)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}

/* ---------- Screen 3 ---------- */

const FULL_ART = (
  <>
    <path d="M4 3h26l6 6v35H4Z" fill="#FFFFFF" />
    <path d="M30 3v6h6" fill="#DCE5EE" />
    {[13, 21, 29, 37].map((y) => (
      <g key={y}>
        <circle cx="10" cy={y} r="2.6" fill="#F0C48A" />
        <path d={`M16 ${y}h15`} />
      </g>
    ))}
  </>
);

const MERGED_ART = (
  <>
    <path d="M4 6h32v36H4Z" fill="#FFFFFF" />
    <path d="M4 6h32v9H4Z" fill="#BAE6FD" />
    <path d="M4 24h32M4 33h32M24 6v36" />
  </>
);

/** What happens beside somebody after they left the counter, 34 wide. */
const ACT_ART: Readonly<Record<ActArt, ReactNode>> = {
  phone: (
    <>
      <path d="M40 12h18v32H40Z" fill="#0E1A2B" />
      <path d="M43 16h12v21H43Z" fill="#BAE6FD" />
      <path d="M36 16c-3 4-3 9 0 13M62 16c3 4 3 9 0 13" fill="none" stroke="#F59E0B" strokeWidth="2" />
      <path d="M46 23h6M46 28h6" />
    </>
  ),
  names: (
    <>
      <path d="M36 12h28v32H36Z" fill="#FFFFFF" />
      <path d="M36 12h28v6H36Z" fill="#FF7970" />
      {[23, 30, 37].map((y) => (
        <g key={y}>
          <circle cx="42" cy={y} r="2.6" fill="#F0C48A" />
          <path d={`M47 ${y}h13`} />
        </g>
      ))}
    </>
  ),
  figures: (
    <>
      <path d="M36 12h28v32H36Z" fill="#FFFFFF" />
      <path d="M36 12h28v6H36Z" fill="#009FE3" />
      <path d="M41 40v-9h7v9ZM51 40V26h7v14Z" fill="#BAE6FD" />
    </>
  ),
  eyes: [
    [42, 16],
    [56, 22],
    [43, 30],
    [57, 38],
  ].map(([x, y]) => (
    <g key={y}>
      <circle cx={x - 3.4} cy={y} r="3.6" fill="#FFFFFF" />
      <circle cx={x + 3.4} cy={y} r="3.6" fill="#FFFFFF" />
      <path d={`M${x - 5} ${y}v.1M${x + 1.8} ${y}v.1`} strokeWidth="3" />
    </g>
  )),
  work: (
    <>
      <circle cx="50" cy="27" r="13" fill="#FFC857" />
      <path d="M44 27l5 5 8-10" fill="none" strokeWidth="2.8" />
    </>
  ),
  stuck: (
    <>
      <path d="M38 14h24M38 42h24" strokeWidth="2.6" />
      <path d="M40 14h20c0 8-7 10-7 14s7 6 7 14H40c0-8 7-10 7-14s-7-6-7-14Z" fill="#FFFFFF" />
      <path d="M42 41c2-5 5-6 8-6s6 1 8 6Z" fill="#F0C48A" />
    </>
  ),
  bowl: <g transform="translate(50 36)">{BOWL}</g>,
  calm: (
    <>
      <path d="M40 27h16v10c0 4-3 6-8 6s-8-2-8-6Z" fill="#FFFFFF" />
      <path d="M56 30c6-1 6 8 0 7" fill="none" />
      <path d="M46 22c-2-3 2-4 0-7M51 22c-2-3 2-4 0-7" fill="none" stroke="#7B8CA0" />
    </>
  ),
  guess: (
    <>
      <path d="M38 22l12-6 12 6v14l-12 7-12-7Z" fill="#FFFFFF" />
      <path d="M38 22l12 6 12-6M50 28v15" fill="none" />
      <path d="M50 22v.1M44 31v.1M44 36v.1M56 31v.1M58 35v.1M54 36v.1" strokeWidth="3" />
    </>
  ),
};

function CounterScene({
  visitors,
  handing,
  onChange,
}: {
  readonly visitors: readonly Visitor[];
  readonly handing: Handing;
  readonly onChange: (handing: Handing) => void;
}) {
  return (
    <>
      <dl className="l72-papers">
        <div>
          <Art box="0 0 40 48">{FULL_ART}</Art>
          <dt>{HANDOUT_NAMES.full}</dt>
          <dd>{FULL_LIST}</dd>
        </div>
        <div>
          <Art box="0 0 40 48">{MERGED_ART}</Art>
          <dt>{HANDOUT_NAMES.merged}</dt>
          <dd>{MERGED_TABLE}</dd>
        </div>
      </dl>
      <ul className="l72-visitors">
        {visitors.map(({ name, who, asks }, i) => (
          <li key={name}>
            <Art box="0 0 26 40">
              <Person who={name} x={13} y={39} size={1.3} />
            </Art>
            <p>
              <strong>
                {name}, {who}
              </strong>
              “{asks}”
            </p>
            <div role="group" aria-label={`Untuk ${name}`}>
              {HANDOUTS.map((one) => (
                <button
                  key={one}
                  type="button"
                  className="l72-button"
                  aria-pressed={handing[i] === one}
                  onClick={() => onChange(handing.map((now, j) => (j !== i ? now : now === one ? null : one)))}
                >
                  {HANDOUT_NAMES[one]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function CounterResults({ results }: { readonly results: readonly VisitorResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat orang">
      <ul className="l72-outcomes">
        {results.map(({ name, right, act, note, yours, fits }) => (
          <li key={name} className={right ? "l72-outcome--right" : "l72-outcome--wrong"}>
            <Art box="0 0 68 48">
              <Person who={name} x={17} y={46} size={1.55} />
              {ACT_ART[act.art]}
            </Art>
            <div>
              <h2>{act.text}</h2>
              {note ? <p>{note}</p> : null}
              {right ? null : (
                <dl>
                  <dt>Darimu</dt>
                  <dd>{yours}</dd>
                  <dt>Yang pas</dt>
                  <dd>{fits}</dd>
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

/** A list of which one column is left, and the table in which the small row stands with its neighbour. */
function SummaryArt() {
  return (
    <svg
      className="l72-summary-art"
      viewBox="0 0 440 176"
      role="img"
      aria-label="Kiri: daftar yang hanya menyisakan kolom kecamatan. Kanan: tabel dengan baris kecil yang sudah digabung, 9 dan 12, total 21."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M16 20h176v136H16Z" fill="#FFFFFF" />
        <path d="M192 20l10-8v136l-10 8ZM16 20l10-8h176l-10 8Z" fill="#DCE5EE" />
        {[0, 1, 3, 4].map((column) => (
          <path key={column} d={`M${23 + column * 34} 30h26v116h-26Z`} fill="#4A5B70" />
        ))}
        <path d="M88 30h32v20H88Z" fill="#009FE3" />
        {[64, 80, 96, 112, 128].map((y) => (
          <path key={y} d={`M92 ${y}h24`} strokeWidth="2.6" />
        ))}
        <path d="M218 84h26M236 76l9 8-9 8" fill="none" strokeWidth="3" />
        <path d="M260 20h152v136H260Z" fill="#FFFFFF" />
        <path d="M412 20l10-8v136l-10 8ZM260 20l10-8h152l-10 8Z" fill="#DCE5EE" />
        <path d="M260 20h152v22H260Z" fill="#BAE6FD" />
        <path d="M260 82h152M260 120h152M356 20v136" />
        <path d="M276 56h62M276 68h46M276 101h54M276 138h40" strokeWidth="2.6" />
      </g>
      {[
        ["9", 69],
        ["12", 108],
        ["21", 145],
      ].map(([figure, y]) => (
        <text key={figure} x="384" y={y} textAnchor="middle" fontSize="20" fontWeight="700" fill="#0E1A2B">
          {figure}
        </text>
      ))}
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was done, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly removed: Removed;
  /** Null until something in the table was changed. */
  readonly printed: Printed | null;
  readonly handing: Handing;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({ round, removed: [], printed: null, handing: NOTHING_DECIDED, sent: false });
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_72_TOTAL_STEPS }, () => newWork(0));

export function Langkah72({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-2", LESSON_72_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 2)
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

  /** The result card and the button after sending, on the first two screens. */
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
    const current = boardCaseOf(round);
    const { feast, found, indirect } = current;
    const result = sent ? boardResult(current, work.removed) : null;
    instruction = {
      task: "Siapkan daftar ini untuk papan pengumuman.",
      how: "Ketuk kolom yang mau kamu hapus, lalu tempel. Semua orang yang lewat bisa membaca papannya.",
    };
    if (result) {
      hint = {
        explain: "Orang bisa dikenali tanpa namanya. Di tiap kolom, cari isi yang hanya dimiliki satu orang. Kalimat di atas papan menyebut apa yang dicari pembacanya.",
        ask: "Kolom ini dicari pembacanya, atau menunjuk ke satu orang?",
      };
      judge(result.outcome, "Coba daftar lain", {
        kind: "right",
        label: found,
        whyText: `${feast.where}, semua orang mendapat ${feast.dishName}. Tidak ada yang dikenali.`,
        term: {
          lead: "Menjaga supaya orang di dalam data tidak dikenali disebut",
          name: "Kerahasiaan",
          note: `Nama dan NIK menunjuk langsung ke orangnya. ${indirect} menunjuk tidak langsung.`,
        },
      });
    } else {
      primaryLabel = "Tempel di papan";
    }
    screen = (
      <section className="ila-card l72-stage" aria-label="Daftar untuk papan pengumuman">
        <BoardScene key={round} current={current} removed={work.removed} result={result} onChange={(removed) => change({ removed })} />
      </section>
    );
  } else if (step === 1) {
    const current = countCaseOf(round);
    const printed = work.printed ?? untouched(current);
    const result = sent ? printResult(current, printed) : null;
    instruction = {
      task: "Buat tabel ini aman untuk koran.",
      how: "Ketuk angka untuk menutupnya. Geser satu baris ke baris lain untuk menggabungnya, atau ketuk keduanya.",
    };
    if (result) {
      const { label, why } = safeReason(current, printed);
      hint = {
        explain: "Total sudah diumumkan, jadi angka yang ditutup bisa dihitung lagi. Baris yang digabung punya satu angka yang lebih besar. Sisakan lebih dari satu baris, supaya dua mobilnya bisa dibagi.",
        ask: "Apakah tiap angka sudah memenuhi aturan di atas tabel?",
      };
      judge(result.outcome, "Coba tabel lain", { kind: "right", label, whyText: why });
    } else {
      primaryLabel = "Kirim ke koran";
    }
    screen = (
      <section className="ila-card l72-stage" aria-label="Tabel untuk koran">
        <CountScene key={round} current={current} printed={printed} result={result} onChange={(next) => change({ printed: next })} />
      </section>
    );
  } else {
    const visitors = counterCaseOf(round);
    const { handing } = work;
    if (!sent) {
      instruction = {
        task: "Putuskan apa yang mereka terima.",
        how: "Empat orang berdiri di depan loket. Pilih satu untuk tiap orang, lalu kirim keempatnya sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = handing.includes(null);
      screen = (
        <section className="ila-card l72-stage" aria-label="Empat orang di depan loket">
          <CounterScene key={round} visitors={visitors} handing={handing} onChange={(next) => change({ handing: next })} />
        </section>
      );
    } else {
      const results = counterResults(visitors, handing);
      const missed = counterMissed(results);
      if (missed) {
        hint = {
          explain: "Lihat untuk apa datanya dipakai, bukan siapa yang meminta. Ada yang mengurus daftar atau gigi palsunya, ada yang hanya butuh jumlah, ada yang punya keperluan sendiri.",
          ask: "Tanpa daftar lengkap, apakah urusan para penerima jadi berhenti?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Layani orang lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Semua urusan selesai, dan tidak ada yang ketahuan.",
          whyText: "Daftar lengkap hanya untuk yang mengerjakannya. Untuk yang lain, tabel gabungan sudah cukup.",
          term: { lead: "Orang yang boleh memegang daftar lengkapnya disebut", name: "Pihak yang berhak" },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <CounterResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_72_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi setelah mereka pulang."}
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
          conceptTitle="Kerahasiaan"
          visual={<SummaryArt />}
          ruleText="Orang bisa dikenali tanpa namanya. Buang juga kolom yang menunjuk ke satu orang, dan gabungkan baris yang isinya terlalu sedikit. Daftar lengkap hanya untuk yang berhak."
          conceptNote={
            <>
              Sebelum tabelmu terbit, cari dulu <strong>baris yang isinya paling sedikit</strong>. Kalau hanya angka itu yang ditutup, totalnya masih membukanya.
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
