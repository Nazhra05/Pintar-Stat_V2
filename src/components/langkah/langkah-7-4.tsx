"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { writeNumber } from "@/domain/learning/calculator";
import {
  DAYS,
  LESSON_74_TOTAL_STEPS,
  NONE_NAME,
  NO_ANSWERS,
  NO_PICKS,
  SOURCES,
  SOURCE_NAMES,
  errandOf,
  errandOutcome,
  eventCaseOf,
  eventOutcome,
  eventReason,
  eventResult,
  lastDayOf,
  pickSource,
  shelfCaseOf,
  shelfOutcome,
  shelfResults,
  thingCaseOf,
  thingResults,
  thingsOutcome,
  totalOn,
  writeAnswer,
  type Answer,
  type Answers,
  type Errand,
  type ErrandArt,
  type EventArt,
  type EventCase,
  type Mishap,
  type Outcome,
  type Picks,
  type RackTable,
  type RequestResult,
  type ShelfCase,
  type Thing,
  type ThingArt,
  type ThingResult,
  type TopicArt,
} from "@/domain/learning/kelas-7-4";
import { CARD } from "./cards/card-7-4";
import "./langkah-7-4.css";

/** A small thing beside a face or in a row. */
interface Picture {
  readonly name: string;
  readonly width: number;
  readonly height: number;
}

const picture = (name: string, width = 132, height = 132): Picture => ({ name, width, height });

/** Somebody, and what it is about. */
function Pair({ who, mood, thing }: { readonly who: PersonName; readonly mood: Mood; readonly thing: Picture }) {
  return (
    <div className="l74-pair">
      <Person name={who} mood={mood} />
      <Scene {...thing} />
    </div>
  );
}

/* ---------- Screen 1 ---------- */

const ASKERS: Readonly<Record<ErrandArt, { readonly who: PersonName; readonly tool: Picture }>> = {
  swim: { who: "swim-coach", tool: picture("swim-ring") },
  barber: { who: "barber", tool: picture("scissors") },
  crackers: { who: "cook", tool: picture("cracker-tray") },
  scarecrow: { who: "farmer", tool: picture("scarecrow") },
};

/** What the visitor finds; `needed` is the one place where somebody was waiting. */
const visitName = (art: ErrandArt, needed: boolean) => `visit-${art}-${needed ? "right" : "idle"}`;

function Strip({ art, children }: { readonly art: ReactNode; readonly children: ReactNode }) {
  return (
    <div className="l74-strip">
      {art}
      <p>{children}</p>
    </div>
  );
}

function OpenTable({
  table,
  places,
  chosen,
  onChoose,
}: {
  readonly table: RackTable;
  readonly places: readonly string[];
  readonly chosen: number | null;
  /** Without it the table lies there to be looked at. */
  readonly onChoose?: (place: number | null) => void;
}) {
  return (
    <div className="l74-open" role="group" aria-label={`Tabel: ${table.title}`}>
      <h2>{table.title}</h2>
      {places.map((place, at) => (
        <button
          key={place}
          type="button"
          aria-label={`Ke ${place}: ${writeNumber(table.values[at])} ${table.unit}`}
          aria-pressed={chosen === at}
          disabled={!onChoose}
          onClick={() => onChoose?.(chosen === at ? null : at)}
        >
          <span>{place}</span>
          <span>
            <strong>{writeNumber(table.values[at])}</strong> {table.unit}
          </span>
        </button>
      ))}
    </div>
  );
}

function ErrandScene({
  errand,
  taken,
  place,
  onChange,
}: {
  readonly errand: Errand;
  readonly taken: number | null;
  readonly place: number | null;
  readonly onChange: (next: { readonly taken?: number | null; readonly place: number | null }) => void;
}) {
  const { art, who, ask, tables, places } = errand;
  return (
    <>
      <Strip art={<Pair who={ASKERS[art].who} mood="thinking" thing={ASKERS[art].tool} />}>
        {who}: “{ask}”
      </Strip>
      <div className="l74-rack l74-rack--five" role="group" aria-label="Lima tabel di rak">
        {tables.map(({ title }, at) => (
          <button
            key={title}
            type="button"
            className="l74-sheet"
            aria-pressed={taken === at}
            onClick={() => onChange({ taken: taken === at ? null : at, place: null })}
          >
            <strong>{title}</strong>
          </button>
        ))}
      </div>
      {taken === null ? null : (
        <OpenTable key={taken} table={tables[taken]} places={places} chosen={place} onChoose={(next) => onChange({ place: next })} />
      )}
    </>
  );
}

function VisitScene({ errand, taken, place, right }: {
  readonly errand: Errand;
  readonly taken: number;
  readonly place: number;
  readonly right: boolean;
}) {
  const { art, tables, places, needed, elsewhere } = errand;
  return (
    <>
      <figure className={`l74-visit ${right ? "" : "l74-here"}`}>
        <Scene className="l74-scene" name={visitName(art, place === needed)} width={780} height={396} />
        <figcaption>
          <strong>{places[place]}</strong>
          {place === needed ? null : ` ${elsewhere}`}
        </figcaption>
      </figure>
      <OpenTable table={tables[taken]} places={places} chosen={place} />
    </>
  );
}

/* ---------- Screen 2 ---------- */

const THING_ART: Readonly<Record<ThingArt, Picture>> = {
  wasps: picture("wasp-nest"),
  pupils: picture("school-new-flag", 120),
  bridge: picture("red-bridge"),
  distance: picture("map-with-pin", 132, 112),
  river: picture("water-gauge-60", 100),
  teachers: picture("teacher-with-blackboard"),
  tofu: picture("snack-plate", 128, 112),
  hill: picture("green-hill"),
  circus: picture("circus-tent"),
  drums: picture("snare-drum"),
  bananas: picture("bananas"),
  building: picture("office-yellow", 240, 180),
};

/** The one who needed the figure. */
const THING_FACES: Readonly<Record<ThingArt, PersonName>> = {
  wasps: "firefighter",
  pupils: "pupil",
  bridge: "carpenter",
  distance: "driver",
  river: "announcer",
  teachers: "cook",
  tofu: "storekeeper",
  hill: "carpenter",
  circus: "girl-bun",
  drums: "pupil",
  bananas: "treasurer",
  building: "grandfather",
};

/** What an old table led to: a thing, or somebody with it on the head or in the hands. */
const THING_MISHAPS: Readonly<Partial<Record<ThingArt, Picture>>> = {
  river: picture("cake-adrift"),
  teachers: picture("crackers-only"),
  tofu: picture("hollow-tofu"),
  circus: picture("hen-on-field"),
  bananas: picture("three-bananas"),
};
const FACE_MISHAPS: Readonly<Partial<Record<ThingArt, string>>> = {
  wasps: "face-wasps-above",
  pupils: "face-report-in-wrapper",
  drums: "face-pan-as-hat",
};

const CLOCK = picture("waiting-clock", 112, 112);

function ThingScene({ things, picks, onPick }: {
  readonly things: readonly Thing[];
  readonly picks: Picks;
  readonly onPick: (picks: Picks) => void;
}) {
  // Whose day went to another thing just now
  const [dropped, setDropped] = useState<string | null>(null);
  return (
    <>
      <Strip
        art={
          <Scene className="l74-clock" {...CLOCK} />
        }
      >
        <span aria-live="polite">
          Hari ini kamu cuma sempat mencatat satu hal.
          {dropped ? ` ${dropped} tidak jadi dicatat hari ini.` : ""}
        </span>
      </Strip>
      <ul className="l74-things">
        {things.map(({ art, name, ask }, at) => (
          <li key={name}>
            <Scene className="l74-thing" {...THING_ART[art]} />
            <p>
              <strong>{name}</strong> {ask}
            </p>
            <div role="group" aria-label={name}>
              {SOURCES.map((source) => (
                <button
                  key={source}
                  type="button"
                  className="l74-button"
                  aria-pressed={picks[at] === source}
                  onClick={() => {
                    const before = picks.indexOf("today");
                    setDropped(source === "today" && before >= 0 && before !== at ? things[before].name : null);
                    onPick(pickSource(picks, at, source));
                  }}
                >
                  {SOURCE_NAMES[source]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ThingResultArt({ result: { thing: { art }, yours, right } }: { readonly result: ThingResult }) {
  if (right) return <Pair who={THING_FACES[art]} mood="glad" thing={THING_ART[art]} />;
  // The whole day went into measuring
  if (yours === "today") return <Pair who="analyst" mood="worried" thing={CLOCK} />;
  const face = FACE_MISHAPS[art];
  if (!face) return <Pair who={THING_FACES[art]} mood="worried" thing={THING_MISHAPS[art] ?? THING_ART[art]} />;
  return (
    <div className="l74-pair">
      <Scene name={face} width={200} height={240} />
      <Scene {...THING_ART[art]} />
    </div>
  );
}

function ThingResults({ results }: { readonly results: readonly ThingResult[] }) {
  return (
    <ul className="l74-outcomes">
      {results.map((result) => (
        <li key={result.thing.name} className={result.right ? "l74-outcome--right" : "l74-outcome--wrong"}>
          <ThingResultArt result={result} />
          <div>
            <h2>
              {result.thing.name}, {SOURCE_NAMES[result.yours].toLowerCase()}
            </h2>
            <p>{result.act}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Screen 3 ---------- */

const GOODS: Readonly<Record<EventArt, Picture>> = {
  ice: picture("fruit-ice"),
  sack: picture("jute-sack"),
  hat: picture("straw-hat"),
  crayon: picture("crayons"),
};

const SELLERS: Readonly<Record<EventArt, PersonName>> = {
  ice: "resident",
  sack: "storekeeper",
  hat: "cleaner",
  crayon: "grandfather",
};

/** How the event went; every one of them is a picture of its own. */
const EVENT_ENDS = ["right", "late", "forgotten", "doubled", "early"] as const;
const eventName = (art: EventArt, end: (typeof EVENT_ENDS)[number]) => `event-${art}-${end}`;

function eventEnd(current: EventCase, day: number, note: readonly string[]): (typeof EVENT_ENDS)[number] {
  const { late, forgotten, doubled, missedInTime } = eventResult(current, day, note);
  if (late) return "late";
  if (forgotten.length > 0) return "forgotten";
  if (doubled.length > 0) return "doubled";
  return missedInTime > 0 ? "early" : "right";
}

function Letter({ current, day, note }: { readonly current: EventCase; readonly day: number; readonly note: readonly string[] }) {
  return (
    <div className="l74-letter" role="group" aria-label="Pesan untuk dikirim" aria-live="polite">
      <p>
        Untuk {current.seller.toLowerCase()}, hari {DAYS[day]}: <strong>{writeNumber(totalOn(current, day))} {current.people}</strong>
      </p>
      <p>{note.length > 0 ? `Belum termasuk ${note.join(", ")}.` : "Tanpa catatan."}</p>
    </div>
  );
}

const WEEK = DAYS.slice(0, 6);

function ReportScene({ current, day, note, onWait, onNote }: {
  readonly current: EventCase;
  readonly day: number;
  readonly note: readonly string[];
  readonly onWait: () => void;
  readonly onNote: (note: readonly string[]) => void;
}) {
  const { art, event, seller, people, reports, deadline, eventDay } = current;
  return (
    <>
      <Strip art={<Pair who={SELLERS[art]} mood="thinking" thing={GOODS[art]} />}>
        {event} hari {DAYS[eventDay]}. {seller} butuh jumlah {people} paling lambat {DAYS[deadline]}.
      </Strip>
      <ol className="l74-week" aria-label={`Hari ini ${DAYS[day]}`}>
        {WEEK.map((name, at) => (
          <li key={name} className={at === day ? "l74-now" : at < day ? "l74-past" : ""} aria-current={at === day ? "date" : undefined}>
            <span>
              {name.slice(0, 3)}
              <span className="ila-sr-only">{name.slice(3)}</span>
            </span>
            {at === deadline ? (
              <>
                <Scene name="deadline-flag" width={72} height={72} />
                <span className="ila-sr-only">, paling lambat</span>
              </>
            ) : null}
            {at === eventDay ? (
              <>
                <Scene {...GOODS[art]} />
                <span className="ila-sr-only">, {event.toLowerCase()}</span>
              </>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="l74-reports" role="group" aria-label="Laporan tujuh nagari">
        {reports.map(({ nagari, count, day: comes }) => {
          const isIn = comes <= day;
          return (
            <button
              key={nagari}
              type="button"
              className="l74-button"
              aria-pressed={note.includes(nagari)}
              onClick={() => onNote(reports.map((one) => one.nagari).filter((one) => (one === nagari) !== note.includes(one)))}
            >
              <span>{nagari}</span>{" "}
              {isIn ? <strong key="in" className={comes === day ? "l74-comes" : ""}>{count} {people}</strong> : <span>belum ada</span>}
            </button>
          );
        })}
      </div>
      <p className="l74-hint">Ketuk nagari untuk menyebutnya di catatan.</p>
      <Letter current={current} day={day} note={note} />
      {day < lastDayOf(current) ? (
        <button type="button" className="l74-button l74-wait" onClick={onWait}>
          Tunggu sampai {DAYS[day + 1]}
        </button>
      ) : null}
    </>
  );
}

/* ---------- Screen 4 ---------- */

const TOPIC_ART: Readonly<Record<TopicArt, Picture>> = {
  signal: picture("radio-tower", 144, 180),
  restaurant: picture("hot-bowl"),
  monkey: picture("monkey"),
  waterfall: picture("spring", 128, 112),
  tailor: picture("thread-spool"),
  minibus: picture("minibus"),
  snake: picture("snake"),
  firefly: picture("fireflies-in-jar"),
  satay: picture("satay"),
  swing: picture("broken-swing"),
  cave: picture("cave"),
  bee: picture("bee"),
  guard: picture("guard-post"),
  music: picture("music-notes"),
  honey: picture("honey-jar"),
};

const REQUEST_FACES: Readonly<Record<string, PersonName>> = {
  "Pemasang antena": "clerk",
  "Penulis buku wisata": "treasurer",
  "Pawang monyet": "farmer",
  "Pemandu wisata": "rescuer",
  "Calon pengantin": "announcer",
  Montir: "storekeeper",
  "Pawang ular": "grandfather",
  "Pengantar obat": "vet",
  Fotografer: "analyst",
  "Pembuat tusuk sate": "cook",
  "Tukang las": "driver",
  "Penjual tali": "gatekeeper",
  "Pembuat stoples": "cleaner",
  "Penjual kopi": "grandmother",
  "Grup musik": "barber",
  "Pembuat label": "resident",
};

/** What became of the one who asked. */
const SHELF_MISHAPS: Readonly<Record<Mishap, Picture>> = {
  place: picture("signpost"),
  year: picture("old-table"),
  topic: picture("bubble-question", 144, 120),
  alone: picture("magnifier"),
};

function ShelfScene({ current, answers, onAnswer }: {
  readonly current: ShelfCase;
  readonly answers: Answers;
  readonly onAnswer: (answers: Answers) => void;
}) {
  const [active, setActive] = useState(0);
  const { tables, requests } = current;
  const { who, ask } = requests[active];
  const choose = (answer: Answer) =>
    onAnswer(answers.map((one, i) => (i !== active ? one : one === answer ? null : answer)));
  return (
    <>
      <div className="l74-askers" role="group" aria-label="Empat penanya">
        {requests.map((request, at) => {
          const answer = answers[at];
          return (
            <button
              key={request.who}
              type="button"
              aria-label={`${request.who}, ${answer === null ? "belum dijawab" : `jawabanmu: ${writeAnswer(current, answer)}`}`}
              aria-pressed={active === at}
              onClick={() => setActive(at)}
            >
              <span className="l74-pair">
                <Person name={REQUEST_FACES[request.who]} mood={answer === null ? "thinking" : "usual"} />
                <Scene {...TOPIC_ART[request.art]} />
                <svg className="l74-mark" viewBox="0 0 24 30" aria-hidden="true">
                  <path d="M2 2h20v26H2Z" />
                  {answer === null ? null : answer === "none" ? <path d="M7 15h10" /> : <path d="M2 9h20M7 15h10M7 21h7" />}
                </svg>
              </span>
              {request.who}
            </button>
          );
        })}
      </div>
      <p className="l74-ask" aria-live="polite">
        {who}: “{ask}”
      </p>
      <div className="l74-rack l74-rack--six" role="group" aria-label={`Jawaban untuk ${who}`}>
        {tables.map(({ title, area, year }, at) => (
          <button
            key={writeAnswer(current, at)}
            type="button"
            className="l74-sheet"
            aria-label={writeAnswer(current, at)}
            aria-pressed={answers[active] === at}
            onClick={() => choose(at)}
          >
            <strong>{title}</strong>
            <span>{area}</span>
            <span>{year}</span>
          </button>
        ))}
        <button type="button" className="l74-button" aria-pressed={answers[active] === "none"} onClick={() => choose("none")}>
          {NONE_NAME}
        </button>
      </div>
    </>
  );
}

function ShelfResults({ current, results }: { readonly current: ShelfCase; readonly results: readonly RequestResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat permintaan">
      <ul className="l74-outcomes">
        {results.map(({ request: { art, who, ask }, yours, fits, mishap, act }) => (
          <li key={who} className={mishap ? "l74-outcome--wrong" : "l74-outcome--right"}>
            <div className="l74-pair">
              <Person name={REQUEST_FACES[who]} mood={mishap ? "worried" : "glad"} />
              <Scene {...TOPIC_ART[art]} />
              {mishap ? <Scene {...SHELF_MISHAPS[mishap]} /> : null}
            </div>
            <div>
              <h2>
                {who}: “{ask}”
              </h2>
              <p>{act}</p>
              <dl>
                <dt>Jawabanmu</dt>
                <dd>{writeAnswer(current, yours)}</dd>
                {mishap ? (
                  <>
                    <dt>Yang pas</dt>
                    <dd>{writeAnswer(current, fits)}</dd>
                  </>
                ) : null}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly taken: number | null;
  readonly place: number | null;
  readonly picks: Picks;
  readonly day: number;
  readonly note: readonly string[];
  readonly answers: Answers;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  taken: null,
  place: null,
  picks: NO_PICKS,
  day: 0,
  note: [],
  answers: NO_ANSWERS,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_74_TOTAL_STEPS }, () => newWork(0));

/** What a screen shows after its answer. */
function laterPictures(step: number, round: number): readonly string[] {
  const faces = (who: PersonName) => [personSrc(who, "glad"), personSrc(who, "worried")];
  if (step === 0) {
    const { art } = errandOf(round);
    return [sceneSrc(visitName(art, true)), sceneSrc(visitName(art, false))];
  }
  if (step === 1) {
    return [
      personSrc("analyst", "worried"),
      ...thingCaseOf(round).flatMap(({ art }) => {
        const mishap = FACE_MISHAPS[art] ?? THING_MISHAPS[art]?.name;
        return [...faces(THING_FACES[art]), ...(mishap ? [sceneSrc(mishap)] : [])];
      }),
    ];
  }
  if (step === 2) return EVENT_ENDS.map((end) => sceneSrc(eventName(eventCaseOf(round).art, end)));
  return [
    ...shelfCaseOf(round).requests.flatMap(({ who }) => faces(REQUEST_FACES[who])),
    ...Object.values(SHELF_MISHAPS).map(({ name }) => sceneSrc(name)),
  ];
}

export function Langkah74({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-4", LESSON_74_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 4)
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
  usePicturesReady(laterPictures(step, round));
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

  /** The result card and the button after sending, on the first three screens. */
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
    const errand = errandOf(round);
    const { taken, place } = work;
    instruction = {
      task: "Jawab satu permintaan data.",
      how: "Ada lima tabel di rak. Buka satu, lalu ketuk tempat yang harus didatangi. Kamu boleh melihat semuanya dulu.",
    };
    if (sent && taken !== null && place !== null) {
      const outcome = errandOutcome(errand, taken, place);
      hint = {
        explain: "Judul yang mirip belum tentu menjawab. Sebelum membuka tabel, baca lagi apa yang ia cari. Tempat yang pas tidak selalu yang angkanya paling besar.",
        ask: "Tabelnya harus berisi apa, dan ia mencari angka yang besar atau yang kecil?",
      };
      judge(outcome, "Bantu yang lain", {
        kind: "right",
        label: errand.done,
        whyText: "Tabelnya memuat yang ditanyakan. Judul lain boleh mirip, angkanya boleh lebih besar.",
        term: { lead: "Sejauh mana data memenuhi kebutuhan orang yang memakainya, itu namanya", name: "Relevansi" },
      });
      screen = (
        <section className="ila-card l74-stage" aria-label="Yang terjadi di sana">
          <VisitScene errand={errand} taken={taken} place={place} right={outcome === null} />
        </section>
      );
    } else {
      primaryLabel = "Berangkat";
      primaryDisabled = taken === null || place === null;
      screen = (
        <section className="ila-card l74-stage" aria-label="Permintaan dan rak tabel">
          <ErrandScene key={round} errand={errand} taken={taken} place={place} onChange={change} />
        </section>
      );
    }
  } else if (step === 1) {
    const things = thingCaseOf(round);
    const { picks } = work;
    const chosen = picks.filter((one) => one !== null);
    instruction = {
      task: "Pilih data untuk tiga permintaan.",
      how: "Pakai tabel yang sudah ada, atau catat hari ini. Mencatat makan waktu seharian, jadi cukup untuk satu hal saja.",
    };
    if (sent) {
      const results = thingResults(things, chosen);
      hint = {
        explain: "Makin cepat sesuatu berubah, makin baru datanya harus. Catat sendiri hanya kalau tabel tahun ini pun sudah ketinggalan.",
        ask: "Hal ini berubah tiap hari, tiap tahun, atau hampir tidak pernah?",
      };
      judge(thingsOutcome(results), "Coba permintaan lain", {
        kind: "right",
        label: "Ketiganya bisa dipakai, dan harimu tidak terbuang.",
        whyText: "Boleh setua apa datanya? Tergantung seberapa cepat hal itu berubah.",
      });
      screen = (
        <section className="ila-card l74-stage" aria-label="Yang terjadi dengan tiga permintaan">
          <ThingResults results={results} />
        </section>
      );
    } else {
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = chosen.length < picks.length;
      screen = (
        <section className="ila-card l74-stage" aria-label="Tiga permintaan">
          <ThingScene key={round} things={things} picks={picks} onPick={(next) => change({ picks: next })} />
        </section>
      );
    }
  } else if (step === 2) {
    const current = eventCaseOf(round);
    const { day, note } = work;
    instruction = {
      task: "Kirim jumlahnya ke yang menunggu.",
      how: "Laporan tujuh nagari masuk sedikit demi sedikit. Kirim hari ini, atau tunggu sampai besok. Catatan boleh diisi, boleh juga tidak.",
    };
    if (sent) {
      const outcome = eventOutcome(current, day, note);
      hint = {
        explain: "Laporan masih bisa bertambah, tetapi angka yang lewat batas tidak terpakai lagi. Di catatan, sebutkan hanya nagari yang masih “belum ada”.",
        ask: "Sampai hari apa kamu boleh menunggu, dan siapa yang belum masuk hari itu?",
      };
      judge(outcome, "Coba acara lain", {
        kind: "right",
        label: current.done,
        whyText: eventReason(current, note),
        term: { lead: "Seberapa cepat data sampai ke yang membutuhkannya, itu namanya", name: "Aktualitas" },
      });
      screen = (
        <section className="ila-card l74-stage" aria-label="Yang terjadi di acaranya">
          <div className={`l74-visit ${outcome ? "l74-here" : ""}`}>
            <Scene className="l74-scene" name={eventName(current.art, eventEnd(current, day, note))} width={640} height={325} />
          </div>
          <Letter current={current} day={day} note={note} />
        </section>
      );
    } else {
      primaryLabel = "Kirim hari ini";
      screen = (
        <section className="ila-card l74-stage" aria-label="Laporan yang masuk">
          <ReportScene
            key={round}
            current={current}
            day={day}
            note={note}
            onWait={() => change({ day: day + 1 })}
            onNote={(next) => change({ note: next })}
          />
        </section>
      );
    }
  } else {
    const current = shelfCaseOf(round);
    const { answers } = work;
    const given = answers.filter((one) => one !== null);
    if (!sent) {
      instruction = {
        task: "Jawab empat permintaan.",
        how: "Ketuk penanyanya, lalu pilih satu tabel dari rak, atau jawab belum ada. Keempatnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = given.length < answers.length;
      screen = (
        <section className="ila-card l74-stage" aria-label="Empat permintaan dan enam tabel">
          <ShelfScene key={round} current={current} answers={answers} onAnswer={(next) => change({ answers: next })} />
        </section>
      );
    } else {
      const results = shelfResults(current, given);
      const wrong = shelfOutcome(results);
      if (wrong) {
        hint = {
          explain: "Judul tabel bisa memakai kata lain, jadi cocokkan artinya. Cocokkan juga wilayahnya, dan tahunnya kalau disebut. “Belum ada” juga jawaban, tetapi periksa dulu seluruh raknya.",
          ask: "Ada tabel yang cocok di semuanya, atau hanya mirip?",
        };
        feedback = { kind: "wrong", label: wrong };
        primaryLabel = "Jawab yang lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Tidak ada yang berangkat ke tempat yang keliru.",
          whyText: "Kamu melihat isi, wilayah, dan tahunnya. Kalau tabelnya tidak ada, penanyanya tahu harus bertanya ke tempat lain.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <ShelfResults current={current} results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.4"
      resultCard
      currentStep={step}
      totalSteps={LESSON_74_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan jawabanmu."}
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
