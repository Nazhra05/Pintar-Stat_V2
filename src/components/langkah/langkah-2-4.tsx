"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
  type IlaInstructionText,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { calculatorResult, readNumber, writeNumber } from "@/domain/learning/calculator";
import {
  BOOKS_PER_VISITOR,
  EMPTY_REPORT,
  GIFTS,
  LESSON_24_TOTAL_STEPS,
  OWN_POST,
  POST_NAMES,
  bookCaseOf,
  bookHint,
  bookOutcome,
  booksAfter,
  calendarOf,
  canSendPosts,
  certificateResult,
  chairCaseOf,
  chairHint,
  chairOutcome,
  chairsResult,
  changeHint,
  changeOutcome,
  differenceOf,
  extraChairs,
  guestsOf,
  lowOf,
  monthHint,
  monthName,
  monthOutcome,
  percentOf,
  postsHint,
  postsOf,
  realWords,
  reportResult,
  reportWords,
  withoutSign,
  type Calendar,
  type Direction,
  type Gift,
  type MonthPicture,
  type Outcome,
  type Post,
  type PostReport,
  type Result,
  type Sharing,
} from "@/domain/learning/kelas-2-4";
import { CARD } from "./cards/card-2-4";
import "./langkah-2-4.css";

/* ---------- Pictures ---------- */

function Van({ broken = false }: { readonly broken?: boolean }) {
  return <Scene className="l24-van" name={broken ? "library-van-broken" : "library-van"} width={320} height={240} />;
}

const VISITOR_LOOKS = 5;

/** Visitors differ in dress and in what they wear on their head; who misses out has no color. */
function Visitor({ look, book, seat }: { readonly look: number; readonly book?: "has" | "without"; readonly seat?: "sitting" | "standing" }) {
  const without = book === "without" || seat === "standing";
  let holds = "";
  if (book === "has") holds = "-books";
  if (seat === "sitting") holds = "-seated";
  return (
    <span
      className={`l24-person ${without ? "l24-person--without" : ""}`}
      style={{ animationDelay: `${Math.min(look * 18, 600)}ms` }}
    >
      <Scene name={`visitor-${look % VISITOR_LOOKS}${holds}`} width={72} height={108} />
    </span>
  );
}

function Chair({ empty }: { readonly empty: boolean }) {
  return (
    <span className="l24-person">
      <Scene name={empty ? "yard-chair-empty" : "yard-chair"} width={72} height={108} />
    </span>
  );
}

const MONTH_SCENES: Readonly<Record<MonthPicture | "asking" | "returned" | "found", string>> = {
  asking: "library-van",
  found: "library-van",
  garage: "van-in-garage",
  swapped: "books-in-storage",
  waiting: "waiting-for-van",
  returned: "report-returned",
};

const POST_PICTURES = ["reading-post-blue", "reading-post-green", "reading-post-purple"];

/** A reading post: a small open hut with a shelf. */
function Hut({ look }: { readonly look: number }) {
  return <Scene className="l24-hut" name={POST_PICTURES[look]} width={320} height={240} />;
}

const GIFT_PICTURES: Readonly<Record<Gift, string>> = { chairs: "stacked-chairs", certificate: "certificate" };

function GiftArt({ gift }: { readonly gift: Gift }) {
  return <Scene className="l24-gift-art" name={GIFT_PICTURES[gift]} width={224} height={168} />;
}

/* ---------- Naik or Turun ---------- */

function DirectionChoice({
  value,
  locked,
  onChange,
}: {
  readonly value: Direction | null;
  readonly locked: boolean;
  readonly onChange: (direction: Direction) => void;
}) {
  return (
    <span className="l24-direction" role="group" aria-label="Naik atau turun">
      {(["up", "down"] as const).map((direction) => (
        <button
          key={direction}
          type="button"
          aria-pressed={value === direction}
          disabled={locked}
          onClick={() => onChange(direction)}
        >
          {direction === "up" ? "Naik" : "Turun"}
        </button>
      ))}
    </span>
  );
}

/* ---------- Screen 1 ---------- */

const PEOPLE_PER_BOOK_PICTURE = 10;

function BookScene({ round, percent }: { readonly round: number; readonly percent: number | null }) {
  const current = bookCaseOf(round);
  const { before, now } = current;
  const books = percent === null ? null : booksAfter(current, percent);
  const needed = now * BOOKS_PER_VISITOR;
  const served = books === null ? 0 : Math.min(now, Math.floor(books / BOOKS_PER_VISITOR));
  const off = books !== null && books !== needed;
  let words = `Tiap orang meminjam dua buku. Satu gambar untuk ${PEOPLE_PER_BOOK_PICTURE} orang.`;
  if (books !== null) {
    if (books < needed) words = `${served} orang pulang membawa dua buku.`;
    else words = books > needed ? `Semua orang dapat, dan ${writeNumber(books - needed)} buku tersisa.` : "Semua orang pulang membawa dua buku.";
  }
  return (
    <div className="l24-scene">
      <div className="l24-road">
        <Van />
        <table className="l24-table">
          <thead>
            <tr>
              <th scope="col">Tahun</th>
              <th scope="col">Pengunjung (orang)</th>
              <th scope="col">Buku (buah)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Tahun lalu</th>
              <td>{before}</td>
              <td>{before * BOOKS_PER_VISITOR}</td>
            </tr>
            <tr>
              <th scope="row">Tahun ini</th>
              <td>{now}</td>
              <td className={off ? "l24-here" : ""}>{books === null ? "?" : writeNumber(books)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="l24-crowd" key={books === null ? "waiting" : "served"}>
        {Array.from({ length: now / PEOPLE_PER_BOOK_PICTURE }, (_, i) => (
          <Visitor
            key={i}
            look={i}
            book={books === null ? undefined : (i + 1) * PEOPLE_PER_BOOK_PICTURE <= served ? "has" : "without"}
          />
        ))}
        {books !== null && books > needed ? <Scene className="l24-pile" name="books-left-over" width={240} height={180} /> : null}
      </div>
      <p>{words}</p>
    </div>
  );
}

/* ---------- Screen 2 ---------- */

const PEOPLE_PER_CHAIR_PICTURE = 5;
/** More chairs than this no longer fit in the yard; the number below it stays exact. */
const MOST_CHAIR_PICTURES = 60;

function ChairScene({ round, chairs, sent }: { readonly round: number; readonly chairs: number; readonly sent: boolean }) {
  const current = chairCaseOf(round);
  const { usual, percent } = current;
  const guests = guestsOf(current);
  const seated = sent ? Math.floor(Math.min(chairs, guests) / PEOPLE_PER_CHAIR_PICTURE) : 0;
  const standing = sent ? guests / PEOPLE_PER_CHAIR_PICTURE - seated : 0;
  const empty = Math.min(
    MOST_CHAIR_PICTURES - seated,
    Math.ceil((sent ? Math.max(0, chairs - guests) : chairs) / PEOPLE_PER_CHAIR_PICTURE)
  );
  const months = [
    { name: "Biasanya", what: "mobil datang", visitors: usual, known: true },
    { name: "Bulan lalu", what: "mobil rusak,", change: `turun ${percent}%`, visitors: lowOf(current), known: sent },
    { name: "Bulan ini", what: "mobil jalan,", change: `naik ${percent}%`, visitors: guests, known: sent },
  ];
  return (
    <div className="l24-scene">
      <ol className="l24-story">
        {months.map(({ name, what, change, visitors, known }, i) => (
          <li key={name}>
            <Van broken={i === 1} />
            <h2>{name}</h2>
            <p>
              {what} {change ? <b>{change}</b> : null}
            </p>
            <strong>{known ? `${visitors} orang` : "? orang"}</strong>
          </li>
        ))}
      </ol>
      <div
        className="l24-yard"
        role="img"
        aria-label={sent ? `${guests} orang datang, ${writeNumber(chairs)} kursi` : `${writeNumber(chairs)} kursi di halaman`}
      >
        {Array.from({ length: seated }, (_, i) => (
          <Visitor key={`seated-${i}`} look={i} seat="sitting" />
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <Chair key={`empty-${i}`} empty={sent} />
        ))}
        {Array.from({ length: standing }, (_, i) => (
          <Visitor key={`standing-${i}`} look={seated + i} seat="standing" />
        ))}
      </div>
      <p>
        {sent
          ? `${guests} orang datang, kursinya ${writeNumber(chairs)}.`
          : `Satu gambar untuk ${PEOPLE_PER_CHAIR_PICTURE} kursi.`}
      </p>
    </div>
  );
}

/* ---------- Screen 3 ---------- */

const PICTURE_WORDS: Readonly<Record<MonthPicture, string>> = {
  garage: "Mobil kedua tidak pernah keluar garasi.",
  swapped: "Buku yang masih bagus masuk gudang.",
  waiting: "Di satu nagari, orang masih menunggu mobilnya.",
};
/** Room for the number on top of the highest bar, in percent. */
const HIGHEST_BAR = 84;

function CalendarScene({
  calendar,
  chosen,
  outcome,
  returned,
  locked,
  done,
  onChoose,
}: {
  readonly calendar: Calendar;
  readonly chosen: number | null;
  /** What came of another month. */
  readonly outcome: { readonly picture: MonthPicture } | null;
  /** The month was fair, the figure was not right. */
  readonly returned: boolean;
  readonly locked: boolean;
  readonly done: boolean;
  readonly onChoose: (month: number) => void;
}) {
  const now = calendar[12];
  const most = Math.max(...calendar.map(({ visitors }) => visitors));
  const years = calendar.filter(({ lastYear }) => lastYear).length;
  let picture: keyof typeof MONTH_SCENES = "asking";
  let mood: Mood = "usual";
  let words = `${now.name} ini datang ${now.visitors} orang. Kantor menunggu kabarmu.`;
  if (outcome) [picture, mood, words] = [outcome.picture, "worried", PICTURE_WORDS[outcome.picture]];
  else if (returned) [picture, mood, words] = ["returned", "worried", "Laporannya kembali ke mejamu."];
  else if (done) [picture, mood, words] = ["found", "glad", "Mobilnya kembali mendatangi nagari itu."];
  return (
    <div className="l24-scene">
      <div className={`l24-strip ${mood === "worried" ? "l24-strip--wrong" : ""}`}>
        <Scene key={picture} className="l24-month-scene" name={MONTH_SCENES[picture]} width={320} height={240} />
        <p>{words}</p>
        <Person className="l24-office" name="head" mood={mood} />
      </div>
      <div className="l24-chart" role="group" aria-label="Pengunjung tiap bulan">
        {calendar.map((month, i) => {
          const { name, visitors, fact } = month;
          const contest = fact === "lomba membaca";
          const bar = (
            <>
              <span className="l24-bar-room">
                {fact && !contest ? <em>{fact}</em> : null}
                <b>{visitors}</b>
                <span className="l24-bar" style={{ height: `${(visitors / most) * HIGHEST_BAR}%` }}>
                  {contest ? <em>{fact}</em> : null}
                </span>
              </span>
              <span>{name.slice(0, 3)}</span>
            </>
          );
          const label = `${monthName(month)}, ${visitors} orang${fact ? `, ${fact}` : ""}`;
          if (i === 12) {
            return (
              <div key={i} className="l24-month l24-month--now" role="img" aria-label={`Sekarang: ${label}`}>
                {bar}
              </div>
            );
          }
          return (
            <button
              key={i}
              type="button"
              className={`l24-month ${outcome && chosen === i ? "l24-here" : ""}`}
              aria-label={label}
              aria-pressed={chosen === i}
              disabled={locked}
              onClick={() => onChoose(i)}
            >
              {bar}
            </button>
          );
        })}
        <p style={{ gridColumn: `1 / span ${years}` }}>Tahun lalu</p>
        <p style={{ gridColumn: `${years + 1} / span ${13 - years}` }}>{years > 11 ? "Ini" : "Tahun ini"}</p>
      </div>
    </div>
  );
}

/* ---------- Screen 4 ---------- */

const PLACED_WORDS: Readonly<Record<Gift, string>> = { chairs: "kursi", certificate: "piagam" };

function postAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l24-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-post]"), info);
}

/** Tap it and then a post, or drag it there. Once it lies at a post, a tap takes it back. */
function GiftTile({
  gift,
  words,
  held,
  at,
  onTap,
  onLift,
  onHover,
  onDrop,
}: {
  readonly gift: Gift;
  readonly words: string;
  readonly held: boolean;
  /** The name of the post where it lies. */
  readonly at: string | null;
  readonly onTap: () => void;
  readonly onLift: () => void;
  readonly onHover: (post: number | null) => void;
  readonly onDrop: (post: number | null) => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l24-gift"
      aria-label={at === null ? `Pegang ${words}` : `Ambil kembali ${words} dari ${at}`}
      aria-pressed={at === null ? held : undefined}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
        onLift();
      }}
      onDrag={(event, info) => onHover(postAt(event, info))}
      onDragEnd={(event, info) => onDrop(postAt(event, info))}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <GiftArt gift={gift} />
      <span>{at === null ? words : PLACED_WORDS[gift]}</span>
    </motion.button>
  );
}

function SharingScene({
  posts,
  report,
  sharing,
  onShare,
}: {
  readonly posts: readonly Post[];
  readonly report: PostReport;
  readonly sharing: Sharing;
  readonly onShare: (gift: Gift, post: number | null) => void;
}) {
  const [held, setHeld] = useState<Gift | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const words: Readonly<Record<Gift, string>> = {
    chairs: `${extraChairs(posts)} kursi tambahan`,
    certificate: "piagam tumbuh paling cepat",
  };
  const give = (gift: Gift, post: number | null) => {
    if (post !== null) onShare(gift, post);
    setHeld(null);
    setOver(null);
  };
  const tile = (gift: Gift) => {
    const at = sharing[gift];
    return (
      <GiftTile
        key={gift}
        gift={gift}
        words={words[gift]}
        held={held === gift}
        at={at === null ? null : posts[at].name}
        onTap={() => (at === null ? setHeld(held === gift ? null : gift) : onShare(gift, null))}
        onLift={() => setHeld(gift)}
        onHover={setOver}
        onDrop={(post) => give(gift, post)}
      />
    );
  };
  return (
    <>
      <p className="l24-words">Tahun lalu kursi di tiap pos pas, satu untuk tiap orang.</p>
      {/* Above the posts, where an open calculator does not cover it */}
      <div className="l24-tray" role="group" aria-label="Yang dibagikan">
        {GIFTS.map((gift) => (sharing[gift] === null ? tile(gift) : <span key={gift} />))}
      </div>
      <div className="l24-posts">
        {posts.map((post, i) => (
          <div
            key={post.name}
            data-post={i}
            className={`l24-post ${over === i ? "l24-post--over" : ""}`}
            role="group"
            aria-label={`Pos ${post.name}`}
          >
            <Hut look={i} />
            <h2>{post.name}</h2>
            <p>
              {post.before} jadi {post.now} orang
            </p>
            <p>{i === OWN_POST ? (reportWords(report) ?? "belum kamu isi") : realWords(post)}</p>
            <div className="l24-slot">{GIFTS.filter((gift) => sharing[gift] === i).map(tile)}</div>
            {held !== null ? (
              <button
                type="button"
                className="l24-give"
                aria-label={`Berikan ke ${post.name}`}
                onClick={() => give(held, i)}
              />
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}

function Results({ results }: { readonly results: readonly { readonly art: ReactNode; readonly result: Result }[] }) {
  return (
    <section className="ila-card" aria-label="Hasil laporanmu">
      <ul className="l24-outcomes">
        {results.map(({ art, result }) => (
          <li key={result.label} className={result.right ? "l24-outcome--right" : "l24-outcome--wrong"}>
            {art}
            <div>
              <p>
                <strong>{result.label}</strong>
              </p>
              {result.yours ? (
                <dl>
                  <dt>Laporanmu</dt>
                  <dd>{result.yours}</dd>
                  <dt>Seharusnya</dt>
                  <dd>{result.real}</dd>
                </dl>
              ) : null}
              {result.why ? <p>{result.why}</p> : null}
            </div>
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
  readonly amount: string;
  readonly month: number | null;
  /** Screen 3: the month was fair, now the change is worked out. */
  readonly compared: boolean;
  readonly direction: Direction | null;
  readonly report: PostReport;
  readonly sharing: Sharing;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  amount: "",
  month: null,
  compared: false,
  direction: null,
  report: EMPTY_REPORT,
  sharing: { chairs: null, certificate: null },
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_24_TOTAL_STEPS }, () => newWork(0));
const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];
/** Screen 4: the report of the own post, then the chairs and the certificate. */
const POST_VIEWS = [`Laporan ${POST_NAMES[OWN_POST]}`, "Kursi dan piagam"];

export function Langkah24({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-2-4", LESSON_24_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  const [view, setView] = useState(0);

  usePicturesReady([
    ...["", "-books", "-seated"].flatMap((holds) =>
      Array.from({ length: VISITOR_LOOKS }, (_, look) => sceneSrc(`visitor-${look}${holds}`))
    ),
    ...["yard-chair-empty", "books-left-over", ...Object.values(MONTH_SCENES)].map(sceneSrc),
    personSrc("head", "glad"),
    personSrc("head", "worried"),
  ]);

  const save = () => {
    completeLangkah(2, 4)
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

  const goTo = (next: number) => {
    setStep(next);
  };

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

  const field = (name: string, value: string, onChange: (value: string) => void, framed = false) => (
    <AmountInput
      name={name}
      value={value}
      locked={work.sent}
      framed={framed}
      read={(calculator) => calculatorResult(withoutSign(calculator))}
      onChange={onChange}
    />
  );
  const GROWTH = "Selisih dibagi angka sebelum berubah, lalu dikali 100.";

  let instruction: IlaInstructionText | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode = null;

  /** The result card and the button of the first three screens. */
  const judge = (sendLabel: string, ready: boolean, outcome: Outcome | null, right: IlaDockFeedback) => {
    if (!work.sent) {
      primaryLabel = sendLabel;
      primaryDisabled = !ready;
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Coba dengan angka baru";
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => goTo(step + 1);
    }
  };
  const amount = readNumber(work.amount);
  const filled = !Number.isNaN(amount);

  if (step === 0) {
    const current = bookCaseOf(work.round);
    const { before } = current;
    const [difference, percent] = [differenceOf(current), writeNumber(percentOf(current))];
    const outcome = work.sent ? bookOutcome(current, amount) : null;
    instruction = {
      task: "Tambah buku di perpustakaan keliling.",
      onStage: "Berapa persen pengunjung naik? Buku ditambah sebesar itu, dan harus pas.",
      how: "Tulis persennya, lalu lihat siapa yang dapat buku.",
    };
    if (outcome) hint = bookHint(current, amount);
    judge("Tambah bukunya", filled, outcome, {
      kind: "right",
      label: "Semua orang dapat buku.",
      whyText: `Tahun lalu ${before} orang, lalu bertambah ${difference}. ${difference} dari ${before} itu ${percent}%.`,
      term: { lead: "Perubahan dalam persen dari keadaan sebelumnya namanya", name: "Pertumbuhan" },
    });
    screen = (
      <section className="ila-card l24-stage" aria-label="Perpustakaan keliling">
        <BookScene round={work.round} percent={work.sent ? amount : null} />
        <div className="l24-sentence">
          <p>
            Pengunjung naik {field("Pengunjung naik berapa persen", work.amount, (next) => change({ amount: next }), outcome !== null)} %
          </p>
        </div>
      </section>
    );
  } else if (step === 1) {
    const current = chairCaseOf(work.round);
    const { usual, percent } = current;
    const [low, guests] = [lowOf(current), guestsOf(current)];
    const chairs = filled ? Math.round(amount) : 0;
    const outcome = work.sent ? chairOutcome(current, chairs) : null;
    instruction = {
      task: "Pinjam kursi untuk perpustakaan keliling.",
      onStage: "Berapa orang datang bulan ini? Siapkan satu kursi untuk tiap orang.",
      how: "Tulis berapa kursi yang kamu pinjam dari balai nagari.",
    };
    if (outcome) hint = chairHint(current, chairs);
    judge("Siapkan kursinya", filled, outcome, {
      kind: "right",
      label: "Semua orang duduk, tidak ada kursi kosong.",
      whyText: `Turun ${percent}% dari ${usual} jadi ${low}. Naik ${percent}% dari ${low} jadi ${guests}. Persennya sama, tetapi dihitung dari angka yang berbeda.`,
    });
    screen = (
      <section className="ila-card l24-stage" aria-label="Kursi untuk pengunjung">
        <ChairScene round={work.round} chairs={chairs} sent={work.sent} />
        <div className="l24-sentence">
          <p>
            Pinjam {field("Jumlah kursi yang dipinjam", work.amount, (next) => change({ amount: next }), outcome !== null)} kursi
          </p>
        </div>
      </section>
    );
  } else if (step === 2) {
    const calendar = calendarOf(work.round);
    const now = calendar[12];
    const { month, direction, compared, sent } = work;
    const [first, second] = calendar;
    const outcome = sent && !compared && month !== null ? monthOutcome(calendar, month) : null;
    const report = direction !== null && filled ? { direction, percent: amount } : null;
    const returned = sent && compared && report ? changeOutcome(calendar, report) : null;
    instruction = {
      task: "Laporkan perubahan pengunjung bulan ini.",
      ...(compared
        ? {
            onStage: `Berapa persen berubah, dari ${monthName(first)} ke ${now.name} ini?`,
            how: "Pilih naik atau turun, lalu tulis persennya.",
          }
        : {
            onStage: `Dengan bulan mana ${now.name} ini paling adil dibandingkan?`,
            how: "Ketuk bulan pembandingnya. Kantor bertindak menurut pilihanmu.",
          }),
    };
    if (compared) {
      if (report && returned) hint = changeHint(calendar, report);
      judge("Kirim laporan", report !== null, returned, {
        kind: "right",
        label: "Kantor tahu apa yang berubah.",
        whyText: `Dibanding ${monthName(first)} turun ${writeNumber(percentOf({ before: first.visitors, now: now.visitors }))}%. Ternyata sejak ${monthName(second)} satu nagari tidak lagi didatangi.`,
      });
    } else {
      if (month !== null && outcome) hint = monthHint(calendar, month, outcome.picture);
      judge("Bandingkan", month !== null, outcome, {
        kind: "right",
        label: `${monthName(first)}, musim yang sama.`,
        whyText: "Bulan lain bisa ramai atau sepi karena libur dan lomba, bukan karena ada yang berubah.",
        term: {
          lead: "Bulan yang kamu pilih tadi jadi",
          name: "waktu pembanding",
          note: "Sebutkan di laporanmu, supaya pembaca tahu dibanding kapan.",
        },
      });
      if (sent && !outcome) {
        primaryLabel = "Hitung perubahannya";
        onPrimary = () => change({ compared: true, sent: false });
      }
    }
    screen = (
      <section className="ila-card l24-stage" aria-label="Pengunjung tiap bulan">
        <CalendarScene
          calendar={calendar}
          chosen={month}
          outcome={outcome}
          returned={returned !== null}
          locked={sent || compared}
          done={sent && compared}
          onChoose={(next) => change({ month: next })}
        />
        <div className="l24-sentence">
          <p aria-live="polite">
            Dibanding <strong>{month === null ? "bulan yang kamu ketuk" : monthName(calendar[month])}</strong>
            {compared ? `, ${now.name} ini` : null}
          </p>
          {compared ? (
            <p>
              <DirectionChoice value={direction} locked={sent} onChange={(next) => change({ direction: next })} />
              {field("Berubah berapa persen", work.amount, (next) => change({ amount: next }), returned !== null)}%
            </p>
          ) : null}
        </div>
      </section>
    );
  } else if (!work.sent) {
    const posts = postsOf(work.round);
    const { report, sharing } = work;
    const own = posts[OWN_POST];
    instruction = {
      task: work.round === 0 ? "Laporkan tiga pos baca." : "Laporkan tiga pos baca yang baru.",
      ...(view === 0
        ? {
            onStage: `Berapa perubahan pengunjung di ${own.name}, dalam orang dan persen?`,
            how: "Dua pos lain sudah dihitung rekanmu. Sesudah ini, bagikan kursi dan piagamnya.",
          }
        : {
            onStage: `${extraChairs(posts)} kursi dan satu piagam: pos mana yang mendapatkannya?`,
            how: "Ketuk atau seret ke posnya, lalu kirim semuanya.",
          }),
    };
    if (view === 0) {
      primaryLabel = "Bagikan kursi dan piagam";
      onPrimary = () => showView(1);
    } else {
      primaryLabel = "Kirim semuanya";
      primaryDisabled = !canSendPosts(report, sharing);
    }
    const setReport = (next: Partial<PostReport>) => change({ report: { ...report, ...next } });
    screen = (
      <section className="ila-card l24-stage" aria-label="Tiga pos baca">
        <div className="l24-tabs" role="group" aria-label="Pilih yang mau diisi">
          {POST_VIEWS.map((name, i) => (
            <button key={name} type="button" className="l24-tab" aria-pressed={i === view} onClick={() => showView(i)}>
              {name}
            </button>
          ))}
        </div>
        {view === 0 ? (
          <>
            <div className="l24-road">
              <Hut look={OWN_POST} />
              <table className="l24-table">
                <caption className="ila-sr-only">Pengunjung pos {own.name}</caption>
                <thead>
                  <tr>
                    <th scope="col">Tahun</th>
                    <th scope="col">Pengunjung (orang)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Tahun lalu</th>
                    <td>{own.before}</td>
                  </tr>
                  <tr>
                    <th scope="row">Tahun ini</th>
                    <td>{own.now}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="l24-sentence">
              <p>
                <DirectionChoice
                  value={report.direction}
                  locked={false}
                  onChange={(direction) => setReport({ direction })}
                />
              </p>
              <p>
                {field("Selisih orang", report.amount, (next) => setReport({ amount: next }))} orang, atau
              </p>
              <p>{field("Selisih dalam persen", report.percent, (next) => setReport({ percent: next }))} %</p>
            </div>
          </>
        ) : (
          <SharingScene
            posts={posts}
            report={report}
            sharing={sharing}
            onShare={(gift, post) => change({ sharing: { ...sharing, [gift]: post } })}
          />
        )}
      </section>
    );
  } else {
    const posts = postsOf(work.round);
    const { chairs, certificate } = work.sharing;
    const results = [
      ...(chairs === null ? [] : [{ art: <GiftArt gift="chairs" />, result: chairsResult(posts, chairs) }]),
      ...(certificate === null
        ? []
        : [{ art: <GiftArt gift="certificate" />, result: certificateResult(posts, certificate) }]),
      { art: <Hut look={OWN_POST} />, result: reportResult(posts[OWN_POST], work.report) },
    ];
    const missed = results.filter(({ result }) => !result.right).length;
    if (missed > 0) {
      hint = postsHint(posts, work.report, work.sharing);
      feedback = { kind: "wrong", label: `${COUNT_WORDS[missed]} hal belum pas.` };
      primaryLabel = "Terima tiga pos baru";
      onPrimary = nextRound;
    } else {
      feedback = {
        kind: "right",
        label: "Laporan dan pembagiannya pas.",
        whyText:
          "Kursi mengikuti jumlah orang yang bertambah, piagam mengikuti persennya. Selisih dan persen menjawab pertanyaan yang berbeda.",
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = <Results results={results} />;
  }

  return (
    <IlaShell
      title={title}
      stepId="2.4"
      howToCount={step === 1 ? "30% dari 90 dihitung begini: 90 × 30 ÷ 100." : GROWTH}
      resultCard
      currentStep={step}
      totalSteps={LESSON_24_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan laporanmu."}
      canGoBack={step > 0}
      onBack={() => (instruction && step === 3 && view > 0 ? showView(view - 1) : goTo(step - 1))}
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
