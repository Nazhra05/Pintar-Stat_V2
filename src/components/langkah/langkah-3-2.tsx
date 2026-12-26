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
import { Person, Scene, personSrc, sceneSrc, type Mood } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { writeNumber } from "@/domain/learning/calculator";
import {
  BUYERS,
  PLACES,
  FEVER_STARTS,
  FEVER_TOP,
  HOURS,
  LESSON_32_TOTAL_STEPS,
  ROAD_MONEY,
  SEATS,
  carOutcome,
  carsOf,
  chartResult,
  departures,
  drawnHeight,
  fanCaseOf,
  feverOf,
  feverOutcome,
  feverWords,
  honestAxes,
  meetingOf,
  newLamps,
  posterOutcome,
  priceCaseOf,
  ridersOf,
  savingOf,
  type Axis,
  type FanCase,
  type MeetingChart,
  type Outcome,
  type Topic,
} from "@/domain/learning/kelas-3-2";
import { CARD, Chart } from "./cards/card-3-2";
import "./langkah-3-2.css";

/* ---------- The chart ---------- */

/** Where the axis starts, in steps. */
function StartSlider({
  starts,
  start,
  unit,
  locked,
  onChange,
}: {
  readonly starts: readonly number[];
  readonly start: number;
  readonly unit: string;
  readonly locked: boolean;
  readonly onChange: (start: number) => void;
}) {
  return (
    <div className="l32-control">
      <p>
        Grafik mulai dari <strong>{writeNumber(start)}</strong> {unit}
      </p>
      <input
        type="range"
        className="l32-range"
        aria-label="Grafik mulai dari"
        aria-valuetext={`${writeNumber(start)} ${unit}`}
        min={0}
        max={starts.length - 1}
        value={starts.indexOf(start)}
        disabled={locked}
        onChange={(event) => onChange(starts[Number(event.target.value)])}
      />
    </div>
  );
}

/* ---------- Screen 1: the bus stop in Sangir ---------- */

/** The five looks of the people in the crowd. */
const LOOKS = [0, 1, 2, 3, 4];

function BusStopScene({ riders }: { readonly riders: number | null }) {
  const gone = riders ?? 0;
  let words = `${BUYERS} orang di halte Sangir mau beli cabai sekilo.`;
  if (riders === 0) words = "Semuanya belanja di Sangir. Ojeknya istirahat.";
  else if (riders !== null) words = `${riders} orang pergi naik ojek, ${BUYERS - riders} orang belanja di Sangir.`;
  let mood: Mood = "usual";
  if (riders !== null) mood = riders === 0 ? "glad" : "worried";
  return (
    <div className="l32-scene">
      <div className="l32-market">
        <Scene className="l32-stall" name={riders === 0 ? "chili-stall-sold-out" : "chili-stall"} width={130} height={130} />
        <Person className="l32-seller" name="farmer" mood={mood} />
        <div className="l32-crowd">
          {Array.from({ length: BUYERS - gone }, (_, i) => (
            <Scene
              key={i}
              className="l32-person"
              name={`visitor-${(gone + i) % LOOKS.length}${riders === null ? "" : "-chili"}`}
              width={36}
              height={54}
            />
          ))}
        </div>
      </div>
      <div className="l32-road">
        <div className="l32-riders">
          {Array.from({ length: gone }, (_, i) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={i}
              className="l32-ojek"
              src={sceneSrc(`motorbike-taxi-${i % LOOKS.length}`)}
              alt=""
              width={66}
              height={66}
              style={{ animationDelay: `${i * 110}ms` }}
              draggable={false}
            />
          ))}
        </div>
        <span>ke Pauh Duo</span>
      </div>
      <p>{words}</p>
    </div>
  );
}

/* ---------- Screen 2: the supporters ---------- */

/** What the supporters of Sangir and of Pauh Duo wear, also on their cars. */
const FAN_COLORS = ["blue", "red"] as const;

function ConvoyScene({ current, cars, sent }: { readonly current: FanCase; readonly cars: number; readonly sent: boolean }) {
  const all = carsOf(current);
  const sides = departures(current, cars);
  const left = sides.some((side) => side.left > 0);
  let words = `Ada ${all} mobil. Tiap mobil muat ${SEATS} orang.`;
  if (sent) words = left ? `Satu rombongan di pinggir jalan berisi ${SEATS} orang.` : "Semuanya berangkat ke stadion sambil bernyanyi.";
  return (
    <div className="l32-scene">
      {PLACES.map((place, i) => {
        const given = i === 0 ? cars : all - cars;
        const { full, empty, left: people } = sides[i];
        let mood: Mood = "usual";
        if (sent) mood = people > 0 ? "worried" : "glad";
        return (
          <div key={place} className={`l32-convoy ${sent && people > 0 ? "l32-here" : ""}`}>
            <p>
              <strong>{place}</strong> {given} mobil
            </p>
            <div
              key={sent ? "leaving" : "parked"}
              role="img"
              aria-label={
                sent ? `${place}: ${full} mobil penuh, ${empty} mobil kosong, ${people} orang tertinggal` : `${place}: ${given} mobil`
              }
            >
              <Person className="l32-fan" name={`supporter-${FAN_COLORS[i]}`} mood={mood} />
              <div className="l32-cars">
                {Array.from({ length: given }, (_, car) => {
                  let look = `fan-bus-${FAN_COLORS[i]}`;
                  if (sent) look = car < full ? `${look}-full` : "fan-bus-empty";
                  return (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={car}
                      className={`l32-bus ${sent ? "l32-bus--off" : ""}`}
                      src={sceneSrc(look)}
                      alt=""
                      width={60}
                      height={52}
                      style={{ animationDelay: `${car * 45}ms` }}
                      draggable={false}
                    />
                  );
                })}
                {sent
                  ? Array.from({ length: people / SEATS }, (_, group) => (
                      <Scene
                        key={`left-${group}`}
                        className="l32-left"
                        name={`fans-left-${FAN_COLORS[i]}`}
                        width={60}
                        height={52}
                      />
                    ))
                  : null}
              </div>
            </div>
          </div>
        );
      })}
      <p>{words}</p>
    </div>
  );
}

function CarDivider({
  all,
  cars,
  locked,
  onChange,
}: {
  readonly all: number;
  readonly cars: number;
  readonly locked: boolean;
  readonly onChange: (cars: number) => void;
}) {
  return (
    <div className="l32-control">
      <p>
        Mobil untuk Sangir <strong>{cars}</strong>, untuk Pauh Duo <strong>{all - cars}</strong>
      </p>
      <div className="l32-divide">
        <button
          type="button"
          className="l32-step"
          aria-label="Kurangi satu mobil untuk Sangir"
          disabled={locked || cars === 0}
          onClick={() => onChange(cars - 1)}
        >
          −
        </button>
        <input
          type="range"
          className="l32-range"
          aria-label="Mobil untuk Sangir"
          aria-valuetext={`Sangir ${cars} mobil, Pauh Duo ${all - cars} mobil`}
          min={0}
          max={all}
          value={cars}
          disabled={locked}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <button
          type="button"
          className="l32-step"
          aria-label="Tambah satu mobil untuk Sangir"
          disabled={locked || cars === all}
          onClick={() => onChange(cars + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}

/* ---------- Screen 3: the room of Naufal ---------- */

type Night = "waiting" | "passed" | "helped";

const NIGHT_WORDS: Readonly<Record<Night, string>> = {
  waiting: "Petugas jaga malam melihat grafiknya sekilas dari pintu.",
  passed: "Malam itu petugasnya lewat saja. Paginya Naufal ditolong.",
  helped: "Petugasnya langsung masuk dan menolong Naufal malam itu juga.",
};

function Officer({ className }: { readonly className: string }) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img className={className} src="/illustrations/people/nurse-walking.webp" alt="" width={75} height={110} draggable={false} />;
}

function RoomScene({ night, fever, axis }: { readonly night: Night; readonly fever: readonly number[]; readonly axis: Axis }) {
  const [low, high] = [fever[0], fever[fever.length - 1]].map((value) => 50 - drawnHeight(value, axis) * 28);
  return (
    <div className="l32-scene">
      <div key={night} className="l32-room" role="img" aria-label={NIGHT_WORDS[night]}>
        <Scene name="sickroom-night" width={480} height={225} />
        {night === "waiting" ? null : (
          <Scene
            className="l32-morning"
            name={night === "passed" ? "sickroom-morning" : "sickroom-helped"}
            width={480}
            height={225}
          />
        )}
        {/* His chart on the wall, drawn the way the learner made it */}
        <svg viewBox="0 0 320 150" aria-hidden="true">
          <g stroke="#0E1A2B" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
            <path d="M138 13h46v44h-46Z" fill="#FFFFFF" />
            <path d="M145 20v31h33" fill="none" stroke="#7B8CA0" />
            <path d={`M148 ${low}L176 ${high}`} fill="none" stroke="#0073A8" strokeWidth="2.8" />
          </g>
        </svg>
        {night === "helped" ? null : <Officer className={night === "passed" ? "l32-door l32-leaving" : "l32-door"} />}
        {night === "waiting" ? null : (
          <Officer className={night === "passed" ? "l32-bedside l32-morning" : "l32-bedside l32-enter"} />
        )}
      </div>
      <p>{NIGHT_WORDS[night]}</p>
    </div>
  );
}

/* ---------- Screen 4: three charts for the meeting ---------- */

const TOPIC_TABS: Readonly<Record<Topic, string>> = {
  road: "Jalan rusak",
  fridge: "Lemari vaksin",
  lamps: "Lampu jalan",
};

/** What the meeting decides with this chart. */
function decisionOf(chart: MeetingChart): string {
  if (chart.topic === "road") return `Rapat membagi ${ROAD_MONEY} miliar untuk memperbaiki jalan.`;
  if (chart.topic === "fridge") return "Rapat memutuskan apakah lemari vaksinnya perlu diperiksa.";
  return `Rapat membagi ${newLamps(chart)} lampu baru untuk Sangir dan Pauh Duo.`;
}

/** What came of the chart: a decision that fits, or one that does not. */
const TOPIC_ART: Readonly<Record<Topic, { readonly right: string; readonly wrong: string }>> = {
  road: { right: "road", wrong: "road-with-duck" },
  fridge: { right: "vaccine-fridge", wrong: "vaccine-fridge-warm" },
  lamps: { right: "street-lamp", wrong: "street-lamp-off" },
};

/** The pictures that only show after an answer, screen by screen. */
const AFTER_SENDING: readonly (readonly string[])[] = [
  [
    personSrc("farmer", "glad"),
    personSrc("farmer", "worried"),
    sceneSrc("chili-stall-sold-out"),
    ...LOOKS.flatMap((look) => [sceneSrc(`visitor-${look}-chili`), sceneSrc(`motorbike-taxi-${look}`)]),
  ],
  [
    sceneSrc("fan-bus-empty"),
    ...FAN_COLORS.flatMap((color) => [
      personSrc(`supporter-${color}`, "glad"),
      personSrc(`supporter-${color}`, "worried"),
      sceneSrc(`fan-bus-${color}-full`),
      sceneSrc(`fans-left-${color}`),
    ]),
  ],
  [sceneSrc("sickroom-morning"), sceneSrc("sickroom-helped")],
  Object.values(TOPIC_ART).flatMap(({ right, wrong }) => [sceneSrc(right), sceneSrc(wrong)]),
];

function Stepper({
  label,
  what,
  value,
  options,
  onChange,
}: {
  readonly label: string;
  /** For the names of the buttons: "awal grafik jalan rusak". */
  readonly what: string;
  readonly value: number;
  readonly options: readonly number[];
  readonly onChange: (value: number) => void;
}) {
  const at = options.indexOf(value);
  return (
    <div className="l32-stepper" role="group" aria-label={`${label} ${writeNumber(value)}`}>
      <span>{label}</span>
      <button
        type="button"
        className="l32-step"
        aria-label={`Turunkan ${what}`}
        disabled={at === 0}
        onClick={() => onChange(options[at - 1])}
      >
        −
      </button>
      <output aria-live="polite">{writeNumber(value)}</output>
      <button
        type="button"
        className="l32-step"
        aria-label={`Naikkan ${what}`}
        disabled={at === options.length - 1}
        onClick={() => onChange(options[at + 1])}
      >
        +
      </button>
    </div>
  );
}

function MeetingEditor({
  chart,
  axes,
  onChange,
}: {
  readonly chart: MeetingChart;
  readonly axes: readonly Axis[];
  readonly onChange: (part: number, axis: Axis) => void;
}) {
  return (
    <>
      <p className="l32-words">{decisionOf(chart)}</p>
      <div className={`l32-parts ${chart.parts.length > 1 ? "l32-parts--pair" : ""}`}>
        {chart.parts.map((part, i) => (
          <div key={part.name} className="l32-part">
            <div className="l32-paper">
              <Chart
                line={chart.topic === "fridge"}
                title={part.title}
                labels={part.labels}
                values={part.values}
                axis={axes[i]}
                compact={chart.parts.length > 1}
              />
            </div>
            <div className="l32-steppers">
              <Stepper
                label="Mulai dari"
                what={`awal grafik ${part.name}`}
                value={axes[i].start}
                options={part.starts}
                onChange={(start) => onChange(i, { ...axes[i], start })}
              />
              <Stepper
                label="Sampai"
                what={`ujung grafik ${part.name}`}
                value={axes[i].top}
                options={part.tops}
                onChange={(top) => onChange(i, { ...axes[i], top })}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/** Their charts beside honest ones, for a chart that misled the meeting. */
function Comparison({ chart, axes }: { readonly chart: MeetingChart; readonly axes: readonly Axis[] }) {
  const pair = chart.parts.length > 1;
  return (
    <div className={`l32-compare ${pair ? "l32-compare--pair" : ""}`}>
      {[
        { name: "Grafikmu", shown: axes },
        { name: "Seharusnya", shown: honestAxes(chart) },
      ].map(({ name, shown }) => (
        <div key={name}>
          <p>{name}</p>
          <div className="l32-paper">
            {chart.parts.map((part, i) => (
              <Chart
                key={part.name}
                line={chart.topic === "fridge"}
                title={part.title}
                caption={pair ? PLACES[i] : ""}
                labels={part.labels}
                values={part.values}
                axis={shown[i]}
                compact
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Summary ---------- */

/* ---------- The Langkah ---------- */

/** One screen: which case, what was set, and whether it was sent. */
interface Work {
  readonly round: number;
  /** Where the axis starts on screens 1 and 3; null while it is as the app has set it. */
  readonly start: number | null;
  readonly cars: number | null;
  readonly axes: readonly (readonly Axis[])[];
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  start: null,
  cars: null,
  axes: meetingOf(round).map(({ parts }) => parts.map(({ sent }) => sent)),
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_32_TOTAL_STEPS }, () => newWork(0));
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

export function Langkah32({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-3-2", LESSON_32_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  const [view, setView] = useState(0);
  usePicturesReady(AFTER_SENDING[step]);

  const save = () => {
    completeLangkah(3, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = () => {
    change({ sent: true });
    toTop();
  };

  const nextRound = () => {
    setView(0);
    change(newWork(work.round + 1));
    toTop();
  };

  const showView = (next: number) => {
    setView(next);
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setView(0);
    setWorks(works.map(({ round }) => newWork(round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button of the first three screens. */
  const judge = (sendLabel: string, outcome: Outcome | null, right: IlaDockFeedback) => {
    if (!work.sent) {
      primaryLabel = sendLabel;
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Coba dengan angka baru";
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const current = priceCaseOf(work.round);
    const { prices, starts, top, fare } = current;
    const start = work.start ?? starts[starts.length - 1];
    const outcome = work.sent ? posterOutcome(current, start) : null;
    instruction = {
      task: "Siapkan papan harga cabai.",
      how: "Geser angka awal grafiknya sampai menurutmu pas, lalu pasang di halte Sangir. Pembeli melihatnya sambil lewat.",
    };
    hint = {
      explain: "Pembeli yang lewat membandingkan tinggi batang, bukan angkanya. Bagian di bawah angka awal tidak ikut tergambar. Akibatnya, beda harga yang kecil terlihat lebih besar.",
      ask: "Di angka awal yang kamu pilih, apakah masih ada bagian bawah batang yang terpotong?",
    };
    judge("Pasang di halte", outcome, {
      kind: "right",
      label: "Semua belanja di Sangir, tidak ada ongkos terbuang.",
      whyText: `Cabai Pauh Duo hanya lebih murah ${savingOf(current)} ribu, ojeknya ${fare} ribu. Orang membaca batang dari tingginya, jadi batangnya harus utuh, mulai dari 0.`,
      term: { lead: "Garis berangka di sisi kiri grafik namanya", name: "Sumbu" },
    });
    screen = (
      <section className="ila-card l32-stage" aria-label="Papan harga cabai">
        <BusStopScene riders={work.sent ? ridersOf(current, start) : null} />
        <div className={`l32-paper ${outcome ? "l32-here" : ""}`}>
          <Chart
            title="Harga cabai sekilo (ribu rupiah)"
            labels={prices.map(({ place }) => place)}
            values={prices.map(({ price }) => price)}
            notes={prices.map(({ price }) => String(price))}
            axis={{ start, top }}
          />
        </div>
        <StartSlider starts={starts} start={start} unit="ribu" locked={work.sent} onChange={(next) => change({ start: next })} />
      </section>
    );
  } else if (step === 1) {
    const current = fanCaseOf(work.round);
    const { fans, axis } = current;
    const cars = work.cars ?? 0;
    instruction = {
      task: "Bagi mobil untuk menjemput suporter.",
      how: "Panitia piala bupati mengirim grafik jumlah suporternya. Geser untuk membagi mobil, lalu berangkatkan.",
    };
    hint = {
      explain: "Baca jumlah orangnya dari angka di sisi kiri, bukan dari tinggi batang. Dari puncak batang, ikuti garis tipis ke angkanya. Satu mobil muat 10 orang.",
      ask: "Berapa orang dari Sangir, dan berapa mobil yang mereka butuhkan?",
    };
    judge("Berangkatkan mobilnya", work.sent ? carOutcome(current, cars) : null, {
      kind: "right",
      label: "Semua suporter berangkat, tidak ada mobil kosong.",
      whyText: `Beda tinggi batangnya jauh, tetapi sumbunya mulai dari ${axis.start}. Angkanya ${fans[0]} dan ${fans[1]} orang, jadi ${fans[0] / SEATS} dan ${fans[1] / SEATS} mobil.`,
    });
    // Nothing leaves before the learner has divided anything
    primaryDisabled = work.cars === null;
    screen = (
      <section className="ila-card l32-stage" aria-label="Jemput suporter">
        <ConvoyScene current={current} cars={cars} sent={work.sent} />
        <div className="l32-paper">
          <Chart title="Suporter yang mau menonton (orang)" labels={PLACES} values={fans} axis={axis} />
        </div>
        <CarDivider all={carsOf(current)} cars={cars} locked={work.sent} onChange={(next) => change({ cars: next })} />
      </section>
    );
  } else if (step === 2) {
    const fever = feverOf(work.round);
    const start = work.start ?? FEVER_STARTS[0];
    const axis = { start, top: FEVER_TOP };
    const outcome = work.sent ? feverOutcome(fever, start) : null;
    let night: Night = "waiting";
    if (work.sent) night = outcome ? "passed" : "helped";
    instruction = {
      task: "Siapkan grafik suhu Naufal.",
      how: "Naufal dirawat di Puskesmas. Geser angka awal grafiknya, lalu tempel untuk petugas jaga malam.",
    };
    hint = {
      explain: "Garis tidak punya tinggi yang bisa terpotong seperti batang. Yang dibaca petugas hanya naik turunnya. Semakin banyak ruang kosong di bawah garis, semakin datar garisnya terlihat.",
      ask: "Berapa suhu terendah Naufal, dan seberapa jauh angka awal grafikmu dari situ?",
    };
    judge("Tempel di dinding", outcome, {
      kind: "right",
      label: "Naufal ditolong malam itu juga.",
      whyText: `Garisnya terlihat naik, ${feverWords(fever)}. Paginya ia sudah pulih. Garis dibaca dari naik turunnya, jadi sumbunya boleh tidak mulai dari 0, asal angkanya tertulis.`,
    });
    screen = (
      <section className="ila-card l32-stage" aria-label="Suhu Naufal">
        <RoomScene night={night} fever={fever} axis={axis} />
        <div className={`l32-paper ${outcome ? "l32-here" : ""}`}>
          <Chart
            line
            title="Suhu Naufal hari ini (°C)"
            labels={HOURS}
            values={fever}
            notes={fever.map(writeNumber)}
            axis={axis}
          />
        </div>
        <StartSlider
          starts={FEVER_STARTS}
          start={start}
          unit="derajat"
          locked={work.sent}
          onChange={(next) => change({ start: next })}
        />
      </section>
    );
  } else if (!work.sent) {
    const charts = meetingOf(work.round);
    instruction = {
      task: work.round === 0 ? "Siapkan tiga grafik untuk rapat." : "Siapkan tiga grafik rapat yang baru.",
      how: "Tiga grafik ini kiriman kantor lain. Atur sumbunya kalau perlu, lalu kirim ketiganya sekaligus.",
    };
    const last = view === charts.length - 1;
    primaryLabel = last ? "Kirim ketiganya" : "Grafik berikutnya";
    if (!last) onPrimary = () => showView(view + 1);
    screen = (
      <section className="ila-card l32-stage" aria-label="Tiga grafik untuk rapat">
        <div className="l32-tabs" role="group" aria-label="Pilih grafik">
          {charts.map(({ topic }, i) => (
            <button key={topic} type="button" className="l32-tab" aria-pressed={i === view} onClick={() => showView(i)}>
              {TOPIC_TABS[topic]}
            </button>
          ))}
        </div>
        <MeetingEditor
          chart={charts[view]}
          axes={work.axes[view]}
          onChange={(part, axis) =>
            change({
              axes: work.axes.map((axes, i) => (i === view ? axes.map((one, j) => (j === part ? axis : one)) : axes)),
            })
          }
        />
      </section>
    );
  } else {
    const results = meetingOf(work.round).map((chart, i) => ({
      chart,
      axes: work.axes[i],
      result: chartResult(chart, work.axes[i]),
    }));
    const missed = results.filter(({ result }) => !result.right).length;
    if (missed > 0) {
      hint = {
        explain: "“Mulai dari” dan “Sampai” bisa diubah di tiap grafik. Batang harus utuh, sedangkan garis harus terlihat naik turunnya. Kalau dua grafik berdampingan, batang yang sama tinggi harus berarti angka yang sama.",
        ask: "Grafik mana yang kesannya berbeda dari angkanya?",
      };
      feedback = { kind: "wrong", label: `${COUNT_WORDS[missed]} grafik menipu mata peserta rapat.` };
      primaryLabel = "Terima tiga grafik baru";
      onPrimary = nextRound;
    } else {
      feedback = {
        kind: "right",
        label: "Rapatnya mengambil keputusan yang pas.",
        whyText:
          "Yang kamu periksa: sumbunya mulai dari mana, sampai berapa, dan apakah sama dengan grafik di sebelahnya.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = (
      <section className="ila-card" aria-label="Hasil rapat">
        <ul className="l32-outcomes">
          {results.map(({ chart, axes, result }) => (
            <li key={chart.topic} className={result.right ? "l32-outcome--right" : "l32-outcome--wrong"}>
              <Scene
                className="l32-topic-art"
                name={TOPIC_ART[chart.topic][result.right ? "right" : "wrong"]}
                width={114}
                height={86}
              />
              <div>
                <p>
                  <strong>{result.label}</strong>
                </p>
                {result.why ? <p>{result.why}</p> : null}
              </div>
              {result.right ? null : <Comparison chart={chart} axes={axes} />}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <IlaShell
      title={title}
      stepId="3.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_32_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi setelah rapat."}
      canGoBack={step > 0}
      onBack={() => (instruction && step === 3 && view > 0 ? showView(view - 1) : setStep(step - 1))}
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
