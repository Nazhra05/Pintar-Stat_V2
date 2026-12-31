"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
  type IlaMoments,
} from "@/components/langkah/ila/ila-shell";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import { CalculatorIcon, useDeskCalculator } from "@/components/langkah/ila/desk-calculator";
import { Arrives, type Beat } from "@/components/langkah/ila/moments";
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  EMPTY_BOARD,
  LESSON_01_TOTAL_STEPS,
  NOTHING_GIVEN,
  boardHint,
  boardOf,
  boardProblem,
  boardStory,
  cabinetPairs,
  carryDoc,
  correctedRecords,
  fateOf,
  givePaper,
  guestCase,
  guestHint,
  guestStory,
  guestTask,
  harvestCase,
  harvestStory,
  leakHint,
  leakLoss,
  leakStory,
  remadeStatistics,
  tapHint,
  tapProblem,
  unhelpedGuests,
  type BoardInput,
  type Fate,
  type Doc,
  type GivenPapers,
  type Guest,
  type GuestCase,
  type HarvestCase,
  type NumberTap,
  type Pair,
  type Paper,
  type Scene as SceneName,
} from "@/domain/learning/kelas-0-1";
import { CARD, INK } from "./cards/card-0-1";
import "./langkah-0-1.css";

/* ---------- Drawings ---------- */

const SCENES: Readonly<Record<SceneName, string>> = {
  delivered: "house-parcel",
  returned: "parcels-back",
  sent: "truck",
  answered: "answer-chart",
  late: "late-count",
  lost: "house-unknown",
};

function WhatFollowed({ scene }: { readonly scene: SceneName }) {
  return <Scene className="l01-followed" name={SCENES[scene]} width={320} height={240} />;
}

/** A small paper, book or board in what is told. */
function Mini({ kind, title, children }: {
  readonly kind: "list" | "recap" | "book" | "board";
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <div className={`l01-mini l01-mini--${kind}`}>
      <strong>{title}</strong>
      {children}
    </div>
  );
}

function MiniRow({ name, value }: { readonly name: string; readonly value: number }) {
  return (
    <span className="l01-mini-row">
      {name} <b>{value} kg</b>
    </span>
  );
}

function MiniBoard({ records }: { readonly records: readonly number[] }) {
  const { total, average } = boardOf(records);
  return (
    <Mini kind="board" title="Papan">
      <MiniRow name="Total" value={total} />
      <MiniRow name="Rata-rata" value={average} />
    </Mini>
  );
}

/** The official name, put on the thing itself. */
function Stamp({ on, children }: { readonly on: boolean; readonly children: string }) {
  return <span className={`l01-stamp ${on ? "l01-stamp--on" : ""}`}>{children}</span>;
}

/** The farmers of screen 2 by how they are addressed. */
const farmerLook = (name: string): PersonName => (name.startsWith("Bu ") ? "resident" : "farmer");

/* ---------- Screen 1 ---------- */

/**
 * A paper on the desk: drag it to a guest, or tap it and then the guest. It returns to its place,
 * because the same paper may go to both.
 */
function DeskPaper({
  paper,
  inHand,
  asksToBePicked,
  onPick,
  onLift,
  onMove,
  onDrop,
  children,
}: {
  readonly paper: Paper;
  readonly inHand: boolean;
  /** How often a guest was tapped without a paper in the hand: each time the papers hop once. */
  readonly asksToBePicked: number;
  readonly onPick: () => void;
  readonly onLift: () => void;
  readonly onMove: (info: PanInfo) => void;
  readonly onDrop: (info: PanInfo) => void;
  readonly children: ReactNode;
}) {
  const dragged = useRef(false);
  // The paper shrinks towards the finger, so it hangs where the finger points
  const [grip, setGrip] = useState({ originX: 0.5, originY: 0.5 });
  return (
    <motion.div
      className="l01-desk-paper"
      drag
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
      onDrag={(_: unknown, info: PanInfo) => onMove(info)}
      onDragEnd={(_: unknown, info: PanInfo) => onDrop(info)}
    >
      <button
        key={asksToBePicked}
        type="button"
        className={`l01-paper l01-paper--${paper} ${asksToBePicked > 0 ? "l01-paper--hop" : ""}`}
        aria-labelledby={`l01-${paper}-title`}
        aria-describedby={`l01-${paper}-rows`}
        aria-pressed={inHand}
        // The click that follows a drag is not a tap
        onClick={() => !dragged.current && onPick()}
      >
        <strong id={`l01-${paper}-title`}>{PAPER_TITLES[paper]}</strong>
        <span id={`l01-${paper}-rows`} className="l01-rows">
          {children}
        </span>
      </button>
    </motion.div>
  );
}

const PAPER_NAMES: Readonly<Record<Paper, string>> = { list: "daftar", recap: "rekap" };
const PAPER_TITLES: Readonly<Record<Paper, string>> = { list: "Daftar nama", recap: "Rekap jumlah" };

function ListRows({ current }: { readonly current: GuestCase }) {
  return (
    <>
      {current.rows.map((row) => (
        <span key={row.name} className="l01-row">
          {row.name}, {row.address}
        </span>
      ))}
      <span className="l01-row">
        dan {current.total - current.rows.length} {current.receiver} lagi
      </span>
    </>
  );
}

function GuestScreen({
  current,
  given,
  inHand,
  onPick,
  onGive,
  onLift,
  onDrop,
}: {
  readonly current: GuestCase;
  readonly given: GivenPapers;
  readonly inHand: Paper | null;
  readonly onPick: (paper: Paper) => void;
  readonly onGive: (guest: number) => void;
  readonly onLift: (paper: Paper) => void;
  readonly onDrop: (paper: Paper, guest: number | null) => void;
}) {
  const guestsRef = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<number | null>(null);
  const [emptyTaps, setEmptyTaps] = useState(0);
  const guestAt = (info: PanInfo) => dropTargetAt(guestsRef.current?.children, info);
  const deskPaper = (paper: Paper, rows: ReactNode) => (
    <DeskPaper
      paper={paper}
      inHand={inHand === paper}
      asksToBePicked={emptyTaps}
      onPick={() => onPick(paper)}
      onLift={() => onLift(paper)}
      onMove={(info) => setOver(guestAt(info))}
      onDrop={(info) => {
        setOver(null);
        onDrop(paper, guestAt(info));
      }}
    >
      {rows}
    </DeskPaper>
  );

  return (
    <section className="ila-card l01-stage" aria-label="Dua tamu dan dua kertas">
      <div ref={guestsRef} className={`l01-pair ${inHand ? "l01-pair--open" : ""}`}>
        {current.guests.map((guest, i) => {
          const paper = given[i];
          return (
            <button
              key={guest.who}
              type="button"
              className={`l01-guest ${over === i ? "l01-guest--over" : ""}`}
              aria-label={`${guest.who}, ${paper ? `membawa ${PAPER_NAMES[paper]}` : "belum membawa kertas"}`}
              aria-describedby={`l01-guest-${i}`}
              onClick={() => (inHand ? onGive(i) : setEmptyTaps(emptyTaps + 1))}
            >
              <span className="l01-guest-art">
                <Person className="l01-person" name={guest.look} />
                {/* Where the paper goes */}
                <span className={`l01-slot ${paper ? `l01-slot--${paper}` : ""}`}>
                  {paper ? (paper === "list" ? "Daftar" : "Rekap") : null}
                </span>
              </span>
              <strong>{guest.who}</strong>
              <span id={`l01-guest-${i}`}>“{guest.says}”</span>
            </button>
          );
        })}
      </div>

      <div className="l01-pair">
        {deskPaper("list", <ListRows current={current} />)}
        {deskPaper(
          "recap",
          current.recap.map((row) => (
            <span key={row.place} className="l01-row">
              {row.place}{" "}
              <b>
                {row.count} {current.recapUnit}
              </b>
            </span>
          ))
        )}
      </div>
    </section>
  );
}

function guestBeats(round: number): readonly Beat[] {
  const { guests } = guestCase(round);
  const people = (named: number) =>
    guests.map((guest, i) => (
      <Arrives key={guest.who} on={named > i} className="l01-named">
        <Person className="l01-teller" name={guest.look} />
        <strong>{guest.who}</strong>
      </Arrives>
    ));
  const papers = (named: number) => (
    <>
      <Arrives on={named > 0}>
        <Mini kind="list" title={PAPER_TITLES.list}>
          <svg viewBox="0 0 128 66" aria-hidden="true">
            <path d="M30 13h76M30 33h60M30 53h70" stroke="#B8C6D6" strokeWidth="7" strokeLinecap="round" />
            <path d="M15 13h.1M15 33h.1M15 53h.1" stroke="#0073A8" strokeWidth="11" strokeLinecap="round" />
          </svg>
        </Mini>
      </Arrives>
      <Arrives on={named > 1}>
        <Mini kind="recap" title={PAPER_TITLES.recap}>
          <svg viewBox="0 0 128 66" aria-hidden="true">
            <path d="M32 60V8M64 60V24M96 60V34" stroke="#F59E0B" strokeWidth="18" />
          </svg>
        </Mini>
      </Arrives>
    </>
  );
  const story = guestStory(round);
  return story.map((say, i) => ({ say, scene: i === story.length - 1 ? people : papers }));
}

/* ---------- Screen 2 ---------- */

function HarvestScreen({
  current,
  tap,
  counting,
  input,
  sent,
  onTap,
  onInput,
}: {
  readonly current: HarvestCase;
  readonly tap: NumberTap | null;
  /** The record is right, now the board has to follow. */
  readonly counting: boolean;
  readonly input: BoardInput;
  readonly sent: boolean;
  readonly onTap: (tap: NumberTap) => void;
  readonly onInput: (input: BoardInput) => void;
}) {
  const { open, takeAndKeep } = useDeskCalculator();
  const corrected = tap === current.caller;
  const problem = sent ? boardProblem(current, input) : null;
  const board = boardOf(current.records);
  const caller = current.farmers[current.caller];

  const boardItem = (which: "total" | "average", name: string) => {
    if (counting) {
      return (
        <div className={`l01-board-item ${problem?.which === which ? "l01-here" : ""}`}>
          <label htmlFor={`l01-${which}`}>{name}</label>
          <s className="l01-old">{board[which]}</s>
          <span className="l01-new">
            <input
              id={`l01-${which}`}
              type="text"
              // The open calculator is the keyboard; the one of the phone would cover it
              inputMode={open ? "none" : "decimal"}
              autoComplete="off"
              maxLength={8}
              value={input[which]}
              disabled={sent}
              onClick={() => {
                // The average is worked out from the total
                const result = takeAndKeep();
                if (result !== null) onInput({ ...input, [which]: result });
              }}
              onChange={(event) => onInput({ ...input, [which]: event.target.value.replace(/[^\d,]/g, "") })}
            />{" "}
            kg
          </span>
        </div>
      );
    }
    const changed = tap === which;
    const value = changed ? current.correct : board[which];
    return (
      <div className="l01-board-item">
        <span>{name}</span>
        <button
          type="button"
          className={`l01-number ${changed ? "l01-here" : ""}`}
          aria-label={`${name} di papan, ${value} kg${changed ? ", baru kamu ganti" : ""}`}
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
      {counting ? null : (
        <div className="l01-call">
          <Person className="l01-person" name={farmerLook(caller)} />
          <p>
            <strong>{caller}</strong> “Panen saya {current.correct} kg, bukan {current.records[current.caller]} kg.”
          </p>
        </div>
      )}

      <div className={`l01-desk ${counting ? "l01-desk--counting" : ""}`}>
        <div className="l01-board" role="group" aria-label="Papan di kantor">
          <h2>Papan panen {current.crop}</h2>
          {boardItem("total", "Total")}
          {boardItem("average", "Rata-rata")}
        </div>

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
                  {changed && !counting ? <s>{current.records[i]}</s> : null}{" "}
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

function harvestBeats(round: number): readonly Beat[] {
  const current = harvestCase(round);
  const caller = current.farmers[current.caller];
  const office = (named: number) => (
    <>
      <Arrives on={named > 0}>
        <Mini kind="book" title="Buku catatan">
          {current.farmers.map((farmer, i) => (
            <MiniRow key={farmer} name={farmer} value={current.records[i]} />
          ))}
        </Mini>
      </Arrives>
      <Arrives on={named > 1}>
        <MiniBoard records={current.records} />
      </Arrives>
    </>
  );
  const call = (named: number) => (
    <Arrives on={named > 0} className="l01-duo">
      <Person className="l01-teller" name={farmerLook(caller)} />
      <Scene className="l01-followed l01-phone" name="phone-ringing" width={320} height={240} />
    </Arrives>
  );
  const story = harvestStory(round);
  return story.map((say, i) => ({ say, scene: i === story.length - 1 ? call : office }));
}

/* ---------- Screen 3 ---------- */

const FATE_NAMES: Readonly<Record<Fate, string>> = {
  saved: "selamat",
  remade: "bisa dibuat ulang",
  lost: "hilang",
};

/** The roof with the three leaks. */
function RoofArt() {
  return (
    <svg className="l01-roof" viewBox="0 0 720 46" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <image href={sceneSrc("leaking-roof")} width="720" height="46" />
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
  );
}

const PIE_COLORS = ["var(--color-brand-action)", "var(--color-yellow)", "var(--color-brand-border)"];

/** The rows of a document in its own form: records as they are written down, statistics as they are shown. */
function DocBody({ doc: { form, rows, heads } }: { readonly doc: Doc }) {
  const numbers = rows.map(([, value]) => Number(value));
  const most = Math.max(...numbers);
  if (form === "line") {
    const points = numbers.map((number, i) => [24 + i * 51, 62 - (number / most) * 42] as const);
    return (
      <svg className="l01-line" viewBox="0 0 150 84" role="img" aria-label={rows.map((row) => row.join(" ")).join(", ")}>
        <path d="M8 66h134" stroke="var(--color-ink-secondary)" strokeWidth="1.5" />
        <polyline points={points.join(" ")} fill="none" stroke="var(--color-brand-action)" strokeWidth="3.5" strokeLinejoin="round" />
        {points.map(([x, y], i) => (
          <g key={x} textAnchor="middle">
            <circle cx={x} cy={y} r="4.5" fill="var(--color-brand-action)" />
            <text x={x} y={y - 9} fontWeight="700">{rows[i][1]}</text>
            <text x={x} y="80">{rows[i][0]}</text>
          </g>
        ))}
      </svg>
    );
  }
  const sum = (some: readonly number[]) => some.reduce((a, b) => a + b, 0);
  const turnedAt = (i: number) => `${(sum(numbers.slice(0, i)) / sum(numbers)) * 100}%`;
  const slices = numbers.map((_, i) => `${PIE_COLORS[i]} ${turnedAt(i)} ${turnedAt(i + 1)}`);
  return (
    <span className={`l01-rows-${form}`}>
      {form === "pie" ? <i className="l01-pie" style={{ background: `conic-gradient(${slices.join(", ")})` }} /> : null}
      {heads ? (
        <span className="l01-heads">
          <span>{heads[0]}</span> <span>{heads[1]}</span>
        </span>
      ) : null}
      {rows.map(([name, value], i) => (
        <span key={name}>
          {form === "pie" ? <i className="l01-dot" style={{ background: PIE_COLORS[i] }} /> : null}
          <span>{name}</span>{" "}
          {/* The slices show the shares; there is no room for the numbers too */}
          <b className={form === "pie" ? "ila-sr-only" : undefined}>{value}</b>
          {form === "bars" ? <i className="l01-bar" style={{ width: `${(numbers[i] / most) * 100}%` }} /> : null}
        </span>
      ))}
    </span>
  );
}

function DocFace({ doc, tag }: { readonly doc: Doc; readonly tag: string | null }) {
  return (
    <>
      <strong>{doc.title}</strong>
      <span id={`l01-${doc.id}`} className="l01-doc-body">
        <DocBody doc={doc} />
      </span>
      {tag ? <span className="l01-tag">{tag}</span> : null}
    </>
  );
}

function leakBeats(round: number): readonly Beat[] {
  return [
    {
      say: leakStory(round),
      scene: (named) => (
        <div className="l01-leak">
          <Arrives on={named > 0}>
            <RoofArt />
          </Arrives>
          <Arrives on={named > 1} className="l01-leak-pairs">
            {[1, 2, 3].map((pair) => (
              <span key={pair}>
                <i /> atau <i />
              </span>
            ))}
          </Arrives>
        </div>
      ),
    },
  ];
}

function LeakScreen({
  pairs,
  carried,
  sent,
  mistake,
  onCarry,
}: {
  readonly pairs: readonly Pair[];
  readonly carried: readonly string[];
  readonly sent: boolean;
  /** The document that is told about next. */
  readonly mistake?: string;
  readonly onCarry: (doc: Doc) => void;
}) {
  return (
    <section className="ila-card l01-stage" aria-label="Lemari di bawah atap bocor">
      <div className="l01-cabinet">
        <RoofArt />
        <div className="l01-choices">
          {pairs.map(([first, second]) => {
            const choice = (doc: Doc) => {
              const inHands = carried.includes(doc.id);
              const fate = sent ? fateOf(doc, carried) : null;
              const state = fate ? FATE_NAMES[fate] : inHands ? "kamu bawa" : "di lemari";
              return (
                <button
                  type="button"
                  className={`l01-doc ${fate ? `l01-doc--${fate}` : ""} ${doc.id === mistake ? "l01-here" : ""}`}
                  aria-label={`${doc.title}, ${doc.topic.name}, ${state}`}
                  aria-describedby={`l01-${doc.id}`}
                  aria-pressed={inHands}
                  aria-disabled={sent}
                  onClick={() => onCarry(doc)}
                >
                  <DocFace doc={doc} tag={fate || inHands ? state : null} />
                </button>
              );
            };
            return (
              <div key={first.topic.id} className="l01-choice" role="group" aria-label={first.topic.name}>
                <h2>{first.topic.name}</h2>
                {choice(first)}
                <span className="l01-or">atau</span>
                {choice(second)}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- The Langkah ---------- */

/** How long what has changed on the stage is seen before it is told, in ms. */
const SEEN_MS = 900;
/** Three pairs to look at. */
const FATES_MS = 1800;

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
  // Saving refreshes the page, which then counts this Langkah as done; the way on stays the one of the start
  const [next] = useState({ href: nextHref, label: nextLabel });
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
  const [boardSent, setBoardSent] = useState(false);
  const corrected = tap === harvestCase(harvestRound).caller;
  const [counting, setCounting] = useState(false);
  // The new record is seen first
  useEffect(() => {
    if (!corrected) return;
    const timer = setTimeout(() => setCounting(true), SEEN_MS);
    return () => {
      clearTimeout(timer);
      setCounting(false);
    };
  }, [corrected]);

  const [cabinetRound, setCabinetRound] = useState(0);
  const [carried, setCarried] = useState<readonly string[]>([]);
  const [docsSent, setDocsSent] = useState(false);

  usePicturesReady([
    sceneSrc("phone-ringing"),
    ...Object.values(SCENES).map(sceneSrc),
    ...guestCase(guestRound).guests.flatMap(({ look }) => [personSrc(look, "glad"), personSrc(look, "worried")]),
  ]);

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
    setBoardSent(false);
  };

  const nextCabinet = () => {
    setCabinetRound(cabinetRound + 1);
    setCarried([]);
    setDocsSent(false);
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

  let moments: IlaMoments;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode;
  const tell = (kind: "right" | "wrong", after: number, beats: readonly (Beat & { readonly title: string })[]) => {
    feedback = { kind, label: beats[0].title };
    return { beats, after };
  };

  if (step === 0) {
    const current = guestCase(guestRound);
    const unhelped = unhelpedGuests(current, given);
    const after = (guest: Guest, mood: Mood) => (
      <div key={guest.who} className="l01-duo">
        <Person className="l01-teller" name={guest.look} mood={mood} />
        <WhatFollowed scene={guest.follows[given[current.guests.indexOf(guest)] ?? guest.needs]} />
      </div>
    );
    let result: IlaMoments["result"];
    if (!papersSent) {
      primaryLabel = "Serahkan";
      primaryDisabled = given.includes(null);
      onPrimary = () => {
        setInHand(null);
        setPapersSent(true);
      };
    } else if (unhelped.length > 0) {
      hint = guestHint(current, unhelped[0]);
      // Whoever was not helped says it, one after the other
      result = tell("wrong", 0, unhelped.map((guest) => ({
        title: `${guest.who} belum terbantu.`,
        say: `“${guest.complains}”`,
        spoken: true,
        scene: () => after(guest, "worried"),
      })));
      primaryLabel = "Terima tamu lain";
      onPrimary = nextGuests;
    } else {
      result = tell("right", 0, [{
        title: "Keduanya terbantu!",
        first: <div className="l01-both">{current.guests.map((guest) => after(guest, "glad"))}</div>,
        say: `Daftar nama berisi catatan tiap ${current.receiver} yang belum diolah. Catatan seperti ini disebut ^*data* *mentah.*`,
        scene: (named) => (
          <div className="l01-paper l01-paper--list l01-paper--told">
            <strong>{PAPER_TITLES.list}</strong>
            <span className="l01-rows">
              <ListRows current={current} />
            </span>
            <Stamp on={named > 0}>Data mentah</Stamp>
          </div>
        ),
      }]);
    }
    moments = { opening: { id: `guests-${guestRound}`, beats: guestBeats(guestRound) }, task: guestTask(current), result };
    screen = (
      <GuestScreen
        current={current}
        given={given}
        inHand={inHand}
        onPick={(paper) => setInHand(inHand === paper ? null : paper)}
        onGive={(guest) => {
          if (papersSent || !inHand) return;
          setGiven(givePaper(given, guest, inHand));
          setInHand(null);
        }}
        onLift={setInHand}
        onDrop={(paper, guest) => {
          if (guest !== null && !papersSent) setGiven(givePaper(given, guest, paper));
          setInHand(null);
        }}
      />
    );
  } else if (step === 1) {
    const current = harvestCase(harvestRound);
    const wrongTap = tap === null ? null : tapProblem(current, tap);
    const problem = boardSent ? boardProblem(current, boardInput) : null;
    let result: IlaMoments["result"];
    primaryLabel = "Tulis di papan";
    primaryDisabled = boardInput.total === "" || boardInput.average === "";
    onPrimary = () => setBoardSent(true);
    if (tap !== null && wrongTap) {
      const { title, farmer, says } = wrongTap;
      hint = tapHint(current, tap);
      result = tell("wrong", SEEN_MS, [{
        title,
        say: `“${says}”`,
        spoken: true,
        scene: () => (
          <div className="l01-duo">
            <Person className="l01-teller" name={farmerLook(farmer)} mood="worried" />
            <Mini kind={typeof tap === "number" ? "book" : "board"} title={typeof tap === "number" ? "Buku catatan" : "Papan"}>
              <MiniRow name={typeof tap === "number" ? farmer : tap === "total" ? "Total" : "Rata-rata"} value={current.correct} />
            </Mini>
          </div>
        ),
      }]);
      primaryLabel = "Terima telepon lain";
      primaryDisabled = false;
      onPrimary = nextHarvest;
    } else if (problem) {
      hint = boardHint(current, problem.which);
      result = tell("wrong", SEEN_MS, [{ title: problem.label, say: problem.why }]);
      primaryLabel = "Hitung lagi";
      onPrimary = () => setBoardSent(false);
    } else if (boardSent) {
      result = tell("right", SEEN_MS, [{
        title: "Papannya sudah cocok lagi!",
        say: "Total dan rata-rata dihitung dari catatan di buku. Hasil hitungan seperti ini disebut ^*statistik.*",
        scene: (named) => (
          <div className="l01-stamped">
            <MiniBoard records={correctedRecords(current)} />
            <Stamp on={named > 0}>Statistik</Stamp>
          </div>
        ),
      }]);
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(2);
    }
    moments = {
      opening: counting
        ? {
            id: `board-${harvestRound}`,
            beats: [{
              say: boardStory(current),
              scene: (named) => (
                <>
                  <Arrives on={named > 0}>
                    <MiniBoard records={current.records} />
                  </Arrives>
                  <Arrives on={named > 1} className="l01-calculator">
                    <CalculatorIcon />
                    Pakai kalkulator di kanan atas
                  </Arrives>
                </>
              ),
            }],
          }
        : { id: `harvest-${harvestRound}`, beats: harvestBeats(harvestRound) },
      // The word joiner keeps "rata-ratanya" on one line
      task: counting ? "Hitung ulang total dan rata-\u2060ratanya" : "Ketuk angka yang salah dicatat",
      result,
    };
    screen = (
      <HarvestScreen
        current={current}
        tap={tap}
        counting={counting}
        input={boardInput}
        sent={boardSent}
        onTap={(next) => tap === null && setTap(next)}
        onInput={setBoardInput}
      />
    );
  } else {
    const pairs = cabinetPairs(cabinetRound);
    const loss = docsSent ? leakLoss(pairs, carried) : null;
    let result: IlaMoments["result"];
    if (!docsSent) {
      primaryLabel = "Bawa keluar";
      primaryDisabled = carried.length < pairs.length;
      onPrimary = () => setDocsSent(true);
    } else if (loss) {
      hint = leakHint(loss.raw);
      result = tell("wrong", FATES_MS, [{
        title: `${loss.raw.title} hilang.`,
        say: loss.why,
        scene: () => (
          <div className="l01-shown">
            {loss.pair.map((doc) => {
              const fate = fateOf(doc, carried);
              return (
                <div key={doc.id} className={`l01-doc l01-doc--${fate}`}>
                  <DocFace doc={doc} tag={FATE_NAMES[fate]} />
                </div>
              );
            })}
          </div>
        ),
      }]);
      primaryLabel = "Coba di lemari lain";
      onPrimary = nextCabinet;
    } else {
      const { say, docs } = remadeStatistics(cabinetRound);
      result = tell("right", FATES_MS, [{
        title: "Semua data mentahnya selamat!",
        say,
        scene: (named) => (
          <div className="l01-shown">
            {docs.map((doc, i) => (
              <Arrives key={doc.id} on={named > i}>
                <div className="l01-doc">
                  <DocFace doc={doc} tag={null} />
                </div>
              </Arrives>
            ))}
          </div>
        ),
      }]);
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    moments = {
      opening: { id: `leak-${cabinetRound}`, beats: leakBeats(cabinetRound) },
      task: "Dari tiap pasang, selamatkan yang tidak bisa dibuat ulang",
      result,
    };
    screen = (
      <LeakScreen
        pairs={pairs}
        carried={carried}
        sent={docsSent}
        mistake={loss?.raw.id}
        onCarry={(doc) => !docsSent && setCarried(carryDoc(carried, doc))}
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
      moments={moments}
      howToCount={step === 1 && counting ? <><strong>Rata-rata</strong> = total ÷ banyaknya orang</> : undefined}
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
          nextHref={next.href}
          nextLabel={next.label}
          onReplay={handleReplay}
        />
      ) : (
        screen
      )}
    </IlaShell>
  );
}
