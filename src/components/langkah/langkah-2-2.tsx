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
import { Person, Scene, personSrc, sceneSrc, type Mood } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  LESSON_22_TOTAL_STEPS,
  NO_ANSWERS,
  canSend,
  canSendAll,
  doseCaseOf,
  doseOutcome,
  lastCaseOf,
  lastResults,
  marketCaseOf,
  marketOpens,
  marketOutcome,
  officerGoesTo,
  percentOf,
  returnCaseOf,
  returnOutcome,
  sumOf,
  waitingAt,
  writePercent,
  type Answers,
  type Herd,
  type Outcome,
  type RequestId,
  type RequestResult,
} from "@/domain/learning/kelas-2-2";
import { CARD } from "./cards/card-2-2";
import "./langkah-2-2.css";

/* ---------- Pictures ---------- */

const COATS = ["white", "cream", "grey"] as const;
const coatOf = (cow: number) => COATS[cow % COATS.length];

/** A cow that stands; a sick one lies down with its eyes shut. */
function Cow({ coat, sick = false, delay }: { readonly coat: number; readonly sick?: boolean; readonly delay: number }) {
  return (
    <span className="l22-cow" style={{ animationDelay: `${delay}ms` }}>
      <Scene name={`cow-${coatOf(coat)}${sick ? "-sick" : ""}`} width={96} height={72} />
    </span>
  );
}

const CAPS = ["blue", "yellow"] as const;

/** One bottle is one dose. */
function Bottle({ side }: { readonly side: 0 | 1 }) {
  return <Scene className="l22-bottle" name={`medicine-${CAPS[side]}`} width={36} height={92} />;
}

/** The gate of the cattle market. The bar goes up when the market opens, and a cow walks in. */
function Market({ open }: { readonly open: boolean }) {
  return (
    <span className={`l22-market ${open ? "l22-market--open" : ""}`}>
      <Scene name="cattle-market" width={352} height={240} />
      {open ? (
        <span className="l22-enters">
          <Scene name="cow-white" width={96} height={72} />
        </span>
      ) : null}
      <Scene className="l22-bar" name="cattle-market-bar" width={352} height={240} />
    </span>
  );
}

const REQUEST_PICTURES: Readonly<Record<RequestId, string>> = {
  doses: "medicine-pair",
  pen: "cattle-pen-closed",
  percent: "percent-report",
};

function RequestArt({ id }: { readonly id: RequestId }) {
  return <Scene className="l22-request-art" name={REQUEST_PICTURES[id]} width={104} height={96} />;
}

/* ---------- Screen 1 ---------- */

/** The places with their percentage. After sending: every sick animal, and the doses that nobody needed. */
function DosePlaces({
  places,
  doses,
  sent,
  at,
}: {
  readonly places: readonly [Herd, Herd];
  readonly doses: readonly [number, number];
  readonly sent: boolean;
  readonly at: number;
}) {
  return (
    <div className="l22-places l22-places--two">
      {places.map((place, i) => {
        const side = i as 0 | 1;
        const { name, part, cattle } = place;
        const left = Math.max(0, doses[side] - part);
        return (
          <div key={name} className={`l22-place ${i === at ? "l22-place--here" : ""}`} role="group" aria-label={name}>
            <h2>{name}</h2>
            <p className="l22-big">{writePercent(percentOf(place))}</p>
            <p>sapinya sakit</p>
            {sent ? (
              <>
                <p>
                  {cattle} sapi, <strong>{part} sakit</strong>
                </p>
                <div
                  className="l22-herd"
                  role="img"
                  aria-label={`${Math.min(part, doses[side])} sapi dapat obat, ${Math.max(0, part - doses[side])} belum`}
                >
                  {Array.from({ length: part }, (_, cow) => (
                    <Cow key={cow} coat={cow} sick={cow >= doses[side]} delay={cow * 25} />
                  ))}
                </div>
                {left > 0 ? (
                  <>
                    <div className="l22-left" aria-hidden="true">
                      {Array.from({ length: left }, (_, bottle) => (
                        <Bottle key={bottle} side={side} />
                      ))}
                    </div>
                    <p>{left} dosis tersisa</p>
                  </>
                ) : null}
              </>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** All bottles in one row with a divider between the two places; one bottle at a time with the buttons. */
function DoseTray({
  places,
  doses,
  locked,
  onDivide,
}: {
  readonly places: readonly [Herd, Herd];
  readonly doses: readonly [number, number];
  readonly locked: boolean;
  readonly onDivide: (toFirst: number) => void;
}) {
  const all = doses[0] + doses[1];
  const more = (side: 0 | 1) => (
    <button
      type="button"
      className="l22-more"
      aria-label={`Tambah satu dosis untuk ${places[side].name}`}
      disabled={locked || doses[side] === all}
      onClick={() => onDivide(doses[0] + (side === 0 ? 1 : -1))}
    >
      +1
    </button>
  );
  return (
    <div className="l22-tray" role="group" aria-label="Kotak obat">
      <div className="l22-bottles" aria-hidden="true">
        {Array.from({ length: all }, (_, i) => (
          <Bottle key={i} side={i < doses[0] ? 0 : 1} />
        ))}
      </div>
      <input
        type="range"
        className="l22-divider"
        aria-label="Pembatas obat"
        aria-valuetext={`${places[0].name} ${doses[0]} dosis, ${places[1].name} ${doses[1]} dosis`}
        min={0}
        max={all}
        value={doses[0]}
        disabled={locked}
        onChange={(event) => onDivide(Number(event.target.value))}
      />
      <div className="l22-shares">
        {more(0)}
        <p>
          {places[0].name}
          <strong>{doses[0]} dosis</strong>
        </p>
        <p>
          {places[1].name}
          <strong>{doses[1]} dosis</strong>
        </p>
        {more(1)}
      </div>
    </div>
  );
}

function OfficerNotes({
  places,
  open,
  onToggle,
}: {
  readonly places: readonly Herd[];
  readonly open: boolean;
  readonly onToggle: () => void;
}) {
  return (
    <div className="l22-notes">
      <button type="button" aria-expanded={open} onClick={onToggle}>
        <Scene name="clipboard" width={80} height={96} />
        Catatan petugas
      </button>
      {open ? (
        <p role="status">
          {places.map(({ name, cattle }) => `Di ${name} ada ${cattle} sapi.`).join(" ")} Semuanya sudah diperiksa.
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Screen 2 ---------- */

const CATTLE_PER_COW = 5;

function ReturnScene({
  places,
  sent,
  visited,
  at,
  mood,
}: {
  readonly places: readonly Herd[];
  readonly sent: boolean;
  readonly visited: number | null;
  readonly at: number;
  readonly mood: Mood;
}) {
  return (
    <div>
      <div className="l22-places">
        {places.map((place, i) => (
          <div key={place.name} className={`l22-place ${i === at ? "l22-place--here" : ""}`} role="group" aria-label={place.name}>
            <div className="l22-field">
              <Scene className="l22-pen" name={`cattle-pen-${coatOf(i)}`} width={208} height={156} />
              {sent && i === visited ? (
                <Person className="l22-officer l22-officer--arrives" name="vet" mood={mood} />
              ) : null}
            </div>
            <h2>{place.name}</h2>
            {sent ? (
              <>
                {i === visited ? <span className="ila-sr-only">Petugas ada di sini.</span> : null}
                <p>
                  <strong>{waitingAt(place)} menunggu</strong>
                </p>
                <div className="l22-herd l22-herd--small" aria-hidden="true">
                  {Array.from({ length: waitingAt(place) / CATTLE_PER_COW }, (_, cow) => (
                    <Cow key={cow} coat={cow} delay={300 + cow * 35} />
                  ))}
                </div>
              </>
            ) : null}
          </div>
        ))}
      </div>
      <div className="l22-words">
        {visited === null ? <Person className="l22-officer" name="vet" mood={mood} /> : null}
        <p>
          {sent
            ? `Tiap gambar ${CATTLE_PER_COW} sapi yang belum diobati.`
            : "Petugas kembali ke tempat yang persennya paling rendah."}
        </p>
      </div>
    </div>
  );
}

/* ---------- Screen 4 ---------- */

function Results({ results }: { readonly results: readonly RequestResult[] }) {
  return (
    <section className="ila-card" aria-label="Hasil kirimanmu">
      <ul className="l22-outcomes">
        {results.map(({ id, right, label, rows, why }) => (
          <li key={id} className={right ? "l22-outcome--right" : "l22-outcome--wrong"}>
            <RequestArt id={id} />
            <div>
              <p>
                <strong>{label}</strong>
              </p>
              {right ? null : (
                <>
                  <table>
                    <thead>
                      <tr>
                        <td />
                        <th scope="col">Kirimanmu</th>
                        <th scope="col">Seharusnya</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(({ name, sent, real }) => (
                        <tr key={name}>
                          <th scope="row">{name}</th>
                          <td>{sent}</td>
                          <td>{real}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p>{why}</p>
                </>
              )}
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
  /** Doses for the first place; null while nothing was moved yet. */
  readonly toFirst: number | null;
  readonly notesOpen: boolean;
  /** The typed percentages, by position. */
  readonly percents: readonly string[];
  readonly answers: Answers;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  toFirst: null,
  notesOpen: false,
  percents: ["", "", ""],
  answers: NO_ANSWERS,
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_22_TOTAL_STEPS }, () => newWork(0));
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

/** What only shows once something is sent. */
const LATER_PICTURES = [
  ...COATS.flatMap((coat) => [sceneSrc(`cow-${coat}`), sceneSrc(`cow-${coat}-sick`)]),
  personSrc("vet", "glad"),
  personSrc("vet", "worried"),
];

export function Langkah22({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-2-2", LESSON_22_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  usePicturesReady(LATER_PICTURES);

  const save = () => {
    completeLangkah(2, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, sent, percents, answers } = work;
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  const goTo = (next: number) => {
    setStep(next);
  };

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = () => {
    change({ sent: true });
    toTop();
  };

  const nextRound = () => {
    change(newWork(round + 1));
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one) => newWork(one.round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  const amount = (name: string, value: string, framed: boolean, onChange: (value: string) => void) => (
    <AmountInput
      name={name}
      value={value}
      locked={sent}
      framed={framed}
      onChange={onChange}
    />
  );

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Kirim";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button of the first three screens. */
  const judge = (outcome: Outcome | null, retryLabel: string, right: IlaDockFeedback) => {
    if (!sent) return;
    if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => goTo(step + 1);
    }
  };

  if (step === 0) {
    const places = doseCaseOf(round);
    const all = sumOf(places).part;
    const toFirst = work.toFirst ?? Math.floor(all / 2);
    const doses = [toFirst, all - toFirst] as const;
    const outcome = sent ? doseOutcome(places, toFirst) : null;
    instruction = {
      task: "Bagi obat ke dua kecamatan.",
      how: "Satu dosis untuk satu sapi yang sakit. Geser pembatas di antara botolnya, lalu kirim.",
    };
    primaryLabel = "Kirim obat";
    hint = {
      explain: "Buka “Catatan petugas” untuk melihat berapa sapi di tiap kecamatan. Dari situ sapi yang sakit bisa dihitung. Misalnya 20% dari 50 sapi itu 50 × 20 ÷ 100, jadi 10 ekor.",
      ask: "Berapa ekor sapi yang sakit di tiap kecamatan?",
    };
    judge(outcome, "Bagi kiriman berikutnya", {
      kind: "right",
      label: "Semua sapi yang sakit dapat obat.",
      whyText: `${places
        .map((place) => `${writePercent(percentOf(place))} dari ${place.cattle} sapi itu ${place.part} ekor.`)
        .join(" ")} Persen baru berarti kalau kamu tahu dari berapa.`,
    });
    screen = (
      <section className="ila-card l22-stage" aria-label="Pembagian obat">
        <DosePlaces places={places} doses={doses} sent={sent} at={outcome?.at ?? -1} />
        <div className="l22-supply">
          <p>Ada {all} dosis, satu untuk tiap sapi yang sakit.</p>
          <DoseTray places={places} doses={doses} locked={sent} onDivide={(value) => change({ toFirst: value })} />
        </div>
        <OfficerNotes places={places} open={work.notesOpen} onToggle={() => change({ notesOpen: !work.notesOpen })} />
      </section>
    );
  } else if (step === 1) {
    const places = returnCaseOf(round);
    const all = sumOf(places);
    const outcome = sent ? returnOutcome(places, percents) : null;
    const visited = sent ? officerGoesTo(percents) : null;
    let mood: Mood = "usual";
    if (sent) mood = outcome ? "worried" : "glad";
    instruction = {
      task: "Ke mana petugas harus kembali?",
      how: "Isi persen sapi yang sudah minum obat cacing di tiap kecamatan.",
    };
    primaryLabel = "Kirim petugas";
    primaryDisabled = !canSend(percents);
    hint = {
      explain: "Setiap kecamatan dihitung sendiri, jadi baris “Jumlah” tidak dipakai. Di tiap baris, bagi angka “Sudah” dengan angka “Semua sapi”, lalu kali 100.",
      ask: "Dari semua sapi di kecamatan itu saja, berapa yang sudah minum obat?",
    };
    judge(outcome, "Kunjungan berikutnya", {
      kind: "right",
      label: `Petugas sampai di ${visited === null ? "" : places[visited].name}.`,
      whyText: `${visited === null ? "" : waitingAt(places[visited])} sapi di sana masih menunggu. Tiap persen dihitung dari semua sapi di tempat itu.`,
      term: { lead: "Bagian dari semuanya, dihitung per 100, namanya", name: "Persentase" },
    });
    screen = (
      <section className="ila-card l22-stage" aria-label="Obat cacing">
        <ReturnScene places={places} sent={sent} visited={visited} at={outcome?.at ?? -1} mood={mood} />
        <table className="l22-table">
          <caption>Sapi yang sudah minum obat cacing</caption>
          <thead>
            <tr>
              <th scope="col">Kecamatan</th>
              <th scope="col">Sudah</th>
              <th scope="col">Semua sapi</th>
              <th scope="col">Persen</th>
            </tr>
          </thead>
          <tbody>
            {places.map(({ name, part, cattle }, i) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{part}</td>
                <td>{cattle}</td>
                <td>
                  {amount(`Persen ${name}`, percents[i], outcome?.figure === i, (value) =>
                    change({ percents: percents.map((one, at) => (at === i ? value : one)) })
                  )}
                </td>
              </tr>
            ))}
            <tr className="l22-sum">
              <th scope="row">Jumlah</th>
              <td>{all.part}</td>
              <td>{all.cattle}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </section>
    );
  } else if (step === 2) {
    const pens = marketCaseOf(round);
    const all = sumOf(pens);
    const [typed] = percents;
    const outcome = sent ? marketOutcome(pens, typed) : null;
    const open = sent && marketOpens(typed);
    instruction = {
      task: "Berapa persen sapi yang sudah diobati?",
      how: "Panitia pasar ternak menunggu satu angka untuk kedua kandang.",
    };
    primaryLabel = "Kirim ke panitia";
    primaryDisabled = !canSend([typed]);
    hint = {
      explain: "Ubah dulu persen tiap kandang jadi ekor, misalnya 20% dari 50 sapi itu 10 ekor. Jumlahkan ekor yang sudah diobati, dan jumlahkan juga semua sapinya.",
      ask: "Dari semua sapi di kedua kandang, berapa ekor yang sudah diobati?",
    };
    judge(outcome, "Hitung pasar berikutnya", {
      kind: "right",
      label: "Pasar tetap tutup. Belum separuh sapi diobati.",
      whyText: `${pens[0].part} ditambah ${pens[1].part}, jadi ${all.part} dari ${all.cattle} sapi. Persen dari dua kandang tidak bisa langsung dirata-rata.`,
    });
    screen = (
      <section className="ila-card l22-stage" aria-label="Pasar ternak">
        <div className={`l22-gate ${outcome ? "l22-gate--here" : ""}`}>
          <Market open={open} />
          <p>
            {sent
              ? open
                ? "Pasar dibuka."
                : "Pasar tetap tutup."
              : "Panitia membuka pasar kalau separuh sapi sudah diobati."}
          </p>
        </div>
        <div className="l22-column">
          <div className="l22-places l22-places--two">
            {pens.map((pen, i) => (
              <div key={pen.name} className="l22-place" role="group" aria-label={pen.name}>
                {i === 0 ? (
                  <Scene className="l22-pen" name="cattle-pen-white" width={208} height={156} />
                ) : (
                  <Scene className="l22-pen l22-pen--big" name="cattle-pen-big" width={272} height={204} />
                )}
                <h2>{pen.name}</h2>
                <p>{pen.cattle} sapi</p>
                <p>
                  <strong>{writePercent(percentOf(pen))} sudah diobati</strong>
                </p>
              </div>
            ))}
          </div>
          <div className="l22-answer">
            <span>Sudah diobati di kedua kandang</span>
            <span>
              {amount("Persen kedua kandang", typed, outcome !== null, (value) => change({ percents: [value] }))} %
            </span>
          </div>
        </div>
      </section>
    );
  } else {
    const pens = lastCaseOf(round);
    const results = sent ? lastResults(pens, answers) : null;
    if (results) {
      const missed = results.filter(({ right }) => !right).length;
      if (missed > 0) {
        hint = {
          explain: "Tabelnya berisi banyaknya sapi dan persennya, dan tidak semua permintaan butuh angka yang sama. Kalau dua kandang digabung, jumlahkan dulu sapinya, baru hitung persennya.",
          ask: "Permintaan ini menanyakan berapa ekor, atau seberapa besar bagiannya?",
        };
        feedback = { kind: "wrong", label: `${COUNT_WORDS[missed]} permintaan belum pas.` };
        primaryLabel = "Terima permintaan baru";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Ketiga permintaan pas.",
          whyText:
            "Obat memakai jumlah sapinya, kandang memakai persennya. Persen gabungan dihitung lagi dari jumlahnya.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <Results results={results} />;
    } else {
      const answer = (next: Partial<Answers>) => change({ answers: { ...answers, ...next } });
      instruction = {
        task: round === 0 ? "Tiga permintaan masuk bersamaan." : "Tiga permintaan baru masuk bersamaan.",
        how: "Jawab ketiganya dari satu tabel, lalu kirim sekaligus.",
      };
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = !canSendAll(answers);
      const [first, second] = answers.doses;
      screen = (
        <section className="ila-card l22-stage" aria-label="Tiga permintaan">
          <div className="l22-column">
            <table className="l22-table">
              <caption>Sapi yang sakit hari ini</caption>
              <thead>
                <tr>
                  <th scope="col">Kandang</th>
                  <th scope="col">Semua sapi</th>
                  <th scope="col">Sakit</th>
                  <th scope="col">Persen</th>
                </tr>
              </thead>
              <tbody>
                {pens.map((pen) => (
                  <tr key={pen.name}>
                    <th scope="row">{pen.name}</th>
                    <td>{pen.cattle}</td>
                    <td>{pen.part}</td>
                    <td>{writePercent(percentOf(pen))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="l22-requests">
              <li>
                <RequestArt id="doses" />
                <p>Kirim obat, satu dosis untuk tiap sapi yang sakit.</p>
                <div className="l22-fields">
                  <label>
                    <span>{pens[0].name}</span>
                    {amount(`Dosis untuk ${pens[0].name}`, first, false, (value) => answer({ doses: [value, second] }))}
                  </label>
                  <label>
                    <span>{pens[1].name}</span>
                    {amount(`Dosis untuk ${pens[1].name}`, second, false, (value) => answer({ doses: [first, value] }))}
                  </label>
                </div>
              </li>
              <li>
                <RequestArt id="pen" />
                <p>Tutup kandang yang lebih dari separuh sapinya sakit.</p>
                <div className="l22-fields" role="group" aria-label="Kandang yang ditutup">
                  {pens.map(({ name }, i) => (
                    <button
                      key={name}
                      type="button"
                      className="l22-choice"
                      aria-label={`Tutup kandang ${name}`}
                      aria-pressed={answers.pen === i}
                      onClick={() => answer({ pen: answers.pen === i ? null : i })}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </li>
              <li>
                <RequestArt id="percent" />
                <p>Laporkan berapa persen sapi yang sakit di kedua kandang.</p>
                <div className="l22-fields">
                  <span className="l22-with-unit">
                    {amount("Persen kedua kandang", answers.percent, false, (value) => answer({ percent: value }))} %
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </section>
      );
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="2.2"
      howToCount={
        <>
          3 dari 12 kambing itu 25%.
          <br />3 ÷ 12 × 100 = 25
        </>
      }
      resultCard
      currentStep={step}
      totalSteps={LESSON_22_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan kirimanmu."}
      canGoBack={step > 0}
      onBack={() => goTo(step - 1)}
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
