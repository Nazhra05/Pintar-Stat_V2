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
  CHOICE_NAMES,
  DAYS,
  LESSON_71_TOTAL_STEPS,
  MOST_CALLS,
  NOTHING_CHOSEN,
  bootsCaseOf,
  bootsOutcome,
  figureCaseOf,
  figureResults,
  figuresOutcome,
  pairsIn,
  penCaseOf,
  penOutcome,
  writeFigure,
  type BootsCase,
  type Choice,
  type Choices,
  type Figure,
  type FigureResult,
  type Outcome,
  type Pen,
  type PenCase,
  type PenState,
  type Topic,
} from "@/domain/learning/kelas-7-1";
import "./langkah-7-1.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l71-art ${className}`} viewBox={box} aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

function Strip({ art, children }: { readonly art: ReactNode; readonly children: ReactNode }) {
  return (
    <div className="l71-strip">
      {art}
      <p>{children}</p>
    </div>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- People and things, standing on (0, 0) ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

/** From the waist down there is only a coat; the farmers of screen 1 have legs. */
function Person({ seed, x, y, size = 1 }: { readonly seed: number; readonly x: number; readonly y: number; readonly size?: number }) {
  const covered = seed % 3 === 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {covered ? null : <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill="#2B2118" />}
    </g>
  );
}

const BOOT = <path d="M-5 0v-13H1v6c4 0 6 2 6 7Z" fill="#FFC857" />;

function Farmer({ seed, booted }: { readonly seed: number; readonly booted: boolean }) {
  const skin = pick(SKINS, seed);
  return (
    <>
      <path d="M-5-11h4v10h-4ZM1-11h4v10H1Z" fill={skin} />
      {booted ? (
        <path d="M-6 0v-7h5v4c2 0 2.6 1 2.6 3ZM1 0v-7h5v4c2 0 2.6 1 2.6 3Z" fill="#FFC857" />
      ) : (
        <path d="M-6 0v-2c3-2 6 0 7 2ZM1 0v-2c3-2 6 0 7 2Z" fill={skin} />
      )}
      <path d="M-6.5-10v-7a6.5 6.5 0 0 1 13 0v7Z" fill={pick(SHIRTS, seed)} />
      <circle cy="-25" r="4.8" fill={skin} />
      {booted ? <path d="M-2-23.6c1 1.4 3 1.4 4 0" fill="none" /> : <circle cy="-23" r="1.3" fill="#0E1A2B" />}
      <path d="M-10-27 0-35l10 8c-6 2-14 2-20 0Z" fill="#F0C48A" />
    </>
  );
}

const PHONE = (
  <>
    <path d="M-9-30h16v30H-9Z" fill="#4A5B70" />
    <path d="M7-30l4-3v30l-4 3Z" fill="#0E1A2B" />
    <path d="M-9-30l4-3h16l-4 3Z" fill="#7B8CA0" />
    <path d="M-6-26H4v18H-6Z" fill="#BAE6FD" />
    <circle cx="-1" cy="-4" r="1.6" fill="#FFFFFF" />
  </>
);

/** White with a brown patch; looks to the left. */
const GOAT = (
  <>
    <path d="M-9-9v9h3v-9ZM-3-9v9H0v-9ZM7-9v9h3v-9ZM12-10v10h3v-10Z" fill="#FFF8E6" />
    <path d="M-12-14c0-8 6-9 14-9s15 1 15 9c0 5-4 7-14 7s-15-2-15-7Z" fill="#FFFFFF" />
    <path d="M3-23c8 0 14 1 14 8-4 3-12-1-14-8Z" fill="#C68F63" />
    <path d="M17-19l5-4-1 6Z" fill="#FFFFFF" />
    <path d="M-13-30c-1-5 1-8 5-9M-9-30c0-4 2-6 5-6" fill="none" strokeWidth="2" />
    <path d="M-8-15l-3-9-9 0c-3 0-3-4 0-5l7-3c5-1 8 3 9 8l3 8Z" fill="#FFFFFF" />
    <path d="M-8-29l7-2-3 5Z" fill="#C68F63" />
    <path d="M-17-24l-1 6 4-6Z" fill="#DCE5EE" />
    <circle cx="-13" cy="-28" r=".9" fill="#0E1A2B" />
  </>
);

/* ---------- Screen 1 ---------- */

/** Rows of a pile, from the ground up: 200 pairs make a mountain, a single pair does not. */
const pileRows = (pairs: number) => Math.min(7, 1 + Math.floor(Math.log2(pairs) * 0.8));

const FARMER_PLACES = [[34, 94], [66, 84], [98, 88], [132, 94], [50, 120], [84, 124], [116, 120]] as const;

/** The rice field of one kecamatan, after the boots have come. */
function Field({ seed, extra, sent }: { readonly seed: number; readonly extra: number; readonly sent: number }) {
  const barefoot = Math.min(-extra, 2 + Math.floor(Math.log2(Math.max(1, -extra))));
  // The first two have boots, as long as any came
  const farmers = extra < 0 ? Math.min(FARMER_PLACES.length, barefoot + (sent > 0 ? 2 : 0)) : extra > 0 ? 2 : 4;
  const rows = extra > 0 ? pileRows(extra) : 0;
  return (
    <Art box="0 0 180 130">
      <path d="M4 92 90 56l86 36-86 34Z" fill="#BFE9DE" />
      <path d="M22 92 90 64l68 28-68 27Z" fill="#BAE6FD" />
      {[[60, 82], [84, 74], [110, 80], [134, 90], [48, 96], [92, 88]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y}c-1-5-3-7-5-8M${x} ${y}v-9M${x} ${y}c1-5 3-7 5-8`} fill="none" stroke="#0F766E" strokeWidth="1.6" />
      ))}
      {rows > 0 ? (
        <g className="l71-arrives">
          {times(rows).flatMap((up) =>
            times(rows - up).map((i) => (
              <g key={`${up} ${i}`} transform={`translate(${104 + (i - (rows - up - 1) / 2) * 17} ${116 - up * 13})`}>
                <g transform="translate(-4 -2)">{BOOT}</g>
                <g transform="translate(3 0)">{BOOT}</g>
              </g>
            ))
          )}
        </g>
      ) : null}
      {(extra > 0 ? ([[18, 104], [42, 126]] as const) : FARMER_PLACES.slice(0, farmers)).map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(1.35)`}>
          <Farmer seed={seed + i} booted={extra >= 0 || (sent > 0 && i < 2)} />
        </g>
      ))}
    </Art>
  );
}

function fieldCaption(extra: number): string {
  if (extra === 0) return "semua bersepatu";
  return extra > 0 ? `${writeNumber(extra)} pasang menganggur` : `${-extra} tanpa sepatu`;
}

const CALLS_LEFT = ["Waktumu habis untuk menelepon.", "Waktumu cukup untuk satu telepon lagi.", "Waktumu cukup untuk dua telepon."];

function BootsScene({
  current,
  amounts,
  called,
  sent,
  onAmount,
  onCall,
}: {
  readonly current: BootsCase;
  readonly amounts: readonly string[];
  readonly called: readonly number[];
  readonly sent: boolean;
  readonly onAmount: (row: number, amount: string) => void;
  readonly onCall: (row: number) => void;
}) {
  const left = MOST_CALLS - called.length;
  return (
    <>
      {sent ? (
        <div className="l71-fields" aria-live="polite">
          {current.map(({ place, truth }, row) => {
            const pairs = pairsIn(amounts[row]) ?? 0;
            return (
              <figure key={place} className={pairs === truth ? "" : "l71-here"}>
                <Field seed={row * 3} extra={pairs - truth} sent={pairs} />
                <figcaption>
                  <strong>{place}</strong> {fieldCaption(pairs - truth)}
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <Strip
          art={
            <Art box="0 0 92 44">
              <g transform="translate(14 40) scale(1.5)">{BOOT}</g>
              <g transform="translate(26 43) scale(1.5)">{BOOT}</g>
              {times(MOST_CALLS).map((i) => (
                <g key={i} transform={`translate(${56 + i * 24} 42)`} opacity={i < left ? 1 : 0.2}>
                  {PHONE}
                </g>
              ))}
            </Art>
          }
        >
          Ini jumlah petani. Tiap petani dapat satu pasang sepatu bot. {CALLS_LEFT[left]}
        </Strip>
      )}
      <table className="l71-table">
        <thead>
          <tr>
            <th scope="col">Kecamatan</th>
            <th scope="col">Tahun lalu</th>
            <th scope="col">Tahun ini</th>
            <th scope="col">Telepon</th>
          </tr>
        </thead>
        {current.map(({ place, last, said }, row) => (
          <tbody key={place} aria-live="polite">
            <tr>
              <th scope="row">{place}</th>
              <td>{last}</td>
              <td>
                <AmountInput
                  name={`Tahun ini di ${place}`}
                  className="l71-amount"
                  value={amounts[row]}
                  locked={sent}
                  onChange={(amount) => onAmount(row, amount)}
                />
              </td>
              <td>
                <button
                  type="button"
                  className="l71-button l71-call"
                  aria-label={`Telepon penyuluh di ${place}`}
                  disabled={sent || left === 0 || called.includes(row)}
                  onClick={() => onCall(row)}
                >
                  <Art box="-13 -36 28 38">{PHONE}</Art>
                </button>
              </td>
            </tr>
            {called.includes(row) ? (
              <tr className="l71-said">
                <td colSpan={4}>Penyuluhnya: “{said}”</td>
              </tr>
            ) : null}
          </tbody>
        ))}
      </table>
    </>
  );
}

/* ---------- Screen 2 ---------- */

const CABBAGE = (
  <>
    <path d="M-9 0c-3-6 1-9 4-8 1-4 9-4 10 0 4-1 7 3 4 8Z" fill="#36B9A0" />
    <path d="M-4 0c-1-7 9-7 8 0Z" fill="#BFE9DE" />
  </>
);

/** What the visitor sees: the pen at the left, and at the right where its goats or its milk should be. */
function Visit({ state, dry }: { readonly state: PenState; readonly dry: boolean }) {
  const away = state === "away";
  return (
    <Art box="0 0 260 132" className="l71-visit">
      <path d="M2 100 78 68l78 32-78 30Z" fill="#F0C48A" />
      <path d="M22 48h84v50H22Z" fill="#D9A05B" />
      <path d="M106 48l20-14v50l-20 14Z" fill="#B87F42" />
      <path d="M30 56h68v42H30Z" fill="#5B3A1E" />
      <path d="M12 48 34 20h104l-22 28Z" fill="#FF7970" />
      <path d="M12 48h104v6H12Z" fill="#FFC4BF" />
      <path d="M116 48l22-28v6l-22 28Z" fill="#C23B32" />
      {away ? (
        <>
          <path d="M30 56c10 2 16 8 18 18M30 66c6 1 9 4 11 9M30 56l16 16" fill="none" stroke="#FFFFFF" strokeWidth=".9" />
          <Person seed={3} x={118} y={114} size={1.5} />
          <path d="M96 92l14-4 6 10-14 4Z" fill="#FFFFFF" />
          <path d="M100 94l9-2.6M102 97.5l9-2.6M116 90l-8 5" />
        </>
      ) : (
        <>
          {state === "sick" ? (
            <g transform="translate(66 104) scale(1.35)">
              {GOAT}
              <path d="M-7-24c8-2 16-2 25 1l2 15c-10 3-18 3-27 1Z" fill="#8F83F2" />
              <path d="M-6-18c9-2 17-2 25 1M-6-12c9-2 17-2 26 1" stroke="#FFC857" fill="none" strokeWidth="2" />
              <path d="M-21-25l-9 4" stroke="#FF7970" strokeWidth="2.6" />
            </g>
          ) : (
            <>
              <g transform="translate(82 96) scale(1.05)">{GOAT}</g>
              <g transform="translate(50 108) scale(1.3)">{GOAT}</g>
            </>
          )}
          {dry ? null : (
            <g transform="translate(106 116)">
              <path d="M-8-14H8L6 0H-6Z" fill="#B8C6D6" />
              <ellipse cy="-14" rx="8" ry="2.6" fill="#FFFFFF" />
            </g>
          )}
        </>
      )}
      <path d="M8 104v14M42 118v14M10 108l32 14M10 113l32 14" fill="none" strokeWidth="2.4" stroke="#7A4E22" />
      <g className="l71-arrives">
        {away ? (
          <>
            <path d="M146 104 200 82l58 22-56 24Z" fill="#BFE9DE" />
            {[[176, 96], [204, 92], [228, 102]].map(([x, y]) => (
              <g key={x} transform={`translate(${x} ${y})`}>{CABBAGE}</g>
            ))}
            <g transform="translate(222 108) scale(1.05)">{GOAT}</g>
            <g transform="translate(180 118) scale(1.2)">{GOAT}</g>
            <g transform="translate(150 114) scale(.8)">{CABBAGE}</g>
          </>
        ) : (
          <>
            <path d="M160 108 208 90l48 18-48 20Z" fill="#DCE5EE" stroke="none" />
            <Person seed={4} x={186} y={112} size={1.35} />
            <Person seed={2} x={224} y={114} size={1.15} />
            {[[202, 102], [240, 106]].map(([x, y]) => (
              <path key={x} d={`M${x - 5} ${y - 13}h10l-1.5 13h-7Z`} fill="#FFFFFF" />
            ))}
          </>
        )}
      </g>
    </Art>
  );
}

function PenCard({
  pen,
  chosen,
  locked,
  onChoose,
}: {
  readonly pen: Pen;
  readonly chosen: boolean;
  readonly locked: boolean;
  readonly onChoose: () => void;
}) {
  const { name, milk, note } = pen;
  const spoken = milk.map((liters, i) => `${DAYS[i]} ${liters}`).join(", ");
  return (
    <button
      type="button"
      className="l71-button l71-pen"
      aria-label={`${name}. ${spoken}.${note ? ` ${note}` : ""}`}
      aria-pressed={chosen}
      disabled={locked}
      onClick={onChoose}
    >
      <strong>{name}</strong>
      <span className="l71-days">
        {milk.map((liters, i) => (
          <span key={DAYS[i]}>
            <small>{DAYS[i].slice(0, 3)}</small>
            {liters}
          </span>
        ))}
      </span>
      {note ? <span className="l71-pen-note">{note}</span> : null}
    </button>
  );
}

function PenScene({
  current,
  visited,
  outcome,
  sent,
  onChoose,
}: {
  readonly current: PenCase;
  readonly visited: number | null;
  readonly outcome: Outcome | null;
  readonly sent: boolean;
  readonly onChoose: (at: number | null) => void;
}) {
  return (
    <>
      {sent && visited !== null ? (
        <div className={outcome ? "l71-here" : ""}>
          <Visit state={current.pens[visited].state} dry={current.pens[visited].milk.at(-1) === 0} />
        </div>
      ) : (
        <Strip art={<Art box="-24 -42 50 44">{GOAT}</Art>}>
          Catatan susu lima kandang selama seminggu, dalam liter. Kamu cuma sempat mengunjungi satu.
        </Strip>
      )}
      <div className="l71-pens" role="group" aria-label="Lima kandang">
        {current.pens.map((pen, at) => (
          <PenCard
            key={pen.name}
            pen={pen}
            chosen={visited === at}
            locked={sent}
            onChoose={() => onChoose(visited === at ? null : at)}
          />
        ))}
      </div>
    </>
  );
}

/* ---------- Screen 3 ---------- */

/** What a figure is about, about 40 wide, standing on (22, 44). */
const TOPIC_ART: Readonly<Record<Topic, ReactNode>> = {
  landslide: (
    <>
      <path d="M2 42 20 8l20 34Z" fill="#36B9A0" />
      <path d="M20 8c6 10 2 18 8 24 3 4 8 6 12 10H16c4-10-2-20 4-34Z" fill="#C68F63" />
      <circle cx="25" cy="38" r="3" fill="#7B8CA0" />
      <circle cx="33" cy="40" r="2.4" fill="#7B8CA0" />
    </>
  ),
  road: (
    <>
      <path d="M2 42 18 8h8l16 34Z" fill="#4A5B70" />
      <path d="M22 12v5M22 22v6M22 33v7" stroke="#FFFFFF" strokeWidth="2.2" />
    </>
  ),
  birth: (
    <>
      <path d="M6 40c-4-14 4-24 16-24s20 10 16 24Z" fill="#BAE6FD" />
      <circle cx="22" cy="21" r="9" fill="#E9BE95" />
      <path d="M22 12c-1-4 3-5 4-2M18.5 21h.1M25.5 21h.1M20 25c1 1.2 3 1.2 4 0" fill="none" strokeWidth="1.8" />
      <path d="M8 34c8 4 20 4 28 0" fill="none" />
    </>
  ),
  water: (
    <>
      <path d="M4 16h22c8 0 10 4 10 12h-9c0-3-1-4-4-4H4Z" fill="#B8C6D6" />
      <path d="M12 16v-6h8v6M8 10h16V6H8Z" fill="#009FE3" />
      <path d="M31.5 31c4 6 3 9 0 9s-4-3 0-9Z" fill="#BAE6FD" />
    </>
  ),
  coffee: (
    <>
      <path d="M6 20h24v12c0 7-4 9-12 9S6 39 6 32Z" fill="#FFFFFF" />
      <path d="M30 24c9-2 9 11 0 9" fill="none" strokeWidth="2.2" />
      <ellipse cx="18" cy="20" rx="12" ry="3.6" fill="#5B3A1E" />
      <path d="M14 13c-3-4 3-5 0-9M22 13c-3-4 3-5 0-9" fill="none" />
    </>
  ),
  teacher: (
    <>
      <path d="M14 6h28v20H14Z" fill="#0F766E" />
      <path d="M22 13h14M22 19h9" stroke="#FFFFFF" />
      <Person seed={7} x={14} y={43} size={1.3} />
    </>
  ),
  library: (
    <>
      <path d="M4 42v-8h30v8Z" fill="#009FE3" />
      <path d="M8 34v-8h30v8Z" fill="#FF7970" />
      <path d="M5 26v-8h28v8Z" fill="#8F83F2" />
      <path d="M29 36v4M33 28v4M28 20v4" stroke="#FFFFFF" strokeWidth="2.4" />
    </>
  ),
  tourist: (
    <>
      <path d="M4 42V8h10v34ZM30 42V8h10v34Z" fill="#7B8CA0" />
      <path d="M14 10c4-3 12-3 16 0v30H14Z" fill="#BAE6FD" />
      <path d="M18 14v18M22 12v22M26 14v18" stroke="#FFFFFF" />
      <path d="M8 42c6-6 22-6 28 0Z" fill="#009FE3" />
    </>
  ),
  cow: (
    <>
      <path d="M9 30v12h4V30ZM29 30v12h4V30Z" fill="#FFFFFF" />
      <path d="M6 20c0-5 4-6 10-6h16c5 0 7 3 7 9s-3 10-9 10H14c-6 0-8-4-8-13Z" fill="#FFFFFF" />
      <path d="M22 14h9c1 6-8 9-9 0ZM16 33c0-6 8-6 9 0Z" fill="#0E1A2B" />
      <path d="M2 14l4-4h8l4 4-3 4v6c0 4-10 4-10 0v-6Z" fill="#FFFFFF" />
      <path d="M5 22h10v3c0 3-10 3-10 0Z" fill="#FFC4BF" />
      <path d="M7.5 17h.1M12.5 17h.1" strokeWidth="2.2" />
    </>
  ),
};

/** What came of sending an odd figure without asking, standing right of the topic. */
const MISHAP_ART: Readonly<Record<Topic, ReactNode>> = {
  landslide: (
    <>
      <path d="M54 34h24v6H54Z" fill="#4A5B70" />
      <path d="M58 34V22h14v12Z" fill="#FFC857" />
      <path d="M61 25h7v5h-7Z" fill="#BAE6FD" />
      <path d="M72 26 84 14l6 14" fill="none" strokeWidth="3" />
      <path d="M86 28h8l-2 6h-6Z" fill="#7B8CA0" />
    </>
  ),
  road: (
    <g className="l71-leaves">
      <path d="M52 16h24v18H52Z" fill="#4A5B70" />
      <path d="M52 16c6-6 18-6 24 0Z" fill="#0E1A2B" />
      <path d="M76 34V20h9l7 8v6Z" fill="#FFC857" />
      <path d="M79 23h5l4 5h-9Z" fill="#BAE6FD" />
      <circle cx="60" cy="36" r="4.5" fill="#0E1A2B" />
      <circle cx="84" cy="36" r="4.5" fill="#0E1A2B" />
    </g>
  ),
  birth: (
    <>
      {[58, 72, 86].map((x) => (
        <g key={x}>
          <path d={`M${x - 7} 42c-1-9 2-14 7-14s8 5 7 14Z`} fill="#FFFFFF" />
          <circle cx={x} cy="26" r="6" fill={pick(SKINS, x)} />
          <circle cx={x} cy="28" r="1.8" fill="#C23B32" />
          <path d={`M${x - 3.5} 24.5h2M${x + 1.5} 24.5h2`} />
        </g>
      ))}
    </>
  ),
  water: (
    <>
      <path d="M58 26h26l-4 16H62Z" fill="#FF7970" />
      <ellipse cx="71" cy="26" rx="13" ry="3.6" fill="#FFC4BF" />
      <path d="M71 12c3 5 2 7 0 7s-3-2 0-7Z" fill="#BAE6FD" />
    </>
  ),
  coffee: (
    <>
      {[[48, 28], [64, 28], [80, 28], [56, 14], [72, 14]].map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <path d={`M${x} ${y + 14}c-3-6-2-10 2-12h8c4 2 5 6 2 12Z`} fill="#FFFFFF" />
          <path d={`M${x + 3} ${y + 2}h6`} strokeWidth="2" />
        </g>
      ))}
    </>
  ),
  teacher: (
    <>
      <path d="M50 14h42v22H50Z" fill="#FFC857" />
      <path d="M54 18h8v8h-8ZM65 18h8v8h-8ZM76 18h8v8h-8Z" fill="#BAE6FD" />
      <path d="M50 30h42" />
      <circle cx="60" cy="37" r="4.5" fill="#0E1A2B" />
      <circle cx="82" cy="37" r="4.5" fill="#0E1A2B" />
    </>
  ),
  library: (
    <>
      <Person seed={0} x={58} y={42} />
      <Person seed={1} x={84} y={42} />
      <Person seed={5} x={71} y={42} />
      <path d="M61 30l10 3 10-3v8l-10 3-10-3ZM71 33v8" fill="#FFFFFF" />
    </>
  ),
  tourist: (
    <>
      <Person seed={2} x={58} y={42} size={1.1} />
      <path d="M66 6h26v19H78l-7 6v-6h-5Z" fill="#FFFFFF" />
      <path d="M75.5 13c0-4 7-4 7 0 0 3-3.5 2-3.5 4.5M79 21v.1" fill="none" strokeWidth="2.2" />
    </>
  ),
  cow: (
    <>
      <path d="M52 42c2-7 14-7 16 0Z" fill="#36B9A0" />
      <path d="M72 18l4-5h11l4 5-3 5v11c0 6-13 6-13 0V23Z" fill="#FFFFFF" />
      <path d="M75 31h13v4c0 5-13 5-13 0Z" fill="#FFC4BF" />
      <circle cx="78" cy="24" r="2" fill="#0E1A2B" />
      <circle cx="85" cy="24" r="2" fill="#0E1A2B" />
    </>
  ),
};

/** A telephone that nobody wants to hear any more. */
const OFF_THE_HOOK = (
  <>
    <path d="M56 42l4-14h22l4 14Z" fill="#FF7970" />
    <circle cx="71" cy="35" r="4.5" fill="#FFFFFF" />
    <path d="M82 30c10 2 2 6 8 8" fill="none" />
    <path d="M52 20c0-9 10-8 9-1l12-8c-5-6 5-11 8-4-2 9-20 21-29 13Z" fill="#C23B32" />
    <path d="M86 8l5-3M87 14h6" fill="none" />
  </>
);

function FigureScene({
  figures,
  choices,
  onChoose,
}: {
  readonly figures: readonly Figure[];
  readonly choices: Choices;
  readonly onChoose: (at: number, choice: Choice | null) => void;
}) {
  return (
    <div className="l71-figures">
      {figures.map((figure, at) => (
        <div key={figure.name} role="group" aria-label={figure.name}>
          <Art box="0 0 44 46">{TOPIC_ART[figure.topic]}</Art>
          <div>
            <h2>{figure.name}</h2>
            <p>
              Tahun lalu <strong>{writeFigure(figure, figure.last)}</strong>, tahun ini <strong>{writeFigure(figure, figure.now)}</strong>
            </p>
            {figure.note ? <p className="l71-figure-note">{figure.note}</p> : null}
          </div>
          <div className="l71-choices">
            {(["send", "ask"] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                className="l71-button"
                aria-pressed={choices[at] === choice}
                onClick={() => onChoose(at, choices[at] === choice ? null : choice)}
              >
                {CHOICE_NAMES[choice]}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function FigureResults({ results }: { readonly results: readonly FigureResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan enam angka">
      <ul className="l71-outcomes">
        {results.map(({ figure, yours, fits, act }) => {
          const right = yours === fits;
          return (
            <li key={figure.name} className={right ? "l71-outcome--right" : "l71-outcome--wrong"}>
              <Art box={right ? "0 0 44 46" : "0 0 96 46"}>
                {TOPIC_ART[figure.topic]}
                {right ? null : yours === "send" ? MISHAP_ART[figure.topic] : OFF_THE_HOOK}
              </Art>
              <div>
                <h2>
                  {figure.name}, {writeFigure(figure, figure.now)}
                </h2>
                <p>{act}</p>
                {right ? null : (
                  <dl>
                    <dt>Pilihanmu</dt>
                    <dd>{CHOICE_NAMES[yours]}</dd>
                    <dt>Yang pas</dt>
                    <dd>{CHOICE_NAMES[fits]}</dd>
                  </dl>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** A figure that stands out, and the telephone to its source. */
function SummaryArt() {
  return (
    <svg
      className="l71-summary-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Tabel dengan satu angka yang janggal. Angka itu ditanyakan lewat telepon ke petani di sawahnya."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M24 34h132v108H24Z" fill="#FFFFFF" />
        <path d="M156 34l14-10v108l-14 10ZM24 34l14-10h132l-14 10Z" fill="#DCE5EE" />
        <path d="M24 34h132v22H24Z" fill="#BAE6FD" />
        <path d="M24 85h132M24 114h132M90 34v108" />
        <path d="M86 81h74v37H86Z" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="3.4" />
        <path d="M176 100c20 0 18-34 40-34M250 66c26 0 22 30 48 32" fill="none" stroke="#7B8CA0" strokeDasharray="5 6" strokeWidth="2.4" />
        <g transform="translate(233 104) scale(2.1)" strokeWidth=".9">{PHONE}</g>
        <path d="M296 126 358 98l66 28-64 28Z" fill="#BFE9DE" />
        <path d="M312 126l46-20 50 20-48 20Z" fill="#BAE6FD" />
        <g transform="translate(360 134) scale(2.3)" strokeWidth=".8">
          <Farmer seed={2} booted />
        </g>
      </g>
      <g fill="#0E1A2B" fontSize="19" fontWeight="700" textAnchor="middle">
        <text x="57" y="77">62</text>
        <text x="57" y="106">31</text>
        <text x="57" y="135">54</text>
        <text x="123" y="77">64</text>
        <text x="123" y="107">330</text>
        <text x="123" y="135">55</text>
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly amounts: readonly string[];
  readonly called: readonly number[];
  readonly visited: number | null;
  readonly choices: Choices;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  amounts: bootsCaseOf(round).map(({ now }) => String(now)),
  called: [],
  visited: null,
  choices: NOTHING_CHOSEN,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_71_TOTAL_STEPS }, () => newWork(0));

export function Langkah71({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-1", LESSON_71_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 1)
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
    const current = bootsCaseOf(round);
    const { amounts, called } = work;
    const pairs = amounts.map(pairsIn).filter((one) => one !== null);
    instruction = {
      task: "Pesan sepatu bot untuk para petani.",
      how: "Angka tahun ini yang dipesan, dan boleh kamu ubah. Kamu juga boleh menelepon penyuluh di sana.",
    };
    if (sent) {
      hint = {
        explain: "Bandingkan tahun ini dengan tahun lalu di tiap baris. Angka yang berubah jauh bisa keliru, bisa juga benar, jadi jangan ditebak. Ketuk gambar telepon di baris itu, lalu pakai angka dari penyuluhnya.",
        ask: "Baris mana saja yang berubah jauh?",
      };
      judge(bootsOutcome(current, pairs), "Buat pesanan lain", {
        kind: "right",
        label: "Semua petani turun ke sawah dengan sepatu bot.",
        whyText: "Ada dua angka yang janggal, tapi cuma satu yang keliru. Yang tahu hanya orang di sana.",
        term: { lead: "Seberapa dekat angkamu dengan keadaan yang sebenarnya, itu namanya", name: "Akurasi" },
      });
    } else {
      primaryLabel = "Kirim pesanan";
      primaryDisabled = pairs.length < current.length;
    }
    screen = (
      <section className="ila-card l71-stage" aria-label="Pesanan sepatu bot">
        <BootsScene
          key={round}
          current={current}
          amounts={amounts}
          called={called}
          sent={sent}
          onAmount={(row, amount) => change({ amounts: amounts.map((one, i) => (i === row ? amount : one)) })}
          onCall={(row) => change({ called: [...called, row] })}
        />
      </section>
    );
  } else if (step === 1) {
    const current = penCaseOf(round);
    const { visited } = work;
    const outcome = sent && visited !== null ? penOutcome(current, visited) : null;
    instruction = {
      task: "Kunjungi satu kandang kambing.",
      how: "Baca catatan susunya, lalu pilih kandang yang perlu kamu lihat sendiri.",
    };
    if (sent) {
      hint = {
        explain: "Kalau susunya benar-benar ditakar, angkanya biasanya naik turun sendiri tiap hari. Angka aneh boleh dilewati kalau tulisan di bawahnya menjelaskan sebabnya.",
        ask: "Angka kandang mana yang tampak seperti ditulis tanpa menakar?",
      };
      judge(outcome, "Coba di minggu lain", {
        kind: "right",
        label: "Kandangnya kosong. Kambingnya di kebun tetangga.",
        whyText: `${current.neat} Angka yang terlalu rapi juga janggal.`,
      });
    } else {
      primaryLabel = "Berangkat";
      primaryDisabled = visited === null;
    }
    screen = (
      <section className="ila-card l71-stage" aria-label="Catatan susu lima kandang">
        <PenScene key={round} current={current} visited={visited} outcome={outcome} sent={sent} onChoose={(at) => change({ visited: at })} />
      </section>
    );
  } else {
    const current = figureCaseOf(round);
    const { choices } = work;
    if (!sent) {
      instruction = {
        task: "Kirim, atau tanya dulu?",
        how: "Enam angka harus selesai sore ini. Pilih untuk tiap angka, lalu jalankan sekaligus. Yang kamu telepon juga sedang sibuk.",
      };
      primaryLabel = "Jalankan semuanya";
      primaryDisabled = choices.includes(null);
      screen = (
        <section className="ila-card l71-stage" aria-label="Enam angka sore ini">
          <FigureScene
            key={round}
            figures={current}
            choices={choices}
            onChoose={(at, choice) => change({ choices: choices.map((one, i) => (i === at ? choice : one)) })}
          />
        </section>
      );
    } else {
      const results = figureResults(current, choices);
      const wrong = figuresOutcome(results);
      if (wrong) {
        hint = {
          explain: "Angka bisa janggal karena berubah jauh, bisa juga karena sama persis dengan tahun lalu. Yang berubah sedikit itu wajar. Kalau sebabnya sudah tertulis, orangnya tidak perlu diganggu.",
          ask: "Kalau angkanya janggal, apakah sebabnya sudah tertulis di bawahnya?",
        };
        feedback = { kind: "wrong", label: wrong };
        primaryLabel = "Coba sore lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Enam angka selesai, dan tidak ada yang repot tanpa perlu.",
          whyText: "Kamu bertanya hanya untuk angka yang janggal dan belum ada penjelasannya.",
          term: { lead: "Di pengendalian mutu, pemeriksaan ini namanya", name: "Kewajaran Data" },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <FigureResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_71_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi sore itu."}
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
          conceptTitle="Akurasi"
          visual={<SummaryArt />}
          ruleText="Angka yang janggal dan belum ada penjelasannya ditanyakan ke sumbernya, bukan ditebak. Angka yang terlalu rapi juga bisa janggal."
          conceptNote={
            <>
              Angka yang janggal <strong>belum tentu keliru</strong>. Karena itu ditanyakan dulu, bukan langsung diganti.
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
