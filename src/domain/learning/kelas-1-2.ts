import { pressKey, type Calculator } from "./calculator";

/**
 * Satuan. The learner orders a fence from a recap of bare numbers, asks how much a jerigen holds,
 * brings one column to one unit, then decides per order whether to convert or to ask.
 * Definitions of satuan and ukuran: `modul-01` 6.1. Card: `docs/content/v3/06-satuan.md`.
 */

export const LESSON_12_TOTAL_STEPS = 4;

/* ---------- Numbers as the learner types them ---------- */

/**
 * NaN when it is not a number. A dot before exactly three digits separates thousands, as in
 * "6.000"; every other dot is a decimal point. A number that starts with 0 has no thousands, so
 * "0.900" is 0,9.
 */
export function readNumber(text: string): number {
  const typed = text.trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(typed)) {
    return Number(typed.replaceAll(".", "").replace(",", "."));
  }
  return /^\d+([.,]\d+)?$/.test(typed) ? Number(typed.replace(",", ".")) : NaN;
}

const INDONESIAN = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 4 });

export function writeNumber(value: number): string {
  return INDONESIAN.format(value);
}

function same(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-6;
}

/** What a tap on a field writes down, also when "=" was not pressed yet. Null while there is nothing to write. */
export function calculatorResult(calculator: Calculator): string | null {
  const { shown, pending, fresh } = calculator;
  if (shown === "0" && fresh && !pending) return null;
  const result = pending && fresh ? shown : pressKey(calculator, "=").shown;
  if (result === "E") return null;
  // Nobody orders less than nothing: more was brought than is needed
  return result.startsWith("-") ? "0" : result;
}

/** What happened, for the result card. Null stands for the right answer. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
}

/* ---------- Screen 1: order the fence ---------- */

export interface FencePlace {
  readonly place: string;
  /** The bare number in the recap. */
  readonly recap: number;
  readonly note: readonly string[];
  readonly meters: number;
}

export const FENCE_PLACES: readonly FencePlace[] = [
  { place: "Sangir", recap: 120, note: ["120 meter"], meters: 120 },
  { place: "Pauh Duo", recap: 80, note: ["80 meter"], meters: 80 },
  { place: "Sungai Pagu", recap: 100, note: ["100 lembar", "1 lembar = 4 meter"], meters: 400 },
];

export const CLIFF_METERS = FENCE_PLACES.reduce((sum, { meters }) => sum + meters, 0);
/** From here to the end of the cliff the road bends. */
export const BEND_AT = 480;

export function fenceOutcome(ordered: number): Outcome | null {
  if (same(ordered, CLIFF_METERS)) return null;
  if (ordered > CLIFF_METERS) {
    return {
      label: "Pagarnya kebanyakan.",
      why: "Pagar sudah sampai di ujung jurang, dan sisanya menumpuk di tepi jalan.",
    };
  }
  if (ordered > BEND_AT) {
    return {
      label: "Pagarnya habis di tengah tikungan.",
      why: "Ujung jurangnya masih terbuka, padahal bus sekolah lewat di situ setiap pagi.",
    };
  }
  const [sangir, pauhDuo, sungaiPagu] = FENCE_PLACES;
  const inSungaiPagu = ordered - sangir.meters - pauhDuo.meters;
  const built =
    inSungaiPagu > 0
      ? `Di Sungai Pagu terpasang ${writeNumber(inSungaiPagu)} meter${
          same(inSungaiPagu, sungaiPagu.recap) ? ", persis angka di rekap" : ""
        }.`
      : `Di Sungai Pagu belum ada pagar sama sekali.`;
  return {
    label: "Pagarnya habis sebelum tikungan.",
    why: `${built} Jurangnya masih panjang, dan bus sekolah lewat di situ setiap pagi.`,
  };
}

/* ---------- Screen 2: water for the shelter ---------- */

export const WATER_NEED = 500;

export interface WaterCase {
  /** Every nagari sent this many. */
  readonly jerigens: number;
  readonly nagari: readonly {
    readonly name: string;
    readonly liters: number;
    /** Only this note says how much one jerigen holds. */
    readonly written?: true;
  }[];
}

const waterCase = (jerigens: number, liters: readonly number[], written: number): WaterCase => ({
  jerigens,
  nagari: ["Lubuk Gadang", "Pasir Talang", "Bidar Alam"].map((name, i) => ({
    name,
    liters: liters[i],
    ...(i === written ? { written: true as const } : {}),
  })),
});

export const WATER_CASES: readonly WaterCase[] = [
  waterCase(10, [20, 10, 5], 0),
  waterCase(8, [5, 25, 10], 1),
  waterCase(9, [10, 5, 20], 2),
  waterCase(10, [20, 5, 15], 0),
];

export function waterCaseOf(round: number): WaterCase {
  return WATER_CASES[round % WATER_CASES.length];
}

export function broughtLiters({ jerigens, nagari }: WaterCase): number {
  return nagari.reduce((sum, { liters }) => sum + jerigens * liters, 0);
}

const MORNING = 6;
const EVENING = 18;

/** The tank is filled at 6 in the morning for a day until 18. Null when it lasts all day. */
export function tankEmptyAt(liters: number): number | null {
  if (liters >= WATER_NEED || same(liters, WATER_NEED)) return null;
  return Math.floor(MORNING + ((EVENING - MORNING) * liters) / WATER_NEED);
}

export function waterOutcome(current: WaterCase, extra: number): Outcome | null {
  const brought = broughtLiters(current);
  const total = brought + extra;
  if (same(total, WATER_NEED)) return null;
  const contents = current.nagari.map(({ liters }) => liters);
  const arrived = `Isi satu jerigennya ${contents[0]}, ${contents[1]}, dan ${contents[2]} liter, jadi yang datang ${brought} liter.`;
  const withOrder = extra > 0 ? ` Dengan kirimanmu menjadi ${writeNumber(total)} liter.` : "";
  const emptyAt = tankEmptyAt(total);
  return {
    label:
      emptyAt === null
        ? `${writeNumber(total - WATER_NEED)} liter tidak muat di bak.`
        : `Pukul ${emptyAt} baknya sudah kosong.`,
    why: arrived + withOrder,
  };
}

/* ---------- Screen 3: where the drying floor is built ---------- */

export type WeightUnit = "kg" | "kuintal" | "ton";
const PER_TON: Readonly<Record<WeightUnit, number>> = { kg: 1000, kuintal: 10, ton: 1 };

export interface HarvestNote {
  readonly place: string;
  readonly amount: number;
  readonly unit: WeightUnit;
}

const harvestCase = (...notes: readonly (readonly [number, WeightUnit])[]): readonly HarvestNote[] =>
  ["Sangir", "Sungai Pagu", "Pauh Duo", "Sangir Jujuan"].map((place, i) => ({
    place,
    amount: notes[i][0],
    unit: notes[i][1],
  }));

/** In every case the biggest number, and the biggest number once kg is converted, are other places than the biggest harvest. */
export const HARVEST_CASES: readonly (readonly HarvestNote[])[] = [
  harvestCase([900, "kg"], [12, "kuintal"], [4, "ton"], [2500, "kg"]),
  harvestCase([15, "kuintal"], [3200, "kg"], [800, "kg"], [5, "ton"]),
  harvestCase([3, "ton"], [700, "kg"], [1800, "kg"], [14, "kuintal"]),
  harvestCase([2800, "kg"], [6, "ton"], [16, "kuintal"], [600, "kg"]),
];

export function harvestCaseOf(round: number): readonly HarvestNote[] {
  return HARVEST_CASES[round % HARVEST_CASES.length];
}

export function inTons({ amount, unit }: HarvestNote): number {
  return amount / PER_TON[unit];
}

export function writeHarvest({ amount, unit }: HarvestNote): string {
  return `${writeNumber(amount)} ${unit}`;
}

export function topPlace(tons: readonly number[]): number {
  return tons.indexOf(Math.max(...tons));
}

export interface HarvestOutcome extends Outcome {
  /** The row the text is about. */
  readonly row: number;
  /** Where the drying floor stands now; null when two places share the top. */
  readonly builtAt: number | null;
}

export function harvestOutcome(notes: readonly HarvestNote[], typed: readonly number[]): HarvestOutcome | null {
  const real = notes.map(inTons);
  const off = (row: number) => !same(typed[row], real[row]);
  const firstOff = notes.findIndex((_, row) => off(row));
  if (firstOff < 0) return null;

  const tops = notes.flatMap((_, row) => (same(typed[row], Math.max(...typed)) ? [row] : []));
  const best = topPlace(real);
  const compare = (row: number) =>
    `Di tabelmu ${notes[row].place} ${writeNumber(typed[row])} ton, di catatannya ${writeHarvest(notes[row])}.`;

  if (tops.length > 1) {
    const row = tops.find(off) ?? firstOff;
    return {
      row,
      builtAt: null,
      label: "Tempat jemurnya belum jadi dibangun.",
      why: `${tops.map((top) => notes[top].place).join(" dan ")} sama-sama paling tinggi. ${compare(row)}`,
    };
  }
  const [builtAt] = tops;
  if (builtAt !== best) {
    // The place that was put too high, or else the best one that was put too low
    const row = off(builtAt) ? builtAt : best;
    return {
      row,
      builtAt,
      label: `Tempat jemurnya dibangun di ${notes[builtAt].place}.`,
      why: `Kopi ${notes[best].place} paling banyak, dan sekarang kehujanan. ${compare(row)}`,
    };
  }
  return {
    row: firstOff,
    builtAt,
    label:
      typed[firstOff] > real[firstOff]
        ? `Truk yang datang ke ${notes[firstOff].place} terlalu besar.`
        : `Truk yang datang ke ${notes[firstOff].place} terlalu kecil.`,
    why: `Truknya dipesan menurut tabelmu. ${compare(firstOff)}`,
  };
}

/* ---------- Screen 4: three orders, sent together ---------- */

export type OrderId = "road" | "rice" | "blankets";
export const ORDER_IDS: readonly OrderId[] = ["road", "rice", "blankets"];

export interface Order {
  readonly id: OrderId;
  readonly name: string;
  readonly note: string;
  /** What the writer of the note says on the phone. */
  readonly answer: string;
  /** The unit in which the total is asked. */
  readonly unit: "m" | "kg" | "lembar";
  readonly total: number;
  /** How the total comes about, shown when everything has been sent. */
  readonly sum: string;
}

/** Road: m, km. Rice: sacks of 50 kg, sacks of 25 kg. Blankets: jiwa, KK, jiwa in those KK. */
const ORDER_FIGURES = [
  { road: [800, 2], rice: [4, 6], blankets: [40, 30, 105] },
  { road: [600, 3], rice: [3, 4], blankets: [50, 20, 76] },
  { road: [900, 4], rice: [5, 2], blankets: [30, 40, 150] },
  { road: [700, 5], rice: [6, 4], blankets: [60, 25, 90] },
] as const;

export function orderOf(id: OrderId, round: number): Order {
  const figures = ORDER_FIGURES[round % ORDER_FIGURES.length];
  if (id === "road") {
    const [m, km] = figures.road;
    const total = m + km * 1000;
    return {
      id,
      name: "Aspal",
      note: `Dua ruas jalan rusak, ${m} m dan ${km} km.`,
      answer: `Betul, ${m} m dan ${km} km.`,
      unit: "m",
      total,
      sum: `${m} + ${writeNumber(km * 1000)} = ${writeNumber(total)} m`,
    };
  }
  if (id === "rice") {
    const [big, small] = figures.rice;
    const total = big * 50 + small * 25;
    return {
      id,
      name: "Beras",
      note: `${big} karung isi 50 kg dan ${small} karung isi 25 kg.`,
      answer: `Betul, ${big} karung isi 50 kg dan ${small} karung isi 25 kg.`,
      unit: "kg",
      total,
      sum: `${big * 50} + ${small * 25} = ${total} kg`,
    };
  }
  const [people, families, inFamilies] = figures.blankets;
  return {
    id,
    name: "Selimut",
    note: `Satu per orang, untuk ${people} jiwa di Abai dan ${families} KK di Lubuk Malako.`,
    answer: `${families} KK di Lubuk Malako itu ${inFamilies} jiwa.`,
    unit: "lembar",
    total: people + inFamilies,
    sum: `${people} + ${inFamilies} = ${people + inFamilies} lembar`,
  };
}

/** What happens with the total that was sent. Null when it is the right one. */
export function orderProblem({ id, total }: Order, sent: number): string | null {
  if (same(sent, total)) return null;
  const missing = total - sent;
  const over = writeNumber(-missing);
  if (id === "road") {
    return missing > 0 ? `${writeNumber(missing)} m jalan tetap berlubang.` : `Aspal untuk ${over} m tidak terpakai.`;
  }
  if (id === "rice") {
    return missing > 0 ? `Berasnya kurang ${writeNumber(missing)} kg.` : `${over} kg beras tidak ada yang mengambil.`;
  }
  return missing > 0 ? `${Math.ceil(missing)} orang kedinginan malam ini.` : `${over} lembar selimut tidak terpakai.`;
}
