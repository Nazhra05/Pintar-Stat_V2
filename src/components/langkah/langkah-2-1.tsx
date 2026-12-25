"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import { useDeskCalculator } from "@/components/langkah/ila/desk-calculator";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import {
  GUESTS_PER_GUIDE,
  LAST_BUNDLES,
  LESSON_21_TOTAL_STEPS,
  RECAP_IDS,
  RECAP_NAMES,
  canSend,
  cashCaseOf,
  cashOutcome,
  cellsOf,
  costumeCaseOf,
  costumeOutcome,
  figureFrom,
  guideCaseOf,
  guideOutcome,
  guidesFor,
  lastCaseOf,
  lastProblem,
  lastReason,
  miswritten,
  sentFigures,
  writeMoney,
  type Edits,
  type Figure,
  type Outcome,
  type Recap,
  type RecapId,
  type SentFigure,
} from "@/domain/learning/kelas-2-1";
import "./langkah-2-1.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- Drawings ---------- */

/** A ticket booth under the horned roof of a rumah gadang. */
function Booth() {
  return (
    <svg className="l21-booth" viewBox="0 0 76 62" aria-hidden="true">
      <g {...INK}>
        <path d="M14 28 38 39v20L14 48Z" fill="#FFFFFF" />
        <path d="M62 28 38 39v20l24-11Z" fill="#DCE5EE" />
        <path d="M20 35.5 32 41v8.5L20 44Z" fill="#BAE6FD" />
        <path d="M18 43.5 33 50.5v3L18 46.5Z" fill="#FFC857" />
        <path d="M45 40.5l9-4.2v15.2l-9 4.2Z" fill="#7B8CA0" />
        <path d="M3 5C8 19 21 22 38 22L38 42 9 29C5 21 3 13 3 5Z" fill="#009FE3" />
        <path d="M73 5C68 19 55 22 38 22L38 42 67 29C71 21 73 13 73 5Z" fill="#0073A8" />
      </g>
    </svg>
  );
}

function CashBox() {
  return (
    <svg className="l21-booth" viewBox="0 0 76 62" aria-hidden="true">
      <g {...INK}>
        <path d="M10 22 40 9l26 11-30 13Z" fill="#4A5B70" />
        <path d="M18 20 44 9.5l14 6-26 11Z" fill="#A7E3C4" />
        <path d="M18 15 44 4.5l14 6-26 11Z" fill="#D5F5E3" />
        <circle cx="38" cy="13" r="3.4" fill="#A7E3C4" />
        <path d="M10 22 36 33v24L10 46Z" fill="#009FE3" />
        <path d="M66 20 36 33v24l30-13Z" fill="#0073A8" />
        <path d="M20 35.5l6 2.6v7l-6-2.6Z" fill="#FFC857" />
      </g>
    </svg>
  );
}

type PersonLook = "guest" | "costume" | "guide";
const PERSON_BODY: Readonly<Record<PersonLook, string>> = { guest: "#B8C6D6", costume: "#E5484D", guide: "#009FE3" };

function Person({ look, delay }: { readonly look: PersonLook; readonly delay: number }) {
  return (
    <svg className="l21-person" viewBox="0 0 20 32" style={{ animationDelay: `${delay}ms` }} aria-hidden="true">
      <g {...INK}>
        <path d="M4 30V20a6 6 0 0 1 12 0v10Z" fill={PERSON_BODY[look]} />
        {look === "costume" ? (
          <>
            <path d="M2.8 11 1.4 6l3.4-.2.8-3.4L8.4 3.6 10 1l1.6 2.6 2.8-1.2.8 3.4 3.4.2L17.2 11Z" fill="#FFC857" />
            <path d="M6 24h8" stroke="#FFC857" strokeWidth="2.2" />
          </>
        ) : null}
        <circle cx="10" cy="10.6" r="4.4" fill="#FFFFFF" />
        {look === "guide" ? <path d="M18 27V1h-7v4.4h7" fill="#FFC857" /> : null}
      </g>
    </svg>
  );
}

const RECAP_ART: Readonly<Record<RecapId, ReactNode>> = {
  umbrella: (
    <>
      <path d="M26 20v17a4 4 0 0 1-8 0" fill="none" strokeWidth="2.2" />
      <path d="M4 22C6 9 15 5 26 5s20 4 22 17c-4-3-8-3-11 0-4-3-7-3-11 0-4-3-7-3-11 0-3-3-7-3-11 0Z" fill="#E5484D" />
      <path d="M15 22C16 12 20 7 26 5c6 2 10 7 11 17-4-3-7-3-11 0-4-3-7-3-11 0Z" fill="#FFC857" />
    </>
  ),
  water: (
    <>
      <path d="M21 9h10v4l4 5v20a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V18l4-5Z" fill="#BAE6FD" />
      <path d="M17 23h18v10H17Z" fill="#009FE3" />
      <path d="M21 3h10v6H21Z" fill="#0073A8" />
    </>
  ),
  cash: (
    <>
      <path d="M4 24 32 10l16 8-28 14Z" fill="#A7E3C4" />
      <path d="M4 24v7l16 8v-7ZM20 32v7l28-14v-7Z" fill="#5FC596" />
      <path d="M21 21a5 3 0 1 0 10 0 5 3 0 1 0-10 0Z" fill="#D5F5E3" />
    </>
  ),
};

function RecapArt({ id }: { readonly id: RecapId }) {
  return (
    <svg className="l21-art" viewBox="0 0 52 46" aria-hidden="true">
      <g {...INK}>{RECAP_ART[id]}</g>
    </svg>
  );
}

/* ---------- The recap: every figure can be replaced ---------- */

type OnEdit = (figure: Figure, value: string | null) => void;

/** While the calculator is open a tap writes down what it says; typing always works. */
function FigureInput({
  figure,
  typed,
  locked,
  framed,
  onEdit,
}: {
  readonly figure: Figure;
  readonly typed: string | undefined;
  readonly locked: boolean;
  readonly framed: boolean;
  readonly onEdit: OnEdit;
}) {
  const before = useId();
  const { open, take } = useDeskCalculator();
  const changed = typed !== undefined && typed !== String(figure.written);
  return (
    <span className="l21-figure">
      <input
        aria-label={figure.name}
        aria-describedby={changed ? before : undefined}
        className={`l21-input ${changed ? "l21-input--changed" : ""} ${framed ? "l21-here" : ""}`}
        type="text"
        // The open calculator is the keyboard; the one of the phone would cover it
        inputMode={open ? "none" : "numeric"}
        autoComplete="off"
        maxLength={4}
        value={typed ?? figure.written}
        disabled={locked}
        onClick={(event) => {
          const result = take(figureFrom);
          if (result !== null) onEdit(figure, result);
          // What is typed next replaces the figure
          else event.currentTarget.select();
        }}
        onChange={(event) => onEdit(figure, event.target.value.replace(/\D/g, ""))}
        onBlur={() => {
          if (typed === "") onEdit(figure, null);
        }}
      />
      {changed ? (
        <s id={before}>
          <span className="ila-sr-only">tadinya </span>
          {figure.written}
        </s>
      ) : null}
    </span>
  );
}

/** Rows and columns with their totals, or one long column in which the totals stand between the rest. */
function RecapTable({
  recap,
  caption,
  asList,
  field,
}: {
  readonly recap: Recap;
  readonly caption: string;
  readonly asList: boolean;
  readonly field: (figure: Figure) => ReactNode;
}) {
  const { rows, columns, figures } = recap;
  const total = figures.filter(({ kind }) => kind === "total");
  if (asList) {
    const inOrder = [...rows.flatMap((_, row) => figures.filter((figure) => figure.row === row)), ...total];
    return (
      <table className="l21-recap l21-recap--list">
        <caption>{caption}</caption>
        <tbody>
          {inOrder.map((figure) => (
            <tr key={figure.id} className={figure.kind === "cell" ? "" : "l21-sum"}>
              <th scope="row">{figure.name}</th>
              <td>{field(figure)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  const columnTotals = figures.filter(({ kind }) => kind === "column");
  return (
    <table className="l21-recap">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Loket</th>
          {[...columns, "Jumlah"].map((name) => (
            <th key={name} scope="col">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((name, row) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {figures
              .filter((figure) => figure.row === row)
              .map((figure) => (
                <td key={figure.id}>{field(figure)}</td>
              ))}
          </tr>
        ))}
        <tr className="l21-sum">
          <th scope="row">Total</th>
          {[...columnTotals, ...total].map((figure) => (
            <td key={figure.id}>{field(figure)}</td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

function Bundles({
  recap,
  words,
  opened,
  sealed,
  onOpen,
}: {
  readonly recap: Recap;
  readonly words: string;
  readonly opened: readonly string[];
  /** No time to open another one. */
  readonly sealed: boolean;
  readonly onOpen: (figure: Figure) => void;
}) {
  const cells = cellsOf(recap.figures);
  return (
    <div className="l21-shelf" role="group" aria-label="Bundel potongan tiket">
      <p role="status">{words}</p>
      <div style={{ "--l21-bundles": cells.length === 9 ? 3 : cells.length } as CSSProperties}>
        {cells.map((figure) => {
          const open = opened.includes(figure.id);
          let name = `Buka bundel tiket ${figure.name}`;
          if (open) name = `Bundel tiket ${figure.name}: ${figure.real} tiket`;
          else if (sealed) name = `Bundel tiket ${figure.name}, tetap tersegel`;
          return (
            <button
              key={figure.id}
              type="button"
              className={`l21-bundle ${open ? "l21-bundle--open" : ""}`}
              aria-label={name}
              aria-disabled={open || sealed}
              onClick={() => !open && !sealed && onOpen(figure)}
            >
              {open ? (
                <strong>{figure.real} tiket</strong>
              ) : (
                <svg viewBox="0 0 44 26" aria-hidden="true">
                  <g {...INK}>
                    <path d="M3 12 26 3l15 6-23 9Z" fill="#FFF8E6" />
                    <path d="M3 12v6l15 6v-6ZM18 18v6l23-9V9Z" fill="#FFE3A3" />
                    <path d="M12 8.5 27 14.5v6" fill="none" stroke="#E5484D" strokeWidth="3" />
                  </g>
                </svg>
              )}
              <span>{figure.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- What happens at the lokets, at the top of the stage ---------- */

function Scene({
  recap,
  words,
  at,
  picture,
  below,
}: {
  readonly recap: Recap;
  readonly words: string;
  /** The loket that the result card is about. */
  readonly at: number;
  readonly picture: ReactNode;
  readonly below: ((row: number) => ReactNode) | null;
}) {
  return (
    <div className="l21-scene">
      <div className="l21-lokets" style={{ "--l21-lokets": recap.rows.length } as CSSProperties}>
        {recap.rows.map((name, row) => (
          <div key={name} className={`l21-loket ${row === at ? "l21-loket--here" : ""}`} role="group" aria-label={`Loket ${name}`}>
            {picture}
            <h2>{name}</h2>
            {below?.(row)}
          </div>
        ))}
      </div>
      <p>{words}</p>
    </div>
  );
}

const GUESTS_PER_COSTUME_FIGURE = 5;

function CostumeCrowd({ figure: { real, sent } }: { readonly figure: SentFigure }) {
  const dressed = Math.floor(sent / GUESTS_PER_COSTUME_FIGURE);
  return (
    <>
      <div className="l21-crowd">
        {Array.from({ length: real / GUESTS_PER_COSTUME_FIGURE }, (_, i) => (
          <Person key={i} look={i < dressed ? "costume" : "guest"} delay={i * 45} />
        ))}
      </div>
      <p className={sent === real ? "" : "l21-off"}>
        {real} tamu
        <br />
        {sent} baju
      </p>
    </>
  );
}

const MOST_ROWS = 5;

function GuidedCrowds({ figures, columns }: { readonly figures: readonly SentFigure[]; readonly columns: readonly string[] }) {
  return (
    <div className="l21-times">
      {figures.map(({ id, column, real, sent }) => {
        const groups = real / GUESTS_PER_GUIDE;
        const guides = guidesFor(sent);
        return (
          <div
            key={id}
            className={guides === groups ? "" : "l21-time--off"}
            role="img"
            aria-label={`${columns[column]}: ${real} tamu, ${guides} pemandu`}
          >
            <span>{columns[column]}</span>
            {Array.from({ length: Math.max(groups, Math.min(guides, MOST_ROWS)) }, (_, i) => (
              <span key={i} className="l21-pair">
                {i < groups ? <Person look="guest" delay={i * 70} /> : <i />}
                {i < guides ? <Person look="guide" delay={250 + i * 70} /> : <i />}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function CashVerdict({ figure: { real, sent } }: { readonly figure: SentFigure }) {
  if (sent === real) return <p>pas</p>;
  return (
    <p className="l21-off">
      {sent > real ? "ditombok" : "lebih"} {writeMoney(Math.abs(sent - real))}
    </p>
  );
}

/* ---------- Results of the last screen ---------- */

function Results({ sent }: { readonly sent: readonly { readonly id: RecapId; readonly recap: Recap; readonly figures: readonly SentFigure[] }[] }) {
  return (
    <section className="ila-card" aria-label="Hasil rekapmu">
      <ul className="l21-outcomes">
        {sent.map(({ id, recap, figures }) => {
          const problem = lastProblem(id, figures);
          return (
            <li key={id} className={problem ? "l21-outcome--wrong" : "l21-outcome--right"}>
              <RecapArt id={id} />
              <div>
                <p>{RECAP_NAMES[id]}</p>
                <p>
                  <strong>{problem ?? "Rekapnya pas."}</strong>
                </p>
                {problem ? (
                  <>
                    <table>
                      <thead>
                        <tr>
                          <td />
                          <th scope="col">Rekapmu</th>
                          <th scope="col">Seharusnya</th>
                        </tr>
                      </thead>
                      <tbody>
                        {figures
                          .filter((figure) => figure.sent !== figure.real)
                          .map((figure) => (
                            <tr key={figure.id}>
                              <th scope="row">{figure.name}</th>
                              <td>{figure.sent}</td>
                              <td>{figure.real}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                    <p>{lastReason(id, recap)}</p>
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

/** A row and a column that are both 20 off, crossing at one figure. */
function SummaryArt() {
  const rows = [
    ["20", "10", "30"],
    ["20", "20", "60"],
    ["60", "30", "90"],
  ];
  return (
    <svg
      className="l21-summary-art"
      viewBox="0 0 440 176"
      role="img"
      aria-label="Tabel kecil. Satu baris berisi 20 dan 20, jumlahnya tertulis 60. Satu kolom berisi 20 dan 20, jumlahnya tertulis 60."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M80 156l10 10h280V26l-10-10v140Z" fill="#DCE5EE" />
        <rect x="80" y="16" width="280" height="140" fill="#FFFFFF" />
        <path d="M80 109h280M267 16v140" />
      </g>
      <g fill="#FFC857" fillOpacity="0.45">
        <rect x="80" y="62" width="280" height="47" />
        <rect x="80" y="16" width="93" height="140" />
      </g>
      <rect x="84" y="65" width="85" height="41" rx="9" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="4" />
      <g fill="#0E1A2B" textAnchor="middle" fontWeight="700" fontSize="21">
        {rows.map((figures, row) =>
          figures.map((figure, col) => (
            <text key={`${row} ${col}`} x={126 + col * 94} y={47 + row * 47}>
              {figure}
            </text>
          ))
        )}
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was typed over each recap, which bundles were opened, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly edits: Readonly<Record<string, Edits>>;
  readonly opened: readonly string[];
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({ round, edits: {}, opened: [], sent: false });
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_21_TOTAL_STEPS }, () => newWork(0));
const NO_EDITS: Edits = {};
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

const LAST_WORDS: Readonly<Record<RecapId, string>> = {
  umbrella: "Satu payung untuk tiap tamu, diantar menurut isi rekap.",
  water: "Satu botol untuk tiap tamu, dipesan menurut totalnya.",
  cash: "Satu tiket Rp10 ribu. Rekap ini untuk bendahara.",
};

export function Langkah21({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-2-1", LESSON_21_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  const [seen, setSeen] = useState<readonly RecapId[]>([RECAP_IDS[0]]);
  const [shown, setShown] = useState<RecapId>(RECAP_IDS[0]);

  const save = () => {
    completeLangkah(2, 1)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const change = (next: (now: Work) => Work) =>
    setWorks((now) => now.map((one, i) => (i === step ? next(one) : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  const goTo = (next: number) => {
    setStep(next);
  };

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = () => {
    change((now) => ({ ...now, sent: true }));
    toTop();
  };

  const showRecap = (id: RecapId) => {
    setShown(id);
    if (!seen.includes(id)) setSeen([...seen, id]);
  };

  const firstRecap = () => {
    setSeen([RECAP_IDS[0]]);
    setShown(RECAP_IDS[0]);
  };

  const nextRound = () => {
    firstRecap();
    change((now) => newWork(now.round + 1));
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    firstRecap();
    setWorks(works.map(({ round }) => newWork(round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  const editsOf = (key: string) => work.edits[key] ?? NO_EDITS;

  /** The recap with its bundles. `key` keeps the three recaps of the last screen apart. */
  const desk = (
    key: string,
    recap: Recap,
    at: string | null,
    bundles: { readonly words: string; readonly most: number },
    asList: boolean
  ) => {
    const edits = editsOf(key);
    const setEdits = (next: (now: Edits) => Edits) =>
      change((now) => ({ ...now, edits: { ...now.edits, [key]: next(now.edits[key] ?? NO_EDITS) } }));
    return (
      <div className="l21-papers">
        <RecapTable
          recap={recap}
          caption="Rekap tiket yang terjual"
          asList={asList}
          field={(figure) => (
            <FigureInput
              figure={figure}
              typed={edits[figure.id]}
              locked={work.sent}
              framed={figure.id === at}
              onEdit={(edited, value) =>
                setEdits((now) =>
                  value === null
                    ? Object.fromEntries(Object.entries(now).filter(([id]) => id !== edited.id))
                    : { ...now, [edited.id]: value }
                )
              }
            />
          )}
        />
        <button
          type="button"
          className="l21-reset"
          hidden={work.sent || Object.keys(edits).length === 0}
          onClick={() => setEdits(() => NO_EDITS)}
        >
          Kembalikan angka awal
        </button>
        <Bundles
          recap={recap}
          words={bundles.words}
          opened={work.opened.filter((one) => one.startsWith(`${key}/`)).map((one) => one.slice(key.length + 1))}
          sealed={work.sent || work.opened.length >= bundles.most}
          onOpen={({ id }) => change((now) => ({ ...now, opened: [...now.opened, `${key}/${id}`] }))}
        />
      </div>
    );
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Kirim rekap";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button of the first three screens. */
  const judge = (recap: Recap, outcome: Outcome | null, right: IlaDockFeedback) => {
    if (!work.sent) {
      primaryDisabled = !canSend(recap, editsOf("one"));
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Coba rekap hari lain";
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => goTo(step + 1);
    }
  };
  const rowOf = (recap: Recap, outcome: Outcome | null) =>
    recap.figures.find(({ id }) => id === outcome?.at)?.row ?? -1;

  if (step === 0) {
    const recap = costumeCaseOf(work.round);
    const figures = sentFigures(recap, editsOf("one"));
    const outcome = work.sent ? costumeOutcome(figures) : null;
    const [wrong] = miswritten(recap);
    instruction = {
      task: "Betulkan rekap ini, lalu kirim ke penyewaan baju adat.",
      how: "Isi dan totalnya belum cocok. Ketuk angka yang mau diganti, lalu tulis angka yang baru.",
    };
    hint = {
      explain: "Satu potongan tiket berarti satu tamu. Di bagian “Potongan tiket dari tiap loket”, ketuk bundelnya untuk melihat isinya. Lalu bandingkan dengan angka loket itu di rekap.",
      ask: "Angka mana yang tidak sama dengan potongan tiketnya?",
    };
    judge(recap, outcome, {
      kind: "right",
      label: "Semua tamu kebagian baju.",
      whyText: `Potongan tiket di ${wrong.name} ada ${wrong.real}, bukan ${wrong.written}. Totalnya dari awal sudah pas.`,
    });
    screen = (
      <section className="ila-card l21-stage" aria-label="Baju adat">
        <Scene
          recap={recap}
          words="Satu baju untuk tiap tamu, diantar ke tiap loket."
          at={rowOf(recap, outcome)}
          picture={<Booth />}
          below={work.sent ? (row) => <CostumeCrowd figure={cellsOf(figures)[row]} /> : null}
        />
        {desk("one", recap, outcome?.at ?? null, { words: "Potongan tiket dari tiap loket.", most: Infinity }, true)}
      </section>
    );
  } else if (step === 1) {
    const recap = guideCaseOf(work.round);
    const figures = sentFigures(recap, editsOf("one"));
    const outcome = work.sent ? guideOutcome(figures) : null;
    const [wrong] = miswritten(recap);
    instruction = {
      task: "Pastikan semua tamu dapat pemandu.",
      how: "Pemandu dibagi menurut rekap ini. Bundel tiketnya disegel dan tamu pertama sudah menunggu, jadi kamu hanya sempat membuka satu.",
    };
    hint = {
      explain: "Jumlahkan tiap baris dan cocokkan dengan “Jumlah”, lalu tiap kolom dan cocokkan dengan “Total”. Satu baris dan satu kolom tidak cocok. Tentukan angkanya dulu, baru buka bundelnya.",
      ask: "Angka mana yang ada di baris itu dan juga di kolom itu?",
    };
    judge(recap, outcome, {
      kind: "right",
      label: "Semua tamu dapat pemandu.",
      whyText: `Baris ${recap.rows[wrong.row]} dan kolom ${recap.columns[wrong.column]} sama-sama kurang ${
        wrong.real - wrong.written
      }. Keduanya bertemu di satu angka.`,
      term: { lead: "Isi yang cocok dengan semua totalnya namanya", name: "Konsistensi total" },
    });
    screen = (
      <section className="ila-card l21-stage" aria-label="Pemandu wisata">
        <Scene
          recap={recap}
          words={`Satu pemandu untuk ${GUESTS_PER_GUIDE} tamu.`}
          at={rowOf(recap, outcome)}
          picture={<Booth />}
          below={
            work.sent
              ? (row) => <GuidedCrowds figures={cellsOf(figures).filter((cell) => cell.row === row)} columns={recap.columns} />
              : null
          }
        />
        {desk(
          "one",
          recap,
          outcome?.at ?? null,
          {
            words: work.opened.length === 0 ? "Hanya sempat membuka satu bundel tiket." : "Bundel yang lain tetap tersegel.",
            most: 1,
          },
          false
        )}
      </section>
    );
  } else if (step === 2) {
    const recap = cashCaseOf(work.round);
    const figures = sentFigures(recap, editsOf("one"));
    const outcome = work.sent ? cashOutcome(figures) : null;
    const [first, second] = miswritten(recap);
    instruction = {
      task: "Kirim rekap uang loket ke bendahara.",
      how: "Satu tiket Rp10 ribu. Uangnya ada di kotak tiap loket, dan rekapnya sudah di mejamu.",
    };
    hint = {
      explain: "Rekap menulis banyaknya tiket, sedangkan kotak berisi uang. Untuk tiap loket, kalikan tiketnya dengan Rp10 ribu, lalu bandingkan dengan uang di kotaknya. Jangan berhenti di totalnya.",
      ask: "Loket mana saja yang uang dan tiketnya tidak sama?",
    };
    judge(recap, outcome, {
      kind: "right",
      label: "Tidak ada yang menombok.",
      whyText: `Isi ${first.name} dan ${second.name} tertukar, dan totalnya tetap cocok. Total yang cocok belum berarti isinya benar.`,
    });
    screen = (
      <section className="ila-card l21-stage" aria-label="Uang loket">
        <Scene
          recap={recap}
          words="Satu tiket Rp10 ribu."
          at={rowOf(recap, outcome)}
          picture={<CashBox />}
          below={(row) => {
            const figure = cellsOf(figures)[row];
            return (
              <>
                <strong>{writeMoney(figure.real)}</strong>
                {work.sent ? <CashVerdict figure={figure} /> : null}
              </>
            );
          }}
        />
        {desk("one", recap, outcome?.at ?? null, { words: "Potongan tiket dari tiap loket.", most: Infinity }, true)}
      </section>
    );
  } else if (!work.sent) {
    const recap = lastCaseOf(shown, work.round);
    const unseen = RECAP_IDS.find((id) => !seen.includes(id));
    const left = LAST_BUNDLES - work.opened.length;
    instruction = {
      task: work.round === 0 ? "Tiga rekap menunggu dikirim." : "Tiga rekap baru menunggu dikirim.",
      how: "Periksa ketiganya, lalu kirim sekaligus. Kamu masih sempat membuka empat bundel tiket.",
    };
    if (unseen) {
      primaryLabel = "Buka rekap berikutnya";
      onPrimary = () => {
        showRecap(unseen);
        toTop();
      };
    } else {
      primaryLabel = "Kirim tiga rekap";
      primaryDisabled = !RECAP_IDS.every((id) => canSend(lastCaseOf(id, work.round), editsOf(id)));
    }
    screen = (
      <section className="ila-card l21-stage" aria-label="Tiga rekap">
        <div className="l21-tabs" role="group" aria-label="Pilih rekap">
          {RECAP_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="l21-tab"
              aria-pressed={id === shown}
              onClick={() => showRecap(id)}
            >
              <RecapArt id={id} />
              {RECAP_NAMES[id]}
            </button>
          ))}
        </div>
        {shown === "cash" ? (
          <Scene
            recap={recap}
            words={LAST_WORDS.cash}
            at={-1}
            picture={<CashBox />}
            below={(row) => <strong>{writeMoney(cellsOf(recap.figures)[row].real)}</strong>}
          />
        ) : (
          <p className="l21-words">{LAST_WORDS[shown]}</p>
        )}
        {desk(
          shown,
          recap,
          null,
          {
            words: left > 0 ? `Masih sempat membuka ${left} bundel tiket.` : "Tidak sempat membuka bundel lain.",
            most: LAST_BUNDLES,
          },
          shown !== "umbrella"
        )}
      </section>
    );
  } else {
    const sent = RECAP_IDS.map((id) => {
      const recap = lastCaseOf(id, work.round);
      return { id, recap, figures: sentFigures(recap, editsOf(id)) };
    });
    const missed = sent.filter(({ id, figures }) => lastProblem(id, figures) !== null).length;
    if (missed > 0) {
      hint = {
        explain: "Di tiap rekap, jumlahkan isinya lalu cocokkan dengan totalnya. Kalau tidak cocok, yang keliru bisa isinya, bisa juga totalnya. Kalau cocok, bandingkan dengan uang di kotak atau potongan tiketnya.",
        ask: "Di rekap ini, yang keliru isinya atau totalnya?",
      };
      feedback = { kind: "wrong", label: `${COUNT_WORDS[missed]} rekap belum pas.` };
      primaryLabel = "Terima tiga rekap baru";
      onPrimary = () => {
        nextRound();
        toTop();
      };
    } else {
      feedback = {
        kind: "right",
        label: "Ketiga rekap pas.",
        whyText:
          "Di rekap payung isinya yang diganti, di rekap air minum totalnya. Rekap uang totalnya cocok, tetapi isinya tertukar.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = <Results sent={sent} />;
  }

  return (
    <IlaShell
      title={title}
      stepId="2.1"
      howToCount="Hitung di sini, lalu ketuk angka yang mau diganti."
      resultCard
      currentStep={step}
      totalSteps={LESSON_21_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan rekapmu."}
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
          conceptTitle="Konsistensi Total"
          visual={<SummaryArt />}
          ruleText="Kalau total tidak cocok, jangan ganti totalnya supaya pas. Cari baris dan kolom yang sama-sama tidak cocok, lalu lihat sumbernya."
          conceptNote={
            <>
              Total yang cocok pun belum tentu isinya benar. Rencana boleh diatur supaya pas, catatan tidak. Ada istilah
              yang mirip, <strong>konsistensi statistik</strong>: datamu selaras dengan data dari sumber lain.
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
