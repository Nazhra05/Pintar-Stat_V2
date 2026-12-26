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
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  BRIDGE_PLACES,
  COPY_PLACES,
  COUNT_WORDS,
  LAMPS_PER_POLE,
  LAMP_PLACES,
  LESSON_33_TOTAL_STEPS,
  MOST_QUESTIONS,
  QUESTION_WORDS,
  STREETS,
  answerOf,
  askingOutcome,
  bridgeCaseOf,
  copyCaseOf,
  copyMistakes,
  copyOutcome,
  crewOutcome,
  idleAnswers,
  knownNeeds,
  lampCaseOf,
  lampReadings,
  neediest,
  questionsOf,
  shownPart,
  treeCaseOf,
  treeTotals,
  yearLater,
  type Bridge,
  type LampCase,
  type Letter,
  type Need,
  type Outcome,
  type Part,
  type Phrase,
  type Question,
  type TreeCase,
} from "@/domain/learning/kelas-3-3";
import { CARD } from "./cards/card-3-3";
import "./langkah-3-3.css";

/* ---------- Pictures: somebody, and what happens to them ---------- */

function Art({ person, mood, scene }: { readonly person: PersonName; readonly mood: Mood; readonly scene: string }) {
  return (
    <div className={`l33-art ${mood === "usual" ? "" : "l33-come"}`}>
      <Scene name={scene} width={100} height={75} />
      <Person name={person} mood={mood} />
    </div>
  );
}

const BRIDGE_ART: Readonly<Record<Bridge, string>> = {
  fine: "bridge-goat",
  loose: "bridge-loose-bolt",
  worn: "bridge-worn",
  snapping: "bridge-mended",
};

function BridgeArt({ scene, person, mood }: { readonly scene: string; readonly person: PersonName; readonly mood: Mood }) {
  return (
    <div className="l33-bridge">
      <Scene name={scene} width={240} height={180} />
      <Person name={person} mood={mood} />
    </div>
  );
}

/** The three who asked for the table of the lamps. */
const LAMP_ART: readonly { readonly person: PersonName; readonly waiting: string; readonly right: string; readonly wrong: string }[] = [
  { person: "technician", waiting: "ladder-and-toolbox", right: "twin-lamp-dark-ladder", wrong: "twin-lamp-lit-ladder" },
  { person: "treasurer", waiting: "shopping-basket", right: "twin-lamp-on", wrong: "twin-lamp-half" },
  { person: "analyst", waiting: "clipboard", right: "report-accepted", wrong: "report-returned" },
];

/** Per case, in the order of the domain: what is seen for the wrong subject and for the wrong unit. */
const COPY_ART: readonly Readonly<Record<"what" | "unit", string>>[] = [
  { what: "fire-engines-row", unit: "toolbox-and-coffee" },
  { what: "residents-with-buckets", unit: "engine-and-gallon" },
  { what: "fire-post-dark", unit: "calendar-crossed" },
  { what: "hoses-in-bin", unit: "truck-one-hose" },
];

/** Where the successor guessed what the letter means. */
const LETTER_ART: Readonly<Record<Letter, string>> = {
  hilang: "street-stumps",
  hidup: "street-forest",
  "hampir mati": "street-dry-trees",
  // Always written on the table when it means this
  "harus dipangkas": "street-shady",
};

const NEED_ART: Readonly<Record<Exclude<Need, "column">, { readonly person: PersonName; readonly right: string; readonly wrong: string }>> = {
  what: { person: "farmer", right: "garden-shears", wrong: "harvest-basket" },
  unit: { person: "treasurer", right: "fertilizer-sack", wrong: "fertilizer-truck" },
  time: { person: "analyst", right: "clipboard", wrong: "report-2027" },
  source: { person: "office-head", right: "telephone", wrong: "telephones-three" },
};

const bothMoods = (person: PersonName) => [personSrc(person, "glad"), personSrc(person, "worried")];

/** The pictures that only show after an answer, screen by screen. */
const AFTER_SENDING: readonly (readonly string[])[] = [
  [
    ...bothMoods("carpenter"),
    personSrc("resident", "worried"),
    ...[...Object.values(BRIDGE_ART), "bridge-broken"].map(sceneSrc),
  ],
  LAMP_ART.flatMap(({ person, right, wrong }) => [...bothMoods(person), sceneSrc(right), sceneSrc(wrong)]),
  [
    ...bothMoods("firefighter"),
    ...["fire-engine-new", "file-2025", "telephone-question", ...COPY_ART.flatMap(({ what, unit }) => [what, unit])].map(sceneSrc),
  ],
  [
    personSrc("head", "glad"),
    ...bothMoods("clerk"),
    ...["moving-box-closed", ...Object.values(LETTER_ART)].map(sceneSrc),
    ...Object.values(NEED_ART).flatMap(({ person, right, wrong }) => [...bothMoods(person), sceneSrc(right), sceneSrc(wrong)]),
  ],
];

/* ---------- Pieces of the stage ---------- */

function Strip({ art, words }: { readonly art: ReactNode; readonly words: string }) {
  return (
    <div className="l33-strip">
      {art}
      <p>{words}</p>
    </div>
  );
}

function Note({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="l33-note" aria-label={title}>
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  );
}

/** Glad when it went well, worried when it did not, and as usual while nothing has been sent. */
function moodOf(right: boolean | null): Mood {
  if (right === null) return "usual";
  return right ? "glad" : "worried";
}

interface ReaderView {
  readonly name: string;
  readonly person: PersonName;
  readonly scene: string;
  readonly label?: string;
  readonly why: string;
  readonly wrong: boolean;
}

/** The three who read the table, side by side. */
function Readers({ readers }: { readonly readers: readonly ReaderView[] }) {
  return (
    <ul className="l33-readers">
      {readers.map(({ name, person, scene, label, why, wrong }) => (
        <li key={name} className={wrong ? "l33-here" : ""}>
          <Art key={label ?? "waiting"} person={person} mood={moodOf(label ? !wrong : null)} scene={scene} />
          <h2>{name}</h2>
          {label ? <strong>{label}</strong> : null}
          <p>{why}</p>
        </li>
      ))}
    </ul>
  );
}

/** The figures, with what is written above and below them on the same sheet. */
function Sheet({
  name,
  columns,
  rows,
  heading,
  below,
  over = false,
  chosen,
  here,
  onChoose,
}: {
  readonly name: string;
  readonly columns: readonly string[];
  readonly rows: readonly { readonly name: string; readonly cells: readonly number[]; readonly total?: boolean }[];
  readonly heading?: ReactNode;
  readonly below?: ReactNode;
  /** Something is held above it. */
  readonly over?: boolean;
  readonly chosen?: number | null;
  /** The row that the result card talks about. */
  readonly here?: number | null;
  /** The rows can be tapped; absent once the table has been sent. */
  readonly onChoose?: (row: number) => void;
}) {
  const choosing = chosen !== undefined;
  return (
    <div className={`l33-sheet ${over ? "l33-sheet--over" : ""}`} data-sheet role="group" aria-label={name}>
      {heading ? <div className="l33-heading">{heading}</div> : null}
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.name}
              className={[
                choosing ? "l33-row" : "",
                choosing && chosen === i ? "l33-row--chosen" : "",
                here === i ? "l33-here" : "",
                row.total ? "l33-row--total" : "",
              ].join(" ")}
            >
              <th scope="row">
                {choosing ? (
                  <button
                    type="button"
                    aria-label={`Kirim tukang ke ${row.name}`}
                    aria-pressed={chosen === i}
                    disabled={!onChoose}
                    onClick={() => onChoose?.(i)}
                  >
                    {row.name}
                  </button>
                ) : (
                  row.name
                )}
              </th>
              {row.cells.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {below ? <div className="l33-below">{below}</div> : null}
    </div>
  );
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A part of the caption as it is written on a table: "Judul (satuan), waktu" above, the source below. */
function written(part: Phrase, text: string, first: boolean): string {
  if (part === "unit") return first ? `(${text})` : ` (${text})`;
  if (part === "time") return first ? text : `, ${text}`;
  if (part === "source") return `Sumber: ${text}`;
  return capital(text);
}

/* ---------- Screen 1 ---------- */

function BridgeScene({ round, chosen, sent }: { readonly round: number; readonly chosen: number | null; readonly sent: boolean }) {
  if (!sent || chosen === null) {
    return <Strip art={<Art person="carpenter" mood="usual" scene="carpenters-truck" />} words="Satu rombongan tukang siap berangkat. Cukup untuk satu kecamatan." />;
  }
  const current = bridgeCaseOf(round);
  const { bridge } = crewOutcome(current, chosen);
  const found = chosen === neediest(current);
  return (
    <div className="l33-pair">
      <figure>
        <BridgeArt scene={BRIDGE_ART[bridge]} person="carpenter" mood={moodOf(found)} />
        <figcaption>Di {BRIDGE_PLACES[chosen]}</figcaption>
      </figure>
      {found ? null : (
        <figure>
          <BridgeArt scene="bridge-broken" person="resident" mood="worried" />
          <figcaption>Di kecamatan lain</figcaption>
        </figure>
      )}
    </div>
  );
}

/* ---------- Screen 2 ---------- */

/** A piece of the note: tap it or drag it to the table; there a tap or a drag takes it off again. */
function PhraseTile({
  text,
  words,
  onTable,
  onHover,
  onMove,
}: {
  readonly text: string;
  /** As it stands in the note, for its name. */
  readonly words: string;
  readonly onTable: boolean;
  readonly onHover: (over: boolean) => void;
  readonly onMove: () => void;
}) {
  const dragged = useRef(false);
  const overSheet = (event: Event, info: PanInfo) => {
    const stage = (event.target as Element).closest(".l33-stage");
    return dropTargetAt(stage?.querySelectorAll("[data-sheet]"), info) !== null;
  };
  return (
    <motion.button
      type="button"
      className={`l33-phrase ${onTable ? "l33-phrase--written" : ""}`}
      aria-label={onTable ? `Hapus dari tabel: ${words}` : `Tulis di tabel: ${words}`}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.05, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(!onTable && overSheet(event, info))}
      onDragEnd={(event, info) => {
        onHover(false);
        if (overSheet(event, info) !== onTable) onMove();
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onMove();
      }}
    >
      {text}
    </motion.button>
  );
}

const REQUESTS = ["mau ke tempat paling gelap", "mau membeli lampu pengganti", "mau menulis laporan bulanan"];

function LampScene({
  current,
  phrases,
  sent,
  onToggle,
}: {
  readonly current: LampCase;
  readonly phrases: readonly Phrase[];
  readonly sent: boolean;
  readonly onToggle: (phrase: Phrase) => void;
}) {
  const [over, setOver] = useState(false);
  const above = (["what", "unit", "time"] as const).filter((phrase) => phrases.includes(phrase));
  const under = (["source", "extra"] as const).filter((phrase) => phrases.includes(phrase));
  const onTable = (phrase: Phrase, first: boolean) => {
    const text = current.words[phrase];
    if (sent) return <span key={phrase}>{written(phrase, text, first)}</span>;
    return (
      <PhraseTile
        key={phrase}
        text={written(phrase, text, true)}
        words={text}
        onTable
        onHover={setOver}
        onMove={() => onToggle(phrase)}
      />
    );
  };
  const inNote = (phrase: Phrase) =>
    phrases.includes(phrase) || sent ? (
      <span className={phrases.includes(phrase) ? "l33-used" : ""}>{current.words[phrase]}</span>
    ) : (
      <PhraseTile
        text={current.words[phrase]}
        words={current.words[phrase]}
        onTable={false}
        onHover={setOver}
        onMove={() => onToggle(phrase)}
      />
    );
  return (
    <>
      <Readers
        readers={lampReadings(current, phrases).map(({ reader, right, label, why }, i) => {
          const { person, waiting, ...after } = LAMP_ART[i];
          return sent
            ? { name: reader, person, scene: after[right ? "right" : "wrong"], label, why, wrong: !right }
            : { name: reader, person, scene: waiting, why: REQUESTS[i], wrong: false };
        })}
      />
      <Sheet
        name="Tabelmu"
        columns={["Kecamatan", "Jumlah"]}
        rows={LAMP_PLACES.map((name, i) => ({ name, cells: [current.poles[i]] }))}
        over={over}
        heading={above.length > 0 ? above.map((phrase, i) => onTable(phrase, i === 0)) : null}
        below={under.length > 0 ? under.map((phrase) => onTable(phrase, true)) : null}
      />
      <Note title="Catatanmu">
        {inNote("time")}, keliling malam dengan orang {inNote("source")}. Yang kuhitung {inNote("what")}, {inNote("unit")}.
        Hari itu {inNote("extra")}.
      </Note>
    </>
  );
}

/* ---------- Screen 3 ---------- */

function CopyScene({
  round,
  replaced,
  sent,
  onReplace,
}: {
  readonly round: number;
  readonly replaced: readonly Part[];
  readonly sent: boolean;
  readonly onReplace: (part: Part) => void;
}) {
  const current = copyCaseOf(round);
  const mistakes = sent ? copyMistakes(current, replaced) : [];
  const partButton = (part: Part) => {
    const text = shownPart(current, part, replaced);
    const wrong = mistakes.some((mistake) => mistake.part === part);
    return (
      <button
        key={part}
        type="button"
        className={`l33-part ${replaced.includes(part) ? "l33-part--new" : ""} ${wrong ? "l33-here" : ""}`}
        aria-label={`Ganti ${text}`}
        disabled={sent}
        onClick={() => onReplace(part)}
      >
        {/* A tapped part comes back with its other text */}
        <span key={text}>{written(part, text, true)}</span>
      </button>
    );
  };
  let scene = "fire-engine";
  let words = "Pemadam kebakaran menunggu tabelmu.";
  if (sent) {
    const first = mistakes[0]?.part;
    // Only in the first case a new one is sent
    if (first === undefined) scene = round % COPY_ART.length === 0 ? "fire-engine-new" : "fire-engine";
    else if (first === "time") scene = "file-2025";
    else if (first === "source") scene = "telephone-question";
    else scene = COPY_ART[round % COPY_ART.length][first];
    words = "Ini yang terjadi sesudah tabelmu dibaca.";
  }
  return (
    <>
      <Strip
        art={
          <Art
            key={String(sent)}
            person="firefighter"
            mood={moodOf(sent ? mistakes.length === 0 : null)}
            scene={scene}
          />
        }
        words={words}
      />
      <Sheet
        name="Tabel pemadam kebakaran"
        columns={["Kecamatan", "Jumlah"]}
        rows={COPY_PLACES.map((name, i) => ({ name, cells: [current.values[i]] }))}
        heading={(["what", "unit", "time"] as const).map(partButton)}
        below={partButton("source")}
      />
      <Note title="Catatan hitungan">{current.note}</Note>
    </>
  );
}

/* ---------- Screen 4 ---------- */

function TreeSheet({ current, asked }: { readonly current: TreeCase; readonly asked: readonly Question[] }) {
  const known = knownNeeds(current, asked);
  const line = (need: Need, first: boolean) => {
    const text = answerOf(current, need);
    return (
      <span key={need} className={asked.includes(need) && current.gaps.includes(need) ? "l33-answer" : ""}>
        {need === "column" ? text : written(need, text, first)}
      </span>
    );
  };
  const above = (["what", "unit", "time"] as const).filter((need) => known.includes(need));
  const under = (["column", "source"] as const).filter((need) => known.includes(need));
  const idle = idleAnswers(current, asked);
  const [planted, h] = treeTotals(current);
  return (
    <Sheet
      name="Tabel Pak Hendra"
      columns={["Jalan", "Ditanam", "H"]}
      rows={[
        ...current.rows.map((cells, i) => ({ name: STREETS[i], cells })),
        { name: "Semua", cells: [planted, h], total: true },
      ]}
      heading={above.length > 0 ? above.map((need, i) => line(need, i === 0)) : null}
      below={
        under.length + idle.length > 0 ? (
          <>
            {under.map((need) => line(need, true))}
            {idle.map((question) => (
              <span key={question} className="l33-answer">
                {capital(answerOf(current, question))}
              </span>
            ))}
          </>
        ) : null
      }
    />
  );
}

function AskScene({
  round,
  asked,
  onAsk,
}: {
  readonly round: number;
  readonly asked: readonly Question[];
  readonly onAsk: (question: Question) => void;
}) {
  return (
    <>
      <Strip
        art={<Art person="head" mood="usual" scene="moving-box-open" />}
        words={`Besok Pak Hendra pindah kantor. Ia masih sempat menjawab ${COUNT_WORDS[MOST_QUESTIONS].toLowerCase()} pertanyaan.`}
      />
      <TreeSheet current={treeCaseOf(round)} asked={[]} />
      <div className="l33-questions" role="group" aria-label="Pertanyaan untuk Pak Hendra">
        {questionsOf(round).map((question) => (
          <button
            key={question}
            type="button"
            className="l33-question"
            aria-pressed={asked.includes(question)}
            disabled={asked.length === MOST_QUESTIONS && !asked.includes(question)}
            onClick={() => onAsk(question)}
          >
            {QUESTION_WORDS[question]}
          </button>
        ))}
      </div>
    </>
  );
}

function LaterScene({ round, asked }: { readonly round: number; readonly asked: readonly Question[] }) {
  const current = treeCaseOf(round);
  const artOf = (need: Need, right: boolean): Pick<ReaderView, "person" | "scene"> => {
    // The first of the three took over from Pak Hendra
    if (need !== "column") {
      const { person, ...after } = NEED_ART[need];
      return { person: need === current.gaps[0] ? "clerk" : person, scene: after[right ? "right" : "wrong"] };
    }
    return { person: "clerk", scene: right ? "street-shady" : LETTER_ART[current.meaning] };
  };
  return (
    <>
      <p className="l33-words">Setahun kemudian tiga orang membuka tabel itu.</p>
      <Readers
        readers={yearLater(current, asked).map(({ need, reader, right, label, why }) => ({
          name: reader,
          ...artOf(need, right),
          label,
          why,
          wrong: !right,
        }))}
      />
      <TreeSheet current={current} asked={asked} />
    </>
  );
}

/* ---------- Summary ---------- */

/* ---------- The Langkah ---------- */

/** One screen: which case, what was done on it, and how far it is. */
interface Work {
  readonly round: number;
  readonly place: number | null;
  readonly noteOpen: boolean;
  readonly phrases: readonly Phrase[];
  readonly replaced: readonly Part[];
  readonly asked: readonly Question[];
  readonly sent: boolean;
  /** Screen 4: a year after the answers. */
  readonly later: boolean;
}

const newWork = (round: number): Work => ({
  round,
  place: null,
  noteOpen: false,
  phrases: [],
  replaced: [],
  asked: [],
  sent: false,
  later: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_33_TOTAL_STEPS }, () => newWork(0));

const toggled = <T,>(list: readonly T[], item: T): readonly T[] =>
  list.includes(item) ? list.filter((one) => one !== item) : [...list, item];

export function Langkah33({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-3-3", LESSON_33_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  usePicturesReady(AFTER_SENDING[step]);

  const save = () => {
    completeLangkah(3, 3)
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
  const show = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const send = () => show({ sent: true });
  const nextRound = () => show(newWork(round + 1));

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one) => newWork(one.round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string };
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Kirim tabelnya";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button once everything has happened. */
  const judge = (
    wrong: Outcome | null,
    retry: { readonly label: string; readonly go: () => void },
    right: Omit<IlaDockFeedback, "kind">
  ) => {
    if (wrong) {
      feedback = { kind: "wrong", label: wrong.label, whyText: wrong.why };
      primaryLabel = retry.label;
      onPrimary = retry.go;
      return;
    }
    feedback = { kind: "right", ...right };
    primaryLabel = "Lanjut";
    onPrimary = () => setStep(step + 1);
  };

  if (step === 0) {
    const current = bridgeCaseOf(round);
    const outcome = sent && work.place !== null ? crewOutcome(current, work.place) : null;
    const found = work.place === neediest(current);
    instruction = {
      task: "Kirim tukang ke kecamatan yang jembatannya paling parah.",
      how: "Tabel jembatan gantung ini dibuat petugas lapangan. Ketuk satu kecamatan, lalu kirim tukangnya.",
    };
    primaryLabel = "Kirim tukang";
    primaryDisabled = work.place === null;
    if (outcome) {
      hint = {
        explain: "Arti huruf ditentukan oleh pembuat tabel, jadi di tabel lain bisa berbeda. Ketuk “Catatan petugas” di bawah tabel untuk mencari artinya.",
        ask: "Huruf mana yang berarti paling parah, dan di kecamatan mana angkanya paling besar?",
      };
      judge(found ? null : outcome, { label: "Coba tabel lain", go: nextRound }, { label: outcome.label, whyText: outcome.why });
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Jembatan gantung">
        <BridgeScene round={round} chosen={work.place} sent={sent} />
        <Sheet
          name="Tabel jembatan gantung"
          columns={["Kecamatan", ...current.columns.map(({ letter }) => letter)]}
          rows={current.rows.map((cells, i) => ({ name: BRIDGE_PLACES[i], cells }))}
          chosen={work.place}
          here={outcome && !found ? work.place : null}
          onChoose={sent ? undefined : (next) => change({ place: next })}
        />
        <div className="l33-drawer">
          <button
            type="button"
            className="l33-note-button"
            aria-expanded={work.noteOpen}
            onClick={() => change({ noteOpen: !work.noteOpen })}
          >
            Catatan petugas
          </button>
          {work.noteOpen ? <Note title="Dari buku petugas">{current.note}</Note> : null}
        </div>
      </section>
    );
  } else if (step === 1) {
    const current = lampCaseOf(round);
    const guessing = lampReadings(current, work.phrases).filter(({ right }) => !right).length;
    const most = Math.max(...current.poles);
    instruction = {
      task: "Kirim tabel lampu jalanmu.",
      how: "Tiga orang memintanya. Tabelnya bisa ditulisi: ketuk atau seret kata dari catatanmu.",
    };
    if (sent) {
      hint = {
        explain: "Di bawah nama orang yang menebak terlihat apa yang belum ia ketahui. Cari kata yang menjawabnya di “Catatanmu”, lalu ketuk supaya tertulis di tabel.",
        ask: "Kalau kamu hanya menerima tabelnya, apa yang masih harus kamu tanyakan?",
      };
      judge(
        guessing > 0
          ? { label: `${COUNT_WORDS[guessing]} orang menebak sendiri.`, why: "Mereka hanya melihat tabelnya, bukan catatanmu." }
          : null,
        { label: "Perbaiki tabelmu", go: () => show({ sent: false }) },
        {
          label: "Tiga orang paham tanpa bertanya.",
          whyText: `Di ${LAMP_PLACES[current.poles.indexOf(most)]} ${most} tiang, tiap tiang ${LAMPS_PER_POLE} lampu, jadi ${most * LAMPS_PER_POLE} lampu. Semua itu terbaca dari tabelnya sendiri.`,
          term: {
            lead: "Tanggal yang kamu tulis tadi namanya",
            name: "referensi waktu",
            note: "Kapan keadaannya seperti itu, bukan kapan tabelnya diketik.",
          },
        }
      );
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Tabel lampu jalan">
        <LampScene
          current={current}
          phrases={work.phrases}
          sent={sent}
          onToggle={(phrase) => change({ phrases: toggled(work.phrases, phrase) })}
        />
      </section>
    );
  } else if (step === 2) {
    const current = copyCaseOf(round);
    instruction = {
      task: "Kirim tabel pemadam kebakaran.",
      how: "Berkas lama dipakai lagi dan angkanya sudah diganti. Keterangannya juga bisa diganti: ketuk saja.",
    };
    if (sent) {
      hint = {
        explain: "Keterangan lama yang lengkap belum tentu cocok dengan angka yang baru. Baca “Catatan hitungan”, lalu periksa judul, satuan, tahun, dan sumbernya satu per satu. Yang sudah cocok biarkan saja.",
        ask: "Bagian mana saja yang tidak cocok dengan catatannya?",
      };
      judge(
        copyOutcome(current, work.replaced),
        { label: "Coba tabel lain", go: nextRound },
        { label: current.right.label, whyText: current.right.why }
      );
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Tabel dari berkas lama">
        <CopyScene
          round={round}
          replaced={work.replaced}
          sent={sent}
          onReplace={(part) => change({ replaced: toggled(work.replaced, part) })}
        />
      </section>
    );
  } else {
    const current = treeCaseOf(round);
    instruction = {
      task: "Tanyai Pak Hendra sebelum ia pindah.",
      how: `Tabel pohonnya jadi milik kantormu. Pilih ${COUNT_WORDS[MOST_QUESTIONS].toLowerCase()} pertanyaan. Jawabannya ia tulis di tabel itu.`,
    };
    if (!sent) {
      primaryLabel = "Tanyakan";
      primaryDisabled = work.asked.length < MOST_QUESTIONS;
      screen = (
        <AskScene round={round} asked={work.asked} onAsk={(question) => change({ asked: toggled(work.asked, question) })} />
      );
    } else if (!work.later) {
      primaryLabel = "Lihat setahun lagi";
      onPrimary = () => show({ later: true });
      screen = (
        <>
          <Strip art={<Art person="head" mood="glad" scene="moving-box-closed" />} words="Pak Hendra menulis jawabannya di tabel, lalu menutup kardusnya." />
          <TreeSheet current={current} asked={work.asked} />
        </>
      );
    } else {
      hint = {
        explain: "Nanti orang hanya punya tabelnya, dan Pak Hendra tidak bisa ditanya lagi. Yang sudah tertulis di atas atau di bawah angkanya tidak perlu ditanyakan.",
        ask: "Jawaban dari pertanyaan ini menjelaskan angka di tabel, atau hal lain?",
      };
      judge(
        askingOutcome(current, work.asked),
        { label: "Terima tabel lain", go: nextRound },
        {
          label: "Tidak ada yang perlu menebak.",
          whyText: "Pak Hendra sudah jauh, tetapi tabelnya bisa menjawab sendiri.",
          term: {
            lead: "Data yang mudah dipahami pembacanya punya",
            name: "interpretabilitas",
            note: "Keterangan yang lebih lengkap ditulis di metadata.",
          },
        }
      );
      if (askingOutcome(current, work.asked) === null) {
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <LaterScene round={round} asked={work.asked} />;
    }
    screen = (
      <section className="ila-card l33-stage" aria-label="Tabel pohon">
        {screen}
      </section>
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="3.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_33_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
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
