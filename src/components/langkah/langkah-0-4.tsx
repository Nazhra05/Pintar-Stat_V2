"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
import {
  COUNTER_NAMES,
  EMPTY_REPORT,
  KIND_NAMES,
  LESSON_04_TOTAL_STEPS,
  MAKERS,
  MAX_CHAIRS,
  NOBODY_PLACED,
  NO_CHAIRS,
  OFFICERS,
  PLACES,
  figureOutcome,
  figuresFor,
  firstFigures,
  missedFigures,
  nextFigures,
  placeOfficer,
  reportProblem,
  roomsCase,
  roomsProblem,
  visitorsOf,
  weekCase,
  weekProblem,
  weekResult,
  type Chairs,
  type Figure,
  type Maker,
  type MakerPicks,
  type Place,
  type Placement,
  type Report,
  type RoomsCase,
  type WeekCase,
} from "@/domain/learning/kelas-0-4";
import { seededRandom } from "@/domain/learning/practice-queue";
import "./langkah-0-4.css";

/* ---------- Drawings ---------- */

/** An isometric block. `x`, `y` is its front corner on the ground; `w` runs to the left, `d` to the right. */
function Block({
  x,
  y,
  w,
  d,
  h,
  fill,
}: {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly fill: readonly [top: string, left: string, right: string];
}) {
  const top = y - h;
  return (
    <>
      <path d={`M${x} ${y}L${x - w} ${y - w / 2}V${top - w / 2}L${x} ${top}Z`} fill={fill[1]} />
      <path d={`M${x} ${y}L${x + d} ${y - d / 2}V${top - d / 2}L${x} ${top}Z`} fill={fill[2]} />
      <path
        d={`M${x} ${top}L${x - w} ${top - w / 2}L${x - w + d} ${top - (w + d) / 2}L${x + d} ${top - d / 2}Z`}
        fill={fill[0]}
      />
    </>
  );
}

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round" } as const;
const BLUE = ["#BAE6FD", "#009FE3", "#0073A8"] as const;
const PALE = ["#FFFFFF", "#EEF3F8", "#DCE5EE"] as const;
const AMBER = ["#FFFFFF", "#FFC857", "#F59E0B"] as const;

function HouseShape({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <>
      <Block x={x} y={y} w={14} d={14} h={11} fill={PALE} />
      <path d={`M${x} ${y - 9}L${x - 17} ${y - 17.5}L${x} ${y - 33}Z`} fill="#FFC857" />
      <path d={`M${x} ${y - 9}L${x + 17} ${y - 17.5}L${x} ${y - 33}Z`} fill="#F59E0B" />
    </>
  );
}

function PlaceArt({ place, closed }: { readonly place: Place; readonly closed: boolean }) {
  return (
    <svg className="l04-place-art" viewBox="0 0 88 56" aria-hidden="true">
      <g {...INK}>
        {place === "houses" ? (
          <>
            <HouseShape x={44} y={38} />
            <HouseShape x={22} y={52} />
            <HouseShape x={66} y={52} />
          </>
        ) : (
          <Block x={56} y={53} w={42} d={18} h={18} fill={closed ? PALE : BLUE} />
        )}
      </g>
    </svg>
  );
}

function OfficerArt() {
  return (
    <svg className="l04-officer-art" viewBox="0 0 20 26" aria-hidden="true">
      <circle cx="10" cy="7" r="5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.5" />
      <path d="M3 25c0-7 3-11 7-11s7 4 7 11Z" fill="#6758E8" stroke="#0E1A2B" strokeWidth="1.5" />
    </svg>
  );
}

/* ---------- Screen 1 ---------- */

/** Drag the officer to a place, or tap the officer and then the place. */
function OfficerChip({
  name,
  at,
  inHand,
  locked,
  onPick,
  onLift,
  onMove,
  onDrop,
}: {
  readonly name: string;
  readonly at: Place | null;
  readonly inHand: boolean;
  readonly locked: boolean;
  readonly onPick: () => void;
  readonly onLift: () => void;
  readonly onMove: (info: PanInfo) => void;
  readonly onDrop: (info: PanInfo) => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l04-officer"
      aria-label={`Petugas ${name}, ${at ? placeName(at).toLowerCase() : "masih di kantor"}`}
      aria-pressed={inHand}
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
        onLift();
      }}
      onDrag={(_: unknown, info: PanInfo) => onMove(info)}
      onDragEnd={(_: unknown, info: PanInfo) => onDrop(info)}
      // The click that follows a drag is not a tap; a click from the keyboard has no detail
      onClick={(event) => (!dragged.current || event.detail === 0) && onPick()}
    >
      <OfficerArt />
      {name}
    </motion.button>
  );
}

function placeName(place: Place): string {
  return place === "houses" ? "Keliling rumah" : `Loket ${COUNTER_NAMES[place]}`;
}

/** What came of the week at one place: a dot for every job seeker, then the figure. */
function WeekAt({ week, placement, place }: { readonly week: WeekCase; readonly placement: Placement; readonly place: Place }) {
  const result = weekResult(week, placement);
  if (place === "houses") {
    return result.asked > 0 ? (
      <p className="l04-came">
        <strong>{result.found}</strong> dari {result.asked} orang bekerja atau mencari kerja
      </p>
    ) : null;
  }
  const seekers = week.seekers[place];
  const closed = result.closed.includes(place);
  return (
    <>
      <span className="l04-dots" aria-hidden="true">
        {Array.from({ length: seekers }, (_, i) => (
          <span
            key={i}
            className={closed ? "l04-dot l04-dot--gone" : "l04-dot"}
            style={{ "--l04-delay": `${i * 55}ms` } as CSSProperties}
          />
        ))}
      </span>
      <p className="l04-came l04-came--late">
        <strong>{seekers}</strong> {closed ? "pulang, loket tutup" : "mendaftar"}
      </p>
    </>
  );
}

const PAPER_ROWS: readonly { readonly field: keyof Report; readonly question: string }[] = [
  { field: "rate", question: "Dari 100 warga usia kerja, berapa yang bekerja atau mencari kerja?" },
  { field: "registered", question: "Berapa pencari kerja yang mendaftar di loket minggu ini?" },
];

function OfficersScreen({
  week,
  placement,
  played,
  report,
  reportSent,
  onPlace,
  onReport,
}: {
  readonly week: WeekCase;
  readonly placement: Placement;
  readonly played: boolean;
  readonly report: Report;
  readonly reportSent: boolean;
  readonly onPlace: (officer: number, place: Place | null) => void;
  readonly onReport: (report: Report) => void;
}) {
  const stageRef = useRef<HTMLElement>(null);
  const [inHand, setInHand] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [bookOpen, setBookOpen] = useState(false);

  // The places in their order, then the office
  const targetAt = (info: PanInfo) => dropTargetAt(stageRef.current?.querySelectorAll("[data-place]"), info);
  const place = (officer: number, to: Place | null) => {
    onPlace(officer, to);
    setInHand(null);
  };
  const officers = OFFICERS.map((name, i) => (
    <OfficerChip
      key={name}
      name={name}
      at={placement[i]}
      inHand={inHand === i}
      locked={played}
      onPick={() => setInHand(inHand === i ? null : i)}
      onLift={() => setInHand(null)}
      onMove={(info) => setOver(targetAt(info))}
      onDrop={(info) => {
        const target = targetAt(info);
        setOver(null);
        if (target !== null) place(i, PLACES[target] ?? null);
      }}
    />
  ));
  const openClass = (index: number) =>
    `${inHand !== null ? "l04-target--open" : ""} ${over === index ? "l04-target--over" : ""}`;

  const failed = played && weekProblem(week, placement) !== null;
  const result = weekResult(week, placement);
  const wrongFields = reportSent ? (reportProblem(week, report)?.fields ?? []) : [];
  const shown: Report = {
    rate: result.ownRate === null ? "" : `${result.ownRate} / ${week.bpsRate}`,
    registered: String(result.recorded),
  };

  let hint = "Seret petugas ke tempatnya, atau ketuk petugasnya.";
  if (inHand !== null) hint = `Ketuk tempat untuk ${OFFICERS[inHand]}.`;
  else if (failed) hint = "";
  else if (played) hint = "Minggu ini selesai. Isi kedua angka di kertas.";

  return (
    <section ref={stageRef} className="ila-card l04-stage" aria-label="Kertas rapat, petugas, dan loket">
      <div className="l04-desk">
        <div className="l04-paper">
          {PAPER_ROWS.map(({ field, question }) => (
            <div key={field} className="l04-paper-row">
              <label htmlFor={`l04-${field}`}>{question}</label>
              <input
                id={`l04-${field}`}
                className={
                  (failed && shown[field] !== "") || wrongFields.includes(field) ? "l04-input--here" : undefined
                }
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                value={failed ? shown[field] : report[field]}
                disabled={!played || failed || reportSent}
                onChange={(event) => onReport({ ...report, [field]: event.target.value.replace(/\D/g, "") })}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          className="l04-book"
          aria-expanded={bookOpen}
          aria-controls="l04-book-page"
          onClick={() => setBookOpen(!bookOpen)}
        >
          <svg viewBox="0 0 64 46" aria-hidden="true">
            <g {...INK}>
              <Block x={34} y={43} w={30} d={26} h={9} fill={["#009FE3", "#FFFFFF", "#DCE5EE"]} />
              <path d="M26 19l9 4.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            </g>
          </svg>
          Buku BPS
        </button>
      </div>
      <div id="l04-book-page" className="l04-book-page" hidden={!bookOpen}>
        <strong>Statistik Ketenagakerjaan Kabupaten Solok Selatan</strong>
        <p>
          Dari 100 warga usia kerja, <b>{week.bpsRate}</b> bekerja atau mencari kerja.
        </p>
      </div>

      <div className="l04-places">
        {PLACES.map((at, index) => {
          const staffed = placement.includes(at);
          const closed = played && at !== "houses" && !staffed;
          const names = OFFICERS.filter((_, i) => placement[i] === at);
          return (
            <div
              key={at}
              data-place
              className={`l04-place ${openClass(index)} ${closed ? "l04-place--closed" : ""}`}
            >
              <button
                type="button"
                className="l04-place-button"
                aria-label={`${placeName(at)}, ${staffed ? names.join(", ") : "belum ada petugas"}`}
                aria-disabled={inHand === null}
                onClick={() => inHand !== null && place(inHand, at)}
              />
              <PlaceArt place={at} closed={closed} />
              <strong>{placeName(at)}</strong>
              <div className="l04-officers">{officers.filter((_, i) => placement[i] === at)}</div>
              {played ? <WeekAt week={week} placement={placement} place={at} /> : null}
            </div>
          );
        })}
      </div>

      <p className="l04-hint" aria-live="polite">
        {hint}
      </p>

      {played ? null : (
        <div data-place className={`l04-office ${openClass(PLACES.length)}`}>
          <button
            type="button"
            className="l04-place-button"
            aria-label="Kantor, taruh petugas kembali"
            aria-disabled={inHand === null}
            onClick={() => inHand !== null && place(inHand, null)}
          />
          {placement.includes(null) ? (
            officers.filter((_, i) => placement[i] === null)
          ) : (
            <span>Petugas bisa kembali ke sini.</span>
          )}
        </div>
      )}
    </section>
  );
}

/* ---------- Screen 2 ---------- */

type Seat = "taken" | "empty" | "standing" | "ready";

function SeatArt({ seat }: { readonly seat: Seat }) {
  return (
    <svg className={`l04-seat l04-seat--${seat}`} viewBox="0 0 16 20">
      {seat === "standing" ? null : (
        <path d="M3.5 5v13M3.5 12h8.5v6" fill="none" stroke="#0E1A2B" strokeWidth="1.8" strokeLinecap="round" />
      )}
      {seat === "taken" || seat === "standing" ? (
        <g stroke="#0E1A2B" strokeWidth="1.2">
          <path
            d={seat === "taken" ? "M5.5 12.5V9.5a3 3 0 0 1 6 0v3Z" : "M4.5 19v-8a3.5 3.5 0 0 1 7 0v8Z"}
            fill={seat === "taken" ? "#009FE3" : "#F59E0B"}
          />
          <circle cx={seat === "taken" ? 8.5 : 8} cy="4" r="2.8" fill="#FFFFFF" />
        </g>
      ) : null}
    </svg>
  );
}

function Room({
  name,
  guests,
  who,
  chairs,
  came,
  sent,
  onChairs,
}: {
  readonly name: "A" | "B";
  readonly guests: string;
  /** Who comes, as one word for the result */
  readonly who: string;
  readonly chairs: number;
  readonly came: number;
  readonly sent: boolean;
  readonly onChairs: (chairs: number) => void;
}) {
  const id = `l04-room-${name}`;
  const seatAt = (i: number): Seat => {
    if (!sent) return "ready";
    if (i >= chairs) return "standing";
    return i < came ? "taken" : "empty";
  };
  const set = (value: number) => onChairs(Math.min(MAX_CHAIRS, Math.max(0, value)));
  let result = "";
  if (sent) {
    result = `${came} ${who} datang, semua duduk.`;
    if (chairs < came) result = `${came} ${who} datang, ${came - chairs} berdiri.`;
    if (chairs > came) result = `${came} ${who} datang, ${chairs - came} kursi kosong.`;
  }
  return (
    <div
      className={`l04-room ${sent && chairs !== came ? "l04-room--here" : ""}`}
      role="group"
      aria-label={`Ruang ${name}`}
    >
      <h2>Ruang {name}</h2>
      <p id={`${id}-guests`}>{guests}</p>
      <div className="l04-seats" aria-hidden="true">
        {Array.from({ length: sent ? Math.max(chairs, came) : chairs }, (_, i) => (
          <SeatArt key={i} seat={seatAt(i)} />
        ))}
      </div>
      {sent ? (
        <p className="l04-room-result">{result}</p>
      ) : (
        <div className="l04-chairs">
          <button type="button" aria-label={`Kurangi kursi ruang ${name}`} onClick={() => set(chairs - 1)}>
            −
          </button>
          <input
            id={id}
            type="range"
            min={0}
            max={MAX_CHAIRS}
            value={chairs}
            aria-label={`Kursi di ruang ${name}`}
            aria-describedby={`${id}-guests`}
            onChange={(event) => set(Number(event.target.value))}
          />
          <button type="button" aria-label={`Tambah kursi ruang ${name}`} onClick={() => set(chairs + 1)}>
            +
          </button>
          <output htmlFor={id}>{chairs} kursi</output>
        </div>
      )}
    </div>
  );
}

function RoomsScreen({
  rooms,
  chairs,
  sent,
  onChairs,
}: {
  readonly rooms: RoomsCase;
  readonly chairs: Chairs;
  readonly sent: boolean;
  readonly onChairs: (chairs: Chairs) => void;
}) {
  const came = visitorsOf(rooms);
  return (
    <section className="ila-card l04-stage" aria-label="Dua catatan dan dua ruangan">
      <div className="l04-sources">
        <div className="l04-source">
          <h2>Catatan loketmu</h2>
          <p>
            Pemuda Pauh Duo yang mendaftar mencari kerja: <b>{rooms.registered} orang</b>.
          </p>
          <p className="l04-purpose">Dibuat untuk menyalurkan pencari kerja.</p>
        </div>
        <div className="l04-source l04-source--campus">
          <h2>Lembar dari kampus</h2>
          <p>
            Dari setiap 10 lulusan kami, <b>{rooms.employedOfTen} sudah bekerja</b>.
          </p>
          <p className="l04-purpose">Dibuat untuk menilai kuliah di kampus itu.</p>
        </div>
      </div>
      <div className="l04-rooms">
        <Room
          name="A"
          guests={`${rooms.youth} pemuda Pauh Duo diundang lewat loketmu. Yang datang hanya yang mencari kerja.`}
          who="pemuda"
          chairs={chairs.a}
          came={came.a}
          sent={sent}
          onChairs={(a) => onChairs({ ...chairs, a })}
        />
        <Room
          name="B"
          guests={`${rooms.graduates} lulusan kampus diundang. Yang datang hanya yang belum bekerja.`}
          who="lulusan"
          chairs={chairs.b}
          came={came.b}
          sent={sent}
          onChairs={(b) => onChairs({ ...chairs, b })}
        />
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

const MAKER_LABELS: Readonly<Record<Maker, string>> = {
  own: "Kantormu",
  bps: "BPS",
  other: "Kampus atau organisasi",
};

function ProfileScreen({
  office,
  figures,
  picks,
  sent,
  onPick,
}: {
  readonly office: string;
  readonly figures: readonly Figure[];
  readonly picks: MakerPicks;
  readonly sent: boolean;
  readonly onPick: (figure: Figure, maker: Maker) => void;
}) {
  return (
    <section className="ila-card l04-stage" aria-label="Profil kabupaten">
      {sent ? null : <p className="l04-hint">Kamu bekerja di {office}. Siapa yang mengerjakan angka ini?</p>}
      <ul className="l04-profile">
        {figures.map((figure) => {
          const pick = picks[figure.id];
          const tone = !sent ? "" : pick === figure.maker ? "l04-figure--right" : "l04-figure--wrong";
          return (
            <li key={figure.id} className={tone}>
              <p id={`l04-figure-${figure.id}`}>{figure.text}</p>
              {sent ? (
                <p className="l04-outcome">
                  <strong>{KIND_NAMES[figure.maker]}.</strong> {figureOutcome(figure, pick)}
                </p>
              ) : (
                <div className="l04-makers" role="group" aria-labelledby={`l04-figure-${figure.id}`}>
                  {MAKERS.map((maker) => (
                    <button key={maker} type="button" aria-pressed={pick === maker} onClick={() => onPick(figure, maker)}>
                      {MAKER_LABELS[maker]}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

function SummaryArt() {
  const makers = [
    { x: 76, name: "Dasar", who: "BPS", fill: BLUE, h: 46 },
    { x: 220, name: "Sektoral", who: "Kantormu", fill: AMBER, h: 32 },
    { x: 364, name: "Khusus", who: "Kampus, organisasi", fill: PALE, h: 32 },
  ];
  return (
    <svg
      className="l04-summary-art"
      viewBox="0 0 440 150"
      role="img"
      aria-label="Statistik dasar dari BPS, sektoral dari kantormu, khusus dari kampus atau organisasi"
    >
      {makers.map(({ x, name, who, fill, h }) => (
        <g key={name} textAnchor="middle" fill="#0E1A2B">
          <g {...INK}>
            <Block x={x} y={104} w={36} d={36} h={h} fill={fill} />
            <path d={`M${x + 12} 98V82L${x + 22} 77V93Z`} fill="#FFFFFF" />
          </g>
          <text x={x} y="126" fontSize="15" fontWeight="700">
            {name}
          </text>
          <text x={x} y="144" fontSize="13">
            {who}
          </text>
        </g>
      ))}
    </svg>
  );
}

const AMOUNT_WORDS: Readonly<Record<number, string>> = { 4: "empat", 5: "lima", 6: "enam" };

export function Langkah04({
  title,
  opdName,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly opdName: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-0-4", LESSON_04_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [weekRound, setWeekRound] = useState(0);
  const [placement, setPlacement] = useState<Placement>(NOBODY_PLACED);
  const [played, setPlayed] = useState(false);
  const [report, setReport] = useState<Report>(EMPTY_REPORT);
  const [reportSent, setReportSent] = useState(false);

  const [roomsRound, setRoomsRound] = useState(0);
  const [chairs, setChairs] = useState<Chairs>(NO_CHAIRS);
  const [chairsSent, setChairsSent] = useState(false);

  const pool = figuresFor(opdName);
  const [figures, setFigures] = useState(() => firstFigures(pool, seededRandom(4)));
  const [usedIds, setUsedIds] = useState<readonly string[]>([]);
  const [picks, setPicks] = useState<MakerPicks>({});
  const [figuresSent, setFiguresSent] = useState(false);

  const save = () => {
    completeLangkah(0, 4)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const startWeek = (round: number) => {
    setWeekRound(round);
    setPlacement(NOBODY_PLACED);
    setPlayed(false);
    setReport(EMPTY_REPORT);
    setReportSent(false);
  };
  const startRooms = (round: number) => {
    setRoomsRound(round);
    setChairs(NO_CHAIRS);
    setChairsSent(false);
  };
  const startFigures = (next: readonly Figure[], used: readonly string[]) => {
    setFigures(next);
    setUsedIds(used);
    setPicks({});
    setFiguresSent(false);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    startWeek(weekRound + 1);
    startRooms(roomsRound + 1);
    startFigures(firstFigures(pool, Math.random), []);
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string };
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    const week = weekCase(weekRound);
    instruction = {
      task: "Bupati butuh dua angka untuk rapat lapangan kerja.",
      how: "Kamu di Dinas Tenaga Kerja dan punya tiga petugas. Tempatkan mereka untuk satu minggu, lalu isi kedua angkanya.",
    };
    const missed = played ? weekProblem(week, placement) : null;
    const misreported = reportSent ? reportProblem(week, report) : null;
    if (!played) {
      primaryLabel = "Mulai minggu ini";
      primaryDisabled = placement.includes(null);
      onPrimary = () => setPlayed(true);
    } else if (missed) {
      hint = {
        explain: "Tidak semua angka harus kamu cari sendiri. Buka buku BPS dan lihat angka mana yang sudah ada di sana. Pencari kerja yang datang ke loket tutup tidak tercatat.",
        ask: "Angka mana yang hanya bisa didapat oleh petugasmu?",
      };
      feedback = { kind: "wrong", label: missed.label, whyText: missed.text };
      primaryLabel = "Coba minggu lain";
      onPrimary = () => startWeek(weekRound + 1);
    } else if (!reportSent) {
      primaryLabel = "Kirim ke bupati";
      primaryDisabled = report.rate === "" || report.registered === "";
      onPrimary = () => setReportSent(true);
    } else if (misreported) {
      hint = {
        explain: "Satu angka sudah ada di buku BPS, jadi tinggal disalin. Satu lagi adalah jumlah orang yang tercatat di ketiga loketmu.",
        ask: "Sudahkah kamu membuka bukunya dan menjumlahkan ketiga loket?",
      };
      feedback = { kind: "wrong", label: misreported.label, whyText: misreported.text };
      primaryLabel = "Perbaiki";
      onPrimary = () => setReportSent(false);
    } else {
      feedback = {
        kind: "right",
        label: "Bupati berangkat rapat dengan dua angka.",
        whyText: `Angka ${report.registered} hanya ada di loketmu. Angka ${report.rate} sudah dibuat BPS, jadi petugasmu tidak perlu keliling.`,
        term: {
          lead: "Angka dari loketmu namanya",
          name: "Statistik sektoral",
          note: "Angka di buku BPS namanya Statistik dasar, dibuat untuk dipakai semua pihak.",
        },
      };
    }
    screen = (
      <OfficersScreen
        key={weekRound}
        week={week}
        placement={placement}
        played={played}
        report={report}
        reportSent={reportSent}
        onPlace={(officer, place) => setPlacement(placeOfficer(placement, officer, place))}
        onReport={setReport}
      />
    );
  } else if (step === 1) {
    const rooms = roomsCase(roomsRound);
    instruction = {
      task: "Siapkan kursi untuk dua acara lowongan kerja.",
      how: "Setiap orang yang datang dapat kursi, dan tidak ada kursi yang tersisa. Di mejamu ada dua catatan.",
    };
    const problem = chairsSent ? roomsProblem(rooms, chairs) : null;
    if (!chairsSent) {
      primaryLabel = "Buka pintu";
      primaryDisabled = chairs.a === 0 || chairs.b === 0;
      onPrimary = () => setChairsSent(true);
    } else if (problem) {
      hint = {
        explain: "Setiap catatan hanya bercerita tentang orangnya sendiri. Lembar kampus menghitung dari setiap 10 lulusan, jadi sesuaikan dengan banyaknya yang diundang.",
        ask: "Siapa yang diundang ke tiap ruang, dan catatan mana yang bercerita tentang mereka?",
      };
      feedback = { kind: "wrong", label: problem.label, whyText: problem.text };
      primaryLabel = "Siapkan acara lain";
      onPrimary = () => startRooms(roomsRound + 1);
    } else {
      feedback = {
        kind: "right",
        label: "Semua dapat kursi.",
        whyText: "Catatan loketmu pas untuk ruang A. Lembar kampus pas untuk ruang B, karena memang dibuat tentang lulusannya.",
        term: {
          lead: "Lembar dari kampus namanya",
          name: "Statistik khusus",
          note: "Dibuat lembaga atau masyarakat untuk kebutuhannya sendiri.",
        },
      };
    }
    screen = <RoomsScreen rooms={rooms} chairs={chairs} sent={chairsSent} onChairs={setChairs} />;
  } else {
    const missed = figuresSent ? missedFigures(figures, picks) : [];
    instruction = {
      task: `Bupati butuh ${AMOUNT_WORDS[figures.length]} angka ${usedIds.length > 0 ? "lain " : ""}untuk profil kabupaten.`,
      how: "Kamu kembali di kantormu sendiri. Pilih siapa yang mengerjakan tiap angka, lalu kirim semuanya sekaligus.",
    };
    if (!figuresSent) {
      primaryLabel = "Kirim semua";
      primaryDisabled = figures.some((figure) => picks[figure.id] === undefined);
      onPrimary = () => {
        setFiguresSent(true);
        window.scrollTo({ top: 0, behavior: "instant" });
      };
    } else if (missed.length > 0) {
      hint = {
        explain: "Jangan lihat topiknya, lihat siapa yang mengerjakannya. Kantormu mencatat pekerjaannya sendiri. BPS membuat angka untuk semua pihak, sedangkan kampus dan organisasi membuatnya untuk keperluan sendiri.",
        ask: "Angka ini datang dari pekerjaan siapa?",
      };
      feedback = { kind: "wrong", label: `${missed.length} dari ${figures.length} baris belum beres.` };
      primaryLabel = "Kerjakan angka lain";
      onPrimary = () => {
        const used = [...usedIds, ...figures.map((figure) => figure.id)];
        startFigures(nextFigures(pool, figures, missed, used, Math.random), used);
        window.scrollTo({ top: 0, behavior: "instant" });
      };
    } else {
      feedback = {
        kind: "right",
        label: "Profilnya lengkap.",
        whyText: "Topiknya boleh mirip. Yang membedakan adalah siapa yang membuat angkanya, dan untuk keperluan siapa.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = (
      <ProfileScreen
        office={opdName.replace(/ Kabupaten Solok Selatan$/, "")}
        figures={figures}
        picks={picks}
        sent={figuresSent}
        onPick={(figure, maker) => setPicks({ ...picks, [figure.id]: maker })}
      />
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="0.4"
      resultCard
      currentStep={step}
      totalSteps={LESSON_04_TOTAL_STEPS}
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
          conceptTitle="Statistik Dasar, Sektoral, Khusus"
          visual={<SummaryArt />}
          ruleText="Statistik dasar dibuat BPS untuk keperluan luas. Statistik sektoral dibuat instansi pemerintah untuk tugasnya. Statistik khusus dibuat lembaga atau masyarakat untuk kebutuhannya sendiri."
          conceptNote={
            <>
              Rekap yang kamu susun di OPD adalah <strong>statistik sektoral</strong>.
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
