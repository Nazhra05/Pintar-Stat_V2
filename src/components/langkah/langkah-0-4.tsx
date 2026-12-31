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
  type IlaMoments,
} from "@/components/langkah/ila/ila-shell";
import { Arrives, type Beat } from "@/components/langkah/ila/moments";
import { Person, Scene, personSrc, sceneSrc, type PersonName } from "@/components/langkah/ila/pictures";
import { Mini, MiniRow, Named, Stamped, Thing } from "@/components/langkah/ila/story-parts";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  COUNTERS,
  COUNTER_NAMES,
  EMPTY_REPORT,
  GUEST_WORDS,
  KIND_NAMES,
  LESSON_04_TOTAL_STEPS,
  MAKERS,
  MAX_CHAIRS,
  NOBODY_PLACED,
  OFFICERS,
  PLACES,
  REPORT_STORY,
  chairsHint,
  chairsProblem,
  comingTo,
  figuresFor,
  firstFigure,
  kindOf,
  makerHint,
  placeOfficer,
  profileStory,
  reportHint,
  reportProblem,
  roomStory,
  roomsCase,
  weekCase,
  weekComplaints,
  weekHint,
  weekResult,
  weekStory,
  wrongMakerReply,
  type Figure,
  type Guests,
  type Maker,
  type Place,
  type Placement,
  type Report,
  type RoomsCase,
  type WeekCase,
} from "@/domain/learning/kelas-0-4";
import { nextInQueue } from "@/domain/learning/one-at-a-time";
import { CARD } from "./cards/card-0-4";
import "./langkah-0-4.css";

/* ---------- Pictures ---------- */

const placePicture = (place: Place, closed: boolean) =>
  place === "houses" ? "houses-street" : closed ? "counter-closed" : "counter-open";

const OFFICER_LOOKS: Readonly<Record<(typeof OFFICERS)[number], PersonName>> = {
  Rina: "clerk",
  Yusuf: "analyst",
  Mira: "announcer",
};

const MAKER_PICTURES: Readonly<Record<Maker, string>> = {
  own: "office-yellow",
  bps: "office-blue",
  other: "office-purple",
};

/** How long the week, or the room with its guests, stays in sight before somebody speaks, in ms. */
const WEEK_MS = 2800;
const ROOM_MS = 1900;

/* ---------- What is told ---------- */

/** Who speaks, by their part in the story. */
const SPEAKERS = {
  bupati: { look: "office-head", name: "Bupati" },
  seeker: { look: "supporter-blue", name: "Pencari kerja" },
  porter: { look: "storekeeper", name: "Penata ruangan" },
  own: { look: "clerk", name: "Rekan sekantormu" },
  bps: { look: "analyst", name: "Pegawai BPS" },
  other: { look: "treasurer", name: "Kampus atau organisasi" },
  youth: { look: "supporter-blue", name: "Pemuda Pauh Duo" },
  graduates: { look: "pupil", name: "Lulusan kampus" },
} as const satisfies Readonly<Record<string, { readonly look: PersonName; readonly name: string }>>;

/** Somebody who was hurt by it says so. */
function complaintOf(by: keyof typeof SPEAKERS, title: string, text: string): Beat & { readonly title: string } {
  const { look, name } = SPEAKERS[by];
  return {
    title,
    say: `“${text}”`,
    spoken: true,
    scene: () => (
      <Named name={look} mood="worried">
        {name}
      </Named>
    ),
  };
}

function CounterNotes({ week }: { readonly week: WeekCase }) {
  return (
    <Mini kind="yellow" title="Catatan loket">
      {COUNTERS.map((counter) => (
        <MiniRow key={counter} name={COUNTER_NAMES[counter]} value={week.seekers[counter]} />
      ))}
    </Mini>
  );
}

function BpsPage({ week }: { readonly week: WeekCase }) {
  return (
    <Mini title="Buku BPS">
      <p className="l04-page-text">
        Dari 100 warga usia kerja, <b>{week.bpsRate}</b> bekerja atau mencari kerja.
      </p>
    </Mini>
  );
}

function CampusSheet({ rooms }: { readonly rooms: RoomsCase }) {
  return (
    <Mini title="Lembar dari kampus">
      <p className="l04-page-text">
        Dari setiap 10 lulusan kami, <b>{rooms.employedOfTen}</b> sudah bekerja.
      </p>
    </Mini>
  );
}

function RegisteredNote({ rooms }: { readonly rooms: RoomsCase }) {
  return (
    <Mini kind="yellow" title="Catatan loketmu">
      <p className="l04-page-text">
        Pemuda Pauh Duo yang mencari kerja: <b>{rooms.registered}</b> orang.
      </p>
    </Mini>
  );
}

function weekBeats(round: number): readonly Beat[] {
  const says = weekStory(round);
  const regent = (on: boolean) => (
    <Arrives on={on}>
      <Named name={SPEAKERS.bupati.look}>Bupati</Named>
    </Arrives>
  );
  if (round > 0) return [{ say: says[0], scene: (named) => regent(named > 0) }];
  return [
    {
      say: says[0],
      scene: (named) => (
        <>
          <Arrives on={named > 0} className="l04-team">
            {OFFICERS.map((name) => (
              <Person key={name} name={OFFICER_LOOKS[name]} />
            ))}
          </Arrives>
          <Arrives on={named > 1}>
            <Thing name="bps-book" />
          </Arrives>
        </>
      ),
    },
    {
      say: says[1],
      scene: (named) => (
        <>
          {regent(named > 0)}
          <Mini title="Untuk bupati">
            <Arrives on={named > 1}>
              <MiniRow name="Dari 100 warga" value="?" />
            </Arrives>
            <Arrives on={named > 2}>
              <MiniRow name="Pencari kerja" value="?" />
            </Arrives>
          </Mini>
        </>
      ),
    },
  ];
}

const reportBeats = (week: WeekCase): readonly Beat[] => [
  {
    say: REPORT_STORY,
    scene: (named) => (
      <>
        <Arrives on={named > 0}>
          <CounterNotes week={week} />
        </Arrives>
        <Arrives on={named > 1}>
          <Thing name="bps-book" />
        </Arrives>
      </>
    ),
  },
];

function roomBeats(rooms: RoomsCase, guests: Guests, round: number): readonly Beat[] {
  const says = roomStory(rooms, guests, round);
  const invited: Beat = {
    say: says[says.length - 1],
    scene: (named) => (
      <Arrives on={named > 0}>
        <Named name={SPEAKERS[guests].look}>{SPEAKERS[guests].name}</Named>
      </Arrives>
    ),
  };
  if (says.length === 1) return [invited];
  return [
    {
      say: says[0],
      scene: (named) => (
        <>
          <Arrives on={named > 0}>
            <RegisteredNote rooms={rooms} />
          </Arrives>
          <Arrives on={named > 1}>
            <CampusSheet rooms={rooms} />
          </Arrives>
        </>
      ),
    },
    invited,
  ];
}

function profileBeats(office: string, imagined: boolean): readonly Beat[] {
  const [back, asked] = profileStory(office, imagined);
  return [
    {
      say: back,
      scene: (named) => (
        <Arrives on={named > 0}>
          <Thing className="l04-own-office" name={MAKER_PICTURES.own} />
        </Arrives>
      ),
    },
    {
      say: asked,
      scene: (named) => (
        <>
          <Arrives on={named > 0}>
            <Named name={SPEAKERS.bupati.look}>Bupati</Named>
          </Arrives>
          <Arrives on={named > 1}>
            <Mini title="Profil kabupaten">
              {["?", "?", "?"].map((empty, i) => (
                <MiniRow key={i} name="Angka" value={empty} />
              ))}
            </Mini>
          </Arrives>
        </>
      ),
    },
  ];
}

const PROFILE_DONE = {
  title: "Profil kabupatennya lengkap!",
  say: "Topiknya boleh mirip. Yang membedakan adalah siapa yang membuat angkanya, dan untuk keperluan siapa.",
  scene: () => <Thing className="l04-three" name="three-makers" width={440} height={150} />,
};

const capitalized = (word: string) => word[0].toUpperCase() + word.slice(1);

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
  readonly name: (typeof OFFICERS)[number];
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
      <Person className="l04-officer-art" name={OFFICER_LOOKS[name]} />
      {name}
    </motion.button>
  );
}

function placeName(place: Place): string {
  return place === "houses" ? "Keliling rumah" : `Loket ${COUNTER_NAMES[place]}`;
}

/** What came of the week at one place: a dot for every job seeker, then the figure. */
function WeekAt({ week, placement, place }: { readonly week: WeekCase; readonly placement: Placement; readonly place: Place }) {
  const { closed, ownRate } = weekResult(week, placement);
  if (place === "houses") {
    return ownRate === null ? null : (
      <p className="l04-came">
        <strong>{ownRate}</strong> dari 100 warga
      </p>
    );
  }
  const seekers = week.seekers[place];
  const isClosed = closed.includes(place);
  return (
    <>
      <span className="l04-dots" aria-hidden="true">
        {Array.from({ length: seekers }, (_, i) => (
          <span
            key={i}
            className={isClosed ? "l04-dot l04-dot--gone" : "l04-dot"}
            style={{ "--l04-delay": `${i * 55}ms` } as CSSProperties}
          />
        ))}
      </span>
      <p className="l04-came l04-came--late">
        <strong>{seekers}</strong> {isClosed ? "pulang, loket tutup" : "mendaftar"}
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
  onPlace,
}: {
  readonly week: WeekCase;
  readonly placement: Placement;
  readonly played: boolean;
  readonly onPlace: (officer: number, place: Place | null) => void;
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
      onPick={() => {
        // Somebody placed covers the place: with another officer in hand, a tap on them means that place
        if (inHand !== null && inHand !== i && placement[i]) place(inHand, placement[i]);
        else setInHand(inHand === i ? null : i);
      }}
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

  return (
    <section ref={stageRef} className="l04-stage" aria-label="Pertanyaan bupati, petugas, dan loket">
      <div className="l04-asked">
        <strong>Bupati bertanya:</strong>
        <ol>
          {PAPER_ROWS.map(({ field, question }) => (
            <li key={field}>{question}</li>
          ))}
        </ol>
      </div>
      <button type="button" className="l04-book" aria-expanded={bookOpen} onClick={() => setBookOpen(!bookOpen)}>
        <Scene name="bps-book" width={320} height={240} />
        {bookOpen ? (
          <span>
            Dari 100 warga usia kerja, <b>{week.bpsRate}</b> bekerja atau mencari kerja.
          </span>
        ) : (
          <strong>Buka buku BPS</strong>
        )}
      </button>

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
              <Scene className="l04-place-art" name={placePicture(at, closed)} width={320} height={240} />
              <strong>{placeName(at)}</strong>
              <div className="l04-officers">{officers.filter((_, i) => placement[i] === at)}</div>
              {played ? <WeekAt week={week} placement={placement} place={at} /> : null}
            </div>
          );
        })}
      </div>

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

function PaperScreen({ week, report, onReport }: {
  readonly week: WeekCase;
  readonly report: Report;
  readonly onReport: (report: Report) => void;
}) {
  return (
    <section className="l04-stage" aria-label="Catatan loket, buku BPS, dan kertas untuk bupati">
      <div className="l04-sources">
        <CounterNotes week={week} />
        <BpsPage week={week} />
      </div>
      <div className="l04-paper">
        {PAPER_ROWS.map(({ field, question }) => (
          <div key={field} className="l04-paper-row">
            <label htmlFor={`l04-${field}`}>{question}</label>
            <input
              id={`l04-${field}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={report[field]}
              onChange={(event) => onReport({ ...report, [field]: event.target.value.replace(/\D/g, "") })}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

type Seat = "taken" | "empty" | "standing" | "ready";

const SEAT_PICTURES: Readonly<Record<Seat, string>> = {
  ready: "chair",
  empty: "chair",
  taken: "chair-taken",
  standing: "guest-standing",
};

function RoomScreen({ rooms, guests, chairs, sent, onChairs }: {
  readonly rooms: RoomsCase;
  readonly guests: Guests;
  readonly chairs: number;
  readonly sent: boolean;
  readonly onChairs: (chairs: number) => void;
}) {
  const came = comingTo(rooms, guests);
  const seatAt = (i: number): Seat => {
    if (!sent) return "ready";
    if (i >= chairs) return "standing";
    return i < came ? "taken" : "empty";
  };
  const set = (value: number) => !sent && onChairs(Math.min(MAX_CHAIRS, Math.max(0, value)));
  return (
    <section className="l04-stage" aria-label="Dua catatan dan ruangan">
      <div className="l04-sources">
        <RegisteredNote rooms={rooms} />
        <CampusSheet rooms={rooms} />
      </div>
      <div className="l04-room">
        <p id="l04-guests">
          {rooms[guests]} {GUEST_WORDS[guests]} diundang
        </p>
        <div className="l04-seats" aria-hidden="true">
          {Array.from({ length: sent ? Math.max(chairs, came) : chairs }, (_, i) => (
            <Scene
              key={i}
              className={`l04-seat l04-seat--${seatAt(i)}`}
              name={SEAT_PICTURES[seatAt(i)]}
              width={72}
              height={90}
            />
          ))}
        </div>
        <div className="l04-chairs">
          <button type="button" aria-label="Kurangi kursi" onClick={() => set(chairs - 1)}>
            −
          </button>
          <input
            id="l04-chairs"
            type="range"
            min={0}
            max={MAX_CHAIRS}
            value={chairs}
            aria-label="Jumlah kursi"
            aria-describedby="l04-guests"
            onChange={(event) => set(Number(event.target.value))}
          />
          <button type="button" aria-label="Tambah kursi" onClick={() => set(chairs + 1)}>
            +
          </button>
          <output htmlFor="l04-chairs">{chairs} kursi</output>
        </div>
      </div>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

const MAKER_LABELS: Readonly<Record<Maker, string>> = {
  own: "Kantormu",
  bps: "BPS",
  other: "Kampus atau organisasi",
};

function FigureScreen({ figure, pick, onPick }: {
  readonly figure: Figure;
  readonly pick: Maker | null;
  readonly onPick: (maker: Maker) => void;
}) {
  return (
    <section className="l04-stage" aria-label="Angka untuk profil kabupaten">
      <div className="l04-figure">
        <strong>Profil kabupaten</strong>
        <p>{figure.text}</p>
      </div>
      <div className="l04-makers" role="radiogroup" aria-label="Pembuat angka">
        {MAKERS.map((maker) => (
          <button
            key={maker}
            type="button"
            role="radio"
            aria-checked={pick === maker}
            className={`ila-choice-card l04-maker ${pick === maker ? "ila-choice-card--selected" : ""}`}
            onClick={() => onPick(maker)}
          >
            <Scene name={MAKER_PICTURES[maker]} width={320} height={240} />
            {MAKER_LABELS[maker]}
          </button>
        ))}
      </div>
    </section>
  );
}

export function Langkah04({
  title,
  opdName,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly opdName: string | null;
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

  const [guests, setGuests] = useState<Guests>("youth");
  const [roomRound, setRoomRound] = useState(0);
  const [chairs, setChairs] = useState(0);
  const [chairsSent, setChairsSent] = useState(false);

  const office = opdName ?? "Dinas Kesehatan Kabupaten Solok Selatan";
  const pool = figuresFor(office);
  const [queue, setQueue] = useState(() => firstFigure(pool));
  const [maker, setMaker] = useState<Maker | null>(null);
  const [figureSent, setFigureSent] = useState(false);

  usePicturesReady([
    ...["bps-book", "counter-closed", "chair", "chair-taken", "guest-standing", "three-makers"].map(sceneSrc),
    ...Object.values(MAKER_PICTURES).map(sceneSrc),
    ...Object.values(SPEAKERS).map(({ look }) => personSrc(look, "worried")),
  ]);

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
  };
  const startRoom = (next: Guests, round: number) => {
    setGuests(next);
    setRoomRound(round);
    setChairs(0);
    setChairsSent(false);
  };
  const startFigure = (next: typeof queue) => {
    setQueue(next);
    setMaker(null);
    setFigureSent(false);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    startWeek(0);
    setReport(EMPTY_REPORT);
    setReportSent(false);
    startRoom("youth", 0);
    startFigure(firstFigure(pool));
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
  const tell = (kind: "right" | "wrong", beats: readonly (Beat & { readonly title: string })[], after = 0) => {
    feedback = { kind, label: beats[0].title };
    return { beats, after };
  };

  if (step === 0) {
    const week = weekCase(weekRound);
    let result: IlaMoments["result"];
    primaryLabel = "Mulai minggu ini";
    primaryDisabled = placement.includes(null);
    onPrimary = () => setPlayed(true);
    if (played) {
      const complaints = weekComplaints(week, placement);
      if (complaints.length > 0) {
        hint = weekHint(week, placement);
        result = tell("wrong", complaints.map(({ by, title: what, text }) => complaintOf(by, what, text)), WEEK_MS);
        primaryLabel = "Coba minggu lain";
        onPrimary = () => startWeek(weekRound + 1);
      } else {
        result = tell(
          "right",
          [
            {
              title: "Semua pencari kerja tercatat!",
              say: "Ketiga loket buka sepanjang minggu, jadi tidak ada yang pulang tanpa mendaftar.",
              scene: () => <CounterNotes week={week} />,
            },
          ],
          WEEK_MS
        );
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(1);
      }
    }
    moments = {
      opening: { id: `week-${weekRound}`, beats: weekBeats(weekRound) },
      task: "Seret tiga petugas ke tempat tugasnya",
      result,
    };
    screen = (
      <OfficersScreen
        key={weekRound}
        week={week}
        placement={placement}
        played={played}
        onPlace={(officer, place) => setPlacement(placeOfficer(placement, officer, place))}
      />
    );
  } else if (step === 1) {
    const week = weekCase(weekRound);
    let result: IlaMoments["result"];
    primaryLabel = "Kirim ke bupati";
    primaryDisabled = report.rate === "" || report.registered === "";
    onPrimary = () => setReportSent(true);
    if (reportSent) {
      const problem = reportProblem(week, report);
      if (problem) {
        hint = reportHint(week, report);
        result = tell("wrong", [complaintOf("bupati", "Bupati belum bisa berangkat rapat.", problem)]);
        primaryLabel = "Perbaiki";
        onPrimary = () => setReportSent(false);
      } else {
        result = tell("right", [
          {
            title: "Bupati berangkat rapat!",
            say: `Angka ${report.registered} berasal dari pekerjaan loketmu. Yang seperti ini disebut ^*statistik* *sektoral.*`,
            scene: (named) => (
              <Stamped on={named > 0} name="Sektoral" below>
                <CounterNotes week={week} />
              </Stamped>
            ),
          },
          {
            title: "Petugasmu tidak perlu keliling.",
            say: `Angka ${report.rate} sudah dibuat BPS untuk dipakai semua pihak. Yang seperti ini disebut ^*statistik* *dasar.*`,
            scene: (named) => (
              <Stamped on={named > 0} name="Dasar" below>
                <BpsPage week={week} />
              </Stamped>
            ),
          },
        ]);
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(2);
      }
    }
    moments = { opening: { id: "report", beats: reportBeats(week) }, task: "Tulis kedua angka untuk bupati", result };
    screen = <PaperScreen week={week} report={report} onReport={setReport} />;
  } else if (step === 2) {
    const rooms = roomsCase(roomRound);
    let result: IlaMoments["result"];
    primaryLabel = "Buka pintu";
    primaryDisabled = chairs === 0;
    onPrimary = () => setChairsSent(true);
    if (chairsSent) {
      const problem = chairsProblem(rooms, guests, chairs);
      if (problem) {
        hint = chairsHint(rooms, guests, chairs);
        result = tell("wrong", [complaintOf(problem.by === "guest" ? guests : "porter", problem.title, problem.text)], ROOM_MS);
        primaryLabel = "Siapkan acara lain";
        onPrimary = () => startRoom(guests, roomRound + 1);
      } else {
        const everybody = `${chairs} ${GUEST_WORDS[guests]} datang, semua duduk!`;
        if (guests === "youth") {
          result = tell(
            "right",
            [
              {
                title: everybody,
                say: "Catatan loketmu cocok untuk acara ini, karena pemuda yang mencari kerja mendaftar di sana.",
                scene: () => <RegisteredNote rooms={rooms} />,
              },
            ],
            ROOM_MS
          );
          onPrimary = () => startRoom("graduates", 0);
        } else {
          result = tell(
            "right",
            [
              {
                title: everybody,
                say: "Lembar ini dibuat kampus untuk kebutuhannya sendiri. Yang seperti ini disebut ^*statistik* *khusus.*",
                scene: (named) => (
                  <Stamped on={named > 0} name="Khusus" below>
                    <CampusSheet rooms={rooms} />
                  </Stamped>
                ),
              },
            ],
            ROOM_MS
          );
          onPrimary = () => setStep(3);
        }
        primaryLabel = "Lanjut";
      }
    }
    moments = {
      opening: { id: `room-${guests}-${roomRound}`, beats: roomBeats(rooms, guests, roomRound) },
      task:
        guests === "youth"
          ? "Siapkan kursi untuk pemuda Pauh Duo yang mencari kerja"
          : "Siapkan kursi untuk lulusan kampus yang belum bekerja",
      result,
    };
    screen = <RoomScreen rooms={rooms} guests={guests} chairs={chairs} sent={chairsSent} onChairs={setChairs} />;
  } else {
    const figure = queue.current;
    let result: IlaMoments["result"];
    primaryLabel = "Kirim surat";
    primaryDisabled = maker === null;
    onPrimary = () => setFigureSent(true);
    if (figureSent && maker) {
      const next = nextInQueue(pool, queue, maker);
      if (maker !== figure.answer) {
        const { by, title: what, text } = wrongMakerReply(figure, maker);
        hint = makerHint(figure, maker);
        result = tell("wrong", [complaintOf(by, what, text)]);
        primaryLabel = "Cari angka lain";
      } else {
        const found = {
          title: "Angkanya sudah didapat!",
          say: kindOf(figure),
          scene: (named: number) => (
            <Stamped on={named > 0} name={capitalized(KIND_NAMES[figure.answer].split(" ")[1])} below>
              <Mini title="Profil kabupaten">
                <p className="l04-page-text">{figure.text}</p>
              </Mini>
            </Stamped>
          ),
        };
        result = tell("right", next ? [found] : [found, PROFILE_DONE]);
        primaryLabel = next ? "Lanjut" : "Lihat ringkasan";
      }
      onPrimary = () => {
        if (next) return startFigure(next);
        clearStep();
        setIsCompleteView(true);
      };
    }
    moments = {
      opening: { id: "profile", beats: profileBeats(office.replace(/ Kabupaten Solok Selatan$/, ""), opdName === null) },
      task: "Pilih siapa yang membuat angka ini",
      result,
    };
    screen = <FigureScreen figure={figure} pick={maker} onPick={setMaker} />;
  }

  return (
    <IlaShell
      title={title}
      stepId="0.4"
      resultCard
      currentStep={step}
      totalSteps={LESSON_04_TOTAL_STEPS}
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
