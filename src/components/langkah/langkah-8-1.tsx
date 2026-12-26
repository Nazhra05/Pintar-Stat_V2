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
  JOB_NAMES,
  LESSON_81_TOTAL_STEPS,
  NO_CHOICES,
  NO_DECISIONS,
  NO_WEEKS,
  ROUTES,
  ROUTE_NAMES,
  itemCaseOf,
  itemResults,
  itemsOutcome,
  jobCaseOf,
  placeJob,
  planCaseOf,
  runOutcome,
  runWeeks,
  takeJob,
  visitResult,
  type Choice,
  type Choices,
  type Decisions,
  type Door,
  type Item,
  type ItemArt,
  type ItemResult,
  type Job,
  type JobCase,
  type Mishap,
  type Note,
  type OtherPlan,
  type Outcome,
  type OwnPlan,
  type Plan,
  type PlanCase,
  type TopicArt,
  type Trouble,
  type VisitResult,
  type Weeks,
} from "@/domain/learning/kelas-8-1";
import { CARD } from "./cards/card-8-1";
import "./langkah-8-1.css";

/** A small thing in a row, on a tile or beside a face. */
interface Picture {
  readonly name: string;
  readonly width: number;
  readonly height: number;
}

const picture = (name: string, width = 132, height = 132): Picture => ({ name, width, height });

/* ---------- Screen 1 ---------- */

/** What the three plans are about. */
const TOPIC_ART: Readonly<Record<TopicArt, string>> = {
  speaker: "loudspeaker",
  snacks: "fish-stall",
  pedicab: "pedicab",
  books: "bookshelf",
  sluice: "sluice-gate",
  lamp: "street-lamp-lit",
  goal: "football-goal",
  bus: "yellow-school-bus",
  sprayer: "pest-sprayer",
  stall: "greengrocer-stall",
  truck: "rubbish-truck",
  feed: "fish-feed-sack",
};

/** One picture for every door: who opens it, what chases the second team, and how many teams got something. */
const doorName = ({ woman, chase, gifts }: Door) => `${woman ? "woman" : "man"}-${chase}-${gifts.length}`;

const VISIT_NAMES: Readonly<Record<VisitResult["kind"], (plan: OwnPlan) => string>> = {
  together: ({ door }) => `together-${doorName(door!)}`,
  twice: ({ door }) => `door-${doorName(door!)}`,
  stray: ({ lost }) => `stray-${lost.art}`,
};

/** A survey as one row of the list: the title, whose it is, and four facts below the same four heads. */
function Facts({ plan: { title, who, where, when, about }, office }: { readonly plan: Plan; readonly office: string }) {
  return (
    <>
      <span className="l81-plan-title">
        <strong>{title}</strong> <span>{office}</span>
      </span>
      <span>{who}</span>
      <span>{where}</span>
      <span>{when}</span>
      <span>{about}</span>
    </>
  );
}

const HEADS = (
  <div className="l81-row l81-heads" aria-hidden="true">
    <span>Siapa</span>
    <span>Di mana</span>
    <span>Kapan</span>
    <span>Soal apa</span>
  </div>
);

/** Short, so that the list below stays where it is; which office it is shows in the list. */
function Chosen({ choice, others }: { readonly choice: Choice | null; readonly others: readonly OtherPlan[] }) {
  if (choice === null) return <span>Belum dipilih</span>;
  return (
    <span className="l81-decided">
      {choice === "alone" ? "Jalan terus" : <>Bergabung<span className="ila-sr-only"> dengan {others[choice].office}</span></>}
    </span>
  );
}

function PlansScene({ current: { own, others }, choices, onChoose }: {
  readonly current: PlanCase;
  readonly choices: Choices;
  readonly onChoose: (choices: Choices) => void;
}) {
  const [active, setActive] = useState(0);
  const choose = (choice: Choice) =>
    onChoose(choices.map((one, i) => (i !== active ? one : one === choice ? null : choice)));
  return (
    <>
      <div className="l81-own" role="group" aria-label="Tiga rencana kantormu">
        {own.map(({ title, lost: { art } }, at) => (
          <button key={title} type="button" aria-pressed={active === at} onClick={() => setActive(at)}>
            <Scene name={TOPIC_ART[art]} width={180} height={160} />
            <strong>{title}</strong>{" "}
            <Chosen choice={choices[at]} others={others} />
          </button>
        ))}
      </div>
      <div className="l81-plans" role="group" aria-label={`Pilihan untuk ${own[active].title}`}>
        {HEADS}
        <div className="l81-row l81-mine" aria-live="polite">
          <Facts plan={own[active]} office="Kantormu" />
        </div>
        {others.map((plan, at) => {
          const { office, title, who, where, when, about } = plan;
          return (
            <button
              key={office}
              type="button"
              className="l81-row"
              aria-label={`Bergabung dengan ${office}: ${title}. ${who}, ${where}, ${when}, ${about}`}
              aria-pressed={choices[active] === at}
              onClick={() => choose(at)}
            >
              <Facts plan={plan} office={office} />
            </button>
          );
        })}
      </div>
      <button type="button" className="l81-button l81-alone" aria-pressed={choices[active] === "alone"} onClick={() => choose("alone")}>
        Jalan terus
      </button>
    </>
  );
}

function VisitView({ result }: { readonly result: VisitResult }) {
  const { kind, plan, joined } = result;
  return (
    <>
      <div className={`l81-visit ${kind === "together" ? "" : "l81-here"}`}>
        <Scene className="l81-scene l81-arrives" name={VISIT_NAMES[kind](plan)} width={640} height={325} />
      </div>
      <div className="l81-plans">
        {HEADS}
        <div className="l81-row l81-mine">
          <Facts plan={plan} office="Kantormu" />
        </div>
        {joined ? (
          <div className="l81-row">
            <Facts plan={joined} office={joined.office} />
          </div>
        ) : null}
      </div>
    </>
  );
}

/* ---------- Screen 2 ---------- */

const JOB_ART: Readonly<Record<Job, Picture>> = {
  send: picture("laptop-sending"),
  fix: picture("sheet-corrected"),
  print: picture("printer"),
  train: picture("teacher-with-blackboard"),
  ask: picture("asking-residents"),
  hand: picture("folder-handed-in"),
};

/** Tap it or drag it to a week. Once it has one, a tap takes it back. */
function JobTile({ job, week, onTap, onDrop, onHover }: {
  readonly job: Job;
  /** The position of its week; null on the desk. */
  readonly week: number | null;
  readonly onTap: () => void;
  readonly onDrop: (week: number | null) => void;
  readonly onHover: (week: number | null) => void;
}) {
  const dragged = useRef(false);
  const weekAt = (event: Event, info: PanInfo) =>
    dropTargetAt((event.target as Element).closest(".l81-stage")?.querySelectorAll("[data-target]"), info);
  return (
    <motion.button
      type="button"
      className="l81-tile"
      aria-label={week === null ? `Taruh: ${JOB_NAMES[job]}` : `Ambil kembali dari minggu ${week + 1}: ${JOB_NAMES[job]}`}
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
      onDrag={(event, info) => onHover(weekAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(weekAt(event, info));
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <Scene {...JOB_ART[job]} />
      <span>{JOB_NAMES[job]}</span>
    </motion.button>
  );
}

function PlanningScene({ desk, weeks, onChange }: {
  readonly desk: JobCase["desk"];
  readonly weeks: Weeks;
  readonly onChange: (weeks: Weeks) => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  const table = useRef<HTMLDivElement>(null);
  const tile = (job: Job, week: number | null) => (
    <JobTile
      key={job}
      job={job}
      week={week}
      onHover={setOver}
      onTap={() => {
        onChange(week === null ? placeJob(weeks, job, weeks.indexOf(null)) : takeJob(weeks, job));
        // The tile that had the focus is gone
        table.current?.focus({ preventScroll: true });
      }}
      onDrop={(target) => onChange(target === null ? takeJob(weeks, job) : placeJob(weeks, job, target))}
    />
  );
  return (
    <>
      <div className="l81-strip">
        <div className="l81-team">
          <Person name="analyst" />
          <Person name="announcer" />
        </div>
        <p>Survei jam senam. Petugasmu sudah siap.</p>
        <p className="l81-offer">Percetakan: “Diskon 30% sampai Jumat!”</p>
      </div>
      <div ref={table} className="l81-planning" role="group" aria-label="Enam minggu dan enam pekerjaan" tabIndex={-1}>
        <ol className="l81-weeks">
          {weeks.map((job, week) => (
            <li key={week} className={over === week ? "l81-over" : ""} data-target="">
              <span>Minggu {week + 1}</span>
              {job ? tile(job, week) : null}
            </li>
          ))}
        </ol>
        <ul className="l81-desk" aria-label="Pekerjaan yang belum dapat minggu">
          {desk.map((job) => (
            <li key={job}>{weeks.includes(job) ? null : tile(job, null)}</li>
          ))}
        </ul>
      </div>
    </>
  );
}

const TROUBLE_SCENES: Readonly<Record<Trouble, string>> = {
  noNote: "trouble-no-note",
  peanuts: "trouble-peanuts",
  oldScript: "trouble-old-script",
  late: "trouble-late",
  unread: "trouble-unread",
  emptyHands: "trouble-empty-hands",
  untrained: "trouble-untrained",
  emptyFolder: "trouble-empty-folder",
};

function weekName(jobs: readonly Job[], week: number, trouble: Trouble | null): string {
  if (trouble) return TROUBLE_SCENES[trouble];
  return week === jobs.length - 1 ? "week-all-done" : `week-${jobs[week]}`;
}

/** The weeks one after another; the last one shows where it stopped. */
function RunScene({ jobs, week, trouble, note }: {
  readonly jobs: readonly Job[];
  readonly week: number;
  /** Null while it runs, and when all went well. */
  readonly trouble: Trouble | null;
  readonly note: Note;
}) {
  const fixed = jobs.slice(0, week + 1).includes("fix") && trouble !== "noNote" && trouble !== "peanuts";
  return (
    <>
      <div className={`l81-visit ${trouble ? "l81-here" : ""}`}>
        <Scene key={week} className="l81-scene l81-week-scene" name={weekName(jobs, week, trouble)} width={640} height={325} />
      </div>
      <ol className="l81-run" aria-label="Enam minggu">
        {jobs.map((job, at) => (
          <li
            key={job}
            className={at > week ? "l81-ahead" : at === week ? (trouble ? "l81-stopped" : "l81-now") : ""}
            aria-current={at === week ? "step" : undefined}
          >
            <Scene {...JOB_ART[job]} />
            <span>{at + 1}</span>
            <span className="ila-sr-only">{JOB_NAMES[job]}</span>
          </li>
        ))}
      </ol>
      <div className="l81-form" role="group" aria-label="Kuesioner">
        <p>
          Nomor rekomendasi: <strong>{fixed ? note.number : "belum ada"}</strong>
        </p>
        <p>{fixed ? note.fresh : note.old}</p>
      </div>
    </>
  );
}

/* ---------- Screen 3 ---------- */

const ITEM_ART: Readonly<Record<ItemArt, Picture>> = {
  phone: picture("mobile-phone", 132, 112),
  coffee: picture("coffee-on-saucer"),
  counter: picture("faces-at-counter"),
  stage: picture("stage"),
  reports: picture("table-copies", 240, 180),
  crowd: picture("people-still-waiting", 240, 180),
  bed: picture("bed", 132, 112),
  wheel: picture("steering-wheel"),
  corn: picture("corn-cob"),
  tent: picture("party-tent"),
  map: picture("map-with-pin", 132, 112),
  ticket: picture("coupon", 132, 112),
  breakfast: picture("breakfast-plate"),
  tap: picture("dripping-tap"),
  bus: picture("yellow-school-bus", 180, 160),
  cake: picture("birthday-cake", 260, 180),
  lamp: picture("street-lamp-off", 228, 171),
  mountain: picture("mountain"),
};

/** Who in your office worked on each of the six plans. */
const TEAM: readonly PersonName[] = ["analyst", "announcer", "storekeeper", "treasurer", "driver", "resident"];

const MISHAP_ART: Readonly<Record<Mishap, Picture>> = {
  unannounced: picture("hen-on-field"),
  guessed: picture("white-die"),
  paperwork: picture("form-pile"),
  outdated: picture("old-table"),
  counting: picture("waiting-clock", 112, 112),
};

/** The officer behind the counter of BPS. */
const OFFICER: PersonName = "clerk";

const counterName = (mood: "glad" | "worried") => `bps-counter-${mood}`;

function ItemsScene({ items, decisions, onDecide }: {
  readonly items: readonly Item[];
  readonly decisions: Decisions;
  readonly onDecide: (decisions: Decisions) => void;
}) {
  return (
    <ul className="l81-items">
      {items.map(({ art, name, text }, at) => (
        <li key={name}>
          <Scene {...ITEM_ART[art]} />
          <p>
            <strong>{name}</strong> {text}
          </p>
          <div role="group" aria-label={name}>
            {ROUTES.map((route) => (
              <button
                key={route}
                type="button"
                className="l81-button"
                aria-pressed={decisions[at] === route}
                onClick={() => onDecide(decisions.map((one, i) => (i !== at ? one : one === route ? null : route)))}
              >
                {ROUTE_NAMES[route]}
              </button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The counter of BPS, with every plan that was sent there. What did not have to come lies on top. */
function CounterScene({ results }: { readonly results: readonly ItemResult[] }) {
  const sent = results.filter(({ yours }) => yours === "romantik");
  const needless = sent.filter(({ mishap }) => mishap !== null);
  const needed = sent.filter(({ mishap }) => mishap === null);
  const forms = (row: readonly ItemResult[], onTop: boolean) => (
    <ul className={onTop ? "l81-forms l81-forms--top" : "l81-forms"}>
      {row.map(({ item: { art, name } }, i) => (
        <li key={name} className="l81-arrives" style={{ animationDelay: `${150 + (onTop ? needed.length + i : i) * 130}ms` }}>
          <Scene {...ITEM_ART[art]} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="l81-counter" aria-hidden="true">
      <Scene name={counterName(needless.length > 0 || sent.length === 0 ? "worried" : "glad")} width={640} height={325} />
      <span className="l81-sign">BPS</span>
      {sent.length === 0 ? <Scene className="l81-hen l81-arrives" name="hen-on-field" width={132} height={132} /> : null}
      {forms(needed, false)}
      {forms(needless, true)}
    </div>
  );
}

function ItemsView({ results, wrong }: { readonly results: readonly ItemResult[]; readonly wrong: boolean }) {
  return (
    <>
      <div className={`l81-visit ${wrong ? "l81-here" : ""}`}>
        <CounterScene results={results} />
      </div>
      <ul className="l81-outcomes">
        {results.map(({ item: { art, name, fits, acts }, yours, mishap }, at) => (
          <li key={name} className={mishap ? "l81-outcome--wrong" : "l81-outcome--right"}>
            <div className="l81-pair">
              <Person name={mishap === "paperwork" ? OFFICER : TEAM[at]} mood={mishap ? "worried" : "glad"} />
              <Scene {...ITEM_ART[art]} />
              {mishap ? <Scene {...MISHAP_ART[mishap]} /> : null}
            </div>
            <div>
              <h2>{name}</h2>
              <p>{acts[yours]}</p>
              <dl>
                <dt>Pilihanmu</dt>
                <dd>{ROUTE_NAMES[yours]}</dd>
                {mishap ? (
                  <>
                    <dt>Yang pas</dt>
                    <dd>{ROUTE_NAMES[fits]}</dd>
                  </>
                ) : null}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- The Langkah ---------- */

/** How long a week takes, in milliseconds. */
const WEEK_PACE = 1100;

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly choices: Choices;
  readonly weeks: Weeks;
  /** The week that is shown while the plan runs. */
  readonly week: number;
  readonly decisions: Decisions;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  choices: NO_CHOICES,
  weeks: NO_WEEKS,
  week: 0,
  decisions: NO_DECISIONS,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_81_TOTAL_STEPS }, () => newWork(0));

/** What a screen shows after its answer; of the weeks only what the chosen order leads to. */
function laterPictures(step: number, { round, weeks }: Work): readonly string[] {
  if (step === 0) {
    const { own } = planCaseOf(round);
    const shared = own.find(({ twin }) => twin !== null)!;
    return [
      VISIT_NAMES.together(shared),
      ...own.map(VISIT_NAMES.stray),
      ...own.filter(({ door }) => door).map(VISIT_NAMES.twice),
    ].map(sceneSrc);
  }
  if (step === 1) {
    const jobs = weeks.filter((job) => job !== null);
    if (jobs.length < weeks.length) return [];
    const { last, trouble } = runWeeks(jobs);
    return Array.from({ length: last + 1 }, (_, week) => sceneSrc(weekName(jobs, week, week === last ? trouble : null)));
  }
  return [
    sceneSrc(counterName("glad")),
    sceneSrc(counterName("worried")),
    ...Object.values(MISHAP_ART).map(({ name }) => sceneSrc(name)),
    ...TEAM.flatMap((who) => [personSrc(who, "glad"), personSrc(who, "worried")]),
    personSrc(OFFICER, "worried"),
  ];
}

export function Langkah81({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-8-1", LESSON_81_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(8, 1)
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
  usePicturesReady(laterPictures(step, work));
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const changeAndLook = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // The weeks of the second screen run one after another, up to the first trouble
  const jobs = works[1].weeks.filter((job) => job !== null);
  const run = runWeeks(jobs);
  const running = step === 1 && works[1].sent && works[1].week < run.last;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setWorks((now) => now.map((one, i) => (i === 1 ? { ...one, week: one.week + 1 } : one))),
      WEEK_PACE
    );
    return () => clearInterval(timer);
  }, [running]);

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
  const judge = (outcome: Outcome | null, retryLabel: string, retry: Partial<Work>, right: IlaDockFeedback) => {
    if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = () => changeAndLook(retry);
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const current = planCaseOf(round);
    const { choices } = work;
    const chosen = choices.filter((one) => one !== null);
    instruction = {
      task: "Putuskan tiga rencana survei kantormu.",
      how: "Di bawahnya ada rencana kantor lain. Ketuk satu rencanamu, lalu pilih: jalan terus, atau bergabung dengan satu kantor lain.",
    };
    if (sent) {
      const result = visitResult(current, chosen);
      hint = {
        explain: "Bandingkan empat kolomnya dengan baris kantormu, jangan judulnya. Kata di “Soal apa” boleh beda, asal maksudnya sama. Kalau satu kolom saja tidak cocok, jawabannya tidak bisa kamu pakai.",
        ask: "Untuk rencana ini, adakah kantor yang keempat kolomnya cocok?",
      };
      judge(result.kind === "together" ? null : result, "Putuskan yang lain", newWork(round + 1), {
        kind: "right",
        label: result.label,
        whyText: result.why,
        term: { lead: "Tujuan, orang, tempat, dan waktunya sama. Itu namanya", name: "Duplikasi" },
      });
      screen = (
        <section className="ila-card l81-stage" aria-label="Yang terjadi dengan rencanamu">
          <VisitView result={result} />
        </section>
      );
    } else {
      primaryLabel = "Jalankan ketiganya";
      primaryDisabled = chosen.length < choices.length;
      screen = (
        <section className="ila-card l81-stage" aria-label="Tiga rencanamu dan lima rencana kantor lain">
          <PlansScene key={round} current={current} choices={choices} onChoose={(next) => change({ choices: next })} />
        </section>
      );
    }
  } else if (step === 1) {
    const { desk, note } = jobCaseOf(round);
    const { weeks, week } = work;
    instruction = {
      task: "Atur enam pekerjaan untuk enam minggu.",
      how: "Ketuk satu pekerjaan, atau geser ke minggunya. Yang sudah ditaruh boleh diambil lagi.",
    };
    if (sent) {
      if (running) {
        primaryLabel = "Sedang berjalan";
        primaryDisabled = true;
      } else {
        // The order stays, because the learner repairs their own plan; the desk and the note of BPS are new
        hint = {
          explain: "Kebanyakan pekerjaan butuh hasil dari pekerjaan lain. BPS juga bisa mengubah pertanyaanmu, dan semua yang sudah memakai pertanyaan lama jadi sia-sia. Telusuri lagi dari “Minggu 1”.",
          ask: "Untuk tiap pekerjaan, apa yang harus sudah selesai lebih dulu?",
        };
        judge(runOutcome(run, note), "Atur ulang", { round: round + 1, week: 0, sent: false }, {
          kind: "right",
          label: "300 kuesioner terpakai semua.",
          whyText: "Catatan BPS datang sebelum ada yang dicetak, dan nomor rekomendasinya ada di setiap kuesioner.",
          term: {
            lead: "Lewat aplikasi ini BPS memeriksa rancangan sebelum dijalankan. Namanya",
            name: "ROMANTIK",
            note: "Singkatan dari Rekomendasi Kegiatan Statistik.",
          },
        });
      }
      screen = (
        <section className="ila-card l81-stage" aria-label="Rencanamu berjalan">
          <RunScene jobs={jobs} week={week} trouble={running ? null : run.trouble} note={note} />
        </section>
      );
    } else {
      primaryLabel = "Jalankan";
      primaryDisabled = jobs.length < weeks.length;
      screen = (
        <section className="ila-card l81-stage" aria-label="Enam pekerjaan">
          <PlanningScene desk={desk} weeks={weeks} onChange={(next) => change({ weeks: next })} />
        </section>
      );
    }
  } else {
    const items = itemCaseOf(round);
    const { decisions } = work;
    const decided = decisions.filter((one) => one !== null);
    if (!sent) {
      instruction = {
        task: "Putuskan enam rencana di mejamu.",
        how: "Pilih satu jalan untuk tiap rencana. Keenamnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keenamnya";
      primaryDisabled = decided.length < decisions.length;
      screen = (
        <section className="ila-card l81-stage" aria-label="Enam rencana">
          <ItemsScene key={round} items={items} decisions={decisions} onDecide={(next) => change({ decisions: next })} />
        </section>
      );
    } else {
      const results = itemResults(items, decided);
      const outcome = itemsOutcome(results);
      if (outcome) {
        hint = {
          explain: "Nama rencana bisa menipu, jadi baca kalimatnya. Angka yang sudah terbit tidak perlu dicari lagi. Yang diperiksa BPS itu survei: menanyai sebagian orang untuk tahu keadaan semuanya.",
          ask: "Sudah terbitkah angkanya, dan kalau belum, apakah rencana ini survei?",
        };
        feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
        primaryLabel = "Putuskan yang lain";
        onPrimary = () => changeAndLook(newWork(round + 1));
      } else {
        feedback = {
          kind: "right",
          label: "Di meja BPS cuma ada yang perlu dibaca BPS.",
          whyText: "Yang kamu ajukan itu survei: menanyai sebagian orang untuk tahu keadaan semuanya. Itu perlu rekomendasi, juga kalau hasilnya cuma untuk kantormu. Merekap laporan yang sudah masuk (Kompromin) tidak perlu.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = (
        <section className="ila-card l81-stage" aria-label="Yang terjadi dengan enam rencana">
          <ItemsView results={results} wrong={outcome !== null} />
        </section>
      );
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="8.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_81_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan keenam rencanamu."}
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
