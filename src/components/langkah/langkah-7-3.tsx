"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { DatakuNotice } from "@/components/langkah/ila/dataku-notice";
import { useDataku } from "@/components/langkah/ila/dataku-provider";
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
import {
  FILES,
  FORMATS,
  FORMAT_NAMES,
  LESSON_73_TOTAL_STEPS,
  NO_PARCELS,
  OWN_CHECKS,
  UNTOUCHED,
  fileHint,
  isAnswered,
  printSheet,
  receiverCaseOf,
  receiverHint,
  receiverResults,
  receiversMissed,
  sheetCaseOf,
  sheetHint,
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
import { CARD } from "./cards/card-7-3";
import "./langkah-7-3.css";

/** For what stays flat: pages, icons in the text, and what is printed on the shirts. */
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

/** The empty sheet of a spreadsheet: letters above the columns, numbers beside the rows. */
function Grid() {
  return (
    <>
      <path d="M.5.5h59v71H.5Z" fill="#FFFFFF" />
      <path d="M.5.5h59v8H.5ZM.5.5h7v71h-7Z" fill="#DCE5EE" stroke="none" />
      <path
        d={`M7.5.5v71M33.5.5v71${Array.from({ length: 8 }, (_, i) => `M.5 ${8.5 + i * 8}h59`).join("")}`}
        fill="none"
        stroke="#B8C6D6"
        strokeWidth=".6"
      />
      <path d="M.5.5h59v71H.5Z" fill="none" />
      <g stroke="none" fill="#5B6B7F" fontSize="4.6" textAnchor="middle">
        <text x="20.5" y="6.2">A</text>
        <text x="46.5" y="6.2">B</text>
        {Array.from({ length: 7 }, (_, i) => (
          <text key={i} x="4" y={14.2 + i * 8}>
            {i + 1}
          </text>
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
    case "sentence":
      return (
        <>
          {page("#FFFFFF")}
          <g stroke="none" fill="#0E1A2B" fontSize="5" fontFamily="ui-monospace, Consolas, monospace">
            {wrapped(`Tolong buat kaus ${players.map(({ name, number }) => `${name} nomor ${number}`).join(" lalu ")}`, 18).map((line, i) => (
              <text key={line} x="4" y={9 + i * 7.6}>
                {line}
              </text>
            ))}
          </g>
        </>
      );
    case "xlsx":
      return (
        <>
          <Grid />
          <g stroke="none" fill="#0E1A2B" fontSize="5.4">
            {[["nama", "nomor"], ...players.map(({ name, number }) => [name, String(number)])].map(([name, number], i) => (
              <g key={name}>
                <text x="9.5" y={14.6 + i * 8}>
                  {name}
                </text>
                <text x="35.5" y={14.6 + i * 8}>
                  {number}
                </text>
              </g>
            ))}
          </g>
        </>
      );
    case "pasted":
      return (
        <>
          <Grid />
          <g transform="rotate(4 34 40)">
            <path d="M14 14h40v48H14Z" fill="#B07B45" />
            <path d="M17 17h34v42H17Z" fill="#FFF8E6" />
            {list(18, 21, 32, 5.6)}
          </g>
        </>
      );
  }
}

/* ---------- Shirts on a line ---------- */

/** On a place of 96 by 92, like the pictures of the shirts. */
const SHORT_SLEEVES = "M34 12 16 18 4 37l14 8 7-7v46h46V38l7 7 14-8-12-19-18-6c-5 6-23 6-28 0Z";
const LINE = <path d="M-20 11h136" stroke="#7B8CA0" strokeWidth="2.4" />;

/** The words of a text in lines of at most `limit` characters. */
function wrapped(text: string, limit: number): readonly string[] {
  return text.split(" ").reduce<string[]>((lines, word) => {
    const last = lines.at(-1);
    return last !== undefined && `${last} ${word}`.length <= limit ? [...lines.slice(0, -1), `${last} ${word}`] : [...lines, word];
  }, []);
}

interface ShirtLook {
  /** The name of the picture. */
  readonly shirt: string;
  readonly size?: number;
}

function HangingShirt({ label, look, children }: { readonly label: string; readonly look: ShirtLook; readonly children: ReactNode }) {
  const { shirt, size = 1 } = look;
  return (
    <Art box="0 0 96 92" label={label}>
      {LINE}
      <g transform={`translate(${48 - 48 * size} ${11 - 11 * size}) scale(${size})`}>
        <image href={sceneSrc(shirt)} width="96" height="92" />
        {children}
      </g>
    </Art>
  );
}

function BackPrint({ name, number }: { readonly name: string; readonly number: string }) {
  const lines = wrapped(name, 11);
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

const TEAM_SHIRTS = ["shirt-purple", "shirt-teal", "shirt-red", "shirt-navy"];
const teamShirtOf = (round: number) => TEAM_SHIRTS[round % TEAM_SHIRTS.length];

/** The five shirts that come out of the machine for one file. */
function PrintedOrder({ order, kind, shirt }: { readonly order: ShirtOrder; readonly kind: FileKind; readonly shirt: string }) {
  const { players } = order;
  const readable = FILES[kind].printed === null;
  return (
    <ul className="l73-line l73-line--five">
      {players.map(({ name, number }, i) => (
        <li key={name} className="l73-arrives" style={{ animationDelay: `${120 + i * 90}ms` }}>
          <HangingShirt label={readable ? `Kaus ${name} nomor ${number}` : `Kaus bergambar ${FILES[kind].name}`} look={{ shirt }}>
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
        <Scene name="shirt-machine" width={420} height={320} />
        <div className={`l73-tray ${chosen ? "l73-tray--full" : ""}`} role="group" aria-label="Berkas di mesin">
          {chosen ? tile(chosen) : null}
        </div>
      </div>
      <p className="l73-words">
        Tiap pemain {team} mendapat kaus dengan nama dan nomornya sendiri. Keempat berkas berisi data yang sama.
      </p>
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
  sleeve: (special) => ({ shirt: special ? "shirt-purple-long-sleeves" : "shirt-purple" }),
  size: (special) => ({ shirt: "shirt-teal", size: special ? 1 : 0.78 }),
  band: (special) => ({ shirt: special ? "shirt-navy-captain-band" : "shirt-navy" }),
  color: (special) => ({ shirt: special ? "shirt-red" : "shirt-blue" }),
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
            {LINE}
            <path d={SHORT_SLEEVES} fill="none" stroke="#7B8CA0" strokeDasharray="4 4" />
            <image href={sceneSrc("hanger-empty")} width="96" height="92" />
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

const MACHINES: Readonly<Record<MachineArt, string>> = {
  monitor: "portal-screen",
  phone: "phone-app",
  scale: "smart-scale",
  bell: "automatic-bell",
  map: "map-with-pin",
  robot: "robot",
  speaker: "loudspeaker-pole",
  printer: "race-number-printer",
};

/** One face for a person, two for a group. */
const PEOPLE: Readonly<Record<string, readonly PersonName[]>> = {
  "Kepala kantor": ["head"],
  "Grup WA warga": ["resident", "cleaner"],
  "Bu Eli": ["announcer"],
  "Nek Ijah": ["grandmother"],
  "Pak Camat": ["head"],
  "Bu Kepala Sekolah": ["office-head"],
  "Pak Wen": ["driver"],
  "Ibu-ibu arisan": ["supporter-red", "announcer"],
  "Pak Wali Nagari": ["grandfather"],
  "Ketua pemuda": ["supporter-blue"],
  "Bu Ros": ["resident"],
};

function ReceiverArt({ who, machine, mood }: { readonly who: string; readonly machine: MachineArt | null; readonly mood: Mood }) {
  return (
    <div className="l73-receiver">
      {machine ? (
        /* The files differ in size; the CSS gives them one place */
        <Scene name={MACHINES[machine]} width={144} height={144} />
      ) : (
        PEOPLE[who].map((name) => <Person key={name} name={name} mood={mood} />)
      )}
    </div>
  );
}

function FormatArt({ format }: { readonly format: Format }) {
  return <Scene name={`file-${format}`} width={72} height={90} className="l73-format" />;
}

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
            <ReceiverArt who={who} machine={machine} mood="usual" />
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
                  <FormatArt format={format} />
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
            <div className="l73-outcome-art">
              <ReceiverArt who={who} machine={machine} mood={right ? "glad" : "worried"} />
              <div>
                {right ? null : <Scene name="question-mark" width={96} height={120} />}
                <FormatArt format={yours} />
              </div>
            </div>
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
        <Scene name="envelope-with-table" width={240} height={192} />
        <p>{name === null ? "Berkas asli yang mau kamu kirim." : <>Berkas yang mau kamu kirim: <strong>{name}</strong></>}</p>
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
  const { dataku, hasDataku, updateDataku, datakuSaved } = useDataku();
  const [answers, setAnswers] = useState<OwnAnswers>({});

  const save = useCallback(() => {
    datakuSaved()
      .then(() => completeLangkah(7, 3))
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  }, [datakuSaved]);

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView, save]);

  const work = works[step];
  const { round, sent } = work;
  usePicturesReady(
    [
      [sceneSrc(teamShirtOf(round))],
      [false, true].map((special) => sceneSrc(LOOKS[sheetCaseOf(round).mark.id](special).shirt)).concat(sceneSrc("hanger-empty")),
      receiverCaseOf(round)
        .receivers.flatMap(({ who, machine }) => (machine ? [] : PEOPLE[who]))
        .flatMap((name) => [personSrc(name, "glad"), personSrc(name, "worried")])
        .concat(sceneSrc("question-mark")),
      [],
    ][step],
  );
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

  let instruction: IlaInstructionText | undefined;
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
      onStage: sent
        ? "Begini mesin membaca berkas pilihanmu."
        : "Pilih berkas yang bisa dibaca mesin kausnya tanpa bantuan petugas.",
      how: "Ketuk “Lihat” untuk memeriksa isinya dulu, lalu cetak.",
    };
    if (sent && file) {
      const { name, printed } = FILES[file];
      if (printed) hint = fileHint(order, name, printed);
      judge(printed, "Cetak untuk tim lain", {
        kind: "right",
        label: "Lima kaus, lima nama, lima nomor.",
        whyText: `${name} ini tampak polos, karena isinya hanya baris dan kolom. Mesin bisa membaca keduanya.`,
        term: {
          lead: "Berkas yang baris dan kolomnya bisa dibaca mesin disebut",
          name: "Format terbuka",
          note: "CSV dan Excel (XLSX) termasuk, asal isinya rapi dalam baris dan kolom.",
        },
      });
      screen = (
        <section className="ila-card l73-stage" aria-label="Kaus yang tercetak">
          <div className={printed ? "l73-here" : ""}>
            <PrintedOrder order={order} kind={file} shirt={teamShirtOf(round)} />
          </div>
          <figure className="l73-sent">
            <Art box="0 0 60 72">
              <Page kind={file} players={order.players} />
            </Art>
            <figcaption>Yang dibaca mesin: {name}</figcaption>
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
      onStage: "Mesin hanya membaca tulisan. Baris pertama jadi judul kolom, sisanya jadi kaus.",
      how: "Baris bisa dibuang, kolom bisa ditambah. Ketuk isi kolom baru untuk mengubahnya.",
    };
    if (sent) {
      const outcome = sheetOutcome(current, sheet);
      if (outcome) hint = sheetHint(current, sheet);
      judge(outcome, "Siapkan tabel lain", {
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
        task: "Kirim berkas ke empat penerima.",
        onStage: "Pilih satu bentuk berkas menurut cara tiap penerima memakainya.",
        how: "Baca kalimat di samping gambarnya, lalu kirim keempatnya sekaligus.",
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
        hint = receiverHint(current, results.find(({ right }) => !right)!);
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
      onStage: "Jawab menurut berkasmu di kantor. “Belum” juga jawaban yang baik.",
      how: "Empat pertanyaan tentang data yang kamu pegang sendiri.",
    };
    primaryLabel = "Lihat ringkasan";
    primaryDisabled = !isAnswered(answers);
    onPrimary = () => {
      if (hasDataku && isAnswered(answers)) updateDataku({ qualityCheck: { ...answers } });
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
