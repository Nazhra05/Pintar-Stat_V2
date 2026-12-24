import { pressKey, readNumber, writeNumber, type Calculator } from "./calculator";

/**
 * Pertumbuhan. The learner adds books by the percentage they typed, sets out chairs after a fall and
 * a rise of the same percentage, chooses the month to compare with, then reports three reading posts
 * at once and shares out chairs and a certificate.
 * Desk practice, not in the modules. Card: `docs/content/v3/12-pertumbuhan.md`.
 */

export const LESSON_24_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

export type Direction = "up" | "down";
export const DIRECTION_WORDS: Readonly<Record<Direction, string>> = { up: "naik", down: "turun" };

interface Change {
  readonly before: number;
  readonly now: number;
}

/** How many more or fewer; the direction says which. */
export function differenceOf({ before, now }: Change): number {
  return Math.abs(now - before);
}

export function percentOf(change: Change): number {
  return (differenceOf(change) / change.before) * 100;
}

function directionOf({ before, now }: Change): Direction {
  return now >= before ? "up" : "down";
}

function writePercent(value: number): string {
  return `${writeNumber(Math.round(value * 10) / 10)}%`;
}

/** A whole number may be rounded either way: 2 and 3 are both fine for 2,6. */
function closeTo(typed: number, real: number): boolean {
  const gap = Math.abs(typed - real);
  return gap <= 0.5 || (Number.isInteger(typed) && gap < 1);
}

/**
 * The calculator for a field that has Naik and Turun beside it: 80 − 100 is a difference of 20.
 * Without this the shared field turns everything below zero into 0.
 */
export function withoutSign(calculator: Calculator): Calculator {
  const done = calculator.pending && calculator.fresh ? calculator : pressKey(calculator, "=");
  return done.shown.startsWith("-") ? { shown: done.shown.slice(1), pending: null, fresh: true } : calculator;
}

/* ---------- Screen 1: more books for more visitors ---------- */

export const BOOKS_PER_VISITOR = 2;

const BOOK_CASES: readonly Change[] = [
  { before: 200, now: 250 },
  { before: 80, now: 120 },
  { before: 200, now: 280 },
  { before: 150, now: 240 },
  { before: 300, now: 390 },
  { before: 50, now: 90 },
];

export function bookCaseOf(round: number): Change {
  return BOOK_CASES[round % BOOK_CASES.length];
}

/** The books of last year, raised by the percentage of the learner. */
export function booksAfter({ before }: Change, percent: number): number {
  return Math.round(before * BOOKS_PER_VISITOR * (1 + percent / 100));
}

export function bookOutcome(current: Change, percent: number): Outcome | null {
  const books = booksAfter(current, percent);
  const old = current.before * BOOKS_PER_VISITOR;
  const over = books - current.now * BOOKS_PER_VISITOR;
  if (over === 0) return null;
  const came = `Yang datang ${current.now} orang, dan tiap orang meminjam dua.`;
  const why =
    books === old
      ? `Bukunya tetap ${writeNumber(old)}. ${came}`
      : `Naik ${writeNumber(percent)}% menambah ${writeNumber(books - old)} buku, jadi ${writeNumber(books)}. ${came}`;
  if (over > 0) return { label: `${writeNumber(over)} buku menumpuk.`, why };
  if (over === -1) return { label: "Satu orang hanya dapat satu buku.", why };
  return {
    label: `${Math.floor(-over / BOOKS_PER_VISITOR)} orang pulang tanpa buku.`,
    why: over % BOOKS_PER_VISITOR === 0 ? why : `${why} Satu orang lagi hanya dapat satu.`,
  };
}

/* ---------- Screen 2: the same percentage down and up ---------- */

export interface ChairCase {
  readonly usual: number;
  /** Down by this percentage, and up again by the same one. */
  readonly percent: number;
}

const CHAIR_CASES: readonly ChairCase[] = [
  { usual: 80, percent: 50 },
  { usual: 250, percent: 40 },
  { usual: 120, percent: 50 },
  { usual: 125, percent: 60 },
  { usual: 100, percent: 50 },
  { usual: 125, percent: 40 },
];

export function chairCaseOf(round: number): ChairCase {
  return CHAIR_CASES[round % CHAIR_CASES.length];
}

/** Last month, when the van was broken. */
export function lowOf({ usual, percent }: ChairCase): number {
  return Math.round((usual * (100 - percent)) / 100);
}

export function guestsOf(current: ChairCase): number {
  return Math.round((lowOf(current) * (100 + current.percent)) / 100);
}

export function chairOutcome(current: ChairCase, chairs: number): Outcome | null {
  const guests = guestsOf(current);
  if (chairs === guests) return null;
  if (chairs < guests) {
    return { label: `${guests - chairs} orang berdiri.`, why: `Yang datang ${guests} orang, kursinya ${writeNumber(chairs)}.` };
  }
  return {
    label: `${writeNumber(chairs - guests)} kursi kosong.`,
    why: `Yang datang ${guests} orang. Di balai nagari hari ini ada rapat, dan di sana kursinya kurang.`,
  };
}

/* ---------- Screen 3: compared with which month ---------- */

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export interface Month {
  readonly name: string;
  readonly lastYear: boolean;
  readonly visitors: number;
  /** What was going on that month, as it stands in the calendar. */
  readonly fact?: "libur sekolah" | "lomba membaca";
}

/** Thirteen months: the first has the same name as the last, and the last is now. */
export type Calendar = readonly Month[];

const CALENDAR_CASES: readonly (Change & { readonly month: string })[] = [
  { month: "Agustus", before: 160, now: 120 },
  { month: "Januari", before: 300, now: 240 },
  { month: "November", before: 200, now: 120 },
  { month: "Agustus", before: 200, now: 160 },
  { month: "Januari", before: 200, now: 120 },
  { month: "November", before: 250, now: 200 },
];
/** An ordinary month without that one nagari: almost the number of now, and never the same. */
const WIGGLES = [-2, 3, -4, 2, 4, -3];

export function calendarOf(round: number): Calendar {
  const { month, before, now } = CALENDAR_CASES[round % CALENDAR_CASES.length];
  const last = MONTHS.indexOf(month);
  return Array.from({ length: 13 }, (_, i): Month => {
    const name = MONTHS[(last + i) % 12];
    const base = { name, lastYear: last + i < 12 };
    if (i === 0) return { ...base, visitors: before };
    if (i === 12) return { ...base, visitors: now };
    if (name === "Juli") return { ...base, visitors: now / 8, fact: "libur sekolah" };
    if (name === "Desember") return { ...base, visitors: now / 4, fact: "libur sekolah" };
    if (name === "Oktober") return { ...base, visitors: now * 2, fact: "lomba membaca" };
    return { ...base, visitors: now + WIGGLES[i % WIGGLES.length] };
  });
}

/** "Juli", "Agustus tahun lalu" */
export function monthName({ name, lastYear }: Month): string {
  return lastYear ? `${name} tahun lalu` : name;
}

export interface MonthReport {
  /** Position in the calendar. */
  readonly month: number;
  readonly direction: Direction;
  readonly percent: number;
}

/** What the stage shows: a van in the garage, books that were swapped, a nagari that waits, or the report back on the desk. */
export type MonthPicture = "garage" | "swapped" | "waiting" | "returned";

function impliedVisitors(before: number, { direction, percent }: MonthReport): number {
  return Math.round(before * (1 + ((direction === "up" ? 1 : -1) * percent) / 100));
}

export function monthOutcome(calendar: Calendar, report: MonthReport): (Outcome & { readonly picture: MonthPicture }) | null {
  const chosen = calendar[report.month];
  const change = { before: chosen.visitors, now: calendar[12].visitors };
  const direction = directionOf(change);
  const implied = impliedVisitors(change.before, report);
  const fits = implied === change.now || (report.direction === direction && closeTo(report.percent, percentOf(change)));
  if (!fits) {
    const typed = `${DIRECTION_WORDS[report.direction]} ${writeNumber(report.percent)}%`;
    return {
      picture: "returned",
      label: "Laporanmu dikembalikan.",
      why:
        implied < 0
          ? `Kamu menulis ${typed}. Dari ${change.before} pengunjung, paling banyak bisa turun 100%.`
          : `Dari ${change.before} pengunjung, ${typed} berarti jadi ${writeNumber(implied)}. Padahal yang datang ${change.now}.`,
    };
  }
  if (report.month === 0) return null;
  const compared = `Hitunganmu pas: dibanding ${monthName(chosen)} ${DIRECTION_WORDS[direction]} ${writePercent(percentOf(change))}.`;
  if (chosen.fact === "libur sekolah") {
    return {
      picture: "garage",
      label: "Mobil kedua disewa, lalu diam di garasi.",
      why: `${compared} Tetapi waktu itu libur sekolah, jadi memang sepi.`,
    };
  }
  if (chosen.fact === "lomba membaca") {
    return {
      picture: "swapped",
      label: "Semua buku diganti, padahal tidak perlu.",
      why: `${compared} Tetapi waktu itu ada lomba membaca, jadi ramai sekali.`,
    };
  }
  return {
    picture: "waiting",
    label: "Di kantor tidak ada yang bertanya.",
    why: `${compared} Angkanya hampir sama. Padahal sejak ${monthName(calendar[1])} satu nagari tidak lagi didatangi.`,
  };
}

/* ---------- Screen 4: three reading posts, sent together ---------- */

export interface Post extends Change {
  readonly name: string;
}

export const POST_NAMES = ["Sangir", "Pauh Duo", "Sungai Pagu"] as const;

/** The post with the most new visitors, the one that grew fastest, and the one that shrank. */
const POST_CASES: readonly (readonly [Change, Change, Change])[] = [
  [{ before: 200, now: 240 }, { before: 10, now: 15 }, { before: 50, now: 40 }],
  [{ before: 150, now: 180 }, { before: 20, now: 32 }, { before: 80, now: 60 }],
  [{ before: 200, now: 250 }, { before: 25, now: 35 }, { before: 40, now: 30 }],
  [{ before: 300, now: 360 }, { before: 10, now: 18 }, { before: 60, now: 45 }],
  [{ before: 150, now: 195 }, { before: 20, now: 35 }, { before: 50, now: 30 }],
];

/** The names stay in their order; which of them is which moves on every round. */
export function postsOf(round: number): readonly Post[] {
  const changes = POST_CASES[round % POST_CASES.length];
  return POST_NAMES.map((name, i) => ({ name, ...changes[(i + round) % 3] }));
}

function highest(posts: readonly Post[], value: (post: Post) => number): number {
  return posts.reduce((best, post, i) => (value(post) > value(posts[best]) ? i : best), 0);
}

/** Where the most people came on top of last year. */
export function mostExtra(posts: readonly Post[]): number {
  return highest(posts, ({ before, now }) => now - before);
}

export function fastest(posts: readonly Post[]): number {
  return highest(posts, ({ before, now }) => (now - before) / before);
}

export function extraChairs(posts: readonly Post[]): number {
  return differenceOf(posts[mostExtra(posts)]);
}

/** As the learner typed it. */
export interface PostReport {
  readonly direction: Direction | null;
  readonly amount: string;
  readonly percent: string;
}

export const EMPTY_REPORT: PostReport = { direction: null, amount: "", percent: "" };

export type Gift = "chairs" | "certificate";
export const GIFTS: readonly Gift[] = ["chairs", "certificate"];
/** At which post each of them lies; null while it is still on the desk. */
export type Sharing = Readonly<Record<Gift, number | null>>;

/** "naik 40 orang, 20%", or null while something is missing. */
export function reportWords({ direction, amount, percent }: PostReport): string | null {
  const [people, share] = [readNumber(amount), readNumber(percent)];
  if (direction === null || Number.isNaN(people) || Number.isNaN(share)) return null;
  return `${DIRECTION_WORDS[direction]} ${writeNumber(people)} orang, ${writeNumber(share)}%`;
}

export function canSendPosts(reports: readonly PostReport[], sharing: Sharing): boolean {
  return reports.every((report) => reportWords(report) !== null) && GIFTS.every((gift) => sharing[gift] !== null);
}

/** One line of the results. `yours` and `real` only when the figures of the learner differ. */
export interface Result {
  readonly right: boolean;
  readonly label: string;
  readonly why?: string;
  readonly yours?: string;
  readonly real?: string;
}

export function reportResult(post: Post, report: PostReport): Result {
  const direction = directionOf(post);
  const difference = differenceOf(post);
  const real = `${DIRECTION_WORDS[direction]} ${difference} orang, ${writePercent(percentOf(post))}`;
  const typed = readNumber(report.percent);
  const percentRight = closeTo(typed, percentOf(post));
  if (report.direction === direction && readNumber(report.amount) === difference && percentRight) {
    return { right: true, label: `${post.name}: ${real}.` };
  }
  const byNow = !percentRight && closeTo(typed, (difference / post.now) * 100);
  return {
    right: false,
    label: `Laporan ${post.name} belum cocok.`,
    yours: reportWords(report) ?? "",
    real,
    why: byNow
      ? `${difference} dibagi ${post.now} itu sekitar ${writeNumber(typed)}%, tetapi ${post.now} angka tahun ini. Pembaginya angka sebelum berubah, ${post.before}.`
      : `Dari ${post.before} ke ${post.now} selisihnya ${difference}. Persennya ${difference} dibagi ${post.before}.`,
  };
}

export function chairsResult(posts: readonly Post[], at: number): Result {
  const most = posts[mostExtra(posts)];
  const chairs = extraChairs(posts);
  const given = posts[at];
  if (given === most) return { right: true, label: `${chairs} orang baru di ${most.name} semua dapat kursi.` };
  const used = Math.max(0, given.now - given.before);
  return {
    right: false,
    label: `${chairs - used} kursi kosong di ${given.name}, ${chairs} orang berdiri di ${most.name}.`,
    why: `Yang bertambah paling banyak ${most.name}: ${chairs} orang. ${given.name} ${
      used > 0 ? `bertambah ${used} orang` : "malah berkurang"
    }.`,
  };
}

export function certificateResult(posts: readonly Post[], at: number): Result {
  const best = posts[fastest(posts)];
  const given = posts[at];
  const growth = writePercent(percentOf(best));
  if (given === best) return { right: true, label: `Piagam untuk ${best.name}, yang tumbuh ${growth}.` };
  return {
    right: false,
    label: `Piagam jatuh ke ${given.name}, yang ${directionOf(given) === "up" ? "tumbuh" : "turun"} ${writePercent(percentOf(given))}.`,
    why: `${best.name} tumbuh ${growth}, dari ${best.before} jadi ${best.now}.`,
  };
}
