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
import "./langkah-2-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- Drawings ---------- */

const COATS = ["#FFFFFF", "#FFE3A3", "#DCE5EE"];

/** A cow that stands; a sick one lies down and sneezes. */
function CowShape({ coat, sick = false }: { readonly coat: number; readonly sick?: boolean }) {
  const fill = COATS[coat % COATS.length];
  return (
    <g {...INK}>
      {sick ? null : <path d="M14 18v9h3.4v-9M28 18v9h3.4v-9" fill={fill} />}
      <g transform={sick ? "translate(0 7)" : undefined}>
        <path d="M34 9c3 1 3.4 5 2 8" fill="none" />
        <path d="M13 7h17a4 4 0 0 1 4 4v7a2 2 0 0 1-2 2H14a3 3 0 0 1-3-3V9a2 2 0 0 1 2-2Z" fill={fill} />
        <path d="M20 7h9v4c-2 3-8 3-9 0Z" fill="#4A5B70" />
        <path d="M4.5 5.5 3 2.6M11.5 5.5 13 2.6" fill="none" />
        <path d="M3 5.5h10v7.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill={fill} />
        <path d="M3 11.5h10V13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill="#FFC4BF" />
        {sick ? (
          <path d="M5 8.6h2M9.4 8.6h2" />
        ) : (
          <path d="M6 8.4v.2M10.4 8.4v.2" strokeWidth="2" />
        )}
      </g>
      {sick ? <path d="M3 25.5l-2 1.6M2 22.5H-.6M4.5 27.6l-1 1.8" stroke="#0073A8" /> : null}
    </g>
  );
}

function Cow({ coat, sick, delay }: { readonly coat: number; readonly sick?: boolean; readonly delay: number }) {
  return (
    <svg className="l22-cow" viewBox="-2 1 40 29" style={{ animationDelay: `${delay}ms` }} aria-hidden="true">
      <CowShape coat={coat} sick={sick} />
    </svg>
  );
}

function Rails({ d }: { readonly d: string }) {
  return (
    <>
      <path d={d} fill="none" stroke="#0E1A2B" strokeWidth="4.6" />
      <path d={d} fill="none" stroke="#FFC857" strokeWidth="2" />
    </>
  );
}

/** A fenced field; a big pen holds more animals. */
function Pen({ cows, coat = 0 }: { readonly cows: 1 | 3; readonly coat?: number }) {
  const spots = cows === 1 ? [[26, 15]] : [[32, 5], [10, 15], [41, 18]];
  return (
    <svg className={`l22-pen ${cows === 1 ? "" : "l22-pen--big"}`} viewBox="0 0 88 66" aria-hidden="true">
      <g {...INK}>
        <path d="M4 38v6l40 19 40-19v-6L44 57Z" fill="#5FBFA5" />
        <path d="M4 38 44 19l40 19-40 19Z" fill="#BFE9DE" />
        <Rails d="M4 38V27L44 8l40 19v11M44 8v11" />
        {spots.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <CowShape coat={coat + i} />
          </g>
        ))}
        <Rails d="M4 27l40 19 40-19M4 33l40 19 40-19M44 46v11" />
      </g>
    </svg>
  );
}

/** The officer with the medicine case. */
function Officer({ className = "" }: { readonly className?: string }) {
  return (
    <svg className={`l22-officer ${className}`} viewBox="0 0 34 46" aria-hidden="true">
      <g {...INK}>
        <path d="M9 32v11h5V32M16 32v11h5V32" fill="#33475F" />
        <path d="M6 34V24a9 9 0 0 1 18 0v10Z" fill="#009FE3" />
        <circle cx="15" cy="11" r="6" fill="#FFFFFF" />
        <path d="M8 9.5C8 5 11 3 15 3s7 2 7 6.5h4" fill="#FFC857" />
        <path d="M22 30h10v9H22ZM25 30v-2.5h4V30" fill="#FFFFFF" />
        <path d="M27 32.5v4M25 34.5h4" stroke="#009FE3" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

/** One bottle is one dose. */
function BottleShape({ cap }: { readonly cap: string }) {
  return (
    <g {...INK}>
      <path d="M4 12c0-3 2-3 2-6h4c0 3 2 3 2 6v16H4Z" fill="#FFFFFF" />
      <path d="M4 17h8v7H4Z" fill="#BAE6FD" />
      <path d="M5 2h6v4H5Z" fill={cap} />
    </g>
  );
}

const CAPS = ["#009FE3", "#FFC857"] as const;

function Bottle({ side }: { readonly side: 0 | 1 }) {
  return (
    <svg className="l22-bottle" viewBox="2 0 12 30" aria-hidden="true">
      <BottleShape cap={CAPS[side]} />
    </svg>
  );
}

/** The gate of the cattle market. The bar goes up when the market opens, and a cow walks in. */
function Market({ open }: { readonly open: boolean }) {
  return (
    <svg className={`l22-market ${open ? "l22-market--open" : ""}`} viewBox="0 0 132 84" aria-hidden="true">
      <g {...INK}>
        <path d="M4 54v7l62 21 62-21v-7L66 75Z" fill="#B8C6D6" />
        <path d="M4 54 66 33l62 21-62 21Z" fill="#DCE5EE" />
        <path d="M58 18 88 28v23L58 41Z" fill="#FFFFFF" />
        <path d="M118 18 88 28v23l30-10Z" fill="#DCE5EE" />
        <path d="M64 25l10 3.4v9L64 34Z" fill="#BAE6FD" />
        <path d="M96 32l12-4v10l-12 4Z" fill="#FFC857" />
        <path d="M50 3c6 9 20 11 38 11v19L54 21c-3-6-4-12-4-18Z" fill="#009FE3" />
        <path d="M126 3c-6 9-20 11-38 11v19l34-12c3-6 4-12 4-18Z" fill="#0073A8" />
      </g>
      {open ? (
        <g className="l22-enters">
          <g transform="translate(74 43) scale(-1 1)">
            <CowShape coat={0} />
          </g>
        </g>
      ) : null}
      <g {...INK}>
        <path d="M18 44h6v20h-6Z" fill="#33475F" />
        <g className="l22-bar">
          <path d="M20 45h46v5H20Z" fill="#FFFFFF" />
          <path d="M28 45h8v5h-8ZM44 45h8v5h-8Z" fill="#E5484D" />
        </g>
      </g>
    </svg>
  );
}

const REQUEST_ART: Readonly<Record<RequestId, ReactNode>> = {
  doses: (
    <g transform="translate(6 0)">
      <g transform="translate(0 2)">
        <BottleShape cap={CAPS[0]} />
      </g>
      <g transform="translate(12 4)">
        <BottleShape cap={CAPS[1]} />
      </g>
    </g>
  ),
  pen: (
    <g {...INK}>
      <path d="M4 8h5v24H4ZM29 8h5v24h-5Z" fill="#33475F" />
      <path d="M9 11h20v5H9ZM9 22h20v5H9Z" fill="#FFC857" />
      <path d="M11 27 27 11" strokeWidth="3.4" />
    </g>
  ),
  percent: (
    <g {...INK}>
      <path d="M7 3h17l7 7v23H7Z" fill="#FFFFFF" />
      <path d="M24 3v7h7" fill="#BAE6FD" />
      <path d="M14 25l10-9" strokeWidth="2" />
      <circle cx="14.5" cy="17" r="2.4" fill="#009FE3" />
      <circle cx="23.5" cy="24.5" r="2.4" fill="#009FE3" />
    </g>
  ),
};

function RequestArt({ id }: { readonly id: RequestId }) {
  return (
    <svg className="l22-request-art" viewBox="0 0 38 36" aria-hidden="true">
      {REQUEST_ART[id]}
    </svg>
  );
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
        <svg viewBox="0 0 30 32" aria-hidden="true">
          <g {...INK}>
            <path d="M4 5h22v25H4Z" fill="#FFC857" />
            <path d="M7 8h16v19H7Z" fill="#FFFFFF" />
            <path d="M10.5 3h9v5h-9Z" fill="#009FE3" />
            <path d="M10 13h10M10 17.5h10M10 22h6" />
          </g>
        </svg>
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
}: {
  readonly places: readonly Herd[];
  readonly sent: boolean;
  readonly visited: number | null;
  readonly at: number;
}) {
  return (
    <div>
      <div className="l22-places">
        {places.map((place, i) => (
          <div key={place.name} className={`l22-place ${i === at ? "l22-place--here" : ""}`} role="group" aria-label={place.name}>
            <div className="l22-field">
              <Pen cows={1} coat={i} />
              {sent && i === visited ? <Officer className="l22-officer--arrives" /> : null}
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
        {visited === null ? <Officer /> : null}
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

/* ---------- Summary ---------- */

/** Half of four, and a tenth of two hundred. */
function SummaryArt() {
  const dot = (x: number, y: number, r: number, on: boolean) => (
    <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={on ? "#009FE3" : "#DCE5EE"} stroke="#0E1A2B" strokeWidth={r > 6 ? 1.8 : 0.8} />
  );
  return (
    <svg
      className="l22-summary-art"
      viewBox="0 0 440 176"
      role="img"
      aria-label="50% dari 4 sapi itu 2 ekor. 10% dari 200 sapi itu 20 ekor."
    >
      {Array.from({ length: 4 }, (_, i) => dot(66 + (i % 2) * 38, 38 + Math.floor(i / 2) * 38, 13, i < 2))}
      {Array.from({ length: 200 }, (_, i) => dot(194 + (i % 20) * 11.4, 8 + Math.floor(i / 20) * 10.4, 4, i < 20))}
      <g fill="#0E1A2B" textAnchor="middle">
        <g fontWeight="700" fontSize="24">
          <text x="85" y="142">50%</text>
          <text x="302" y="142">10%</text>
        </g>
        <g fontSize="17">
          <text x="85" y="166">2 dari 4</text>
          <text x="302" y="166">20 dari 200</text>
        </g>
      </g>
    </svg>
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
        <ReturnScene places={places} sent={sent} visited={visited} at={outcome?.at ?? -1} />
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
                <Pen cows={i === 0 ? 1 : 3} />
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
          conceptTitle="Persentase"
          visual={<SummaryArt />}
          ruleText="Persen baru berarti kalau tahu dari berapa. Kalau beberapa tempat digabung, hitung ulang dari jumlahnya."
          conceptNote={
            <>
              Jadi tulis juga jumlah semuanya di sebelah persennya. Di standar data, <strong>Persentase</strong> itu
              ukurannya dan <strong>Persen</strong> satuannya.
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
