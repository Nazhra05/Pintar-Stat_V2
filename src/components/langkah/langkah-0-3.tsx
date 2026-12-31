"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
  type IlaMoments,
} from "@/components/langkah/ila/ila-shell";
import { Arrives, type Beat } from "@/components/langkah/ila/moments";
import { Person, personSrc, Scene, sceneSrc, type PersonName } from "@/components/langkah/ila/pictures";
import { Mini, MiniRow, Named, Stamped, Teller, Thing } from "@/components/langkah/ila/story-parts";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  ADVICE_STORY,
  ADVICE_TITLES,
  CENSUS_STORY,
  COMPLAINT_BOOK,
  COMPLAINT_STORY,
  COMPLAINT_VILLAGE,
  FIRST_IN_QUEUE,
  HOUSES,
  HOUSES_HINT,
  HOUSES_PER_STREET,
  HOUSES_REPLY,
  LESSON_03_TOTAL_STEPS,
  METHODS,
  METHOD_NAMES,
  NO_VISITS,
  OFFICE_BOOKS,
  OFFICE_STORY,
  REQUESTS,
  SAMPLE_SIZE,
  askHouse,
  censusHint,
  censusProblem,
  censusResult,
  createCensusVillage,
  createVillage,
  driftHint,
  estimateHint,
  judgeEstimate,
  methodHint,
  recordsHint,
  recordsProblem,
  replyToEstimate,
  sampleHint,
  streetOf,
  surveyStory,
  toggled,
  unrecordedHint,
  unrecordedProblem,
  visit,
  type CensusVillage,
  type CensusVisits,
  type DataRequest,
  type Method,
  type UnrecordedProblem,
  type Village,
} from "@/domain/learning/kelas-0-3";
import { nextInQueue } from "@/domain/learning/one-at-a-time";
import { CARD } from "./cards/card-0-3";
import "./langkah-0-3.css";

const HOUSE_LOOKS = ["unknown", "water", "dry", "closed"] as const;
type HouseLook = (typeof HOUSE_LOOKS)[number];

function House({ look }: { readonly look: HouseLook }) {
  return <Scene className="l03-house-art" name={`house-${look}-small`} width={160} height={160} />;
}

function WaterLegend() {
  return (
    <p className="l03-legend">
      <span>
        <House look="dry" /> belum punya air
      </span>
      <span>
        <House look="water" /> sudah punya air
      </span>
      <span>
        <i /> pipa
      </span>
    </p>
  );
}

/** The five streets. `walkerAt` is where the officer stands; `sweep` walks to the end of that street. */
function Nagari({
  label,
  pipeSide,
  walkerAt,
  sweep = false,
  renderHouse,
}: {
  readonly label: string;
  readonly pipeSide?: Village["pipeSide"];
  readonly walkerAt?: number;
  readonly sweep?: boolean;
  readonly renderHouse: (house: number) => ReactNode;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const column = walkerAt === undefined ? 0 : walkerAt % HOUSES_PER_STREET;
  const y = walkerAt === undefined ? "0%" : `${streetOf(walkerAt) * 100}%`;
  return (
    <div className={`l03-nagari ${pipeSide ? `l03-nagari--pipe-${pipeSide}` : ""}`}>
      <div className="l03-streets" role="group" aria-label={label}>
        {Array.from({ length: HOUSES }, (_, house) => renderHouse(house))}
        {walkerAt === undefined ? null : (
          <motion.span
            key={sweep ? `street-${streetOf(walkerAt)}` : "walker"}
            className="l03-walker"
            aria-hidden="true"
            initial={sweep && !prefersReduced ? { x: "0%", y } : false}
            animate={{ x: `${(sweep ? HOUSES_PER_STREET - 1 : column) * 100}%`, y }}
            transition={
              sweep && !prefersReduced
                ? { duration: HOUSES_PER_STREET * WALK_SECONDS, ease: "linear" }
                : resolveMotionTransition("springLayout", prefersReduced)
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/people/officer-walking.webp" alt="" width={130} height={190} />
          </motion.span>
        )}
      </div>
    </div>
  );
}

const WALK_SECONDS = 0.11;
/** How long the whole nagari, or the houses in a frame, stay in sight before somebody speaks. */
const REVEAL_MS = 2200;
const FRAMED_MS = 1500;

/* ---------- What is told ---------- */

const quoted = (text: string) => `“${text}”`;

function surveyBeats(round: number): readonly Beat[] {
  const says = surveyStory(round);
  const camat = {
    scene: (named: number) => (
      <Arrives on={named > 0}>
        <Named name="head">Camat</Named>
      </Arrives>
    ),
  };
  if (round > 0) return [{ say: says[0], ...camat }];
  return [
    {
      say: says[0],
      scene: (named) => (
        <>
          <Arrives on={named > 0}>
            <Thing className="l03-tap" name="water-tap" />
          </Arrives>
          <Arrives on={named > 1}>
            <Thing className="l03-street" name="houses-street" />
          </Arrives>
        </>
      ),
    },
    { say: says[1], ...camat },
  ];
}

const CENSUS_BEATS: readonly Beat[] = [
  {
    say: CENSUS_STORY[0],
    scene: (named) => (
      <>
        <Arrives on={named > 0}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="l03-officer" src="/illustrations/people/officer-walking.webp" alt="" width={130} height={190} />
        </Arrives>
        <Arrives on={named > 1}>
          <Thing className="l03-street" name="houses-street" />
        </Arrives>
      </>
    ),
  },
  {
    say: CENSUS_STORY[1],
    scene: (named) => (
      <Arrives on={named > 0}>
        <Thing className="l03-street" name="two-residents" />
      </Arrives>
    ),
  },
];

const OFFICE_BEATS: readonly Beat[] = [
  {
    say: OFFICE_STORY[0],
    scene: (named) => (
      <>
        <Arrives on={named > 0}>
          <Named name="head">Camat</Named>
        </Arrives>
        <Arrives on={named > 1}>
          <Mini title="Kartu keluarga baru">
            <MiniRow name="Bulan Juni" value="?" />
          </Mini>
        </Arrives>
      </>
    ),
  },
  {
    say: OFFICE_STORY[1],
    scene: (named) => (
      <Arrives on={named > 0}>
        <Thing name="waiting-clock" />
      </Arrives>
    ),
  },
];

const COMPLAINT_BEATS: readonly Beat[] = [
  {
    say: COMPLAINT_STORY[0],
    scene: (named) => (
      <>
        <Arrives on={named > 0}>
          <Named name="clerk">Rekanmu</Named>
        </Arrives>
        <Arrives on={named > 1}>
          <Mini kind="yellow" title="Buku keluhan air">
            {COMPLAINT_BOOK.map((house) => (
              <MiniRow key={house} name={`Rumah ${house + 1}`} />
            ))}
          </Mini>
        </Arrives>
      </>
    ),
  },
  {
    say: COMPLAINT_STORY[1],
    scene: (named) => (
      <Arrives on={named > 0}>
        <Thing className="l03-street" name="residents-with-buckets" />
      </Arrives>
    ),
  },
];

const SAYS_SO: Readonly<Record<UnrecordedProblem["kind"], PersonName>> = {
  "in-book": "clerk",
  "has-water": "grandmother",
  forgotten: "resident",
};

const officeOf = (request: DataRequest) => `Pegawai ${request.from}`;

/** Everybody tells their own request; the first one is told about as well. */
function requestBeats(request: DataRequest): readonly Beat[] {
  const asks: Beat = {
    say: quoted(request.text),
    spoken: true,
    scene: () => <Named name={request.look}>{officeOf(request)}</Named>,
  };
  if (request !== FIRST_IN_QUEUE.current) return [asks];
  return [
    {
      say: ADVICE_STORY,
      scene: (named) => (
        <Arrives on={named > 0} className="l03-visitors">
          <Person name="driver" />
          <Person name="treasurer" />
          <Person name="analyst" />
        </Arrives>
      ),
    },
    asks,
  ];
}

/** The nagari in small, with the houses that were visited in color, and the name of the way on it. */
function StampedMap({ name, on, lookOf }: {
  readonly name: string;
  readonly on: boolean;
  readonly lookOf: (house: number) => HouseLook;
}) {
  return (
    <Stamped on={on} name={name} below>
      <div className="l03-map">
        {Array.from({ length: HOUSES }, (_, house) => (
          <House key={house} look={lookOf(house)} />
        ))}
      </div>
    </Stamped>
  );
}

/* ---------- Screen 1 ---------- */

function AskScreen({
  village,
  asked,
  estimate,
  revealed,
  onAsk,
  onEstimate,
}: {
  readonly village: Village;
  readonly asked: readonly number[];
  /** Null until the slider is moved: 0 is an answer too. */
  readonly estimate: number | null;
  readonly revealed: boolean;
  readonly onAsk: (house: number) => void;
  readonly onEstimate: (value: number) => void;
}) {
  const full = asked.length === SAMPLE_SIZE;
  const dry = asked.filter((house) => village.dry[house]).length;
  return (
    <section className="l03-stage" aria-label="Nagari dengan 40 rumah">
      <Nagari
        label="Rumah di nagari"
        pipeSide={village.pipeSide}
        walkerAt={asked.at(-1)}
        renderHouse={(house) => {
          const wasAsked = asked.includes(house);
          const known = wasAsked || revealed;
          const look = !known ? "unknown" : village.dry[house] ? "dry" : "water";
          const state = !known ? "belum ditanya" : village.dry[house] ? "belum punya air" : "punya air";
          return (
            <button
              key={house}
              type="button"
              className={`l03-house ${revealed && !wasAsked ? "l03-house--faded" : ""}`}
              aria-label={`Rumah ${house + 1}, ${state}`}
              aria-disabled={wasAsked || full}
              onClick={() => onAsk(house)}
            >
              <House look={look} />
            </button>
          );
        }}
      />
      <WaterLegend />
      <div className="l03-answers" aria-hidden="true">
        {Array.from({ length: SAMPLE_SIZE }, (_, i) => (
          <span key={i} className="l03-answer-slot">
            {asked[i] === undefined ? null : <House look={village.dry[asked[i]] ? "dry" : "water"} />}
          </span>
        ))}
      </div>
      <p className="l03-so-far" aria-live="polite">
        {full ? `${dry} dari 10 rumah belum punya air` : `${asked.length} dari 10 rumah sudah ditanya`}
      </p>
      <div className="l03-estimate">
        {full ? (
          <>
            <input
              id="l03-estimate"
              type="range"
              aria-label="Perkiraan rumah yang belum punya air"
              min={0}
              max={HOUSES}
              value={estimate ?? 0}
              onChange={(event) => onEstimate(Number(event.target.value))}
              // A tap on 0, where the slider stands already, changes nothing but is an answer
              onClick={(event) => onEstimate(Number(event.currentTarget.value))}
            />
            <output htmlFor="l03-estimate">{estimate ?? "?"} rumah</output>
          </>
        ) : null}
      </div>
    </section>
  );
}

/* ---------- Screen 2 ---------- */

function CountScreen({
  village,
  visits,
  lastTap,
  sent,
  onVisit,
}: {
  readonly village: CensusVillage;
  readonly visits: CensusVisits;
  readonly lastTap: number | null;
  readonly sent: boolean;
  readonly onVisit: (house: number) => void;
}) {
  const result = censusResult(visits, village);
  const sweep = lastTap !== null && !visits.knocked.includes(lastTap);
  return (
    <section className="l03-stage" aria-label="Nagari dengan 40 rumah">
      <Nagari
        label="Rumah di nagari"
        walkerAt={lastTap ?? undefined}
        sweep={sweep}
        renderHouse={(house) => {
          const visited = visits.visited.includes(house);
          const closed = !visited && visits.knocked.includes(house);
          const state = visited ? `${village.people[house]} orang` : closed ? "tidak ada orang, datangi lagi" : "belum didatangi";
          return (
            <button
              key={house}
              type="button"
              className={`l03-house ${sent && !visited ? "l03-house--here" : ""}`}
              style={{ "--l03-delay": `${(house % HOUSES_PER_STREET) * WALK_SECONDS}s` } as CSSProperties}
              aria-label={`Rumah ${house + 1}, ${state}`}
              aria-disabled={visited}
              onClick={() => onVisit(house)}
            >
              {/* Stays in place until the officer reaches the house */}
              <House look="unknown" />
              {visited || closed ? (
                <>
                  <span className="l03-reached">
                    <House look={visited ? "water" : "closed"} />
                  </span>
                  <span className={`l03-tag l03-tag--reached ${closed ? "l03-tag--closed" : ""}`}>
                    {visited ? village.people[house] : "?"}
                  </span>
                </>
              ) : null}
            </button>
          );
        }}
      />
      <p className="l03-legend">
        <span>
          <House look="closed" /> tidak ada orang, ketuk untuk datang lagi
        </span>
      </p>
      <dl className="l03-tally" aria-live="polite">
        <div>
          <dt>Orang terhitung</dt>
          <dd>{result.counted}</dd>
        </div>
        <div>
          <dt>Lama bekerja</dt>
          <dd>{result.days} hari</dd>
        </div>
      </dl>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

type Destination = "houses" | "office" | null;

function PlaceScreen({ onGo }: { readonly onGo: (destination: Destination) => void }) {
  return (
    <section className="l03-places" aria-label="Tempat mencari jawaban">
      <button type="button" className="l03-place" onClick={() => onGo("houses")}>
        <Scene className="l03-place-art" name="houses-street" width={320} height={240} />
        Rumah warga
      </button>
      <button type="button" className="l03-place" onClick={() => onGo("office")}>
        <Scene className="l03-place-art" name="counter-books" width={320} height={240} />
        Buku loket di kantor
      </button>
    </section>
  );
}

function BooksScreen({ picked, onPick }: { readonly picked: readonly string[]; readonly onPick: (id: string) => void }) {
  return (
    <section className="l03-books" aria-label="Buku loket">
      {OFFICE_BOOKS.map((book) => (
        <div key={book.name} className="l03-book" role="group" aria-label={book.name}>
          <h2>{book.name}</h2>
          {book.records.map((record) => (
            <button
              key={record.id}
              type="button"
              className="l03-record"
              aria-pressed={picked.includes(record.id)}
              onClick={() => onPick(record.id)}
            >
              <strong>{record.service}</strong>
              {record.date}
            </button>
          ))}
        </div>
      ))}
      <p className="l03-so-far" aria-live="polite">
        {`Terhitung: ${picked.length} kartu keluarga`}
      </p>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

function UnrecordedScreen({
  marked,
  mistake,
  onMark,
}: {
  readonly marked: readonly number[];
  /** The marked house that is about to be told about */
  readonly mistake?: number;
  readonly onMark: (house: number) => void;
}) {
  return (
    <section className="l03-stage" aria-label="Buku keluhan dan nagari">
      <div className="l03-complaints">
        <h2>Buku keluhan air</h2>
        <ul>
          {COMPLAINT_BOOK.map((house) => (
            <li key={house}>Rumah {house + 1}</li>
          ))}
        </ul>
      </div>
      <Nagari
        label="Rumah di nagari"
        pipeSide={COMPLAINT_VILLAGE.pipeSide}
        renderHouse={(house) => {
          const dry = COMPLAINT_VILLAGE.dry[house];
          return (
            <button
              key={house}
              type="button"
              className={`l03-house l03-house--numbered ${house === mistake ? "l03-house--here" : ""}`}
              aria-label={`Rumah ${house + 1}, ${dry ? "belum punya air" : "punya air"}`}
              aria-pressed={marked.includes(house)}
              onClick={() => onMark(house)}
            >
              <House look={dry ? "dry" : "water"} />
              <span className="l03-tag">{house + 1}</span>
            </button>
          );
        }}
      />
      <WaterLegend />
      <p className="l03-so-far" aria-live="polite">
        {`Kamu menandai ${marked.length} rumah`}
      </p>
    </section>
  );
}

/* ---------- Screen 5 ---------- */

function MethodArt({ method }: { readonly method: Method }) {
  const asked = method === "sensus" ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [1, 3, 8];
  return (
    <svg className="l03-method-art" viewBox="0 0 40 34" aria-hidden="true">
      {method === "kompromin" ? (
        <g stroke="#0E1A2B" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M4 7h12l3 4h17v19H4Z" fill="#BAE6FD" />
          <path d="M11 17h18M11 23h12" stroke="#0073A8" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ) : (
        Array.from({ length: 9 }, (_, i) => (
          <circle
            key={i}
            cx={9 + (i % 3) * 11}
            cy={6 + Math.floor(i / 3) * 11}
            r="4"
            fill={asked.includes(i) ? "#009FE3" : "#FFFFFF"}
            stroke={asked.includes(i) ? "#0E1A2B" : "#B8C6D6"}
            strokeWidth="1.3"
          />
        ))
      )}
    </svg>
  );
}

function RequestScreen({ request, pick, onPick }: {
  readonly request: DataRequest;
  readonly pick: Method | null;
  readonly onPick: (method: Method) => void;
}) {
  return (
    <section className="l03-stage" aria-label="Permintaan data">
      <div className="l03-request">
        <Person name={request.look} />
        <p>
          <strong>{officeOf(request)}</strong>
          {quoted(request.text)}
        </p>
      </div>
      <div className="l03-methods" role="radiogroup" aria-label="Cara mengumpulkan data">
        {METHODS.map((method) => (
          <button
            key={method}
            type="button"
            role="radio"
            aria-checked={pick === method}
            className={`ila-choice-card l03-method ${pick === method ? "ila-choice-card--selected" : ""}`}
            onClick={() => onPick(method)}
          >
            <MethodArt method={method} />
            {METHOD_NAMES[method]}
          </button>
        ))}
      </div>
    </section>
  );
}

export function Langkah03({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-0-3", LESSON_03_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [round, setRound] = useState(0);
  const [asked, setAsked] = useState<readonly number[]>([]);
  const [estimate, setEstimate] = useState<number | null>(null);
  const [estimateSent, setEstimateSent] = useState(false);

  const [visits, setVisits] = useState<CensusVisits>(NO_VISITS);
  const [lastTap, setLastTap] = useState<number | null>(null);
  const [censusSent, setCensusSent] = useState(false);

  const [destination, setDestination] = useState<Destination>(null);
  const [picked, setPicked] = useState<readonly string[]>([]);
  const [recordsSent, setRecordsSent] = useState(false);

  const [marked, setMarked] = useState<readonly number[]>([]);
  const [markedSent, setMarkedSent] = useState(false);

  const [queue, setQueue] = useState(FIRST_IN_QUEUE);
  const [method, setMethod] = useState<Method | null>(null);
  const [adviceSent, setAdviceSent] = useState(false);

  usePicturesReady([
    ...HOUSE_LOOKS.map((look) => sceneSrc(`house-${look}-small`)),
    ...["water-tap", "houses-street", "two-residents", "counter-books", "waiting-clock", "residents-with-buckets"].map(sceneSrc),
    ...(["head", "clerk", "resident", "farmer", "grandmother", queue.current.look] as const).map((look) => personSrc(look, "worried")),
    personSrc(queue.current.look, "glad"),
  ]);

  const save = () => {
    completeLangkah(0, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const startNagari = (next: number) => {
    setRound(next);
    setAsked([]);
    setEstimate(null);
    setEstimateSent(false);
  };

  const startRequest = (next: typeof queue) => {
    setQueue(next);
    setMethod(null);
    setAdviceSent(false);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    startNagari(0);
    setVisits(NO_VISITS);
    setLastTap(null);
    setCensusSent(false);
    setDestination(null);
    setPicked([]);
    setRecordsSent(false);
    setMarked([]);
    setMarkedSent(false);
    startRequest(FIRST_IN_QUEUE);
    setIsCompleteView(false);
    clearStep();
  };

  let moments: IlaMoments;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode;
  const tell = (kind: "right" | "wrong", beat: Beat & { readonly title: string }, after = 0) => {
    feedback = { kind, label: beat.title };
    return { beats: [beat], after };
  };

  if (step === 0) {
    const village = createVillage(round);
    const verdict = estimateSent && estimate !== null ? judgeEstimate(village, asked, estimate) : null;
    const revealed = verdict !== null && verdict !== "ignores-sample";
    let result: IlaMoments["result"];
    primaryLabel = "Kirim perkiraan";
    primaryDisabled = estimate === null;
    onPrimary = () => setEstimateSent(true);
    if (verdict !== null && estimate !== null) {
      const { title: what, text, by } = replyToEstimate(village, asked, estimate);
      if (by) {
        result = tell(
          "wrong",
          {
            title: what,
            say: quoted(text),
            spoken: true,
            scene: () => (
              <Named name={by === "Camat" ? "head" : "resident"} mood="worried">
                {by}
              </Named>
            ),
          },
          revealed ? REVEAL_MS : 0
        );
        primaryLabel = revealed ? "Coba di nagari lain" : "Ubah perkiraan";
        onPrimary = () => (revealed ? startNagari(round + 1) : setEstimateSent(false));
        if (verdict === "ignores-sample") hint = estimateHint(village, asked, estimate);
        else hint = verdict === "drifted" ? driftHint(village, asked, estimate) : sampleHint(village, asked);
      } else {
        result = tell(
          "right",
          {
            title: what,
            say: text,
            scene: (named) => (
              <StampedMap
                name="Survei"
                on={named > 0}
                lookOf={(house) => (!asked.includes(house) ? "unknown" : village.dry[house] ? "dry" : "water")}
              />
            ),
          },
          REVEAL_MS
        );
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(1);
      }
    }
    moments = {
      opening: { id: `nagari-${round}`, beats: surveyBeats(round) },
      task:
        asked.length < SAMPLE_SIZE
          ? "Ketuk 10 rumah yang bisa mewakili seluruh nagari"
          : "Geser untuk memperkirakan berapa dari 40 rumah yang belum punya air",
      result,
    };
    screen = (
      <AskScreen
        village={village}
        asked={asked}
        estimate={estimate}
        revealed={revealed}
        onAsk={(house) => setAsked(askHouse(asked, house))}
        onEstimate={(value) => !estimateSent && setEstimate(value)}
      />
    );
  } else if (step === 1) {
    const village = createCensusVillage(0);
    let result: IlaMoments["result"];
    primaryLabel = "Kirim hitungan";
    primaryDisabled = visits.visited.length === 0;
    onPrimary = () => setCensusSent(true);
    if (censusSent) {
      const problem = censusProblem(visits, village);
      if (problem) {
        hint = censusHint(visits);
        result = tell(
          "wrong",
          {
            title: problem.title,
            say: quoted(problem.text),
            spoken: true,
            scene: () => <Teller name={problem.by} mood="worried" />,
          },
          FRAMED_MS
        );
        primaryLabel = "Lanjut menghitung";
        onPrimary = () => setCensusSent(false);
      } else {
        const { counted, days } = censusResult(visits, village);
        result = tell("right", {
          title: `${counted} orang, tidak ada yang terlewat!`,
          say: `Kamu mendatangi semua rumah selama ${days} hari. Cara seperti ini disebut ^*sensus,* dan hanya BPS yang melakukannya.`,
          scene: (named) => <StampedMap name="Sensus" on={named > 0} lookOf={() => "water"} />,
        });
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(2);
      }
    }
    moments = {
      opening: { id: "census", beats: CENSUS_BEATS },
      task: "Ketuk tiap jalan untuk menghitung penghuninya",
      result,
    };
    screen = (
      <CountScreen
        village={village}
        visits={visits}
        lastTap={lastTap}
        sent={censusSent}
        onVisit={(house) => {
          if (censusSent || visits.visited.includes(house)) return;
          // The walk always starts at the first house of the street
          setLastTap(visits.knocked.includes(house) ? house : streetOf(house) * HOUSES_PER_STREET);
          setVisits(visit(visits, village, house));
        }}
      />
    );
  } else if (step === 2) {
    let result: IlaMoments["result"];
    primaryLabel = "Kirim jawaban";
    primaryDisabled = picked.length === 0;
    onPrimary = () => setRecordsSent(true);
    if (destination === "houses") {
      hint = HOUSES_HINT;
      result = tell("wrong", {
        title: HOUSES_REPLY.title,
        say: quoted(HOUSES_REPLY.text),
        spoken: true,
        scene: () => <Teller name="head" mood="worried" />,
      });
      primaryLabel = "Cari di tempat lain";
      primaryDisabled = false;
      onPrimary = () => setDestination(null);
    } else if (recordsSent) {
      const problem = recordsProblem(picked);
      if (problem) {
        hint = recordsHint(picked);
        result = tell("wrong", {
          title: problem.title,
          say: quoted(problem.text),
          spoken: true,
          scene: () => (
            <Teller name={problem.by === "Camat" ? "head" : "resident"} mood="worried">
              <Mini kind="yellow" title={problem.record.service}>
                <MiniRow name={problem.record.date} />
              </Mini>
            </Teller>
          ),
        });
        primaryLabel = "Hitung lagi";
        onPrimary = () => setRecordsSent(false);
      } else {
        result = tell("right", {
          title: `${picked.length} kartu keluarga, selesai sebelum sore!`,
          say: "Kamu hanya merangkum catatan yang sudah ada di kantor. Cara ini disebut ^*Kompromin,* singkatan dari kompilasi produk administrasi.",
          scene: (named) => (
            <Stamped on={named > 0} name="Kompromin" below>
              <Thing name="counter-books" />
            </Stamped>
          ),
        });
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(3);
      }
    }
    moments = {
      opening: { id: "office", beats: OFFICE_BEATS },
      task:
        destination === "office"
          ? "Ketuk semua kartu keluarga baru yang terbit bulan Juni"
          : "Pilih tempat mencari jawabannya",
      result,
    };
    screen =
      destination === "office" ? (
        <BooksScreen picked={picked} onPick={(id) => setPicked(toggled(picked, id))} />
      ) : (
        <PlaceScreen onGo={setDestination} />
      );
  } else if (step === 3) {
    const problem = markedSent ? unrecordedProblem(marked) : null;
    const mistake = problem && problem.kind !== "forgotten" ? problem.house : undefined;
    let result: IlaMoments["result"];
    primaryLabel = "Kirim daftar";
    primaryDisabled = marked.length === 0;
    onPrimary = () => setMarkedSent(true);
    if (problem) {
      hint = unrecordedHint(marked);
      result = tell(
        "wrong",
        {
          title: problem.title,
          say: quoted(problem.text),
          spoken: true,
          scene: () => <Teller name={SAYS_SO[problem.kind]} mood="worried" />,
        },
        mistake === undefined ? 0 : FRAMED_MS
      );
      primaryLabel = "Perbaiki daftar";
      onPrimary = () => setMarkedSent(false);
    } else if (markedSent) {
      result = tell("right", {
        title: `${marked.length} rumah lagi mendapat pipa air!`,
        say: "Mereka tidak pernah mengeluh, jadi tidak ada di buku. *Kompromin* cepat, tetapi hanya mengenal yang pernah tercatat.",
        scene: () => (
          <div className="l03-pipes">
            <Mini title="Rumah dipasangi pipa">
              <MiniRow name="Dari buku" value={COMPLAINT_BOOK.length} />
              <MiniRow name="Kamu tambahkan" value={marked.length} />
              <MiniRow name="Jumlah" value={COMPLAINT_BOOK.length + marked.length} />
            </Mini>
          </div>
        ),
      });
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(4);
    }
    moments = {
      opening: { id: "complaints", beats: COMPLAINT_BEATS },
      task: "Ketuk rumah tanpa air yang tidak tertulis di buku",
      result,
    };
    screen = (
      <UnrecordedScreen
        marked={marked}
        mistake={mistake}
        onMark={(house) => !markedSent && setMarked(toggled(marked, house))}
      />
    );
  } else {
    const request = queue.current;
    let result: IlaMoments["result"];
    primaryLabel = "Kirim saran";
    primaryDisabled = method === null;
    onPrimary = () => setAdviceSent(true);
    if (adviceSent && method) {
      const right = method === request.answer;
      const next = nextInQueue(REQUESTS, queue, method);
      if (!right) hint = methodHint(request, method);
      result = tell(right ? "right" : "wrong", {
        title: ADVICE_TITLES[request.answer][method],
        say: quoted(request.replies[method]),
        spoken: true,
        scene: () => (
          <Named name={request.look} mood={right ? "glad" : "worried"}>
            {officeOf(request)}
          </Named>
        ),
      });
      if (next) {
        primaryLabel = right ? "Lanjut" : "Terima permintaan lain";
        onPrimary = () => startRequest(next);
      } else {
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
    }
    moments = {
      opening: { id: `request-${queue.seen.length}`, beats: requestBeats(request) },
      task: "Pilih cara yang cocok untuk permintaan ini",
      result,
    };
    screen = <RequestScreen request={request} pick={method} onPick={setMethod} />;
  }

  return (
    <IlaShell
      title={title}
      stepId="0.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_03_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      moments={moments}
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
