"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  FEWEST,
  FULL_LIST,
  HANDOUTS,
  HANDOUT_NAMES,
  LESSON_72_TOTAL_STEPS,
  MERGED_TABLE,
  NOTHING_DECIDED,
  boardCaseOf,
  boardResult,
  counterCaseOf,
  counterMissed,
  counterResults,
  countCaseOf,
  lineCount,
  lineName,
  mergeLines,
  printResult,
  readerSum,
  safeReason,
  splitLine,
  toggleColumn,
  toggleCover,
  totalOf,
  untouched,
  type ActArt,
  type BoardCase,
  type BoardResult,
  type CountCase,
  type Handing,
  type Outcome,
  type PrintResult,
  type Printed,
  type ReaderId,
  type Removed,
  type Visitor,
  type VisitorResult,
} from "@/domain/learning/kelas-7-2";
import { CARD } from "./cards/card-7-2";
import "./langkah-7-2.css";

/* ---------- People ---------- */

const VISITORS: Readonly<Record<string, PersonName>> = {
  "Uni Eva": "announcer",
  "Pak Gun": "supporter-blue",
  "Bu Mia": "clerk",
  Deri: "boy-brown-hair",
  Rika: "supporter-red",
  "Pak Herman": "grandfather",
  Salsa: "cleaner",
  "Da Wira": "courier",
  "Bu Ros": "resident",
  "Pak Jo": "analyst",
  "Mas Budi": "cook",
  Rafli: "pupil",
  "Pak Syaf": "head",
  "Bu Hilda": "treasurer",
  "Pak Tam": "storekeeper",
  "Bu Neli": "announcer",
};

/** What the reader does with the board: for each the lost way and the found one. */
const READERS: Readonly<Record<ReaderId, { readonly person: PersonName; readonly lost: string; readonly found: string }>> = {
  dentist: { person: "dentist", lost: "dentist-lost", found: "dentist-arrives" },
  maker: { person: "storekeeper", lost: "dentures-giant", found: "dentures-three-sizes" },
  driver: { person: "driver", lost: "minibus-empty", found: "minibus-full" },
  wrapper: { person: "supporter-red", lost: "parcels-newspaper", found: "parcels-colored" },
};

function Pair({ children }: { readonly children: ReactNode }) {
  return (
    <div className="l72-pair" aria-live="polite">
      {children}
    </div>
  );
}

function PairFigure({ amiss, caption, children }: { readonly amiss: boolean; readonly caption: string; readonly children: ReactNode }) {
  return (
    <figure className={amiss ? "l72-here" : ""}>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Strip({ person, children }: { readonly person: PersonName; readonly children: ReactNode }) {
  return (
    <div className="l72-strip">
      <Person name={person} />
      <div>{children}</div>
    </div>
  );
}

/* ---------- Something to carry ---------- */

function targetAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l72-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-target]"), info);
}

/** Can be tapped as well as dragged. */
function Tile({
  label,
  held,
  locked = false,
  onTap,
  onHover,
  onDrop,
  children,
}: {
  readonly label: string;
  readonly held?: boolean;
  readonly locked?: boolean;
  readonly onTap: () => void;
  readonly onHover: (target: number | null) => void;
  readonly onDrop: (target: number | null) => void;
  readonly children: ReactNode;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l72-tile"
      aria-label={label}
      aria-pressed={held}
      disabled={locked}
      drag={!locked}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.04, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(targetAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(targetAt(event, info));
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      {children}
    </motion.button>
  );
}

/* ---------- Screen 1 ---------- */

/** One of the pictures of 172 by 134 that stand beside each other. */
function Picture({ name }: { readonly name: string }) {
  return <Scene name={name} width={480} height={374} />;
}

/** Everybody at one table, and perhaps a bowl for the one who was recognised. */
function feastPicture({ feast, clues, rows, nameColumn }: BoardCase, recognised: string | null): string {
  if (recognised === null) return `feast-${feast.dish}`;
  // Two people in each list can be recognised; the first clue tells who is the first
  return `feast-${feast.dish}-porridge-${recognised === rows[clues[0].row][nameColumn] ? 0 : 1}`;
}

const boardPictures = ({ feast, reader }: BoardCase) =>
  [`feast-${feast.dish}`, `feast-${feast.dish}-porridge-0`, `feast-${feast.dish}-porridge-1`, READERS[reader].lost, READERS[reader].found].map(sceneSrc);

/** The two places a column can be in. */
const BOARD_TARGET = 0;
const BIN_TARGET = 1;

function BoardScene({
  current,
  removed,
  result,
  onChange,
}: {
  readonly current: BoardCase;
  readonly removed: Removed;
  /** Null until the list hangs on the board. */
  readonly result: BoardResult | null;
  readonly onChange: (removed: Removed) => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  const { reader, readerName, plan, columns, rows, feast } = current;
  const kept = columns.map((_, column) => column).filter((column) => !removed.includes(column));
  const tile = (column: number) => {
    const inBin = removed.includes(column);
    const goal = inBin ? BOARD_TARGET : BIN_TARGET;
    return (
      <Tile
        key={columns[column]}
        label={`${inBin ? "Kembalikan" : "Hapus"} kolom ${columns[column]}`}
        onTap={() => onChange(toggleColumn(removed, column))}
        onHover={(target) => setOver(target === goal ? target : null)}
        onDrop={(target) => {
          if (target === goal) onChange(toggleColumn(removed, column));
        }}
      >
        {columns[column]}
      </Tile>
    );
  };
  return (
    <>
      {result ? (
        <Pair>
          <PairFigure
            amiss={result.recognised !== null}
            caption={
              result.recognised
                ? `${feast.soft.charAt(0).toUpperCase()}${feast.soft.slice(1)} untuk ${result.recognised}`
                : `Semua mendapat ${feast.dishName}`
            }
          >
            <Picture name={feastPicture(current, result.recognised)} />
          </PairFigure>
          <PairFigure amiss={result.readerLost} caption={readerName}>
            <Picture name={READERS[reader][result.readerLost ? "lost" : "found"]} />
          </PairFigure>
        </Pair>
      ) : (
        <Strip person={READERS[reader].person}>
          <p>{plan}</p>
        </Strip>
      )}
      <div
        data-target={BOARD_TARGET}
        className={`l72-board ${over === BOARD_TARGET ? "l72-over" : ""}`}
        role="group"
        aria-label="Papan pengumuman"
      >
        <div className="l72-paper">
          <h2>Penerima gigi palsu</h2>
          {kept.length > 0 ? (
            <table className="l72-table l72-table--list">
              <thead>
                <tr>
                  {kept.map((column) => (
                    <th key={column} scope="col">
                      {result ? columns[column] : tile(column)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {kept.map((column) => (
                      <td key={column}>{row[column]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="l72-empty">Tidak ada kolom lagi.</p>
          )}
        </div>
      </div>
      {result ? null : (
        <div
          data-target={BIN_TARGET}
          className={`l72-bin ${over === BIN_TARGET ? "l72-over" : ""}`}
          role="group"
          aria-label="Tempat sampah"
        >
          <Scene name="waste-bin" width={144} height={144} />
          {removed.length > 0 ? removed.map(tile) : <p>Kolom yang dihapus masuk ke sini.</p>}
        </div>
      )}
    </>
  );
}

/* ---------- Screen 2 ---------- */

const NEWSPAPER = { usual: "newspaper-reader-usual", found: "newspaper-reader-thinking" } as const;
const CARS = { apart: "dentist-cars-apart", together: "dentist-cars-together" } as const;

function NewspaperReader({ thinks, found }: { readonly thinks: string; readonly found: boolean }) {
  return (
    <svg className="l72-newspaper" viewBox="0 0 172 134" aria-hidden="true">
      <image href={sceneSrc(NEWSPAPER[found ? "found" : "usual"])} width="172" height="134" />
      <path d="M6 6h160v32h-86l-8 11-3-11H6Z" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.2" strokeLinejoin="round" />
      <text x="86" y="27" textAnchor="middle" fontSize={thinks.length > 18 ? 12 : 14} fontWeight="700" fill="#0E1A2B">
        {thinks}
      </text>
    </svg>
  );
}

/** Two roads, and two cars that go apart or one behind the other. */
function Cars({ together }: { readonly together: boolean }) {
  return (
    <div className="l72-layers">
      <Picture name="two-roads" />
      <div className="l72-arrives">
        <Picture name={CARS[together ? "together" : "apart"]} />
      </div>
    </div>
  );
}

const GRIP = (
  <svg className="l72-grip" viewBox="0 0 10 16" aria-hidden="true">
    {[3, 8, 13].map((y) => (
      <path key={y} d={`M2.5 ${y}v.1M7.5 ${y}v.1`} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    ))}
  </svg>
);

function CountScene({
  current,
  printed,
  result,
  onChange,
}: {
  readonly current: CountCase;
  readonly printed: Printed;
  /** Null until the table stands in the newspaper. */
  readonly result: PrintResult | null;
  readonly onChange: (printed: Printed) => void;
}) {
  const [held, setHeld] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const change = (next: Printed) => {
    onChange(next);
    setHeld(null);
  };
  const small = result?.small ?? null;
  const thinks = !small
    ? "Hmm."
    : small.workedOut
      ? `${readerSum(current, printed)} = ${small.count}`
      : `Cuma ${small.count} orang?`;
  return (
    <>
      {result ? (
        <Pair>
          <PairFigure amiss={small !== null} caption="Pembaca koran">
            <NewspaperReader thinks={thinks} found={small !== null} />
          </PairFigure>
          <PairFigure amiss={result.oneFigure} caption="Dua mobil dokter gigi">
            <Cars together={result.oneFigure} />
          </PairFigure>
        </Pair>
      ) : (
        <Strip person="dentist">
          <p>Besok tabel ini terbit di koran. Dokter gigi membacanya untuk membagi dua mobilnya.</p>
          <p>Aturan di kantor ini: satu angka paling sedikit {FEWEST} orang.</p>
        </Strip>
      )}
      <div className="l72-paper l72-paper--news">
        <h2>Penerima gigi palsu, {current.month}</h2>
        <table className="l72-table l72-table--counts">
          <thead>
            <tr>
              <th scope="col">Kecamatan</th>
              <th scope="col">Orang</th>
            </tr>
          </thead>
          <tbody>
            {printed.map((line, at) => {
              const name = lineName(current, line.places);
              const count = lineCount(current, line.places);
              return (
                <tr key={line.places.join()} data-target={at} className={over === at ? "l72-over" : ""}>
                  <th scope="row">
                    <div className="l72-line">
                      <Tile
                        label={`Pegang baris ${name}`}
                        held={held === at}
                        locked={result !== null}
                        onTap={() => setHeld(held === at ? null : at)}
                        onHover={(target) => setOver(target === at ? null : target)}
                        onDrop={(target) => {
                          if (target !== null && target !== at) change(mergeLines(printed, at, target));
                        }}
                      >
                        {result ? null : GRIP}
                        <span>{name}</span>
                      </Tile>
                      {held !== null && held !== at ? (
                        <button
                          type="button"
                          className="l72-give"
                          aria-label={`Gabungkan dengan ${name}`}
                          onClick={() => change(mergeLines(printed, held, at))}
                        />
                      ) : null}
                    </div>
                    {line.places.length > 1 && !result ? (
                      <button type="button" className="l72-split" aria-label={`Pisahkan ${name}`} onClick={() => change(splitLine(printed, at))}>
                        Pisahkan lagi
                      </button>
                    ) : null}
                  </th>
                  <td>
                    <button
                      type="button"
                      className={`l72-figure ${line.covered ? "l72-figure--covered" : ""}`}
                      aria-label={line.covered ? `Buka angka ${name}` : `Tutup angka ${name}: ${count}`}
                      disabled={result !== null}
                      onClick={() => change(toggleCover(printed, at))}
                    >
                      {line.covered ? null : count}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total, sudah diumumkan di radio</th>
              <td>{totalOf(current)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}

/* ---------- Screen 3 ---------- */

/** What happens beside somebody after they left the counter. */
const ACT_ART: Readonly<Record<ActArt, string>> = {
  phone: "phone-ringing",
  names: "list-of-names",
  figures: "answer-chart",
  eyes: "staring-eyes",
  work: "report-accepted",
  stuck: "waiting-clock",
  bowl: "porridge-bowl",
  calm: "coffee-cup",
  guess: "dice",
};

function CounterScene({
  visitors,
  handing,
  onChange,
}: {
  readonly visitors: readonly Visitor[];
  readonly handing: Handing;
  readonly onChange: (handing: Handing) => void;
}) {
  return (
    <>
      <dl className="l72-papers">
        <div>
          <Scene name="list-of-names" width={144} height={144} />
          <dt>{HANDOUT_NAMES.full}</dt>
          <dd>{FULL_LIST}</dd>
        </div>
        <div>
          <Scene name="merged-table" width={144} height={144} />
          <dt>{HANDOUT_NAMES.merged}</dt>
          <dd>{MERGED_TABLE}</dd>
        </div>
      </dl>
      <ul className="l72-visitors">
        {visitors.map(({ name, who, asks }, i) => (
          <li key={name}>
            <Person name={VISITORS[name]} />
            <p>
              <strong>
                {name}, {who}
              </strong>
              “{asks}”
            </p>
            <div role="group" aria-label={`Untuk ${name}`}>
              {HANDOUTS.map((one) => (
                <button
                  key={one}
                  type="button"
                  className="l72-button"
                  aria-pressed={handing[i] === one}
                  onClick={() => onChange(handing.map((now, j) => (j !== i ? now : now === one ? null : one)))}
                >
                  {HANDOUT_NAMES[one]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function CounterResults({ results }: { readonly results: readonly VisitorResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat orang">
      <ul className="l72-outcomes">
        {results.map(({ name, right, act, note, yours, fits }) => (
          <li key={name} className={right ? "l72-outcome--right" : "l72-outcome--wrong"}>
            <div className="l72-outcome-art">
              <Person name={VISITORS[name]} mood={right ? "glad" : "worried"} />
              {/* The files differ in size; the CSS gives them one place */}
              <Scene name={ACT_ART[act.art]} width={144} height={144} />
            </div>
            <div>
              <h2>{act.text}</h2>
              {note ? <p>{note}</p> : null}
              {right ? null : (
                <dl>
                  <dt>Darimu</dt>
                  <dd>{yours}</dd>
                  <dt>Yang pas</dt>
                  <dd>{fits}</dd>
                </dl>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was done, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly removed: Removed;
  /** Null until something in the table was changed. */
  readonly printed: Printed | null;
  readonly handing: Handing;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({ round, removed: [], printed: null, handing: NOTHING_DECIDED, sent: false });
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_72_TOTAL_STEPS }, () => newWork(0));

export function Langkah72({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-2", LESSON_72_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 2)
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
  usePicturesReady(
    [
      boardPictures(boardCaseOf(round)),
      [...Object.values(NEWSPAPER), ...Object.values(CARS), "two-roads"].map(sceneSrc),
      [
        ...counterCaseOf(round).flatMap(({ name }) => [personSrc(VISITORS[name], "glad"), personSrc(VISITORS[name], "worried")]),
        ...Object.values(ACT_ART).map(sceneSrc),
      ],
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
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = () => changeAndLook({ sent: true });
  let screen: ReactNode = null;

  /** The result card and the button after sending, on the first two screens. */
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
    const current = boardCaseOf(round);
    const { feast, found, indirect } = current;
    const result = sent ? boardResult(current, work.removed) : null;
    instruction = {
      task: "Siapkan daftar ini untuk papan pengumuman.",
      how: "Ketuk kolom yang mau kamu hapus, lalu tempel. Semua orang yang lewat bisa membaca papannya.",
    };
    if (result) {
      hint = {
        explain: "Orang bisa dikenali tanpa namanya. Di tiap kolom, cari isi yang hanya dimiliki satu orang. Kalimat di atas papan menyebut apa yang dicari pembacanya.",
        ask: "Kolom ini dicari pembacanya, atau menunjuk ke satu orang?",
      };
      judge(result.outcome, "Coba daftar lain", {
        kind: "right",
        label: found,
        whyText: `${feast.where}, semua orang mendapat ${feast.dishName}. Tidak ada yang dikenali.`,
        term: {
          lead: "Menjaga supaya orang di dalam data tidak dikenali disebut",
          name: "Kerahasiaan",
          note: `Nama dan NIK menunjuk langsung ke orangnya. ${indirect} menunjuk tidak langsung.`,
        },
      });
    } else {
      primaryLabel = "Tempel di papan";
    }
    screen = (
      <section className="ila-card l72-stage" aria-label="Daftar untuk papan pengumuman">
        <BoardScene key={round} current={current} removed={work.removed} result={result} onChange={(removed) => change({ removed })} />
      </section>
    );
  } else if (step === 1) {
    const current = countCaseOf(round);
    const printed = work.printed ?? untouched(current);
    const result = sent ? printResult(current, printed) : null;
    instruction = {
      task: "Buat tabel ini aman untuk koran.",
      how: "Ketuk angka untuk menutupnya. Geser satu baris ke baris lain untuk menggabungnya, atau ketuk keduanya.",
    };
    if (result) {
      const { label, why } = safeReason(current, printed);
      hint = {
        explain: "Total sudah diumumkan, jadi angka yang ditutup bisa dihitung lagi. Baris yang digabung punya satu angka yang lebih besar. Sisakan lebih dari satu baris, supaya dua mobilnya bisa dibagi.",
        ask: "Apakah tiap angka sudah memenuhi aturan di atas tabel?",
      };
      judge(result.outcome, "Coba tabel lain", { kind: "right", label, whyText: why });
    } else {
      primaryLabel = "Kirim ke koran";
    }
    screen = (
      <section className="ila-card l72-stage" aria-label="Tabel untuk koran">
        <CountScene key={round} current={current} printed={printed} result={result} onChange={(next) => change({ printed: next })} />
      </section>
    );
  } else {
    const visitors = counterCaseOf(round);
    const { handing } = work;
    if (!sent) {
      instruction = {
        task: "Putuskan apa yang mereka terima.",
        how: "Empat orang berdiri di depan loket. Pilih satu untuk tiap orang, lalu kirim keempatnya sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = handing.includes(null);
      screen = (
        <section className="ila-card l72-stage" aria-label="Empat orang di depan loket">
          <CounterScene key={round} visitors={visitors} handing={handing} onChange={(next) => change({ handing: next })} />
        </section>
      );
    } else {
      const results = counterResults(visitors, handing);
      const missed = counterMissed(results);
      if (missed) {
        hint = {
          explain: "Lihat untuk apa datanya dipakai, bukan siapa yang meminta. Ada yang mengurus daftar atau gigi palsunya, ada yang hanya butuh jumlah, ada yang punya keperluan sendiri.",
          ask: "Tanpa daftar lengkap, apakah urusan para penerima jadi berhenti?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Layani orang lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Semua urusan selesai, dan tidak ada yang ketahuan.",
          whyText: "Daftar lengkap hanya untuk yang mengerjakannya. Untuk yang lain, tabel gabungan sudah cukup.",
          term: { lead: "Orang yang boleh memegang daftar lengkapnya disebut", name: "Pihak yang berhak" },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <CounterResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_72_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi setelah mereka pulang."}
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
