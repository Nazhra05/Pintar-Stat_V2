"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  COMPLAINT_BOOK,
  COMPLAINT_VILLAGE,
  HOUSES,
  HOUSES_PER_STREET,
  LESSON_03_TOTAL_STEPS,
  METHODS,
  METHOD_NAMES,
  NO_VISITS,
  OFFICE_BOOKS,
  OUTCOMES,
  SAMPLE_SIZE,
  askHouse,
  censusResult,
  countDry,
  createCensusVillage,
  createVillage,
  firstRequests,
  judgeEstimate,
  missedRequests,
  nextRequests,
  recordsProblem,
  streetOf,
  toggled,
  unrecordedProblem,
  visit,
  type CensusVisits,
  type DataRequest,
  type EstimateVerdict,
  type Method,
  type Picks,
  type Village,
} from "@/domain/learning/kelas-0-3";
import { seededRandom } from "@/domain/learning/practice-queue";
import "./langkah-0-3.css";

type HouseLook = "unknown" | "water" | "dry" | "closed";

const ROOF: Readonly<Record<HouseLook, readonly [light: string, dark: string]>> = {
  unknown: ["#DCE5EE", "#B8C6D6"],
  water: ["#009FE3", "#0073A8"],
  dry: ["#FFC857", "#F59E0B"],
  closed: ["#DCE5EE", "#B8C6D6"],
};

function House({ look }: { readonly look: HouseLook }) {
  const [light, dark] = ROOF[look];
  return (
    <svg className="l03-house-art" viewBox="0 0 44 44" aria-hidden="true">
      <g stroke="#0E1A2B" strokeWidth="1.3" strokeLinejoin="round">
        <path d="M6 22 22 30V42L6 34Z" fill="#FFFFFF" />
        <path d="M38 22 22 30V42l16-8Z" fill="#EEF3F8" />
        <path d="M27 33.4l5-2.5v7.6l-5 2.5Z" fill={look === "closed" ? "#0E1A2B" : "#FFFFFF"} />
        <path d="M3 21.5 22 8v22.5Z" fill={light} />
        <path d="M41 21.5 22 8v22.5Z" fill={dark} />
      </g>
    </svg>
  );
}

/** A full drop for a house with water, an empty one for a house without. */
function Drop({ full }: { readonly full: boolean }) {
  return (
    <svg className="l03-drop" viewBox="0 0 16 18" aria-hidden="true">
      <path
        d="M8 1.5C5 5.7 2.6 8.3 2.6 11.2a5.4 5.4 0 0 0 10.8 0C13.4 8.3 11 5.7 8 1.5Z"
        fill={full ? "#009FE3" : "#FFFFFF"}
        stroke="#0E1A2B"
        strokeWidth="1.3"
        strokeDasharray={full ? undefined : "2.4 1.7"}
      />
    </svg>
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
            <svg viewBox="0 0 20 28">
              <circle cx="10" cy="7" r="5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
              <path d="M3 26c0-7 3-11 7-11s7 4 7 11Z" fill="#6758E8" stroke="#0E1A2B" strokeWidth="1.5" />
            </svg>
          </motion.span>
        )}
      </div>
    </div>
  );
}

const WALK_SECONDS = 0.11;

/* ---------- Screen 1 ---------- */

function AskScreen({
  village,
  asked,
  estimate,
  revealed,
  locked,
  onAsk,
  onEstimate,
}: {
  readonly village: Village;
  readonly asked: readonly number[];
  readonly estimate: number;
  readonly revealed: boolean;
  readonly locked: boolean;
  readonly onAsk: (house: number) => void;
  readonly onEstimate: (value: number) => void;
}) {
  const full = asked.length === SAMPLE_SIZE;
  return (
    <section className="ila-card l03-stage" aria-label="Nagari dengan 40 rumah">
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
              className={`l03-house ${revealed && !wasAsked ? "l03-house--faded" : ""} ${known ? "l03-house--known" : ""}`}
              aria-label={`Rumah ${house + 1}, ${state}`}
              aria-disabled={wasAsked || full}
              onClick={() => onAsk(house)}
            >
              <House look={look} />
              {known ? <Drop full={!village.dry[house]} /> : null}
            </button>
          );
        }}
      />

      <div className="l03-answers" role="img" aria-label={`${asked.length} dari ${SAMPLE_SIZE} rumah sudah ditanya`}>
        {Array.from({ length: SAMPLE_SIZE }, (_, i) => (
          <span key={i} className="l03-answer-slot">
            {asked[i] === undefined ? null : <Drop full={!village.dry[asked[i]]} />}
          </span>
        ))}
      </div>

      {full ? (
        <div className="l03-estimate">
          <label htmlFor="l03-estimate">Perkiraanmu, dari 40 rumah berapa yang belum punya air?</label>
          <div className="l03-estimate-row">
            <input
              id="l03-estimate"
              type="range"
              min={0}
              max={HOUSES}
              value={estimate}
              disabled={locked}
              onChange={(event) => onEstimate(Number(event.target.value))}
            />
            <output htmlFor="l03-estimate">{estimate} rumah</output>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/* ---------- Screen 2 ---------- */

function CountScreen({
  round,
  visits,
  lastTap,
  locked,
  onVisit,
}: {
  readonly round: number;
  readonly visits: CensusVisits;
  readonly lastTap: number | null;
  readonly locked: boolean;
  readonly onVisit: (house: number) => void;
}) {
  const village = createCensusVillage(round);
  const result = censusResult(visits, village);
  const sweep = lastTap !== null && !visits.knocked.includes(lastTap);
  return (
    <section className="ila-card l03-stage" aria-label="Nagari dengan 40 rumah">
      <Nagari
        label="Rumah di nagari"
        walkerAt={lastTap === null ? undefined : lastTap}
        sweep={sweep}
        renderHouse={(house) => {
          const visited = visits.visited.includes(house);
          const closed = !visited && visits.knocked.includes(house);
          const state = visited ? `${village.people[house]} orang` : closed ? "tidak ada orang, datangi lagi" : "belum didatangi";
          return (
            <button
              key={house}
              type="button"
              className={`l03-house ${visited || closed ? "l03-house--known l03-house--walked" : ""} ${
                locked && !visited ? "l03-house--here" : ""
              }`}
              style={{ "--l03-delay": `${(house % HOUSES_PER_STREET) * WALK_SECONDS}s` } as CSSProperties}
              aria-label={`Rumah ${house + 1}, ${state}`}
              aria-disabled={visited || locked}
              onClick={() => onVisit(house)}
            >
              {/* Stays in place until the officer reaches the house */}
              <House look="unknown" />
              {visited || closed ? (
                <span className="l03-reached">
                  <House look={visited ? "water" : "closed"} />
                </span>
              ) : null}
              {visited ? <span className="l03-tag">{village.people[house]}</span> : null}
              {closed ? <span className="l03-tag l03-tag--closed">?</span> : null}
            </button>
          );
        }}
      />
      <dl className="l03-tally" aria-live="polite">
        <div>
          <dt>Orang tercatat</dt>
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

function OfficeScreen({
  destination,
  picked,
  locked,
  onGo,
  onPick,
}: {
  readonly destination: Destination;
  readonly picked: readonly string[];
  readonly locked: boolean;
  readonly onGo: (destination: Destination) => void;
  readonly onPick: (id: string) => void;
}) {
  if (destination !== "office") {
    return (
      <section className="ila-card l03-places" aria-label="Tempat mencari jawaban">
        <button
          type="button"
          className="l03-place"
          disabled={destination === "houses"}
          onClick={() => onGo("houses")}
        >
          <span className="l03-place-art l03-place-art--houses">
            <House look="unknown" />
            <House look="water" />
            <House look="unknown" />
          </span>
          Rumah warga
        </button>
        <button
          type="button"
          className="l03-place"
          disabled={destination === "houses"}
          onClick={() => onGo("office")}
        >
          <span className="l03-place-art">
            <svg viewBox="0 0 96 60" aria-hidden="true">
              <g stroke="#0E1A2B" strokeWidth="1.5" strokeLinejoin="round">
                <path d="M14 46h66v8H14Z" fill="#0073A8" />
                <path d="M20 36h60v10H20Z" fill="#FFC857" />
                <path d="M12 26h62v10H12Z" fill="#009FE3" />
                <path d="M24 10l24 5 24-5v14l-24 5-24-5Z" fill="#FFFFFF" />
                <path d="M48 15v14" />
              </g>
            </svg>
          </span>
          Buku loket di kantor
        </button>
      </section>
    );
  }
  return (
    <section className="ila-card l03-books" aria-label="Buku loket">
      {OFFICE_BOOKS.map((book) => (
        <div key={book.name} className="l03-book" role="group" aria-label={book.name}>
          <h2>{book.name}</h2>
          {book.records.map((record) => (
            <button
              key={record.id}
              type="button"
              className="l03-record"
              aria-pressed={picked.includes(record.id)}
              disabled={locked}
              onClick={() => onPick(record.id)}
            >
              <span>{record.service}</span>
              <span className="l03-record-date">{record.date}</span>
            </button>
          ))}
        </div>
      ))}
      <p className="l03-picked" aria-live="polite">
        {picked.length === 0
          ? "Ketuk setiap catatan yang ikut dihitung."
          : `Kartu keluarga baru bulan Juni: ${picked.length} catatan`}
      </p>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

function UnrecordedScreen({
  marked,
  mistake,
  locked,
  onMark,
}: {
  readonly marked: readonly number[];
  /** The house the result card talks about */
  readonly mistake?: number;
  readonly locked: boolean;
  readonly onMark: (house: number) => void;
}) {
  return (
    <section className="ila-card l03-stage" aria-label="Buku keluhan dan nagari">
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
              disabled={locked}
              onClick={() => onMark(house)}
            >
              <House look={dry ? "dry" : "water"} />
              <span className="l03-tag">{house + 1}</span>
            </button>
          );
        }}
      />
      <p className="l03-picked" aria-live="polite">
        {`Tidak ada di buku keluhan: ${marked.length} rumah`}
      </p>
    </section>
  );
}

/* ---------- Screen 5 ---------- */

/** How a letter lies in the pile: the top one straight, the ones below a little askew. */
const PILE = [
  { rotate: 0, y: 0 },
  { rotate: -2.2, y: 5 },
  { rotate: 1.8, y: 9 },
  { rotate: -0.8, y: 14 },
  { rotate: 1.2, y: 17 },
];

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

function RequestScreen({
  requests,
  index,
  picks,
  onPick,
}: {
  readonly requests: readonly DataRequest[];
  readonly index: number;
  readonly picks: Picks;
  readonly onPick: (method: Method) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const request = requests[index];
  if (!request) {
    return (
      <section className="ila-card" aria-label="Hasil dari pilihanmu">
        <ul className="l03-outcomes">
          {requests.map((item) => {
            const pick = picks[item.id];
            return (
              <li key={item.id} className={pick === item.answer ? "l03-outcome--right" : "l03-outcome--wrong"}>
                <p>{item.text}</p>
                <p className="l03-outcome-result">
                  <strong>{METHOD_NAMES[pick]}.</strong> {OUTCOMES[item.answer][pick]}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }
  return (
    <section className="ila-card l03-stage" aria-label="Permintaan data">
      <div className="l03-pile">
        <AnimatePresence initial={false}>
          {requests.slice(index).map((letter, depth) => (
            <motion.div
              key={letter.id}
              className={`l03-letter ${depth === 0 ? "l03-letter--top" : ""}`}
              style={{ zIndex: requests.length - depth }}
              aria-hidden={depth > 0}
              animate={PILE[depth]}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 220, rotate: 7 }}
              transition={resolveMotionTransition("springLayout", prefersReduced)}
            >
              <svg className="l03-envelope" viewBox="0 0 48 36" aria-hidden="true">
                <g stroke="#0E1A2B" strokeWidth="1.8" strokeLinejoin="round">
                  <rect x="3" y="3" width="42" height="30" rx="4" fill="#BAE6FD" />
                  <path d="M4 6l20 15L44 6" fill="#FFFFFF" />
                </g>
              </svg>
              <p>{letter.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="l03-methods" role="radiogroup" aria-label="Cara mencari jawabannya">
        {METHODS.map((method) => (
          <button
            key={method}
            type="button"
            role="radio"
            aria-checked={picks[request.id] === method}
            className={`ila-choice-card l03-method ${picks[request.id] === method ? "ila-choice-card--selected" : ""}`}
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

const AMOUNT_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima"];

function SummaryTriadIllustration() {
  return (
    <svg
      className="ila03-summary-svg"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Tiga kartu cara pengumpulan data: Sensus, Survei, dan Kompromin"
    >
      {/* Faint dashed orbital arc behind the asymmetric triad */}
      <path
        d="M18 118 Q220 -18 422 108"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth="1.8"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <circle cx="28" cy="40" r="3.5" fill="#F59E0B" />
      <circle cx="414" cy="134" r="3" fill="#009FE3" />

      {/* Tile 1 (Left): Sensus — solid full dot grid */}
      <g>
        <rect x="34" y="34" width="112" height="106" rx="14" fill="#DCE5EE" />
        <rect
          x="30"
          y="30"
          width="112"
          height="106"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <circle
              key={`s-${row}-${col}`}
              cx={56 + col * 20}
              cy={56 + row * 18}
              r="5.2"
              fill="#009FE3"
              stroke="#0E1A2B"
              strokeWidth="1.2"
            />
          ))
        )}
        <text
          x="86"
          y="120"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Sensus
        </text>
      </g>

      {/* Tile 2 (Center-bottom): Survei — scattered dots with estimation rings */}
      <g>
        <rect x="168" y="52" width="112" height="102" rx="14" fill="#FDE68A" />
        <rect
          x="164"
          y="48"
          width="112"
          height="102"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {/* Faint un-sampled population dots */}
        {[
          [190, 72],
          [232, 72],
          [252, 92],
          [190, 112],
          [211, 92],
          [232, 112],
        ].map(([cx, cy], idx) => (
          <circle key={`u-${idx}`} cx={cx} cy={cy} r="4" fill="#DCE5EE" />
        ))}
        {/* Sampled dots with dashed estimation halos */}
        {[
          [211, 72],
          [252, 72],
          [190, 92],
          [242, 108],
        ].map(([cx, cy], idx) => (
          <g key={`p-${idx}`}>
            <circle
              cx={cx}
              cy={cy}
              r="9.5"
              fill="none"
              stroke="#009FE3"
              strokeWidth="1.4"
              strokeDasharray="2.5 2.5"
            />
            <circle
              cx={cx}
              cy={cy}
              r="4.8"
              fill="#F59E0B"
              stroke="#0E1A2B"
              strokeWidth="1.3"
            />
          </g>
        ))}
        <text
          x="220"
          y="136"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Survei
        </text>
      </g>

      {/* Tile 3 (Right elevated): Kompromin — Sky Azure archival folder */}
      <g>
        <rect x="300" y="20" width="114" height="110" rx="14" fill="#005A85" />
        <rect
          x="296"
          y="16"
          width="114"
          height="110"
          rx="14"
          fill="#EBF8FE"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <rect
          x="297"
          y="17"
          width="112"
          height="16"
          rx="13"
          fill="#009FE3"
        />
        <rect x="297" y="26" width="112" height="7" fill="#009FE3" />
        <line x1="296" y1="33" x2="410" y2="33" stroke="#0E1A2B" strokeWidth="1.4" />
        {/* Archival folder icon */}
        <path
          d="M322 54 H340 L345 60 H384 V94 H322 Z"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="332" y="69" width="42" height="6" rx="3" fill="#0073A8" />
        <rect x="332" y="80" width="28" height="6" rx="3" fill="#F59E0B" />
        {/* Small amber accent dot */}
        <circle cx="395" cy="46" r="4" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.2" />
        <text
          x="353"
          y="114"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Kompromin
        </text>
      </g>
    </svg>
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
  const [estimate, setEstimate] = useState(0);
  const [verdict, setVerdict] = useState<EstimateVerdict | null>(null);

  const [visits, setVisits] = useState<CensusVisits>(NO_VISITS);
  const [lastTap, setLastTap] = useState<number | null>(null);
  const [censusSent, setCensusSent] = useState(false);

  const [destination, setDestination] = useState<Destination>(null);
  const [picked, setPicked] = useState<readonly string[]>([]);
  const [recordsSent, setRecordsSent] = useState(false);

  const [marked, setMarked] = useState<readonly number[]>([]);
  const [markedSent, setMarkedSent] = useState(false);

  const [requests, setRequests] = useState(() => firstRequests(seededRandom(3)));
  const [usedIds, setUsedIds] = useState<readonly string[]>([]);
  const [requestIndex, setRequestIndex] = useState(0);
  const [picks, setPicks] = useState<Picks>({});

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
    setEstimate(0);
    setVerdict(null);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    startNagari(round + 1);
    setVisits(NO_VISITS);
    setLastTap(null);
    setCensusSent(false);
    setDestination(null);
    setPicked([]);
    setRecordsSent(false);
    setMarked([]);
    setMarkedSent(false);
    setRequests(firstRequests(Math.random));
    setUsedIds([]);
    setRequestIndex(0);
    setPicks({});
    setIsCompleteView(false);
    clearStep();
  };

  const village = createVillage(round);
  const censusVillage = createCensusVillage(round);

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    instruction = {
      task: "Berapa rumah di nagari ini yang belum punya air bersih?",
      how: "Ketuk rumah untuk bertanya ke penghuninya. Waktumu hanya cukup untuk 10 rumah.",
    };
    if (verdict === null) {
      primaryLabel = "Kirim perkiraan";
      primaryDisabled = asked.length < SAMPLE_SIZE || estimate === 0;
      onPrimary = () => setVerdict(judgeEstimate(village, asked, estimate));
    } else if (verdict === "ignores-sample") {
      const dryAsked = asked.filter((house) => village.dry[house]).length;
      hint = {
        explain: "Kamu menanya 10 rumah, padahal di nagari ini ada 40. Jadi setiap rumah yang kamu tanya mewakili empat rumah.",
        ask: "Berapa dari 10 rumah itu yang belum punya air, dan berapa jadinya kalau dikali empat?",
      };
      feedback = {
        kind: "wrong",
        label: "Belum cocok dengan jawaban warga.",
        whyText: `Dari 10 rumah yang kamu tanya, ${dryAsked} belum punya air. Di nagari ini ada 40 rumah, empat kali lebih banyak.`,
      };
      primaryLabel = "Ubah perkiraan";
      onPrimary = () => setVerdict(null);
    } else {
      const truth = countDry(village);
      const miss = Math.abs(truth - estimate);
      if (verdict === "uneven-sample") {
        hint = {
          explain: "Rumah yang berdekatan sering keadaannya sama. Kalau yang kamu tanya berkumpul di satu jalan, kamu hanya tahu keadaan jalan itu.",
          ask: "Apakah setiap jalan sudah kamu tanyai sama banyak?",
        };
        feedback = {
          kind: "wrong",
          label: `Meleset jauh, sebenarnya ${truth} rumah.`,
          whyText: "Rumah yang kamu tanya berkumpul di beberapa jalan. Rumah di jalan lain ternyata keadaannya berbeda.",
        };
        primaryLabel = "Coba di nagari lain";
        onPrimary = () => startNagari(round + 1);
      } else {
        feedback = {
          kind: "right",
          label: miss === 0 ? `Persis, memang ${truth} rumah.` : `Dekat, sebenarnya ${truth} rumah.`,
          whyText: "Kamu hanya menanya 10 rumah yang tersebar, lalu memperkirakan semuanya.",
          term: { name: "Survei" },
        };
      }
    }
    screen = (
      <AskScreen
        village={village}
        asked={asked}
        estimate={estimate}
        revealed={verdict === "close" || verdict === "uneven-sample"}
        locked={verdict !== null}
        onAsk={(house) => setAsked(askHouse(asked, house))}
        onEstimate={setEstimate}
      />
    );
  } else if (step === 1) {
    const result = censusResult(visits, censusVillage);
    instruction = {
      task: "Sekarang kamu petugas BPS. Hitung semua penduduk nagari ini.",
      how: "Ketuk sebuah jalan untuk mendatangi rumah di sepanjang jalan itu.",
    };
    primaryLabel = "Kirim hitungan";
    primaryDisabled = visits.visited.length === 0;
    onPrimary = () => setCensusSent(true);
    if (censusSent && result.housesLeft > 0) {
      hint = {
        explain: "Semua penduduk berarti semua rumah, juga rumah yang kosong waktu kamu datang. Rumah seperti itu perlu didatangi sekali lagi.",
        ask: "Rumah mana yang belum terdata?",
      };
      feedback = {
        kind: "wrong",
        label: `${result.peopleLeft} orang tidak ikut terhitung.`,
        whyText: `Mereka tinggal di ${result.housesLeft} rumah yang belum terdata.`,
      };
      primaryLabel = "Lanjut mendata";
      onPrimary = () => setCensusSent(false);
    } else if (censusSent) {
      feedback = {
        kind: "right",
        label: `${result.counted} orang, tidak ada yang terlewat.`,
        whyText: `Kamu mendatangi semua rumah selama ${result.days} hari untuk mendapat jumlah yang pasti.`,
        term: { name: "Sensus", note: "Sensus hanya dikerjakan oleh BPS." },
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(2);
    }
    screen = (
      <CountScreen
        round={round}
        visits={visits}
        lastTap={lastTap}
        locked={censusSent}
        onVisit={(house) => {
          if (censusSent || visits.visited.includes(house)) return;
          // The walk always starts at the first house of the street
          setLastTap(visits.knocked.includes(house) ? house : streetOf(house) * HOUSES_PER_STREET);
          setVisits(visit(visits, censusVillage, house));
        }}
      />
    );
  } else if (step === 2) {
    instruction = {
      task: "Berapa kartu keluarga baru yang terbit bulan Juni?",
      how: "Camat menunggu jawabannya sore ini. Pilih ke mana kamu mencarinya.",
    };
    primaryLabel = "Kirim jawaban";
    primaryDisabled = picked.length === 0;
    onPrimary = () => setRecordsSent(true);
    const problem = recordsSent ? recordsProblem(picked) : null;
    if (destination === "houses") {
      hint = {
        explain: "Kartu keluarga tidak dibuat di rumah warga. Setiap kali terbit, ada petugas yang menulisnya.",
        ask: "Di mana catatan petugas itu disimpan?",
      };
      feedback = {
        kind: "wrong",
        label: "Sudah sore, dan jawabannya belum ada.",
        whyText: "Sehari hanya cukup untuk 2 rumah, sedangkan rumahnya 40.",
      };
      primaryLabel = "Cari di tempat lain";
      primaryDisabled = false;
      onPrimary = () => setDestination(null);
    } else if (problem) {
      hint = {
        explain: "Catatan yang kamu cari harus cocok dengan dua hal, yaitu jenisnya dan bulannya. Kalau hanya cocok satu, jangan ikut dihitung.",
        ask: "Di setiap baris, apakah jenis dan bulannya sama-sama cocok?",
      };
      feedback = { kind: "wrong", label: "Jumlahnya belum cocok.", whyText: problem };
      primaryLabel = "Perbaiki";
      onPrimary = () => setRecordsSent(false);
    } else if (recordsSent) {
      feedback = {
        kind: "right",
        label: `${picked.length} kartu keluarga baru, selesai sebelum sore.`,
        whyText: "Kamu tidak mendatangi siapa pun, hanya merangkum catatan yang sudah ada di kantor.",
        term: { name: "Kompromin", note: "Singkatan dari kompilasi produk administrasi." },
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(3);
    }
    screen = (
      <OfficeScreen
        destination={destination}
        picked={picked}
        locked={recordsSent}
        onGo={setDestination}
        onPick={(id) => setPicked(toggled(picked, id))}
      />
    );
  } else if (step === 3) {
    instruction = {
      task: "Rekanmu bilang hanya 5 rumah yang belum punya air. Rumah mana yang ia lewatkan?",
      how: "Ia hanya membaca buku keluhan. Ketuk rumah beratap kuning yang tidak ada di buku itu.",
    };
    primaryLabel = "Kirim";
    primaryDisabled = marked.length === 0;
    onPrimary = () => setMarkedSent(true);
    const problem = markedSent ? unrecordedProblem(marked) : null;
    if (problem) {
      hint = {
        explain: "Ambil satu rumah beratap kuning, lihat nomornya, lalu cari nomor itu di buku. Kalau tidak ada di buku, rumah itulah yang terlewat.",
        ask: "Apakah semua rumah beratap kuning sudah kamu cocokkan dengan buku?",
      };
      feedback = { kind: "wrong", label: "Belum tepat.", whyText: problem.text };
      primaryLabel = "Perbaiki";
      onPrimary = () => setMarkedSent(false);
    } else if (markedSent) {
      feedback = {
        kind: "right",
        label: `Ada ${marked.length} rumah yang tidak tercatat.`,
        whyText:
          "Buku itu hanya mengenal rumah yang pernah datang mengeluh. Kompromin cepat, tetapi yang tidak pernah tercatat ikut hilang.",
      };
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(4);
    }
    screen = (
      <UnrecordedScreen
        marked={marked}
        mistake={problem?.house}
        locked={markedSent}
        onMark={(house) => setMarked(toggled(marked, house))}
      />
    );
  } else {
    const current = requests[requestIndex];
    const missed = missedRequests(requests, picks);
    if (current) {
      instruction = {
        task: `${AMOUNT_WORDS[requests.length]} permintaan data ${usedIds.length > 0 ? "baru " : ""}masuk ke mejamu.`,
        how: "Pilih cara mencari jawabannya. Akibatnya terlihat setelah semuanya dikirim.",
      };
      primaryLabel = "Kirim";
      primaryDisabled = picks[current.id] === undefined;
      onPrimary = () => setRequestIndex(requestIndex + 1);
    } else if (missed.length > 0) {
      hint = {
        explain: "Cari dulu tanda bahwa jawabannya sudah lengkap tercatat di kantor. Kalau belum, lihat apakah tidak boleh ada yang terlewat, atau perkiraan saja sudah cukup.",
        ask: "Sudah tercatat, harus lengkap, atau cukup kira-kira?",
      };
      feedback = { kind: "wrong", label: "Ada yang belum terjawab dengan baik." };
      primaryLabel = "Terima permintaan baru";
      onPrimary = () => {
        const used = [...usedIds, ...requests.map((request) => request.id)];
        setUsedIds(used);
        setRequests(nextRequests(missed, used, Math.random));
        setPicks({});
        setRequestIndex(0);
      };
    } else {
      feedback = {
        kind: "right",
        label: "Semua permintaan terjawab.",
        whyText:
          "Semua harus terhitung: sensus. Cukup perkiraan: survei. Sudah tercatat di kantor: Kompromin.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = (
      <RequestScreen
        requests={requests}
        index={requestIndex}
        picks={picks}
        onPick={(method) => current && setPicks({ ...picks, [current.id]: method })}
      />
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="0.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_03_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi setelah kamu memilih."}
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
          conceptTitle="Sensus, Survei, Kompromin"
          visual={<SummaryTriadIllustration />}
          ruleText="Sensus mendata semua. Survei menanya sebagian untuk memperkirakan semuanya. Kompromin merangkum catatan yang sudah ada."
          conceptNote={
            <>
              Tadi kamu sudah menjalankan ketiganya. Di OPD kamu memakai survei atau Kompromin, dan rekap
              bulanan dari register atau laporan termasuk <strong>Kompromin</strong>.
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
