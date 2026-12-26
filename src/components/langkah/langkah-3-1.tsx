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
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  BIN,
  COMPOST,
  LESSON_31_TOTAL_STEPS,
  MARKETS,
  NEXT_MONTH,
  NO_BLOCK,
  PEOPLE,
  SHAPES,
  SHAPE_NAMES,
  TOTAL,
  TRUCK,
  allBlocked,
  binTable,
  blockWords,
  blockedCells,
  chartOf,
  chartOutcome,
  compostTable,
  fittingChart,
  fullestMarket,
  peopleTable,
  readChart,
  realShare,
  risingMarket,
  tapColumn,
  tapCorner,
  tapRow,
  truckTable,
  type Act,
  type Block,
  type Cell,
  type Chart,
  type Errand,
  type Reading,
  type Shape,
  type Table,
} from "@/domain/learning/kelas-3-1";
import { CARD, ChartPaper, plotted, onCircle, PIE, sliceOf, INK, PAPER } from "./cards/card-3-1";
import "./langkah-3-1.css";

/* ---------- The chart ---------- */

/** The place in the chart that the eye goes to. */
function eyePlace(table: Table, chart: Chart, eye: Cell): { x: number; y: number; r: number } {
  if (chart.shape === "pie") {
    const [from, to] = sliceOf(table, chart, eye);
    const [x, y] = to - from === 1 ? [PIE.x, PIE.y] : onCircle((from + to) / 2, PIE.r * 0.6);
    return { x, y, r: 22 };
  }
  const { middle, left, width, y } = plotted(table, chart, eye);
  if (chart.shape === "line") return { x: middle, y, r: 13 };
  return { x: left + width / 2, y: y + 6, r: Math.max(14, width / 2 + 5) };
}

/** A chart as a picture with a name for who cannot see it. */
function ChartPicture({ table, chart, bare }: { readonly table: Table; readonly chart: Chart; readonly bare?: boolean }) {
  return (
    <svg
      className="l31-chart"
      viewBox={`-2 -2 ${PAPER.width + 4} ${PAPER.height + 4}`}
      role="img"
      aria-label={`Grafik ${SHAPE_NAMES[chart.shape].toLowerCase()}: ${blockWords(table, chart)}`}
    >
      <ChartPaper table={table} chart={chart} bare={bare} />
    </svg>
  );
}

/* ---------- Pictures ---------- */

const LOOKS: Readonly<Record<string, PersonName>> = {
  "Bu Kepala": "office-head",
  Penyapu: "cleaner",
  "Sopir truk": "driver",
  Bendahara: "treasurer",
};

const STALLS: Readonly<Record<string, string>> = {
  Sangir: "market-blue",
  "Sungai Pagu": "market-yellow",
  "Pauh Duo": "market-purple",
};

type Guest = "bin" | "truck";

/** What came to a market: at work where it was needed, asleep or empty where it was not. */
const GUESTS: Readonly<Record<Guest, { readonly needed: string; readonly idle: string }>> = {
  bin: { needed: "market-new-bin", idle: "market-idle-bin" },
  truck: { needed: "market-truck-loaded", idle: "market-truck-idle" },
};

/** Everything at a market is drawn in the same frame, one picture over the other. */
function MarketPicture({ name }: { readonly name: string }) {
  return <image href={sceneSrc(name)} x="-3" y="0" width="122" height="124" />;
}

function Snore({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g className="l31-snore" fill="#0E1A2B" fontWeight="700" stroke="none">
      <text x={x} y={y} fontSize="11">
        z
      </text>
      <text x={x + 7} y={y - 7} fontSize="14">
        z
      </text>
    </g>
  );
}

const STAR = "M0-6 1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z";
function Sparkles({ places }: { readonly places: readonly string[] }) {
  return (
    <g className="l31-sparkles" {...INK} fill="#FFC857">
      {places.map((place) => (
        <g key={place} transform={`translate(${place})`}>
          <path d={STAR} />
        </g>
      ))}
    </g>
  );
}

function Market({
  name,
  needed,
  guest,
}: {
  readonly name: string;
  /** This is where the bin or the truck was needed. */
  readonly needed: boolean;
  /** What was sent here. */
  readonly guest: Guest | null;
}) {
  const state = needed ? (guest ? "bersih" : "sampah meluber") : guest ? `${guest === "bin" ? "bak baru" : "truk"} menganggur` : "seperti biasa";
  return (
    <li className={needed !== (guest !== null) ? "l31-here" : ""}>
      <svg viewBox="-3 0 122 124" role="img" aria-label={`Pasar ${name}: ${state}`}>
        <MarketPicture name={STALLS[name]} />
        {needed && !guest ? (
          <>
            <g className="l31-tumble">
              <MarketPicture name="market-overflow" />
            </g>
            <g className="l31-flies" fill="#0E1A2B">
              <circle cx="6" cy="42" r="1.6" />
              <circle cx="17" cy="34" r="1.6" />
              <circle cx="36" cy="46" r="1.6" />
              <circle cx="40" cy="70" r="1.6" />
            </g>
          </>
        ) : null}
        {guest ? (
          <g className="l31-arrive">
            <MarketPicture name={GUESTS[guest][needed ? "needed" : "idle"]} />
          </g>
        ) : null}
        {needed && guest ? <Sparkles places={["12 30", "108 58", "96 104"]} /> : null}
        {!needed && guest ? <Snore x={guest === "bin" ? 92 : 88} y={guest === "bin" ? 58 : 66} /> : null}
      </svg>
      <span>{name}</span>
    </li>
  );
}

/* ---------- The wall ---------- */

/** What Bu Kepala says when she has looked: short, the reasons are in the result card. */
function thought(table: Table, chart: Chart, act: Act): string {
  if (act.kind === "send") return `${table.names[act.market]}!`;
  if (act.kind !== "build") return "Hmm...";
  if (act.share === 0) return "Tidak usah dibangun.";
  if (act.share >= 0.9) return "Bangun yang besar!";
  // Beside the bar of Jumlah nobody reads a percentage, only that there is little of it
  if (chart.shape === "bar" && act.share < realShare(table)) return "Yang kecil saja.";
  return `Kira-kira ${Math.round(act.share * 100)}%.`;
}

/** The chart of the learner, Bu Kepala in her chair, and the place that her eye goes to. */
function Wall({
  table,
  chart,
  reading: { act, eye, right },
  waiting,
}: {
  readonly table: Table;
  readonly chart: Chart;
  readonly reading: Reading;
  /** What stays beside her when she does not know where to send it. */
  readonly waiting: Guest | null;
}) {
  const words = thought(table, chart, act);
  let mood: Mood = "worried";
  if (right) mood = "glad";
  else if (act.kind !== "send" && act.kind !== "build") mood = "thinking";
  const place = eye ? eyePlace(table, chart, eye) : null;
  return (
    <svg
      className="l31-wall"
      viewBox="0 0 360 280"
      role="img"
      aria-label={`Grafik ${SHAPE_NAMES[chart.shape].toLowerCase()} di dinding: ${blockWords(table, chart)}. Bu Kepala: ${words}`}
    >
      <path d="M0 238h360v42H0Z" fill="#EEF3F8" />
      <path d="M0 238h360" stroke="#B8C6D6" strokeWidth="2" />
      <g className="l31-hang">
        <g transform="translate(8 10)">
          <ChartPaper table={table} chart={chart} />
          {place ? (
            <g className="l31-eye" fill="none">
              <circle cx={place.x} cy={place.y} r={place.r} stroke="#FFFFFF" strokeWidth="8" />
              <circle cx={place.x} cy={place.y} r={place.r} stroke="#F59E0B" strokeWidth="4" />
            </g>
          ) : null}
        </g>
        <path d="M22 4h26v11H22ZM312 4h26v11h-26Z" fill="#FFC857" {...INK} />
      </g>
      {place ? (
        <path
          className="l31-eye"
          d={`M50 210 ${place.x + 8} ${place.y + 10 + place.r}`}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.6"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
      ) : null}
      <image href={personSrc(LOOKS["Bu Kepala"], mood)} x="14" y="203" width="64" height="77" />
      <g className="l31-says">
        <path
          d={`M112 214H${132 + words.length * 8.4}a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H112a8 8 0 0 1-8-8v-3l-12 1 12-9v-5a8 8 0 0 1 8-8Z`}
          fill="#FFFFFF"
          {...INK}
        />
        <text x="118" y="235.5">
          {words}
        </text>
      </g>
      {waiting && act.kind === "wait" ? (
        <>
          {waiting === "bin" ? (
            <image href={sceneSrc("bin-with-cat")} x="286" y="218" width="58" height="58" />
          ) : (
            <image href={sceneSrc("waste-truck-empty")} x="268" y="220" width="76" height="57" />
          )}
          <Snore x={336} y={222} />
        </>
      ) : null}
    </svg>
  );
}

/* ---------- The compost house ---------- */

/** One bay is a tenth of all waste. */
const BAYS = 10;
const BAY = 33;

function CompostHouse({ table, share }: { readonly table: Table; readonly share: number }) {
  const [bays, needed] = [Math.round(share * BAYS), Math.round(realShare(table) * BAYS)];
  const inside = Math.min(bays, needed);
  const all = table.values[table.names.indexOf(TOTAL)][0];
  const each = (count: number, draw: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => draw(i));
  // The picture has all ten bays: the ones that were built, then its right edge
  const [built, edge] = [bays * BAY + 8, BAYS * BAY + 8];
  return (
    <div className="l31-house">
      <svg
        viewBox="0 0 360 124"
        role="img"
        aria-label={`Rumah kompos dengan ${bays} petak, sayurnya perlu ${needed} petak`}
      >
        <image href={sceneSrc("compost-yard")} width="360" height="124" />
        {bays > 0 ? (
          <g className="l31-arrive">
            <svg width={built} height="124" viewBox={`0 0 ${built} 124`}>
              <image href={sceneSrc("compost-house")} width="360" height="124" />
            </svg>
            <svg x={built} width={360 - edge} height="124" viewBox={`${edge} 0 ${360 - edge} 124`}>
              <image href={sceneSrc("compost-house")} width="360" height="124" />
            </svg>
          </g>
        ) : null}
        {each(needed, (i) => (
          <g key={i} transform={`translate(${16 + i * BAY + (i < inside ? 0 : 6)} ${i < inside ? 83 : 95})`}>
            <g className="l31-heap" style={{ animationDelay: `${300 + i * 60}ms` }}>
              <image href={sceneSrc("vegetable-heap")} width="29" height="18" />
            </g>
          </g>
        ))}
        {/* Empty bays belong to the spider, and the first one to the cat */}
        {each(bays - inside, (i) => (
          <g key={i} transform={`translate(${14 + (inside + i) * BAY} 0)`}>
            <image href={sceneSrc("cobweb")} x="2" y="59" width="15" height="15" />
            {i === 0 ? <image href={sceneSrc("sleeping-cat")} x="1.5" y="81" width="30" height="19" /> : null}
          </g>
        ))}
        {/* The goat takes what lies outside */}
        {bays < needed ? (
          <g transform={`translate(${Math.min(298, 22 + needed * BAY)} 62)`}>
            <image className="l31-goat" href={sceneSrc("goat")} width="62" height="50" />
          </g>
        ) : null}
        {bays === needed ? (
          <>
            <image href={sceneSrc("compost-plant")} x={Math.min(318, 28 + bays * BAY)} y="60" width="38" height="48" />
            <Sparkles places={["12 22", `${30 + bays * BAY} 32`, `${Math.min(350, 72 + bays * BAY)} 58`]} />
          </>
        ) : null}
      </svg>
      <p>Satu petak muat {all / BAYS} gerobak.</p>
    </div>
  );
}

/* ---------- What happens after the chart was seen ---------- */

function Aftermath({ step, table, act }: { readonly step: number; readonly table: Table; readonly act: Act }) {
  if (act.kind === "build") return <CompostHouse table={table} share={act.share} />;
  const target = step === 0 ? fullestMarket(table) : risingMarket(table);
  const sentTo = act.kind === "send" ? act.market : null;
  return (
    <div className="l31-town">
      <ul>
        {MARKETS.map((name, i) => (
          <Market key={name} name={name} needed={i === target} guest={sentTo === i ? (step === 0 ? "bin" : "truck") : null} />
        ))}
      </ul>
      <p>{step === 0 ? "Seminggu kemudian." : `Sebulan kemudian, di bulan ${NEXT_MONTH}.`}</p>
    </div>
  );
}

/* ---------- Making the chart ---------- */

function BlockTable({
  table,
  caption,
  block,
  onChange,
}: {
  readonly table: Table;
  readonly caption: string;
  readonly block: Block;
  /** Left out when the chart hangs: the block can still be seen, not changed. */
  readonly onChange?: (block: Block) => void;
}) {
  const { rows, columns } = blockedCells(table, block);
  const locked = onChange === undefined;
  const header = (name: string, pressed: boolean, next: () => Block) => (
    <button type="button" aria-pressed={pressed} disabled={locked} onClick={() => onChange?.(next())}>
      {name}
    </button>
  );
  return (
    <div className="l31-sheet">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <td>
              <button
                type="button"
                className="l31-corner"
                aria-label="Blok semua"
                aria-pressed={allBlocked(table, block)}
                disabled={locked}
                onClick={() => onChange?.(tapCorner(table, block))}
              />
            </td>
            {table.columns.map((name, column) => (
              <th key={name} scope="col">
                {header(name, block.columns?.includes(column) ?? false, () => tapColumn(block, column))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.names.map((name, row) => (
            <tr key={name}>
              <th scope="row">
                {/* Jumlah shows that it came along with a column; the other names only that they were tapped */}
                {header(name, name === TOTAL ? rows.includes(row) : (block.rows?.includes(row) ?? false), () =>
                  tapRow(table, block, row)
                )}
              </th>
              {table.columns.map((column, i) => (
                <td key={column} className={rows.includes(row) && columns.includes(i) ? "l31-in" : ""}>
                  {table.values[row][i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ila-sr-only" aria-live="polite">
        {rows.length > 0 ? `Yang diblok: ${blockWords(table, { rows, columns })}` : "Belum ada yang diblok"}
      </p>
    </div>
  );
}

const SHAPE_ART: Readonly<Record<Shape, ReactNode>> = {
  bar: (
    <>
      <path d="M7 34V20h8v14ZM19 34V8h8v26ZM31 34V15h8v19Z" fill="#009FE3" />
      <path d="M4 34h38" strokeWidth="2.4" />
    </>
  ),
  line: (
    <>
      <path d="M8 27 18 16l10 6L38 8" fill="none" stroke="#009FE3" strokeWidth="3.6" />
      <g fill="#FFFFFF">
        <circle cx="8" cy="27" r="3" />
        <circle cx="18" cy="16" r="3" />
        <circle cx="28" cy="22" r="3" />
        <circle cx="38" cy="8" r="3" />
      </g>
      <path d="M4 34h38" strokeWidth="2.4" />
    </>
  ),
  pie: (
    <>
      <circle cx="23" cy="20" r="15" fill="#BAE6FD" />
      <path d="M23 20V5a15 15 0 0 1 13 22.5Z" fill="#009FE3" />
      <path d="M23 20 10 27.5" />
    </>
  ),
};

function ShapeArt({ shape }: { readonly shape: Shape }) {
  return (
    <svg className="l31-shape-art" viewBox="0 0 46 40" aria-hidden="true">
      <g {...INK}>{SHAPE_ART[shape]}</g>
    </svg>
  );
}

/** What the learner made for one question. */
interface Paper {
  readonly block: Block;
  readonly shape: Shape | null;
}
const BLANK: Paper = { block: NO_BLOCK, shape: null };

function Desk({
  table,
  caption,
  errand,
  paper,
  onChange,
}: {
  readonly table: Table;
  readonly caption: string;
  readonly errand: Errand;
  readonly paper: Paper;
  readonly onChange: (paper: Paper) => void;
}) {
  const chart = chartOf(table, paper.block, paper.shape);
  return (
    <>
      <div className="l31-asks">
        <Person className="l31-portrait" name={LOOKS[errand.who]} />
        <p>
          <strong>{errand.who}:</strong> {errand.asks}
        </p>
      </div>
      <div className="l31-desk">
        <BlockTable
          table={table}
          caption={caption}
          block={paper.block}
          onChange={(block) => onChange({ ...paper, block })}
        />
        <div className="l31-making">
          <div className="l31-shapes" role="group" aria-label="Bentuk grafik">
            {SHAPES.map((shape) => (
              <button key={shape} type="button" aria-pressed={paper.shape === shape} onClick={() => onChange({ ...paper, shape })}>
                <ShapeArt shape={shape} />
                {SHAPE_NAMES[shape]}
              </button>
            ))}
          </div>
          {chart ? <ChartPicture table={table} chart={chart} /> : <p className="l31-empty">Grafikmu muncul di sini.</p>}
        </div>
      </div>
    </>
  );
}

/* ---------- Three people, one table ---------- */

const ERRAND_PICTURES: Readonly<Record<string, { readonly right: string; readonly wrong: string }>> = {
  fullest: { right: "broom", wrong: "broom" },
  rising: { right: "waste-truck-loaded", wrong: "waste-truck-empty" },
  split: { right: "coins-shared", wrong: "coins-one-pile" },
};

/** Who asked, and what became of it. */
function ErrandArt({ errand, reading: { right, act } }: { readonly errand: Errand; readonly reading: Reading }) {
  const searches = act.kind === "search";
  let mood: Mood = "worried";
  if (right) mood = "glad";
  else if (searches) mood = "thinking";
  const thing = searches ? "question-mark" : ERRAND_PICTURES[errand.question][right ? "right" : "wrong"];
  return (
    <span className="l31-errand-art">
      <Person className="l31-portrait" name={LOOKS[errand.who]} mood={mood} />
      <Scene name={thing} width={160} height={120} />
    </span>
  );
}

function doneWords(table: Table, { question }: Errand): string {
  if (question === "fullest") return `Penyapu datang ke ${table.names[fullestMarket(table)]}, yang paling penuh.`;
  if (question === "rising") return `Truk datang ke ${table.names[risingMarket(table)]} sebelum sampahnya menumpuk.`;
  return "Biayanya terbagi menurut bagian tiap pasar.";
}

function Results({
  table,
  sent,
}: {
  readonly table: Table;
  readonly sent: readonly { readonly errand: Errand; readonly chart: Chart }[];
}) {
  return (
    <section className="ila-card" aria-label="Hasil grafikmu">
      <ul className="l31-outcomes">
        {sent.map(({ errand, chart }) => {
          const outcome = chartOutcome(table, chart, errand);
          return (
            <li key={errand.who} className={outcome ? "l31-outcome--wrong" : "l31-outcome--right"}>
              <ErrandArt errand={errand} reading={readChart(table, chart, errand)} />
              <div>
                <p>
                  <strong>{outcome?.label ?? doneWords(table, errand)}</strong>
                </p>
                {outcome ? <p>{outcome.why}</p> : null}
              </div>
              {outcome ? (
                <div className="l31-compare">
                  {[
                    { name: "Grafikmu", drawn: chart },
                    { name: "Yang menjawab", drawn: fittingChart(table, errand) },
                  ].map(({ name, drawn }) => (
                    <figure key={name}>
                      <ChartPicture table={table} chart={drawn} bare />
                      <figcaption>
                        <strong>{name}</strong> {blockWords(table, drawn)}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/* ---------- The Langkah ---------- */

/** One screen: which table, the charts that were made, and whether they were sent. */
interface Work {
  readonly round: number;
  /** Who still needs a chart, as positions in the errands of the screen. */
  readonly todo: readonly number[];
  readonly papers: readonly Paper[];
  readonly sent: boolean;
}

const LAST_STEP = LESSON_31_TOTAL_STEPS - 1;
const ERRANDS: readonly (readonly Errand[])[] = [[BIN], [TRUCK], [COMPOST], PEOPLE];
const TABLES: readonly ((round: number) => Table)[] = [binTable, truckTable, compostTable, peopleTable];
const EVERY_MONTH = "Gerobak sampah tiap bulan, sampai bulan ini";
const CAPTIONS = [EVERY_MONTH, EVERY_MONTH, "Gerobak sampah bulan ini, menurut jenisnya", EVERY_MONTH];

const newWork = (round: number, todo: readonly number[]): Work => ({
  round,
  todo,
  papers: todo.map(() => BLANK),
  sent: false,
});
const everyone = (step: number) => ERRANDS[step].map((_, i) => i);
const FIRST_WORK: readonly Work[] = ERRANDS.map((_, step) => newWork(0, everyone(step)));

const INSTRUCTIONS = [
  {
    task: "Buat grafik untuk Bu Kepala.",
    how: "Ketuk nama bulan atau nama pasar untuk memblok isi tabelnya, seperti di Excel. Lalu pilih bentuknya dan gantung di dinding.",
  },
  {
    task: "Buat grafik untuk truk bulan depan.",
    how: "Blok isi tabelnya dan pilih bentuknya. Bu Kepala mengirim truk menurut yang ia lihat.",
  },
  {
    task: "Buat grafik untuk rumah kompos.",
    how: "Rumahnya dibangun sebesar bagian sayur yang Bu Kepala lihat di grafikmu.",
  },
  {
    task: "Buat satu grafik untuk tiap orang.",
    how: "Semuanya dari tabel yang sama. Grafiknya dikirim bersama, lalu mereka bertindak menurut yang mereka lihat.",
  },
];

/** For whoever was wrong three times on a screen, in the order of the screens. */
const HINTS: readonly IlaHint[] = [
  {
    explain: "Semua yang kamu blok ikut tergambar, juga yang tidak ditanya. Kalau kamu hanya mengetuk nama bulan, semua pasar di bulan itu ikut. Pilih bentuk yang langsung memperlihatkan bedanya.",
    ask: "Bu Kepala mau membandingkan apa, dan di bulan yang mana?",
  },
  {
    explain: "Bulan depan belum ada di tabel. Yang paling banyak sekarang belum tentu yang terus bertambah. Arahnya baru terlihat kalau beberapa bulan dibaca berurutan.",
    ask: "Bentuk mana yang memperlihatkan perubahan tiap pasar dari bulan ke bulan?",
  },
  {
    explain: "Bagian sayur berarti sayur dibanding semua sampah. Kalau “Jumlah” ikut bersama semua jenis, sampahnya terhitung dua kali. Ketuk “Jumlah” untuk melepasnya.",
    ask: "Bentuk mana yang memperlihatkan satu bagian di dalam keseluruhannya?",
  },
  {
    explain: "Pertanyaannya bisa mencari yang terbanyak, perubahan, atau bagian dari semua. Untuk tiap jenis, kamu sudah kenal bentuk yang cocok. Periksa juga apakah “Jumlah” ikut terblok, karena itu bukan pasar.",
    ask: "Orang ini butuh satu bulan, atau beberapa bulan berurutan?",
  },
];

/** The result card for a chart that did its work. */
function rightCard(step: number, table: Table): IlaDockFeedback {
  if (step === 0) {
    const full = fullestMarket(table);
    return {
      kind: "right",
      label: "Baknya sampai di pasar yang penuh.",
      whyText: `Bulan ini ${table.names[full]} paling penuh, ${table.values[full][table.columns.length - 1]} gerobak. Bulan-bulan sebelumnya tidak ditanyakan.`,
      term: { lead: "Untuk membandingkan, yang paling mudah dibaca", name: "grafik batang", note: "Masukkan hanya yang ditanyakan." },
    };
  }
  if (step === 1) {
    const rising = risingMarket(table);
    return {
      kind: "right",
      label: "Truknya datang sebelum meluber.",
      whyText: `${table.names[rising]} naik terus: ${table.values[rising].join(", ")}. Sekarang belum paling penuh, tetapi bulan depan baknya tidak muat.`,
      term: { lead: "Perubahan dari waktu ke waktu paling jelas di", name: "grafik garis" },
    };
  }
  const [vegetables, all] = [table.values[0][0], table.values[table.names.indexOf(TOTAL)][0]];
  return {
    kind: "right",
    label: "Rumah komposnya pas.",
    whyText: `${vegetables} dari ${all} gerobak itu sayur, jadi ${Math.round(realShare(table) * 100)}%.`,
    term: {
      lead: "Bagian dari satu keseluruhan paling jelas di",
      name: "grafik lingkaran",
      note: `Di lingkaran, baris ${TOTAL} tidak ikut: seluruh lingkarannya sudah berarti semuanya.`,
    },
  };
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

export function Langkah31({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-3-1", LESSON_31_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  /** Whose chart is on the desk. */
  const [view, setView] = useState(0);

  usePicturesReady([
    ...Object.values(LOOKS).flatMap((name) => (["thinking", "glad", "worried"] as const).map((mood) => personSrc(name, mood))),
    ...[
      ...Object.values(STALLS),
      ...Object.values(GUESTS).flatMap(({ needed, idle }) => [needed, idle]),
      "market-overflow",
      "bin-with-cat",
      "waste-truck-empty",
      "compost-yard",
      "compost-house",
      "vegetable-heap",
      "sleeping-cat",
      "cobweb",
      "goat",
      "compost-plant",
    ].map(sceneSrc),
  ]);

  const save = () => {
    completeLangkah(3, 1)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const table = TABLES[step](work.round);
  const change = (next: Work) => setWorks((now) => now.map((one, i) => (i === step ? next : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  const goTo = (next: number) => {
    setView(0);
    setStep(next);
  };

  const showView = (next: number) => {
    setView(next);
    toTop();
  };

  const nextRound = (todo: readonly number[]) => {
    change(newWork(work.round + 1, todo));
    showView(0);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setView(0);
    setWorks(works.map(({ round }, i) => newWork(round + 1, everyone(i))));
    setIsCompleteView(false);
    clearStep();
  };

  const errands = work.todo.map((i) => ERRANDS[step][i]);
  const charts = work.papers.map(({ block, shape }) => chartOf(table, block, shape));
  const sent = charts.flatMap((chart, i) => (work.sent && chart ? [{ errand: errands[i], chart, who: work.todo[i] }] : []));
  const missed = sent.filter(({ errand, chart }) => !readChart(table, chart, errand).right);

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  let onPrimary = () => {
    change({ ...work, sent: true });
    toTop();
  };
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = step === LAST_STEP ? (errands.length > 1 ? "Kirim semuanya" : "Kirim grafiknya") : "Gantung grafiknya";
  let primaryDisabled = charts.some((chart) => chart === null);

  if (!work.sent) {
    if (view + 1 < errands.length) {
      primaryLabel = `Lanjut ke ${errands[view + 1].who.toLowerCase()}`;
      primaryDisabled = false;
      onPrimary = () => showView(view + 1);
    }
  } else {
    primaryDisabled = false;
    if (missed.length > 0) {
      const [{ errand, chart }] = missed;
      const outcome = chartOutcome(table, chart, errand);
      feedback =
        step === LAST_STEP
          ? { kind: "wrong", label: `${COUNT_WORDS[missed.length]} grafik belum menjawab pertanyaannya.` }
          : { kind: "wrong", label: outcome?.label ?? "", whyText: outcome?.why };
      primaryLabel = "Coba dengan tabel baru";
      onPrimary = () => nextRound(missed.map(({ who }) => who));
    } else if (step === LAST_STEP) {
      feedback = {
        kind: "right",
        label: "Tiap orang mendapat jawabannya.",
        whyText: "Tabelnya sama, pertanyaannya berbeda, jadi grafiknya juga berbeda.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    } else {
      feedback = rightCard(step, table);
      primaryLabel = "Lanjut";
      onPrimary = () => goTo(step + 1);
    }
  }

  let screen: ReactNode;
  if (work.sent && step === LAST_STEP) {
    screen = <Results table={table} sent={sent} />;
  } else if (work.sent) {
    const [{ errand, chart }] = sent;
    const reading = readChart(table, chart, errand);
    screen = (
      <section className="ila-card l31-stage" aria-label="Yang terjadi">
        <div className={`l31-after ${missed.length === 0 ? "l31-after--right" : ""}`}>
          <Wall table={table} chart={chart} reading={reading} waiting={step === 0 ? "bin" : step === 1 ? "truck" : null} />
          <Aftermath step={step} table={table} act={reading.act} />
        </div>
        <BlockTable table={table} caption={CAPTIONS[step]} block={work.papers[0].block} />
      </section>
    );
  } else {
    screen = (
      <section className="ila-card l31-stage" aria-label="Membuat grafik">
        {errands.length > 1 ? (
          <div className="l31-tabs" role="group" aria-label="Grafik untuk siapa">
            {errands.map(({ who }, i) => {
              const { shape } = work.papers[i];
              const made = charts[i] !== null && shape !== null;
              return (
                <button
                  key={who}
                  type="button"
                  aria-pressed={i === view}
                  aria-label={`${who}, ${made ? "grafik sudah dibuat" : "belum ada grafik"}`}
                  onClick={() => showView(i)}
                >
                  {who}
                  {made ? <ShapeArt shape={shape} /> : null}
                </button>
              );
            })}
          </div>
        ) : null}
        <Desk
          table={table}
          caption={CAPTIONS[step]}
          errand={errands[view]}
          paper={work.papers[view]}
          onChange={(paper) => change({ ...work, papers: work.papers.map((one, i) => (i === view ? paper : one)) })}
        />
      </section>
    );
  }

  const showsResults = work.sent && step === LAST_STEP;
  return (
    <IlaShell
      title={title}
      stepId="3.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_31_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView || showsResults ? undefined : INSTRUCTIONS[step]}
      prompt={showsResults ? "Ini yang terjadi dengan grafikmu." : undefined}
      canGoBack={step > 0}
      onBack={() => (!work.sent && view > 0 ? showView(view - 1) : goTo(step - 1))}
      feedback={feedback}
      hint={HINTS[step]}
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
