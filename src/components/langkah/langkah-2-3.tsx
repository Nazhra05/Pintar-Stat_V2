"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { readNumber, writeNumber } from "@/domain/learning/calculator";
import { MOTION_TOKENS } from "@/domain/learning/ila-motion";
import {
  LESSON_23_TOTAL_STEPS,
  REQUEST_IDS,
  STAFF,
  averageOf,
  boardOutcome,
  farOff,
  filesCaseOf,
  lineCaseOf,
  lineOutcome,
  medianOf,
  moveFiles,
  moveInLine,
  requestAnswer,
  requestCaseOf,
  requestProblem,
  requestReason,
  shareOutcome,
  turnOf,
  waitsCaseOf,
  type FilePlace,
  type RequestId,
  type ShareOutcome,
} from "@/domain/learning/kelas-2-3";
import { CARD } from "./cards/card-2-3";
import "./langkah-2-3.css";

/* ---------- People ---------- */

/** Who sits at the desks, in the order of `STAFF`. */
const STAFF_LOOKS: readonly PersonName[] = ["clerk", "analyst", "announcer", "head", "treasurer"];
const VISITORS: readonly PersonName[] = ["cleaner", "resident", "grandmother", "driver", "pupil", "courier", "storekeeper"];
const RINA: PersonName = "announcer";
/** Comes after the seven in the line. */
const NEXT_VISITOR: PersonName = "farmer";

/* ---------- Screen 1: five desks and their files ---------- */

const deskX = (desk: number) => 36 + desk * 72;
const HEAP = 5;

function Office({
  piles,
  share,
  outcome,
}: {
  readonly piles: readonly number[];
  /** Null until the files are handed out. */
  readonly share: number | null;
  readonly outcome: ShareOutcome | null;
}) {
  const files = moveFiles(piles, share);
  const counts = piles.map((_, desk) => files.filter(({ to }) => to.desk === desk).length);
  const onFloor = files.length - counts.reduce((a, b) => a + b, 0);
  const heaps = Math.ceil(onFloor / HEAP);
  // A very high pile is pressed together, so that it stays in the picture
  const lift = Math.min(5, 60 / Math.max(...counts, ...piles));
  const moodAt = (desk: number): Mood => {
    if (share === null) return "usual";
    if (outcome === null) return "glad";
    // Files on the floor, or in half, are everybody's trouble
    return outcome.desks.length === 0 || outcome.desks.includes(desk) ? "worried" : "usual";
  };
  const placeOf = ({ desk, level }: FilePlace) =>
    desk === null
      ? { x: 180 + (Math.floor(level / HEAP) - (heaps - 1) / 2) * 50, y: 220 - (level % HEAP) * 5 }
      : { x: deskX(desk) + 13, y: 111 - level * lift };
  return (
    <svg className="l23-office" viewBox="0 44 360 196" role="group" aria-label="Lima meja petugas">
      <rect y="104" width="360" height="136" rx="16" fill="#EEF3F8" />
      {STAFF.map((name, desk) => (
        <g key={name} role="img" aria-label={`Meja ${name}: ${counts[desk]} berkas`} transform={`translate(${deskX(desk)} 0)`}>
          {outcome?.desks.includes(desk) ? (
            <rect x="-34.5" y="50" width="69" height="138" rx="12" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
          ) : null}
          <image href={personSrc(STAFF_LOOKS[desk], moodAt(desk))} x="-38" y="48" width="50" height="60" />
          <image href={sceneSrc("office-desk")} x="-34" y="104" width="68" height="35" />
          <text y="160">{name}</text>
          <text y="179" className="l23-count">
            {counts[desk]} berkas
          </text>
        </g>
      ))}
      {onFloor > 0 ? (
        <rect
          role="img"
          aria-label={`Lantai: ${onFloor} berkas`}
          x={180 - heaps * 25}
          y="191"
          width={heaps * 50}
          height="45"
          rx="12"
          fill="#FFFBEB"
          stroke="#F59E0B"
          strokeWidth="2.5"
        />
      ) : null}
      <g aria-hidden="true">
        {files.map(({ id, from, to }, i) => (
          <motion.g
            key={id}
            initial={false}
            animate={placeOf(to)}
            transition={{ ...MOTION_TOKENS.springLayout, delay: from === to ? 0 : 0.2 + (i % 12) * 0.07 }}
          >
            <image href={sceneSrc("paper-file")} x="-15" y="-9" width="30" height="17" />
          </motion.g>
        ))}
      </g>
    </svg>
  );
}

/* ---------- Screen 2: Bu Rina and the board ---------- */

const LINE_START = 26;
const LINE_END = 334;
const within = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

/** When Bu Rina is at the counter, and when her name is called. */
function Timeline({
  minutes,
  first,
  again,
  mood,
}: {
  readonly minutes: number;
  readonly first: number;
  readonly again: number;
  readonly mood: Mood;
}) {
  const at = (minute: number) => within(LINE_START + (minute / (first + 25)) * (LINE_END - LINE_START), LINE_START, LINE_END);
  const [from, to, rina] = [at(first), at(again), at(minutes)];
  const what = minutes < first ? "Pergi" : "Kembali";
  const words = `${what} di menit ke-${writeNumber(minutes)}`;
  const called = `Dipanggil menit ke-${first} sampai ${again}`;
  return (
    <svg className="l23-timeline" viewBox="0 0 360 124" role="img" aria-label={`Bu Rina: ${words}. ${called}.`}>
      <text x={within(rina, 82, 278)} y="13" className="l23-count">
        {words}
      </text>
      <path d={`M${LINE_START} 88H${LINE_END}`} stroke="#0E1A2B" strokeWidth="3" strokeLinecap="round" />
      <rect x={from - 5} y="80" width={to - from + 10} height="16" rx="8" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.4" />
      <motion.g initial={{ x: LINE_START }} animate={{ x: rina }} transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}>
        <image href={personSrc(RINA, mood)} x="-26" y="17" width="52" height="62" />
      </motion.g>
      <text x={within((from + to) / 2, 116, 244)} y="116">
        {called}
      </text>
    </svg>
  );
}

function RinaAsks() {
  return (
    <div className="l23-asks">
      <Person className="l23-person" name={RINA} />
      <p>“Biasanya berapa lama menunggunya? Aku mau ke pasar dulu.”</p>
    </div>
  );
}

function YesterdaysVisitors({ waits }: { readonly waits: readonly number[] }) {
  return (
    <div className="l23-yesterday">
      <h2>Lama menunggu lima warga kemarin</h2>
      <ul>
        {waits.map((wait, i) => (
          <li key={i}>
            <Person className="l23-person" name={VISITORS[i + 1]} />
            <strong>{wait}</strong>
            <span>menit</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Screen 3: seven visitors who can change places ---------- */

const NEXT_MOODS = { open: "usual", wrong: "worried", right: "glad" } as const;

/** The board and the places in the line, in this order. */
function spotAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l23-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-spot]"), info);
}

function LineScreen({
  waits,
  line,
  picked,
  state,
  onLine,
  onPick,
}: {
  readonly waits: readonly number[];
  /** The visitors by their number, as they stand now. */
  readonly line: readonly number[];
  readonly picked: number | null;
  readonly state: "open" | "wrong" | "right";
  readonly onLine: (line: readonly number[]) => void;
  readonly onPick: (visitor: number | null) => void;
}) {
  const [held, setHeld] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const dragged = useRef(false);
  const locked = state !== "open";

  const bring = (visitor: number, spot: number | null) => {
    if (spot === 0) onPick(visitor);
    else if (spot !== null) onLine(moveInLine(line, line.indexOf(visitor), spot - 1));
    setHeld(null);
    setOver(null);
  };
  const tap = (visitor: number) => {
    if (held === null) setHeld(visitor);
    else if (held === visitor) setHeld(null);
    else bring(held, line.indexOf(visitor) + 1);
  };
  const step = (event: KeyboardEvent, visitor: number) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (by === undefined || locked) return;
    event.preventDefault();
    const to = line.indexOf(visitor) + by;
    if (to >= 0 && to < line.length) onLine(moveInLine(line, to - by, to));
  };

  let hint = "Ketuk warga, lalu ketuk papan atau tempat lain di barisan. Bisa juga diseret.";
  if (locked) hint = "";
  else if (held !== null) hint = `Warga yang menunggu ${waits[held]} menit mau dibawa ke mana?`;
  const written = picked === null ? null : waits[picked];

  return (
    <section className="ila-card l23-stage" aria-label="Barisan warga">
      <div className="l23-counter">
        <button
          type="button"
          data-spot
          className={`l23-board ${held !== null ? "l23-board--open" : ""} ${over === 0 ? "l23-over" : ""}`}
          aria-label={written === null ? "Papan, belum ditulis" : `Papan: biasanya menunggu ${written} menit`}
          disabled={locked}
          aria-disabled={held === null && picked === null}
          // With nobody in hand a tap wipes the board
          onClick={() => (held === null ? onPick(null) : bring(held, 0))}
        >
          <span>Biasanya menunggu</span>
          <strong className={state === "wrong" ? "l23-off" : ""}>{written ?? ""}</strong>
          <span>menit</span>
        </button>
        <div className={`l23-next ${state === "wrong" ? "l23-next--leaves" : ""}`}>
          <Person className="l23-person" name={NEXT_VISITOR} mood={NEXT_MOODS[state]} />
          <span>{state === "wrong" ? "pulang" : "warga berikutnya"}</span>
        </div>
      </div>
      <p className="l23-words">Pilih yang lama menunggunya tepat di tengah.</p>
      <ol className="l23-line">
        {line.map((visitor, place) => {
          const onBoard = visitor === picked;
          const middle = state === "right" && place === (line.length - 1) / 2;
          return (
            <motion.li
              key={visitor}
              layout="position"
              data-spot
              className={`${over === place + 1 ? "l23-over" : ""} ${middle ? "l23-middle" : ""} ${
                state === "wrong" && onBoard ? "l23-here" : ""
              }`}
              transition={MOTION_TOKENS.springLayout}
            >
              <motion.button
                type="button"
                className={`l23-visitor ${onBoard ? "l23-visitor--picked" : ""}`}
                aria-label={`Warga menunggu ${waits[visitor]} menit, tempat ${place + 1}${onBoard ? ", tertulis di papan" : ""}`}
                aria-pressed={held === visitor}
                disabled={locked}
                drag={!locked}
                dragSnapToOrigin
                dragMomentum={false}
                whileDrag={{ scale: 1.08, zIndex: 20 }}
                onPointerDown={() => {
                  dragged.current = false;
                }}
                onDragStart={() => {
                  dragged.current = true;
                  setHeld(visitor);
                }}
                onDrag={(event, info) => setOver(spotAt(event as Event, info))}
                onDragEnd={(event, info) => bring(visitor, spotAt(event as Event, info))}
                onKeyDown={(event) => step(event, visitor)}
                onClick={(event) => {
                  // The click that follows a drag is not a tap; one from the keyboard has no detail
                  if (dragged.current && event.detail > 0) return;
                  tap(visitor);
                }}
              >
                <Person className="l23-person" name={VISITORS[visitor]} />
                <strong>{waits[visitor]}</strong>
                <span>menit</span>
              </motion.button>
            </motion.li>
          );
        })}
      </ol>
      <p className="l23-hint" aria-live="polite">
        {hint}
      </p>
    </section>
  );
}

/* ---------- Screen 4: three requests ---------- */

const REQUEST_PICTURES: Readonly<Record<RequestId, string>> = {
  road: "road",
  walk: "health-centre",
  chairs: "rental-chair",
};

function RequestArt({ id }: { readonly id: RequestId }) {
  return <Scene className="l23-art" name={REQUEST_PICTURES[id]} width={224} height={168} />;
}

interface RequestText {
  readonly name: string;
  readonly words: string;
  readonly caption: string;
  readonly rows: readonly string[];
  readonly remark: string;
  readonly writeRow: (value: number) => string;
  /** Around the field: "Iuran tiap nagari Rp ... juta" */
  readonly before: string;
  readonly after: string;
  readonly writeAnswer: (written: string) => string;
}

const REQUESTS: Readonly<Record<RequestId, RequestText>> = {
  road: {
    name: "Iuran jalan",
    words: "Lima nagari memperbaiki jalannya bersama. Seluruh biayanya ditanggung sama besar.",
    caption: "Biaya perbaikan jalan",
    rows: ["Lubuk Gadang", "Pasir Talang", "Bidar Alam", "Lubuk Malako", "Koto Baru"],
    remark: "ada jembatan",
    writeRow: (value) => `Rp${value} juta`,
    before: "Iuran tiap nagari Rp",
    after: "juta",
    writeAnswer: (written) => `Rp${written} juta`,
  },
  walk: {
    name: "Puskesmas",
    words: "Puskesmas mengatur jam bukanya menurut lama warga biasanya berjalan ke sana.",
    caption: "Lama berjalan ke Puskesmas",
    rows: ["Yeni", "Rudi", "Mira", "Hasan", "Dewi"],
    remark: "di balik bukit",
    writeRow: (value) => `${value} menit`,
    before: "Biasanya berjalan",
    after: "menit",
    writeAnswer: (written) => `${written} menit`,
  },
  chairs: {
    name: "Penyuluhan",
    words: "Bulan depan ada penyuluhan lagi, dan kursinya harus disewa dulu.",
    caption: "Yang hadir di penyuluhan",
    rows: ["Juli", "Agustus", "September", "Oktober", "November"],
    remark: "hujan deras",
    writeRow: (value) => `${value} orang`,
    before: "Sewa",
    after: "kursi",
    writeAnswer: (written) => `${written} kursi`,
  },
};

function RequestList({ id, values }: { readonly id: RequestId; readonly values: readonly number[] }) {
  const { caption, rows, remark, writeRow } = REQUESTS[id];
  const far = farOff(values);
  return (
    <table className="l23-list">
      <caption>{caption}</caption>
      <tbody>
        {rows.map((name, row) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{writeRow(values[row])}</td>
            <td>{row === far ? remark : null}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Results({
  sent,
}: {
  readonly sent: readonly { readonly id: RequestId; readonly values: readonly number[]; readonly answer: number; readonly problem: string | null }[];
}) {
  return (
    <section className="ila-card" aria-label="Hasil jawabanmu">
      <ul className="l23-outcomes">
        {sent.map(({ id, values, answer, problem }) => {
          const { name, writeAnswer } = REQUESTS[id];
          return (
            <li key={id} className={problem ? "l23-outcome--wrong" : "l23-outcome--right"}>
              <RequestArt id={id} />
              <div>
                <p>{name}</p>
                <p>
                  <strong>{problem ?? `${writeAnswer(writeNumber(answer))}, pas.`}</strong>
                </p>
                {problem ? (
                  <>
                    <p>
                      Angkamu {writeAnswer(writeNumber(answer))}. Yang pas{" "}
                      <b>{writeAnswer(writeNumber(requestAnswer(id, values)))}</b>.
                    </p>
                    <p>{requestReason(id, values)}</p>
                  </>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly sent: boolean;
  /** Screens 1 and 2 use `one`; the last screen has a field for every request. */
  readonly answers: Readonly<Partial<Record<"one" | RequestId, string>>>;
  /** Screen 3. */
  readonly line: readonly number[];
  readonly picked: number | null;
}

const newWork = (round: number): Work => ({ round, sent: false, answers: {}, line: [0, 1, 2, 3, 4, 5, 6], picked: null });
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_23_TOTAL_STEPS }, () => newWork(0));
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

const AVERAGE_PAPER = "Rata-rata = jumlah semua angka : banyaknya angka";

export function Langkah23({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-2-3", LESSON_23_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  const [seen, setSeen] = useState<readonly RequestId[]>([REQUEST_IDS[0]]);
  const [shown, setShown] = useState<RequestId>(REQUEST_IDS[0]);

  usePicturesReady([
    ...STAFF_LOOKS.flatMap((name) => [personSrc(name, "glad"), personSrc(name, "worried")]),
    personSrc(NEXT_VISITOR, "glad"),
    personSrc(NEXT_VISITOR, "worried"),
  ]);

  const save = () => {
    completeLangkah(2, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const change = (next: Partial<Work>) => setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  const goTo = (next: number) => {
    setStep(next);
  };

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = () => {
    change({ sent: true });
    toTop();
  };

  const showRequest = (id: RequestId) => {
    setShown(id);
    if (!seen.includes(id)) setSeen([...seen, id]);
  };

  const firstRequest = () => {
    setSeen([REQUEST_IDS[0]]);
    setShown(REQUEST_IDS[0]);
  };

  const nextRound = () => {
    firstRequest();
    change(newWork(work.round + 1));
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    firstRequest();
    setWorks(works.map(({ round }) => newWork(round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  const typed = (key: "one" | RequestId) => work.answers[key] ?? "";
  const field = (key: "one" | RequestId, name: string, framed: boolean) => (
    <AmountInput
      name={name}
      value={typed(key)}
      locked={work.sent}
      framed={framed}
      onChange={(value) => change({ answers: { ...work.answers, [key]: value } })}
    />
  );

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button of the first three screens. */
  const judge = (
    ready: boolean,
    outcome: { readonly label: string; readonly why: string } | null,
    right: IlaDockFeedback,
    labels: { readonly send: string; readonly again: string }
  ) => {
    if (!work.sent) {
      primaryLabel = labels.send;
      primaryDisabled = !ready;
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = labels.again;
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => goTo(step + 1);
    }
  };

  if (step === 0) {
    const piles = filesCaseOf(work.round);
    const share = readNumber(typed("one"));
    const outcome = work.sent ? shareOutcome(piles, share) : null;
    instruction = {
      task: "Tentukan jatah yang sama untuk lima petugas.",
      how: "Berkasnya menumpuk di satu meja. Tulis berapa berkas untuk tiap petugas, lalu bagikan.",
    };
    hint = {
      explain: "Bayangkan semua berkas dikumpulkan jadi satu tumpukan, lalu dibagi sama banyak ke lima meja. Banyaknya berkas sekarang tertulis di bawah tiap nama.",
      ask: "Kalau kelima meja dijumlahkan, ada berapa berkas yang harus dibagi lima?",
    };
    judge(
      !Number.isNaN(share),
      outcome,
      {
        kind: "right",
        label: "Semua berkas punya meja.",
        whyText: `${averageOf(piles) * piles.length} berkas dibagi ${piles.length} petugas, jadi ${averageOf(piles)} berkas untuk tiap petugas. Totalnya pas.`,
        term: { lead: "Bagian yang sama besar untuk semua namanya", name: "Rata-rata" },
      },
      { send: "Bagikan berkas", again: "Coba berkas hari lain" }
    );
    screen = (
      <section className="ila-card l23-stage" aria-label="Lima meja dan berkasnya">
        <Office key={work.round} piles={piles} share={work.sent ? share : null} outcome={outcome} />
        <div>
          <p className="l23-words">Jatahnya sama, dan tidak ada berkas yang tertinggal.</p>
          <p className="l23-sentence">
            Tiap petugas {field("one", "Jatah tiap petugas", outcome !== null)} berkas
          </p>
        </div>
      </section>
    );
  } else if (step === 1) {
    const waits = waitsCaseOf(work.round);
    const minutes = readNumber(typed("one"));
    const outcome = work.sent ? boardOutcome(waits, minutes) : null;
    const [low, , , high, far] = [...waits].sort((a, b) => a - b);
    instruction = {
      task: "Tulis papan untuk warga yang menunggu.",
      how: "Lihat lama menunggu lima warga kemarin, lalu tulis berapa menit biasanya. Bu Rina percaya pada papanmu.",
    };
    hint = {
      explain: "“Biasanya” berarti yang dialami kebanyakan warga. Satu angka yang jauh sendiri menarik rata-rata menjauh dari sana. Lihat dulu angka-angka yang saling berdekatan.",
      ask: "Kebanyakan warga kemarin menunggu sekitar berapa menit?",
    };
    judge(
      !Number.isNaN(minutes),
      outcome,
      {
        kind: "right",
        label: "Bu Rina tidak ketinggalan giliran.",
        whyText: `Empat dari lima warga kemarin menunggu ${low} sampai ${high} menit. Satu warga menunggu ${far} menit karena berkasnya hilang, dan itu menarik rata-ratanya ke ${averageOf(waits)} menit.`,
      },
      { send: "Pasang papan", again: "Coba hari lain" }
    );
    screen = (
      <section className="ila-card l23-stage" aria-label="Papan di loket">
        <div className="l23-rina">{work.sent ? <Timeline minutes={minutes} {...turnOf(waits)} mood={outcome ? "worried" : "glad"} /> : <RinaAsks />}</div>
        <div className="l23-board">
          <span>Biasanya menunggu</span>
          {field("one", "Biasanya menunggu berapa menit", outcome !== null)}
          <span>menit</span>
        </div>
        <YesterdaysVisitors waits={waits} />
      </section>
    );
  } else if (step === 2) {
    const waits = lineCaseOf(work.round);
    const outcome = work.sent && work.picked !== null ? lineOutcome(waits, waits[work.picked]) : null;
    const solved = work.sent && outcome === null;
    instruction = {
      task: "Cari warga yang lama menunggunya tepat di tengah.",
      how: "Angkanya ditulis di papan untuk warga berikutnya. Warga di barisan ini boleh kamu pindahkan.",
    };
    hint = {
      explain: "Yang berdiri di tengah belum tentu yang lama menunggunya di tengah. Pindahkan warga sampai barisannya urut, dari yang paling sebentar sampai yang paling lama.",
      ask: "Setelah urut, siapa yang punya tiga warga di kiri dan tiga di kanannya?",
    };
    judge(
      work.picked !== null,
      outcome,
      {
        kind: "right",
        label: "Papannya pas untuk warga berikutnya.",
        whyText: `Kalau berbaris dari yang paling sebentar, yang di tengah menunggu ${medianOf(waits)} menit. Tiga warga ada di kirinya, tiga di kanannya.`,
        term: {
          lead: "Angka di tengah setelah diurutkan namanya",
          name: "Median",
          note: `Yang ${Math.max(...waits)} menit tidak menggesernya, selama apa pun ia menunggu.`,
        },
      },
      { send: "Pasang papan", again: "Coba warga hari lain" }
    );
    screen = (
      <LineScreen
        // Nobody is in hand when a new line comes
        key={work.round}
        waits={waits}
        line={solved ? [...work.line].sort((a, b) => waits[a] - waits[b]) : work.line}
        picked={work.picked}
        state={solved ? "right" : work.sent ? "wrong" : "open"}
        onLine={(line) => change({ line })}
        onPick={(picked) => change({ picked })}
      />
    );
  } else if (!work.sent) {
    const values = requestCaseOf(shown, work.round);
    const unseen = REQUEST_IDS.find((id) => !seen.includes(id));
    const { words, before, after } = REQUESTS[shown];
    instruction = {
      task: work.round === 0 ? "Tiga permintaan menunggu angkamu." : "Tiga permintaan baru menunggu angkamu.",
      how: "Isi satu angka untuk tiap permintaan, lalu kirim sekaligus. Akibatnya terlihat sesudah itu.",
    };
    if (unseen) {
      primaryLabel = "Permintaan berikutnya";
      onPrimary = () => {
        showRequest(unseen);
        toTop();
      };
    } else {
      primaryLabel = "Kirim tiga angka";
      primaryDisabled = REQUEST_IDS.some((id) => Number.isNaN(readNumber(typed(id))));
    }
    screen = (
      <section className="ila-card l23-stage" aria-label="Tiga permintaan">
        <div className="l23-tabs" role="group" aria-label="Pilih permintaan">
          {REQUEST_IDS.map((id) => (
            <button key={id} type="button" className="l23-tab" aria-pressed={id === shown} onClick={() => showRequest(id)}>
              <RequestArt id={id} />
              <span>
                {REQUESTS[id].name} <small>{typed(id) === "" ? "belum diisi" : REQUESTS[id].writeAnswer(typed(id))}</small>
              </span>
            </button>
          ))}
        </div>
        <p className="l23-words">{words}</p>
        <div>
          <RequestList id={shown} values={values} />
          <p className="l23-sentence">
            {before} {field(shown, `${before} berapa ${after}`, false)} {after}
          </p>
        </div>
      </section>
    );
  } else {
    const sent = REQUEST_IDS.map((id) => {
      const values = requestCaseOf(id, work.round);
      const answer = readNumber(typed(id));
      return { id, values, answer, problem: requestProblem(id, values, answer) };
    });
    const missed = sent.filter(({ problem }) => problem !== null).length;
    if (missed > 0) {
      hint = {
        explain: "Rata-rata cocok untuk jatah yang sama besar, karena semuanya terbagi habis. Median cocok untuk yang biasa terjadi, karena satu angka yang jauh sendiri tidak menggesernya.",
        ask: "Permintaan ini mencari jatah yang sama, atau yang biasa terjadi?",
      };
      feedback = { kind: "wrong", label: `${COUNT_WORDS[missed]} angka belum pas.` };
      primaryLabel = "Terima permintaan baru";
      onPrimary = nextRound;
    } else {
      feedback = {
        kind: "right",
        label: "Ketiga angkanya pas.",
        whyText:
          "Iuran jalan harus menutup seluruh biaya, jadi rata-rata. Untuk lama berjalan dan kursi, yang dicari yang biasa terjadi. Di sana ada satu angka yang jauh sendiri, jadi median.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = <Results sent={sent} />;
  }

  const howToCount = [
    "Jatah yang sama = jumlah semua berkas : banyaknya petugas",
    AVERAGE_PAPER,
    AVERAGE_PAPER,
    <>
      {AVERAGE_PAPER}
      <br />
      Median = urutkan dari yang terkecil, lalu ambil yang di tengah
    </>,
  ][step];

  return (
    <IlaShell
      title={title}
      stepId="2.3"
      howToCount={howToCount}
      resultCard
      currentStep={step}
      totalSteps={LESSON_23_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan angkamu."}
      canGoBack={step > 0}
      onBack={() => goTo(step - 1)}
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
