"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  HANDS_FULL,
  LESSON_01_TOTAL_STEPS,
  NOTHING_GIVEN,
  boardOf,
  cabinetFolders,
  carryFolder,
  correctedRecords,
  fateOf,
  givePaper,
  guestCase,
  harvestCase,
  isNewTotal,
  leakLoss,
  tapConsequence,
  unhelpedGuests,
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

/** The paper in the hand of a guest. */
function HeldPaper({ paper }: { readonly paper: Paper }) {
  const prefersReduced = Boolean(useReducedMotion());
  return (
    <motion.svg
      key={paper}
      className="l01-held"
      viewBox="0 0 34 42"
      aria-hidden="true"
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 70, scale: 1.5 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={resolveMotionTransition("springLayout", prefersReduced)}
    >
      <path d="M4 5 27 2l4 34-23 4Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      {paper === "list" ? (
        <path
          d="m9 11 15-2M10 17l15-2M10.6 23l15-2M11.3 29l15-2M12 35l15-2"
          stroke="#0073A8"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <path d="m13 34-1-11M20 33l-2-21M27 32l-1.5-14" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
      )}
    </motion.svg>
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

const PAPER_NAMES: Readonly<Record<Paper, string>> = { list: "daftar", recap: "rekap" };

function GuestScreen({
  current,
  given,
  inHand,
  sent,
  onPick,
  onGive,
}: {
  readonly current: GuestCase;
  readonly given: GivenPapers;
  readonly inHand: Paper | null;
  readonly sent: boolean;
  readonly onPick: (paper: Paper) => void;
  readonly onGive: (guest: number) => void;
}) {
  let hint = "Ketuk kertas yang mau kamu berikan.";
  if (sent) hint = "";
  else if (inHand) hint = `Sekarang ketuk tamu yang menerima ${PAPER_NAMES[inHand]} itu.`;
  else if (!given.includes(null)) hint = "Kertasnya masih bisa kamu tukar.";

  return (
    <section className="ila-card l01-stage" aria-label="Dua tamu dan dua kertas">
      <div className="l01-pair">
        {current.guests.map((guest, i) => {
          const paper = given[i];
          const outcome = sent && paper ? guest.outcomes[paper] : null;
          const tone = !outcome ? "" : paper === guest.needs ? "l01-guest--right" : "l01-guest--wrong";
          return (
            <button
              key={guest.who}
              type="button"
              className={`l01-guest ${inHand ? "l01-guest--open" : ""} ${tone}`}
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
        <button
          type="button"
          className="l01-paper"
          aria-labelledby="l01-list-title"
          aria-describedby="l01-list-rows"
          aria-pressed={inHand === "list"}
          disabled={sent}
          onClick={() => onPick("list")}
        >
          <strong id="l01-list-title">
            Daftar {current.total} {current.receiver} penerima {current.goods}
          </strong>
          <span id="l01-list-rows" className="l01-rows">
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
          </span>
        </button>
        <button
          type="button"
          className="l01-paper"
          aria-labelledby="l01-recap-title"
          aria-describedby="l01-recap-rows"
          aria-pressed={inHand === "recap"}
          disabled={sent}
          onClick={() => onPick("recap")}
        >
          <strong id="l01-recap-title">Rekap penerima {current.goods}</strong>
          <span id="l01-recap-rows" className="l01-rows">
            {current.recap.map((row) => (
              <span key={row.place} className="l01-row">
                <span>{row.place}</span>
                <span className="l01-count">
                  {row.count} {current.recapUnit}
                </span>
              </span>
            ))}
          </span>
        </button>
      </div>
    </section>
  );
}

/* ---------- Screen 2 ---------- */

function HarvestScreen({
  current,
  tap,
  typed,
  totalSent,
  onTap,
  onType,
}: {
  readonly current: HarvestCase;
  readonly tap: NumberTap | null;
  readonly typed: string;
  readonly totalSent: boolean;
  readonly onTap: (tap: NumberTap) => void;
  readonly onType: (value: string) => void;
}) {
  const consequence = tap === null ? null : tapConsequence(current, tap);
  const corrected = tap === current.caller;
  const solved = corrected && totalSent && isNewTotal(current, typed);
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
    note = `Catatan ${caller} sudah dibetulkan. Papannya masih memakai hitungan lama.`;
  }

  const boardNumber = (which: "total" | "average", name: string) => {
    const changed = tap === which;
    const value = changed ? current.correct : board[which];
    const stale = corrected && !solved;
    const state = changed ? ", baru kamu ganti" : stale ? ", hitungan lama" : solved ? ", hitungan baru" : "";
    return (
      <button
        type="button"
        className={`l01-number ${changed ? "l01-here" : ""} ${stale ? "l01-number--stale" : ""}`}
        aria-label={`${name} di papan, ${value} kg${state}`}
        aria-disabled={tap !== null}
        onClick={() => onTap(which)}
      >
        <span key={value} className={changed || solved ? `l01-changed l01-changed--${which}` : ""}>
          {value}
        </span>{" "}
        kg
      </button>
    );
  };

  return (
    <section className="ila-card l01-stage" aria-label={`Panen ${current.crop}`}>
      <div className={`l01-note ${consequence ? "l01-note--wrong" : ""}`} aria-live="polite">
        {art}
        <p>{note}</p>
      </div>

      <div className="l01-desk">
        <div className="l01-board" role="group" aria-label="Papan di kantor">
          <h2>Papan panen {current.crop}</h2>
          <div className="l01-board-item">
            <span>Total</span>
            {boardNumber("total", "Total")}
            {corrected && !solved ? (
              <span className={`l01-new-total ${totalSent ? "l01-here" : ""}`}>
                <label htmlFor="l01-total">Total baru</label>
                <input
                  id="l01-total"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  value={typed}
                  disabled={totalSent}
                  onChange={(event) => onType(event.target.value.replace(/\D/g, ""))}
                />
                kg
              </span>
            ) : null}
          </div>
          <div className="l01-board-item">
            <span>Rata-rata</span>
            {boardNumber("average", "Rata-rata")}
          </div>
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
  onToggle,
}: {
  readonly folders: readonly Folder[];
  readonly carried: readonly string[];
  readonly sent: boolean;
  /** The folder the result card talks about */
  readonly mistake?: string;
  readonly onToggle: (id: string) => void;
}) {
  const full = carried.length === HANDS_FULL;
  return (
    <section className="ila-card l01-stage" aria-label="Lemari di bawah atap bocor">
      <div className="l01-cabinet">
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
  const [typed, setTyped] = useState("");
  const [totalSent, setTotalSent] = useState(false);

  const [cabinetRound, setCabinetRound] = useState(0);
  const [carried, setCarried] = useState<readonly string[]>([]);
  const [foldersSent, setFoldersSent] = useState(false);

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
    setTyped("");
    setTotalSent(false);
  };

  const nextCabinet = () => {
    setCabinetRound(cabinetRound + 1);
    setCarried([]);
    setFoldersSent(false);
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
      how: "Beri setiap tamu satu kertas. Kertas yang sama boleh untuk keduanya.",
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
      />
    );
  } else if (step === 1) {
    const current = harvestCase(harvestRound);
    const consequence = tap === null ? null : tapConsequence(current, tap);
    instruction = {
      task: `${current.farmers[current.caller]} menelepon: “Panen ${current.crop} saya ${current.correct} kg, bukan ${current.records[current.caller]}.”`,
      how:
        tap === current.caller
          ? "Hitung total yang baru, lalu tulis di papan."
          : "Ketuk satu angka yang harus diganti. Angka itu langsung berubah.",
    };
    primaryLabel = "Tulis di papan";
    primaryDisabled = typed === "";
    onPrimary = () => setTotalSent(true);
    if (consequence) {
      feedback = { kind: "wrong", label: consequence.label, whyText: consequence.why };
      primaryLabel = "Terima telepon lain";
      primaryDisabled = false;
      onPrimary = nextHarvest;
    } else if (totalSent && !isNewTotal(current, typed)) {
      feedback = {
        kind: "wrong",
        label: `Total di papan sekarang ${Number(typed)} kg.`,
        whyText: "Itu belum cocok dengan empat catatan di buku.",
      };
      primaryLabel = "Perbaiki total";
      onPrimary = () => setTotalSent(false);
    } else if (totalSent) {
      const { total, average } = boardOf(correctedRecords(current));
      feedback = {
        kind: "right",
        label: `Papannya ikut berubah, ${total} dan ${average}.`,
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
        typed={typed}
        totalSent={totalSent}
        onTap={(next) => tap === null && setTap(next)}
        onType={setTyped}
      />
    );
  } else {
    const folders = cabinetFolders(cabinetRound);
    const loss = foldersSent ? leakLoss(folders, carried) : null;
    instruction = {
      task: "Atap bocor! Map mana yang kamu selamatkan?",
      how: "Tanganmu cukup untuk tiga map. Bawa yang paling rugi kalau hilang.",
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
        label: "Semua isinya masih bisa kamu dapatkan.",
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
