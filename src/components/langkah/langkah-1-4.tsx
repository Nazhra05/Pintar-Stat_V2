"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import { useDeskCalculator } from "@/components/langkah/ila/desk-calculator";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { readNumber } from "@/domain/learning/calculator";
import {
  BOATS,
  CALLS,
  KECAMATAN,
  LESSON_14_TOTAL_STEPS,
  averageOf,
  boatsGoTo,
  cellWords,
  clockAt,
  handoverOf,
  handoverResults,
  handoverRight,
  kitchenOutcome,
  knownSoFar,
  measured,
  nightLooks,
  nightOf,
  nightOutcome,
  phoneAnswer,
  pumpCaseOf,
  pumpOutcome,
  recapTotal,
  shelterRecapOf,
  toldInBook,
  typeInCell,
  type Cell,
  type GaugedPlace,
  type Handover,
  type HandoverReport,
  type Kecamatan,
  type Night,
  type PlaceLook,
  type PumpOutcome,
  type ShelterRecap,
} from "@/domain/learning/kelas-1-4";
import { CARD } from "./cards/card-1-4";
import "./langkah-1-4.css";

/* ---------- Fields ---------- */

/** A whole number that can also be emptied again, so the keyboard of the phone always stays at hand. */
function CellInput({
  name,
  value,
  untouched,
  locked = false,
  onChange,
}: {
  readonly name: string;
  readonly value: string;
  readonly untouched: boolean;
  readonly locked?: boolean;
  readonly onChange: (value: string) => void;
}) {
  const { take } = useDeskCalculator();
  return (
    <input
      aria-label={name}
      className={`l14-input ${untouched ? "l14-input--untouched" : ""}`}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={3}
      value={value}
      disabled={locked}
      onClick={() => {
        const result = take();
        if (result !== null) onChange(typeInCell(result));
      }}
      onChange={(event) => onChange(typeInCell(event.target.value))}
    />
  );
}

/** One cell of the board. Its name says whether it was never touched, emptied or filled. */
function BoardCell({
  place,
  cell,
  locked,
  onChange,
}: {
  readonly place: Kecamatan;
  readonly cell: Cell;
  readonly locked: boolean;
  readonly onChange: (cell: Cell) => void;
}) {
  return (
    <CellInput
      name={`Rumah terendam di ${place}, ${cellWords(cell)}`}
      value={cell ?? ""}
      untouched={cell === null}
      locked={locked}
      onChange={onChange}
    />
  );
}

function Board({
  rows,
  locked,
  onCell,
}: {
  readonly rows: readonly { readonly name: Kecamatan; readonly cell: Cell }[];
  readonly locked: boolean;
  readonly onCell: (row: number, cell: Cell) => void;
}) {
  return (
    <table className="l14-table l14-board">
      <caption>Papan: rumah terendam</caption>
      <tbody>
        {rows.map(({ name, cell }, row) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>
              <BoardCell place={name} cell={cell} locked={locked} onChange={(next) => onCell(row, next)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- What the boats find ---------- */

function Boat() {
  return <Scene name="rescue-boat" width={120} height={90} />;
}

const PLACE_WORDS: Readonly<Record<PlaceLook, string>> = {
  unknown: "gelap, belum terlihat",
  helped: "terendam, perahu sudah datang",
  short: "terendam, perahu datang tetapi tidak cukup untuk semua",
  waiting: "terendam, warga menunggu di atap",
  dry: "kering",
  "dry-visited": "kering, tetapi perahu datang",
};

/** A house on its own piece of land: dark until the boats have been out, then dry or in the water. */
function House({
  land,
  onRoof = false,
  boat = false,
}: {
  readonly land: "unknown" | "dry" | "water";
  readonly onRoof?: boolean;
  readonly boat?: boolean;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  return (
    <span className="l14-house">
      <Scene name={`flood-${land}`} width={232} height={232} />
      {onRoof ? <Scene className="l14-wave" name="flood-roof-waver" width={232} height={232} /> : null}
      {boat ? (
        <motion.span
          className="l14-house-boat"
          initial={prefersReduced ? { x: 0, y: 0 } : { x: "-125%", y: "-70%" }}
          animate={{ x: 0, y: 0 }}
          transition={{ duration: prefersReduced ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Boat />
        </motion.span>
      ) : null}
    </span>
  );
}

const landOf = (look: PlaceLook) =>
  look === "unknown" ? "unknown" : look === "dry" || look === "dry-visited" ? "dry" : "water";

function Places({ places }: { readonly places: readonly { readonly name: Kecamatan; readonly look: PlaceLook }[] }) {
  return (
    <ul className={`l14-places ${places.length > 5 ? "l14-places--all" : ""}`}>
      {places.map(({ name, look }) => (
        <li key={name} className={look === "waiting" || look === "short" ? "l14-place--waiting" : ""}>
          <House
            // The boat sets out when the look changes
            key={look}
            land={landOf(look)}
            onRoof={look === "waiting" || look === "short"}
            boat={look === "helped" || look === "short" || look === "dry-visited"}
          />
          <span>{name}</span>
          <span className="ila-sr-only">{PLACE_WORDS[look]}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Screen 1 ---------- */

function CrewSays({ mood, children }: { readonly mood: Mood; readonly children: ReactNode }) {
  return (
    <div className="l14-crew" role="status">
      <Person name="rescuer" mood={mood} />
      <p>{children}</p>
    </div>
  );
}

function NightScreen({
  night,
  report,
  board,
  sent,
  solved,
  onCell,
}: {
  readonly night: Night;
  /** The last report that came in; the one after all of them is the silence. */
  readonly report: number;
  readonly board: readonly Cell[];
  readonly sent: boolean;
  readonly solved: boolean;
  readonly onCell: (row: number, cell: Cell) => void;
}) {
  const looks = sent ? nightLooks(night, board) : null;
  const atPost = sent ? BOATS - boatsGoTo(board).length : BOATS;
  const quiet = report === night.arrivals.length;
  const full = board.every((cell) => cell !== null && cell !== "");
  return (
    <section className="ila-card l14-stage" aria-label="Malam banjir">
      <div className="l14-scene" aria-live="polite">
        <div className="l14-post">
          <span aria-hidden="true">
            {Array.from({ length: BOATS }, (_, i) => (
              <span key={i} className={i < atPost ? "" : "l14-boat--gone"}>
                <Boat />
              </span>
            ))}
          </span>
          {sent ? <Person name="rescuer" mood={solved ? "glad" : "worried"} /> : null}
          <p>
            {atPost === 0 ? "Semua perahu sudah berangkat." : `${atPost} perahu ${sent ? "tinggal" : "siap"} di pos.`}
          </p>
        </div>
        <Places places={night.places.map(({ name }, row) => ({ name, look: looks?.[row] ?? "unknown" }))} />
      </div>
      <div className="l14-desk">
        <div className="l14-radio">
          <h2>Kabar di radio</h2>
          <ol aria-live="polite">
            {night.arrivals.slice(0, report + 1).map((row, i) => {
              const { name, houses } = night.places[row];
              return (
                <li key={name}>
                  <time>{clockAt(i)}</time>
                  <span>
                    <strong>{name}:</strong> {houses === 0 ? "tidak ada rumah yang terendam" : `${houses} rumah terendam`}
                  </span>
                </li>
              );
            })}
            {quiet ? (
              <li>
                <time>{clockAt(report)}</time>
                <span>Radio sepi. Tidak ada kabar lagi.</span>
              </li>
            ) : null}
          </ol>
          {quiet && !sent ? (
            <CrewSays mood={full ? "usual" : "thinking"}>
              {full ? "Kami siap berangkat." : "Papannya masih ada yang kosong, sudah bisa berangkat?"}
            </CrewSays>
          ) : null}
        </div>
        <Board
          rows={night.places.map(({ name }, row) => ({ name, cell: board[row] }))}
          locked={sent}
          onCell={onCell}
        />
      </div>
    </section>
  );
}

/* ---------- Screens 2 and 3: what is asked and what came of it ---------- */

function Strip({
  art,
  wrong,
  children,
}: {
  readonly art: ReactNode;
  readonly wrong: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div className={`l14-strip ${wrong ? "l14-strip--wrong" : ""}`} aria-live="polite">
      <span>{art}</span>
      <p>{children}</p>
    </div>
  );
}

/* ---------- Screen 2 ---------- */

const KITCHEN_MOODS = { planned: "usual", short: "worried", asking: "thinking", enough: "glad" } as const;
type KitchenLook = keyof typeof KITCHEN_MOODS;

function Kitchen({ look }: { readonly look: KitchenLook }) {
  return (
    <>
      <Person name="cook" mood={KITCHEN_MOODS[look]} />
      <Scene className="l14-pot" name={`kitchen-${look}`} width={200} height={180} />
      {look === "enough" ? <Scene className="l14-pot l14-steam" name="kitchen-steam" width={200} height={180} /> : null}
    </>
  );
}

/** All kecamatan, for who asks. With phones on the screen where somebody can still be called. */
function KecamatanBook({
  label,
  calls,
  phone,
}: {
  readonly label: string;
  readonly calls?: readonly Kecamatan[];
  readonly phone?: { readonly off: boolean; readonly answer: (name: Kecamatan) => string; readonly onCall: (name: Kecamatan) => void };
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="l14-book">
      <button type="button" className="l14-book-cover" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Scene name="bps-book" width={320} height={240} />
        {label}
      </button>
      {open ? (
        <ul className={phone ? "" : "l14-book-names"}>
          {KECAMATAN.map((name) => {
            const called = calls?.includes(name) ?? false;
            return (
              <li key={name}>
                <span>
                  {name}
                  {called ? (
                    <strong className="l14-said" role="status">
                      {phone?.answer(name)}
                    </strong>
                  ) : null}
                </span>
                {phone ? (
                  <button
                    type="button"
                    className="l14-phone"
                    aria-label={`Telepon ${name}${called ? ", sudah ditelepon" : ""}`}
                    aria-disabled={called || phone.off}
                    onClick={() => !called && !phone.off && phone.onCall(name)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M7.2 3.5 9.8 8 7.9 10c1.2 2.7 3.4 4.9 6.1 6.1l2-1.9 4.5 2.6c-.3 2.3-2 3.9-4.2 3.7C9.5 19.9 4.1 14.5 3.5 7.7 3.3 5.5 4.9 3.8 7.2 3.5Z"
                        fill="#FFFFFF"
                        stroke="#0E1A2B"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

const KITCHEN_WORDS: Readonly<Record<KitchenLook, string>> = {
  planned: "Dapur umum menunggu angkamu sebelum mulai memasak.",
  short: "Pagi hari, sebagian piring masih kosong.",
  asking: "Dapur belum bisa mulai memasak.",
  enough: "Sarapannya sudah dimasak dan dibagikan.",
};

function KitchenScreen({
  recap,
  calls,
  look,
  fields,
  onCall,
}: {
  readonly recap: ShelterRecap;
  readonly calls: readonly Kecamatan[];
  readonly look: KitchenLook;
  readonly fields: ReactNode;
  readonly onCall: (name: Kecamatan) => void;
}) {
  const left = CALLS - calls.length;
  return (
    <section className="ila-card l14-stage" aria-label="Sarapan pengungsi">
      <Strip art={<Kitchen look={look} />} wrong={look === "short" || look === "asking"}>
        {KITCHEN_WORDS[look]}
      </Strip>
      <div className="l14-desk">
        <div className="l14-column">
          <table className="l14-table l14-recap">
            <caption>Rekap pengungsi malam ini</caption>
            <tbody>
              {recap.rows.map(({ name, people }) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{people}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td>{recapTotal(recap)}</td>
              </tr>
            </tfoot>
          </table>
          <KecamatanBook
            label="Buku telepon kecamatan"
            calls={calls}
            phone={{
              off: left === 0 || look !== "planned",
              answer: (name) => phoneAnswer(recap, name),
              onCall,
            }}
          />
          <p className="l14-calls" role="status">
            {left === 0 ? "Waktu untuk menelepon sudah habis." : `Masih sempat menelepon ${left} kali.`}
          </p>
        </div>
        <div className="l14-column">
          {fields}
        </div>
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

function Pump({ working }: { readonly working: boolean }) {
  return (
    <>
      <Scene name="water-pump" width={224} height={168} />
      {working ? <Scene className="l14-jet" name="water-pump-jet" width={224} height={168} /> : null}
    </>
  );
}

function PumpScreen({
  places,
  outcome,
  solved,
  field,
}: {
  readonly places: readonly GaugedPlace[];
  readonly outcome: PumpOutcome | null;
  readonly solved: boolean;
  readonly field: (row: number) => ReactNode;
}) {
  const real = places.map((place) => averageOf(measured(place)));
  const best = real.indexOf(Math.max(...real));
  const sentTo = solved ? best : (outcome?.sentTo ?? null);
  const elsewhere = sentTo !== null && sentTo !== best;
  let words = "Pompanya hanya satu, untuk tempat dengan rata-rata air tertinggi.";
  if (elsewhere) words = `Pompa bekerja di ${places[sentTo].name}. Air di ${places[best].name} belum turun.`;
  else if (sentTo !== null) words = `Pompa bekerja di ${places[best].name}.`;
  else if (outcome) words = "Pompanya masih di gudang.";
  return (
    <section className="ila-card l14-stage" aria-label="Tinggi air">
      <Strip art={elsewhere ? <House land="water" onRoof /> : <Pump working={sentTo !== null} />} wrong={outcome !== null}>
        {words}
      </Strip>
      <div className="l14-gauged">
        {places.map(({ name, gauges }, row) => (
          <div key={name} className="l14-gauged-place" role="group" aria-label={name}>
            <h2>{name}</h2>
            <ul>
              {gauges.map((cm, i) => (
                <li key={i}>
                  <Scene name={`water-gauge-${cm ?? "silent"}`} width={100} height={132} />
                  <span aria-hidden="true">{cm ?? "?"}</span>
                  <span className="ila-sr-only">{cm === null ? "belum berkabar" : `${cm} cm`}</span>
                </li>
              ))}
            </ul>
            <span className="l14-average">
              Rata-rata
              <span>{field(row)} cm</span>
            </span>
          </div>
        ))}
        <p className="l14-calls">Tinggi air dalam cm. Tongkat dengan tanda ? belum berkabar.</p>
      </div>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

function MessageBook({ rows }: Handover) {
  return (
    <div className="l14-radio">
      <h2>Buku pesan malam ini</h2>
      <ul>
        {rows.map(({ name, message }) =>
          message === null ? null : (
            <li key={name}>
              <span>
                <strong>{name}:</strong> {message === 0 ? "semua rumah kering" : `${message} rumah terendam`}
              </span>
            </li>
          )
        )}
      </ul>
    </div>
  );
}

function HandoverScreen({
  handover,
  board,
  fields,
  onCell,
}: {
  readonly handover: Handover;
  readonly board: readonly Cell[];
  readonly fields: ReactNode;
  readonly onCell: (row: number, cell: Cell) => void;
}) {
  return (
    <section className="ila-card l14-stage" aria-label="Papan teman jaga">
      <div className="l14-desk">
        <Board rows={handover.rows.map(({ name }, row) => ({ name, cell: board[row] }))} locked={false} onCell={onCell} />
        <div className="l14-column">
          <MessageBook {...handover} />
          <KecamatanBook label="Daftar kecamatan" />
          {fields}
        </div>
      </div>
    </section>
  );
}

function HandoverResultScreen({ handover, report }: { readonly handover: Handover; readonly report: HandoverReport }) {
  const results = handoverResults(handover, report);
  const book = toldInBook(handover);
  const matches =
    report.total === book.houses && report.reported === book.kecamatan && report.outOf === KECAMATAN.length;
  return (
    <section className="ila-card l14-stage" aria-label="Hasil papanmu">
      <Places places={results} />
      <ul className="l14-outcomes">
        <li className={matches ? "l14-outcome--right" : "l14-outcome--wrong"}>
          Kamu menulis{" "}
          <strong>
            {report.total} rumah, {report.reported} dari {report.outOf} kecamatan.
          </strong>{" "}
          {matches ? (
            "Itu sama dengan buku pesan."
          ) : (
            <>
              Menurut buku pesan{" "}
              <strong>
                {book.houses} rumah, {book.kecamatan} dari {KECAMATAN.length} kecamatan.
              </strong>
            </>
          )}
        </li>
        {results.map(({ name, problem }) =>
          problem ? (
            <li key={name} className="l14-outcome--wrong">
              <strong>{name}.</strong> {problem}
            </li>
          ) : null
        )}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

const HOW_TO_COUNT = "Hitung di sini, lalu ketuk kotak yang mau diisi.";
const EMPTY_BOARD: readonly Cell[] = [null, null, null, null, null];
const NO_AVERAGES: readonly string[] = ["", "", ""];
const NO_REPORT = { total: "", reported: "", outOf: "" };

/** What only shows once something is sent. */
const LATER_PICTURES = [
  ...["flood-water", "flood-dry", "flood-roof-waver", "kitchen-short", "kitchen-asking", "kitchen-enough"].map(sceneSrc),
  ...["kitchen-steam", "water-pump-jet"].map(sceneSrc),
  ...(["thinking", "glad", "worried"] as const).flatMap((mood) => [personSrc("rescuer", mood), personSrc("cook", mood)]),
];

export function Langkah14({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-4", LESSON_14_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [nightRound, setNightRound] = useState(0);
  const [radio, setRadio] = useState(0);
  const [board, setBoard] = useState(EMPTY_BOARD);
  const [boardSent, setBoardSent] = useState(false);

  const [recapRound, setRecapRound] = useState(0);
  const [calls, setCalls] = useState<readonly Kecamatan[]>([]);
  const [people, setPeople] = useState("");
  const [coverage, setCoverage] = useState("");
  const [breakfastSent, setBreakfastSent] = useState(false);

  const [pumpRound, setPumpRound] = useState(0);
  const [averages, setAverages] = useState(NO_AVERAGES);
  const [pumpSent, setPumpSent] = useState(false);

  const [handoverRound, setHandoverRound] = useState(0);
  const [repaired, setRepaired] = useState<readonly Cell[]>(() => handoverOf(0).rows.map(({ left }) => left));
  const [report, setReport] = useState(NO_REPORT);
  const [handoverSent, setHandoverSent] = useState(false);

  usePicturesReady(LATER_PICTURES);

  const save = () => {
    completeLangkah(1, 4)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const goTo = (next: number) => {
    setStep(next);
  };

  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = (setSent: (sent: boolean) => void) => {
    setSent(true);
    toTop();
  };

  const nextNight = () => {
    setNightRound(nightRound + 1);
    setRadio(0);
    setBoard(EMPTY_BOARD);
    setBoardSent(false);
    toTop();
  };

  const nextRecap = () => {
    setRecapRound(recapRound + 1);
    setCalls([]);
    setPeople("");
    setCoverage("");
    setBreakfastSent(false);
  };

  const nextPump = () => {
    setPumpRound(pumpRound + 1);
    setAverages(NO_AVERAGES);
    setPumpSent(false);
  };

  const nextHandover = () => {
    setHandoverRound(handoverRound + 1);
    setRepaired(handoverOf(handoverRound + 1).rows.map(({ left }) => left));
    setReport(NO_REPORT);
    setHandoverSent(false);
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    nextNight();
    nextRecap();
    nextPump();
    nextHandover();
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => goTo(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    const night = nightOf(nightRound);
    const outcome = boardSent ? nightOutcome(night, board) : null;
    instruction = {
      task: "Isi papan untuk regu perahu.",
      how: "Malam ini banjir. Kabar dari kecamatan masuk lewat radio satu per satu, dan regu hanya membaca papanmu.",
    };
    if (!boardSent) {
      const quiet = radio === night.arrivals.length;
      primaryLabel = quiet ? "Serahkan papan" : "Tunggu kabar berikutnya";
      onPrimary = () => (quiet ? send(setBoardSent) : setRadio(radio + 1));
    } else if (outcome) {
      hint = {
        explain: "Regu percaya penuh pada papanmu. Kabar “tidak ada rumah yang terendam” juga bisa ditulis sebagai angka. Kecamatan yang belum berkabar belum diketahui keadaannya.",
        ask: "Setiap angka di papanmu itu kabar dari radio, atau tebakanmu sendiri?",
      };
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Isi papan malam lain";
      onPrimary = nextNight;
    } else {
      const quietPlace = night.places.find(({ reported }) => reported === null)!;
      const dryPlace = night.places.find(({ houses }) => houses === 0)!;
      feedback = {
        kind: "right",
        label: "Semua yang terendam didatangi perahu.",
        whyText: `${dryPlace.name} sudah mengecek dan tidak ada yang terendam, jadi 0. ${quietPlace.name} belum berkabar, jadi kosong. Perahu menengok ke sana dan menemukan ${quietPlace.houses} rumah.`,
        term: {
          lead: "Nilai yang belum ada seperti itu namanya",
          name: "Missing value",
          note: "Mencarinya termasuk pemeriksaan data.",
        },
      };
    }
    screen = (
      <NightScreen
        night={night}
        report={radio}
        board={board}
        sent={boardSent}
        solved={outcome === null}
        onCell={(row, cell) => setBoard(board.map((one, i) => (i === row ? cell : one)))}
      />
    );
  } else if (step === 1) {
    const recap = shelterRecapOf(recapRound);
    const typedPeople = readNumber(people);
    const typedCoverage = readNumber(coverage);
    const outcome = breakfastSent ? kitchenOutcome(recap, calls, typedPeople, typedCoverage) : null;
    instruction = {
      task: "Berapa pengungsi yang butuh sarapan?",
      how: `Rekapnya sudah di mejamu. Tulis untuk dapur jumlah orangnya dan dari berapa kecamatan. Masih sempat menelepon ${CALLS} kali.`,
    };
    if (!breakfastSent) {
      primaryLabel = "Kirim ke dapur";
      primaryDisabled = Number.isNaN(typedPeople) || Number.isNaN(typedCoverage);
      onPrimary = () => send(setBreakfastSent);
    } else if (outcome) {
      hint = {
        explain: "Rekap hanya berisi yang sudah lapor, juga yang angkanya 0. Cari di “Buku telepon kecamatan” siapa yang belum ada di rekap, lalu telepon. Yang tidak tersambung belum dihitung.",
        ask: "Setelah menelepon, berapa kecamatan yang sudah lapor, dan berapa orang jumlahnya?",
      };
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = outcome.goOn ? "Lanjutkan rekap" : "Ambil rekap malam lain";
      onPrimary = outcome.goOn ? () => setBreakfastSent(false) : nextRecap;
    } else {
      const known = knownSoFar(recap, calls);
      const unheard = KECAMATAN.length - known.kecamatan;
      feedback = {
        kind: "right",
        label: "Semua pengungsi kebagian sarapan.",
        whyText:
          unheard > 0
            ? `${known.people} orang itu baru dari ${known.kecamatan} kecamatan. Karena kamu menulisnya, dapur menyiapkan susulan untuk ${unheard} yang belum terhitung.`
            : `${known.people} orang itu dari semua ${known.kecamatan} kecamatan. Dapur tidak perlu menunggu siapa pun lagi.`,
        term: {
          lead: "Dalam survei, bagian yang sudah menjawab namanya",
          name: "Response rate",
          note: "Baris yang tidak ada tidak meninggalkan jejak, jadi cocokkan dengan daftar lengkap.",
        },
      };
    }
    screen = (
      <KitchenScreen
        // A new recap comes with a closed phone book
        key={recapRound}
        recap={recap}
        calls={calls}
        look={!breakfastSent ? "planned" : (outcome?.look ?? "enough")}
        onCall={(name) => setCalls([...calls, name])}
        fields={
          <div className="l14-sentence">
            <span>
              <AmountInput name="Jumlah pengungsi" value={people} locked={breakfastSent} onChange={setPeople} />
              orang,
            </span>
            <span>
              dari
              <AmountInput
                name="Jumlah kecamatan yang sudah lapor"
                value={coverage}
                locked={breakfastSent}
                onChange={setCoverage}
               
              />
              kecamatan yang sudah lapor
            </span>
          </div>
        }
      />
    );
  } else if (step === 2) {
    const places = pumpCaseOf(pumpRound);
    const typed = averages.map(readNumber);
    const outcome = pumpSent ? pumpOutcome(places, typed) : null;
    instruction = {
      task: "Ke mana pompanya dikirim?",
      how: "Ketik rata-rata tinggi air di tiga tempat. Pompanya berangkat ke yang tertinggi.",
    };
    if (!pumpSent) {
      primaryLabel = "Kirim pompa";
      primaryDisabled = typed.some(Number.isNaN);
      onPrimary = () => send(setPumpSent);
    } else if (outcome) {
      hint = {
        explain: "Rata-rata itu jumlah semua angka dibagi banyaknya angka. Tanda ? berarti belum ada angka, sedangkan 0 berarti sudah diukur.",
        ask: "Di tiap tempat, berapa tongkat yang sudah punya angka?",
      };
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Ukur tempat lain";
      onPrimary = nextPump;
    } else {
      const quietPlace = places.find(({ gauges }) => gauges.includes(null))!;
      const zeroPlace = places.find(({ gauges }) => gauges.includes(0))!;
      const division = (place: GaugedPlace) => {
        const numbers = measured(place);
        const average = averageOf(numbers);
        return `${average * numbers.length} : ${numbers.length} = ${average} cm`;
      };
      feedback = {
        kind: "right",
        label: `Pompanya bekerja di ${quietPlace.name}.`,
        whyText: `Dibagi dengan yang berkabar saja, ${division(quietPlace)}. Di ${zeroPlace.name} tongkat yang 0 ikut dihitung karena sudah diukur, ${division(zeroPlace)}.`,
      };
    }
    screen = (
      <PumpScreen
        places={places}
        outcome={outcome}
        solved={pumpSent && outcome === null}
        field={(row) => (
          <AmountInput
            name={`Rata-rata tinggi air di ${places[row].name} dalam cm`}
            value={averages[row]}
            locked={pumpSent}
            framed={outcome?.row === row}
            onChange={(value) => setAverages(averages.map((one, i) => (i === row ? value : one)))}
           
          />
        )}
      />
    );
  } else {
    const handover = handoverOf(handoverRound);
    const sentReport = {
      board: repaired,
      total: Number(report.total),
      reported: Number(report.reported),
      outOf: Number(report.outOf),
    };
    if (!handoverSent) {
      instruction = {
        task: "Serahkan papan teman jagamu.",
        how: "Papan ini diisi temanmu. Betulkan kalau perlu, tulis totalnya, lalu kirim. Akibatnya terlihat sesudah itu.",
      };
      primaryLabel = "Kirim papan";
      primaryDisabled = Object.values(report).includes("");
      onPrimary = () => send(setHandoverSent);
      const field = (name: string, key: keyof typeof NO_REPORT) => (
        <CellInput
          name={name}
          value={report[key]}
          untouched={report[key] === ""}
          onChange={(value) => setReport({ ...report, [key]: value })}
        />
      );
      screen = (
        <HandoverScreen
          key={handoverRound}
          handover={handover}
          board={repaired}
          onCell={(row, cell) => setRepaired(repaired.map((one, i) => (i === row ? cell : one)))}
          fields={
            <div className="l14-sentence">
              <span>Total {field("Total rumah terendam", "total")} rumah,</span>
              <span>
                dari {field("Jumlah kecamatan yang sudah lapor", "reported")} dari{" "}
                {field("Jumlah semua kecamatan", "outOf")} kecamatan
              </span>
            </div>
          }
        />
      );
    } else {
      if (handoverRight(handover, sentReport)) {
        const { houses, kecamatan } = toldInBook(handover);
        feedback = {
          kind: "right",
          label: "Yang belum berkabar pun ditengok.",
          whyText: `Pembaca tahu ${houses} rumah itu baru dari ${kecamatan} kecamatan, jadi angkanya masih bisa bertambah.`,
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      } else {
        hint = {
          explain: "Cocokkan setiap baris dan totalnya dengan “Buku pesan malam ini”. Sel di papan bisa dikosongkan lagi. “Daftar kecamatan” berisi semua kecamatan, juga yang tidak ada di papan.",
          ask: "Baris mana yang tidak ada kabarnya di buku?",
        };
        feedback = { kind: "wrong", label: "Masih ada yang belum cocok." };
        primaryLabel = "Terima papan lain";
        onPrimary = nextHandover;
      }
      screen = <HandoverResultScreen handover={handover} report={sentReport} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="1.4"
      howToCount={step === 2 ? "Rata-rata = jumlah semua angka : banyaknya angka" : HOW_TO_COUNT}
      resultCard
      currentStep={step}
      totalSteps={LESSON_14_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi malam itu."}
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
