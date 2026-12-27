import { pressKey, writeNumber, type Calculator } from "./calculator";
import type { IlaHint } from "./hint";
import { seededRandom, shuffled } from "./practice-queue";

/**
 * Konsistensi Total. The learner repairs a recap of tickets whose total does not fit, finds the one
 * figure where a row and a column that are both off meet, compares cash with a recap that adds up,
 * then sends three recaps at once. The ticket stubs decide what is true.
 * Desk practice, not in the modules. Card: `docs/content/v3/09-konsistensi-total.md`.
 */

export const LESSON_21_TOTAL_STEPS = 4;

/* ---------- A recap: every figure in it can be replaced, the totals too ---------- */

export interface Figure {
  /** Unique within the recap. */
  readonly id: string;
  readonly kind: "cell" | "row" | "column" | "total";
  readonly name: string;
  /** -1 for the figures that belong to no single row or column. */
  readonly row: number;
  readonly column: number;
  readonly written: number;
  /** What the ticket stubs say. */
  readonly real: number;
}

export interface Recap {
  readonly rows: readonly string[];
  /** Empty when there is one column without a name. */
  readonly columns: readonly string[];
  readonly figures: readonly Figure[];
}

export interface SentFigure extends Figure {
  readonly sent: number;
}

/** What the learner typed over the recap, by figure id. */
export type Edits = Readonly<Record<string, string>>;

type Grid = readonly (readonly number[])[];

function sum(numbers: readonly number[]): number {
  return numbers.reduce((a, b) => a + b, 0);
}

/** The totals are the real ones, unless `total` says otherwise: only cells are copied wrongly. */
function makeRecap(
  rows: readonly string[],
  columns: readonly string[],
  real: Grid,
  written: Grid,
  options: { readonly rowTotals?: true; readonly columnTotals?: true; readonly total?: number } = {}
): Recap {
  const cells = real.flatMap((line, row) =>
    line.map(
      (value, column): Figure => ({
        id: `cell-${row}-${column}`,
        kind: "cell",
        name: columns.length > 0 ? `${rows[row]}, ${columns[column]}` : rows[row],
        row,
        column,
        written: written[row][column],
        real: value,
      })
    )
  );
  const rowTotals = options.rowTotals
    ? rows.map((name, row): Figure => {
        const value = sum(real[row]);
        return { id: `row-${row}`, kind: "row", name: `Jumlah ${name}`, row, column: -1, written: value, real: value };
      })
    : [];
  const columnTotals = options.columnTotals
    ? columns.map((name, column): Figure => {
        const value = sum(real.map((line) => line[column]));
        return { id: `column-${column}`, kind: "column", name: `Jumlah ${name}`, row: -1, column, written: value, real: value };
      })
    : [];
  const all = sum(real.flat());
  const total: Figure = {
    id: "total",
    kind: "total",
    name: "Total",
    row: -1,
    column: -1,
    written: options.total ?? all,
    real: all,
  };
  return { rows, columns, figures: [...cells, ...rowTotals, ...columnTotals, total] };
}

export function cellsOf<T extends Figure>(figures: readonly T[]): readonly T[] {
  return figures.filter(({ kind }) => kind === "cell");
}

/** The figures that were copied or added up wrongly before the learner touched the recap. */
export function miswritten({ figures }: Recap): readonly Figure[] {
  return figures.filter(({ written, real }) => written !== real);
}

/** An emptied figure is NaN: a recap with a hole in it cannot be sent. */
export function sentFigures({ figures }: Recap, edits: Edits): readonly SentFigure[] {
  return figures.map((figure) => {
    const typed = edits[figure.id];
    if (typed === undefined) return { ...figure, sent: figure.written };
    return { ...figure, sent: typed === "" ? NaN : Number(typed) };
  });
}

export function canSend(recap: Recap, edits: Edits): boolean {
  return sentFigures(recap, edits).every(({ sent }) => !Number.isNaN(sent));
}

/** Whether every total fits what stands in the recap, true or not. */
export function addsUp(figures: readonly SentFigure[]): boolean {
  const cells = cellsOf(figures);
  return figures.every(({ kind, row, column, sent }) => {
    if (kind === "cell") return true;
    const under = cells.filter((cell) => kind === "total" || (kind === "row" ? cell.row === row : cell.column === column));
    return sent === sum(under.map((cell) => cell.sent));
  });
}

function off({ sent, real }: SentFigure): boolean {
  return sent !== real;
}

/** What a tap on a figure writes down, also when "=" was not pressed yet. Null when it is no number of tickets. */
export function figureFrom(calculator: Calculator): string | null {
  const { shown, pending, fresh } = calculator;
  if (shown === "0" && fresh && !pending) return null;
  const result = pending && fresh ? shown : pressKey(calculator, "=").shown;
  return /^\d{1,4}$/.test(result) ? result : null;
}

/** What happened, for the result card. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
  /** The figure that the text is about. */
  readonly at: string;
}

const TIMES: readonly string[] = ["pagi", "siang", "sore"];

/** "Timur", "Timur waktu pagi", "Utara untuk anak" */
function placeOf({ name }: Figure): string {
  const [loket, group] = name.split(", ");
  if (!group) return loket;
  return `${loket} ${TIMES.includes(group) ? "waktu" : "untuk"} ${group}`;
}

/** "Timur waktu pagi", "jumlah Timur", "totalnya" */
function figureName(figure: Figure): string {
  const { kind, name } = figure;
  if (kind === "cell") return placeOf(figure);
  return kind === "total" ? "totalnya" : name.replace("Jumlah", "jumlah");
}

/** How a figure is called inside a sentence. */
function inSentence(figure: Figure): string {
  return figure.kind === "cell" ? `di ${placeOf(figure)}` : figureName(figure);
}

function listOf(names: readonly string[]): string {
  return `${names.slice(0, -1).join(", ")} dan ${names.at(-1)}`;
}

/** The figure with the biggest gap, and how to begin a sentence about it when there are more. */
function worst(figures: readonly SentFigure[], gap: (figure: SentFigure) => number) {
  const hit = figures.filter((figure) => gap(figure) > 0);
  if (hit.length === 0) return null;
  const figure = hit.reduce((most, one) => (gap(one) > gap(most) ? one : most));
  return { figure, sum: sum(hit.map(gap)), count: hit.length, lead: hit.length > 1 ? "Misalnya di" : "Di" };
}

/** What on the stage showed the mistake of the recap as it came, with what the learner sent for it. */
function trace(figures: readonly SentFigure[]): { readonly shown: string; readonly ask: string } {
  const wrong = figures.filter(({ written, real }) => written !== real);
  const [first] = wrong;
  const cells = cellsOf(figures);
  const before = (all: readonly SentFigure[]) => sum(all.map(({ written }) => written));

  if (wrong.length === 2) {
    const left = wrong.filter(off);
    return {
      shown: `Uang di kotak ${left.map(({ name, real, sent }) => `${name} seharga ${real} tiket, bukan ${sent}`).join(", dan di kotak ")}.${
        left.every(({ sent, written }) => sent === written) && left.length === 2 ? " Keduanya tertukar, jadi totalnya tetap cocok." : ""
      }`,
      ask: "uang di tiap kotak itu seharga berapa tiket?",
    };
  }
  if (first.kind === "total") {
    const subtotals = figures.filter(({ kind }) => kind === "row").map(({ name, real }) => `${name} ${real}`);
    return {
      shown: `Isinya ${listOf(cells.map(({ real }) => String(real)))}, jadi ${first.real} tamu, bukan ${first.sent}. Total awal ${
        first.written
      } juga menjumlahkan ${listOf(subtotals)}.`,
      ask: "yang keliru isinya atau totalnya?",
    };
  }
  const yours = first.sent === first.written ? `tertulis ${first.sent}` : `kamu menulis ${first.sent}`;
  const row = figures.find(({ kind, row: at }) => kind === "row" && at === first.row);
  const columnTotal = figures.find(({ kind, column: at }) => kind === "column" && at === first.column);
  if (row && columnTotal) {
    const nameOf = ({ name }: Figure) => name.replace("Jumlah ", "");
    return {
      shown: `Di awal, baris ${nameOf(row)} berisi ${before(cells.filter((cell) => cell.row === first.row))} (jumlahnya ${row.real}) dan kolom ${nameOf(
        columnTotal
      )} berisi ${before(cells.filter((cell) => cell.column === first.column))} (jumlahnya ${columnTotal.real}). Keduanya bertemu di ${placeOf(
        first
      )}, ${yours}.`,
      ask: "baris mana dan kolom mana yang tidak cocok?",
    };
  }
  const all = before(cells);
  const total = sum(cells.map(({ real }) => real));
  return {
    shown: `Isi rekap awal berjumlah ${all}, totalnya ${total}. Selisih ${total - all} itu ada di ${first.name}: isi bundelnya ${first.real}, ${yours}.`,
    ask: "angka mana yang tidak sama dengan isi bundelnya?",
  };
}

/**
 * For every recap: a right figure that was changed, then what showed the mistake that was there.
 * `about` is what the recap is called, `at` the figure of the result card, `opened` the only bundle
 * that could be opened.
 */
export function recapHint(
  figures: readonly SentFigure[],
  { about = "rekap", at, opened }: { readonly about?: string; readonly at?: string; readonly opened?: string } = {}
): IlaHint {
  const spoiled = figures.filter((figure) => off(figure) && figure.written === figure.real);
  const changed = spoiled.find(({ id }) => id === at) ?? spoiled[0];
  const change = changed && `${figureName(changed)} dari ${changed.written} menjadi ${changed.sent}, padahal ${changed.real} sudah benar.`;
  const { shown, ask } = trace(figures);
  const inRecap = (text: string) =>
    about === "rekap" ? text : `Di ${about}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`;

  if (figures.every((figure) => figure.written === figure.real || !off(figure))) {
    return {
      explain: inRecap(
        `Yang keliru di awal sudah kamu betulkan. Tetapi kamu mengganti ${change} ${
          changed.kind === "cell" ? `Isi bundelnya ${changed.real} tiket.` : `Isi yang betul berjumlah ${changed.real}.`
        }`
      ),
      ask: `Di ${about} berikutnya, setelah isinya cocok, angka mana yang masih perlu diganti?`,
    };
  }
  const bundle = figures.find(({ id }) => id === opened);
  let lead = "";
  if (change) lead = `Kamu mengganti ${change} `;
  else if (bundle) lead = `Kamu membuka bundel ${placeOf(bundle)}, isinya ${bundle.real} tiket. `;
  return { explain: inRecap(`${lead}${shown}`), ask: `Di ${about} berikutnya, ${ask}` };
}

/* ---------- Cases: the first one is on the card, every next one is new ---------- */

function pick<T>(random: () => number, values: readonly T[]): T {
  return values[Math.floor(random() * values.length)];
}

function until<T>(make: () => T, good: (made: T) => boolean): T {
  let made = make();
  while (!good(made)) made = make();
  return made;
}

const LOKETS = ["Utara", "Selatan", "Timur", "Barat"] as const;
const column = (values: readonly number[]): Grid => values.map((value) => [value]);

function replaced(grid: Grid, row: number, col: number, value: number): Grid {
  return grid.map((line, r) => line.map((old, c) => (r === row && c === col ? value : old)));
}

/** Two rows changed places: the total still fits. Pair and total both differ from the round before. */
function swappedCase(
  rows: readonly string[],
  pairs: readonly (readonly [number, number])[],
  totals: readonly number[],
  round: number,
  random: () => number
) {
  const [a, b] = pairs[round % pairs.length];
  const real = until(
    () => shuffled([10, 20, 30, 40, 50], random).slice(0, rows.length),
    (values) => Math.abs(values[a] - values[b]) >= 20 && sum(values) === totals[round % totals.length]
  );
  return makeRecap(rows, [], column(real), column(real.map((value, i) => (i === a ? real[b] : i === b ? real[a] : value))));
}

/* ---------- Screen 1: a costume for every guest ---------- */

/** One figure is too low; another one, which is right, looks odd. */
export function costumeCaseOf(round: number): Recap {
  if (round === 0) return makeRecap(LOKETS, [], column([30, 5, 35, 20]), column([30, 5, 25, 20]));
  const random = seededRandom(round + 211);
  const wrong = (2 + round * 3) % 4;
  const odd = (wrong + pick(random, [1, 2, 3])) % 4;
  const others = shuffled([15, 20, 25, 30, 40], random);
  const real = LOKETS.map((_, i) => (i === wrong ? pick(random, [30, 35, 40]) : i === odd ? 5 : others[i]));
  const missing = pick(random, [10, 15]);
  return makeRecap(LOKETS, [], column(real), replaced(column(real), wrong, 0, real[wrong] - missing));
}

/** Costumes go to every loket by its own figure; the rent is paid by the total. */
export function costumeOutcome(figures: readonly SentFigure[]): Outcome | null {
  const cells = cellsOf(figures);
  const short = worst(cells, ({ real, sent }) => real - sent);
  const over = worst(cells, ({ real, sent }) => sent - real);
  if (short) {
    const { figure, lead } = short;
    const elsewhere = over ? ` Di ${over.figure.name} malah lebih ${over.figure.sent - over.figure.real} baju.` : "";
    return {
      at: figure.id,
      label: `${short.sum} tamu tidak kebagian baju.`,
      why: `${lead} ${figure.name} datang ${figure.real} tamu, bajunya ${figure.sent}.${elsewhere}${
        addsUp(figures) ? " Padahal isi dan total di rekapmu cocok." : ""
      }`,
    };
  }
  if (over) {
    const { figure, lead } = over;
    return {
      at: figure.id,
      label: `${over.sum} baju tidak ada yang memakai.`,
      why: `${lead} ${figure.name} datang ${figure.real} tamu, bajunya ${figure.sent}.`,
    };
  }
  const total = figures.find((figure) => figure.kind === "total" && off(figure));
  if (!total) return null;
  return {
    at: total.id,
    label: `Yang disewa ${total.real} baju, yang dibayar ${total.sent}.`,
    why: "Semua tamu kebagian, tetapi sewanya dibayar menurut total di rekapmu.",
  };
}

/* ---------- Screen 2: a guide for every ten guests ---------- */

export const GUESTS_PER_GUIDE = 10;

export function guidesFor(guests: number): number {
  return Math.ceil(guests / GUESTS_PER_GUIDE);
}

/** One figure is 20 too low, so its row and its column are both 20 off. A right figure is the biggest one. */
export function guideCaseOf(round: number): Recap {
  const rows = LOKETS.slice(0, 3);
  const totals = { rowTotals: true, columnTotals: true } as const;
  // Another place every time, and all nine in turn
  const place = (6 + round * 5) % 9;
  const [row, col] = [Math.floor(place / 3), place % 3];
  const random = seededRandom(round + 223);
  const real =
    round === 0
      ? [[20, 10, 30], [10, 20, 10], [40, 20, 10]]
      : until(
          () =>
            rows.map((_, r) =>
              TIMES.map((_time, c) => (r === row && c === col ? pick(random, [30, 40]) : pick(random, [10, 20, 30])))
            ),
          (grid) => replaced(grid, row, col, 0).flat().includes(30)
        );
  return makeRecap(rows, TIMES, real, replaced(real, row, col, real[row][col] - 20), totals);
}

export function guideOutcome(figures: readonly SentFigure[]): Outcome | null {
  const cells = cellsOf(figures);
  const short = worst(cells, ({ real, sent }) => real - guidesFor(sent) * GUESTS_PER_GUIDE);
  if (short) {
    const { figure, lead } = short;
    return {
      at: figure.id,
      label: `${short.sum} tamu tanpa pemandu.`,
      why: `${lead} ${placeOf(figure)} datang ${figure.real} tamu, pemandunya ${guidesFor(figure.sent)}.${
        addsUp(figures) ? " Padahal isi dan total di rekapmu cocok." : ""
      }`,
    };
  }
  const idle = worst(cells, ({ real, sent }) => guidesFor(sent) - guidesFor(real));
  if (idle) {
    const { figure, lead } = idle;
    return {
      at: figure.id,
      label: `${idle.sum} pemandu tidak punya tamu.`,
      why: `${lead} ${placeOf(figure)} datang ${figure.real} tamu, pemandunya ${guidesFor(figure.sent)}.`,
    };
  }
  const other = figures.find(off);
  if (!other) return null;
  return {
    at: other.id,
    label: "Laporannya menyebut angka lain.",
    why: `Pemandunya cukup. Tetapi di rekapmu ${inSentence(other)} tertulis ${other.sent} tamu, padahal yang datang ${other.real}.`,
  };
}

/* ---------- Screen 3: the cash of every loket ---------- */

const TICKET_THOUSANDS = 10;
const KEEPERS: Readonly<Record<string, string>> = { Utara: "Wati", Selatan: "Hendri", Timur: "Lina", Barat: "Yusuf" };

export function writeMoney(tickets: number): string {
  const thousands = tickets * TICKET_THOUSANDS;
  return thousands >= 1000 ? `Rp${writeNumber(thousands / 1000)} juta` : `Rp${thousands} ribu`;
}

const CASH_PAIRS = [[0, 3], [1, 2], [2, 3], [0, 1], [1, 3], [0, 2]] as const;

/** Two lokets changed places, so everything adds up; only the boxes and the stubs differ. */
export function cashCaseOf(round: number): Recap {
  if (round === 0) return makeRecap(LOKETS, [], column([20, 10, 30, 40]), column([40, 10, 30, 20]));
  return swappedCase(LOKETS, CASH_PAIRS, [100, 130, 110, 140, 120], round, seededRandom(round + 227));
}

/** Whoever has less in the box than the recap says pays the difference. */
export function cashOutcome(figures: readonly SentFigure[]): Outcome | null {
  const cells = cellsOf(figures);
  const total = figures.filter(({ kind }) => kind === "total");
  const payer = worst(cells, ({ real, sent }) => sent - real);
  if (payer) {
    const { figure } = payer;
    return {
      at: figure.id,
      label:
        payer.count === 1
          ? `${KEEPERS[figure.name]} di loket ${figure.name} menombok ${writeMoney(payer.sum)}.`
          : `${payer.count} penjaga loket menombok ${writeMoney(payer.sum)}.`,
      why: `${payer.lead} ${figure.name} tertulis ${figure.sent} tiket, jadi dicari ${writeMoney(figure.sent)}. Isi kotaknya ${writeMoney(
        figure.real
      )}.${addsUp(figures) && !total.some(off) ? " Totalnya cocok, jadi tidak ada yang bertanya." : ""}`,
    };
  }
  const extra = worst(cells, ({ real, sent }) => real - sent);
  if (extra) {
    const { figure, lead } = extra;
    return {
      at: figure.id,
      label: `${writeMoney(extra.sum)} tidak jelas dari mana.`,
      why: `${lead} ${figure.name} tertulis ${figure.sent} tiket, tetapi isi kotaknya ${writeMoney(figure.real)}.`,
    };
  }
  const wrongTotal = total.find(off);
  if (!wrongTotal) return null;
  return {
    at: wrongTotal.id,
    label: "Bendahara mengembalikan rekapmu.",
    why: `Tiap kotak sudah pas. Tetapi totalnya tertulis ${wrongTotal.sent} tiket, padahal yang terjual ${wrongTotal.real}.`,
  };
}

/* ---------- Screen 4: three recaps, sent together ---------- */

export type RecapId = "umbrella" | "water" | "cash";
export const RECAP_IDS: readonly RecapId[] = ["umbrella", "water", "cash"];
export const RECAP_NAMES: Readonly<Record<RecapId, string>> = {
  umbrella: "Payung",
  water: "Air minum",
  cash: "Uang",
};
/** For the three recaps together: one for the umbrellas, two for the cash, one to spare. */
export const LAST_BUNDLES = 4;

const LAST_CASH_PAIRS = [[1, 2], [0, 2], [0, 1]] as const;

export function lastCaseOf(id: RecapId, round: number): Recap {
  const two = LOKETS.slice(0, 2);
  if (id === "umbrella") {
    const random = seededRandom(round + 229);
    const place = (1 + round) % 4;
    const [row, col] = [Math.floor(place / 2), place % 2];
    const amounts = [10, 15, 20, 25, 30, 35, 40];
    const real =
      round === 0
        ? [[10, 25], [30, 20]]
        : [0, 1].map((r) => [0, 1].map((c) => pick(random, r === row && c === col ? amounts.slice(2) : amounts)));
    return makeRecap(two, TIMES.slice(0, 2), real, replaced(real, row, col, real[row][col] - 10), {
      rowTotals: true,
      columnTotals: true,
    });
  }
  if (id === "water") {
    const random = seededRandom(round + 233);
    const some = () => pick(random, [10, 20, 30, 40]);
    // Only the total has to be replaced, so it is another one every time
    const guests = [80, 110, 70, 100, 90][round % 5];
    const real =
      round === 0
        ? [[20, 10], [30, 20]]
        : until(
            () => [[some(), some()], [some(), some()]],
            (grid) => sum(grid.flat()) === guests
          );
    // Cells and subtotals were added up together
    return makeRecap(two, ["dewasa", "anak"], real, real, { rowTotals: true, total: 2 * sum(real.flat()) });
  }
  if (round === 0) return makeRecap(LOKETS.slice(0, 3), [], column([30, 20, 50]), column([30, 50, 20]));
  return swappedCase(LOKETS.slice(0, 3), LAST_CASH_PAIRS, [100, 80, 110, 90, 70], round, seededRandom(round + 239));
}

/** What became of the recap that was sent. Null when every figure in it is true. */
export function lastProblem(id: RecapId, figures: readonly SentFigure[]): string | null {
  if (id === "cash") return cashOutcome(figures)?.label ?? null;
  const other = figures.find(off);
  if (!other) return null;
  const elsewhere = `${inSentence(other)} tertulis ${other.sent}, padahal tamunya ${other.real}.`;
  if (id === "umbrella") {
    const short = worst(cellsOf(figures), ({ real, sent }) => real - sent);
    if (short) return `${short.sum} tamu kehujanan.`;
    const over = worst(cellsOf(figures), ({ real, sent }) => sent - real);
    return over ? `${over.sum} payung tidak terpakai.` : `Payungnya pas, tetapi ${elsewhere}`;
  }
  // Water is ordered by the total
  const total = figures.filter(({ kind }) => kind === "total")[0];
  if (total.sent > total.real) return `${total.sent - total.real} botol tidak ada yang minum, tetapi tetap dibayar.`;
  if (total.sent < total.real) return `${total.real - total.sent} tamu tidak dapat air.`;
  return `Airnya pas, tetapi ${elsewhere}`;
}

/** About one of the three recaps. */
export function lastRecapHint(id: RecapId, figures: readonly SentFigure[]): IlaHint {
  return recapHint(figures, {
    about: `rekap ${RECAP_NAMES[id].toLowerCase()}`,
    at: id === "cash" ? cashOutcome(figures)?.at : undefined,
  });
}

/** What was off in the recap as it came, shown once it is over. */
export function lastReason(id: RecapId, recap: Recap): string {
  const [first, second] = miswritten(recap);
  if (id === "water") return "Di rekap awal, jumlah tiap loket ikut dihitung lagi, jadi totalnya dua kali lipat.";
  if (id === "cash") return `Di rekap awal, isi ${first.name} dan ${second.name} tertukar.`;
  return `Di rekap awal, jumlah ${recap.rows[first.row]} dan jumlah ${recap.columns[first.column]} sama-sama tidak cocok, selisihnya ${
    first.real - first.written
  }.`;
}
