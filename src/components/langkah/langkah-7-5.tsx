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
  LESSON_75_TOTAL_STEPS,
  NOTHING_JUDGED,
  NOTHING_PICKED,
  NOTHING_SORTED,
  PILES,
  PILE_NAMES,
  VERDICTS,
  VERDICT_NAMES,
  contestCaseOf,
  contestMissed,
  contestResults,
  formCaseOf,
  newsCaseOf,
  newsResult,
  sortingResult,
  type ActArt,
  type Form,
  type FormCase,
  type Guess,
  type NewsCase,
  type NewsResult,
  type OfficeScene,
  type Picks,
  type Pile,
  type Place,
  type ProtestResult,
  type Protester,
  type Sorting,
  type SortingResult,
  type Verdicts,
} from "@/domain/learning/kelas-7-5";
import { CARD } from "./cards/card-7-5";
import "./langkah-7-5.css";

/* ---------- Screen 1 ---------- */

/** Who wrote the forms, in their order. */
const WRITERS: readonly PersonName[] = [
  "resident", "analyst", "grandmother", "driver", "announcer", "farmer", "treasurer", "grandfather", "cleaner", "barber",
];

/** The face on a form. */
function Face({ seed, happy }: { readonly seed: number; readonly happy: boolean }) {
  return <Person className="l75-face" name={WRITERS[seed]} mood={happy ? "glad" : "worried"} />;
}

const officeName = ({ open, queue }: Pick<OfficeScene, "open" | "queue">) => `counters-${open}-queue-${queue}`;

/** The office after the percentage hangs on the wall: which counters are open, and who still waits. */
function Office({ scene }: { readonly scene: OfficeScene }) {
  return (
    <div className="l75-scene">
      <Scene className="l75-arrives" name={officeName(scene)} width={680} height={348} />
      <span className="l75-percent" aria-hidden="true">
        {scene.percent === null ? "?" : `${scene.percent}%`}
      </span>
    </div>
  );
}

function FormPaper({ at, form, onHover, onDrop }: {
  readonly at: number;
  readonly form: Form;
  readonly onHover: (pile: number | null) => void;
  readonly onDrop: (pile: number | null) => void;
}) {
  const pileAt = (event: Event, info: PanInfo) =>
    dropTargetAt((event.target as Element).closest(".l75-stage")?.querySelectorAll("[data-target]"), info);
  return (
    <motion.div
      className="l75-paper"
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 0.8, zIndex: 20 }}
      onDrag={(event, info) => onHover(pileAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(pileAt(event, info));
      }}
    >
      <Face seed={at} happy={form.happy} />
      <p>
        <span className="ila-sr-only">{form.happy ? "Puas." : "Kecewa."} </span>
        {form.text}
      </p>
      {form.note ? <p className="l75-note">{form.note}</p> : null}
    </motion.div>
  );
}

function FormScene({
  current,
  sorting,
  taken,
  result,
  onChange,
}: {
  readonly current: FormCase;
  readonly sorting: Sorting;
  /** The form that was taken back from a pile; it lies in front. */
  readonly taken: number | null;
  readonly result: SortingResult | null;
  readonly onChange: (sorting: Sorting, taken: number | null) => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  const desk = useRef<HTMLDivElement>(null);
  const front = taken ?? sorting.indexOf(null);
  const put = (at: number, pile: Pile | null) => onChange(sorting.map((one, i) => (i === at ? pile : one)), pile === null ? at : null);
  return (
    <>
      {result ? (
        <div className={result.right ? "" : "l75-here"}>
          <Office scene={result.scene} />
        </div>
      ) : null}
      <p className="l75-rule">{current.rule}</p>
      {result ? null : (
        <div ref={desk} className="l75-desk" role="group" aria-label="Formulir di mejamu" aria-live="polite" tabIndex={-1}>
          {front < 0 ? (
            <p className="l75-desk-empty">Semua formulir sudah dipilah. Ketuk satu wajah untuk mengambilnya lagi.</p>
          ) : (
            <FormPaper
              key={front}
              at={front}
              form={current.forms[front]}
              onHover={setOver}
              onDrop={(target) => {
                if (target !== null) put(front, PILES[target]);
              }}
            />
          )}
        </div>
      )}
      <div className="l75-piles">
        {PILES.map((pile, target) => (
          <div
            key={pile}
            role="group"
            aria-label={`Tumpukan ${PILE_NAMES[pile]}`}
            className={`l75-pile ${over === target ? "l75-pile--over" : ""}`}
            data-target
          >
            <button type="button" className="l75-put" disabled={result !== null || front < 0} onClick={() => put(front, pile)}>
              {PILE_NAMES[pile]}
            </button>
            <div>
              {current.forms.map(({ text, happy }, at) =>
                sorting[at] === pile ? (
                  <button
                    key={text}
                    type="button"
                    className="l75-mini"
                    aria-label={`Ambil lagi, ${happy ? "puas" : "kecewa"}: ${text}`}
                    disabled={result !== null}
                    onClick={() => {
                      put(at, null);
                      desk.current?.focus();
                    }}
                  >
                    <Face seed={at} happy={happy} />
                  </button>
                ) : null
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- Screen 2 ---------- */

/** What the office bought or missed because of a cause that nobody has data for. */
const GUESS_ART: Readonly<Record<Guess, string>> = {
  rain: "dry-umbrellas",
  bored: "dinosaur-statue",
  price: "leaf-pile",
  promo: "many-banners",
  sun: "sunglasses-carton",
  hidden: "sign-question",
};

const outingName = (place: Place, closed: boolean) => `outing-${place}-${closed ? "closed" : "open"}`;

function NewsScene({ current, result }: { readonly current: NewsCase; readonly result: NewsResult }) {
  const floats = result.leans.includes("sunny");
  const closed = result.leans.includes("dark");
  return (
    <div className="l75-scene">
      <Scene name={outingName(current.place, closed)} width={680} height={348} />
      {/* After dark news alone he went home with the others */}
      {closed && !floats ? null : (
        <Scene
          className={`l75-seller ${floats ? "l75-rises" : ""}`}
          name={floats ? "balloon-seller-lifted" : "balloon-seller"}
          width={250}
          height={336}
        />
      )}
      {result.guess ? <Scene className="l75-guess l75-arrives" name={GUESS_ART[result.guess]} width={180} height={180} /> : null}
    </div>
  );
}

const PART_NAMES = ["Jumlah pengunjung", "Naik atau turun", "Sebabnya"];

function NewsDesk({
  current,
  picks,
  result,
  onChange,
}: {
  readonly current: NewsCase;
  readonly picks: Picks;
  readonly result: NewsResult | null;
  readonly onChange: (picks: Picks) => void;
}) {
  const { place, name, last, now, known, plea, parts } = current;
  return (
    <>
      {result ? (
        <div className={result.right ? "" : "l75-here"}>
          <NewsScene current={current} result={result} />
        </div>
      ) : null}
      <div className="l75-strip">
        <Scene className="l75-place" name={`place-${place}`} width={160} height={144} />
        <p className="l75-data">
          {name}. Bulan lalu <strong>{last}</strong> pengunjung, bulan ini <strong>{now}</strong>. {known}
        </p>
      </div>
      {result ? (
        <p className="l75-news">{parts.map((options, part) => options[picks[part] ?? 0].text).join(" ")}</p>
      ) : (
        <>
          <div className="l75-strip l75-strip--says">
            <Person name="clerk" />
            <p>
              <span className="ila-sr-only">Rekan seruanganmu: </span>“{plea}”
            </p>
          </div>
          <div className="l75-parts">
            {parts.map((options, part) => (
              <div key={PART_NAMES[part]} role="group" aria-label={PART_NAMES[part]}>
                {options.map(({ text }, at) => (
                  <button
                    key={text}
                    type="button"
                    className="l75-button"
                    aria-pressed={picks[part] === at}
                    onClick={() => onChange(picks.map((one, i) => (i !== part ? one : one === at ? null : at)))}
                  >
                    {text}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ---------- Screen 3 ---------- */

const FACES: Readonly<Record<string, PersonName>> = {
  "Paman Can": "driver",
  "Pak Jon": "farmer",
  Dila: "girl-white-scarf",
  "Uni Lis": "resident",
  "Pak Darman": "head",
  "Nek Upik": "grandmother",
  "Mak Itam": "cleaner",
  Riko: "analyst",
  "Bang Ucok": "barber",
  "Bu Sari": "office-head",
  Cici: "girl-bun",
  "Pak Tono": "gatekeeper",
  "Kak Vina": "announcer",
  Rendi: "supporter-blue",
  "Pak Burhan": "grandfather",
  "Tante Yuli": "treasurer",
};

/** What happens beside somebody after the verdict. */
const ACT_ART: Readonly<Record<ActArt, string>> = {
  fish: "fish-in-bucket",
  cup: "trophy",
  board: "board-checked",
  copies: "three-same-fish",
  night: "queue-at-night",
  guess: "ruler-question",
  lost: "trophy-wrong-fish",
  bones: "fish-bones",
  bucket: "bucket-winner",
};

function ContestScene({
  people,
  verdicts,
  onChange,
}: {
  readonly people: readonly Protester[];
  readonly verdicts: Verdicts;
  readonly onChange: (verdicts: Verdicts) => void;
}) {
  return (
    <>
      <div className="l75-strip">
        <Scene className="l75-place" name="fish-on-ruler" width={200} height={140} />
        <p>Kantormu juri lomba ikan terpanjang. “Ubah” berarti isi papannya langsung diganti.</p>
      </div>
      <ul className="l75-people">
        {people.map(({ name, who, says }, i) => (
          <li key={name}>
            <Person name={FACES[name]} />
            <p>
              <strong>
                {name}, {who}
              </strong>
              “{says}”
            </p>
            <div role="group" aria-label={`Protes ${name}`}>
              {VERDICTS.map((one) => (
                <button
                  key={one}
                  type="button"
                  className="l75-button"
                  aria-pressed={verdicts[i] === one}
                  onClick={() => onChange(verdicts.map((now, j) => (j !== i ? now : now === one ? null : one)))}
                >
                  {VERDICT_NAMES[one]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ContestResults({ results }: { readonly results: readonly ProtestResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan empat protes">
      <ul className="l75-outcomes">
        {results.map(({ name, right, act, yours, fits }) => (
          <li key={name} className={right ? "l75-outcome--right" : "l75-outcome--wrong"}>
            <div className="l75-pair">
              <Person name={FACES[name]} mood={right ? "glad" : "worried"} />
              <Scene name={ACT_ART[act.art]} width={132} height={132} />
            </div>
            <div>
              <h2>{name}</h2>
              <p>{act.text}</p>
              {right ? null : (
                <dl>
                  <dt>Pilihanmu</dt>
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
  readonly sorting: Sorting;
  readonly taken: number | null;
  readonly picks: Picks;
  readonly verdicts: Verdicts;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  sorting: NOTHING_SORTED,
  taken: null,
  picks: NOTHING_PICKED,
  verdicts: NOTHING_JUDGED,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_75_TOTAL_STEPS }, () => newWork(0));

/** The ways an office can look after screen 1. */
const OFFICES = [[1, 9], [2, 6], [2, 2], [3, 3], [5, 2]] as const;

/** What a screen shows after its answer. */
function laterPictures(step: number, round: number): readonly string[] {
  if (step === 0) return OFFICES.map(([open, queue]) => sceneSrc(officeName({ open, queue })));
  if (step === 1) {
    const { place, parts } = newsCaseOf(round);
    const guesses = parts[2].flatMap(({ off }) => (off === undefined ? [] : [GUESS_ART[off as Guess]]));
    return [outingName(place, false), outingName(place, true), "balloon-seller", "balloon-seller-lifted", ...guesses].map(sceneSrc);
  }
  return contestCaseOf(round).flatMap(({ name, acts }) => [
    personSrc(FACES[name], "glad"),
    personSrc(FACES[name], "worried"),
    ...VERDICTS.map((verdict) => sceneSrc(ACT_ART[acts[verdict].art])),
  ]);
}

export function Langkah75({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-5", LESSON_75_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 5)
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

  /** The result card and the button after sending, on the first two screens. */
  const judge = ({ right, label, why }: SortingResult | NewsResult, retryLabel: string, term?: IlaDockFeedback["term"]) => {
    feedback = { kind: right ? "right" : "wrong", label, whyText: why, term: right ? term : undefined };
    primaryLabel = right ? "Lanjut" : retryLabel;
    onPrimary = right ? () => setStep(step + 1) : nextRound;
  };

  if (step === 0) {
    const current = formCaseOf(round);
    const { sorting, taken } = work;
    const result = sent ? sortingResult(current, sorting) : null;
    instruction = {
      task: "Berapa persen warga yang puas?",
      how: "Pilah sepuluh formulir dari loket: dihitung, atau disisihkan. Aturannya ada di dinding, dan rekanmu sudah menempel catatan kecil.",
    };
    if (result) {
      hint = {
        explain: "Dari tiap formulir, cari satu hal saja: apakah penulisnya cocok dengan aturan “Yang dihitung”. Wajahnya dan catatan kecil dari rekanmu tidak mengubah itu.",
        ask: "Kalau wajah puas dan kecewanya ditukar, apakah pilihanmu tetap sama?",
      };
      judge(result, "Pilah formulir lain");
    } else {
      primaryLabel = "Pasang hasilnya";
      primaryDisabled = sorting.includes(null);
    }
    screen = (
      <section className="ila-card l75-stage" aria-label="Formulir dari loket">
        <FormScene
          key={round}
          current={current}
          sorting={sorting}
          taken={taken}
          result={result}
          onChange={(next, front) => change({ sorting: next, taken: front })}
        />
      </section>
    );
  } else if (step === 1) {
    const current = newsCaseOf(round);
    const { picks } = work;
    const result = sent ? newsResult(current, picks) : null;
    instruction = {
      task: "Susun kabar untuk warga.",
      how: "Pilih satu kalimat dari tiap kelompok, lalu terbitkan. Para pedagang juga membaca kabarmu.",
    };
    if (result) {
      hint = {
        explain: "Di samping gambar tempatnya tertulis semua yang diketahui: dua angka, dan mungkin juga sebabnya. Dugaan belum sama dengan sebab yang tercatat. Permintaan rekanmu tidak menambah data.",
        ask: "Tulisan mana di sana yang membuktikan kalimat pilihanmu?",
      };
      judge(result, "Tulis kabar lain", {
        lead: "Menunjukkan keadaan yang sebenarnya, bukan pendapat pribadi, disebut",
        name: "Objektivitas",
      });
    } else {
      primaryLabel = "Terbitkan";
      primaryDisabled = picks.includes(null);
    }
    screen = (
      <section className="ila-card l75-stage" aria-label="Kabar untuk warga">
        <NewsDesk key={round} current={current} picks={picks} result={result} onChange={(next) => change({ picks: next })} />
      </section>
    );
  } else {
    const people = contestCaseOf(round);
    const { verdicts } = work;
    if (!sent) {
      instruction = {
        task: "Ubah, tetap, atau ukur ulang?",
        how: "Empat orang protes soal papan lomba. Pilih satu untuk tiap orang, lalu kirim keempatnya sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = verdicts.includes(null);
      screen = (
        <section className="ila-card l75-stage" aria-label="Empat protes di lomba ikan">
          <ContestScene key={round} people={people} verdicts={verdicts} onChange={(next) => change({ verdicts: next })} />
        </section>
      );
    } else {
      const results = contestResults(people, verdicts);
      const missed = contestMissed(results);
      if (missed) {
        hint = {
          explain: "Kenal, kasihan, atau takut pada orangnya bukan alasan. Ada bukti yang sudah memuat isi papan yang benar, ada yang hanya menunjukkan cara mengukurnya keliru.",
          ask: "Apa buktinya, dan apakah isi yang benar sudah tertulis di sana?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Nilai lomba lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Papannya cocok dengan ikannya, dan lombanya selesai sore itu.",
          whyText: "Diminta bukan alasan. Bukti adalah alasan, siapa pun yang membawanya.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <ContestResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.5"
      resultCard
      currentStep={step}
      totalSteps={LESSON_75_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi di lomba itu."}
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
