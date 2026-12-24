"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { CALCULATOR_KEYS, CALCULATOR_OFF, pressKey, writeDecimal, type Calculator } from "@/domain/learning/calculator";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  EMPTY_BOARD,
  HANDS_FULL,
  LEAK_SECONDS,
  LESSON_01_TOTAL_STEPS,
  NOTHING_GIVEN,
  boardOf,
  boardProblem,
  cabinetFolders,
  carryFolder,
  correctedRecords,
  fateOf,
  givePaper,
  guestCase,
  harvestCase,
  leakLoss,
  tapConsequence,
  unhelpedGuests,
  type BoardInput,
  type Fate,
  type Folder,
  type GivenPapers,
  type Guest,
  type GuestCase,
  type HarvestCase,
  type NumberTap,
  type Paper,
  type Scene,
} from "@/domain/learning/kelas-0-1";
import "./langkah-0-1.css";

const INK = "#0E1A2B";

/* ---------- Drawings ---------- */

function Parcel({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-6 12 0 0 6-12 0Z" fill="#FFF0CC" />
      <path d="M-12 0 0 6V20L-12 14Z" fill="#FFC857" />
      <path d="M12 0 0 6V20L12 14Z" fill="#F59E0B" />
      <path d="M-6-3 6 3V9" fill="none" />
    </g>
  );
}

function House({ light, dark }: { readonly light: string; readonly dark: string }) {
  return (
    <g transform="translate(2 4)">
      <path d="M6 22 22 30V42L6 34Z" fill="#FFFFFF" />
      <path d="M38 22 22 30V42l16-8Z" fill="#EEF3F8" />
      <path d="M27 33.4l5-2.5v7.6l-5 2.5Z" fill="#FFFFFF" />
      <path d="M3 21.5 22 8v22.5Z" fill={light} />
      <path d="M41 21.5 22 8v22.5Z" fill={dark} />
    </g>
  );
}

const SCENES: Readonly<Record<Scene, ReactNode>> = {
  delivered: (
    <>
      <House light="#009FE3" dark="#0073A8" />
      <Parcel x={57} y={28} />
    </>
  ),
  returned: (
    <>
      <Parcel x={23} y={28} />
      <Parcel x={49} y={28} />
      <Parcel x={36} y={13} />
    </>
  ),
  sent: (
    <>
      <path d="M4 14 11 8h34l-7 6Z" fill="#BAE6FD" />
      <path d="M4 14h34v26H4Z" fill="#009FE3" />
      <path d="M38 14l7-6v26l-7 6Z" fill="#0073A8" />
      <path d="M45 20h12l9 10v10H45Z" fill="#FFC857" />
      <path d="M50 24h6l5 6H50Z" fill="#FFFFFF" />
      <circle cx="17" cy="41" r="6" fill={INK} />
      <circle cx="54" cy="41" r="6" fill={INK} />
    </>
  ),
  answered: (
    <>
      <path d="M12 5h48a7 7 0 0 1 7 7v20a7 7 0 0 1-7 7H32L20 49V39h-8a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7Z" fill="#EBF8FE" />
      <path d="M20 32V22h8v10Z" fill="#BAE6FD" />
      <path d="M32 32V12h8v20Z" fill="#FFC857" />
      <path d="M44 32V18h8v14Z" fill="#009FE3" />
    </>
  ),
  late: (
    <>
      <path d="M34 10 58 4l10 36-24 7Z" fill="#FFFFFF" />
      <path d="m43 15 14-4M46 23l14-4M48 31l14-4" fill="none" stroke="#B8C6D6" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="25" cy="28" r="19" fill="#FFF0CC" />
      <path d="M25 16v12l9 6" fill="none" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  lost: (
    <>
      <House light="#DCE5EE" dark="#B8C6D6" />
      <circle cx="56" cy="17" r="11" fill="#FFC857" />
      <path d="M52.6 14.4c.2-2 1.6-3.2 3.5-3.2 2 0 3.4 1.2 3.4 3 0 2.4-3.4 2.5-3.4 4.7M56 22.6v.2" fill="none" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
};

/** What happened, sliding in where the person stood. */
function SceneArt({ scene }: { readonly scene: Scene }) {
  const prefersReduced = Boolean(useReducedMotion());
  return (
    <motion.svg
      className="l01-scene"
      viewBox="0 0 72 52"
      aria-hidden="true"
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -22 }}
      animate={{ opacity: 1, x: 0 }}
      transition={resolveMotionTransition("springLayout", prefersReduced)}
    >
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
        {SCENES[scene]}
      </g>
    </motion.svg>
  );
}

function Person({ look }: { readonly look: Guest["look"] }) {
  return (
    <svg className="l01-person" viewBox="0 0 44 52" aria-hidden="true">
      <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
        <path d="M4 50c0-14 7-21 18-21s18 7 18 21Z" fill={look === "field" ? "#009FE3" : "#6758E8"} />
        <path d="M22 29c11 0 18 7 18 21H22Z" fill={look === "field" ? "#0073A8" : "#4C3EC4"} />
        <circle cx="22" cy="18" r="11" fill="#FFFFFF" />
        {look === "field" ? (
          <path d="M11 16c0-8 5-11 11-11s11 3 11 9l7 2v2H11Z" fill="#FFC857" />
        ) : (
          <>
            <path d="M11 15C11 7 16 4 22 4s11 3 11 11Z" fill={INK} />
            <path d="m22 31-3.5 4L22 46l3.5-11Z" fill="#FFC857" />
          </>
        )}
      </g>
      <circle cx="18" cy="21" r="1.4" fill={INK} />
      <circle cx="26" cy="21" r="1.4" fill={INK} />
    </svg>
  );
}

/** The paper in the hand of a guest: a small copy of the one on the desk. */
function HeldPaper({ paper }: { readonly paper: Paper }) {
  const prefersReduced = Boolean(useReducedMotion());
  return (
    <motion.span
      key={paper}
      className={`l01-held l01-held--${paper}`}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 50, scale: 1.4 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={resolveMotionTransition("springLayout", prefersReduced)}
    >
      <span>{paper === "list" ? "Daftar" : "Rekap"}</span>
      <svg viewBox="0 0 60 36" aria-hidden="true">
        {paper === "list" ? (
          <>
            <path d="M18 7h34M18 18h26M18 29h31" stroke="#B8C6D6" strokeWidth="4" strokeLinecap="round" />
            <path d="M9 7h.1M9 18h.1M9 29h.1" stroke="#0073A8" strokeWidth="7" strokeLinecap="round" />
          </>
        ) : (
          <path d="M14 32V16M30 32V5M46 32V21" stroke="#F59E0B" strokeWidth="9" />
        )}
      </svg>
    </motion.span>
  );
}

function Phone() {
  return (
    <svg className="l01-scene l01-phone" viewBox="0 0 72 52" aria-hidden="true">
      <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
        <path d="m25 6 20-3 6 5v38l-20 3-6-5Z" fill="#0073A8" />
        <path d="m25 6 20-3v38l-20 3Z" fill="#009FE3" />
        <path d="m28 10 14-2v26l-14 2Z" fill="#EBF8FE" />
      </g>
      <path
        d="M17 15c-4 6-4 14 0 20M10 11c-6 9-6 19 0 28M57 13c4 6 4 14 0 20M64 9c6 9 6 19 0 28"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------- Screen 1 ---------- */

/**
 * A paper on the desk: drag it to a guest, or tap it and then the guest. It returns to its place,
 * because the same paper may go to both.
 */
function DeskPaper({
  paper,
  title,
  inHand,
  sent,
  onPick,
  onLift,
  onMove,
  onDrop,
  children,
}: {
  readonly paper: Paper;
  readonly title: string;
  readonly inHand: boolean;
  readonly sent: boolean;
  readonly onPick: () => void;
  readonly onLift: () => void;
  readonly onMove: (x: number, y: number) => void;
  readonly onDrop: (x: number, y: number) => void;
  readonly children: ReactNode;
}) {
  const dragged = useRef(false);
  // The paper shrinks towards the finger, so it hangs where the finger points
  const [grip, setGrip] = useState({ originX: 0.5, originY: 0.5 });
  return (
    <motion.div
      className="l01-desk-paper"
      drag={!sent}
      dragSnapToOrigin
      dragMomentum={false}
      style={grip}
      whileDrag={{ scale: 0.6, zIndex: 20 }}
      onPointerDown={(event) => {
        dragged.current = false;
        const box = event.currentTarget.getBoundingClientRect();
        setGrip({
          originX: (event.clientX - box.left) / box.width,
          originY: (event.clientY - box.top) / box.height,
        });
      }}
      onDragStart={() => {
        dragged.current = true;
        onLift();
      }}
      onDrag={(_: unknown, info: PanInfo) => onMove(info.point.x - window.scrollX, info.point.y - window.scrollY)}
      onDragEnd={(_: unknown, info: PanInfo) => onDrop(info.point.x - window.scrollX, info.point.y - window.scrollY)}
    >
      <button
        type="button"
        className={`l01-paper l01-paper--${paper}`}
        aria-labelledby={`l01-${paper}-title`}
        aria-describedby={`l01-${paper}-rows`}
        aria-pressed={inHand}
        disabled={sent}
        // The click that follows a drag is not a tap
        onClick={() => !dragged.current && onPick()}
      >
        <strong id={`l01-${paper}-title`}>{title}</strong>
        <span id={`l01-${paper}-rows`} className="l01-rows">
          {children}
        </span>
      </button>
    </motion.div>
  );
}

const PAPER_NAMES: Readonly<Record<Paper, string>> = { list: "daftar", recap: "rekap" };

function GuestScreen({
  current,
  given,
  inHand,
  sent,
  onPick,
  onGive,
  onLift,
  onDrop,
}: {
  readonly current: GuestCase;
  readonly given: GivenPapers;
  readonly inHand: Paper | null;
  readonly sent: boolean;
  readonly onPick: (paper: Paper) => void;
  readonly onGive: (guest: number) => void;
  readonly onLift: (paper: Paper) => void;
  readonly onDrop: (paper: Paper, guest: number | null) => void;
}) {
  const guestsRef = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<number | null>(null);
  const most = Math.max(...current.recap.map((row) => row.count));
  const guestAt = (x: number, y: number) => {
    const at = [...(guestsRef.current?.children ?? [])].findIndex((guest) => {
      const box = guest.getBoundingClientRect();
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    });
    return at < 0 ? null : at;
  };
  const drop = (paper: Paper, x: number, y: number) => {
    setOver(null);
    onDrop(paper, guestAt(x, y));
  };
  let hint = "Seret kertas ke tamunya, atau ketuk kertasnya.";
  if (sent) hint = "";
  else if (inHand) hint = `Berikan ${PAPER_NAMES[inHand]} itu kepada siapa?`;
  else if (!given.includes(null)) hint = "Kertasnya masih bisa kamu tukar.";

  return (
    <section className="ila-card l01-stage" aria-label="Dua tamu dan dua kertas">
      <div ref={guestsRef} className="l01-pair">
        {current.guests.map((guest, i) => {
          const paper = given[i];
          const outcome = sent && paper ? guest.outcomes[paper] : null;
          const tone = !outcome ? "" : paper === guest.needs ? "l01-guest--right" : "l01-guest--wrong";
          return (
            <button
              key={guest.who}
              type="button"
              className={`l01-guest ${inHand ? "l01-guest--open" : ""} ${paper ? "l01-guest--served" : ""} ${over === i ? "l01-guest--over" : ""} ${tone}`}
              aria-label={`${guest.who}, ${paper ? `membawa ${PAPER_NAMES[paper]}` : "belum membawa kertas"}`}
              aria-describedby={`l01-guest-${i}`}
              aria-disabled={sent || !inHand}
              onClick={() => onGive(i)}
            >
              <span className="l01-guest-art">
                {outcome ? <SceneArt scene={outcome.scene} /> : <Person look={guest.look} />}
                {paper ? <HeldPaper paper={paper} /> : null}
              </span>
              <strong>{guest.who}</strong>
              <span id={`l01-guest-${i}`}>{outcome ? outcome.text : `“${guest.says}”`}</span>
            </button>
          );
        })}
      </div>

      <p className="l01-hint" aria-live="polite">
        {hint}
      </p>

      <div className="l01-pair">
        <DeskPaper
          paper="list"
          title={`Daftar ${current.total} ${current.receiver} penerima ${current.goods}`}
          inHand={inHand === "list"}
          sent={sent}
          onPick={() => onPick("list")}
          onLift={() => onLift("list")}
          onMove={(x, y) => setOver(guestAt(x, y))}
          onDrop={(x, y) => drop("list", x, y)}
        >
          {current.rows.map((row) => (
            <span key={row.name} className="l01-row l01-row--person">
              <span>{row.name}</span>
              <span>{row.gets}</span>
              <span className="l01-address">{row.address}</span>
            </span>
          ))}
          <span className="l01-more">
            dan {current.total - current.rows.length} {current.receiver} lagi
          </span>
        </DeskPaper>
        <DeskPaper
          paper="recap"
          title={`Rekap penerima ${current.goods}`}
          inHand={inHand === "recap"}
          sent={sent}
          onPick={() => onPick("recap")}
          onLift={() => onLift("recap")}
          onMove={(x, y) => setOver(guestAt(x, y))}
          onDrop={(x, y) => drop("recap", x, y)}
        >
          {current.recap.map((row) => (
            <span key={row.place} className="l01-row l01-row--place">
              <span>{row.place}</span>
              <span className="l01-count">
                {row.count} {current.recapUnit}
              </span>
              <span className="l01-bar" style={{ width: `${(row.count / most) * 100}%` }} />
            </span>
          ))}
        </DeskPaper>
      </div>
    </section>
  );
}

/* ---------- Screen 2 ---------- */

/** The calculator from the desk, with the formula on a small paper for who asks. */
function DeskCalculator({
  calculator,
  onKey,
}: {
  readonly calculator: Calculator;
  readonly onKey: (key: (typeof CALCULATOR_KEYS)[number]) => void;
}) {
  const [formulaOpen, setFormulaOpen] = useState(false);
  const { pending, shown } = calculator;
  return (
    <div className="l01-tools">
      <div className="l01-calculator" role="group" aria-label="Kalkulator">
        <output className="l01-display" aria-label="Layar kalkulator">
          <span>{pending ? `${writeDecimal(pending.value)} ${pending.operator}` : ""}</span>
          <strong>{shown}</strong>
        </output>
        <div className="l01-keys">
          {CALCULATOR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={`l01-key ${/\d/.test(key) ? "" : key === "C" ? "l01-key--clear" : "l01-key--operator"}`}
              aria-label={KEY_NAMES[key]}
              onClick={() => onKey(key)}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
      <div className="l01-help">
        <button
          type="button"
          className="l01-help-button"
          aria-label="Rumus rata-rata"
          aria-expanded={formulaOpen}
          onClick={() => setFormulaOpen(!formulaOpen)}
        >
          ?
        </button>
        {formulaOpen ? (
          <p className="l01-formula" role="status">
            <strong>Rata-rata</strong> = total ÷ banyaknya orang
          </p>
        ) : null}
      </div>
    </div>
  );
}

const KEY_NAMES: Readonly<Record<string, string>> = {
  "+": "tambah",
  "−": "kurang",
  "×": "kali",
  "÷": "bagi",
  "=": "sama dengan",
  C: "hapus",
};

function HarvestScreen({
  current,
  tap,
  input,
  sent,
  calculator,
  onTap,
  onInput,
  onCalculator,
}: {
  readonly current: HarvestCase;
  readonly tap: NumberTap | null;
  readonly input: BoardInput;
  readonly sent: boolean;
  readonly calculator: Calculator;
  readonly onTap: (tap: NumberTap) => void;
  readonly onInput: (input: BoardInput) => void;
  readonly onCalculator: (calculator: Calculator) => void;
}) {
  const consequence = tap === null ? null : tapConsequence(current, tap);
  const corrected = tap === current.caller;
  const problem = corrected && sent ? boardProblem(current, input) : null;
  const solved = corrected && sent && problem === null;
  const board = boardOf(solved ? correctedRecords(current) : current.records);
  const caller = current.farmers[current.caller];

  let art = <Phone />;
  let note = `${caller} menelepon: “Panen ${current.crop} saya ${current.correct} kg, bukan ${current.records[current.caller]}.”`;
  if (consequence) {
    art = <SceneArt key="consequence" scene={consequence.scene} />;
    note = consequence.stage;
  } else if (solved) {
    art = <SceneArt key="solved" scene="answered" />;
    note = "Papan dan buku catatan cocok lagi.";
  } else if (corrected) {
    art = <SceneArt key="stale" scene="late" />;
    note = "Papannya masih memakai hitungan lama. Hitung yang baru, lalu ketuk kotaknya.";
  }

  // A tap on an empty place writes down what the calculator says, also when "=" was not pressed yet
  const takeOver = (which: "total" | "average") => {
    const done = pressKey(calculator, "=");
    if (done.shown === "0" || done.shown === "E") return;
    onCalculator(done);
    onInput({ ...input, [which]: done.shown });
  };

  const boardItem = (which: "total" | "average", name: string) => {
    if (corrected && !solved) {
      return (
        <div className={`l01-board-item ${problem?.which === which ? "l01-here" : ""}`}>
          <label htmlFor={`l01-${which}`}>{name}</label>
          <s className="l01-old">{board[which]}</s>
          <span className="l01-new">
            <input
              id={`l01-${which}`}
              type="text"
              // The calculator is the keyboard here; the one of the phone would cover it
              inputMode="none"
              autoComplete="off"
              maxLength={8}
              value={input[which]}
              disabled={sent}
              onClick={() => takeOver(which)}
              onChange={(event) => onInput({ ...input, [which]: event.target.value.replace(/[^\d,]/g, "") })}
            />{" "}
            kg
          </span>
        </div>
      );
    }
    const changed = tap === which;
    const value = changed ? current.correct : board[which];
    const state = changed ? ", baru kamu ganti" : solved ? ", hitungan baru" : "";
    return (
      <div className="l01-board-item">
        <span>{name}</span>
        <button
          type="button"
          className={`l01-number ${changed ? "l01-here" : ""}`}
          aria-label={`${name} di papan, ${value} kg${state}`}
          aria-disabled={tap !== null}
          onClick={() => onTap(which)}
        >
          <span className={changed ? "l01-changed" : ""}>{value}</span> kg
        </button>
      </div>
    );
  };

  return (
    <section className="ila-card l01-stage" aria-label={`Panen ${current.crop}`}>
      <div className={`l01-note ${consequence ? "l01-note--wrong" : ""}`} aria-live="polite">
        {art}
        <p>{note}</p>
      </div>

      <div className={`l01-desk ${corrected && !solved ? "l01-desk--counting" : ""}`}>
        <div className="l01-board" role="group" aria-label="Papan di kantor">
          <h2>Papan panen {current.crop}</h2>
          {boardItem("total", "Total")}
          {boardItem("average", "Rata-rata")}
        </div>

        {corrected && !solved ? (
          <DeskCalculator
            calculator={calculator}
            onKey={(key) => !sent && onCalculator(pressKey(calculator, key))}
          />
        ) : null}

        <div className="l01-notebook" role="group" aria-label="Buku catatan">
          <h2>Buku catatan panen {current.crop}</h2>
          {current.farmers.map((farmer, i) => {
            const changed = tap === i;
            const value = changed ? current.correct : current.records[i];
            return (
              <button
                key={farmer}
                type="button"
                className={`l01-record ${changed ? (corrected ? "l01-record--corrected" : "l01-here") : ""}`}
                aria-label={`Catatan ${farmer}, ${value} kg${changed ? ", baru kamu ganti" : ""}`}
                aria-disabled={tap !== null}
                onClick={() => onTap(i)}
              >
                <span>{farmer}</span>
                <span>
                  {changed ? <s>{current.records[i]}</s> : null}{" "}
                  <strong className={changed ? "l01-changed" : ""}>{value}</strong> kg
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

const FATE_NAMES: Readonly<Record<Fate, string>> = {
  saved: "selamat",
  remade: "bisa dibuat lagi",
  lost: "hilang",
};

function LeakScreen({
  folders,
  carried,
  sent,
  mistake,
  secondsLeft,
  onToggle,
}: {
  readonly folders: readonly Folder[];
  readonly carried: readonly string[];
  readonly sent: boolean;
  /** The folder the result card talks about */
  readonly mistake?: string;
  readonly secondsLeft: number;
  readonly onToggle: (id: string) => void;
}) {
  const full = carried.length === HANDS_FULL;
  return (
    <section className="ila-card l01-stage" aria-label="Lemari di bawah atap bocor">
      <div className={`l01-cabinet ${secondsLeft <= 10 ? "l01-cabinet--late" : ""}`}>
        <span
          className="l01-water"
          style={{ "--l01-level": 1 - secondsLeft / LEAK_SECONDS } as CSSProperties}
          aria-hidden="true"
        />
        <span className="l01-clock" role="timer" aria-label={`Sisa waktu ${secondsLeft} detik`}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="11" r="7" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
            <path d="M8 1.5h4M10 11V6.8" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          {secondsLeft}
        </span>
        <svg className="l01-roof" viewBox="0 0 720 46" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
            <path d="M0 2h720v12H0Z" fill="#009FE3" />
            <path d="M0 14h720v7H0Z" fill="#0073A8" />
            <path d="m262 2 9 8-6 5 8 6M352 2l-6 9 9 4-4 6M452 2l7 8-7 5 6 6" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
          </g>
          {[273, 351, 458].map((x) => (
            <path
              key={x}
              className="l01-drop"
              d={`M${x} 24c-3 5-5 7-5 10a5 5 0 0 0 10 0c0-3-2-5-5-10Z`}
              fill="#BAE6FD"
              stroke={INK}
              strokeWidth="1.3"
            />
          ))}
        </svg>
        <div className="l01-folders" role="group" aria-label="Map di lemari">
          {folders.map((folder) => {
            const inHands = carried.includes(folder.id);
            const fate = sent ? fateOf(folder, carried) : null;
            const state = fate ? FATE_NAMES[fate] : inHands ? "kamu bawa" : "di lemari";
            return (
              <button
                key={folder.id}
                type="button"
                className={`l01-folder ${fate ? `l01-folder--${fate}` : ""} ${folder.id === mistake ? "l01-here" : ""}`}
                aria-label={`Map ${folder.title}, ${state}`}
                aria-describedby={`l01-${folder.id}`}
                aria-pressed={inHands}
                aria-disabled={sent || (full && !inHands)}
                onClick={() => onToggle(folder.id)}
              >
                <strong>{folder.title}</strong>
                <span id={`l01-${folder.id}`} className="l01-sheet">
                  {folder.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>
                {fate || inHands ? <span className="l01-tag">{state}</span> : null}
              </button>
            );
          })}
        </div>
      </div>
      <p className="l01-hint" aria-live="polite">
        {sent
          ? ""
          : secondsLeft === 0 && !full
            ? "Airnya sudah tinggi, tetapi kamu masih boleh memilih."
          : full
            ? "Tanganmu penuh. Ketuk map yang kamu bawa kalau mau menukarnya."
            : carried.length === 0
              ? "Ketuk map yang mau kamu bawa."
              : `Kamu membawa ${carried.length} map, masih cukup untuk ${HANDS_FULL - carried.length} lagi.`}
      </p>
    </section>
  );
}

/* ---------- Summary ---------- */

/** Records become a result; the way back does not exist. */
function SummaryArt() {
  return (
    <svg
      className="l01-summary-art"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Buku catatan diolah menjadi total dan rata-rata"
    >
      <ellipse cx="220" cy="150" rx="190" ry="8" fill="#EEF3F8" />
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="m34 40 108-16 12 9v100L46 149l-12-9Z" fill="#0073A8" />
        <path d="m34 40 108-16v100L34 140Z" fill="#FFFFFF" />
        <path d="m34 40 108-16v16L34 56Z" fill="#009FE3" />
        <path d="m290 34 112-14 12 9v92l-112 16-12-9Z" fill="#0073A8" />
        <path d="m290 34 112-14v92l-112 16Z" fill="#EBF8FE" />
        <path d="M312 110V82l18-2.5V107.5ZM340 106V58l18-2.5V103.5ZM368 102V70l18-2.5V99.5Z" fill="#FFC857" />
        <path d="M178 76h48V62l32 24-32 24V96h-48Z" fill="#FFC857" />
      </g>
      <g strokeWidth="4.5" strokeLinecap="round">
        <path d="m46 72 44-6.5M46 90l36-5.5M46 108l48-7M46 125l38-5.5" stroke="#B8C6D6" />
        <path d="m112 62 16-2.4M112 80l16-2.4M112 98l16-2.4M112 116l16-2.4" stroke="#0073A8" />
      </g>
    </svg>
  );
}

export function Langkah01({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-0-1", LESSON_01_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [guestRound, setGuestRound] = useState(0);
  const [given, setGiven] = useState<GivenPapers>(NOTHING_GIVEN);
  const [inHand, setInHand] = useState<Paper | null>(null);
  const [papersSent, setPapersSent] = useState(false);

  const [harvestRound, setHarvestRound] = useState(0);
  const [tap, setTap] = useState<NumberTap | null>(null);
  const [boardInput, setBoardInput] = useState(EMPTY_BOARD);
  const [calculator, setCalculator] = useState(CALCULATOR_OFF);
  const [boardSent, setBoardSent] = useState(false);

  const [cabinetRound, setCabinetRound] = useState(0);
  const [carried, setCarried] = useState<readonly string[]>([]);
  const [foldersSent, setFoldersSent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(LEAK_SECONDS);
  const [reading, setReading] = useState(true);

  const clockRuns = step === 2 && !reading && !foldersSent && !isCompleteView && secondsLeft > 0;
  useEffect(() => {
    if (!clockRuns) return;
    const tick = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(tick);
  }, [clockRuns, secondsLeft]);

  const save = () => {
    completeLangkah(0, 1)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const nextGuests = () => {
    setGuestRound(guestRound + 1);
    setGiven(NOTHING_GIVEN);
    setInHand(null);
    setPapersSent(false);
  };

  const nextHarvest = () => {
    setHarvestRound(harvestRound + 1);
    setTap(null);
    setBoardInput(EMPTY_BOARD);
    setCalculator(CALCULATOR_OFF);
    setBoardSent(false);
  };

  const nextCabinet = () => {
    setCabinetRound(cabinetRound + 1);
    setCarried([]);
    setFoldersSent(false);
    setSecondsLeft(LEAK_SECONDS);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    nextGuests();
    nextHarvest();
    nextCabinet();
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string };
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode;

  if (step === 0) {
    const current = guestCase(guestRound);
    const unhelped = unhelpedGuests(current, given);
    instruction = {
      task: "Dua tamu menunggu di mejamu. Kertas mana untuk siapa?",
      how: "Seret satu kertas ke setiap tamu, atau ketuk kertas lalu ketuk tamunya. Kertas yang sama boleh untuk keduanya.",
    };
    if (!papersSent) {
      primaryLabel = "Serahkan";
      primaryDisabled = given.includes(null);
      onPrimary = () => {
        setInHand(null);
        setPapersSent(true);
      };
    } else if (unhelped.length > 0) {
      feedback = {
        kind: "wrong",
        label: unhelped.length === 2 ? "Kedua tamu belum terbantu." : `${unhelped[0].who} belum terbantu.`,
        whyText: unhelped.map((guest) => guest.missing).join(" "),
      };
      primaryLabel = "Terima tamu lain";
      onPrimary = nextGuests;
    } else {
      feedback = {
        kind: "right",
        label: "Kedua tamu terbantu.",
        whyText: `Di daftar, satu baris untuk satu ${current.receiver}.`,
        term: { lead: "Catatan yang belum diolah seperti itu namanya", name: "Data mentah" },
      };
    }
    screen = (
      <GuestScreen
        current={current}
        given={given}
        inHand={inHand}
        sent={papersSent}
        onPick={(paper) => setInHand(inHand === paper ? null : paper)}
        onGive={(guest) => {
          if (papersSent || !inHand) return;
          setGiven(givePaper(given, guest, inHand));
          setInHand(null);
        }}
        onLift={setInHand}
        onDrop={(paper, guest) => {
          if (guest !== null) setGiven(givePaper(given, guest, paper));
          setInHand(null);
        }}
      />
    );
  } else if (step === 1) {
    const current = harvestCase(harvestRound);
    const consequence = tap === null ? null : tapConsequence(current, tap);
    instruction = {
      task: `${current.farmers[current.caller]} menelepon: “Panen ${current.crop} saya ${current.correct} kg, bukan ${current.records[current.caller]}.”`,
      how:
        tap === current.caller
          ? "Hitung total dan rata-rata yang baru dengan kalkulator, lalu ketuk kotaknya di papan."
          : "Ketuk satu angka yang harus diganti. Angka itu langsung berubah.",
    };
    primaryLabel = "Tulis di papan";
    primaryDisabled = boardInput.total === "" || boardInput.average === "";
    onPrimary = () => setBoardSent(true);
    const problem = boardSent ? boardProblem(current, boardInput) : null;
    if (consequence) {
      feedback = { kind: "wrong", label: consequence.label, whyText: consequence.why };
      primaryLabel = "Terima telepon lain";
      primaryDisabled = false;
      onPrimary = nextHarvest;
    } else if (problem) {
      feedback = { kind: "wrong", label: problem.label, whyText: problem.why };
      primaryLabel = "Hitung lagi";
      onPrimary = () => setBoardSent(false);
    } else if (boardSent) {
      const { total, average } = boardOf(correctedRecords(current));
      feedback = {
        kind: "right",
        label: `Papannya cocok lagi, ${total} dan ${average}.`,
        whyText: "Yang kamu betulkan adalah data mentah. Total dan rata-rata dihitung dari sana.",
        term: { lead: "Hasil olahan seperti itu namanya", name: "Statistik" },
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(2);
    }
    screen = (
      <HarvestScreen
        current={current}
        tap={tap}
        input={boardInput}
        sent={boardSent}
        calculator={calculator}
        onTap={(next) => tap === null && setTap(next)}
        onInput={setBoardInput}
        onCalculator={setCalculator}
      />
    );
  } else {
    const folders = cabinetFolders(cabinetRound);
    const loss = foldersSent ? leakLoss(folders, carried) : null;
    instruction = {
      task: "Atap bocor! Map mana yang kamu selamatkan?",
      how: "Airnya terus naik, dan tanganmu cukup untuk tiga map. Bawa yang paling rugi kalau hilang.",
    };
    if (!foldersSent) {
      primaryLabel = "Bawa keluar";
      primaryDisabled = carried.length < HANDS_FULL;
      onPrimary = () => setFoldersSent(true);
    } else if (loss) {
      feedback = { kind: "wrong", label: `${loss.folder.title} hilang.`, whyText: loss.why };
      primaryLabel = "Coba di lemari lain";
      onPrimary = nextCabinet;
    } else {
      feedback = {
        kind: "right",
        label: secondsLeft > 0 ? `Selamat semua, sisa ${secondsLeft} detik!` : "Semua isinya masih bisa kamu dapatkan.",
        whyText: "Statistik yang basah bisa dihitung lagi dari data mentah yang kamu bawa. Sebaliknya tidak bisa.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = (
      <LeakScreen
        folders={folders}
        carried={carried}
        sent={foldersSent}
        mistake={loss?.folder.id}
        secondsLeft={secondsLeft}
        onToggle={(id) => !foldersSent && setCarried(carryFolder(carried, id))}
      />
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="0.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_01_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      onInstructionToggle={setReading}
      canGoBack={step > 0}
      onBack={() => setStep(step - 1)}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Data dan Statistik"
          visual={<SummaryArt />}
          ruleText="Data mentah adalah catatan satu per satu. Statistik adalah data yang sudah diolah, hasilnya berupa angka."
          conceptNote={
            <>
              Rekap hanya bisa dibuat lagi kalau <strong>semua catatannya lengkap</strong>. Jadi simpan
              catatannya, jangan hanya rekapnya.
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
