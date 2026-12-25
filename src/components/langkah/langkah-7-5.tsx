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
  LESSON_75_TOTAL_STEPS,
  NOTHING_JUDGED,
  NOTHING_PICKED,
  NOTHING_SORTED,
  PILES,
  PILE_NAMES,
  VERDICTS,
  VERDICT_NAMES,
  contestCaseOf,
  contestMissed,
  contestResults,
  formCaseOf,
  newsCaseOf,
  newsResult,
  sortingResult,
  type ActArt,
  type Form,
  type FormCase,
  type Guess,
  type NewsCase,
  type NewsResult,
  type OfficeScene,
  type Picks,
  type Pile,
  type Place,
  type ProtestResult,
  type Protester,
  type Sorting,
  type SortingResult,
  type Verdicts,
} from "@/domain/learning/kelas-7-5";
import "./langkah-7-5.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Art({ box, className = "", children }: { readonly box: string; readonly className?: string; readonly children: ReactNode }) {
  return (
    <svg className={`l75-art ${className}`} viewBox={box} aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- People ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];
const HAIR = "#2B2118";

interface Looks {
  readonly seed: number;
  readonly scarf?: boolean;
  readonly gray?: boolean;
}

/** Stands with the feet on (x, y), about 26 high. */
function Person({ looks, x, y, size = 1, glum = false }: { readonly looks: Looks; readonly x: number; readonly y: number; readonly size?: number; readonly glum?: boolean }) {
  const { seed, scarf = false, gray = false } = looks;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {scarf ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={scarf ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {scarf ? null : (
        <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={gray ? "#DCE5EE" : HAIR} />
      )}
      <path d={glum ? "M-1.6-17.6c.9-1 2.3-1 3.2 0" : "M-1.6-18.4c.9 1 2.3 1 3.2 0"} fill="none" strokeWidth=".8" />
    </g>
  );
}

const passerBy = (seed: number): Looks => ({ seed, scarf: seed % 3 === 1, gray: seed % 5 === 3 });

/** The face on a form, 40 by 40. */
function Face({ seed, happy }: { readonly seed: number; readonly happy: boolean }) {
  const { scarf, gray } = passerBy(seed);
  return (
    <Art box="0 0 40 40">
      {scarf ? <path d="M4 38C1 16 8 3 20 3s19 13 16 35c-9 3-23 3-32 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cx="20" cy="21" r={scarf ? 12.5 : 15} fill={pick(SKINS, seed)} />
      {scarf ? null : <path d="M5 21C3 1 37 1 35 21c-4-3-7-6-8-9-6 4-14 7-22 9Z" fill={gray ? "#DCE5EE" : HAIR} />}
      <path d="M15 21.5v.1M25 21.5v.1" strokeWidth="3" />
      {happy ? (
        <path d="M14 26c3 5 9 5 12 0Z" fill="#FFFFFF" />
      ) : (
        <path d="M14 30.5c3-4 9-4 12 0M12.5 17l4.5 1.8M27.5 17 23 18.8" fill="none" strokeWidth="1.8" />
      )}
    </Art>
  );
}

/* ---------- Screen 1 ---------- */

/** The office after the percentage hangs on the wall: which counters are open, and who still waits. */
function Office({ scene }: { readonly scene: OfficeScene }) {
  const { percent, open, queue } = scene;
  const spread = queue <= open;
  return (
    <Art box="0 0 360 184" className="l75-scene">
      <path d="M8 126h262l20 44H8Z" fill="#F0E2CC" />
      <path d="M270 126h84v44h-64Z" fill="#7B8CA0" />
      <path d="M306 148h12M330 148h12" stroke="#FFFFFF" strokeWidth="2.4" />
      <path d="M8 22h250v104H8Z" fill="#EBF8FE" />
      <path d="M258 22l12-8v112h-12Z" fill="#BAE6FD" />
      <path d="M8 22l12-8h250l-12 8Z" fill="#009FE3" />
      {times(5).map((i) => {
        const x = 16 + i * 48;
        const isOpen = i < open;
        return (
          <g key={i} transform={`translate(${x} 58)`}>
            <path d="M0 0h40v44H0Z" fill={isOpen ? "#0073A8" : "#B8C6D6"} />
            {isOpen ? <Person looks={passerBy(i + 6)} x={20} y={46} size={1.25} /> : <path d="M0 9h40M0 18h40M0 27h40M0 36h40" />}
            <path d="M-3 44h46v9H-3Z" fill="#D9A05B" />
          </g>
        );
      })}
      <g>
        <path d="M94 28h78v24H94Z" fill="#FFFFFF" />
        <text x="133" y="46" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0E1A2B" stroke="none">
          {percent === null ? "?" : `${percent}%`}
        </text>
      </g>
      <g className="l75-arrives">
        {queue > 6 ? (
          <g transform="translate(312 136)">
            <path d="M-24 0v-12h10l7-11h20l8 11h10V0Z" fill="#FF7970" />
            <path d="M-10-12l5-8h7v8ZM5-12v-8h6l6 8Z" fill="#BAE6FD" />
            <circle cx="-13" r="5" fill="#0E1A2B" />
            <circle cx="20" r="5" fill="#0E1A2B" />
          </g>
        ) : null}
        {times(queue).map((i) => (
          <Person key={i} looks={passerBy(i)} x={spread ? 36 + i * 48 : 30 + i * 37} y={164} size={1.6} glum={!spread} />
        ))}
      </g>
    </Art>
  );
}

function FormPaper({ at, form, onHover, onDrop }: {
  readonly at: number;
  readonly form: Form;
  readonly onHover: (pile: number | null) => void;
  readonly onDrop: (pile: number | null) => void;
}) {
  const pileAt = (event: Event, info: PanInfo) =>
    dropTargetAt((event.target as Element).closest(".l75-stage")?.querySelectorAll("[data-target]"), info);
  return (
    <motion.div
      className="l75-paper"
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 0.8, zIndex: 20 }}
      onDrag={(event, info) => onHover(pileAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(pileAt(event, info));
      }}
    >
      <Face seed={at} happy={form.happy} />
      <p>
        <span className="ila-sr-only">{form.happy ? "Puas." : "Kecewa."} </span>
        {form.text}
      </p>
      {form.note ? <p className="l75-note">{form.note}</p> : null}
    </motion.div>
  );
}

function FormScene({
  current,
  sorting,
  taken,
  result,
  onChange,
}: {
  readonly current: FormCase;
  readonly sorting: Sorting;
  /** The form that was taken back from a pile; it lies in front. */
  readonly taken: number | null;
  readonly result: SortingResult | null;
  readonly onChange: (sorting: Sorting, taken: number | null) => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  const desk = useRef<HTMLDivElement>(null);
  const front = taken ?? sorting.indexOf(null);
  const put = (at: number, pile: Pile | null) => onChange(sorting.map((one, i) => (i === at ? pile : one)), pile === null ? at : null);
  return (
    <>
      {result ? (
        <div className={result.right ? "" : "l75-here"}>
          <Office scene={result.scene} />
        </div>
      ) : null}
      <p className="l75-rule">{current.rule}</p>
      {result ? null : (
        <div ref={desk} className="l75-desk" role="group" aria-label="Formulir di mejamu" aria-live="polite" tabIndex={-1}>
          {front < 0 ? (
            <p className="l75-desk-empty">Semua formulir sudah dipilah. Ketuk satu wajah untuk mengambilnya lagi.</p>
          ) : (
            <FormPaper
              key={front}
              at={front}
              form={current.forms[front]}
              onHover={setOver}
              onDrop={(target) => {
                if (target !== null) put(front, PILES[target]);
              }}
            />
          )}
        </div>
      )}
      <div className="l75-piles">
        {PILES.map((pile, target) => (
          <div
            key={pile}
            role="group"
            aria-label={`Tumpukan ${PILE_NAMES[pile]}`}
            className={`l75-pile ${over === target ? "l75-pile--over" : ""}`}
            data-target
          >
            <button type="button" className="l75-put" disabled={result !== null || front < 0} onClick={() => put(front, pile)}>
              {PILE_NAMES[pile]}
            </button>
            <div>
              {current.forms.map(({ text, happy }, at) =>
                sorting[at] === pile ? (
                  <button
                    key={text}
                    type="button"
                    className="l75-mini"
                    aria-label={`Ambil lagi, ${happy ? "puas" : "kecewa"}: ${text}`}
                    disabled={result !== null}
                    onClick={() => {
                      put(at, null);
                      desk.current?.focus();
                    }}
                  >
                    <Face seed={at} happy={happy} />
                  </button>
                ) : null
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- Screen 2 ---------- */

const TREE = (
  <>
    <path d="M-2.5 0v-14h5V0Z" fill="#7A4E22" />
    <path d="M0-46c-12 0-17 9-15 17 1 9 8 15 15 15s14-6 15-15c2-8-3-17-15-17Z" fill="#36B9A0" />
  </>
);

/** What people come for, about 70 wide, standing on (0, 0). */
const PLACE_ART: Readonly<Record<Place, ReactNode>> = {
  park: (
    <>
      <g transform="translate(-24 -4)">{TREE}</g>
      <path d="M-12 0v-38h7V0ZM22 0v-38h7V0Z" fill="#7B8CA0" />
      <path d="M-14-38h45v-8h-45Z" fill="#009FE3" />
      <path d="M-5-24h27M-5-10h27M2-32V0M9-32V0M16-32V0" fill="none" strokeWidth="1.8" />
    </>
  ),
  tea: (
    <>
      <path d="M-36 0c4-26 22-40 38-40S34-24 36 0Z" fill="#36B9A0" />
      <path d="M-30-14c18-8 42-8 60 0M-23-25c14-6 34-6 48 0M-35-4c20-8 50-8 70 0" fill="none" stroke="#0F766E" strokeWidth="3" />
    </>
  ),
  berries: (
    <>
      <path d="M-34 0c0-14 8-20 18-20S0-14 0 0ZM0 0c0-14 8-20 18-20S36-14 36 0Z" fill="#36B9A0" />
      {[[-24, -8], [-10, -10], [10, -8], [25, -9]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y + 8}c-6-4-6-9 0-9s6 5 0 9Z`} fill="#FF7970" />
      ))}
      <path d="M0 0v-46" strokeWidth="2.6" />
      <path d="M-8-44h16l-4-8h-8Z" fill="#FFC857" />
    </>
  ),
  hill: (
    <>
      <path d="M-38 0-4-48 36 0Z" fill="#36B9A0" />
      <path d="M-4-48l12 14 28 34H6c8-12-12-18-2-30-4-6-6-12-8-18Z" fill="#0F766E" />
      <path d="M-14 0c6-10-6-14 4-24" fill="none" stroke="#4A5B70" strokeWidth="5" />
    </>
  ),
  oranges: (
    <>
      {[-18, 18].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {TREE}
          {[[-7, -34], [6, -38], [7, -24], [-5, -22]].map(([cx, cy]) => (
            <circle key={cy} cx={cx} cy={cy} r="3.2" fill="#F59E0B" />
          ))}
        </g>
      ))}
    </>
  ),
  birds: (
    <>
      <path d="M-30 0v-30c0-24 60-24 60 0V0Z" fill="#EBF8FE" />
      <path d="M-18 0v-43M-6 0v-47M6 0v-47M18 0v-43M-30-20h60" fill="none" stroke="#7B8CA0" />
      <path d="M-12-20c-3-9 9-13 12-5l5 1-5 2c0 4-8 5-12 2Z" fill="#FFC857" />
      <path d="M12-3c-3-9 9-13 12-5l5 1-5 2c0 4-8 5-12 2Z" fill="#FF7970" />
    </>
  ),
};

/** What the office bought or missed because of a cause that nobody has data for, about 56 wide. */
const GUESS_ART: Readonly<Record<Guess, ReactNode>> = {
  rain: (
    <>
      <path d="M-24 0v-18h48V0Z" fill="#D9A05B" />
      {[["#FF7970", -14], ["#009FE3", 0], ["#FFC857", 14]].map(([color, x]) => (
        <g key={x} transform={`translate(${x} -18)`}>
          <path d="M0 0v-10" strokeWidth="2" />
          <path d="M-9-10c1-13 17-13 18 0Z" fill={String(color)} />
        </g>
      ))}
    </>
  ),
  bored: (
    <>
      <path d="M-26-6c10 2 12-14 18-20 2-10 0-24 14-24 12 0 14 10 6 13l-6 1c2 10 4 22-2 30v6h-6v-5h-6v5h-6v-6c-4 2-8 2-12 0Z" fill="#36B9A0" />
      <path d="M8-45v.1" strokeWidth="3" />
      <path d="M8-37l2 3 2-3 2 3 2-4M4-24l6 2" fill="none" />
    </>
  ),
  price: (
    <>
      <path d="M-26 0c4-16 14-22 24-22S22-14 26 0Z" fill="#D9A05B" />
      {[[-14, -8], [-3, -16], [8, -8], [16, -5], [-4, -4]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y}c2-6 8-6 9-4-1 5-5 6-9 4Z`} fill="#F59E0B" />
      ))}
      <path d="M20 0 6-44" strokeWidth="2.4" />
    </>
  ),
  promo: (
    <>
      {[["#FF7970", -42], ["#FFC857", -28], ["#009FE3", -14]].map(([color, y], i) => (
        <g key={y}>
          <path d={`M${-26 + i * 2} 0V${y}M${26 - i * 2} 0V${y}`} strokeWidth="2" />
          <path d={`M-27 ${y}h54v11h-54Z`} fill={String(color)} />
          <path d={`M-18 ${Number(y) + 5.5}h36`} stroke="#FFFFFF" strokeWidth="2.4" />
        </g>
      ))}
    </>
  ),
  sun: (
    <>
      <path d="M-24 0v-26h40V0Z" fill="#D9A05B" />
      <path d="M16 0l9-6v-26l-9 6ZM-24-26l9-6h40l-9 6Z" fill="#F0C48A" />
      <path d="M-18-17h12v5c0 5-12 5-12 0ZM-3-17H9v5c0 5-12 5-12 0ZM-6-15h3" fill="#0E1A2B" />
    </>
  ),
  hidden: (
    <>
      <path d="M-2 0v-20h4V0Z" fill="#7A4E22" />
      <path d="M-18-46h36v27h-36Z" fill="#FFFFFF" />
      <path d="M-5-36c0-7 10-7 10-1 0 4-5 4-5 7M0-24v.1" fill="none" strokeWidth="2.8" />
    </>
  ),
};

const BALLOONS = [["#FF7970", -13, -12], ["#FFC857", 0, -20], ["#6758E8", 13, -12], ["#009FE3", -6, 0], ["#36B9A0", 8, 1]] as const;

/** The bunch above the head of the seller. */
function Bunch({ few }: { readonly few: boolean }) {
  return (
    <>
      {(few ? BALLOONS.slice(0, 1) : BALLOONS).map(([color, x, y]) => (
        <g key={color}>
          <path d={`M8-20 ${x} ${y - 46}`} fill="none" />
          <ellipse cx={x} cy={y - 54} rx="8" ry="9.6" fill={color} />
        </g>
      ))}
    </>
  );
}

function Stall({ x, seed, open }: { readonly x: number; readonly seed: number; readonly open: boolean }) {
  return (
    <g transform={`translate(${x} 112)`}>
      <path d="M-20 0v-44M20 0v-44" strokeWidth="2.2" />
      {open ? <Person looks={passerBy(seed)} x={0} y={-4} size={1.15} /> : null}
      <path d="M-22-18h44V0h-44Z" fill="#D9A05B" />
      <path d="M-26-40l6-12h40l6 12Z" fill={seed % 2 ? "#FF7970" : "#FFC857"} />
      {open ? (
        <path d="M-15-18v-7h7v7ZM-4-18v-7h7v7ZM8-18v-7h7v7Z" fill="#BAE6FD" />
      ) : (
        <path d="M-14-32 14-22M14-32-14-22" stroke="#C23B32" strokeWidth="3" />
      )}
    </g>
  );
}

function NewsScene({ current, result }: { readonly current: NewsCase; readonly result: NewsResult }) {
  const floats = result.leans.includes("sunny");
  const closed = result.leans.includes("dark");
  return (
    <Art box="0 0 360 184" className="l75-scene">
      <path d="M4 128 110 84h246v62l-60 34H70Z" fill="#BFE9DE" stroke="none" />
      <g transform="translate(48 116)">{PLACE_ART[current.place]}</g>
      <Stall x={122} seed={3} open={!closed} />
      <Stall x={180} seed={4} open={!closed} />
      {times(5).map((i) => (
        <g key={i}>
          <Person looks={passerBy(i)} x={70 + i * 33} y={i % 2 ? 160 : 170} size={1.45} glum={closed} />
          {closed ? (
            <path d={`M${84 + i * 33} ${i % 2 ? 122 : 132}c3 5 2 7 0 7s-3-2 0-7Z`} fill="#BAE6FD" />
          ) : null}
        </g>
      ))}
      {/* After dark news alone he went home with the others */}
      {closed && !floats ? null : (
        <g transform={`translate(256 ${floats ? 104 : 150})`}>
          <g className={floats ? "l75-rises" : ""}>
            <Bunch few={!floats} />
            <Person looks={{ seed: 5 }} x={0} y={0} size={1.4} glum={floats} />
          </g>
        </g>
      )}
      {floats ? <ellipse cx="256" cy="156" rx="13" ry="3.6" fill="#0F766E" opacity=".35" stroke="none" /> : null}
      {result.guess ? (
        <g className="l75-arrives">
          <g transform="translate(318 158)">{GUESS_ART[result.guess]}</g>
        </g>
      ) : null}
    </Art>
  );
}

const PART_NAMES = ["Jumlah pengunjung", "Naik atau turun", "Sebabnya"];

function NewsDesk({
  current,
  picks,
  result,
  onChange,
}: {
  readonly current: NewsCase;
  readonly picks: Picks;
  readonly result: NewsResult | null;
  readonly onChange: (picks: Picks) => void;
}) {
  const { place, name, last, now, known, plea, parts } = current;
  return (
    <>
      {result ? (
        <div className={result.right ? "" : "l75-here"}>
          <NewsScene current={current} result={result} />
        </div>
      ) : null}
      <div className="l75-strip">
        <Art box="-40 -56 80 60">{PLACE_ART[place]}</Art>
        <p className="l75-data">
          {name}. Bulan lalu <strong>{last}</strong> pengunjung, bulan ini <strong>{now}</strong>. {known}
        </p>
      </div>
      {result ? (
        <p className="l75-news">{parts.map((options, part) => options[picks[part] ?? 0].text).join(" ")}</p>
      ) : (
        <>
          <div className="l75-strip l75-strip--says">
            <Art box="-14 -40 28 41">
              <Person looks={{ seed: 6, scarf: true }} x={0} y={0} size={1.4} />
            </Art>
            <p>
              <span className="ila-sr-only">Rekan seruanganmu: </span>“{plea}”
            </p>
          </div>
          <div className="l75-parts">
            {parts.map((options, part) => (
              <div key={PART_NAMES[part]} role="group" aria-label={PART_NAMES[part]}>
                {options.map(({ text }, at) => (
                  <button
                    key={text}
                    type="button"
                    className="l75-button"
                    aria-pressed={picks[part] === at}
                    onClick={() => onChange(picks.map((one, i) => (i !== part ? one : one === at ? null : at)))}
                  >
                    {text}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ---------- Screen 3 ---------- */

const LOOKS: Readonly<Record<string, Looks>> = {
  "Paman Can": { seed: 5 },
  "Pak Jon": { seed: 3, gray: true },
  Dila: { seed: 2, scarf: true },
  "Uni Lis": { seed: 4, scarf: true },
  "Pak Darman": { seed: 7, gray: true },
  "Nek Upik": { seed: 6, scarf: true },
  "Mak Itam": { seed: 9, scarf: true },
  Riko: { seed: 0 },
  "Bang Ucok": { seed: 1 },
  "Bu Sari": { seed: 8, scarf: true },
  Cici: { seed: 12 },
  "Pak Tono": { seed: 14 },
  "Kak Vina": { seed: 11, scarf: true },
  Rendi: { seed: 10 },
  "Pak Burhan": { seed: 13, gray: true },
  "Tante Yuli": { seed: 15, scarf: true },
};
const CHILDREN = ["Dila", "Cici"];

/** Looks to the left, 40 long, with its middle on (0, 0). */
const FISH = (
  <>
    <path d="M10 0 21-8v16Z" fill="#0073A8" />
    <path d="M-20 0c6-10 22-12 32 0-10 12-26 10-32 0Z" fill="#36B9A0" />
    <path d="M-9-6c3 4 3 8 0 12M-2-2l4 2-4 2" fill="none" />
    <path d="M-14-2v.1" strokeWidth="2.6" />
  </>
);

const CUP = (
  <>
    <path d="M-9-30H9c0 10-3 16-9 16s-9-6-9-16Z" fill="#FFC857" />
    <path d="M-9-27c-7 0-6 8 1 8M9-27c7 0 6 8-1 8M0-14v7" fill="none" strokeWidth="1.8" />
    <path d="M-7-7H7v7H-7Z" fill="#7A4E22" />
  </>
);

/** What happens beside somebody after the verdict, from 34 to 68. */
const ACT_ART: Readonly<Record<ActArt, ReactNode>> = {
  fish: (
    <>
      <g transform="translate(50 20) rotate(68) scale(.72)">{FISH}</g>
      <path d="M38 25h26l-3 20H41Z" fill="#009FE3" />
      <path d="M38 25h26" stroke="#BAE6FD" strokeWidth="3" />
    </>
  ),
  cup: <g transform="translate(51 44)">{CUP}</g>,
  board: (
    <>
      <path d="M36 10h30v24H36ZM43 34l-3 11M59 34l3 11" fill="#FFFFFF" />
      <path d="M44 22l6 6 10-12" fill="none" stroke="#009FE3" strokeWidth="3.4" />
    </>
  ),
  copies: (
    <>
      {[10, 24, 38].map((y) => (
        <g key={y} transform={`translate(51 ${y}) scale(.74)`}>
          {FISH}
        </g>
      ))}
    </>
  ),
  night: (
    <>
      <path d="M34 4h34v41H34Z" fill="#1E2B5C" />
      <path d="M58 9c-7 1-7 11 1 12-9 3-13-11-1-12Z" fill="#FFC857" />
      {[40, 51, 62].map((x, i) => (
        <Person key={x} looks={passerBy(i)} x={x} y={44} size={0.72} glum />
      ))}
    </>
  ),
  guess: (
    <>
      <path d="M34 32h34v11H34Z" fill="#FFC857" />
      <path d="M40 32v5M46 32v4M52 32v5M58 32v4M64 32v5" />
      <path d="M46 14c0-8 11-8 11-1 0 4-6 4-6 8M51 26v.1" fill="none" strokeWidth="3" />
    </>
  ),
  lost: (
    <>
      <g transform="translate(51 46) scale(.8)">{CUP}</g>
      <g transform="translate(51 14) scale(.45)">{FISH}</g>
    </>
  ),
  bones: (
    <>
      <path d="M42 26h16M46 21v10M51 20v12M56 21v10" fill="none" strokeWidth="2" />
      <path d="M34 26c3-7 7-8 10-7v14c-3 1-7 0-10-7ZM58 26l9-7v14Z" fill="#DCE5EE" />
      <path d="M38.5 24.5v.1" strokeWidth="2.4" />
    </>
  ),
  bucket: (
    <>
      <g transform="translate(51 24) scale(.7)">{CUP}</g>
      <path d="M38 24h26l-3 21H41Z" fill="#009FE3" />
      <path d="M38 24c0-12 26-12 26 0" fill="none" strokeWidth="1.8" />
    </>
  ),
};

function Visitor({ name, x, size }: { readonly name: string; readonly x: number; readonly size: number }) {
  return <Person looks={LOOKS[name]} x={x} y={46} size={CHILDREN.includes(name) ? size * 0.72 : size} />;
}

function ContestScene({
  people,
  verdicts,
  onChange,
}: {
  readonly people: readonly Protester[];
  readonly verdicts: Verdicts;
  readonly onChange: (verdicts: Verdicts) => void;
}) {
  return (
    <>
      <div className="l75-strip">
        <Art box="0 0 92 48">
          <g transform="translate(46 17) scale(1.6)">{FISH}</g>
          <path d="M4 34h84v11H4Z" fill="#FFC857" />
          {times(9).map((i) => (
            <path key={i} d={`M${12 + i * 8.5} 34v${i % 2 ? 4 : 6.5}`} />
          ))}
        </Art>
        <p>Kantormu juri lomba ikan terpanjang. “Ubah” berarti isi papannya langsung diganti.</p>
      </div>
      <ul className="l75-people">
        {people.map(({ name, who, says }, i) => (
          <li key={name}>
            <Art box="0 0 28 48">
              <Visitor name={name} x={14} size={1.55} />
            </Art>
            <p>
              <strong>
                {name}, {who}
              </strong>
              “{says}”
            </p>
            <div role="group" aria-label={`Protes ${name}`}>
              {VERDICTS.map((one) => (
                <button
                  key={one}
                  type="button"
                  className="l75-button"
                  aria-pressed={verdicts[i] === one}
                  onClick={() => onChange(verdicts.map((now, j) => (j !== i ? now : now === one ? null : one)))}
                >
                  {VERDICT_NAMES[one]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ContestResults({ results }: { readonly results: readonly ProtestResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat protes">
      <ul className="l75-outcomes">
        {results.map(({ name, right, act, yours, fits }) => (
          <li key={name} className={right ? "l75-outcome--right" : "l75-outcome--wrong"}>
            <Art box="0 0 70 48">
              <Visitor name={name} x={16} size={1.55} />
              {ACT_ART[act.art]}
            </Art>
            <div>
              <h2>{name}</h2>
              <p>{act.text}</p>
              {right ? null : (
                <dl>
                  <dt>Pilihanmu</dt>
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

/** A happy and an angry face on the same scale, and a fish that is measured, not wished longer. */
function SummaryArt() {
  return (
    <svg
      className="l75-summary-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Kiri: formulir yang puas dan yang kecewa terletak sama tinggi di timbangan. Kanan: seekor ikan di atas penggaris."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M112 146V44" strokeWidth="5" />
        <path d="M76 146h72v12H76Z" fill="#D9A05B" />
        <path d="M44 48h136" strokeWidth="5" />
        <circle cx="112" cy="42" r="8" fill="#FFC857" />
        {[44, 180].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 48 ${x - 30} 122M${x} 48l30 74`} fill="none" />
            <path d={`M${x - 36} 122h72c-4 14-68 14-72 0Z`} fill="#BAE6FD" />
            <path d={`M${x - 22} 76h44v46h-44Z`} fill="#FFFFFF" />
            <circle cx={x} cy="98" r="14" fill={SKINS[i]} />
            <path d={`M${x - 5} 95v.1M${x + 5} 95v.1`} strokeWidth="3.4" />
            <path d={i === 0 ? `M${x - 6} 102c3 5 9 5 12 0` : `M${x - 6} 106c3-5 9-5 12 0`} fill="none" />
          </g>
        ))}
        <g transform="translate(332 74) scale(3.6)" strokeWidth=".6">
          {FISH}
        </g>
        <path d="M248 122h172v26H248Z" fill="#FFC857" />
        <path d="M420 122l8-7v26l-8 7ZM248 122l8-7h172l-8 7Z" fill="#F0C48A" />
        {times(16).map((i) => (
          <path key={i} d={`M${259 + i * 10} 122v${i % 5 ? 8 : 14}`} />
        ))}
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was done, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly sorting: Sorting;
  readonly taken: number | null;
  readonly picks: Picks;
  readonly verdicts: Verdicts;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  sorting: NOTHING_SORTED,
  taken: null,
  picks: NOTHING_PICKED,
  verdicts: NOTHING_JUDGED,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_75_TOTAL_STEPS }, () => newWork(0));

export function Langkah75({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-5", LESSON_75_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 5)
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
  const judge = ({ right, label, why }: SortingResult | NewsResult, retryLabel: string, term?: IlaDockFeedback["term"]) => {
    feedback = { kind: right ? "right" : "wrong", label, whyText: why, term: right ? term : undefined };
    primaryLabel = right ? "Lanjut" : retryLabel;
    onPrimary = right ? () => setStep(step + 1) : nextRound;
  };

  if (step === 0) {
    const current = formCaseOf(round);
    const { sorting, taken } = work;
    const result = sent ? sortingResult(current, sorting) : null;
    instruction = {
      task: "Berapa persen warga yang puas?",
      how: "Pilah sepuluh formulir dari loket: dihitung, atau disisihkan. Aturannya ada di dinding, dan rekanmu sudah menempel catatan kecil.",
    };
    if (result) {
      hint = {
        explain: "Dari tiap formulir, cari satu hal saja: apakah penulisnya cocok dengan aturan “Yang dihitung”. Wajahnya dan catatan kecil dari rekanmu tidak mengubah itu.",
        ask: "Kalau wajah puas dan kecewanya ditukar, apakah pilihanmu tetap sama?",
      };
      judge(result, "Pilah formulir lain");
    } else {
      primaryLabel = "Pasang hasilnya";
      primaryDisabled = sorting.includes(null);
    }
    screen = (
      <section className="ila-card l75-stage" aria-label="Formulir dari loket">
        <FormScene
          key={round}
          current={current}
          sorting={sorting}
          taken={taken}
          result={result}
          onChange={(next, front) => change({ sorting: next, taken: front })}
        />
      </section>
    );
  } else if (step === 1) {
    const current = newsCaseOf(round);
    const { picks } = work;
    const result = sent ? newsResult(current, picks) : null;
    instruction = {
      task: "Susun kabar untuk warga.",
      how: "Pilih satu kalimat dari tiap kelompok, lalu terbitkan. Para pedagang juga membaca kabarmu.",
    };
    if (result) {
      hint = {
        explain: "Di samping gambar tempatnya tertulis semua yang diketahui: dua angka, dan mungkin juga sebabnya. Dugaan belum sama dengan sebab yang tercatat. Permintaan rekanmu tidak menambah data.",
        ask: "Tulisan mana di sana yang membuktikan kalimat pilihanmu?",
      };
      judge(result, "Tulis kabar lain", {
        lead: "Menunjukkan keadaan yang sebenarnya, bukan pendapat pribadi, disebut",
        name: "Objektivitas",
      });
    } else {
      primaryLabel = "Terbitkan";
      primaryDisabled = picks.includes(null);
    }
    screen = (
      <section className="ila-card l75-stage" aria-label="Kabar untuk warga">
        <NewsDesk key={round} current={current} picks={picks} result={result} onChange={(next) => change({ picks: next })} />
      </section>
    );
  } else {
    const people = contestCaseOf(round);
    const { verdicts } = work;
    if (!sent) {
      instruction = {
        task: "Ubah, tetap, atau ukur ulang?",
        how: "Empat orang protes soal papan lomba. Pilih satu untuk tiap orang, lalu kirim keempatnya sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = verdicts.includes(null);
      screen = (
        <section className="ila-card l75-stage" aria-label="Empat protes di lomba ikan">
          <ContestScene key={round} people={people} verdicts={verdicts} onChange={(next) => change({ verdicts: next })} />
        </section>
      );
    } else {
      const results = contestResults(people, verdicts);
      const missed = contestMissed(results);
      if (missed) {
        hint = {
          explain: "Kenal, kasihan, atau takut pada orangnya bukan alasan. Ada bukti yang sudah memuat isi papan yang benar, ada yang hanya menunjukkan cara mengukurnya keliru.",
          ask: "Apa buktinya, dan apakah isi yang benar sudah tertulis di sana?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Nilai lomba lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Papannya cocok dengan ikannya, dan lombanya selesai sore itu.",
          whyText: "Diminta bukan alasan. Bukti adalah alasan, siapa pun yang membawanya.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <ContestResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.5"
      resultCard
      currentStep={step}
      totalSteps={LESSON_75_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi di lomba itu."}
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
          conceptTitle="Objektivitas"
          visual={<SummaryArt />}
          ruleText="Aturannya sama untuk yang memuji dan yang mengeluh. Angka berubah karena ada bukti, bukan karena ada yang meminta. Dalam kabar, tulis angkanya, arahnya, dan sebab yang ada datanya."
          conceptNote={
            <>
              Kalau ada yang minta angkanya diubah, tanyakan dulu: <strong>apa buktinya?</strong> Kadang yang meminta memang benar.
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
