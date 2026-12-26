"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import { useDeskCalculator } from "@/components/langkah/ila/desk-calculator";
import { Person, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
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
  type GuestCase,
  type HarvestCase,
  type NumberTap,
  type Paper,
  type Scene,
} from "@/domain/learning/kelas-0-1";
import { CARD, INK } from "./cards/card-0-1";
import "./langkah-0-1.css";

/* ---------- Drawings ---------- */

const SCENES: Readonly<Record<Scene, string>> = {
  delivered: sceneSrc("house-parcel"),
  returned: sceneSrc("parcels-back"),
  sent: sceneSrc("truck"),
  answered: sceneSrc("answer-chart"),
  late: sceneSrc("late-count"),
  lost: sceneSrc("house-unknown"),
};

const PHONE = sceneSrc("phone-ringing");

/** What happened, sliding in beside the person. */
function SceneArt({ scene }: { readonly scene: Scene }) {
  const prefersReduced = Boolean(useReducedMotion());
  return (
    <motion.img
      className="l01-scene"
      src={SCENES[scene]}
      alt=""
      width={320}
      height={240}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -22 }}
      animate={{ opacity: 1, x: 0 }}
      transition={resolveMotionTransition("springLayout", prefersReduced)}
    />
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

/** The farmers of screen 2 by how they are addressed. */
const farmerLook = (name: string): PersonName => (name.startsWith("Bu ") ? "resident" : "farmer");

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
      onDrag={(_: unknown, info: PanInfo) => onMove(info)}
      onDragEnd={(_: unknown, info: PanInfo) => onDrop(info)}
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
  const guestAt = (info: PanInfo) => dropTargetAt(guestsRef.current?.children, info);
  const drop = (paper: Paper, info: PanInfo) => {
    setOver(null);
    onDrop(paper, guestAt(info));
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
              <span className={`l01-guest-art ${outcome ? "l01-guest-art--sent" : ""}`}>
                <Person
                  className="l01-person"
                  name={guest.look}
                  mood={!outcome ? "usual" : paper === guest.needs ? "glad" : "worried"}
                />
                {outcome ? <SceneArt scene={outcome.scene} /> : null}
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
          onMove={(info) => setOver(guestAt(info))}
          onDrop={(info) => drop("list", info)}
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
          onMove={(info) => setOver(guestAt(info))}
          onDrop={(info) => drop("recap", info)}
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

function HarvestScreen({
  current,
  tap,
  input,
  sent,
  onTap,
  onInput,
}: {
  readonly current: HarvestCase;
  readonly tap: NumberTap | null;
  readonly input: BoardInput;
  readonly sent: boolean;
  readonly onTap: (tap: NumberTap) => void;
  readonly onInput: (input: BoardInput) => void;
}) {
  const { open, takeAndKeep } = useDeskCalculator();
  const consequence = tap === null ? null : tapConsequence(current, tap);
  const corrected = tap === current.caller;
  const problem = corrected && sent ? boardProblem(current, input) : null;
  const solved = corrected && sent && problem === null;
  const board = boardOf(solved ? correctedRecords(current) : current.records);
  const caller = current.farmers[current.caller];

  /* eslint-disable-next-line @next/next/no-img-element */
  let art = <img className="l01-scene l01-phone" src={PHONE} alt="" width={320} height={240} />;
  let who = caller;
  let mood: Mood = "usual";
  let note = `${caller} menelepon: “Panen ${current.crop} saya ${current.correct} kg, bukan ${current.records[current.caller]}.”`;
  if (consequence) {
    art = <SceneArt key="consequence" scene={consequence.scene} />;
    note = consequence.stage;
    // Somebody whose record was changed for no reason comes to the office
    if (typeof tap === "number") who = current.farmers[tap];
    mood = "worried";
  } else if (solved) {
    art = <SceneArt key="solved" scene="answered" />;
    note = "Papan dan buku catatan cocok lagi.";
    mood = "glad";
  } else if (corrected) {
    art = <SceneArt key="stale" scene="late" />;
    note = "Papannya masih memakai hitungan lama. Hitung yang baru, lalu tulis di kotaknya.";
    mood = "thinking";
  }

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
        <span className="l01-call">
          <Person className="l01-person" name={farmerLook(who)} mood={mood} />
          {art}
        </span>
        <p>{note}</p>
      </div>

      <div className={`l01-desk ${corrected && !solved ? "l01-desk--counting" : ""}`}>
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

  const [cabinetRound, setCabinetRound] = useState(0);
  const [carried, setCarried] = useState<readonly string[]>([]);
  const [foldersSent, setFoldersSent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(LEAK_SECONDS);
  const [reading, setReading] = useState(true);

  usePicturesReady([
    PHONE,
    ...Object.values(SCENES),
    ...guestCase(guestRound).guests.flatMap(({ look }) => [personSrc(look, "glad"), personSrc(look, "worried")]),
  ]);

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
  let hint: IlaHint | undefined;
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
        // The faces of the guests show how it went
        window.scrollTo({ top: 0, behavior: "instant" });
      };
    } else if (unhelped.length > 0) {
      hint = {
        explain: "Daftar punya satu baris untuk setiap penerima, lengkap dengan alamatnya. Rekap hanya punya jumlah untuk setiap kecamatan.",
        ask: "Tamu yang ini butuh orangnya, atau jumlahnya?",
      };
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
          ? "Hitung total dan rata-rata yang baru, lalu tulis di papan."
          : "Ketuk satu angka yang harus diganti. Angka itu langsung berubah.",
    };
    primaryLabel = "Tulis di papan";
    primaryDisabled = boardInput.total === "" || boardInput.average === "";
    onPrimary = () => setBoardSent(true);
    const problem = boardSent ? boardProblem(current, boardInput) : null;
    if (consequence) {
      hint = {
        explain: "Total dan rata-rata di papan dihitung dari empat catatan di buku. Dua angka yang sama belum tentu berarti hal yang sama.",
        ask: "Telepon tadi tentang panen satu orang, atau panen semuanya?",
      };
      feedback = { kind: "wrong", label: consequence.label, whyText: consequence.why };
      primaryLabel = "Terima telepon lain";
      primaryDisabled = false;
      onPrimary = nextHarvest;
    } else if (problem) {
      hint = {
        explain: "Satu catatan sudah berubah, jadi total dan rata-ratanya ikut berubah. Jumlahkan keempat catatan yang sekarang, lalu bagi dengan banyaknya orang.",
        ask: "Apakah angka yang baru sudah ikut kamu jumlahkan?",
      };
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
        onTap={(next) => tap === null && setTap(next)}
        onInput={setBoardInput}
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
      hint = {
        explain: "Data mentah itu catatan satu per satu. Dari catatan, rekap bisa dihitung lagi. Dari rekap, catatannya tidak bisa kembali.",
        ask: "Mana yang tidak bisa dibuat ulang?",
      };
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
      howToCount={<><strong>Rata-rata</strong> = total ÷ banyaknya orang</>}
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
