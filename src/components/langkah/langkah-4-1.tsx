"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
  type IlaInstructionText,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { writeNumber } from "@/domain/learning/calculator";
import {
  COUNTED,
  COUNTED_WORDS,
  DECISIONS,
  DESTINATIONS,
  DESTINATION_NAMES,
  EMPTY_ANSWER,
  EMPTY_REPAIR,
  FIXERS,
  FIXER_NAMES,
  LESSON_41_TOTAL_STEPS,
  PLACES,
  RECEIVERS,
  RECEIVER_NAMES,
  REGISTER_RULE,
  SHEET_NAMES,
  SPOTS,
  SPOT_NAMES,
  canSendRepair,
  complaintHint,
  complaintResult,
  complaintsMissed,
  complaintsOf,
  decisionWords,
  deskHint,
  deskOf,
  deskOutcome,
  deskResult,
  isDecided,
  receiverWords,
  repairHint,
  repairOutcome,
  returnedCaseOf,
  shareCaseOf,
  shareHint,
  shareOutcome,
  spotWords,
  truckLoad,
  type Complaint,
  type ComplaintResult,
  type DeskAnswer,
  type DeskPicture,
  type DeskResult,
  type DeskTable,
  type Fixer,
  type Goods,
  type Outcome,
  type Receiver,
  type Repair,
  type RepairOutcome,
  type ReturnedCase,
  type SharePhase,
  type Spot,
} from "@/domain/learning/kelas-4-1";
import { CARD } from "./cards/card-4-1";
import "./langkah-4-1.css";

/* ---------- Pictures ---------- */

interface Picture {
  readonly scene: string;
  /** Somebody it is about, in front of it. */
  readonly person?: PersonName;
  readonly mood?: Mood;
}

function Art({ scene, person, mood }: Picture) {
  if (!person) return <Scene className="l41-art" name={scene} width={120} height={90} />;
  return (
    <div className="l41-art l41-art--person">
      <Scene name={scene} width={120} height={90} />
      <Person name={person} mood={mood} />
    </div>
  );
}

/** Far too little of something. */
const TINY_ART: Readonly<Record<Goods, string>> = {
  fish: "pond-few-fish",
  asphalt: "road-one-patch",
  rice: "queue-little-rice",
  water: "queue-little-water",
};

const DESK_ART: Readonly<Record<Exclude<DeskPicture, "tiny">, string>> = {
  returned: "report-returned",
  published: "portal-screen",
  "two-figures": "two-figures",
  short: "people-still-waiting",
  pile: "parcels-back",
  waiting: "people-and-clock",
};
/** From the offices that sent the three tables. */
const SENDERS: readonly PersonName[] = ["clerk", "storekeeper", "treasurer"];

type RepairPicture = RepairOutcome["picture"] | "arrived";

const REPAIR_ART: Readonly<Record<RepairPicture, string>> = {
  returned: "report-returned",
  short: "people-still-waiting",
  pile: "wheelchairs-in-rows",
  parked: "wheelchair-truck-garage",
  arrived: "wheelchair-truck",
};

const RECEIVER_ART: Readonly<Record<Receiver, Required<Omit<Picture, "mood">>>> = {
  bappeda: { scene: "office-purple", person: "office-head" },
  camat: { scene: "office-green-flag", person: "head" },
  yayasan: { scene: "wheelchair-truck-empty", person: "driver" },
  diskominfo: { scene: "portal-screen", person: "analyst" },
};

const SPOT_ART: Readonly<Record<Spot, string>> = {
  register: "bps-book",
  sent: "table-copies",
  portal: "portal-screen",
  template: "office-yellow",
};

/** Who wrote the three complaints. */
const WRITERS: readonly PersonName[] = ["resident", "farmer", "grandmother"];

/** How many different people there are in the crowd. */
const LOOKS = 5;

const bothMoods = (person: PersonName) => [personSrc(person, "glad"), personSrc(person, "worried")];

/** The pictures that only show after an answer, screen by screen. */
const AFTER_SENDING: readonly (readonly string[])[] = [
  [
    ...Object.values(RECEIVER_ART).flatMap(({ person }) => bothMoods(person)),
    ...bothMoods("grandmother"),
    personSrc("resident", "worried"),
    ...["phone-ringing", "wheelchair-truck", "wheelchair-truck-garage"].map(sceneSrc),
    ...Array.from({ length: LOOKS }, (_, look) => [sceneSrc(`wheelchair-user-${look}`), sceneSrc(`stool-user-${look}`)]).flat(),
  ],
  [...SENDERS.flatMap(bothMoods), ...[...Object.values(DESK_ART), ...Object.values(TINY_ART)].map(sceneSrc)],
  [...bothMoods("grandmother"), ...Object.values(REPAIR_ART).map(sceneSrc)],
  WRITERS.flatMap(bothMoods),
];

/** Someone who waits for a wheelchair: in it, or still on a stool. */
function Waiting({ look, served }: { readonly look: number; readonly served: boolean }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      className="l41-person"
      src={sceneSrc(`${served ? "wheelchair" : "stool"}-user-${look % LOOKS}`)}
      alt=""
      width={60}
      height={72}
      style={{ animationDelay: `${look * 40}ms` }}
      draggable={false}
    />
  );
}

/* ---------- Shared parts of the stage ---------- */

/** Where the learner sits and what is going on there; after sending, what happened. */
function Strip({
  art,
  title,
  wrong = false,
  children,
}: {
  readonly art: Picture;
  readonly title?: string;
  readonly wrong?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div className={`l41-strip ${wrong ? "l41-strip--wrong" : ""}`}>
      <Art {...art} />
      <div aria-live="polite">
        {title ? <h2>{title}</h2> : null}
        <p>{children}</p>
      </div>
    </div>
  );
}

/** One row for every place; `cell` replaces the figure of a single place. */
function PlaceTable({
  caption,
  unit,
  figures,
  cell,
  note,
}: {
  readonly caption: string;
  /** Null when the office did not write it: its place in the head stays empty. */
  readonly unit: string | null;
  readonly figures: readonly number[];
  readonly cell?: { readonly at: number; readonly content: ReactNode };
  /** With it the table has a column for remarks; null while that is empty. */
  readonly note?: { readonly at: number; readonly text: string } | null;
}) {
  return (
    <table className={`l41-table ${note === undefined ? "" : "l41-table--noted"}`}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Kecamatan</th>
          <th scope="col">
            Jumlah {unit === null ? <span className="l41-no-unit" role="img" aria-label="satuannya kosong" /> : `(${unit})`}
          </th>
          {note === undefined ? null : <th scope="col">Keterangan</th>}
        </tr>
      </thead>
      <tbody>
        {PLACES.map((place, i) => (
          <tr key={place}>
            <th scope="row">{place}</th>
            <td className="l41-figure">{cell?.at === i ? cell.content : writeNumber(figures[i])}</td>
            {note === undefined ? null : <td>{note?.at === i ? note.text : null}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Choices<T extends string>({
  name,
  options,
  words,
  value,
  locked,
  framed = false,
  onChange,
}: {
  readonly name: string;
  readonly options: readonly T[];
  readonly words: Readonly<Record<T, string>>;
  readonly value: T | null;
  readonly locked: boolean;
  /** The place the result card is about */
  readonly framed?: boolean;
  readonly onChange: (value: T) => void;
}) {
  return (
    <div className={`l41-choices ${framed ? "l41-here" : ""}`} role="group" aria-label={name}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          disabled={locked}
          onClick={() => onChange(option)}
        >
          {words[option]}
        </button>
      ))}
    </div>
  );
}

/* ---------- Screen 1 ---------- */

function receiverAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l41-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-receiver]"), info);
}

/** Tap it and then a receiver, or drag it there. There is always another copy. */
function CopyPile({
  held,
  onTap,
  onHover,
  onDrop,
}: {
  readonly held: boolean;
  readonly onTap: () => void;
  readonly onHover: (receiver: number | null) => void;
  readonly onDrop: (receiver: number | null) => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l41-pile"
      aria-label="Pegang salinan tabel"
      aria-pressed={held}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(receiverAt(event, info))}
      onDragEnd={(event, info) => onDrop(receiverAt(event, info))}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <Art scene="table-copies" />
      <span>Salinan tabel</span>
    </motion.button>
  );
}

function ShareScene({
  round,
  to,
  phase,
  onChange,
}: {
  readonly round: number;
  readonly to: readonly Receiver[];
  readonly phase: SharePhase;
  readonly onChange: (to: readonly Receiver[]) => void;
}) {
  const [held, setHeld] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const current = shareCaseOf(round);
  const { figures, late, real } = current;
  const place = PLACES[late];
  const load = truckLoad(current, to);
  const asking = phase === "asking";

  const give = (receiver: Receiver) => {
    if (!to.includes(receiver)) onChange([...to, receiver]);
    setHeld(false);
  };
  /** Askers with a copy of their own, or with nothing at all, did not get the correction in time. */
  const behind = (receiver: Receiver) =>
    phase === "done" && receiver !== "diskominfo" && (to.includes(receiver) || !to.includes("diskominfo"));
  const moodOf = (receiver: Receiver): Mood => {
    if (behind(receiver)) return "worried";
    return phase === "done" && to.includes("diskominfo") ? "glad" : "usual";
  };

  return (
    <>
      {asking ? (
        <Strip key="asking" art={{ scene: "desk-with-wheelchair" }} title="Kamu di Dinas Sosial">
          Bappeda, camat, dan yayasan meminta tabelmu. Mereka juga bisa membuka portal Diskominfo.
        </Strip>
      ) : null}
      {phase === "late" ? (
        <Strip key="late" art={{ scene: "phone-ringing", person: "resident", mood: "worried" }} title={`Besoknya, telepon dari ${place}`}>
          Ternyata yang butuh kursi roda {real} orang, bukan {figures[late]}. Tabelmu sudah kamu perbaiki.
        </Strip>
      ) : null}
      {phase === "done" ? (
        <div className="l41-arrival" aria-live="polite">
          <Art
            scene={REPAIR_ART[load === null ? "parked" : "arrived"]}
            person="grandmother"
            mood={load === real ? "glad" : "worried"}
          />
          <div className="l41-crowd">
            {Array.from({ length: real }, (_, i) => (
              <Waiting key={i} look={i} served={i < (load ?? 0)} />
            ))}
          </div>
          <p>
            {load === null
              ? `Truk ke ${place} belum berangkat.`
              : `Truk sampai di ${place} dengan ${load} kursi roda untuk ${real} orang.`}
          </p>
        </div>
      ) : null}
      <div className="l41-own">
        <PlaceTable
          caption="Kebutuhan kursi roda"
          unit="buah"
          figures={figures}
          cell={
            asking
              ? undefined
              : {
                  at: late,
                  content: (
                    <>
                      <s>{figures[late]}</s> {real}
                    </>
                  ),
                }
          }
        />
        {asking ? (
          <CopyPile
            held={held}
            onTap={() => setHeld(!held)}
            onHover={setOver}
            onDrop={(receiver) => {
              if (receiver !== null) give(RECEIVERS[receiver]);
              setOver(null);
            }}
          />
        ) : null}
      </div>
      <div className={`l41-receivers ${held ? "l41-receivers--open" : ""}`}>
        {RECEIVERS.map((receiver, i) => {
          const has = to.includes(receiver);
          const name = RECEIVER_NAMES[receiver];
          const words = receiverWords(current, to, receiver, phase);
          const action = has ? `Ambil kembali salinan dari ${name}` : `Beri salinan ke ${name}`;
          return (
            <button
              key={receiver}
              type="button"
              data-receiver={i}
              className={`l41-receiver ${over === i ? "l41-receiver--over" : ""} ${behind(receiver) ? "l41-here" : ""}`}
              aria-label={`${asking ? action : name}. ${words}`}
              disabled={!asking}
              onClick={() => (has && !held ? onChange(to.filter((one) => one !== receiver)) : give(receiver))}
            >
              <span className="l41-receiver-art">
                <Art {...RECEIVER_ART[receiver]} mood={moodOf(receiver)} />
                {has ? (
                  <span className="l41-copy">
                    <Art scene="table-copies" />
                  </span>
                ) : null}
              </span>
              <strong>{name}</strong>
              <span>{words}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ---------- Screen 2 ---------- */

function DeskRow({
  table,
  answer,
  onChange,
}: {
  readonly table: DeskTable;
  readonly answer: DeskAnswer;
  readonly onChange: (next: Partial<DeskAnswer>) => void;
}) {
  const { office, title, figures, at } = table;
  return (
    <div className="l41-desk-row" role="group" aria-label={`Tabel dari ${office}`}>
      <div>
        <h2>{office}</h2>
        <PlaceTable
          caption={title}
          unit={table.kind === "unitless" ? null : table.unit}
          figures={figures}
          note={table.kind === "explained" ? { at, text: table.note } : null}
        />
      </div>
      <div>
        <Choices
          name={`Tindakan untuk tabel ${office}`}
          options={DECISIONS}
          words={decisionWords(office)}
          value={answer.decision}
          locked={false}
          onChange={(decision) => onChange({ decision })}
        />
        {answer.decision === "fix" ? (
          <div className="l41-fix">
            <p>
              {PLACES[at]} jadi
              <AmountInput
                name={`Angka baru untuk ${PLACES[at]}, tabel ${office}`}
                value={answer.figure}
                locked={false}
                onChange={(figure) => onChange({ figure })}
              />
              {table.kind === "unitless" ? null : table.unit}
            </p>
            {table.kind === "unitless" ? (
              <Choices
                name={`Satuan untuk tabel ${office}`}
                options={["small", "large"]}
                words={table}
                value={answer.unit}
                locked={false}
                onChange={(unit) => onChange({ unit })}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DeskScene({
  tables,
  answers,
  results,
  onChange,
}: {
  readonly tables: readonly DeskTable[];
  readonly answers: readonly DeskAnswer[];
  /** Null until everything has been sent. */
  readonly results: readonly DeskResult[] | null;
  readonly onChange: (answers: readonly DeskAnswer[]) => void;
}) {
  if (results) {
    return results.map(({ right, picture, label }, i) => {
      const table = tables[i];
      // Too little is only sent of what has no unit
      const scene = picture !== "tiny" ? DESK_ART[picture] : table.kind === "unitless" ? TINY_ART[table.goods] : "";
      return (
        <Strip key={table.office} art={{ scene, person: SENDERS[i], mood: right ? "glad" : "worried" }} wrong={!right}>
          {label}
        </Strip>
      );
    });
  }
  return (
    <>
      <Strip art={{ scene: "desk-with-screen" }} title="Sekarang kamu duduk di Diskominfo">
        Tiga kantor mengirim tabel baru. Yang kamu terbitkan langsung dipakai orang.
      </Strip>
      {tables.map((table, i) => (
        <DeskRow
          key={table.office}
          table={table}
          answer={answers[i]}
          onChange={(next) => onChange(answers.map((answer, j) => (j === i ? { ...answer, ...next } : answer)))}
        />
      ))}
    </>
  );
}

/* ---------- Screen 3 ---------- */

const REPAIR_WORDS: Readonly<Record<RepairPicture, string>> = {
  returned: "Tabelnya ada di mejamu lagi.",
  short: "Di halaman masih ada yang menunggu.",
  pile: "Kursi roda berderet sampai ke jalan.",
  parked: "Truknya masih di garasi.",
  arrived: "Semua membawa pulang satu kursi roda.",
};

/** Five strokes at a time, as one counts on paper. */
function Tally({ count }: { readonly count: number }) {
  return (
    <svg className="l41-tally" viewBox="0 0 128 22" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const x = 4 + Math.floor(i / 5) * 30 + (i % 5) * 5;
        return (
          <path
            key={i}
            d={i % 5 === 4 ? `M${x - 23} 16 ${x + 1} 6` : `M${x} 3v16`}
            stroke="#0073A8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function Drawer({ sheets }: { readonly sheets: readonly [number, number] }) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState<0 | 1>(0);
  const behind = front === 0 ? 1 : 0;
  return (
    <div className="l41-drawer">
      <button type="button" className="l41-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Tutup laci" : "Buka laci"}
      </button>
      {open ? (
        <div className="l41-sheets">
          <button type="button" className="l41-sheet-behind" onClick={() => setFront(behind)}>
            {SHEET_NAMES[behind]}
          </button>
          <div className="l41-sheet" aria-live="polite">
            <h2>{SHEET_NAMES[front]}</h2>
            <p>{REGISTER_RULE}</p>
            <p className="l41-sheet-count">
              <Tally count={sheets[front]} />
              <strong>{sheets[front]} orang</strong>
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RepairScene({
  current,
  repair,
  sent,
  outcome,
  onChange,
}: {
  readonly current: ReturnedCase;
  readonly repair: Repair;
  readonly sent: boolean;
  readonly outcome: RepairOutcome | null;
  readonly onChange: (next: Partial<Repair>) => void;
}) {
  const { figures, at, sheets } = current;
  const picture = outcome?.picture ?? "arrived";
  return (
    <>
      {sent ? (
        <Strip key={picture} art={{ scene: REPAIR_ART[picture], person: "grandmother", mood: outcome ? "worried" : "glad" }} wrong={outcome !== null}>
          {REPAIR_WORDS[picture]}
        </Strip>
      ) : (
        <Strip key="returned" art={{ scene: "desk-with-wheelchair" }} title="Kamu kembali di Dinas Sosial">
          Tabelmu dikembalikan dengan dua pertanyaan.
        </Strip>
      )}
      <PlaceTable
        caption="Kebutuhan kursi roda"
        unit="buah"
        figures={figures}
        cell={{
          at,
          content: (
            <span className="l41-correction">
              <s>{figures[at]}</s>
              <AmountInput
                name={`Angka baru untuk ${PLACES[at]}`}
                value={repair.figure}
                locked={sent}
                framed={outcome?.part === "figure"}
                onChange={(figure) => onChange({ figure })}
              />
            </span>
          ),
        }}
      />
      <div className="l41-notes">
        <p>
          <strong>“{figures[at]} ini benar?”</strong> tanya Diskominfo
        </p>
        <p>
          <strong>“Siapa saja yang dihitung?”</strong> tanya BPS, lewat Diskominfo
        </p>
      </div>
      <Drawer sheets={sheets} />
      <div className="l41-question">
        <p>Yang dihitung di tabel ini</p>
        <Choices
          name="Yang dihitung di tabel ini"
          options={COUNTED}
          words={COUNTED_WORDS}
          value={repair.counted}
          locked={sent}
          framed={outcome?.part === "counted"}
          onChange={(counted) => onChange({ counted })}
        />
      </div>
      <div className="l41-question">
        <p>Kirim tabelnya ke</p>
        <Choices
          name="Kirim tabelnya ke"
          options={DESTINATIONS}
          words={DESTINATION_NAMES}
          value={repair.to}
          locked={sent}
          framed={outcome?.part === "to"}
          onChange={(to) => onChange({ to })}
        />
      </div>
    </>
  );
}

/* ---------- Screen 4 ---------- */

function ComplaintScene({
  complaints,
  view,
  fixers,
  onView,
  onChoose,
}: {
  readonly complaints: readonly Complaint[];
  readonly view: number;
  readonly fixers: readonly (Fixer | null)[];
  readonly onView: (view: number) => void;
  readonly onChoose: (fixer: Fixer) => void;
}) {
  const [opened, setOpened] = useState<readonly string[]>([]);
  const complaint = complaints[view];
  return (
    <>
      <div className="l41-tabs" role="group" aria-label="Pilih keluhan">
        {complaints.map(({ topic }, i) => {
          const fixer = fixers[i];
          return (
            <button key={topic.name} type="button" className="l41-tab" aria-pressed={i === view} onClick={() => onView(i)}>
              {topic.name}
              <span>{fixer ? `ke ${FIXER_NAMES[fixer]}` : "belum dipilih"}</span>
            </button>
          );
        })}
      </div>
      <Strip art={{ scene: "letter", person: WRITERS[view], mood: "thinking" }}>“{complaint.topic.letter(String(complaint.portal))}”</Strip>
      <div className="l41-spots">
        {SPOTS.map((spot) => {
          const key = `${view} ${spot}`;
          const open = opened.includes(key);
          const { figure, words } = spotWords(complaint, spot);
          return (
            <button
              key={key}
              type="button"
              className="l41-spot"
              aria-expanded={open}
              onClick={() => setOpened(open ? opened.filter((one) => one !== key) : [...opened, key])}
            >
              <strong>{SPOT_NAMES[spot]}</strong>
              {open ? (
                <>
                  {figure === undefined ? null : <b>{figure}</b>}
                  <span>{words}</span>
                </>
              ) : (
                <Art scene={SPOT_ART[spot]} />
              )}
            </button>
          );
        })}
      </div>
      <div className="l41-question">
        <p>Yang harus membetulkan</p>
        <Choices
          name="Yang harus membetulkan"
          options={FIXERS}
          words={FIXER_NAMES}
          value={fixers[view]}
          locked={false}
          onChange={onChoose}
        />
      </div>
    </>
  );
}

function Results({
  complaints,
  results,
}: {
  readonly complaints: readonly Complaint[];
  readonly results: readonly ComplaintResult[];
}) {
  return (
    <section className="ila-card" aria-label="Balasan suratmu">
      <ul className="l41-outcomes">
        {results.map(({ right, label, why, yours, real }, i) => (
          <li key={complaints[i].topic.name} className={right ? "l41-outcome--right" : "l41-outcome--wrong"}>
            <Person name={WRITERS[i]} mood={right ? "glad" : "worried"} />
            <h2>{complaints[i].topic.name}</h2>
            <p>{label}</p>
            {yours ? (
              <dl>
                <dt>Suratmu ke</dt>
                <dd>{yours}</dd>
                <dt>Yang bisa membetulkan</dt>
                <dd>{real}</dd>
              </dl>
            ) : null}
            {why ? <p>{why}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/* ---------- The Langkah ---------- */

/** One screen: which case, what was chosen, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly to: readonly Receiver[];
  /** On screen 1 the table is sent twice; this is the second time. */
  readonly corrected: boolean;
  readonly answers: readonly DeskAnswer[];
  readonly repair: Repair;
  readonly fixers: readonly (Fixer | null)[];
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  to: [],
  corrected: false,
  answers: [EMPTY_ANSWER, EMPTY_ANSWER, EMPTY_ANSWER],
  repair: EMPTY_REPAIR,
  fixers: [null, null, null],
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_41_TOTAL_STEPS }, () => newWork(0));

export function Langkah41({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-4-1", LESSON_41_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  /** Which complaint of screen 4 is open. */
  const [view, setView] = useState(0);
  usePicturesReady(AFTER_SENDING[step]);

  const save = () => {
    completeLangkah(4, 1)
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
  const nextRound = () => {
    setView(0);
    changeAndLook(newWork(round + 1));
  };
  const showView = (next: number) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setView(0);
    setWorks(works.map((one) => newWork(one.round + 1)));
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

  /** The result card and the button after sending, on the first three screens. */
  const judge = (outcome: Outcome | null, retryLabel: string, retry: () => void, right: IlaDockFeedback) => {
    if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = retry;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const current = shareCaseOf(round);
    const phase: SharePhase = !sent ? "asking" : work.corrected ? "done" : "late";
    instruction = {
      task: "Bagikan tabel kursi rodamu.",
      onStage:
        phase === "late"
          ? "Kirim perbaikannya ke penerima yang sama."
          : "Angkanya masih bisa berubah. Siapa yang perlu menerima salinannya?",
      how: "Seret salinannya ke satu penerima atau lebih, atau ketuk penerimanya.",
    };
    if (phase === "asking") {
      primaryLabel = "Kirim tabelnya";
      primaryDisabled = work.to.length === 0;
    } else if (phase === "late") {
      primaryLabel = "Kirim perbaikannya";
      onPrimary = () => changeAndLook({ corrected: true });
    } else {
      const outcome = shareOutcome(current, work.to);
      if (outcome) hint = shareHint(current, work.to);
      judge(outcome, "Coba dengan angka baru", nextRound, {
        kind: "right",
        label: `Semua memakai angka ${current.real}.`,
        whyText:
          "Bappeda, camat, dan yayasan membuka portal waktu mereka perlu. Di sana tabelmu sudah yang baru.",
        term: {
          lead: "Kantor yang memeriksa dan menayangkan data semua kantor namanya",
          name: "Walidata",
          note: "Tiap daerah punya satu. Di sini Diskominfo.",
        },
      });
    }
    screen = (
      <section className="ila-card l41-stage" aria-label="Meja kerjamu di Dinas Sosial">
        <ShareScene round={round} to={work.to} phase={phase} onChange={(to) => change({ to })} />
      </section>
    );
  } else if (step === 1) {
    const tables = deskOf(round);
    const { answers } = work;
    const results = sent ? tables.map((table, i) => deskResult(table, answers[i])) : null;
    instruction = {
      task: "Periksa tiga tabel yang masuk.",
      onStage: "Boleh terbit, atau harus ditanyakan dulu ke kantornya?",
      how: "Pilih satu tindakan untuk tiap tabel, lalu kirim ketiganya sekaligus.",
    };
    if (results) {
      const missed = results.findIndex(({ right }) => !right);
      if (missed >= 0) hint = deskHint(tables[missed], answers[missed]);
      judge(deskOutcome(results), "Terima tabel baru", nextRound, {
        kind: "right",
        label: "Dua tabel ditanyakan, satu tayang.",
        whyText:
          "Catatannya ada di kantor pengirim, jadi mereka yang membetulkan. Angka yang aneh tetapi sudah dijelaskan boleh tayang.",
        term: {
          lead: "Melihat dulu apakah data dari kantor lain sudah sesuai namanya",
          name: "Pemeriksaan data",
          note: "Yang belum sesuai dikembalikan untuk diperbaiki.",
        },
      });
    } else {
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = !tables.every((table, i) => isDecided(table, answers[i]));
    }
    screen = (
      <section className="ila-card l41-stage" aria-label="Meja kerjamu di Diskominfo">
        <DeskScene tables={tables} answers={answers} results={results} onChange={(next) => change({ answers: next })} />
      </section>
    );
  } else if (step === 2) {
    const current = returnedCaseOf(round);
    const [first, second] = current.sheets;
    const outcome = sent ? repairOutcome(current, work.repair) : null;
    instruction = {
      task: "Bereskan tabel yang kembali.",
      onStage: "Cocokkan tabelmu dengan catatan di laci.",
      how: "Jawab kedua pertanyaan di bawah tabel, lalu pilih ke mana kamu mengirimnya.",
    };
    if (sent) {
      if (outcome) hint = repairHint(current, work.repair, outcome.part);
      judge(outcome, "Perbaiki lagi", () => changeAndLook({ sent: false }), {
        kind: "right",
        label: `${first + second} orang pulang dengan kursi roda.`,
        whyText: `Di catatanmu ada ${first} dan ${second} orang. Diskominfo menayangkan tabel barumu dan meneruskan jawabanmu ke BPS.`,
        term: {
          lead: "Kantor yang menghasilkan dan memperbaiki datanya namanya",
          name: "Produsen Data",
          note: "Untuk tabel ini, Dinas Sosial.",
        },
      });
    } else {
      primaryLabel = "Kirim tabelnya";
      primaryDisabled = !canSendRepair(work.repair);
    }
    screen = (
      <section className="ila-card l41-stage" aria-label="Tabelmu yang dikembalikan">
        <RepairScene
          current={current}
          repair={work.repair}
          sent={sent}
          outcome={outcome}
          onChange={(next) => change({ repair: { ...work.repair, ...next } })}
        />
      </section>
    );
  } else {
    const complaints = complaintsOf(round);
    const { fixers } = work;
    if (!sent) {
      instruction = {
        task: "Selesaikan tiga keluhan.",
        onStage: "Buka keempat tempatnya. Di tempat siapa masalahnya mulai?",
        how: "Tiga angka kantormu di portal diprotes. Pilih siapa yang harus membetulkan tiap angka.",
      };
      if (view + 1 < complaints.length) {
        primaryLabel = "Keluhan berikutnya";
        onPrimary = () => showView(view + 1);
      } else {
        primaryLabel = "Kirim ketiganya";
        primaryDisabled = fixers.includes(null);
      }
      screen = (
        <section className="ila-card l41-stage" aria-label="Tiga keluhan">
          <ComplaintScene
            key={round}
            complaints={complaints}
            view={view}
            fixers={fixers}
            onView={showView}
            onChoose={(fixer) => change({ fixers: fixers.map((one, i) => (i === view ? fixer : one)) })}
          />
        </section>
      );
    } else {
      const results = complaints.flatMap((complaint, i) => {
        const chosen = fixers[i];
        return chosen ? [complaintResult(complaint, chosen)] : [];
      });
      const missed = complaintsMissed(results);
      if (missed) {
        hint = complaintHint(complaints[results.findIndex(({ right }) => !right)]);
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Terima keluhan baru";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Ketiga keluhan beres.",
          whyText: "Kamu mencari di mana angkanya mulai berbeda. Di situ pula ia dibetulkan.",
          term: {
            lead: "BPS membina kantor lain dan menjelaskan arti kolom. Perannya disebut",
            name: "Pembina Data",
          },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <Results complaints={complaints} results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="4.1"
      howToCount="Ketuk angka pertama, tandanya, lalu angka berikutnya. Ketuk kotak isian untuk menulis hasilnya."
      resultCard
      currentStep={step}
      totalSteps={LESSON_41_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini balasan untuk suratmu."}
      canGoBack={step > 0}
      onBack={() => (instruction && step === 3 && view > 0 ? showView(view - 1) : setStep(step - 1))}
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
