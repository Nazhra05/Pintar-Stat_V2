"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import { useDeskCalculator } from "@/components/langkah/ila/desk-calculator";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
  type IlaInstructionText,
} from "@/components/langkah/ila/ila-shell";
import {
  Person,
  Scene,
  personSrc,
  sceneSrc,
  type Mood,
  type PersonName,
} from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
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
  lastRecapHint,
  miswritten,
  recapHint,
  sentFigures,
  writeMoney,
  type Edits,
  type Figure,
  type Outcome,
  type Recap,
  type RecapId,
  type SentFigure,
} from "@/domain/learning/kelas-2-1";
import { CARD } from "./cards/card-2-1";
import "./langkah-2-1.css";

/* ---------- Pictures ---------- */

/** Who sits in each loket: Wati, Hendri, Lina and Yusuf. */
const KEEPER_LOOKS: Readonly<Record<string, PersonName>> = {
  Utara: "clerk",
  Selatan: "storekeeper",
  Timur: "announcer",
  Barat: "analyst",
};

type VisitorLook = "visitor" | "visitor-costume" | "visitor-guide";

function Visitor({ look, delay }: { readonly look: VisitorLook; readonly delay: number }) {
  return (
    <span className="l21-person" style={{ animationDelay: `${delay}ms` }}>
      <Scene name={look} width={60} height={96} />
    </span>
  );
}

const RECAP_PICTURES: Readonly<Record<RecapId, string>> = {
  umbrella: "umbrella",
  water: "water-bottle",
  cash: "banknotes",
};

function RecapArt({ id }: { readonly id: RecapId }) {
  return <Scene className="l21-art" name={RECAP_PICTURES[id]} width={120} height={108} />;
}

/* ---------- The recap: every figure can be replaced ---------- */

type OnEdit = (figure: Figure, value: string | null) => void;

const isChanged = ({ written }: Figure, typed: string | undefined) => typed !== undefined && typed !== String(written);
/** What stood there before: in the cell of a table with rows and columns, in a column of its own in a list. */
const beforeId = ({ id }: Figure) => `l21-before-${id}`;

function Before({ figure }: { readonly figure: Figure }) {
  return (
    <>
      <span className="ila-sr-only">tadinya </span>
      {figure.written}
    </>
  );
}

/** While the calculator is open a tap writes down what it says; typing always works. */
function FigureInput({
  figure,
  typed,
  locked,
  framed,
  asList,
  onEdit,
}: {
  readonly figure: Figure;
  readonly typed: string | undefined;
  readonly locked: boolean;
  readonly framed: boolean;
  readonly asList: boolean;
  readonly onEdit: OnEdit;
}) {
  const { open, take } = useDeskCalculator();
  const changed = isChanged(figure, typed);
  return (
    <span className="l21-figure">
      <input
        aria-label={figure.name}
        aria-describedby={changed ? beforeId(figure) : undefined}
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
      {changed && !asList ? (
        <s id={beforeId(figure)}>
          <Before figure={figure} />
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
  edits,
  field,
}: {
  readonly recap: Recap;
  readonly caption: string;
  readonly asList: boolean;
  readonly edits: Edits;
  readonly field: (figure: Figure) => ReactNode;
}) {
  const { rows, columns, figures } = recap;
  const total = figures.filter(({ kind }) => kind === "total");
  if (asList) {
    const inOrder = [...rows.flatMap((_, row) => figures.filter((figure) => figure.row === row)), ...total];
    const grouped = columns.length > 0;
    const changed = figures.some((figure) => isChanged(figure, edits[figure.id]));
    return (
      <table className={`l21-recap l21-recap--list ${grouped ? "l21-recap--grouped" : ""}`}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Loket</th>
            {grouped ? <th scope="col">Tamu</th> : null}
            {changed ? (
              <th scope="col" className="l21-number">
                Awal (tiket)
              </th>
            ) : null}
            <th scope="col" className="l21-number">
              Terjual (tiket)
            </th>
          </tr>
        </thead>
        <tbody>
          {inOrder.map((figure) => (
            <tr key={figure.id} className={figure.kind === "cell" ? "" : "l21-sum"}>
              {grouped && figure.kind === "cell" ? (
                <>
                  <th scope="row">{rows[figure.row]}</th>
                  <th scope="row">{columns[figure.column]}</th>
                </>
              ) : (
                <th scope="row" colSpan={grouped ? 2 : 1}>
                  {figure.name}
                </th>
              )}
              {changed ? (
                <td id={beforeId(figure)} className="l21-before">
                  <Before figure={figure} />
                </td>
              ) : null}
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
              {name.charAt(0).toUpperCase() + name.slice(1)} (tiket)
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
                <Scene name="ticket-bundle" width={96} height={72} />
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

function Lokets({
  recap,
  words,
  at,
  picture,
  moodOf,
  below,
}: {
  readonly recap: Recap;
  readonly words: string;
  /** The loket that the result card is about. */
  readonly at: number;
  readonly picture: "ticket-booth" | "cash-box";
  readonly moodOf: (row: number) => Mood;
  readonly below: ((row: number) => ReactNode) | null;
}) {
  return (
    <div className="l21-scene">
      <div
        className={`l21-lokets ${picture === "cash-box" ? "l21-lokets--cash" : ""}`}
        style={{ "--l21-lokets": recap.rows.length } as CSSProperties}
      >
        {recap.rows.map((name, row) => (
          <div key={name} className={`l21-loket ${row === at ? "l21-loket--here" : ""}`} role="group" aria-label={`Loket ${name}`}>
            <span className="l21-place">
              <Scene name={picture} width={176} height={144} />
              <Person name={KEEPER_LOOKS[name]} mood={moodOf(row)} />
            </span>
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
          <Visitor key={i} look={i < dressed ? "visitor-costume" : "visitor"} delay={i * 45} />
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
                {i < groups ? <Visitor look="visitor" delay={i * 70} /> : <i />}
                {i < guides ? <Visitor look="visitor-guide" delay={250 + i * 70} /> : <i />}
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
  umbrella: "Satu payung per tamu, menurut isi rekap.",
  water: "Satu botol per tamu, menurut totalnya.",
  cash: "Isi kotak tiap loket. Satu tiket Rp10 ribu.",
};

/** What only shows once something is sent. */
const LATER_PICTURES = [
  ...["visitor", "visitor-costume", "visitor-guide"].map(sceneSrc),
  ...Object.values(KEEPER_LOOKS).flatMap((look) => [personSrc(look, "glad"), personSrc(look, "worried")]),
];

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

  usePicturesReady(LATER_PICTURES);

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
  const openedHere = (key: string) =>
    work.opened.filter((one) => one.startsWith(`${key}/`)).map((one) => one.slice(key.length + 1));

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
        <button
          type="button"
          className="l21-reset"
          hidden={work.sent || Object.keys(edits).length === 0}
          onClick={() => setEdits(() => NO_EDITS)}
        >
          Kembalikan angka awal
        </button>
        <RecapTable
          recap={recap}
          caption="Rekap tiket terjual"
          asList={asList}
          edits={edits}
          field={(figure) => (
            <FigureInput
              figure={figure}
              typed={edits[figure.id]}
              locked={work.sent}
              framed={figure.id === at}
              asList={asList}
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
        <Bundles
          recap={recap}
          words={bundles.words}
          opened={openedHere(key)}
          sealed={work.sent || work.opened.length >= bundles.most}
          onOpen={({ id }) => change((now) => ({ ...now, opened: [...now.opened, `${key}/${id}`] }))}
        />
      </div>
    );
  };

  let instruction: IlaInstructionText | undefined;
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
  /** The keeper of a loket is worried by a wrong figure of that loket, and glad when the whole recap is right. */
  const moodOf = (figures: readonly SentFigure[], outcome: Outcome | null) => (row: number): Mood => {
    if (!work.sent) return "usual";
    if (cellsOf(figures).some((figure) => figure.row === row && figure.sent !== figure.real)) return "worried";
    return outcome ? "usual" : "glad";
  };

  if (step === 0) {
    const recap = costumeCaseOf(work.round);
    const figures = sentFigures(recap, editsOf("one"));
    const outcome = work.sent ? costumeOutcome(figures) : null;
    const [wrong] = miswritten(recap);
    instruction = {
      task: "Betulkan rekap ini, lalu kirim ke penyewaan baju adat.",
      onStage: "Satu potongan tiket berarti satu tamu yang datang.",
      how: "Isi dan totalnya belum cocok. Ketuk angka yang mau diganti.",
    };
    if (outcome) hint = recapHint(figures, { at: outcome.at });
    judge(recap, outcome, {
      kind: "right",
      label: "Semua tamu kebagian baju.",
      whyText: `Potongan tiket di ${wrong.name} ada ${wrong.real}, bukan ${wrong.written}. Totalnya dari awal sudah pas.`,
    });
    screen = (
      <section className="ila-card l21-stage" aria-label="Baju adat">
        <Lokets
          recap={recap}
          words="Satu baju untuk tiap tamu, diantar ke tiap loket."
          at={rowOf(recap, outcome)}
          picture="ticket-booth"
          moodOf={moodOf(figures, outcome)}
          below={work.sent ? (row) => <CostumeCrowd figure={cellsOf(figures)[row]} /> : null}
        />
        {desk("one", recap, outcome?.at ?? null, { words: "Potongan tiket, ketuk untuk membuka.", most: Infinity }, true)}
      </section>
    );
  } else if (step === 1) {
    const recap = guideCaseOf(work.round);
    const figures = sentFigures(recap, editsOf("one"));
    const outcome = work.sent ? guideOutcome(figures) : null;
    const [wrong] = miswritten(recap);
    instruction = {
      task: "Pastikan semua tamu dapat pemandu.",
      onStage: "Sebelum membuka bundel, cocokkan isi tabel dengan jumlahnya.",
      how: "Pemandu dibagi menurut rekap ini. Angkanya bisa kamu ganti.",
    };
    if (outcome) hint = recapHint(figures, { at: outcome.at, opened: openedHere("one")[0] });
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
        <Lokets
          recap={recap}
          words={`Satu pemandu untuk ${GUESTS_PER_GUIDE} tamu.`}
          at={rowOf(recap, outcome)}
          picture="ticket-booth"
          moodOf={moodOf(figures, outcome)}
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
      onStage: "Bendahara mencocokkan uang tiap loket dengan rekapmu.",
      how: "Angka di rekap masih bisa kamu ganti.",
    };
    if (outcome) hint = recapHint(figures, { at: outcome.at });
    judge(recap, outcome, {
      kind: "right",
      label: "Tidak ada yang menombok.",
      whyText: `Isi ${first.name} dan ${second.name} tertukar, dan totalnya tetap cocok. Total yang cocok belum berarti isinya benar.`,
    });
    screen = (
      <section className="ila-card l21-stage" aria-label="Uang loket">
        <Lokets
          recap={recap}
          words="Satu tiket Rp10 ribu."
          at={rowOf(recap, outcome)}
          picture="cash-box"
          moodOf={moodOf(figures, outcome)}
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
        {desk("one", recap, outcome?.at ?? null, { words: "Potongan tiket, ketuk untuk membuka.", most: Infinity }, true)}
      </section>
    );
  } else if (!work.sent) {
    const recap = lastCaseOf(shown, work.round);
    const unseen = RECAP_IDS.find((id) => !seen.includes(id));
    const left = LAST_BUNDLES - work.opened.length;
    instruction = {
      task: work.round === 0 ? "Tiga rekap menunggu dikirim." : "Tiga rekap baru menunggu dikirim.",
      onStage: "Periksa ketiga rekap, lalu kirim sekaligus.",
      how: "Semua angka di ketiga rekap bisa diganti.",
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
          <Lokets
            recap={recap}
            words={LAST_WORDS.cash}
            at={-1}
            picture="cash-box"
            moodOf={() => "usual"}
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
    const wrong = sent.filter(({ id, figures }) => lastProblem(id, figures) !== null);
    if (wrong.length > 0) {
      hint = lastRecapHint(wrong[0].id, wrong[0].figures);
      feedback = { kind: "wrong", label: `${COUNT_WORDS[wrong.length]} rekap belum pas.` };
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
