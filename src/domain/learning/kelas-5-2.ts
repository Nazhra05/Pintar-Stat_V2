import { readNumber, writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

/**
 * Klasifikasi. The learner ropes off the guests of a hot spring by age and has to live with the
 * three figures that are left, orders floats for three pools that each group ages in their own way,
 * labels the boxes of a conveyor, and finds out for three requests at once whether two tables can
 * be put together.
 * Basis: `docs/kurikulum/modul-01-satu-data-indonesia.md` 2.2.1 and 6.1; the standard groups in the
 * texts come from the catalogue of BPS (SDSN 2025, read on 2026-12-25).
 * Card: `docs/content/v3/19-klasifikasi.md`.
 */

export const LESSON_52_TOTAL_STEPS = 4;

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

/** People, floats and schools come whole. NaN while nothing is filled in. */
export function readWhole(text: string): number {
  return Math.round(readNumber(text));
}

/* ---------- Ropes on an age line ---------- */

/** A rope at 5 has 0-4 on its left, and 5 and older on its right. */
export const FIRST_ROPE = 1;
export const LAST_ROPE = 80;

export interface AgeGroup {
  readonly from: number;
  /** Null for the oldest group, which has no end. */
  readonly to: number | null;
  readonly count: number;
}

export function groupsOf(ages: readonly number[], ropes: readonly number[]): readonly AgeGroup[] {
  return [0, ...ropes].map((from, i) => {
    const to = i < ropes.length ? ropes[i] - 1 : null;
    return { from, to, count: ages.filter((age) => age >= from && (to === null || age <= to)).length };
  });
}

export function rangeWords({ from, to }: Pick<AgeGroup, "from" | "to">): string {
  if (to === null) return `${from} ke atas`;
  return from === to ? String(from) : `${from}-${to}`;
}

export function yearWords({ from, to }: Pick<AgeGroup, "from" | "to">): string {
  return to === null ? `${from} tahun ke atas` : `${rangeWords({ from, to })} tahun`;
}

/** Small children and old people get more room, the middle of life less: [age, place on the line]. */
const SCALE = [[0, 0], [10, 140], [50, 220], [81, 332]] as const;
const LINE_LENGTH = 332;

/** Where an age stands on the line, from 0 to 1. */
export function ageToPlace(age: number): number {
  const i = Math.max(1, SCALE.findIndex(([until]) => age <= until));
  const [[fromAge, fromPlace], [toAge, toPlace]] = [SCALE[i - 1], SCALE[i]];
  return (fromPlace + ((age - fromAge) / (toAge - fromAge)) * (toPlace - fromPlace)) / LINE_LENGTH;
}

/** The rope that belongs to a place on the line. */
export function placeToRope(place: number): number {
  let nearest = FIRST_ROPE;
  for (let rope = FIRST_ROPE; rope <= LAST_ROPE; rope++) {
    if (Math.abs(ageToPlace(rope) - place) < Math.abs(ageToPlace(nearest) - place)) nearest = rope;
  }
  return nearest;
}

/* ---------- Screen 1: the guest book of a hot spring ---------- */

export type Ropes = readonly [number, number];
export const START_ROPES: Ropes = [20, 40];

/** One rope stays on its own side of the other. */
export function moveRope(ropes: Ropes, which: 0 | 1, to: number): Ropes {
  const [first, second] = ropes;
  return which === 0
    ? [Math.min(Math.max(to, FIRST_ROPE), second - 1), second]
    : [first, Math.max(Math.min(to, LAST_ROPE), first + 1)];
}

export interface GuestCase {
  /** From young to old. */
  readonly ages: readonly number[];
  /** Floats are for everybody younger than this. */
  readonly floatBelow: number;
  /** Free from this age on. */
  readonly freeFrom: number;
}

/** Somebody stands on each side of both limits, so that a rope beside a limit is always noticed. */
const GUEST_CASES: readonly GuestCase[] = [
  { ages: [2, 3, 4, 4, 5, 9, 13, 25, 34, 59, 60, 70], floatBelow: 5, freeFrom: 60 },
  { ages: [1, 3, 6, 6, 7, 8, 12, 30, 41, 54, 55, 63], floatBelow: 7, freeFrom: 55 },
  { ages: [0, 2, 3, 4, 4, 10, 16, 28, 64, 65, 66, 72], floatBelow: 4, freeFrom: 65 },
  { ages: [1, 2, 5, 5, 6, 7, 15, 33, 49, 50, 58, 71], floatBelow: 6, freeFrom: 50 },
  { ages: [3, 4, 7, 8, 8, 11, 20, 45, 62, 69, 70, 74], floatBelow: 8, freeFrom: 70 },
];

export function guestCaseOf(round: number): GuestCase {
  return GUEST_CASES[round % GUEST_CASES.length];
}

/** What the two at the gate do with the three figures: floats for the youngest, tickets for the oldest. */
export interface Opening {
  readonly floats: number;
  readonly floatsNeeded: number;
  readonly tickets: number;
  readonly ticketsNeeded: number;
  readonly outcome: Outcome | null;
}

const rowWords = (groups: readonly AgeGroup[]) =>
  groups.map((group) => `${yearWords(group)}: ${group.count} orang`).join(" dan ");
const countAll = (groups: readonly AgeGroup[]) => groups.reduce((sum, { count }) => sum + count, 0);

export function openSpring({ ages, floatBelow, freeFrom }: GuestCase, ropes: Ropes): Opening {
  const groups = groupsOf(ages, ropes);
  // They take the rows that lie within the limit; without one, the row that the limit falls in
  const inside = groups.filter(({ to }) => to !== null && to < floatBelow);
  const floatRows = inside.length > 0 ? inside : groups.slice(0, 1);
  const above = groups.filter(({ from }) => from >= freeFrom);
  const ticketRows = above.length > 0 ? above : groups.slice(-1);

  const floats = countAll(floatRows);
  const floatsNeeded = ages.filter((age) => age < floatBelow).length;
  const tickets = countAll(ticketRows);
  const ticketsNeeded = ages.filter((age) => age >= freeFrom).length;

  const events: Outcome[] = [];
  if (floats !== floatsNeeded) {
    events.push({
      label:
        floats > floatsNeeded
          ? `Yang berumur ${ages[floats - 1]} tahun mendapat pelampung bebek.`
          : `${floatsNeeded - floats} anak berdiri di tepi kolam tanpa pelampung.`,
      why: `Di bukumu tertulis ${rowWords(floatRows)}. Pelampung yang disiapkan ${floats}.`,
    });
  }
  if (tickets !== ticketsNeeded) {
    events.push({
      label:
        tickets > ticketsNeeded
          ? `Yang berumur ${ages[ages.length - tickets]} tahun masuk gratis.`
          : `Yang berumur ${ages[ages.length - ticketsNeeded]} tahun harus membayar.`,
      why: `Di bukumu tertulis ${rowWords(ticketRows)}. Karcis gratis yang disiapkan ${tickets}.`,
    });
  }
  const [first, second] = events;
  return {
    floats,
    floatsNeeded,
    tickets,
    ticketsNeeded,
    outcome: first
      ? { label: first.label, why: `${second ? second.label : first.why} Umur tiap orang tidak tertulis lagi.` }
      : null,
  };
}

/** For ropes that went wrong: there is always a row then that lies across the limit of the board. */
export function springHint(current: GuestCase, ropes: Ropes): IlaHint {
  const { ages, floatBelow, freeFrom } = current;
  const { floats, floatsNeeded } = openSpring(current, ropes);
  // As on the result card, the floats come first
  const [limit, rule, others] =
    floats !== floatsNeeded
      ? [floatBelow, `Pelampung untuk umur ${rangeWords({ from: 0, to: floatBelow - 1 })}`, "lebih tua"]
      : [freeFrom, `Karcis gratis mulai umur ${freeFrom}`, "lebih muda"];
  const mixed = groupsOf(ages, ropes).find(({ to }) => to === null || to >= limit)!;
  return {
    explain: `${rule}, tetapi baris ${yearWords(mixed)} di bukumu mencampur mereka dengan yang ${others}. Batas di papan ada di antara umur ${limit - 1} dan ${limit}. Dengan tali di ${limit}, jumlah mereka punya baris sendiri.`,
    ask: "Untuk tamu berikutnya, di antara umur berapa saja batas di papan?",
  };
}

/* ---------- Screen 2: three pools, one order ---------- */

/** Every pool ropes off its guests in its own way. The ages are the notes that can be asked for. */
export interface Pool {
  readonly name: string;
  readonly ages: readonly number[];
  readonly ropes: readonly number[];
}

export interface PoolsCase {
  readonly floatBelow: number;
  readonly pools: readonly [Pool, Pool, Pool];
}

const POOLS_CASES: readonly PoolsCase[] = [
  {
    floatBelow: 5,
    pools: [
      { name: "Kolam A", ages: [0, 1, 1, 2, 3, 3, 4, 6, 9, 12, 24, 31, 45], ropes: [5, 18] },
      { name: "Kolam B", ages: [0, 1, 2, 2, 2, 3, 3, 4, 4, 4, 7, 10, 19, 33, 52], ropes: [2, 5, 12] },
      { name: "Kolam C", ages: [1, 3, 4, 4, 5, 6, 9, 14, 28, 36, 60], ropes: [7, 18] },
    ],
  },
  {
    floatBelow: 6,
    pools: [
      { name: "Kolam A", ages: [1, 2, 4, 5, 5, 6, 7, 8, 9, 13, 27, 40], ropes: [10, 30] },
      { name: "Kolam B", ages: [0, 2, 3, 3, 4, 5, 8, 11, 22, 38, 61], ropes: [6, 15] },
      { name: "Kolam C", ages: [0, 1, 2, 2, 3, 4, 5, 7, 12, 25, 47], ropes: [3, 6, 15] },
    ],
  },
  {
    floatBelow: 4,
    pools: [
      { name: "Kolam A", ages: [0, 1, 1, 2, 2, 3, 3, 5, 8, 16, 29, 44], ropes: [1, 4, 9] },
      { name: "Kolam B", ages: [1, 2, 3, 4, 4, 5, 5, 11, 15, 32, 56], ropes: [6, 16] },
      { name: "Kolam C", ages: [0, 1, 2, 3, 3, 6, 10, 21, 37, 49], ropes: [4, 12] },
    ],
  },
  {
    floatBelow: 7,
    pools: [
      { name: "Kolam A", ages: [1, 2, 4, 5, 6, 6, 9, 14, 30, 42], ropes: [7, 17] },
      { name: "Kolam B", ages: [2, 3, 5, 6, 6, 7, 8, 9, 10, 11, 12, 18, 45], ropes: [13, 40] },
      { name: "Kolam C", ages: [0, 1, 2, 2, 3, 4, 5, 6, 6, 8, 12, 26, 51], ropes: [4, 7, 13] },
    ],
  },
];

export function poolsCaseOf(round: number): PoolsCase {
  return POOLS_CASES[round % POOLS_CASES.length];
}

export function floatsNeededAt({ pools, floatBelow }: PoolsCase): number {
  return pools.reduce((sum, { ages }) => sum + ages.filter((age) => age < floatBelow).length, 0);
}

/** `pool` is the one that the result card talks about. */
export interface OrderOutcome extends Outcome {
  readonly pool: number;
}

export function orderOutcome(current: PoolsCase, order: number): OrderOutcome | null {
  const { pools, floatBelow } = current;
  const needed = floatsNeededAt(current);
  if (order === needed) return null;
  const asked = rangeWords({ from: 0, to: floatBelow - 1 });
  if (order < needed) {
    const pool = pools.findIndex(({ ropes }) => ropes[0] < floatBelow);
    return {
      pool,
      label: `${needed - order} anak berdiri di tepi kolam tanpa pelampung.`,
      why: `Di ${pools[pool].name}, umur ${asked} tahun terbagi dalam dua baris.`,
    };
  }
  const pool = pools.findIndex(({ ropes }) => ropes[0] > floatBelow);
  const [widest] = groupsOf(pools[pool].ages, pools[pool].ropes);
  return {
    pool,
    label: `${writeNumber(order - needed)} pelampung sisa.`,
    why: `Di ${pools[pool].name}, baris ${rangeWords(widest)} tahun juga berisi anak yang lebih besar.`,
  };
}

/** Every case has one pool with smaller rows and one with a wider row. */
export function orderHint(current: PoolsCase, order: number): IlaHint {
  const { floatBelow } = current;
  const pools = current.pools.map(({ name, ages, ropes }) => ({
    name,
    first: ropes[0],
    rows: groupsOf(ages, ropes),
    needed: ages.filter((age) => age < floatBelow).length,
  }));
  const narrow = pools.find(({ first }) => first < floatBelow)!;
  const wide = pools.find(({ first }) => first > floatBelow)!;
  const needed = floatsNeededAt(current);
  const from =
    order === countAll(pools.map(({ rows }) => rows[0]))
      ? ", jumlah baris pertama ketiga kolam"
      : order === needed - wide.needed + wide.rows[0].count
        ? `, termasuk semua anak di baris ${yearWords(wide.rows[0])} ${wide.name}`
        : "";
  const parts = narrow.rows.filter(({ to }) => to !== null && to < floatBelow).map(({ count }) => count);
  return {
    explain: `Kamu memesan ${writeNumber(order)}${from}. Umur ${rangeWords({ from: 0, to: floatBelow - 1 })} di ${narrow.name} ada ${parts.join(" + ")}, dan di ${wide.name} ${wide.needed} menurut catatannya. Semuanya ${pools.map((pool) => pool.needed).join(" + ")}, jadi ${needed} pelampung.`,
    ask: "Di pesanan berikutnya, baris mana yang berisi tepat umur yang perlu pelampung?",
  };
}

/* ---------- Screen 3: a conveyor and three boxes ---------- */

export type ItemId =
  | "child-shirt" | "adult-shirt" | "rice" | "noodles" | "porridge"
  | "story-book" | "cook-book" | "pan" | "ball" | "doll"
  | "pencil" | "school-bag" | "school-shoes" | "rain-boots"
  | "blanket" | "pillow" | "towel" | "soap" | "plate";

export interface ItemKind {
  readonly id: ItemId;
  readonly name: string;
  readonly count: number;
}

export interface BoxLabel {
  readonly name: string;
  readonly fits: readonly ItemId[];
}

export interface BeltCase {
  readonly kinds: readonly ItemKind[];
  readonly labels: readonly BoxLabel[];
}

const BELT_CASES: readonly BeltCase[] = [
  {
    kinds: [
      { id: "child-shirt", name: "baju anak", count: 3 },
      { id: "adult-shirt", name: "baju dewasa", count: 2 },
      { id: "rice", name: "beras", count: 2 },
      { id: "noodles", name: "mi", count: 1 },
      { id: "porridge", name: "bubur bayi", count: 2 },
    ],
    labels: [
      { name: "Pakaian", fits: ["child-shirt", "adult-shirt"] },
      { name: "Barang anak", fits: ["child-shirt", "porridge"] },
      { name: "Makanan", fits: ["rice", "noodles", "porridge"] },
      { name: "Pakaian anak", fits: ["child-shirt"] },
      { name: "Barang bagus", fits: ["child-shirt", "adult-shirt", "rice", "noodles", "porridge"] },
      { name: "Pakaian dewasa", fits: ["adult-shirt"] },
      { name: "Makanan bayi", fits: ["porridge"] },
    ],
  },
  {
    kinds: [
      { id: "story-book", name: "buku cerita", count: 3 },
      { id: "cook-book", name: "buku resep", count: 2 },
      { id: "pan", name: "panci", count: 2 },
      { id: "ball", name: "bola", count: 2 },
      { id: "doll", name: "boneka", count: 1 },
    ],
    labels: [
      { name: "Mainan", fits: ["ball", "doll"] },
      { name: "Untuk dapur", fits: ["cook-book", "pan"] },
      { name: "Barang anak", fits: ["story-book", "ball", "doll"] },
      { name: "Barang bagus", fits: ["story-book", "cook-book", "pan", "ball", "doll"] },
      { name: "Buku", fits: ["story-book", "cook-book"] },
      { name: "Boneka", fits: ["doll"] },
      { name: "Alat masak", fits: ["pan"] },
    ],
  },
  {
    kinds: [
      { id: "school-shoes", name: "sepatu sekolah", count: 3 },
      { id: "rain-boots", name: "sepatu bot", count: 2 },
      { id: "pencil", name: "pensil", count: 3 },
      { id: "school-bag", name: "tas", count: 2 },
    ],
    labels: [
      { name: "Barang sekolah", fits: ["school-shoes", "pencil", "school-bag"] },
      { name: "Sepatu", fits: ["school-shoes", "rain-boots"] },
      { name: "Sepatu sekolah", fits: ["school-shoes"] },
      { name: "Alat tulis", fits: ["pencil"] },
      { name: "Sepatu bot", fits: ["rain-boots"] },
      { name: "Tas", fits: ["school-bag"] },
      { name: "Barang bagus", fits: ["school-shoes", "rain-boots", "pencil", "school-bag"] },
    ],
  },
  {
    kinds: [
      { id: "blanket", name: "selimut", count: 2 },
      { id: "pillow", name: "bantal", count: 2 },
      { id: "towel", name: "handuk", count: 2 },
      { id: "soap", name: "sabun", count: 2 },
      { id: "plate", name: "piring", count: 2 },
    ],
    labels: [
      { name: "Barang dari kain", fits: ["blanket", "pillow", "towel"] },
      { name: "Handuk", fits: ["towel"] },
      { name: "Barang bagus", fits: ["blanket", "pillow", "towel", "soap", "plate"] },
      { name: "Alat makan", fits: ["plate"] },
      { name: "Selimut", fits: ["blanket"] },
      { name: "Alat tidur", fits: ["blanket", "pillow"] },
      { name: "Alat mandi", fits: ["towel", "soap"] },
    ],
  },
];

export function beltCaseOf(round: number): BeltCase {
  return BELT_CASES[round % BELT_CASES.length];
}

/** The things as they come along, one of each kind in turn. */
export function beltItems({ kinds }: BeltCase): readonly ItemKind[] {
  const longest = Math.max(...kinds.map(({ count }) => count));
  return Array.from({ length: longest }, (_, turn) => kinds.filter(({ count }) => count > turn)).flat();
}

/** The boxes that write a thing down; none means the floor. */
export function boxesFor(id: ItemId, labels: readonly BoxLabel[]): readonly number[] {
  return labels.flatMap(({ fits }, box) => (fits.includes(id) ? [box] : []));
}

function joinWords(words: readonly string[]): string {
  return words.length < 2 ? words.join() : `${words.slice(0, -1).join(", ")} dan ${words[words.length - 1]}`;
}

export function beltOutcome(current: BeltCase, labels: readonly BoxLabel[]): Outcome | null {
  const items = beltItems(current).length;
  const recap = beltItems(current).reduce((sum, { id }) => sum + boxesFor(id, labels).length, 0);
  const twice = current.kinds.filter(({ id }) => boxesFor(id, labels).length > 1);
  const fallen = current.kinds.filter(({ id }) => boxesFor(id, labels).length === 0);
  if (twice.length === 0 && fallen.length === 0) return null;
  const onFloor = fallen.reduce((sum, { count }) => sum + count, 0);
  const why = [
    ...(twice.length > 0 ? [`${joinWords(twice.map(({ name }) => name))} ditulis di lebih dari satu kotak.`] : []),
    ...(fallen.length > 0 ? [`${joinWords(fallen.map(({ name }) => name))} jatuh ke lantai.`] : []),
  ];
  return {
    // What is written twice can make up for what fell, and then the sums look fine
    label: recap === items ? `Rekapnya pas ${items}, tetapi ${onFloor} barang ada di lantai.` : `Rekapnya ${recap}, barangnya ${items}.`,
    why: why.map((one) => one.charAt(0).toUpperCase() + one.slice(1)).join(" "),
  };
}

/** The only three labels of the case that take every thing once. */
function fittingLabels(current: BeltCase): readonly BoxLabel[] {
  const { labels } = current;
  const sets = labels.flatMap((one, i) =>
    labels.slice(i + 1).flatMap((two, j) => labels.slice(i + j + 2).map((three) => [one, two, three]))
  );
  return sets.find((set) => beltOutcome(current, set) === null)!;
}

/** Of what was written twice and what fell, the one that the figure on the result card shows. */
export function beltHint(current: BeltCase, labels: readonly BoxLabel[]): IlaHint {
  const items = beltItems(current);
  const recap = items.reduce((sum, { id }) => sum + boxesFor(id, labels).length, 0);
  const twice = recap > items.length;
  const { id, name, count } = current.kinds.find((kind) => (twice ? boxesFor(kind.id, labels).length > 1 : boxesFor(kind.id, labels).length === 0))!;
  const capital = name.charAt(0).toUpperCase() + name.slice(1);
  const names = (some: readonly BoxLabel[]) => joinWords(some.map((label) => label.name));
  const fitting = names(fittingLabels(current));
  const taking = labels.filter(({ fits }) => fits.includes(id));
  return twice
    ? {
        explain: `${capital} cocok dengan label ${names(taking)}, jadi ${count} barang itu ditulis ${taking.length === 2 ? "dua" : "tiga"} kali. Dengan label ${fitting}, tiap barang ditulis sekali.`,
        ask: "Di antara label berikutnya, mana yang mengambil barang yang sama?",
      }
    : {
        explain: `Labelmu ${names(labels)}. ${capital} tidak cocok dengan satu pun, jadi ${count} barang itu jatuh. Dengan label ${fitting}, tiap barang punya satu kotak.`,
        ask: "Untuk barang berikutnya, adakah yang belum punya label?",
      };
}

/* ---------- Screen 4: three requests, sent together ---------- */

export interface Row {
  readonly label: string;
  readonly count: number;
  /** "part": what is asked for lies in this row together with something else. */
  readonly asked: "yes" | "no" | "part";
}

export interface PlaceTable {
  readonly place: string;
  readonly rows: readonly Row[];
}

export type Topic = "helmets" | "flags" | "repairs";

export interface Request {
  readonly topic: Topic;
  /** What has to be counted, as it reads within a sentence. */
  readonly what: string;
  readonly tables: readonly [PlaceTable, PlaceTable];
}

const yes = (label: string, count: number): Row => ({ label, count, asked: "yes" });
const no = (label: string, count: number): Row => ({ label, count, asked: "no" });
const part = (label: string, count: number): Row => ({ label, count, asked: "part" });
const tables = (sangir: readonly Row[], pauhDuo: readonly Row[]): Request["tables"] => [
  { place: "Sangir", rows: sangir },
  { place: "Pauh Duo", rows: pauhDuo },
];

const BADLY_DAMAGED = "sekolah yang rusak berat";
const STATE_SCHOOLS = "sekolah negeri";

/** In every round at least one can be answered from the tables and at least one cannot. */
const REQUEST_CASES: readonly (readonly [Request, Request, Request])[] = [
  [
    {
      topic: "repairs", what: BADLY_DAMAGED,
      tables: tables(
        [no("Baik", 6), no("Rusak ringan", 4), no("Rusak sedang", 2), yes("Rusak berat", 3)],
        [no("Layak", 8), part("Tidak layak", 5)]
      ),
    },
    {
      topic: "helmets", what: "anak umur 5-14 tahun",
      tables: tables([no("0-4", 6), yes("5-9", 7), yes("10-14", 5)], [no("0-4", 4), yes("5-14", 10)]),
    },
    {
      topic: "flags", what: STATE_SCHOOLS,
      tables: tables([yes("Negeri", 8), no("Swasta", 2)], [no("Swasta", 5), yes("Negeri", 9)]),
    },
  ],
  [
    {
      topic: "flags", what: STATE_SCHOOLS,
      tables: tables([no("Swasta", 3), yes("Negeri", 9)], [yes("Negeri", 6), no("Swasta", 4)]),
    },
    {
      topic: "repairs", what: BADLY_DAMAGED,
      tables: tables(
        [yes("Rusak berat", 4), no("Rusak sedang", 3), no("Rusak ringan", 5), no("Baik", 10)],
        [no("Baik", 7), no("Rusak ringan", 2), no("Rusak sedang", 6), yes("Rusak berat", 5)]
      ),
    },
    {
      topic: "helmets", what: "anak umur 6-12 tahun",
      tables: tables([no("0-5", 8), yes("6-12", 11), no("13-17", 6)], [part("0-9", 12), part("10-17", 9)]),
    },
  ],
  [
    {
      topic: "helmets", what: "anak umur 5-12 tahun",
      tables: tables(
        [no("0-4", 5), yes("5-12", 13), no("13-17", 4)],
        [no("0-4", 6), yes("5-8", 5), yes("9-12", 7), no("13-17", 3)]
      ),
    },
    {
      topic: "flags", what: STATE_SCHOOLS,
      tables: tables([yes("Negeri", 7), no("Swasta", 3)], [part("SD", 8), part("SMP", 4)]),
    },
    {
      topic: "repairs", what: BADLY_DAMAGED,
      tables: tables(
        [no("Baik", 9), no("Rusak ringan", 5), no("Rusak sedang", 3), yes("Rusak berat", 2)],
        [yes("Rusak berat", 6), no("Rusak sedang", 4), no("Rusak ringan", 3), no("Baik", 7)]
      ),
    },
  ],
  [
    {
      topic: "repairs", what: BADLY_DAMAGED,
      tables: tables(
        [no("Layak", 9), part("Tidak layak", 7)],
        [no("Baik", 5), no("Rusak ringan", 3), no("Rusak sedang", 4), yes("Rusak berat", 2)]
      ),
    },
    {
      topic: "helmets", what: "anak umur 5-9 tahun",
      tables: tables([no("0-4", 4), yes("5-9", 8), no("10-14", 7)], [part("0-6", 9), part("7-12", 8)]),
    },
    {
      topic: "flags", what: STATE_SCHOOLS,
      tables: tables([no("Swasta", 4), yes("Negeri", 11)], [yes("Negeri", 8), no("Swasta", 2)]),
    },
  ],
];

export function requestsOf(round: number): readonly Request[] {
  return REQUEST_CASES[round % REQUEST_CASES.length];
}

/** Null when the tables cannot tell. */
export function answerOf({ tables: both }: Request): number | null {
  const rows = both.flatMap((table) => table.rows);
  if (rows.some(({ asked }) => asked === "part")) return null;
  return rows.reduce((sum, { asked, count }) => sum + (asked === "yes" ? count : 0), 0);
}

/** Either a figure or the notes. */
export interface Reply {
  readonly figure: string;
  readonly notes: boolean;
}

export const EMPTY_REPLY: Reply = { figure: "", notes: false };
export const ASK_FOR_NOTES = "Minta catatannya";

export function isReplied({ figure, notes }: Reply): boolean {
  return notes || !Number.isNaN(readWhole(figure));
}

/** What the request is for, on the stage. */
export const TOPIC_WISHES: Readonly<Record<Topic, string>> = {
  helmets: "Tiap anak dapat helm sepeda.",
  flags: "Yang negeri dapat bendera baru.",
  repairs: "Tukang datang ke sana dulu.",
};

const EVENTS: Readonly<
  Record<
    Topic,
    {
      readonly enough: (n: number) => string;
      readonly short: (missing: number) => string;
      readonly over: (left: number) => string;
      /** Waited for notes that were not needed. */
      readonly late: string;
      readonly solved: string;
      /** A figure where the tables cannot tell: true for every figure. */
      readonly queue: (place: string, rows: string) => string;
    }
  >
> = {
  helmets: {
    enough: (n) => `${n} helm sepeda datang, dan semua anak kebagian.`,
    short: (n) => `${n} anak tidak mendapat helm sepeda.`,
    over: (n) => `${writeNumber(n)} helm sepeda sisa di gudang.`,
    late: "Helmnya baru datang sesudah libur sekolah.",
    solved: "Catatannya dibuka, dan semua anak kebagian helm.",
    queue: (place) => `Di ${place}, anak umur 3 tahun ikut antre helm sepeda.`,
  },
  flags: {
    enough: (n) => `${n} bendera datang, dan semua sekolah negeri kebagian.`,
    short: (n) => `${n} sekolah negeri tidak mendapat bendera.`,
    over: (n) => `${writeNumber(n)} bendera sisa di gudang.`,
    late: "Benderanya baru datang sesudah upacara.",
    solved: "Catatannya dibuka, dan semua sekolah negeri kebagian bendera.",
    queue: (place, rows) => `Di ${place}, semua sekolah di baris ${rows} ikut antre bendera.`,
  },
  repairs: {
    enough: (n) => `Tukang datang ke ${n} sekolah yang rusak berat.`,
    short: (n) => `${n} sekolah yang rusak berat tidak didatangi tukang.`,
    over: (n) => `${writeNumber(n)} regu tukang datang ke sekolah yang tidak rusak berat.`,
    late: "Tukangnya menunggu catatan, dan kelasnya kehujanan.",
    solved: "Catatannya dibuka, dan tukang tahu harus ke sekolah mana.",
    queue: (place, rows) => `Di ${place}, semua sekolah di baris ${rows} ikut antre tukang.`,
  },
};

export type RequestPicture = "enough" | "short" | "over" | "late" | "queue";

/** `yours`, `real` and `why` only when it went wrong. */
export interface RequestResult {
  readonly right: boolean;
  readonly picture: RequestPicture;
  readonly label: string;
  readonly yours?: string;
  readonly real?: string;
  readonly why?: string;
}

const quoted = (rows: readonly Row[]) => joinWords(rows.map(({ label }) => `“${label}”`));

export function requestResult(request: Request, reply: Reply): RequestResult {
  const { topic, what } = request;
  const events = EVENTS[topic];
  const answer = answerOf(request);

  if (answer === null) {
    if (reply.notes) return { right: true, picture: "enough", label: events.solved };
    const wide = request.tables.flatMap(({ place, rows }) => {
      const parts = rows.filter(({ asked }) => asked === "part");
      return parts.length > 0 ? [{ place, rows: quoted(parts) }] : [];
    })[0];
    return {
      right: false,
      picture: "queue",
      label: events.queue(wide.place, wide.rows),
      yours: writeNumber(readWhole(reply.figure)),
      real: ASK_FOR_NOTES,
      why: `Tabel ${wide.place} memakai baris ${wide.rows}. Berapa ${what} di dalamnya tidak tertulis.`,
    };
  }

  const figure = readWhole(reply.figure);
  if (!reply.notes && figure === answer) return { right: true, picture: "enough", label: events.enough(answer) };
  const fitting = request.tables
    .map(({ place, rows }) => `${place} ${quoted(rows.filter(({ asked }) => asked === "yes"))}`)
    .join(", ");
  const real = { right: false, real: String(answer), why: `Baris yang cocok: ${fitting}.` };
  if (reply.notes) return { ...real, picture: "late", label: events.late, yours: ASK_FOR_NOTES };
  return {
    ...real,
    ...(figure < answer
      ? { picture: "short" as const, label: events.short(answer - figure) }
      : { picture: "over" as const, label: events.over(figure - answer) }),
    yours: writeNumber(figure),
  };
}

const ROW_WORDS = ["pertama", "kedua", "ketiga", "keempat"];

/** For a request that went wrong. */
export function requestHint(request: Request, reply: Reply): IlaHint {
  const { what, tables: both } = request;
  const ask = "Di permintaan berikutnya, baris mana yang berisi tepat yang diminta?";
  const answer = answerOf(request);
  const asked = both.map(({ rows }) => rows.filter((row) => row.asked === "yes"));
  const sums = asked.map((rows) => rows.map(({ count }) => count).join(" + "));
  if (reply.notes) {
    return {
      explain: `Kamu meminta catatan untuk ${what}, padahal barisnya sudah pas. Jumlahnya ${both.map(({ place }, i) => `${place} ${sums[i]}`).join(" dan ")}, jadi ${answer}. Catatan itu hanya mengulang angka yang sama.`,
      ask,
    };
  }
  const figure = readWhole(reply.figure);
  if (answer === null) {
    const mixed = both.findIndex(({ rows }) => rows.some((row) => row.asked === "part"));
    const clear = 1 - mixed;
    return {
      explain: `Kamu menulis ${writeNumber(figure)} untuk ${what}. Di ${both[clear].place} jumlahnya terbaca, ${sums[clear]}. Di ${both[mixed].place}, ${quoted(both[mixed].rows.filter((row) => row.asked === "part"))} mencampurnya dengan yang lain, jadi hanya catatannya yang tahu.`,
      ask,
    };
  }
  const [one, other] = both.map(({ rows }) => rows);
  const beside = one.findIndex(({ count }, i) => i < other.length && count + other[i].count === figure);
  return {
    explain: `Kamu menulis ${writeNumber(figure)} untuk ${what}${beside < 0 ? "" : `, jumlah baris ${ROW_WORDS[beside]} di kedua tabel`}. Yang diminta ada di ${both.map(({ place }, i) => `${quoted(asked[i])} di ${place}`).join(" dan ")}. Jumlahnya ${sums.join(" + ")}, jadi ${answer}.`,
    ask,
  };
}

const COUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

export function requestsMissed(results: readonly RequestResult[]): string | null {
  const missed = results.filter(({ right }) => !right).length;
  return missed === 0 ? null : `${COUNT_WORDS[missed]} permintaan belum beres.`;
}
