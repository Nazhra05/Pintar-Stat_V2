"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { Scene, sceneSrc } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { writeNumber } from "@/domain/learning/calculator";
import {
  CHOICE_NAMES,
  DAYS,
  LESSON_71_TOTAL_STEPS,
  MOST_CALLS,
  NOTHING_CHOSEN,
  bootsCaseOf,
  bootsOutcome,
  figureCaseOf,
  figureResults,
  figuresOutcome,
  pairsIn,
  penCaseOf,
  penOutcome,
  writeFigure,
  type BootsCase,
  type Choice,
  type Choices,
  type Figure,
  type FigureResult,
  type Outcome,
  type Pen,
  type PenCase,
  type PenState,
  type Topic,
} from "@/domain/learning/kelas-7-1";
import { CARD } from "./cards/card-7-1";
import "./langkah-7-1.css";

function Strip({ art, children }: { readonly art: ReactNode; readonly children: ReactNode }) {
  return (
    <div className="l71-strip">
      <div className="l71-strip-art">{art}</div>
      <p>{children}</p>
    </div>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

const PHONE = <Scene name="mobile-phone" width={132} height={112} />;

/* ---------- Screen 1 ---------- */

/** Rows of a pile, from the ground up: 200 pairs make a mountain, a single pair does not. */
const pileRows = (pairs: number) => Math.min(MOST_ROWS, 1 + Math.floor(Math.log2(pairs) * 0.8));

/** Where the farmers stand on a field of 180 by 130, the last one in front. */
const FARMER_PLACES = [[34, 94], [66, 84], [98, 88], [132, 94], [50, 120], [84, 124], [116, 120]] as const;
const FARMERS = 5;
const MOST_ROWS = 7;

const farmerName = (seed: number, booted: boolean) => `rice-farmer-${seed % FARMERS}-${booted ? "boots" : "barefoot"}`;

const FIELD_PICTURES = [
  "rice-field",
  ...times(MOST_ROWS).map((i) => `boots-pile-${i + 1}`),
  ...times(FARMERS).flatMap((i) => [farmerName(i, true), farmerName(i, false)]),
].map(sceneSrc);

/** The rice field of one kecamatan, after the boots have come. */
function Field({ seed, extra, sent }: { readonly seed: number; readonly extra: number; readonly sent: number }) {
  const barefoot = Math.min(-extra, 2 + Math.floor(Math.log2(Math.max(1, -extra))));
  // The first two have boots, as long as any came
  const farmers = extra < 0 ? Math.min(FARMER_PLACES.length, barefoot + (sent > 0 ? 2 : 0)) : 4;
  const places = extra > 0 ? ([[22, 104], [48, 126]] as const) : FARMER_PLACES.slice(0, farmers);
  return (
    <div className="l71-layers l71-field">
      <Scene name="rice-field" width={480} height={347} />
      {extra > 0 ? <Scene name={`boots-pile-${pileRows(extra)}`} width={480} height={347} className="l71-arrives" /> : null}
      {places.map(([x, y], i) => (
        <span key={x} className="l71-farmer" style={{ left: `${(x / 180) * 100}%`, bottom: `${(1 - y / 130) * 100}%` }}>
          <Scene name={farmerName(seed + i, extra >= 0 || (sent > 0 && i < 2))} width={128} height={192} />
        </span>
      ))}
    </div>
  );
}

function fieldCaption(extra: number): string {
  if (extra === 0) return "semua bersepatu";
  return extra > 0 ? `${writeNumber(extra)} pasang menganggur` : `${-extra} tanpa sepatu`;
}

const CALLS_LEFT = ["Waktumu habis untuk menelepon.", "Waktumu cukup untuk satu telepon lagi.", "Waktumu cukup untuk dua telepon."];

function BootsScene({
  current,
  amounts,
  called,
  sent,
  onAmount,
  onCall,
}: {
  readonly current: BootsCase;
  readonly amounts: readonly string[];
  readonly called: readonly number[];
  readonly sent: boolean;
  readonly onAmount: (row: number, amount: string) => void;
  readonly onCall: (row: number) => void;
}) {
  const left = MOST_CALLS - called.length;
  return (
    <>
      {sent ? (
        <div className="l71-fields" aria-live="polite">
          {current.map(({ place, truth }, row) => {
            const pairs = pairsIn(amounts[row]) ?? 0;
            return (
              <figure key={place} className={pairs === truth ? "" : "l71-here"}>
                <Field seed={row * 3} extra={pairs - truth} sent={pairs} />
                <figcaption>
                  <strong>{place}</strong> {fieldCaption(pairs - truth)}
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <Strip
          art={
            <>
              <Scene name="donated-rain-boots" width={96} height={96} />
              {times(MOST_CALLS).map((i) => (
                <span key={i} className={i < left ? "" : "l71-used"}>
                  {PHONE}
                </span>
              ))}
            </>
          }
        >
          Ini jumlah petani. Tiap petani dapat satu pasang sepatu bot. {CALLS_LEFT[left]}
        </Strip>
      )}
      <table className="l71-table">
        <thead>
          <tr>
            <th scope="col">Kecamatan</th>
            <th scope="col">Tahun lalu</th>
            <th scope="col">Tahun ini</th>
            <th scope="col">Telepon</th>
          </tr>
        </thead>
        {current.map(({ place, last, said }, row) => (
          <tbody key={place} aria-live="polite">
            <tr>
              <th scope="row">{place}</th>
              <td>{last}</td>
              <td>
                <AmountInput
                  name={`Tahun ini di ${place}`}
                  className="l71-amount"
                  value={amounts[row]}
                  locked={sent}
                  onChange={(amount) => onAmount(row, amount)}
                />
              </td>
              <td>
                <button
                  type="button"
                  className="l71-button l71-call"
                  aria-label={`Telepon penyuluh di ${place}`}
                  disabled={sent || left === 0 || called.includes(row)}
                  onClick={() => onCall(row)}
                >
                  {PHONE}
                </button>
              </td>
            </tr>
            {called.includes(row) ? (
              <tr className="l71-said">
                <td colSpan={4}>Penyuluhnya: “{said}”</td>
              </tr>
            ) : null}
          </tbody>
        ))}
      </table>
    </>
  );
}

/* ---------- Screen 2 ---------- */

const SHED: Readonly<Record<PenState, string>> = { away: "goat-shed-empty", sick: "goat-shed-sick", well: "goat-shed-milk" };
const VISIT_PICTURES = [...Object.values(SHED), "goat-shed-no-milk", "goats-in-garden", "waiting-for-milk"].map(sceneSrc);

/** What the visitor sees: the pen at the left, and at the right where its goats or its milk should be. */
function Visit({ state, dry }: { readonly state: PenState; readonly dry: boolean }) {
  return (
    <div className="l71-layers l71-visit">
      <Scene name={state === "well" && dry ? "goat-shed-no-milk" : SHED[state]} width={880} height={447} />
      <Scene name={state === "away" ? "goats-in-garden" : "waiting-for-milk"} width={880} height={447} className="l71-arrives" />
    </div>
  );
}

function PenCard({
  pen,
  chosen,
  locked,
  onChoose,
}: {
  readonly pen: Pen;
  readonly chosen: boolean;
  readonly locked: boolean;
  readonly onChoose: () => void;
}) {
  const { name, milk, note } = pen;
  const spoken = milk.map((liters, i) => `${DAYS[i]} ${liters}`).join(", ");
  return (
    <button
      type="button"
      className="l71-button l71-pen"
      aria-label={`${name}. ${spoken}.${note ? ` ${note}` : ""}`}
      aria-pressed={chosen}
      disabled={locked}
      onClick={onChoose}
    >
      <strong>{name}</strong>
      <span className="l71-days">
        {milk.map((liters, i) => (
          <span key={DAYS[i]}>
            <small>{DAYS[i].slice(0, 3)}</small>
            {liters}
          </span>
        ))}
      </span>
      {note ? <span className="l71-pen-note">{note}</span> : null}
    </button>
  );
}

function PenScene({
  current,
  visited,
  outcome,
  sent,
  onChoose,
}: {
  readonly current: PenCase;
  readonly visited: number | null;
  readonly outcome: Outcome | null;
  readonly sent: boolean;
  readonly onChoose: (at: number | null) => void;
}) {
  return (
    <>
      {sent && visited !== null ? (
        <div className={outcome ? "l71-here" : ""}>
          <Visit state={current.pens[visited].state} dry={current.pens[visited].milk.at(-1) === 0} />
        </div>
      ) : (
        <Strip art={<Scene name="goat" width={180} height={144} />}>
          Catatan susu lima kandang selama seminggu, dalam liter. Kamu cuma sempat mengunjungi satu.
        </Strip>
      )}
      <div className="l71-pens" role="group" aria-label="Lima kandang">
        {current.pens.map((pen, at) => (
          <PenCard
            key={pen.name}
            pen={pen}
            chosen={visited === at}
            locked={sent}
            onChoose={() => onChoose(visited === at ? null : at)}
          />
        ))}
      </div>
    </>
  );
}

/* ---------- Screen 3 ---------- */

interface Picture {
  readonly name: string;
  readonly width: number;
  readonly height: number;
}
const small = (name: string): Picture => ({ name, width: 184, height: 144 });

/** What a figure is about. */
const TOPIC_ART: Readonly<Record<Topic, Picture>> = {
  landslide: small("landslide"),
  road: { name: "road", width: 224, height: 168 },
  birth: { name: "baby-glad", width: 168, height: 200 },
  water: small("water-tap"),
  coffee: small("coffee-cup"),
  teacher: small("teacher-at-board"),
  library: { name: "books-left-over", width: 240, height: 180 },
  tourist: { name: "spring", width: 128, height: 112 },
  cow: { name: "cow-white", width: 96, height: 72 },
};

/** What came of sending an odd figure without asking. */
const MISHAP_ART: Readonly<Record<Topic, Picture>> = {
  landslide: small("excavator"),
  road: small("asphalt-truck"),
  birth: { name: "babies-waiting", width: 216, height: 144 },
  water: small("bucket-dripping"),
  coffee: { name: "flatbed-20-4", width: 360, height: 240 },
  teacher: { name: "school-bus", width: 200, height: 140 },
  library: { name: "three-share-book", width: 216, height: 144 },
  tourist: small("visitor-asking"),
  cow: small("cows-little-grass"),
};

/** A telephone that nobody wants to hear any more. */
const OFF_THE_HOOK = small("telephone-off-hook");

const RESULT_PICTURES = [...Object.values(MISHAP_ART), OFF_THE_HOOK].map(({ name }) => sceneSrc(name));

function FigureScene({
  figures,
  choices,
  onChoose,
}: {
  readonly figures: readonly Figure[];
  readonly choices: Choices;
  readonly onChoose: (at: number, choice: Choice | null) => void;
}) {
  return (
    <div className="l71-figures">
      {figures.map((figure, at) => (
        <div key={figure.name} role="group" aria-label={figure.name}>
          <Scene {...TOPIC_ART[figure.topic]} />
          <div>
            <h2>{figure.name}</h2>
            <p>
              Tahun lalu <strong>{writeFigure(figure, figure.last)}</strong>, tahun ini <strong>{writeFigure(figure, figure.now)}</strong>
            </p>
            {figure.note ? <p className="l71-figure-note">{figure.note}</p> : null}
          </div>
          <div className="l71-choices">
            {(["send", "ask"] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                className="l71-button"
                aria-pressed={choices[at] === choice}
                onClick={() => onChoose(at, choices[at] === choice ? null : choice)}
              >
                {CHOICE_NAMES[choice]}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function FigureResults({ results }: { readonly results: readonly FigureResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan enam angka">
      <ul className="l71-outcomes">
        {results.map(({ figure, yours, fits, act }) => {
          const right = yours === fits;
          return (
            <li key={figure.name} className={right ? "l71-outcome--right" : "l71-outcome--wrong"}>
              <div className="l71-outcome-art">
                <Scene {...TOPIC_ART[figure.topic]} />
                {right ? null : (
                  <Scene
                    {...(yours === "send" ? MISHAP_ART[figure.topic] : OFF_THE_HOOK)}
                    className={yours === "send" && figure.topic === "road" ? "l71-leaves" : undefined}
                  />
                )}
              </div>
              <div>
                <h2>
                  {figure.name}, {writeFigure(figure, figure.now)}
                </h2>
                <p>{act}</p>
                {right ? null : (
                  <dl>
                    <dt>Pilihanmu</dt>
                    <dd>{CHOICE_NAMES[yours]}</dd>
                    <dt>Yang pas</dt>
                    <dd>{CHOICE_NAMES[fits]}</dd>
                  </dl>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly amounts: readonly string[];
  readonly called: readonly number[];
  readonly visited: number | null;
  readonly choices: Choices;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  amounts: bootsCaseOf(round).map(({ now }) => String(now)),
  called: [],
  visited: null,
  choices: NOTHING_CHOSEN,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_71_TOTAL_STEPS }, () => newWork(0));

export function Langkah71({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-7-1", LESSON_71_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(7, 1)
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
  usePicturesReady([FIELD_PICTURES, VISIT_PICTURES, RESULT_PICTURES][step]);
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
    const current = bootsCaseOf(round);
    const { amounts, called } = work;
    const pairs = amounts.map(pairsIn).filter((one) => one !== null);
    instruction = {
      task: "Pesan sepatu bot untuk para petani.",
      how: "Angka tahun ini yang dipesan, dan boleh kamu ubah. Kamu juga boleh menelepon penyuluh di sana.",
    };
    if (sent) {
      hint = {
        explain: "Bandingkan tahun ini dengan tahun lalu di tiap baris. Angka yang berubah jauh bisa keliru, bisa juga benar, jadi jangan ditebak. Ketuk gambar telepon di baris itu, lalu pakai angka dari penyuluhnya.",
        ask: "Baris mana saja yang berubah jauh?",
      };
      judge(bootsOutcome(current, pairs), "Buat pesanan lain", {
        kind: "right",
        label: "Semua petani turun ke sawah dengan sepatu bot.",
        whyText: "Ada dua angka yang janggal, tapi cuma satu yang keliru. Yang tahu hanya orang di sana.",
        term: { lead: "Seberapa dekat angkamu dengan keadaan yang sebenarnya, itu namanya", name: "Akurasi" },
      });
    } else {
      primaryLabel = "Kirim pesanan";
      primaryDisabled = pairs.length < current.length;
    }
    screen = (
      <section className="ila-card l71-stage" aria-label="Pesanan sepatu bot">
        <BootsScene
          key={round}
          current={current}
          amounts={amounts}
          called={called}
          sent={sent}
          onAmount={(row, amount) => change({ amounts: amounts.map((one, i) => (i === row ? amount : one)) })}
          onCall={(row) => change({ called: [...called, row] })}
        />
      </section>
    );
  } else if (step === 1) {
    const current = penCaseOf(round);
    const { visited } = work;
    const outcome = sent && visited !== null ? penOutcome(current, visited) : null;
    instruction = {
      task: "Kunjungi satu kandang kambing.",
      how: "Baca catatan susunya, lalu pilih kandang yang perlu kamu lihat sendiri.",
    };
    if (sent) {
      hint = {
        explain: "Kalau susunya benar-benar ditakar, angkanya biasanya naik turun sendiri tiap hari. Angka aneh boleh dilewati kalau tulisan di bawahnya menjelaskan sebabnya.",
        ask: "Angka kandang mana yang tampak seperti ditulis tanpa menakar?",
      };
      judge(outcome, "Coba di minggu lain", {
        kind: "right",
        label: "Kandangnya kosong. Kambingnya di kebun tetangga.",
        whyText: `${current.neat} Angka yang terlalu rapi juga janggal.`,
      });
    } else {
      primaryLabel = "Berangkat";
      primaryDisabled = visited === null;
    }
    screen = (
      <section className="ila-card l71-stage" aria-label="Catatan susu lima kandang">
        <PenScene key={round} current={current} visited={visited} outcome={outcome} sent={sent} onChoose={(at) => change({ visited: at })} />
      </section>
    );
  } else {
    const current = figureCaseOf(round);
    const { choices } = work;
    if (!sent) {
      instruction = {
        task: "Kirim, atau tanya dulu?",
        how: "Enam angka harus selesai sore ini. Pilih untuk tiap angka, lalu jalankan sekaligus. Yang kamu telepon juga sedang sibuk.",
      };
      primaryLabel = "Jalankan semuanya";
      primaryDisabled = choices.includes(null);
      screen = (
        <section className="ila-card l71-stage" aria-label="Enam angka sore ini">
          <FigureScene
            key={round}
            figures={current}
            choices={choices}
            onChoose={(at, choice) => change({ choices: choices.map((one, i) => (i === at ? choice : one)) })}
          />
        </section>
      );
    } else {
      const results = figureResults(current, choices);
      const wrong = figuresOutcome(results);
      if (wrong) {
        hint = {
          explain: "Angka bisa janggal karena berubah jauh, bisa juga karena sama persis dengan tahun lalu. Yang berubah sedikit itu wajar. Kalau sebabnya sudah tertulis, orangnya tidak perlu diganggu.",
          ask: "Kalau angkanya janggal, apakah sebabnya sudah tertulis di bawahnya?",
        };
        feedback = { kind: "wrong", label: wrong };
        primaryLabel = "Coba sore lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Enam angka selesai, dan tidak ada yang repot tanpa perlu.",
          whyText: "Kamu bertanya hanya untuk angka yang janggal dan belum ada penjelasannya.",
          term: { lead: "Di pengendalian mutu, pemeriksaan ini namanya", name: "Kewajaran Data" },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <FigureResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="7.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_71_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi sore itu."}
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
