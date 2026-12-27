import { pressKey, readNumber, writeNumber, type Calculator } from "./calculator";
import type { IlaHint } from "./hint";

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

/** Where a wrong percentage came from: how the sentence about it ends. */
function percentOrigin(change: Change, typed: number, nowWords: string): string {
  const difference = differenceOf(change);
  if (closeTo(typed, (difference / change.now) * 100)) return `: itu ${difference} dibagi ${change.now}, angka ${nowWords}.`;
  if (typed === difference) return `, padahal ${difference} itu selisih orangnya, belum persennya.`;
  if (closeTo(typed, (change.now / change.before) * 100)) return `: itu seluruh pengunjung ${nowWords}, bukan perubahannya saja.`;
  return ".";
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

/** The next try brings other figures, so this one is worked out to its end. */
export function bookHint(current: Change, percent: number): IlaHint {
  const { before, now } = current;
  const difference = differenceOf(current);
  return {
    explain: `Kamu menulis ${writeNumber(percent)}%${percentOrigin(current, percent, "tahun ini")} Dari ${before} jadi ${now} orang, tambahannya ${difference}. Kenaikan dihitung dari tahun lalu, dan ${difference} dari ${before} itu ${writePercent(percentOf(current))}.`,
    ask: "Di angka berikutnya, berapa tambahannya, dan dari berapa orang tahun lalu?",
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

/** The next try brings other figures. */
export function chairHint(current: ChairCase, chairs: number): IlaHint {
  const { usual, percent } = current;
  const [low, guests] = [lowOf(current), guestsOf(current)];
  return {
    explain:
      chairs === low
        ? `${low} kursi pas untuk bulan lalu, waktu mobilnya rusak. Bulan ini pengunjungnya naik ${percent}% dari ${low} orang itu. Tambahannya ${guests - low}, jadi yang datang ${guests} orang.`
        : `Turun ${percent}% dari ${usual} orang berarti berkurang ${usual - low}, jadi tinggal ${low}. Naik ${percent}% dari ${low} hanya menambah ${guests - low}. Jadi ${guests} orang, bukan ${writeNumber(chairs)}${chairs === usual ? " seperti biasanya" : ""}.`,
    ask: "Di cerita berikutnya, persen naiknya dihitung dari berapa orang?",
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

/** Compared with the same month of last year. */
export interface ChangeReport {
  readonly direction: Direction;
  readonly percent: number;
}

/** What the stage shows for another month: a van in the garage, books that were swapped, or a nagari that waits. */
export type MonthPicture = "garage" | "swapped" | "waiting";

function impliedVisitors(before: number, { direction, percent }: ChangeReport): number {
  return Math.round(before * (1 + ((direction === "up" ? 1 : -1) * percent) / 100));
}

/** What comes of the month the office compares with. Null for the one that is fair. */
export function monthOutcome(calendar: Calendar, month: number): (Outcome & { readonly picture: MonthPicture }) | null {
  if (month === 0) return null;
  const chosen = calendar[month];
  const change = { before: chosen.visitors, now: calendar[12].visitors };
  const compared = `Dibanding ${monthName(chosen)}, pengunjungnya ${DIRECTION_WORDS[directionOf(change)]} ${writePercent(percentOf(change))}.`;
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

/** The right month has the same place in every calendar, so the hint stops before the answer. */
export function monthHint(calendar: Calendar, month: number, picture: MonthPicture): IlaHint {
  const [chosen, now] = [calendar[month], calendar[12]];
  const what = {
    garage: `, waktu sekolah libur dan hanya ${chosen.visitors} orang yang datang. Dibanding bulan sesepi itu, hampir semua bulan terlihat naik. ${now.name} bukan bulan libur.`,
    swapped: `, waktu ada lomba membaca dan ${chosen.visitors} orang datang. Dibanding bulan seramai itu, semua bulan lain terlihat turun. Di ${now.name} tidak ada lomba.`,
    waiting: `: ${chosen.visitors} orang, hampir sama dengan ${now.visitors}. ${chosen.name} dan ${now.name} bisa beda musim, jadi angka yang mirip belum berarti tidak ada perubahan.`,
  }[picture];
  return {
    explain: `Kamu membandingkan dengan ${monthName(chosen)}${what}`,
    ask: "Di kalender berikutnya, kapan terakhir kali musimnya sama dengan bulan yang kamu laporkan?",
  };
}

const yearChange = (calendar: Calendar): Change => ({ before: calendar[0].visitors, now: calendar[12].visitors });

/** The change since the same month of last year. */
export function changeOutcome(calendar: Calendar, report: ChangeReport): Outcome | null {
  const change = yearChange(calendar);
  const implied = impliedVisitors(change.before, report);
  if (implied === change.now || (report.direction === directionOf(change) && closeTo(report.percent, percentOf(change)))) return null;
  const typed = `${DIRECTION_WORDS[report.direction]} ${writeNumber(report.percent)}%`;
  return {
    label: "Laporanmu dikembalikan.",
    why:
      implied < 0
        ? `Kamu menulis ${typed}. Dari ${change.before} pengunjung, paling banyak bisa turun 100%.`
        : `Dari ${change.before} pengunjung, ${typed} berarti jadi ${writeNumber(implied)}. Padahal yang datang ${change.now}.`,
  };
}

/** Worked out to the end: the next try brings another calendar. */
export function changeHint(calendar: Calendar, report: ChangeReport): IlaHint {
  const change = yearChange(calendar);
  const [difference, right] = [differenceOf(change), directionOf(change)];
  const way = report.direction === right ? `${DIRECTION_WORDS[right]} ${difference}` : `${DIRECTION_WORDS[right]}, bukan ${DIRECTION_WORDS[report.direction]}`;
  const figure = closeTo(report.percent, percentOf(change))
    ? "Persennya sudah cocok."
    : `Selisih ${difference} dari ${change.before} itu ${writePercent(percentOf(change))}. Kamu menulis ${writeNumber(report.percent)}%${percentOrigin(change, report.percent, "bulan ini")}`;
  return {
    explain: `Dari ${change.before} ke ${change.now} orang, pengunjungnya ${way}. ${figure}`,
    ask: "Di laporan berikutnya, berapa selisihnya, dan dari angka awal yang mana?",
  };
}

/* ---------- Screen 4: three reading posts, one of them still to be worked out ---------- */

export interface Post extends Change {
  readonly name: string;
}

export const POST_NAMES = ["Sangir", "Pauh Duo", "Sungai Pagu"] as const;
/** The report of the learner; a colleague did the others. Which kind of post it is moves on every round. */
export const OWN_POST = 1;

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

export function canSendPosts(report: PostReport, sharing: Sharing): boolean {
  return reportWords(report) !== null && GIFTS.every((gift) => sharing[gift] !== null);
}

/** One line of the results. `yours` and `real` only when the figures of the learner differ. */
export interface Result {
  readonly right: boolean;
  readonly label: string;
  readonly why?: string;
  readonly yours?: string;
  readonly real?: string;
}

/** "naik 40 orang, 20%", as it should be: so did the colleague. */
export function realWords(post: Post): string {
  return `${DIRECTION_WORDS[directionOf(post)]} ${differenceOf(post)} orang, ${writePercent(percentOf(post))}`;
}

export function reportResult(post: Post, report: PostReport): Result {
  const direction = directionOf(post);
  const difference = differenceOf(post);
  const real = realWords(post);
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

/** The report followed from last year on: people first, then the percentage. */
function reportHint(post: Post, { direction, amount, percent }: PostReport): IlaHint {
  const { name, before, now } = post;
  const [people, share, difference] = [readNumber(amount), readNumber(percent), differenceOf(post)];
  const sign = direction === "up" ? 1 : -1;
  const follow = (typed: string, result: number) =>
    `Di ${name} kamu menulis ${direction === null ? "" : DIRECTION_WORDS[direction]} ${typed}${
      result < 0
        ? `, padahal tahun lalu hanya ada ${before} orang.`
        : `. Dari ${before} orang itu berarti jadi ${writeNumber(Math.round(result))}, padahal yang datang ${now}.`
    }`;
  const real = `${difference} orang, dan ${difference} dari ${before} itu ${writePercent(percentOf(post))}.`;
  const implied = before * (1 + (sign * share) / 100);
  let explain = `${follow(`${writeNumber(share)}%`, implied)} Selisihnya ${real}`;
  if (before + sign * people !== now) {
    explain = `${follow(`${writeNumber(people)} orang`, before + sign * people)} Yang betul ${DIRECTION_WORDS[directionOf(post)]} ${real}`;
  } else if (Math.round(implied) === now) {
    explain = `Di ${name} kamu menulis ${writeNumber(share)}%, dan itu sudah dekat. Selisihnya ${real}`;
  }
  return {
    explain,
    ask: "Di laporan berikutnya, kalau perubahanmu dihitung dari angka tahun lalu, apakah hasilnya angka tahun ini?",
  };
}

/**
 * About the first thing that missed, in the order of the results: chairs, certificate, report. The
 * next try brings three other posts, but the way to share out stays the same, so it is not told.
 */
export function postsHint(posts: readonly Post[], report: PostReport, { chairs, certificate }: Sharing): IlaHint {
  const [most, best] = [posts[mostExtra(posts)], posts[fastest(posts)]];
  const chairsAt = chairs === null ? most : posts[chairs];
  const certificateAt = certificate === null ? best : posts[certificate];
  if (chairsAt !== most) {
    const { name, before, now } = chairsAt;
    const why =
      chairsAt === best
        ? `yang tumbuh ${writePercent(percentOf(best))}. Persennya tinggi karena tahun lalu hanya ${before} orang yang datang, dan orang barunya cuma ${differenceOf(best)}.`
        : `yang turun dari ${before} jadi ${now} orang. Kursi tahun lalu masih cukup untuk semua orang di sana.`;
    return {
      explain: `Kursinya kamu bawa ke ${name}, ${why} Di ${most.name} orang barunya ${differenceOf(most)}.`,
      ask: "Di tiga pos berikutnya, kursi mengikuti jumlah orang yang bertambah, atau persennya?",
    };
  }
  if (certificateAt !== best) {
    const { name, before, now } = certificateAt;
    const why =
      certificateAt === most
        ? `yang bertambah ${differenceOf(most)} orang. Tahun lalu di sana sudah ada ${before} orang, jadi naiknya baru ${writePercent(percentOf(most))}.`
        : `padahal pengunjungnya turun dari ${before} jadi ${now} orang.`;
    return {
      explain: `Piagamnya kamu bawa ke ${name}, ${why} Di ${best.name} tambahannya ${differenceOf(best)} dari ${best.before} orang, jadi ${writePercent(percentOf(best))}.`,
      ask: "Di tiga pos berikutnya, “tumbuh paling cepat” terlihat dari jumlah orang, atau dari persennya?",
    };
  }
  return reportHint(posts[OWN_POST], report);
}
