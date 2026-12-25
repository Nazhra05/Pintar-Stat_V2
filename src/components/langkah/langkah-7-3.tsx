"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { DatakuNotice } from "@/components/langkah/ila/dataku-notice";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { useDataku, useHasDataku } from "@/domain/learning/dataku-store";
import {
  FILES,
  FORMATS,
  FORMAT_NAMES,
  LESSON_73_TOTAL_STEPS,
  NO_PARCELS,
  OWN_CHECKS,
  UNTOUCHED,
  isAnswered,
  printSheet,
  receiverCaseOf,
  receiverResults,
  receiversMissed,
  recordAnswers,
  sheetCaseOf,
  sheetOutcome,
  shirtOrderOf,
  toggled,
  type FileKind,
  type Format,
  type MachineArt,
  type MarkId,
  type Outcome,
  type OwnAnswers,
  type Parcels,
  type Player,
  type ReceiverCase,
  type ReceiverResult,
  type SheetCase,
  type SheetWork,
  type ShirtOrder,
} from "@/domain/learning/kelas-7-3";
import "./langkah-7-3.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** With a label it is a picture that says something, without one it stands beside its own words. */
function Art({
  box,
  className = "",
  label,
  children,
}: {
  readonly box: string;
  readonly className?: string;
  readonly label?: string;
  readonly children: ReactNode;
}) {
  return (
    <svg
      className={`l73-art ${className}`}
      viewBox={box}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g {...INK}>{children}</g>
    </svg>
  );
}

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/* ---------- What a file looks like, on the screen and on a shirt ---------- */

/** The five players as a table, `step` from line to line. */
function PlayerList({
  players,
  x,
  y,
  width,
  step,
}: {
  readonly players: readonly Player[];
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly step: number;
}) {
  const lines = [["Nama", "Nomor"], ...players.map(({ name, number }) => [name, String(number)])];
  return (
    <>
      <path d={`M${x} ${y}h${width}v${step * 6}h${-width}Z`} fill="#FFFFFF" strokeWidth=".5" />
      <path d={`M${x} ${y}h${width}v${step}h${-width}Z`} fill="#BAE6FD" strokeWidth=".5" />
      <path
        d={`${players.map((_, i) => `M${x} ${y + step * (i + 1)}h${width}`).join("")}M${x + width * 0.57} ${y}v${step * 6}`}
        fill="none"
        strokeWidth=".4"
      />
      <g stroke="none" fill="#0E1A2B" fontSize={step * 0.68}>
        {lines.map(([name, number], i) => (
          <g key={name} fontWeight={i === 0 ? 700 : 500}>
            <text x={x + 1.4} y={y + step * (i + 0.76)}>
              {name}
            </text>
            <text x={x + width * 0.57 + 1.4} y={y + step * (i + 0.76)}>
              {number}
            </text>
          </g>
        ))}
      </g>
    </>
  );
}

/** Everything on a page of 60 by 72, as the machine sees it. */
function Page({ kind, players }: { readonly kind: FileKind; readonly players: readonly Player[] }) {
  const list = (x: number, y: number, width: number, step: number) => (
    <PlayerList players={players} x={x} y={y} width={width} step={step} />
  );
  const page = (fill: string) => <path d="M.5.5h59v71H.5Z" fill={fill} />;
  switch (kind) {
    case "photo":
      return (
        <>
          {page("#B07B45")}
          <path d="M0 16h60M0 36h60M0 56h60" stroke="#7A5024" strokeWidth=".8" />
          <g transform="rotate(-7 30 36)">
            <path d="M7 6h44v58H7Z" fill="#FFF8E6" />
            {list(11, 13, 36, 7)}
          </g>
          <g transform="rotate(-38 52 64)">
            <path d="M43 86V60c0-11 17-11 17 0v26Z" fill="#D9A679" />
            <path d="M46.5 63v-4c0-6 10-6 10 0v4Z" fill="#FFE3D6" />
          </g>
        </>
      );
    case "scan":
      return (
        <>
          {page("#F1EEE4")}
          <circle cx="10" cy="9" r="4.6" fill="#FFC857" />
          <path d="M19 6h34M19 10h26M5 16h50" strokeWidth="1.6" />
          {list(8, 20, 44, 5.6)}
          <path d="M9 64c3-8 6-5 5 0s5-6 7-2 5-5 9-1" fill="none" strokeWidth="1.3" />
          <circle cx="44" cy="60" r="9" fill="#6758E8" fillOpacity=".16" stroke="#6758E8" strokeWidth="1.6" />
          <path d="m44 54 1.8 3.8 4.2.4-3.2 2.8 1 4.2-3.8-2.2-3.8 2.2 1-4.2-3.2-2.8 4.2-.4Z" fill="#6758E8" stroke="none" />
        </>
      );
    case "pdf":
      return (
        <>
          {page("#FFFFFF")}
          <path d="M.5.5h59v13H.5Z" fill="#0073A8" />
          <text x="30" y="9.4" textAnchor="middle" fontSize="6.4" fontWeight="700" fill="#FFFFFF" stroke="none">
            DAFTAR KAUS
          </text>
          {list(7, 19, 46, 7.4)}
          <path d="M22 68h16" stroke="#7B8CA0" />
        </>
      );
    case "screenshot":
      return (
        <>
          {page("#0F766E")}
          <text x="4" y="7.4" fontSize="5.2" fontWeight="700" fill="#FFFFFF" stroke="none">
            10.41
          </text>
          <path d="M45 3h10v5H45Z" fill="none" stroke="#FFFFFF" strokeWidth=".9" />
          <path d="M46 4h2v3h-2Z" fill="#FF7970" stroke="none" />
          <path d="M.5 11h59v50H.5Z" fill="#E6FAF5" />
          <path d="M5 14h50v44H9l-4 3Z" fill="#FFFFFF" />
          {list(9, 17, 42, 6.4)}
          <path d="M5 64h42v5H5Z" fill="#FFFFFF" />
          <circle cx="53" cy="66.5" r="3" fill="#FFC857" />
        </>
      );
    case "word":
      return (
        <>
          {page("#FFFFFF")}
          <path d="M7 7h22M7 12h46M7 16h40" stroke="#7B8CA0" strokeWidth="1.5" />
          <path d="M12 21h36v31H12Z" fill="#DCE5EE" strokeDasharray="2 1.6" />
          {list(16, 24, 28, 4.2)}
          <path d="M10.5 19.5h3v3h-3ZM46.5 19.5h3v3h-3ZM10.5 50.5h3v3h-3ZM46.5 50.5h3v3h-3Z" fill="#009FE3" strokeWidth=".7" />
          <path d="M7 58h46M7 62h34M7 67h18" stroke="#7B8CA0" strokeWidth="1.5" />
        </>
      );
    case "poster":
      return (
        <>
          {page("#FF7970")}
          <path d="m18 3 4 8 9 1-6.5 6 1.7 9L18 22.5 9.8 27l1.7-9L5 12l9-1Z" fill="#FFC857" />
          <circle cx="44" cy="15" r="10" fill="#FFFFFF" />
          <path d="m44 10 4.6 3.4-1.7 5.4h-5.8l-1.7-5.4Z" fill="#0E1A2B" />
          {list(9, 30, 42, 6.4)}
        </>
      );
    case "csv":
      return (
        <>
          {page("#FFFFFF")}
          <g stroke="none" fill="#0E1A2B" fontSize="5.6" fontFamily="ui-monospace, Consolas, monospace">
            {["nama,nomor", ...players.map(({ name, number }) => `${name},${number}`)].map((line, i) => (
              <text key={line} x="4" y={9 + i * 7.6}>
                {line}
              </text>
            ))}
          </g>
        </>
      );
  }
}

/* ---------- Shirts on a line ---------- */

const SHORT_SLEEVES = "M34 12 16 18 4 37l14 8 7-7v46h46V38l7 7 14-8-12-19-18-6c-5 6-23 6-28 0Z";
const LONG_SLEEVES = "M34 12 16 18 5 72l13 3 8-31v40h44V44l8 31 13-3-11-54-18-6c-5 6-23 6-28 0Z";

/** Words that do not fit beside each other on a back. */
function wrapped(text: string): readonly string[] {
  return text.split(" ").reduce<string[]>((lines, word) => {
    const last = lines.at(-1);
    return last !== undefined && `${last} ${word}`.length <= 11 ? [...lines.slice(0, -1), `${last} ${word}`] : [...lines, word];
  }, []);
}

interface ShirtLook {
  readonly color: string;
  readonly long?: boolean;
  readonly size?: number;
  readonly band?: boolean;
}

function HangingShirt({ label, look, children }: { readonly label: string; readonly look: ShirtLook; readonly children: ReactNode }) {
  const { color, long = false, size = 1, band = false } = look;
  const cut = long ? LONG_SLEEVES : SHORT_SLEEVES;
  return (
    <Art box="0 0 96 92" label={label}>
      <path d="M-20 11h136" stroke="#7B8CA0" />
      <g transform={`translate(${48 - 48 * size} ${11 - 11 * size}) scale(${size})`}>
        <path d={cut} fill="#0E1A2B" transform="translate(3 2.5)" />
        <path d={cut} fill={color} />
        {band ? <path d="m9 28 14 8-4 7-14-8Z" fill="#FFC857" /> : null}
        {children}
      </g>
      <path d="M29 7h4v11h-4ZM63 7h4v11h-4Z" fill="#F0C48A" />
    </Art>
  );
}

function BackPrint({ name, number }: { readonly name: string; readonly number: string }) {
  const lines = wrapped(name);
  const plain = name.length <= 7;
  return (
    <g stroke="none" fill="#FFFFFF" fontWeight="700" textAnchor="middle">
      {lines.map((line, i) => (
        <text key={line} x="48" y={(plain ? 40 : 34) + i * 8} fontSize={plain ? 11 : 6.8}>
          {line}
        </text>
      ))}
      <text x="48" y="74" fontSize={number.length > 2 ? 12 : plain ? 28 : 20}>
        {number}
      </text>
    </g>
  );
}

const TEAM_COLORS = ["#4C3EC4", "#0F766E", "#C23B32", "#005A85"];

/** The five shirts that come out of the machine for one file. */
function PrintedOrder({ order, kind, color }: { readonly order: ShirtOrder; readonly kind: FileKind; readonly color: string }) {
  const { players } = order;
  const readable = FILES[kind].printed === null;
  return (
    <ul className="l73-line l73-line--five">
      {players.map(({ name, number }, i) => (
        <li key={name} className="l73-arrives" style={{ animationDelay: `${120 + i * 90}ms` }}>
          <HangingShirt label={readable ? `Kaus ${name} nomor ${number}` : `Kaus bergambar ${FILES[kind].name}`} look={{ color }}>
            {readable ? (
              <BackPrint name={name} number={String(number)} />
            ) : (
              <svg x="29" y="28" width="38" height="50" viewBox="0 0 60 72" preserveAspectRatio="none">
                <Page kind={kind} players={players} />
              </svg>
            )}
          </HangingShirt>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Screen 1 ---------- */

const MACHINE = (
  <>
    <path d="M20 46h112v58H20Z" fill="#36B9A0" />
    <path d="M20 46 44 28h112l-24 18Z" fill="#BFE9DE" />
    <path d="m132 46 24-18v58l-24 18Z" fill="#0F766E" />
    <path d="M62 38h52" strokeWidth="4" />
    <path d="M70 36V8h38v28Z" fill="#FFFFFF" />
    <path d="M76 15h26M76 21h26M76 27h18" stroke="#7B8CA0" />
    <path d="M32 60h54v34H32Z" fill="#0E1A2B" />
    <path d="m50 62-9 5-4 9 7 4 3-3v23h24V77l3 3 7-4-4-9-9-5c-3 3-15 3-18 0Z" fill="#FFC857" />
    <circle cx="100" cy="66" r="6" fill="#FF7970" />
    <circle cx="118" cy="66" r="6" fill="#FFFFFF" />
    <path d="M96 82h26M96 90h26" />
  </>
);

function targetAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l73-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-target]"), info);
}

/** Tap it or drag it onto the machine. Once it lies there, a tap takes it back. */
function FileTile({
  kind,
  players,
  loaded,
  onMove,
  onHover,
}: {
  readonly kind: FileKind;
  readonly players: readonly Player[];
  readonly loaded: boolean;
  readonly onMove: (loaded: boolean) => void;
  readonly onHover: (over: boolean) => void;
}) {
  const dragged = useRef(false);
  const { name, file } = FILES[kind];
  return (
    <motion.button
      type="button"
      className="l73-tile"
      aria-label={loaded ? `Ambil kembali: ${name}` : `Masukkan ke mesin: ${name}`}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.04, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(targetAt(event, info) !== null)}
      onDragEnd={(event, info) => {
        onHover(false);
        onMove(targetAt(event, info) !== null);
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onMove(!loaded);
      }}
    >
      <Art box="0 0 60 72">
        <Page kind={kind} players={players} />
      </Art>
      <span>
        <strong>{name}</strong>
        {file}
      </span>
    </motion.button>
  );
}

function OrderScene({
  order,
  chosen,
  onChoose,
}: {
  readonly order: ShirtOrder;
  readonly chosen: FileKind | null;
  readonly onChoose: (kind: FileKind | null) => void;
}) {
  const [open, setOpen] = useState<FileKind | null>(null);
  const [over, setOver] = useState(false);
  const { team, players, files } = order;
  const tile = (kind: FileKind) => (
    <FileTile
      key={kind}
      kind={kind}
      players={players}
      loaded={chosen === kind}
      onHover={setOver}
      onMove={(loaded) => {
        if (loaded) onChoose(kind);
        else if (chosen === kind) onChoose(null);
      }}
    />
  );
  return (
    <>
      <div className={`l73-machine ${over ? "l73-over" : ""}`} data-target="">
        <Art box="14 2 148 108">{MACHINE}</Art>
        <div className={`l73-tray ${chosen ? "l73-tray--full" : ""}`} role="group" aria-label="Berkas di mesin">
          {chosen ? tile(chosen) : null}
        </div>
      </div>
      <p className="l73-words">Kaus untuk tim futsal {team}. Keempat berkas ini isinya sama: nama dan nomor lima pemain.</p>
      <ul className="l73-files" aria-label="Berkas yang ada">
        {files.map((kind) => (
          <li key={kind}>
            <div className="l73-slot">{chosen === kind ? null : tile(kind)}</div>
            <button
              type="button"
              className="l73-button"
              aria-label={`Lihat isi ${FILES[kind].name}`}
              aria-expanded={open === kind}
              onClick={() => setOpen(open === kind ? null : kind)}
            >
              {open === kind ? "Tutup" : "Lihat"}
            </button>
            {open === kind ? (
              <div className="l73-page">
                <Art box="0 0 60 72" label={`Isi ${FILES[kind].name}`}>
                  <Page kind={kind} players={players} />
                </Art>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Screen 2 ---------- */

const LOOKS: Readonly<Record<MarkId, (special: boolean) => ShirtLook>> = {
  sleeve: (special) => ({ color: "#4C3EC4", long: special }),
  size: (special) => ({ color: "#0F766E", size: special ? 1 : 0.78 }),
  band: (special) => ({ color: "#005A85", band: special }),
  color: (special) => ({ color: special ? "#C23B32" : "#0073A8" }),
};

function PrintedSheet({ current, work }: { readonly current: SheetCase; readonly work: SheetWork }) {
  const { mark } = current;
  const { shirts, swallowed, thrown } = printSheet(current, work);
  const without = [...(swallowed ? [swallowed] : []), ...thrown];
  return (
    <ul className="l73-line" aria-label="Kaus yang tercetak">
      {shirts.map(({ kind, name, number, special, odd }, i) => (
        <li key={name} className={`l73-arrives ${odd ? "l73-here" : ""}`} style={{ animationDelay: `${100 + i * 70}ms` }}>
          <HangingShirt
            label={[
              `Kaus ${name}${number ? ` nomor ${number}` : ""}`,
              ...(kind === "player" ? [`${mark.column.toLowerCase()} ${special ? mark.marked : mark.plain}`] : []),
            ].join(", ")}
            look={LOOKS[mark.id](special)}
          >
            <BackPrint name={name} number={number} />
          </HangingShirt>
        </li>
      ))}
      {without.map((name) => (
        <li key={name} className="l73-here">
          <Art box="0 0 96 92" label={`Tidak ada kaus untuk ${name}`}>
            <path d="M-20 11h136" stroke="#7B8CA0" />
            <path d={SHORT_SLEEVES} fill="none" stroke="#7B8CA0" strokeDasharray="4 4" />
            <path d="M48 24v-8c5 0 5-8 0-8M48 24 26 36h44Z" fill="none" strokeWidth="2" />
            <text x="48" y="60" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0E1A2B" stroke="none">
              {name}
            </text>
          </Art>
        </li>
      ))}
    </ul>
  );
}

const CROSS = <path d="m7 7 10 10M17 7 7 17" strokeWidth="2.4" />;
const BACK = <path d="M8 5 4 9.5 8 14M4 9.5h10a5 5 0 0 1 0 10H9" fill="none" strokeWidth="2.2" />;

function SheetScene({
  current,
  work,
  sent,
  onChange,
}: {
  readonly current: SheetCase;
  readonly work: SheetWork;
  readonly sent: boolean;
  readonly onChange: (work: SheetWork) => void;
}) {
  const { mark, rows } = current;
  const { removed, column } = work;
  return (
    <>
      <div className="l73-paper">
        <p className="l73-note">{mark.note}</p>
        <table className={`l73-sheet l73-sheet--${mark.id}`}>
          <tbody>
            {rows.map(({ kind, name, number, marked }, at) => {
              const gone = removed.includes(at);
              const wide = kind !== "header" && number === null;
              const Cell = kind === "header" ? "th" : "td";
              return (
                <tr key={name} className={`l73-row--${kind} ${gone ? "l73-gone" : ""}`}>
                  <td className="l73-count">{at + 1}</td>
                  <Cell className={marked ? "l73-marked" : ""} colSpan={wide ? (column ? 3 : 2) : 1}>
                    {name}
                    {marked ? <span className="ila-sr-only">, berwarna {mark.highlight}</span> : null}
                  </Cell>
                  {wide ? null : <Cell>{kind === "header" ? "Nomor" : number}</Cell>}
                  {column && !wide ? (
                    <Cell>
                      {kind === "header" ? mark.column : null}
                      {kind === "player" ? (
                        <button
                          type="button"
                          className="l73-value"
                          aria-label={`${mark.column} ${name}: ${column.includes(at) ? mark.marked : mark.plain}`}
                          disabled={sent || gone}
                          onClick={() => onChange({ ...work, column: toggled(column, at) })}
                        >
                          {column.includes(at) ? mark.marked : mark.plain}
                        </button>
                      ) : null}
                    </Cell>
                  ) : null}
                  <td className="l73-action">
                    <button
                      type="button"
                      aria-label={gone ? `Kembalikan baris ${name}` : `Buang baris ${name}`}
                      disabled={sent}
                      onClick={() => onChange({ ...work, removed: toggled(removed, at) })}
                    >
                      <Art box="0 0 24 24">{gone ? BACK : CROSS}</Art>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        className="l73-button l73-button--column"
        disabled={sent}
        onClick={() => onChange({ ...work, column: column ? null : [] })}
      >
        {column ? `Buang kolom ${mark.column}` : "Tambah kolom"}
      </button>
    </>
  );
}

/* ---------- Screen 3 ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];
const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

/** Stands with the feet on (x, y). The name decides the looks, so the same person always looks the same. */
function Person({ who, x, y, size }: { readonly who: string; readonly x: number; readonly y: number; readonly size: number }) {
  const seed = [...who].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const woman = /^(Bu|Ibu|Nek|Grup)/.test(who);
  const old = who.startsWith("Nek");
  const covered = woman && seed % 4 !== 0;
  const hair = old ? "#DCE5EE" : "#2B2118";
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {woman && !covered ? <path d="M-6-10v-12a6 6 0 0 1 12 0v12Z" fill={hair} /> : null}
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {woman && !covered ? <path d="M-4.7-20.5c0-7 9.4-7 9.4 0-3-.6-5-1.8-6-3-1 1.4-2 2.2-3.4 3Z" fill={hair} /> : null}
      {!woman && seed % 3 === 0 ? <path d="M-4.7-21.5v-4.4c3-1.5 6.4-1.5 9.4 0v4.4c-3-1.2-6.4-1.2-9.4 0Z" fill="#0E1A2B" /> : null}
      {!woman && seed % 3 !== 0 ? <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={hair} /> : null}
    </g>
  );
}

/** Each about 32 wide, on a place of 40 by 44. */
const MACHINES: Readonly<Record<MachineArt, ReactNode>> = {
  monitor: (
    <>
      <path d="M13 40h14l-3-7h-8Z" fill="#7B8CA0" />
      <path d="M3 8h31v25H3Z" fill="#4A5B70" />
      <path d="m34 8 4-3v25l-4 3Z" fill="#0E1A2B" />
      <path d="M6 11h25v19H6Z" fill="#BAE6FD" />
      <path d="M6 11h25v5H6ZM10 21h17M10 25h11" fill="#009FE3" />
    </>
  ),
  phone: (
    <>
      <path d="M9 4h19v36H9Z" fill="#4A5B70" />
      <path d="m28 4 4-2v35l-4 3Z" fill="#0E1A2B" />
      <path d="M12 8h13v25H12Z" fill="#E6FAF5" />
      <path d="M14 11h9v6h-9ZM14 20h9v6h-9Z" fill="#36B9A0" />
      <path d="M17 36.5h3" stroke="#FFFFFF" />
    </>
  ),
  scale: (
    <>
      <path d="M5 40h30l-4-16H9Z" fill="#009FE3" />
      <path d="M13 29h14v7H13Z" fill="#E6FAF5" />
      <path d="M20 24v-6" strokeWidth="3" />
      <path d="M4 14h32l-4 5H8Z" fill="#DCE5EE" />
      <path d="M12 14c0-8 6-9 7-3 2-6 9-4 8 3Z" fill="#36B9A0" />
    </>
  ),
  bell: (
    <>
      <path d="M6 5h28v34H6Z" fill="#F0C48A" />
      <path d="M11 29c3-3 1-15 9-15s6 12 9 15Z" fill="#FFC857" />
      <circle cx="20" cy="31.5" r="2.6" fill="#F59E0B" />
      <path d="M20 14v-3M10 12c-2 2-3 5-3 7M30 12c2 2 3 5 3 7" fill="none" strokeWidth="1.8" />
    </>
  ),
  map: (
    <>
      <path d="m3 12 11-4 12 4 11-4v26l-11 4-12-4-11 4Z" fill="#BFE9DE" />
      <path d="M14 8v26M26 12v26" />
      <path d="M8 31c5-9 11 0 15-7s3-6 9-7" fill="none" stroke="#C23B32" strokeWidth="2" strokeDasharray="3 2.5" />
      <circle cx="32" cy="16" r="2.8" fill="#FF7970" />
    </>
  ),
  robot: (
    <>
      <path d="M20 9V4" strokeWidth="2" />
      <circle cx="20" cy="4" r="2.2" fill="#FF7970" />
      <path d="M8 9h24v17H8Z" fill="#8F83F2" />
      <circle cx="15" cy="16" r="2.8" fill="#FFFFFF" />
      <circle cx="25" cy="16" r="2.8" fill="#FFFFFF" />
      <path d="M15 22h10" strokeWidth="1.8" />
      <path d="M12 28h16v12H12ZM12 31H6M28 31h6" fill="#C7C0FA" strokeWidth="1.8" />
    </>
  ),
  speaker: (
    <>
      <path d="M20 22v18" strokeWidth="3" />
      <path d="M6 14h8v10H6Z" fill="#7B8CA0" />
      <path d="M14 14 30 5v28l-16-9Z" fill="#FFC857" />
      <path d="M33 13c3 3 3 9 0 12M12 40h16" fill="none" strokeWidth="1.8" />
    </>
  ),
  printer: (
    <>
      <path d="M11 4h18v14H11Z" fill="#FFFFFF" />
      <path d="M4 17h32v15H4Z" fill="#36B9A0" />
      <path d="M10 27h20v13H10Z" fill="#FFFFFF" />
      <text x="20" y="37.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0E1A2B" stroke="none">
        17
      </text>
      <circle cx="31" cy="21.5" r="1.6" fill="#FFC857" />
    </>
  ),
};

/** The receiver on a place of 40 by 44. */
function ReceiverArt({ who, machine }: { readonly who: string; readonly machine: MachineArt | null }) {
  if (machine) return MACHINES[machine];
  if (/^(Grup|Ibu-ibu)/.test(who)) {
    return (
      <>
        <Person who={`${who} a`} x={12} y={41} size={1.15} />
        <Person who={`${who} b`} x={28} y={43} size={1.25} />
      </>
    );
  }
  return <Person who={who} x={20} y={42} size={1.4} />;
}

/** Every format on a page of 24 by 30. */
const FORMAT_ART: Readonly<Record<Format, ReactNode>> = {
  csv: (
    <>
      <path d="M2 2h20v26H2Z" fill="#FFFFFF" />
      <path d="M5 8h4M12 8h6M5 13h6M14 13h3M5 18h3M11 18h6M5 23h5M13 23h4" strokeWidth="1.8" />
    </>
  ),
  pdf: (
    <>
      <path d="M2 2h20v26H2Z" fill="#FFFFFF" />
      <path d="M2 2h20v7H2Z" fill="#FF7970" />
      <path d="M5 13h14v11H5ZM5 17h14M12 13v11" fill="#FFF0EE" />
    </>
  ),
  image: (
    <>
      <path d="M2 4h20v22H2Z" fill="#BAE6FD" />
      <circle cx="8" cy="10" r="2.6" fill="#FFC857" />
      <path d="m2 26 8-10 5 6 3-3 4 5v2Z" fill="#36B9A0" />
    </>
  ),
};

function ReceiverScene({
  current,
  parcels,
  onChange,
}: {
  readonly current: ReceiverCase;
  readonly parcels: Parcels;
  readonly onChange: (parcels: Parcels) => void;
}) {
  return (
    <>
      <p className="l73-words">Keempatnya menunggu isi yang sama: {current.content}.</p>
      <ul className="l73-receivers">
        {current.receivers.map(({ who, plan, machine }, i) => (
          <li key={who}>
            <Art box="0 0 40 44">
              <ReceiverArt who={who} machine={machine} />
            </Art>
            <p>
              <strong>{who}</strong> {plan}
            </p>
            <div role="group" aria-label={`Kiriman untuk ${who}`}>
              {FORMATS.map((format) => (
                <button
                  key={format}
                  type="button"
                  className="l73-button"
                  aria-pressed={parcels[i] === format}
                  onClick={() => onChange(parcels.map((one, at) => (at !== i ? one : one === format ? null : format)))}
                >
                  <Art box="0 0 24 30">{FORMAT_ART[format]}</Art>
                  {FORMAT_NAMES[format]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ReceiverResults({ results }: { readonly results: readonly ReceiverResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat kiriman">
      <ul className="l73-outcomes">
        {results.map(({ receiver: { who, machine }, yours, right, act, usable }) => (
          <li key={who} className={right ? "l73-outcome--right" : "l73-outcome--wrong"}>
            <Art box="0 0 68 48">
              <g transform="translate(0 3)">
                <ReceiverArt who={who} machine={machine} />
              </g>
              <g transform="translate(43 17)">{FORMAT_ART[yours]}</g>
              {right ? null : (
                <>
                  <path d="M42 1h20v13H52l-5 4v-4h-5Z" fill="#FFFFFF" />
                  <path d="M49.5 5.5c0-3 5-3 5 0 0 2-2.5 1.7-2.5 3.5M52 11.2v.1" fill="none" strokeWidth="1.6" />
                </>
              )}
            </Art>
            <div>
              <h2>{act}</h2>
              <dl>
                <dt>{who} menerima</dt>
                <dd>{FORMAT_NAMES[yours]}</dd>
                {right ? null : (
                  <>
                    <dt>Yang bisa dipakai</dt>
                    <dd>{usable}</dd>
                  </>
                )}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

function OwnFileScene({
  name,
  recorded,
  answers,
  onAnswer,
}: {
  /** Null without a Dataku of the learner's own. */
  readonly name: string | null;
  readonly recorded: string;
  readonly answers: OwnAnswers;
  readonly onAnswer: (answers: OwnAnswers) => void;
}) {
  return (
    <>
      <DatakuNotice />
      <div className="l73-strip">
        <Art box="0 0 84 68">
          <path d="M4 26 42 4l38 22v38H4Z" fill="#009FE3" />
          <path d="M14 10h56v44H14Z" fill="#FFFFFF" />
          <path d="M14 10h56v9H14ZM14 28h56M14 37h56M42 10v34" fill="#BAE6FD" />
          <path d="M4 26l38 24 38-24v38H4Z" fill="#BAE6FD" />
          <path d="m4 64 30-19M80 64 50 45" />
        </Art>
        <p>{name === null ? "Berkas aslimu siap dikirim." : <>Siap dikirim: <strong>{name}</strong></>}</p>
      </div>
      <ul className="l73-checks">
        {OWN_CHECKS.map(({ id, question }) => {
          const answer = answers[id];
          return (
            <li key={id}>
              <Art box="0 0 28 28">
                {answer === undefined ? <circle cx="14" cy="14" r="11" fill="none" stroke="#7B8CA0" strokeDasharray="3 3" /> : null}
                {answer === true ? (
                  <>
                    <circle cx="14" cy="14" r="11" fill="#009FE3" />
                    <path d="m8.5 14.5 4 4 7.5-8.5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
                  </>
                ) : null}
                {answer === false ? (
                  <>
                    <circle cx="14" cy="14" r="11" fill="#FFF8E6" />
                    <path d="M14 7.5V14l4.5 3" fill="none" strokeWidth="2.2" />
                  </>
                ) : null}
              </Art>
              <p>{question}</p>
              <div role="group" aria-label={question}>
                {[true, false].map((yes) => (
                  <button
                    key={String(yes)}
                    type="button"
                    className="l73-button"
                    aria-pressed={answer === yes}
                    onClick={() => onAnswer({ ...answers, [id]: yes })}
                  >
                    {yes ? "Sudah" : "Belum"}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="l73-recorded">{recorded}</p>
    </>
  );
}

/* ---------- Summary ---------- */

/** Rows and columns go to the machine, a page and a picture go to people. */
function SummaryArt() {
  return (
    <svg
      className="l73-summary-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="CSV untuk mesin, PDF dan gambar untuk dibaca orang."
    >
      <g {...INK} strokeWidth="1">
        <g transform="translate(20 18) scale(3)">{FORMAT_ART.csv}</g>
        <path d="M100 62h26m-8-7 9 7-9 7" fill="none" strokeWidth="3" />
        <g transform="translate(126 18) scale(.62)">{MACHINE}</g>
        <path d="M236 16v138" stroke="#DCE5EE" strokeWidth="2" />
        <g transform="translate(252 14) scale(2.1)">{FORMAT_ART.pdf}</g>
        <g transform="translate(276 48) scale(2.1)">{FORMAT_ART.image}</g>
        <path d="M336 62h26m-8-7 9 7-9 7" fill="none" strokeWidth="3" />
        <g transform="translate(396 112)">
          <Person who="Bu Eli" x={0} y={0} size={3.2} />
        </g>
      </g>
      <g fontSize="17" fontWeight="700" fill="#0E1A2B" textAnchor="middle">
        <text x="118" y="146">
          Untuk mesin
        </text>
        <text x="338" y="146">
          Untuk dibaca orang
        </text>
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly file: FileKind | null;
  readonly sheet: SheetWork;
  readonly parcels: Parcels;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({ round, file: null, sheet: UNTOUCHED, parcels: NO_PARCELS, sent: false });
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_73_TOTAL_STEPS }, () => newWork(0));

export function Langkah73({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-3", LESSON_73_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  // Screen 4. The answers go into Dataku with the button that finishes the screen.
  const [dataku, updateDataku] = useDataku();
  const hasDataku = useHasDataku();
  const [answers, setAnswers] = useState<OwnAnswers>({});

  const save = () => {
    completeLangkah(7, 3)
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
    setAnswers({});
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

  /** The result card and the button after sending. */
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
    const order = shirtOrderOf(round);
    const { file } = work;
    instruction = {
      task: "Pesan kaus untuk satu tim.",
      how: "Mesin kausnya bekerja sendiri, tanpa petugas. Pilih satu berkas untuk mesinnya, lalu cetak.",
    };
    if (sent && file) {
      hint = {
        explain: "Mesin mencari baris dan kolom. Kalau yang ditemukan gambar atau halaman, itu yang ia cetak. Ketuk “Lihat” untuk memeriksa isi tiap berkas.",
        ask: "Selain nama dan nomor pemain, apa lagi yang ada di berkas ini?",
      };
      judge(FILES[file].printed, "Cetak untuk tim lain", {
        kind: "right",
        label: "Lima kaus, lima nama, lima nomor.",
        whyText: "Berkas CSV tampak polos, karena isinya hanya baris dan kolom. Mesin bisa membaca keduanya.",
        term: {
          lead: "Berkas yang baris dan kolomnya bisa dibaca mesin disebut",
          name: "Format terbuka",
          note: "Berkas Excel (XLSX) juga terbaca mesin.",
        },
      });
      screen = (
        <section className="ila-card l73-stage" aria-label="Kaus yang tercetak">
          <div className={FILES[file].printed ? "l73-here" : ""}>
            <PrintedOrder order={order} kind={file} color={pick(TEAM_COLORS, round)} />
          </div>
          <figure className="l73-sent">
            <Art box="0 0 60 72">
              <Page kind={file} players={order.players} />
            </Art>
            <figcaption>Yang dibaca mesin: {FILES[file].name}</figcaption>
          </figure>
        </section>
      );
    } else {
      primaryLabel = "Cetak kausnya";
      primaryDisabled = file === null;
      screen = (
        <section className="ila-card l73-stage" aria-label="Mesin kaus dan empat berkas">
          <OrderScene key={round} order={order} chosen={file} onChoose={(one) => change({ file: one })} />
        </section>
      );
    }
  } else if (step === 1) {
    const current = sheetCaseOf(round);
    const { sheet } = work;
    instruction = {
      task: "Siapkan tabel dari rekanmu.",
      how: "Mesin yang sama akan mencetak kaus dari tabel ini. Buang atau ubah yang perlu, lalu cetak.",
    };
    if (sent) {
      hint = {
        explain: "Baris pertama dibaca sebagai judul kolom, dan tiap baris lainnya jadi satu kaus. Warna tidak terbaca, jadi tulis artinya lewat “Tambah kolom”. Ketuk isi kolom itu untuk menggantinya.",
        ask: "Selain baris “Nama” dan “Nomor”, baris mana yang bukan pemain?",
      };
      judge(sheetOutcome(current, sheet), "Siapkan tabel lain", {
        kind: "right",
        label: "Lima pemain, lima kaus yang pas.",
        whyText: `Satu baris judul kolom, lalu isinya. Arti warna ${current.mark.highlight} kamu tulis di kolom ${current.mark.column}, jadi mesinnya ikut membaca.`,
      });
    } else {
      primaryLabel = "Cetak kausnya";
    }
    screen = (
      <section className="ila-card l73-stage" aria-label="Tabel untuk mesin kaus">
        {sent ? <PrintedSheet current={current} work={sheet} /> : null}
        <SheetScene current={current} work={sheet} sent={sent} onChange={(next) => change({ sheet: next })} />
      </section>
    );
  } else if (step === 2) {
    const current = receiverCaseOf(round);
    const { parcels } = work;
    const formats = parcels.filter((one) => one !== null);
    if (!sent) {
      instruction = {
        task: "Pilih bentuk berkas untuk tiap penerima.",
        how: "Empat penerima memakai berkasnya dengan cara sendiri. Pilih satu bentuk untuk masing-masing, lalu kirim sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = formats.length < parcels.length;
      screen = (
        <section className="ila-card l73-stage" aria-label="Empat penerima">
          <ReceiverScene current={current} parcels={parcels} onChange={(next) => change({ parcels: next })} />
        </section>
      );
    } else {
      const results = receiverResults(current, formats);
      const missed = receiversMissed(results);
      if (missed) {
        hint = {
          explain: "Alat yang bekerja sendiri mengambil isinya dari baris dan kolom, sedangkan orang membaca halaman atau gambar. Kalimat di bawah namanya menjelaskan bagaimana berkas itu dipakai.",
          ask: "Yang membuka berkasnya orang atau alat, dan apa yang bisa dibukanya?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Kirim ke yang lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Keempat kiriman langsung dipakai.",
          whyText:
            "Mesin mencari baris dan kolom. Orang mau halaman atau gambar yang enak dibaca. Tabel Excel (XLSX) yang rapi juga terbaca mesin.",
        };
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(step + 1);
      }
      screen = <ReceiverResults results={results} />;
    }
  } else {
    instruction = {
      task: "Periksa berkas aslimu.",
      how: "Empat pertanyaan tentang data yang kamu pegang di kantor. Tidak ada jawaban yang keliru, jadi jawab apa adanya.",
    };
    primaryLabel = "Lihat ringkasan";
    primaryDisabled = !isAnswered(answers);
    onPrimary = () => {
      if (hasDataku && isAnswered(answers)) updateDataku(recordAnswers(dataku, answers));
      clearStep();
      setIsCompleteView(true);
    };
    screen = (
      <section className="ila-card l73-stage" aria-label="Pemeriksaan berkas aslimu">
        <OwnFileScene
          name={hasDataku ? dataku.name : null}
          recorded={
            hasDataku
              ? "Jawabanmu dicatat di Pustaka. Yang belum juga dicatat, supaya mudah kamu lanjutkan."
              : "Selama Dataku belum kamu pilih, jawabanmu tidak dicatat."
          }
          answers={answers}
          onAnswer={setAnswers}
        />
      </section>
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="7.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_73_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan kirimanmu."}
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
          conceptTitle="Format Terbuka"
          visual={<SummaryArt />}
          ruleText="Untuk mesin, kirim format terbuka seperti CSV: satu baris judul kolom, lalu isinya. Untuk dibaca orang, PDF atau gambar."
          conceptNote={
            <>
              Surat pengantar yang bertanda tangan boleh ikut sebagai PDF. Datanya tetap dikirim sebagai <strong>berkas terpisah</strong>.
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
