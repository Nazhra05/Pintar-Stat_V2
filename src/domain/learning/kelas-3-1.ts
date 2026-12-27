import type { IlaHint } from "./hint";

/**
 * Jenis Grafik. The learner blocks part of a table, picks a shape and hangs the chart on the wall.
 * Somebody looks at it for a moment and acts on what can be seen: shapes, never figures.
 * Desk practice, not in the modules. Card: `docs/content/v3/13-jenis-grafik.md`.
 */

export const LESSON_31_TOTAL_STEPS = 4;

/* ---------- The table, and the part of it that is blocked ---------- */

export const TOTAL = "Jumlah";

export interface Table {
  readonly columns: readonly string[];
  /** One name for each row. A row with the sum of the others is called `TOTAL` and comes last. */
  readonly names: readonly string[];
  readonly values: readonly (readonly number[])[];
}

/** The rows and columns that were tapped; null while none was, and then all of them are in. */
export interface Block {
  readonly rows: readonly number[] | null;
  readonly columns: readonly number[] | null;
}

export const NO_BLOCK: Block = { rows: null, columns: null };

const positions = (list: readonly unknown[]) => list.map((_, i) => i);

export function blockedCells(table: Table, { rows, columns }: Block): { rows: readonly number[]; columns: readonly number[] } {
  if (rows === null && columns === null) return { rows: [], columns: [] };
  return { rows: rows ?? positions(table.names), columns: columns ?? positions(table.columns) };
}

export function allBlocked(table: Table, block: Block): boolean {
  const { rows, columns } = blockedCells(table, block);
  return rows.length === table.names.length && columns.length === table.columns.length;
}

function toggled(chosen: readonly number[] | null, one: number): readonly number[] | null {
  const now = chosen ?? [];
  const next = now.includes(one) ? now.filter((other) => other !== one) : [...now, one].sort((a, b) => a - b);
  return next.length > 0 ? next : null;
}

export function tapColumn(block: Block, column: number): Block {
  return { ...block, columns: toggled(block.columns, column) };
}

export function tapRow(table: Table, block: Block, row: number): Block {
  // A column brings the row Jumlah along; its name takes it out again and leaves the rest
  if (table.names[row] === TOTAL && block.columns !== null && blockedCells(table, block).rows.includes(row)) {
    const others = (block.rows ?? []).filter((other) => other !== row);
    return { ...block, rows: others.length > 0 ? others : positions(table.names).filter((other) => other !== row) };
  }
  return { ...block, rows: toggled(block.rows, row) };
}

export function tapCorner(table: Table, block: Block): Block {
  if (allBlocked(table, block)) return NO_BLOCK;
  return { rows: positions(table.names), columns: positions(table.columns) };
}

/* ---------- The chart ---------- */

export type Shape = "bar" | "line" | "pie";
export const SHAPES: readonly Shape[] = ["bar", "line", "pie"];
export const SHAPE_NAMES: Readonly<Record<Shape, string>> = { bar: "Batang", line: "Garis", pie: "Lingkaran" };

export interface Chart {
  readonly rows: readonly number[];
  readonly columns: readonly number[];
  readonly shape: Shape;
}

/** Null while nothing is blocked or no shape is picked. */
export function chartOf(table: Table, block: Block, shape: Shape | null): Chart | null {
  const { rows, columns } = blockedCells(table, block);
  return shape === null || rows.length === 0 ? null : { rows, columns, shape };
}

export interface Cell {
  readonly row: number;
  readonly column: number;
}

/** Months along the bottom and one color for each row; with a single column the rows stand along the bottom. */
export function alongColumns({ rows, columns }: Chart): boolean {
  return columns.length > 1 || rows.length === 1;
}

function listed(names: readonly string[]): string {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} dan ${names[names.length - 1]}`;
}

/** "Sangir dan Jumlah, Mei sampai Agustus" */
export function blockWords(table: Table, { rows, columns }: Pick<Chart, "rows" | "columns">): string {
  const names = listed(rows.map((row) => table.names[row]));
  if (table.columns.length === 1) return names;
  const all = columns.length === table.columns.length;
  return `${names}, ${all ? `${table.columns[0]} sampai ${table.columns[columns.length - 1]}` : listed(columns.map((column) => table.columns[column]))}`;
}

/* ---------- Who looks at the chart, and what they want to know ---------- */

interface Asker {
  readonly who: string;
  readonly asks: string;
}

/** Something or somebody goes out to one market. */
interface MarketErrand extends Asker {
  readonly question: "fullest" | "rising";
  /** How it looks at the wrong market, when nothing goes out, and at the market that needed it. */
  readonly there: string;
  readonly nowhere: string;
  readonly mess: string;
}

/** The share of the first row in everything, or the shares of all rows now. */
export type Errand =
  | MarketErrand
  | (Asker & { readonly question: "share" })
  | (Asker & { readonly question: "split" });

const BU_KEPALA = "Bu Kepala";

export const BIN: Errand = {
  question: "fullest",
  who: BU_KEPALA,
  there: "Bak baru kosong",
  nowhere: "Bak baru masih di kantor",
  mess: "sampah meluber",
  asks: "Ada satu bak tambahan. Pasar mana yang paling penuh sekarang? Dari kursi saya hanya bentuk grafiknya yang terlihat, angkanya tidak.",
};
/** What the bin of every market holds. */
export const CAPACITY = 30;
export const TRUCK: Errand = {
  question: "rising",
  who: BU_KEPALA,
  there: "Truk menganggur",
  nowhere: "Truk masih di kantor",
  mess: "sampah meluber",
  asks: `Bulan depan ada satu truk tambahan. Bak tiap pasar muat ${CAPACITY} gerobak. Pasar mana yang sebentar lagi tidak muat?`,
};
export const COMPOST: Errand = {
  question: "share",
  who: BU_KEPALA,
  asks: "Sayur bisa jadi kompos. Rumah komposnya dibangun sebesar bagian sayur dari semua sampah. Seberapa besar bagiannya?",
};
/** The three of the last screen, all from one table. */
export const PEOPLE: readonly Errand[] = [
  {
    question: "fullest",
    who: "Penyapu",
    there: "Penyapu datang",
    nowhere: "Penyapu belum berangkat",
    mess: "sampah berserakan",
    asks: "Kami menyapu di pasar yang paling banyak sampahnya bulan ini. Pasar yang mana?",
  },
  {
    question: "rising",
    who: "Sopir truk",
    there: "Truk menganggur",
    nowhere: "Truk belum berangkat",
    mess: "sampah menumpuk",
    asks: "Bulan depan truk saya ke pasar yang sampahnya terus naik. Pasar yang mana?",
  },
  {
    question: "split",
    who: "Bendahara",
    asks: "Biaya angkut bulan ini dibagi menurut bagian tiap pasar. Seberapa besar bagian masing-masing?",
  },
];

/* ---------- What they see, and what they do with it ---------- */

export type Act =
  /** Goes to this market. */
  | { readonly kind: "send"; readonly market: number }
  /** Looks for a market called Jumlah. */
  | { readonly kind: "search" }
  /** Does not know what to do, so nothing happens. */
  | { readonly kind: "wait" }
  /** Builds the compost house for this share of all waste; 0 is no house. */
  | { readonly kind: "build"; readonly share: number }
  /** Shares out the costs, fairly or with the wrong shares. */
  | { readonly kind: "split" };

export interface Reading {
  readonly right: boolean;
  readonly act: Act;
  /** Where the eye went; null when there was nothing to hold on to. */
  readonly eye: Cell | null;
  readonly saw: string;
}

const marketsOf = (table: Table) => positions(table.names).filter((row) => table.names[row] !== TOTAL);
const lastColumn = (table: Table) => table.columns.length - 1;

function highest<T>(list: readonly T[], value: (one: T) => number): T {
  return list.reduce((best, one) => (value(one) > value(best) ? one : best));
}

export function fullestMarket(table: Table): number {
  return highest(marketsOf(table), (row) => table.values[row][lastColumn(table)]);
}

export function risingMarket(table: Table): number {
  return highest(marketsOf(table), (row) => table.values[row][lastColumn(table)] - table.values[row][0]);
}

/** The part of the first row in everything, for the compost house. */
export function realShare(table: Table): number {
  return table.values[0][0] / table.values[table.names.indexOf(TOTAL)][0];
}

/** The market that the question is about. */
function targetMarket(table: Table, { question }: MarketErrand): number {
  return question === "fullest" ? fullestMarket(table) : risingMarket(table);
}

export function readChart(table: Table, chart: Chart, errand: Errand): Reading {
  if (errand.question === "share") return readShare(table, chart, errand.who);
  if (errand.question === "split") return readSplit(table, chart, errand.who);
  return readMarket(table, chart, errand);
}

/** A question about the markets that are not in the chart; null when all of them are. */
function missingWords(table: Table, { rows }: Chart, who: string): string | null {
  const markets = marketsOf(table);
  const [there, missing] = [true, false].map((shown) => markets.filter((row) => rows.includes(row) === shown));
  const names = (list: readonly number[]) => listed(list.map((row) => table.names[row]));
  if (missing.length === 0) return null;
  if (there.length === 0) return `Di grafik hanya ada ${TOTAL}. ${who} bertanya: pasar yang mana?`;
  if (missing.length === 1) return `${names(missing)} tidak ada di grafik. ${who} bertanya: ${names(missing)} bagaimana?`;
  return `Di grafik hanya ada ${names(there)}. ${who} bertanya: pasar lain bagaimana?`;
}

const manySlices = ({ rows, columns }: Chart, who: string) =>
  `Lingkarannya terbagi jadi ${rows.length * columns.length} potongan. ${who} tidak tahu harus melihat yang mana.`;

function readMarket(table: Table, chart: Chart, errand: MarketErrand): Reading {
  const { question, who } = errand;
  const { rows, columns, shape } = chart;
  const { names, values } = table;
  const wait = (saw: string): Reading => ({ right: false, act: { kind: "wait" }, eye: null, saw });
  const look = (eye: Cell, saw: string): Reading => {
    if (names[eye.row] === TOTAL) return { right: false, act: { kind: "search" }, eye, saw };
    return { right: eye.row === targetMarket(table, errand), act: { kind: "send", market: eye.row }, eye, saw };
  };

  const missing = missingWords(table, chart, who);
  if (missing !== null) return wait(missing);
  const last = columns[columns.length - 1];

  if (shape === "line") {
    if (columns.length === 1) {
      const [before, end] = rows.slice(-2).map((row) => values[row][last]);
      return wait(
        `Garisnya menyambung pasar yang berbeda, lalu ${end < before ? "turun" : "naik"} di ujung. ${who} mengira sampahnya ${
          end < before ? "sudah berkurang" : "bertambah di mana-mana"
        }.`
      );
    }
    if (question === "fullest") {
      const row = highest(rows, (one) => values[one][last]);
      return look({ row, column: last }, `Garis ${names[row]} berakhir paling tinggi, di bulan ${table.columns[last]}.`);
    }
    if (columns.length === 2) {
      return wait(`Garisnya hanya dua bulan. ${who} menunggu dulu, karena naik satu kali bisa saja kebetulan.`);
    }
    const row = highest(rows, (one) => values[one][last] - values[one][columns[0]]);
    return look({ row, column: last }, `Garis ${names[row]} naik paling tajam.`);
  }

  if (shape === "pie" && columns.length > 1) return wait(manySlices(chart, who));
  // Bars and slices: the eye goes to the largest one, whatever was asked
  const cells = columns.flatMap((column) => rows.map((row): Cell => ({ row, column })));
  const eye = highest(cells, ({ row, column }) => values[row][column]);
  const largest = shape === "bar" ? "Batang tertinggi" : "Potongan terbesar";
  return look(eye, `${largest} milik ${names[eye.row]}, bulan ${table.columns[eye.column]}.`);
}

/** Bars without Jumlah let one kind tower over the rest; with Jumlah beside them the same kind looks small. */
const LOOKS_LIKE_NEARLY_ALL = 0.9;
const LOOKS_LIKE_LITTLE = 0.3;

function readShare(table: Table, { rows, shape }: Chart, who: string): Reading {
  const { names, values } = table;
  const total = names.indexOf(TOTAL);
  const first = { row: 0, column: 0 };
  const build = (share: number, eye: Cell | null, saw: string): Reading => ({
    right: share === realShare(table),
    act: { kind: "build", share },
    eye,
    saw,
  });
  if (!rows.includes(0)) return build(0, null, `Sayur tidak ada di grafik. ${who} mengira tidak ada yang bisa jadi kompos.`);
  if (shape === "line") {
    if (rows.length === 1) return build(0, first, `Di grafik hanya ada satu titik. ${who} tidak tahu harus membangun sebesar apa.`);
    const [before, end] = rows.slice(-2).map((row) => values[row][0]);
    return end < before
      ? build(0, null, `Garisnya turun terus. ${who} mengira sampahnya hampir habis.`)
      : build(1, null, `Garisnya melonjak di ujung. ${who} mengira sampahnya naik tajam.`);
  }
  if (rows.length === 1) return build(1, first, `Di grafik hanya ada sayur. ${who} mengira semua sampah itu sayur.`);
  if (shape === "bar") {
    if (!rows.includes(total)) {
      return build(LOOKS_LIKE_NEARLY_ALL, first, `Batang sayur menjulang sendiri. ${who} mengira hampir semuanya sayur.`);
    }
    // Two bars side by side, the part and the whole, do show the share
    if (rows.length === 2) return build(realShare(table), first, "Batang sayur berdiri di samping batang Jumlah.");
    return build(
      LOOKS_LIKE_LITTLE,
      { row: total, column: 0 },
      `Batang tertinggi milik ${TOTAL}. Di sebelahnya sayur tampak tidak seberapa.`
    );
  }
  const share = values[0][0] / rows.reduce((sum, row) => sum + values[row][0], 0);
  const seen = `Di lingkarannya sayur tampak ${Math.round(share * 100)}%`;
  if (rows.includes(total)) return build(share, first, `${seen}, karena ${TOTAL} ikut jadi potongan.`);
  return build(share, first, rows.length < total ? `${seen}, karena ada jenis sampah yang tidak ikut.` : `${seen}.`);
}

function readSplit(table: Table, chart: Chart, who: string): Reading {
  const { rows, columns, shape } = chart;
  const { names, values } = table;
  const wrong = (kind: "wait" | "search" | "split", saw: string): Reading => ({ right: false, act: { kind }, eye: null, saw });
  if (shape !== "pie") {
    return wrong("wait", `${shape === "bar" ? "Batangnya" : "Garisnya"} tidak memperlihatkan bagian tiap pasar dari seluruh biaya.`);
  }
  if (!marketsOf(table).some((row) => rows.includes(row))) return wrong("search", `Seluruh lingkaran milik ${TOTAL}.`);
  if (columns.length > 1) return wrong("wait", manySlices(chart, who));
  if (rows.includes(names.indexOf(TOTAL))) return wrong("search", `Potongan terbesar milik ${TOTAL}.`);
  const [column] = columns;
  const absent = marketsOf(table).filter((row) => !rows.includes(row));
  if (absent.length > 0) {
    return wrong("split", `${listed(absent.map((row) => names[row]))} tidak ada di grafik, jadi tidak ikut membayar.`);
  }
  if (column !== lastColumn(table)) {
    const most = names[highest(rows, (row) => values[row][column])];
    return wrong("split", `Grafiknya bulan ${table.columns[column]}. Waktu itu sampah ${most} paling banyak, jadi ${most} membayar paling banyak.`);
  }
  return { right: true, act: { kind: "split" }, eye: null, saw: "Tiap pasar punya potongannya sendiri." };
}

/* ---------- What comes of it, in words ---------- */

/** What happened, for the result card. Null stands for a chart that did its work. */
interface Outcome {
  readonly label: string;
  readonly why: string;
}

export function chartOutcome(table: Table, chart: Chart, errand: Errand): Outcome | null {
  const { right, act, saw } = readChart(table, chart, errand);
  if (right) return null;
  if (errand.question === "share") return houseOutcome(table, act, saw);
  const noSuchMarket = "Pasar dengan nama itu tidak ada.";
  if (errand.question === "split") {
    if (act.kind === "search") return { label: `Biaya ditagih ke Pasar ${TOTAL}.`, why: `${saw} ${noSuchMarket}` };
    if (act.kind === "wait") return { label: "Biayanya belum terbagi.", why: saw };
    return { label: "Biayanya terbagi tidak adil.", why: `${saw} Biayanya untuk ${table.columns[lastColumn(table)]}, dari tiga pasar.` };
  }
  if (act.kind === "search") return { label: `${errand.who} mencari Pasar ${TOTAL}.`, why: `${saw} ${noSuchMarket}` };
  const { question, there, nowhere, mess } = errand;
  const target = table.names[targetMarket(table, errand)];
  if (act.kind !== "send") return { label: `${nowhere}, ${mess} di ${target}.`, why: saw };
  return {
    label: `${there} di ${table.names[act.market]}, ${mess} di ${target}.`,
    why: `${saw} ${
      question === "fullest" ? `Sekarang sudah ${table.columns[lastColumn(table)]}.` : "Padahal yang ditanya bulan depan."
    }`,
  };
}

function houseOutcome(table: Table, act: Act, saw: string): Outcome {
  const share = act.kind === "build" ? act.share : 0;
  const all = table.values[table.names.indexOf(TOTAL)][0];
  const [room, vegetables] = [Math.round(share * all), table.values[0][0]];
  if (room === 0) return { label: "Rumah kompos tidak jadi dibangun.", why: `${saw} Sayurnya ${vegetables} gerobak, semuanya di luar.` };
  if (room > vegetables) {
    return { label: "Rumah kompos kebesaran.", why: `${saw} Rumahnya muat ${room} gerobak, sayurnya hanya ${vegetables}.` };
  }
  return {
    label: "Rumah kompos kekecilan, sayur menumpuk di luar.",
    why: `${saw} Rumahnya hanya muat ${room} gerobak, sayurnya ${vegetables}.`,
  };
}

/* ---------- The hints ---------- */

/**
 * About the chart that went wrong. The next try brings another table, but the same block and shape
 * fit again, so the last step is left as a question.
 */
export function chartHint(table: Table, chart: Chart, errand: Errand): IlaHint {
  const [explain, ask] = errand.question === "share" ? compostHint(table, chart, errand.who) : marketHint(table, chart, errand);
  return { explain, ask: `Di tabel berikutnya, ${ask}?` };
}

/** What went wrong, and the question to ask oneself. */
type HintParts = readonly [explain: string, ask: string];

function compostHint(table: Table, { rows, columns, shape }: Chart, who: string): HintParts {
  const { names, values } = table;
  const total = names.indexOf(TOTAL);
  const [vegetables, all] = [values[0][0], values[total][0]];
  const askShape = "bentuk mana yang memperlihatkan satu bagian di dalam keseluruhannya";
  if (!rows.includes(0)) {
    return [
      `Yang tergambar hanya ${blockWords(table, { rows, columns })}. ${who} bertanya tentang Sayur, ${vegetables} dari ${all} gerobak di tabel. Yang tidak diblok tidak bisa ia lihat.`,
      `baris mana yang ditanyakan ${who}`,
    ];
  }
  if (rows.length === 1) {
    return [
      `Yang tergambar hanya Sayur, ${vegetables} gerobak. Tanpa sampah yang lain, ${who} tidak bisa melihat apakah itu banyak. Di tabel, semua sampah ada ${all} gerobak.`,
      "sayur perlu dibandingkan dengan apa",
    ];
  }
  const next = names[rows[1]];
  if (shape === "line") {
    return [
      `Garis menyambung Sayur ke ${next}, seolah yang satu berubah jadi yang lain. Padahal semuanya sampah dari bulan yang sama. Sayurnya ${vegetables} dari ${all} gerobak, dan garis tidak memperlihatkan itu.`,
      askShape,
    ];
  }
  if (shape === "bar") {
    return [
      rows.includes(total)
        ? `${TOTAL} berdiri di samping jenis sampah, seolah satu jenis sendiri. Padahal ${all} gerobak itu gabungan semuanya, dan ${vegetables} di antaranya sayur. Di antara ${rows.length} batang, itu sulit terlihat.`
        : `Batang Sayur ${vegetables} gerobak, di samping ${next} yang hanya ${values[rows[1]][0]}. ${who} jadi membandingkan sayur dengan jenis lain, bukan dengan semua sampah. Dari semua sampah, sayur ${vegetables} dari ${all} gerobak.`,
      askShape,
    ];
  }
  const pie = `Di lingkaranmu, sayur ${vegetables} dari ${rows.reduce((sum, row) => sum + values[row][0], 0)} gerobak`;
  if (rows.includes(total)) {
    return [
      `${pie}. Padahal ${TOTAL}, ${all} gerobak, sudah berisi semua jenis sampah. Sayur jadi terhitung dua kali.`,
      "baris mana yang sudah berisi baris lain",
    ];
  }
  const absent = names.filter((_, row) => row !== total && !rows.includes(row));
  return [
    `${pie}, karena ${listed(absent)} tidak ikut. Di tabel, semua sampah ada ${all} gerobak. Jadi bagian sayur tampak lebih besar dari sebenarnya.`,
    "sampah apa saja yang harus ikut supaya lingkarannya berarti semuanya",
  ];
}

function marketHint(table: Table, chart: Chart, errand: Exclude<Errand, { question: "share" }>): HintParts {
  const { rows, columns, shape } = chart;
  const { names, values } = table;
  const { question, who } = errand;
  const { act, eye } = readChart(table, chart, errand);
  const markets = marketsOf(table);
  const last = lastColumn(table);
  const [first, now] = [table.columns[0], table.columns[last]];
  const namesOf = (list: readonly number[]) => listed(list.map((row) => names[row]));
  const askMonth = `bulan mana yang ditanyakan ${who}`;
  const askRise = "bagaimana pasar yang terus naik bisa terlihat";

  if (question === "split" && shape !== "pie") {
    const figures = markets.map((row) => values[row][last]);
    const all = figures.reduce((sum, figure) => sum + figure, 0);
    return [
      `Biayanya satu tagihan, dan harus terbagi habis untuk ketiga pasar. Di bulan ${now} sampahnya ${figures.join(" + ")} = ${all} gerobak. Grafik ${SHAPE_NAMES[shape].toLowerCase()} tidak memperlihatkan ${all} itu sebagai satu keseluruhan.`,
      "bentuk mana yang memperlihatkan bagian dari satu keseluruhan",
    ];
  }
  if (act.kind === "search" || !markets.some((row) => rows.includes(row))) {
    const column = columns[columns.length - 1];
    return [
      `${TOTAL} ikut diblok, jadi ikut tergambar seperti sebuah pasar. Padahal isinya gabungan ${namesOf(markets)}. Karena itu di bulan ${table.columns[column]} angkanya ${values[names.indexOf(TOTAL)][column]}, lebih besar dari pasar mana pun.`,
      "baris mana yang bukan nama pasar",
    ];
  }
  const missing = markets.filter((row) => !rows.includes(row));
  const cutUp = shape === "pie" && columns.length > 1;
  // In the order of the result card: the treasurer sees the many slices first, the others who is missing
  if (missing.length > 0 && !(cutUp && question === "split")) {
    const there = `Yang tergambar hanya ${namesOf(rows)}, sesuai baris yang kamu blok.`;
    return [
      question === "split"
        ? `${there} Di bulan ${now} ${namesOf(missing)} juga membuang sampah: ${listed(missing.map((row) => `${values[row][last]}`))} gerobak.`
        : `${there} ${who} harus memilih satu dari tiga pasar, dan ${namesOf(missing)} tidak bisa ia lihat.`,
      `pasar mana saja yang harus ada di grafik untuk ${who}`,
    ];
  }
  if (cutUp) {
    return [
      `Kamu memblok ${rows.length} baris dan ${columns.length} bulan, jadi lingkarannya terbagi ${rows.length * columns.length}. Satu pasar punya ${columns.length} potongan, satu untuk tiap bulan. Bagian satu pasar jadi tercerai-berai.`,
      question === "rising" ? "bentuk mana yang memperlihatkan sampah dari bulan ke bulan" : askMonth,
    ];
  }
  if (question === "split") {
    const [column] = columns;
    const most = highest(markets, (row) => values[row][column]);
    return [
      `Kamu memblok ${table.columns[column]}, waktu sampah ${names[most]} masih ${values[most][column]} gerobak. Di bulan ${now} tinggal ${values[most][last]}. Dengan grafikmu, ${names[most]} membayar untuk sampah yang sudah tidak ada.`,
      askMonth,
    ];
  }
  const rising = risingMarket(table);
  if (eye === null) {
    return columns.length === 1
      ? [
          `Kamu memblok satu bulan, lalu memilih garis. Garisnya menyambung ${names[0]} ke ${names[1]}, seolah pasar yang satu berubah jadi pasar yang lain. Garis hanya bercerita kalau titik-titiknya milik pasar yang sama.`,
          question === "rising" ? askRise : "bentuk mana yang memperlihatkan tiga pasar berdampingan",
        ]
      : [
          `Kamu memblok ${listed(columns.map((column) => table.columns[column]))}, jadi tiap garis hanya punya dua titik. Di tabel, sampah ${names[rising]} dari ${first} sampai ${now} ${values[rising].join(", ")}. Itu baru terlihat kalau bulannya cukup.`,
          `berapa bulan yang perlu dilihat ${who}`,
        ];
  }
  const seen = `Yang paling menonjol di grafikmu ${names[eye.row]}, ${values[eye.row][eye.column]} gerobak di bulan ${table.columns[eye.column]}.`;
  if (question === "rising") {
    return [`${seen} Dari ${first} sampai ${now} sampahnya ${values[eye.row].join(", ")}. Di ${names[rising]} ${values[rising].join(", ")}.`, askRise];
  }
  const fullest = fullestMarket(table);
  return [`${seen} Di bulan ${now} sampahnya tinggal ${values[eye.row][last]}, dan ${names[fullest]} sudah ${values[fullest][last]}.`, askMonth];
}

/** The chart that fits a question about the markets, for beside the one of the learner. */
export function fittingChart(table: Table, { question }: Errand): Chart {
  return {
    rows: marketsOf(table),
    columns: question === "rising" ? positions(table.columns) : [lastColumn(table)],
    shape: question === "rising" ? "line" : question === "split" ? "pie" : "bar",
  };
}

/* ---------- The tables ---------- */

export const MARKETS = ["Sangir", "Sungai Pagu", "Pauh Duo"] as const;
const MONTHS = ["Mei", "Juni", "Juli", "Agustus"] as const;
export const NEXT_MONTH = "September";

type Rows = readonly (readonly number[])[];

function withTotal(table: Table): Table {
  const sums = table.columns.map((_, column) => table.values.reduce((sum, row) => sum + row[column], 0));
  return { ...table, names: [...table.names, TOTAL], values: [...table.values, sums] };
}

/** The markets keep their order; which of them has which row moves on every round. */
function marketTable(cases: readonly Rows[], round: number, shift: number): Table {
  const rows = cases[round % cases.length];
  return { columns: MONTHS, names: MARKETS, values: MARKETS.map((_, i) => rows[(i + round + shift) % 3]) };
}

/** Was the fullest until last month, is the fullest now, and always the same. */
const BIN_CASES: readonly Rows[] = [
  [[40, 34, 28, 22], [18, 22, 27, 32], [20, 21, 20, 21]],
  [[44, 37, 30, 24], [19, 24, 29, 35], [22, 20, 21, 22]],
  [[38, 35, 27, 20], [16, 21, 26, 31], [18, 19, 17, 18]],
  [[45, 39, 33, 25], [21, 26, 32, 38], [24, 23, 25, 24]],
  [[42, 36, 30, 23], [20, 24, 28, 34], [21, 22, 21, 20]],
];

export function binTable(round: number): Table {
  return marketTable(BIN_CASES, round, 0);
}

/** High but always the same, lower and always the same, and the one that climbs. */
const TRUCK_CASES: readonly Rows[] = [
  [[28, 29, 28, 28], [20, 19, 21, 20], [8, 13, 19, 25]],
  [[27, 28, 29, 28], [18, 19, 18, 17], [5, 11, 17, 24]],
  [[29, 28, 28, 29], [16, 17, 16, 18], [10, 14, 19, 25]],
  [[28, 28, 29, 29], [21, 20, 22, 21], [7, 12, 18, 25]],
  [[29, 29, 28, 29], [14, 15, 14, 15], [9, 14, 19, 25]],
];

export function truckTable(round: number): Table {
  return marketTable(TRUCK_CASES, round, 0);
}

const KINDS = ["Sayur", "Plastik", "Kertas", "Lainnya"] as const;
const COMPOST_CASES: readonly (readonly number[])[] = [
  [36, 10, 8, 6],
  [35, 6, 5, 4],
  [20, 9, 6, 5],
  [56, 10, 8, 6],
  [48, 14, 10, 8],
];

export function compostTable(round: number): Table {
  const amounts = COMPOST_CASES[round % COMPOST_CASES.length];
  return withTotal({ columns: ["Gerobak"], names: KINDS, values: amounts.map((amount) => [amount]) });
}

/** Was the fullest until last month, is the fullest now and hardly moves, and the one that climbs. */
const PEOPLE_CASES: readonly Rows[] = [
  [[40, 37, 33, 20], [30, 29, 31, 30], [8, 13, 19, 25]],
  [[44, 40, 35, 22], [31, 30, 32, 31], [9, 14, 20, 26]],
  [[42, 38, 34, 18], [29, 31, 30, 31], [7, 12, 18, 25]],
  [[46, 41, 36, 24], [33, 32, 34, 33], [11, 16, 22, 28]],
  [[43, 39, 35, 19], [30, 32, 31, 32], [6, 12, 19, 26]],
];

/** Shifted, so that the climbing market is not the one of the truck screen. */
export function peopleTable(round: number): Table {
  return withTotal(marketTable(PEOPLE_CASES, round, 1));
}
