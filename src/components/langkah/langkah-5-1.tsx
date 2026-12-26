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
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { writeNumber } from "@/domain/learning/calculator";
import {
  DIRECTIONS,
  DIRECTION_WORDS,
  DONOR_COLUMNS,
  DONOR_COLUMN_WORDS,
  EMPTY_CHANGE,
  FIRST_SENTENCE,
  LESSON_51_TOTAL_STEPS,
  MEMO_ROOM,
  SENTENCES,
  SPOT_LOOK_NAMES,
  canReport,
  changeWords,
  dogChange,
  donorResult,
  donorsMissed,
  marketOf,
  marketOutcome,
  memoCaseOf,
  memoOutcome,
  notebooksOf,
  officerCount,
  rabiesCaseOf,
  rabiesOutcome,
  readWhole,
  registerOf,
  sentencesOf,
  sketchRows,
  temporaryMarket,
  toiletAt,
  type Animal,
  type Change,
  type Direction,
  type DonorColumn,
  type DonorResult,
  type DonorRow,
  type MemoCase,
  type Notebook,
  type Officer,
  type Outcome,
  type SentenceId,
  type SketchRow,
  type Spot,
  type SpotLook,
  type Stall,
} from "@/domain/learning/kelas-5-1";
import { CARD } from "./cards/card-5-1";
import "./langkah-5-1.css";

/* ---------- The market: a place, the seller in it, and what stands in front ---------- */

/** One person each, so that whoever has two places is recognised. */
const SELLERS: Readonly<Record<string, PersonName>> = {
  "Bu Wati": "resident",
  "Pak Jon": "driver",
  "Bu Erna": "clerk",
  "Pak Rizal": "storekeeper",
  "Mas Budi": "analyst",
  "Uni Lis": "cleaner",
  "Nek Ijah": "grandmother",
  "Bu Yet": "announcer",
  "Pak Nasir": "farmer",
  "Pak Amir": "courier",
  "Uni Rat": "treasurer",
  "Bu Mai": "resident",
  "Nek Siti": "grandmother",
  "Pak Den": "driver",
  "Pak Tam": "cook",
  "Bu Des": "clerk",
  "Pak Yus": "analyst",
  "Bu Ros": "resident",
  "Uni Eva": "cleaner",
  "Pak Leman": "farmer",
  "Bu Neli": "announcer",
  "Bu Nur": "cleaner",
  "Pak Yan": "storekeeper",
  "Uni Tek": "treasurer",
  "Mas Pur": "courier",
  "Pak Zul": "driver",
  "Bu Ida": "clerk",
  "Pak Gun": "farmer",
};

/** The layers of a place all have this size, so that they fit over each other. */
const PLACE = { width: 248, height: 232 };
const ROOFS = 4;
const GOODS = 3;

function Place({
  back,
  seller,
  look = "kiosk",
  mood,
  front,
}: {
  readonly back?: string;
  readonly seller?: string | null;
  /** Where the seller stands. */
  readonly look?: SpotLook;
  readonly mood?: Mood;
  readonly front?: string;
}) {
  return (
    <span className="l51-art l51-place">
      {back ? <Scene name={back} {...PLACE} /> : null}
      {seller ? <Person className={`l51-seller l51-seller--${look}`} name={SELLERS[seller]} mood={mood} /> : null}
      {front ? <Scene name={front} {...PLACE} /> : null}
    </span>
  );
}

/** One spot of the old market, as it is seen from outside. */
function SpotArt({ spot: { look, seller }, seed }: { readonly spot: Spot; readonly seed: number }) {
  const roof = seed % ROOFS;
  const goods = seed % GOODS;
  switch (look) {
    case "kiosk":
      return <Place back={`kiosk-${roof}`} seller={seller} front={`kiosk-counter-${goods}`} />;
    case "closed":
      return <Place back={`kiosk-closed-${roof}`} />;
    case "storage":
      return <Place back={`kiosk-storage-${roof}`} />;
    case "porter":
    case "singer":
      return <Place back={`market-${look}`} />;
    default:
      return <Place seller={seller} look={look} front={`market-${look}-${goods}`} />;
  }
}

/** What becomes of a new stall where nobody sells. */
const IDLE: Partial<Record<SpotLook, { readonly art: string; readonly word: string }>> = {
  storage: { art: "stall-boxes", word: "kardus" },
  porter: { art: "stall-sleeper", word: "tidur" },
  singer: { art: "stall-concert", word: "konser" },
};

/** What stands in a stall of the temporary market. */
function StallArt({ spot: { look, seller }, seed, use }: { readonly spot: Spot; readonly seed: number; readonly use: Stall["use"] }) {
  if (use === "seller") {
    return <Place back="kiosk-new" seller={seller} mood="glad" front={`kiosk-counter-${seed % GOODS}`} />;
  }
  return <Place back="kiosk-new" front={use === "empty" ? "kiosk-counter-empty" : IDLE[look]?.art} />;
}

/** Small, for the sketches of the markets. */
const SKETCH_ART: Readonly<Record<SketchRow["kind"], string>> = {
  open: "seller-kiosk",
  mat: "seller-mat",
  cart: "seller-cart",
  closed: "kiosk-shut",
  helper: "seller-helper",
  supplier: "market-supplier",
};

/* ---------- Other pictures ---------- */

const TOILET = <Scene className="l51-art" name="public-toilet" width={208} height={188} />;

/** What the head of the office did with the report. */
const RABIES_SCENES: Readonly<Record<Direction | "right", { readonly art: string; readonly words: string }>> = {
  up: { art: "vaccination-queue", words: "Satu petugas, dan antreannya sampai ke jalan." },
  down: { art: "vaccination-crowd", words: "Petugasnya berderet mengerumuni seekor anjing." },
  same: { art: "vaccination-old-plan", words: "Petugas dan jadwalnya masih yang tahun lalu." },
  right: { art: "vaccination-right", words: "Petugasnya pas, dan antreannya lancar." },
};

/** What is going on, with its picture; after sending, what happened. */
function Strip({ art, wrong = false, children }: { readonly art: ReactNode; readonly wrong?: boolean; readonly children: ReactNode }) {
  return (
    <div className={`l51-strip ${wrong ? "l51-here" : ""}`}>
      {art}
      <p aria-live="polite">{children}</p>
    </div>
  );
}

/* ---------- Screen 1 ---------- */

function OldMarket({
  market,
  tagged,
  onChange,
}: {
  readonly market: readonly Spot[];
  readonly tagged: readonly number[];
  readonly onChange: (tagged: readonly number[]) => void;
}) {
  const [asked, setAsked] = useState<number | null>(null);
  return (
    <>
      <Strip art={<Scene className="l51-art" name="market-repair" width={208} height={188} />}>Pasar ini diperbaiki. Di pasar sementara harus ada satu tempat untuk tiap orang yang berjualan.</Strip>
      <ul className="l51-market">
        {market.map((spot, i) => {
          const { look, info } = spot;
          const place = `tempat ${i + 1}, ${SPOT_LOOK_NAMES[look]}`;
          const number = tagged.indexOf(i) + 1;
          return (
            <li key={info}>
              <button
                type="button"
                className="l51-spot"
                aria-label={`Lihat ${place}`}
                aria-expanded={asked === i}
                onClick={() => setAsked(asked === i ? null : i)}
              >
                <SpotArt spot={spot} seed={i} />
                {number > 0 ? <span className="l51-number">{number}</span> : null}
              </button>
              <div className="l51-info" aria-live="polite">
                {asked === i ? <p>{info}</p> : null}
              </div>
              <button
                type="button"
                className="l51-tag"
                aria-label={number > 0 ? `Lepas nomor dari ${place}` : `Beri nomor ke ${place}`}
                aria-pressed={number > 0}
                onClick={() => onChange(number > 0 ? tagged.filter((one) => one !== i) : [...tagged, i])}
              >
                {number > 0 ? "Lepas" : "Beri nomor"}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function NewMarket({ market, tagged }: { readonly market: readonly Spot[]; readonly tagged: readonly number[] }) {
  const { stalls, outside } = temporaryMarket(market, tagged);
  return (
    <div className="l51-moved" aria-live="polite">
      <ul className="l51-stalls" aria-label="Pasar sementara">
        {stalls.map(({ spot, use }) => (
          <li key={spot} className={use === "seller" ? "" : "l51-here"}>
            <StallArt spot={market[spot]} seed={spot} use={use} />
            {use === "seller" ? market[spot].seller : use === "empty" ? "kosong" : IDLE[market[spot].look]?.word}
          </li>
        ))}
      </ul>
      {outside.length > 0 ? (
        <ul className="l51-outside" aria-label="Di luar, kehujanan">
          {outside.map((spot, i) => {
            const who = market[spot].seller ?? "";
            return (
              <li key={spot}>
                <span className="l51-art l51-wet">
                  <Person name={SELLERS[who]} mood="worried" />
                  <Scene name="rain-umbrella" width={168} height={160} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="l51-rain"
                    style={{ animationDelay: `${i * -170}ms` }}
                    src={sceneSrc("rain-drops")}
                    alt=""
                    width={168}
                    height={160}
                    draggable={false}
                  />
                </span>
                {who}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

/* ---------- Screen 2 ---------- */

const OFFICERS: readonly Officer[] = ["rudi", "sari"];
const OFFICER_NAMES: Readonly<Record<Officer, string>> = { rudi: "Rudi", sari: "Sari" };
const OFFICER_FACES: Readonly<Record<Officer, PersonName>> = { rudi: "analyst", sari: "clerk" };

/** One market as it was drawn; after sending, whom its officer counted. */
function Sketch({
  officer,
  place,
  rows,
  total,
  toilet,
  mood,
}: {
  readonly officer: Officer;
  readonly place: string;
  readonly rows: readonly SketchRow[];
  /** Null until the memo has been sent. */
  readonly total: number | null;
  readonly toilet: boolean;
  readonly mood: Mood;
}) {
  const name = OFFICER_NAMES[officer];
  return (
    <section className="l51-sketch" aria-label={`Pasar ${place}`}>
      {total === null ? null : <div className="l51-toilet">{toilet ? TOILET : null}</div>}
      <div className="l51-officer">
        <Person name={OFFICER_FACES[officer]} mood={mood} />
        <h2>{place}</h2>
        <p>
          {total === null ? (
            `Dihitung ${name}`
          ) : (
            <>
              {name} menghitung <strong>{total}</strong>
            </>
          )}
        </p>
      </div>
      <ul>
        {rows.map(({ kind, caption, size, counted }) => {
          const left = total !== null && !counted;
          const words = `${size} ${caption}`;
          return (
            <li key={kind} className={left ? "l51-left-out" : ""}>
              <span>
                {Array.from({ length: size }, (_, i) => (
                  <Scene key={i} className="l51-art" name={SKETCH_ART[kind]} width={93} height={87} />
                ))}
              </span>
              {left ? <s>{words}</s> : words}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function MemoScene({
  current,
  offered,
  memo,
  sent,
  right,
  onChange,
}: {
  readonly current: MemoCase;
  readonly offered: readonly SentenceId[];
  readonly memo: readonly SentenceId[];
  readonly sent: boolean;
  /** Whether both officers count the same people. */
  readonly right: boolean;
  readonly onChange: (memo: readonly SentenceId[]) => void;
}) {
  const mood = right ? "glad" : "worried";
  return (
    <>
      {sent ? null : <Strip art={TOILET}>Toilet baru dibangun di pasar yang pedagangnya terbanyak. Rudi dan Sari menghitung menurut memomu.</Strip>}
      <div className="l51-sketches" aria-live="polite">
        {OFFICERS.map((officer) => (
          <Sketch
            key={officer}
            officer={officer}
            place={current.markets[officer].place}
            rows={sketchRows(current, memo, officer)}
            total={sent ? officerCount(current, memo, officer) : null}
            toilet={sent && toiletAt(current, memo) === officer}
            mood={sent ? mood : "usual"}
          />
        ))}
      </div>
      <div className="l51-memo" role="group" aria-label="Memo untuk Rudi dan Sari">
        <p>{FIRST_SENTENCE}</p>
        {Array.from({ length: MEMO_ROOM }, (_, i) => {
          const id = memo[i];
          if (!id) return <span key={i} className="l51-line" />;
          return (
            <button key={id} type="button" className="l51-line" disabled={sent} onClick={() => onChange(memo.filter((one) => one !== id))}>
              {SENTENCES[id]}
              {sent ? null : <span>Hapus</span>}
            </button>
          );
        })}
      </div>
      {sent ? null : (
        <div className="l51-sentences" role="group" aria-label="Kalimat untuk memomu">
          {offered
            .filter((id) => !memo.includes(id))
            .map((id) => (
              <button key={id} type="button" className="l51-button" disabled={memo.length === MEMO_ROOM} onClick={() => onChange([...memo, id])}>
                {SENTENCES[id]}
              </button>
            ))}
        </div>
      )}
    </>
  );
}

/* ---------- Screen 3 ---------- */

const ANIMAL_NAMES: Readonly<Record<Animal, string>> = { dog: "anjing", cat: "kucing" };

function Book({ name, head, animals }: Notebook) {
  const [open, setOpen] = useState(false);
  return (
    <div className="l51-book">
      <button type="button" className="l51-cover" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? null : <Scene className="l51-art" name="bps-book" width={320} height={240} />}
        <strong>{name}</strong>
        {animals.length} ekor
      </button>
      {open ? (
        <div className="l51-page">
          <p>{head}</p>
          <ul>
            {animals.map((animal, i) => (
              <li key={i}>
                <Scene className="l51-art" name={`${animal}-small`} alt={ANIMAL_NAMES[animal]} width={108} height={108} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function RabiesScene({
  notebooks,
  change,
  sent,
  outcome,
  onChange,
}: {
  readonly notebooks: readonly Notebook[];
  readonly change: Change;
  readonly sent: boolean;
  readonly outcome: Outcome | null;
  readonly onChange: (next: Partial<Change>) => void;
}) {
  const scene = RABIES_SCENES[outcome && change.direction ? change.direction : "right"];
  return (
    <>
      {sent ? (
        <Strip key="sent" art={<Scene className="l51-art" name={scene.art} width={272} height={204} />} wrong={outcome !== null}>
          {scene.words}
        </Strip>
      ) : (
        <Strip key="asked" art={<Person className="l51-asker" name="head" mood="thinking" />}>
          Pak Kepala bertanya: “Dihitung dengan cara yang sama, vaksinasi rabies naik atau turun berapa dari tahun lalu?”
        </Strip>
      )}
      <div className="l51-books">
        {notebooks.map((notebook) => (
          <Book key={notebook.name} {...notebook} />
        ))}
      </div>
      <div className="l51-report">
        <p>Dibanding tahun lalu</p>
        <div className="l51-directions" role="group" aria-label="Dibanding tahun lalu">
          {DIRECTIONS.map((direction) => (
            <button
              key={direction}
              type="button"
              className="l51-button"
              aria-pressed={change.direction === direction}
              disabled={sent}
              onClick={() => onChange({ direction })}
            >
              {DIRECTION_WORDS[direction]}
            </button>
          ))}
        </div>
        {change.direction === "same" ? null : (
          <p className="l51-amount">
            <AmountInput name="Berapa ekor" value={change.amount} locked={sent} framed={outcome !== null} onChange={(amount) => onChange({ amount })} />
            ekor
          </p>
        )}
      </div>
    </>
  );
}

/* ---------- Screen 4 ---------- */

function DonorScene({
  register,
  answers,
  onChange,
}: {
  readonly register: readonly DonorRow[];
  readonly answers: Readonly<Record<DonorColumn, string>>;
  readonly onChange: (next: Partial<Record<DonorColumn, string>>) => void;
}) {
  return (
    <div className="l51-donors">
      <table className="l51-register">
        <caption>Buku donor darah</caption>
        <thead>
          <tr>
            <th scope="col">Bulan</th>
            <th scope="col">Nama</th>
            <th scope="col">Darahnya</th>
            <th scope="col">Pertama kali</th>
          </tr>
        </thead>
        <tbody>
          {register.map(({ month, name, taken, firstTime }, i) => (
            <tr key={i}>
              <td>{month}</td>
              <td>{name}</td>
              <td>{taken ? "diambil" : "ditolak"}</td>
              <td>{firstTime ? "ya" : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="l51-template" role="group" aria-label="Templat yang diminta">
        {DONOR_COLUMNS.map((column) => {
          const { name, definition } = DONOR_COLUMN_WORDS[column];
          return (
            <div key={column}>
              <label htmlFor={`l51-${column}`}>{name}</label>
              <p>{definition}</p>
              <AmountInput id={`l51-${column}`} value={answers[column]} locked={false} onChange={(text) => onChange({ [column]: text })} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** What was made or needed because of the figure, and who lives with it. */
const PIECES: Readonly<Record<DonorColumn, { readonly art: string; readonly who: PersonName }>> = {
  bags: { art: "blood-bag", who: "driver" },
  donors: { art: "gift-box", who: "resident" },
  fresh: { art: "donor-card", who: "analyst" },
};

/** Pictures that only show after an answer. */
const LATER_PICTURES = [
  ...["kiosk-new", "kiosk-counter-empty", "rain-umbrella", "rain-drops", "public-toilet", "dog-small", "cat-small"].map(sceneSrc),
  ...Object.values(IDLE).map(({ art }) => sceneSrc(art)),
  ...Object.values(RABIES_SCENES).map(({ art }) => sceneSrc(art)),
  ...Object.values(PIECES).map(({ art }) => sceneSrc(art)),
  ...new Set(Object.values(SELLERS).flatMap((name) => [personSrc(name, "glad"), personSrc(name, "worried")])),
];
/** Nobody counts more than these on the stage. */
const MOST_PIECES = 12;

function DonorResults({ results }: { readonly results: readonly DonorResult[] }) {
  return (
    <section className="ila-card" aria-label="Yang terjadi dengan tiga angkamu">
      <ul className="l51-outcomes">
        {results.map(({ column, right, label, yours, real, why }) => (
          <li key={column} className={right ? "l51-outcome--right" : "l51-outcome--wrong"}>
            <Person name={PIECES[column].who} mood={right ? "glad" : "worried"} />
            <h2>{DONOR_COLUMN_WORDS[column].name}</h2>
            <div className="l51-pieces" aria-hidden="true">
              {Array.from({ length: Math.min(MOST_PIECES, Math.max(yours, real)) }, (_, i) => (
                <Scene key={i} className={i < Math.min(yours, real) ? "" : "l51-odd"} name={PIECES[column].art} width={56} height={60} />
              ))}
            </div>
            <p>{label}</p>
            {right ? null : (
              <dl>
                <dt>Tulisanmu</dt>
                <dd>{writeNumber(yours)}</dd>
                <dt>Menurut bukunya</dt>
                <dd>{real}</dd>
              </dl>
            )}
            {why ? <p>{why}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  /** In the order in which the numbers were given. */
  readonly tagged: readonly number[];
  readonly memo: readonly SentenceId[];
  readonly change: Change;
  readonly donors: Readonly<Record<DonorColumn, string>>;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  tagged: [],
  memo: [],
  change: EMPTY_CHANGE,
  donors: { bags: "", donors: "", fresh: "" },
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_51_TOTAL_STEPS }, () => newWork(0));

export function Langkah51({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-5-1", LESSON_51_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  usePicturesReady(LATER_PICTURES);

  const save = () => {
    completeLangkah(5, 1)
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

  /** The result card and the button after sending, on the first three screens. */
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
    const market = marketOf(round);
    instruction = {
      task: "Bagikan nomor untuk pasar sementara.",
      how: "Satu nomor berarti satu tempat. Ketuk gambarnya kalau kamu mau tahu siapa yang ada di situ.",
    };
    if (sent) {
      hint = {
        explain: "Bentuk tempatnya tidak menunjukkan siapa yang berjualan. Ketuk semua gambarnya, lalu baca keterangannya dan nama orangnya.",
        ask: "Apakah ada yang berjualan di sini, dan apakah orang itu sudah dapat nomor?",
      };
      judge(marketOutcome(market, work.tagged), "Coba di pasar lain", {
        kind: "right",
        label: "Setiap penjual dapat satu tempat.",
        whyText: "Kamu menghitung orang yang berjualan, bukan kios atau mejanya.",
      });
    } else {
      primaryLabel = "Kirim nomornya";
      primaryDisabled = work.tagged.length === 0;
    }
    screen = (
      <section className="ila-card l51-stage" aria-label={sent ? "Pasar sementara" : "Pasar yang diperbaiki"}>
        {sent ? (
          <NewMarket market={market} tagged={work.tagged} />
        ) : (
          <OldMarket key={round} market={market} tagged={work.tagged} onChange={(tagged) => change({ tagged })} />
        )}
      </section>
    );
  } else if (step === 1) {
    const current = memoCaseOf(round);
    const outcome = memoOutcome(current, work.memo);
    instruction = {
      task: "Tulis memo untuk Rudi dan Sari.",
      how: "Mereka menghitung pedagang di dua pasar. Tambahkan paling banyak tiga kalimat, lalu kirim memonya.",
    };
    if (sent) {
      const [rudi, sari] = OFFICERS.map((officer) => officerCount(current, work.memo, officer));
      hint = {
        explain: "Rudi dan Sari hanya punya memomu untuk memutuskan siapa yang dihitung. Baca tulisan di bawah gambar kedua pasar, lalu cari kalimat tentang orang-orang itu.",
        ask: "Siapa di gambar itu yang bisa dihitung Rudi, tetapi tidak oleh Sari?",
      };
      judge(outcome, "Coba di dua pasar lain", {
        kind: "right",
        label: `Toiletnya dibangun di ${current.markets.sari.place}, ${sari} lawan ${rudi}.`,
        whyText: "Rudi dan Sari memakai batas yang sama, jadi angka mereka bisa dibandingkan.",
        term: {
          lead: "Penjelasan yang memberi batas apa yang masuk dan apa yang tidak namanya",
          name: "Definisi",
        },
      });
    } else {
      primaryLabel = "Kirim memonya";
    }
    screen = (
      <section className="ila-card l51-stage" aria-label="Dua pasar dan memomu">
        <MemoScene
          current={current}
          offered={sentencesOf(round)}
          memo={work.memo}
          sent={sent}
          right={outcome === null}
          onChange={(memo) => change({ memo })}
        />
      </section>
    );
  } else if (step === 2) {
    const current = rabiesCaseOf(round);
    const outcome = sent ? rabiesOutcome(current, work.change) : null;
    instruction = {
      task: "Jawab pertanyaan Pak Kepala.",
      how: "Ada dua buku catatan vaksinasi rabies, dan keduanya bisa dibuka. Tulis naik atau turun berapa.",
    };
    if (sent) {
      hint = {
        explain: "Angka di sampul menghitung semua hewan di buku itu. Ketuk kedua bukunya, lalu bandingkan tulisan “Yang dicatat” di atas halamannya.",
        ask: "Hewan apa yang dicatat di kedua tahun, dan berapa banyaknya di tiap buku?",
      };
      judge(outcome, "Buka dua buku lain", {
        kind: "right",
        label: `${changeWords(dogChange(current))}.`,
        whyText: `Anjing dicatat di kedua tahun: ${current.lastDogs}, lalu ${current.dogs}. Kucing baru dicatat tahun ini. Kalau definisinya berubah, angkanya tidak bisa langsung dibandingkan.`,
      });
    } else {
      primaryLabel = "Kirim jawabannya";
      primaryDisabled = !canReport(work.change);
    }
    screen = (
      <section className="ila-card l51-stage" aria-label="Dua buku vaksinasi rabies">
        <RabiesScene
          key={round}
          notebooks={notebooksOf(current)}
          change={work.change}
          sent={sent}
          outcome={outcome}
          onChange={(next) => change({ change: { ...work.change, ...next } })}
        />
      </section>
    );
  } else {
    const register = registerOf(round);
    const { donors } = work;
    if (!sent) {
      instruction = {
        task: "Isi tiga kolom dari satu buku.",
        how: "Ketiganya diambil dari buku donor darah yang sama. Isi semuanya, lalu kirim sekaligus.",
      };
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = DONOR_COLUMNS.some((column) => Number.isNaN(readWhole(donors[column])));
      screen = (
        <section className="ila-card l51-stage" aria-label="Buku donor darah dan templatnya">
          <DonorScene register={register} answers={donors} onChange={(next) => change({ donors: { ...donors, ...next } })} />
        </section>
      );
    } else {
      const results = DONOR_COLUMNS.map((column) => donorResult(register, column, donors[column]));
      const missed = donorsMissed(results);
      if (missed) {
        hint = {
          explain: "Satu baris berarti satu kedatangan, jadi nama yang sama bisa muncul lagi. Untuk tiap kolom, baca penjelasan di bawah judulnya, lalu periksa semua baris bukunya.",
          ask: "Menurut penjelasan itu, apakah baris ini ikut dihitung?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Terima buku baru";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Satu buku, tiga angka yang cocok.",
          whyText: "Angkanya berbeda karena tiap kolom punya definisinya sendiri.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <DonorResults results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="5.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_51_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan tiga angkamu."}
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
