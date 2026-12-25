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
  alongColumns,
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
import "./langkah-3-1.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- The chart ---------- */

const COLORS: Readonly<Record<string, string>> = {
  Sangir: "#009FE3",
  "Sungai Pagu": "#FFC857",
  "Pauh Duo": "#6758E8",
  Sayur: "#36B9A0",
  Plastik: "#009FE3",
  Kertas: "#FFC857",
  Lainnya: "#FF7970",
  [TOTAL]: "#4A5B70",
  // One market in a circle: a color for each month
  Mei: "#BAE6FD",
  Juni: "#009FE3",
  Juli: "#36B9A0",
  Agustus: "#FFC857",
};

const PAPER = { width: 344, height: 184 };
const PLOT = { left: 26, right: 332, top: 40, bottom: 152 };
const PIE = { x: 172, y: 108, r: 66 };

function colorName(table: Table, { rows, columns, shape }: Chart, { row, column }: Cell): string {
  return shape === "pie" && rows.length === 1 && columns.length > 1 ? table.columns[column] : table.names[row];
}

function cellsOf({ rows, columns }: Chart): readonly Cell[] {
  return columns.flatMap((column) => rows.map((row) => ({ row, column })));
}

/** Where a figure of the table stands in a chart with bars or lines. */
function plotted(table: Table, chart: Chart, { row, column }: Cell) {
  const { rows, columns } = chart;
  const along = alongColumns(chart);
  const groups = along ? columns.length : rows.length;
  const bars = along ? rows.length : 1;
  const room = (PLOT.right - PLOT.left) / groups;
  const width = Math.min(46, (room * 0.8) / bars);
  const middle = PLOT.left + ((along ? columns.indexOf(column) : rows.indexOf(row)) + 0.5) * room;
  const most = Math.max(...cellsOf(chart).map((cell) => table.values[cell.row][cell.column]));
  return {
    middle,
    width,
    left: middle + (along ? rows.indexOf(row) - bars / 2 : -0.5) * width,
    y: PLOT.bottom - (table.values[row][column] / most) * (PLOT.bottom - PLOT.top),
  };
}

/** The two edges of a slice, in turns from the top. */
function sliceOf(table: Table, chart: Chart, { row, column }: Cell): readonly [number, number] {
  const cells = cellsOf(chart);
  const figure = (cell: Cell) => table.values[cell.row][cell.column];
  const sum = cells.reduce((total, cell) => total + figure(cell), 0);
  const at = cells.findIndex((cell) => cell.row === row && cell.column === column);
  const from = cells.slice(0, at).reduce((total, cell) => total + figure(cell), 0);
  return [from / sum, (from + table.values[row][column]) / sum];
}

function onCircle(turn: number, radius: number): readonly [number, number] {
  const angle = turn * 2 * Math.PI;
  return [PIE.x + radius * Math.sin(angle), PIE.y - radius * Math.cos(angle)];
}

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

function Shapes({ table, chart }: { readonly table: Table; readonly chart: Chart }) {
  const cells = cellsOf(chart);
  const color = (cell: Cell) => COLORS[colorName(table, chart, cell)];
  const key = ({ row, column }: Cell) => `${row} ${column}`;
  if (chart.shape === "pie") {
    return cells.map((cell) => {
      const [from, to] = sliceOf(table, chart, cell);
      if (to - from === 1) return <circle key={key(cell)} cx={PIE.x} cy={PIE.y} r={PIE.r} fill={color(cell)} />;
      const [[x1, y1], [x2, y2]] = [onCircle(from, PIE.r), onCircle(to, PIE.r)];
      return (
        <path
          key={key(cell)}
          d={`M${PIE.x} ${PIE.y}L${x1} ${y1}A${PIE.r} ${PIE.r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${x2} ${y2}Z`}
          fill={color(cell)}
        />
      );
    });
  }
  if (chart.shape === "bar") {
    return cells.map((cell) => {
      const { left, width, y } = plotted(table, chart, cell);
      return <path key={key(cell)} d={`M${left} ${PLOT.bottom}V${y}h${width}V${PLOT.bottom}Z`} fill={color(cell)} />;
    });
  }
  // With months along the bottom every row has its own line; otherwise one line runs from name to name
  const lines = alongColumns(chart)
    ? chart.rows.map((row) => cells.filter((cell) => cell.row === row))
    : [cells];
  return lines.map((line) => {
    const stroke = lines.length > 1 || line.length === 1 ? color(line[0]) : "#0073A8";
    const points = line.map((cell) => plotted(table, chart, cell));
    return (
      <g key={key(line[0])}>
        <path d={`M${points.map(({ middle, y }) => `${middle} ${y}`).join("L")}`} fill="none" strokeWidth="6.5" />
        <path d={`M${points.map(({ middle, y }) => `${middle} ${y}`).join("L")}`} fill="none" stroke={stroke} strokeWidth="4" />
        {points.map(({ middle, y }) => (
          <circle key={middle} cx={middle} cy={y} r="4.5" fill={stroke} />
        ))}
      </g>
    );
  });
}

/** Names can be read, figures cannot: along the axis stand only grey smudges. */
function ChartPaper({ table, chart, bare = false }: { readonly table: Table; readonly chart: Chart; readonly bare?: boolean }) {
  const pie = chart.shape === "pie";
  const along = alongColumns(chart);
  const legend = bare || !(pie || along) ? [] : [...new Set(cellsOf(chart).map((cell) => colorName(table, chart, cell)))];
  const widths = legend.map((name) => name.length * 6.9 + 24);
  const start = (PAPER.width - widths.reduce((sum, width) => sum + width, 0)) / 2;
  const groups = along ? chart.columns.map((column) => table.columns[column]) : chart.rows.map((row) => table.names[row]);
  return (
    <>
      <path d={`M0 0H${PAPER.width}V${PAPER.height}H0Z`} fill="#FFFFFF" {...INK} />
      <g className="l31-names">
        {legend.map((name, i) => {
          const x = start + widths.slice(0, i).reduce((sum, width) => sum + width, 0);
          return (
            <g key={name}>
              <rect x={x + 4} y="13" width="11" height="11" fill={COLORS[name]} {...INK} />
              <text x={x + 19} y="23">
                {name}
              </text>
            </g>
          );
        })}
        {pie || bare
          ? null
          : groups.map((name, i) => (
              <text key={name} x={PLOT.left + ((i + 0.5) * (PLOT.right - PLOT.left)) / groups.length} y="171" textAnchor="middle">
                {name}
              </text>
            ))}
      </g>
      {pie ? null : (
        <g fill="none" strokeLinecap="round">
          {[0, 1, 2, 3].map((i) => {
            const y = PLOT.top + (i * (PLOT.bottom - PLOT.top)) / 4;
            return (
              <g key={i}>
                <path d={`M${PLOT.left} ${y}H${PLOT.right}`} stroke="#DCE5EE" strokeWidth="1.5" />
                <path d={`M10 ${y}h8`} stroke="#B8C6D6" strokeWidth="4" />
              </g>
            );
          })}
        </g>
      )}
      <g {...INK}>
        <Shapes table={table} chart={chart} />
        {pie ? null : <path d={`M${PLOT.left} ${PLOT.bottom}H${PLOT.right}`} strokeWidth="2" />}
      </g>
    </>
  );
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

/* ---------- People ---------- */

const PORTRAITS: Readonly<Record<string, ReactNode>> = {
  "Bu Kepala": (
    <>
      <path d="M6 60V50c0-9 10-14 24-14s24 5 24 14v10Z" fill="#0073A8" />
      <path d="M13 46C8 22 16 6 30 6s22 16 17 40c-10 7-24 7-34 0Z" fill="#FFC857" />
      <ellipse cx="30" cy="26" rx="10.5" ry="12.5" fill="#D9A679" />
    </>
  ),
  Penyapu: (
    <>
      <path d="M6 60V52c0-9 10-13 24-13s24 4 24 13v8Z" fill="#F59E0B" />
      <path d="M22 40v20M38 40v20" stroke="#FFF8E6" strokeWidth="4" />
      <path d="M25 34h10v8l-5 4-5-4Z" fill="#B9835A" />
      <ellipse cx="30" cy="25" rx="11" ry="12.5" fill="#B9835A" />
      <path d="M6 21C14 17 18 5 30 5s16 12 24 16c-14 5-34 5-48 0Z" fill="#F0C48A" />
    </>
  ),
  "Sopir truk": (
    <>
      <path d="M6 60V52c0-9 10-13 24-13s24 4 24 13v8Z" fill="#36B9A0" />
      <path d="M25 34h10v7l-5 5-5-5Z" fill="#F3D3B5" />
      <ellipse cx="30" cy="25" rx="11" ry="12.5" fill="#F3D3B5" />
      <path d="M18.5 20C18 9 23 6 30 6s12 3 11.5 14h10c0 4-6 4-10 3-8-2-15-2-23 0Z" fill="#E5484D" />
      <path d="M24 32c2-2 4-2 6-.6 2-1.4 4-1.4 6 .6" fill="none" strokeWidth="2.6" />
    </>
  ),
  Bendahara: (
    <>
      <path d="M12 40C6 12 18 5 30 5s24 7 18 35Z" fill="#4A3426" />
      <path d="M6 60V52c0-9 10-13 24-13s24 4 24 13v8Z" fill="#6758E8" />
      <path d="M25 34h10v7l-5 6-5-6Z" fill="#E9BE95" />
      <ellipse cx="30" cy="26" rx="10.5" ry="12.5" fill="#E9BE95" />
      <path d="M19 21c4-8 14-9 22-1-1-9-5-12-11-12s-11 4-11 13Z" fill="#4A3426" />
      <path d="M28.5 26a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM39.5 26a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM28.5 25.5h3" fill="none" />
    </>
  ),
};

function Portrait({ who }: { readonly who: string }) {
  return (
    <svg className="l31-portrait" viewBox="0 0 60 60" aria-hidden="true">
      <g {...INK}>{PORTRAITS[who]}</g>
      <g fill="#0E1A2B">
        <circle cx="25.5" cy="26" r="1.5" />
        <circle cx="34.5" cy="26" r="1.5" />
      </g>
    </svg>
  );
}

/* ---------- Things that go to a market ---------- */

const BIN_SHAPE = (
  <>
    <path d="M0 9v14l16 8V17Z" fill="#009FE3" />
    <path d="M36 7v14L16 31V17Z" fill="#0073A8" />
    <path d="M0 9 20 0l16 7-20 10Z" fill="#0E1A2B" />
    <path d="M4 9.2 20 2.4l11.5 4.9L16 14.6Z" fill="#4A5B70" stroke="none" />
  </>
);

/** A small heap of vegetables and paper that a bin can hold. */
const SOME_WASTE = <path d="M6 9.5c2-5 6-6 9-4 3-5 9-4 11 0 3-1 4 1 4 2L16 14Z" fill="#36B9A0" />;

const TRUCK_SHAPE = (
  <>
    <ellipse cx="15" cy="34" rx="4.6" ry="5.6" fill="#0E1A2B" />
    <ellipse cx="36" cy="43" rx="4.6" ry="5.6" fill="#0E1A2B" />
    <path d="M2 14 30 27v15L2 29Z" fill="#F59E0B" />
    <path d="M30 27 44 20v15L30 42Z" fill="#B45309" />
    <path d="M2 14 16 7l28 13-14 7Z" fill="#FFC857" />
    <path d="M33 25v17l11 5V30Z" fill="#FFFFFF" />
    <path d="M44 30v17l14-7V23Z" fill="#DCE5EE" />
    <path d="M33 25l14-7 11 5-14 7Z" fill="#EEF3F8" />
    <path d="M46.5 31 56 26v6l-9.5 5Z" fill="#BAE6FD" />
    <ellipse cx="50" cy="46" rx="4" ry="5" fill="#0E1A2B" />
  </>
);
const TRUCK_LOAD = <path d="M7 14c0-6 5-8 9-5 3-6 10-4 12 1 5-1 9 3 9 8l-8 5Z" fill="#36B9A0" />;

/** Curled up in what nobody needs here. */
const SLEEPING_CAT = (
  <>
    <path d="M7 9c0-6 5-9 11-9s11 3 11 8-5 6-11 6S7 13 7 9Z" fill="#F59E0B" />
    <path d="M8 6 7 0l5 2.5 5-2.5-.5 6.5c0 3-2 4.5-4.3 4.5S8 9 8 6Z" fill="#FFC857" />
    <path d="M9.6 6.2c.6.8 1.4.8 2 0M13 6.2c.6.8 1.4.8 2 0" fill="none" strokeWidth="1" />
    <path d="M28 8c4 1 4 5-1 5" fill="none" strokeWidth="2.6" />
  </>
);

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

const BAG = "M0 11C-1 5 3 2 6.5 2S14 5 13 11c-3 3-10 3-13 0ZM4.5 2.5 3 0h7L8.5 2.5";

/** What no longer fits: bags beside the bin, a banana peel, a fish bone and the flies. */
function Overflow() {
  return (
    <>
      <g className="l31-tumble">
        <path d={BAG} transform="translate(8 68)" fill="#4A5B70" />
        <path d={BAG} transform="translate(20 66)" fill="#7B8CA0" />
        <path d={BAG} transform="translate(14 60)" fill="#4A5B70" />
        <path d={BAG} transform="translate(-1 88)" fill="#7B8CA0" />
        <path d={BAG} transform="translate(36 92)" fill="#4A5B70" />
        <path d={BAG} transform="translate(24 101)" fill="#7B8CA0" />
        <path d="M8 108c3 0 5-2 6-5 2 3 5 4 8 3-2 4-11 6-14 2Z" fill="#FFC857" />
        <path d="M52 108h12M55 105v6M59 105v6M64 108l4-3v6Z" fill="#FFFFFF" />
      </g>
      <g className="l31-flies" fill="#0E1A2B" stroke="none">
        <circle cx="10" cy="56" r="1.6" />
        <circle cx="24" cy="50" r="1.6" />
        <circle cx="38" cy="60" r="1.6" />
        <circle cx="3" cy="74" r="1.6" />
      </g>
    </>
  );
}

const STAR = "M0-6 1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z";
function Sparkles({ places }: { readonly places: readonly string[] }) {
  return (
    <g className="l31-sparkles" fill="#FFC857">
      {places.map((place) => (
        <g key={place} transform={`translate(${place})`}>
          <path d={STAR} />
        </g>
      ))}
    </g>
  );
}

type Guest = "bin" | "truck";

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
  const color = COLORS[name];
  const state = needed ? (guest ? "bersih" : "sampah meluber") : guest ? `${guest === "bin" ? "bak baru" : "truk"} menganggur` : "seperti biasa";
  return (
    <li className={needed !== (guest !== null) ? "l31-here" : ""}>
      <svg viewBox="-3 0 122 124" role="img" aria-label={`Pasar ${name}: ${state}`}>
        <g {...INK}>
          <path d="M0 88 58 60l58 28-58 28Z" fill={needed && guest ? "#BFE9DE" : "#DCE5EE"} />
          <path d="M24 56 58 40l34 16-34 16Z" fill="#FFF8E6" />
          <path d="M24 56v13l34 16V72Z" fill="#F0C48A" />
          <path d="M92 56v13L58 85V72Z" fill="#D9A05B" />
          <circle cx="42" cy="58" r="4" fill="#E5484D" />
          <circle cx="50" cy="61" r="4" fill="#E5484D" />
          <circle cx="58" cy="64" r="4" fill="#F59E0B" />
          <circle cx="68" cy="60" r="4" fill="#36B9A0" />
          <circle cx="76" cy="57" r="4" fill="#36B9A0" />
          <path d="M24 56V28M58 72V44M92 56V28" strokeWidth="2.6" />
          <path d="M18 26 58 7l40 19-40 19Z" fill={color} />
          <path d="M31.3 19.7 71.3 38.7 84.7 32.3 44.7 13.3Z" fill="#FFFFFF" />
          <path d="M18 26v8l40 19v-8Z" fill="#FFFFFF" />
          <path d="M18 26l10 4.75v8L18 34ZM38 35.5l10 4.75v8l-10-4.75Z" fill={color} />
          <path d="M98 26v8L58 53v-8Z" fill={color} />
          <path d="M88 30.75l-10 4.75v8l10-4.75ZM68 40.25 58 45v8l10-4.75Z" fill="#FFFFFF" />
          <g transform="translate(5 78)">
            {BIN_SHAPE}
            {SOME_WASTE}
          </g>
          {needed && !guest ? <Overflow /> : null}
          {guest ? (
            <g className="l31-arrive">
              <g transform={guest === "bin" ? "translate(66 84)" : "translate(56 72)"}>
                {guest === "bin" ? BIN_SHAPE : TRUCK_SHAPE}
                {needed ? (guest === "bin" ? SOME_WASTE : TRUCK_LOAD) : null}
                {!needed && guest === "bin" ? <g transform="translate(0 -3)">{SLEEPING_CAT}</g> : null}
              </g>
            </g>
          ) : null}
          {needed && guest ? <Sparkles places={["12 60", "104 58", "56 108"]} /> : null}
        </g>
        {!needed && guest ? <Snore x={guest === "bin" ? 98 : 102} y={76} /> : null}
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
  reading: { act, eye },
  waiting,
}: {
  readonly table: Table;
  readonly chart: Chart;
  readonly reading: Reading;
  /** What stays beside her when she does not know where to send it. */
  readonly waiting: Guest | null;
}) {
  const words = thought(table, chart, act);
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
          d={`M54 214 ${place.x + 8} ${place.y + 10 + place.r}`}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.6"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
      ) : null}
      <g {...INK}>
        <path d="M16 276c-2-26 10-34 32-34s34 8 32 34Z" fill="#0073A8" />
        <path d="M29 250c-5-22 3-37 19-37s24 15 19 37c-10 7-28 7-38 0Z" fill="#FFC857" />
        <path d="M48 226c-6 8-9 16-9 26M52 226c5 7 7 14 8 24" fill="none" />
        <path d="M8 260h80v18H8Z" fill="#F0C48A" />
        <path d="M18 260v18M78 260v18" />
      </g>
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
        <g transform="translate(276 226) scale(1.25)">
          <g {...INK}>
            {waiting === "bin" ? BIN_SHAPE : TRUCK_SHAPE}
            {waiting === "bin" ? <g transform="translate(0 -3)">{SLEEPING_CAT}</g> : null}
          </g>
          <Snore x={waiting === "bin" ? 30 : 46} y={waiting === "bin" ? -4 : 10} />
        </g>
      ) : null}
    </svg>
  );
}

/* ---------- The compost house ---------- */

/** One bay is a tenth of all waste. */
const BAYS = 10;
const BAY = 33;

const HEAP = "M2 0c0-7 4-10 8-9 1-6 9-6 11-1 5-1 8 4 7 10-7 4-19 4-26 0Z";

function CompostHouse({ table, share }: { readonly table: Table; readonly share: number }) {
  const [bays, needed] = [Math.round(share * BAYS), Math.round(realShare(table) * BAYS)];
  const inside = Math.min(bays, needed);
  const all = table.values[table.names.indexOf(TOTAL)][0];
  const each = (count: number, draw: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => draw(i));
  return (
    <div className="l31-house">
      <svg
        viewBox="0 0 360 124"
        role="img"
        aria-label={`Rumah kompos dengan ${bays} petak, sayurnya perlu ${needed} petak`}
      >
        <g {...INK}>
          <path d="M2 104 18 84h340l-16 32H2Z" fill="#BFE9DE" />
          {bays > 0 ? (
            <g className="l31-arrive">
              <path d={`M14 46h${bays * BAY}v52H14Z`} fill="#F0C48A" />
              <path d={`M4 50 22 24h${bays * BAY}l-8 26Z`} fill="#0073A8" />
              <path d={`M4 50h${bays * BAY + 10}v6H4Z`} fill="#009FE3" />
              {each(bays + 1, (i) => (
                <path key={i} d={`M${14 + i * BAY} 56v44`} strokeWidth="3.4" />
              ))}
            </g>
          ) : null}
          {each(needed, (i) => (
            <g key={i} transform={`translate(${15.5 + i * BAY + (i < inside ? 0 : 6)} ${i < inside ? 98 : 106})`}>
              <g className="l31-heap" style={{ animationDelay: `${300 + i * 60}ms` }}>
                <path d={HEAP} fill="#36B9A0" />
                <path d="M8-4c3-3 6-3 8 0M17-6c2-2 4-2 6 1" fill="none" />
                <circle cx="12" cy="-1" r="2.8" fill="#E5484D" />
              </g>
            </g>
          ))}
          {/* Empty bays belong to the spider, and the first one to the cat */}
          {each(bays - inside, (i) => (
            <g key={i} transform={`translate(${14 + (inside + i) * BAY} 56)`}>
              <path d="M2 0c1 8 6 13 14 14M2 7c4 0 8-3 9-7M2 0l10 10" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
              {i === 0 ? <g transform="translate(0 31)">{SLEEPING_CAT}</g> : null}
            </g>
          ))}
          {/* The goat takes what lies outside */}
          {bays < needed ? (
            <g transform={`translate(${Math.min(306, 24 + needed * BAY)} 68)`}>
              <g className="l31-goat">
                <path d="M16 26v14M22 27v13M36 27v13M42 26v14" strokeWidth="3" />
                <path d="M12 14c6-4 26-4 32 0 3 5 2 11-2 14H16c-4-3-6-9-4-14Z" fill="#FFFFFF" />
                <path d="M44 14l5-4" strokeWidth="3" />
                <path d="M16 18C10 20 4 20 0 17l1-6 9-6c5 0 8 3 8 7Z" fill="#FFFFFF" />
                <path d="M10 5c0-4 3-6 6-5M14 6c1-3 4-4 6-3" fill="none" strokeWidth="2.4" />
                <path d="M2 18l-1 6 4-5" fill="#DCE5EE" />
                <circle cx="7" cy="11" r="1.2" fill="#0E1A2B" />
                <path d="M0 14c-4-1-6 1-8 4 3 1 6 0 8-2" fill="#36B9A0" />
              </g>
            </g>
          ) : null}
          {bays === needed ? (
            <>
              <g transform={`translate(${34 + bays * BAY} 76)`}>
                <path d="M4 22h22l-4 16H8Z" fill="#D9A05B" />
                <path d="M15 22V4M15 14C8 14 4 10 4 4c7 0 11 4 11 10ZM15 10c0-6 4-10 11-10 0 6-4 10-11 10Z" fill="#36B9A0" />
              </g>
              <Sparkles places={["12 34", `${30 + bays * BAY} 40`, `${76 + bays * BAY} 70`]} />
            </>
          ) : null}
        </g>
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
        <Portrait who={errand.who} />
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

function ErrandArt({ errand, reading: { right, act } }: { readonly errand: Errand; readonly reading: Reading }) {
  return (
    <svg className="l31-errand-art" viewBox="0 0 84 72" aria-hidden="true">
      <g {...INK}>
        <path d="M2 52 42 33l40 19-40 19Z" fill={right ? "#BFE9DE" : "#DCE5EE"} />
        {errand.question === "fullest" ? (
          <>
            <path d="M26 56V36a8 8 0 0 1 16 0v20Z" fill="#F59E0B" />
            <circle cx="34" cy="21" r="6.5" fill="#B9835A" />
            <path d="M22 18c6-2 7-9 12-9s6 7 12 9c-7 3-17 3-24 0Z" fill="#F0C48A" />
            <path d="M40 38 58 54" strokeWidth="3" />
            <path d="M55 51l7 0 6 9-14 1Z" fill="#FFC857" />
          </>
        ) : null}
        {errand.question === "rising" ? (
          <g transform="translate(12 14)">
            {TRUCK_SHAPE}
            {right ? TRUCK_LOAD : null}
          </g>
        ) : null}
        {errand.question === "split"
          ? (right ? [4, 3, 5] : [0, 9, 0]).map((coins, stack) =>
              Array.from({ length: coins }, (_, i) => (
                <ellipse
                  key={`${stack} ${i}`}
                  cx={22 + stack * 20}
                  cy={56 - i * 4.5}
                  rx="8.5"
                  ry="4.2"
                  fill={right ? COLORS[MARKETS[stack]] : "#FFC857"}
                />
              ))
            )
          : null}
        {right ? <Sparkles places={["10 20", "74 24"]} /> : null}
        {act.kind === "search" ? (
          <>
            <path d="M68 58V24" strokeWidth="3" />
            <path d="M54 6h28v19H54Z" fill="#FFFFFF" />
          </>
        ) : null}
      </g>
      {act.kind === "search" ? (
        <text x="68" y="21" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0E1A2B">
          ?
        </text>
      ) : null}
      {!right && act.kind !== "search" ? <Snore x={64} y={24} /> : null}
    </svg>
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

/** The same three markets, three questions. */
function SummaryArt() {
  const table = peopleTable(0);
  const names = ["membandingkan", "berubah", "bagian dari semua"];
  return (
    <svg
      className="l31-summary-art"
      viewBox="0 0 440 142"
      role="img"
      aria-label="Grafik batang untuk membandingkan, garis untuk yang berubah dari waktu ke waktu, lingkaran untuk bagian dari semuanya."
    >
      {PEOPLE.map((errand, i) => (
        <g key={errand.who} transform={`translate(${4 + i * 146} 6)`}>
          <g transform="scale(.407)">
            <ChartPaper table={table} chart={fittingChart(table, errand)} bare />
          </g>
          <text x="70" y="98" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0E1A2B">
            {SHAPE_NAMES[SHAPES[i]]}
          </text>
          <text x="70" y="118" textAnchor="middle" fontSize="13" fill="#4A5B70">
            {names[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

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
          conceptTitle="Jenis Grafik"
          visual={<SummaryArt />}
          ruleText="Batang untuk membandingkan, garis untuk perubahan dari waktu ke waktu, lingkaran untuk bagian dari satu keseluruhan. Masukkan hanya yang ditanyakan."
          conceptNote="Sebelum membuat grafik, baca dulu pertanyaannya. Periksa juga apakah baris Jumlah ikut diblok, karena isinya sudah semua baris lain."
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
