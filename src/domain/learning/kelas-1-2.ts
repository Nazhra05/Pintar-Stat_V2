import { writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

/**
 * Satuan. One job from start to end, the fence along the cliff (D-66): the learner orders the fence from
 * a recap of bare numbers, asks how much a jerigen holds for the workers, brings the weights of the
 * materials to one unit, then decides for the last orders whether to convert or to ask.
 * Definitions of satuan and ukuran: `modul-01` 6.1. Card: `docs/content/v3/06-satuan.md`.
 */

export const LESSON_12_TOTAL_STEPS = 4;

function same(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-6;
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

/** The same fence is ordered again, so one part is worked out and the total is never told. */
export function fenceHint(ordered: number): IlaHint {
  const [sangir, pauhDuo, sungaiPagu] = FENCE_PLACES;
  const sheets = sungaiPagu.recap;
  const perSheet = sungaiPagu.meters / sheets;
  const recap = FENCE_PLACES.reduce((sum, place) => sum + place.recap, 0);
  const rest = ordered - sangir.meters - pauhDuo.meters;
  if (same(ordered, recap)) {
    return {
      explain: `${recap} itu ${sangir.recap} + ${pauhDuo.recap} + ${sheets}, semua angka di rekap. Angka ${sangir.recap} dan ${pauhDuo.recap} memang meter, menurut catatannya. Catatan ${sungaiPagu.place} menulis kata lain setelah ${sheets}.`,
      ask: `${sheets} di ${sungaiPagu.place} itu ${sheets} apa?`,
    };
  }
  if (same(ordered, recap * perSheet)) {
    return {
      explain: `${writeNumber(ordered)} itu ${recap} × ${perSheet}, jadi semua angka di rekap ikut dikalikan ${perSheet}. Catatan ${sangir.place} dan ${pauhDuo.place} sudah menulis meter.`,
      ask: "Angka mana yang masih harus diubah menjadi meter?",
    };
  }
  if (same(ordered, sungaiPagu.meters)) {
    return {
      explain: `${sheets} lembar × ${perSheet} meter memang ${ordered} meter, tetapi itu untuk ${sungaiPagu.place} saja. Pagarnya dipasang mulai dari ${sangir.place}, lalu ${pauhDuo.place}.`,
      ask: "Berapa meter yang dibutuhkan ketiga kecamatan bersama-sama?",
    };
  }
  if (rest <= 0) {
    return {
      explain: `Menurut catatannya, ${sangir.place} butuh ${sangir.meters} meter dan ${pauhDuo.place} ${pauhDuo.meters} meter. Pesananmu ${writeNumber(ordered)} meter, jadi belum ada yang tersisa untuk ${sungaiPagu.place}.`,
      ask: `Berapa meter yang dibutuhkan ${sungaiPagu.place} menurut catatannya?`,
    };
  }
  return {
    explain: `Dari ${writeNumber(ordered)} meter pesananmu, ${sangir.meters} untuk ${sangir.place} dan ${pauhDuo.meters} untuk ${pauhDuo.place}. Sisanya ${writeNumber(rest)} meter untuk ${sungaiPagu.place}. Catatannya menulis ${sheets} lembar, dan satu lembar ${perSheet} meter.`,
    ask: `Berapa meter panjang ${sheets} lembar itu?`,
  };
}

/* ---------- Screen 2: water for the workers ---------- */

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

/** `phoned` holds the nagari that were asked before sending. The next try brings other figures. */
export function waterHint(current: WaterCase, extra: number, phoned: readonly number[]): IlaHint {
  const { jerigens, nagari } = current;
  const unknown = nagari.filter(({ written }, i) => !written && !phoned.includes(i)).map(({ name }) => name);
  if (unknown.length > 0) {
    const { name, liters } = nagari.find(({ written }) => written)!;
    const silent = `Catatan ${unknown.join(" dan ")}`;
    return {
      explain:
        extra === 0
          ? `Kamu menulis 0, jadi menurutmu airnya sudah cukup. Itu betul kalau semua jerigen berisi ${liters} liter seperti di ${name}: ${nagari.length * jerigens * liters} liter. ${silent} tidak menulis isinya.`
          : `${silent} hanya menulis ${jerigens} jerigen, tanpa isinya. Kamu mengirim ${writeNumber(extra)} liter sebelum menanyakannya, jadi hitungannya belum bisa pas.`,
      ask: "Untuk air besok, isi jerigen siapa yang belum kamu ketahui?",
    };
  }
  const [a, b, c] = nagari;
  return {
    explain: `${a.name} mengirim ${jerigens} × ${a.liters} = ${jerigens * a.liters} liter, ${b.name} ${jerigens * b.liters} liter, dan ${c.name} ${jerigens * c.liters} liter. Posko butuh ${WATER_NEED}, jadi masih kurang ${WATER_NEED - broughtLiters(current)} liter. Kamu mengirim ${writeNumber(extra)}.`,
    ask: "Untuk air besok, berapa liter dari tiap nagari, dan berapa kurangnya?",
  };
}

/* ---------- Screen 3: what goes on the big truck ---------- */

export type WeightUnit = "kg" | "kuintal" | "ton";
const PER_TON: Readonly<Record<WeightUnit, number>> = { kg: 1000, kuintal: 10, ton: 1 };

const MATERIALS = ["Semen", "Pasir", "Kerikil", "Batu"];

export interface MaterialNote {
  readonly material: string;
  readonly amount: number;
  readonly unit: WeightUnit;
}

const loadCase = (...notes: readonly (readonly [number, WeightUnit])[]): readonly MaterialNote[] =>
  MATERIALS.map((material, i) => ({
    material,
    amount: notes[i][0],
    unit: notes[i][1],
  }));

/** In every case the biggest number, and the biggest number once kg is converted, are other materials than the heaviest. */
export const LOAD_CASES: readonly (readonly MaterialNote[])[] = [
  loadCase([900, "kg"], [12, "kuintal"], [4, "ton"], [2500, "kg"]),
  loadCase([15, "kuintal"], [3200, "kg"], [800, "kg"], [5, "ton"]),
  loadCase([3, "ton"], [700, "kg"], [1800, "kg"], [14, "kuintal"]),
  loadCase([2800, "kg"], [6, "ton"], [16, "kuintal"], [600, "kg"]),
];

export function loadCaseOf(round: number): readonly MaterialNote[] {
  return LOAD_CASES[round % LOAD_CASES.length];
}

export function inTons({ amount, unit }: MaterialNote): number {
  return amount / PER_TON[unit];
}

export function writeWeight({ amount, unit }: MaterialNote): string {
  return `${writeNumber(amount)} ${unit}`;
}

export function heaviest(tons: readonly number[]): number {
  return tons.indexOf(Math.max(...tons));
}

export interface LoadOutcome extends Outcome {
  /** The row the text is about. */
  readonly row: number;
  /** What the big truck carries; null when two materials share the top. */
  readonly onTruck: number | null;
}

export function loadOutcome(notes: readonly MaterialNote[], typed: readonly number[]): LoadOutcome | null {
  const real = notes.map(inTons);
  const off = (row: number) => !same(typed[row], real[row]);
  const firstOff = notes.findIndex((_, row) => off(row));
  if (firstOff < 0) return null;

  const tops = notes.flatMap((_, row) => (same(typed[row], Math.max(...typed)) ? [row] : []));
  const best = heaviest(real);
  const compare = (row: number) =>
    `Di tabelmu ${notes[row].material.toLowerCase()} ${writeNumber(typed[row])} ton, di catatannya ${writeWeight(notes[row])}.`;

  if (tops.length > 1) {
    const row = tops.find(off) ?? firstOff;
    return {
      row,
      onTruck: null,
      label: "Truk besarnya belum berangkat.",
      why: `${tops.map((top) => notes[top].material).join(" dan ")} sama-sama paling berat. ${compare(row)}`,
    };
  }
  const [onTruck] = tops;
  if (onTruck !== best) {
    // The material that was put too high, or else the heaviest one that was put too low
    const row = off(onTruck) ? onTruck : best;
    return {
      row,
      onTruck,
      label: `Truk besar mengangkut ${notes[onTruck].material.toLowerCase()}.`,
      why: `Padahal ${notes[best].material.toLowerCase()} paling berat, dan mobil kecilnya tidak kuat menanjak. ${compare(row)}`,
    };
  }
  const small = notes[firstOff].material.toLowerCase();
  return {
    row: firstOff,
    onTruck,
    label:
      typed[firstOff] > real[firstOff] ? `Mobil untuk ${small} terlalu besar.` : `Mobil untuk ${small} terlalu kecil.`,
    why: `Mobilnya dipesan menurut tabelmu. ${compare(firstOff)}`,
  };
}

/** About the row of the result card. The next try brings other figures. */
export function loadHint(note: MaterialNote, typed: number): IlaHint {
  const { material, amount, unit } = note;
  if (unit === "ton") {
    return {
      explain: `Catatan ${material.toLowerCase()} sudah dalam ton, sama dengan judul kolomnya. Jadi ${writeNumber(amount)} tetap ${writeNumber(amount)}, sedangkan kamu menulis ${writeNumber(typed)}.`,
      ask: "Di tabel berikutnya, catatan mana yang boleh disalin apa adanya?",
    };
  }
  const perTon = `Satu ton itu ${writeNumber(PER_TON[unit])} ${unit}, jadi ${writeWeight(note)}`;
  const tons = `${writeNumber(inTons(note))} ton`;
  return same(typed, amount)
    ? {
        explain: `Di baris ${material} kamu menyalin ${writeNumber(amount)}, padahal itu ${unit} dan kolomnya meminta ton. ${perTon} hanya ${tons}.`,
        ask: "Di tabel berikutnya, catatan mana yang satuannya bukan ton?",
      }
    : {
        explain: `Di baris ${material} kamu menulis ${writeNumber(typed)} ton. ${perTon} menjadi ${tons}.`,
        ask: "Di tabel berikutnya, berapa kg atau kuintal yang menjadi satu ton?",
      };
}

/* ---------- Screen 4: the last three orders, sent together ---------- */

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

/** About one order that was missed. `asked`: its writer was phoned. The next try brings other figures. */
export function orderHint(id: OrderId, round: number, sent: number, asked: boolean): IlaHint {
  const figures = ORDER_FIGURES[round % ORDER_FIGURES.length];
  const wrote = writeNumber(sent);
  if (id === "road") {
    const [m, km] = figures.road;
    return {
      explain: same(sent, m + km)
        ? `${wrote} itu ${m} ditambah ${km}, padahal yang satu m dan yang lain km. Ruas ${km} km lebih panjang dari ruas ${m} m, karena 1 km itu 1.000 m.`
        : `Kamu menulis ${wrote} m untuk dua ruas, ${m} m dan ${km} km. Satu km itu 1.000 m, jadi ruas yang kedua saja sudah ${writeNumber(km * 1000)} m.`,
      ask: "Di pesanan berikutnya, berapa meter ruas yang ditulis dalam km?",
    };
  }
  if (id === "rice") {
    const [big, small] = figures.rice;
    return {
      explain: same(sent, big + small)
        ? `${wrote} itu banyaknya karung, ${big} + ${small}, sedangkan kotaknya meminta kg. Karungnya juga tidak sama: ada yang isi 50 kg dan ada yang isi 25 kg.`
        : `${big} karung isi 50 kg itu ${big * 50} kg. ${small} karung lainnya hanya isi 25 kg, jadi ${small * 25} kg. Kamu menulis ${wrote} kg.`,
      ask: "Di pesanan berikutnya, berapa kg dari tiap ukuran karung?",
    };
  }
  const [people, families, inFamilies] = figures.blankets;
  if (asked) {
    return {
      explain: `Pencatat menyebut ${inFamilies} jiwa di Lubuk Malako, dan di pesanan masih ada ${people} jiwa di Abai. Satu selimut untuk tiap jiwa, sedangkan kamu menulis ${wrote}.`,
      ask: "Di pesanan berikutnya, siapa saja yang mendapat selimut?",
    };
  }
  return {
    explain: same(sent, people + families)
      ? `${wrote} itu ${people} jiwa ditambah ${families} KK. Satu KK itu satu keluarga, jadi isinya bisa beberapa orang. Berapa orangnya tidak tertulis di pesanan.`
      : `Kamu menulis ${wrote} selimut untuk ${people} jiwa dan ${families} KK. Isi tiap keluarga tidak sama, dan jumlah orangnya tidak tertulis di pesanan, jadi ${wrote} hanya perkiraan.`,
    ask: "Di pesanan berikutnya, siapa yang tahu ada berapa orang di keluarga-keluarga itu?",
  };
}
