import { writeNumber } from "./calculator";
import type { IlaHint } from "./hint";
import type { Outcome } from "./kelas-1-2";

/**
 * Data Kosong dan Nol. On a night of floods the learner keeps the board that the crews read, finds
 * who is absent from a recap, averages only what was measured, then repairs the board of a colleague.
 * Desk practice; missing value: `modul-02:291`, response rate: `modul-02:575-583`.
 * Card: `docs/content/v3/08-data-kosong-dan-nol.md`.
 */

export const LESSON_14_TOTAL_STEPS = 4;

export const KECAMATAN = [
  "Sangir",
  "Sungai Pagu",
  "Koto Parik Gadang Diateh",
  "Sangir Jujuan",
  "Sangir Batang Hari",
  "Pauh Duo",
  "Sangir Balai Janggo",
] as const;
export type Kecamatan = (typeof KECAMATAN)[number];

const NUMBER_WORDS = ["nol", "satu", "dua", "tiga", "empat"];

function caseOf<T>(cases: readonly T[], round: number): T {
  return cases[round % cases.length];
}

function sum(numbers: readonly number[]): number {
  return numbers.reduce((total, one) => total + one, 0);
}

function listNames(names: readonly string[]): string {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} dan ${names.at(-1)}`;
}

/* ---------- A cell on the board ---------- */

/** Null: never touched. "": something stood there and was taken away. Otherwise the digits, also "0". */
export type Cell = string | null;

export function typeInCell(typed: string): string {
  return typed.replace(/\D/g, "");
}

/** What the board says to whoever reads it: null when nothing stands there, which is not 0. */
export function cellValue(cell: Cell): number | null {
  return cell === null || cell === "" ? null : Number(cell);
}

export function cellWords(cell: Cell): string {
  if (cell === null) return "belum diisi";
  return cell === "" ? "dikosongkan" : `tertulis ${cell}`;
}

/** A row of the board inside a sentence. */
function rowWords(cell: Cell): string {
  const value = cellValue(cell);
  return value === null ? "kosong" : `berisi ${value}`;
}

const ASK_SILENT = "Bagaimana papanmu memberi tahu regu kalau sebuah kecamatan belum berkabar?";

/** How a kecamatan is found once the boats have left. `short`: a boat came, but not for everybody. */
export type PlaceLook = "unknown" | "helped" | "short" | "waiting" | "dry" | "dry-visited";

/* ---------- Screen 1: the board of tonight ---------- */

export const BOATS = 4;

export interface NightPlace {
  readonly name: Kecamatan;
  /** Houses under water as reported; null when nothing was heard. */
  readonly reported: number | null;
  /** What the boat finds. */
  readonly houses: number;
}

export interface Night {
  /** In the order of the board. */
  readonly places: readonly NightPlace[];
  /** The rows in the order in which the reports come in. */
  readonly arrivals: readonly number[];
}

const heard = (name: Kecamatan, houses: number): NightPlace => ({ name, reported: houses, houses });
const silent = (name: Kecamatan, houses: number): NightPlace => ({ name, reported: null, houses });

/** Three places under water, one that reports 0, and below it on the board one that is silent. */
export const NIGHTS: readonly Night[] = [
  {
    places: [
      heard("Sangir", 12),
      heard("Sungai Pagu", 8),
      heard("Pauh Duo", 0),
      heard("Sangir Jujuan", 5),
      silent("Sangir Batang Hari", 20),
    ],
    arrivals: [0, 2, 1, 3],
  },
  {
    places: [
      heard("Sungai Pagu", 6),
      heard("Koto Parik Gadang Diateh", 0),
      silent("Pauh Duo", 18),
      heard("Sangir", 9),
      heard("Sangir Balai Janggo", 11),
    ],
    arrivals: [3, 0, 1, 4],
  },
  {
    places: [
      heard("Sangir", 0),
      heard("Sangir Jujuan", 7),
      heard("Sangir Balai Janggo", 14),
      silent("Sungai Pagu", 16),
      heard("Pauh Duo", 4),
    ],
    arrivals: [2, 4, 0, 1],
  },
  {
    places: [
      heard("Sangir Jujuan", 10),
      heard("Sangir Batang Hari", 0),
      heard("Sangir", 3),
      silent("Koto Parik Gadang Diateh", 22),
      heard("Sungai Pagu", 13),
    ],
    arrivals: [1, 0, 4, 2],
  },
];

export function nightOf(round: number): Night {
  return caseOf(NIGHTS, round);
}

/** 19.00 for the first report, half an hour later for every next one. */
export function clockAt(report: number): string {
  return `${19 + Math.floor(report / 2)}.${report % 2 === 0 ? "00" : "30"}`;
}

/** The crews only have the board: first the rows with houses, the most first, then the empty rows from the top. */
export function boatsGoTo(board: readonly Cell[]): readonly number[] {
  const rows = board.map((cell, row) => ({ row, value: cellValue(cell) }));
  const flooded = rows.filter(({ value }) => value !== null && value > 0).sort((a, b) => b.value! - a.value!);
  const empty = rows.filter(({ value }) => value === null);
  return [...flooded, ...empty].slice(0, BOATS).map(({ row }) => row);
}

export function nightLooks({ places }: Night, board: readonly Cell[]): readonly PlaceLook[] {
  const visited = boatsGoTo(board);
  return places.map(({ houses }, row) => {
    if (visited.includes(row)) return houses > 0 ? "helped" : "dry-visited";
    return houses > 0 ? "waiting" : "dry";
  });
}

export function nightOutcome(night: Night, board: readonly Cell[]): Outcome | null {
  const { places } = night;
  const looks = nightLooks(night, board);
  const values = board.map(cellValue);
  const silentRow = places.findIndex(({ reported }) => reported === null);
  const dryRow = places.findIndex(({ houses }) => houses === 0);
  const waiting = (row: number) => `Di ${places[row].name}, ${places[row].houses} rumah menunggu sampai pagi.`;

  if (looks[silentRow] === "waiting") {
    if (values[silentRow] === 0) {
      const idle = BOATS - boatsGoTo(board).length;
      return {
        label: waiting(silentRow),
        why: `Regu membaca 0 di papanmu dan mengira di sana kering.${
          idle > 0 ? ` Padahal masih ada ${NUMBER_WORDS[idle]} perahu di pos.` : ""
        }`,
      };
    }
    return {
      label: waiting(silentRow),
      why: `Perahunya habis. Satu pergi ke ${places[dryRow].name}, karena barisnya ${
        values[dryRow] === null ? "masih kosong" : `berisi ${values[dryRow]}`
      }. Di sana semua rumah kering.`,
    };
  }

  const left = places.findIndex((_, row) => looks[row] === "waiting");
  if (left >= 0) {
    return {
      label: waiting(left),
      why:
        values[left] === 0
          ? `Regu membaca 0 di papanmu, sedangkan kabarnya ${places[left].houses} rumah.`
          : "Perahunya sudah habis untuk baris lain di papanmu.",
    };
  }

  if (values[silentRow] !== null) {
    return {
      label: `Regu bertanya dari mana angka ${values[silentRow]} itu.`,
      why: `Malam ini tidak ada kabar dari ${places[silentRow].name}, jadi tidak ada yang bisa menjawab.`,
    };
  }

  const off = places.findIndex(({ reported }, row) => values[row] !== reported);
  if (off < 0) return null;
  const { name, reported } = places[off];
  return values[off] === null
    ? {
        label: `Regu ke ${name} tidak tahu harus membawa apa.`,
        why: `Barisnya masih kosong, sedangkan kabarnya sudah masuk: ${reported} rumah.`,
      }
    : {
        label: `Regu ke ${name} membawa bekal untuk ${values[off]} rumah.`,
        why: `Itu yang tertulis di papanmu. Kabar yang masuk ${reported} rumah.`,
      };
}

/** The board after a night that went wrong; the next try brings another night. */
export function nightHint(night: Night, board: readonly Cell[]): IlaHint {
  const { places, arrivals } = night;
  const looks = nightLooks(night, board);
  const values = board.map(cellValue);
  const silentRow = places.findIndex(({ reported }) => reported === null);
  const dryRow = places.findIndex(({ houses }) => houses === 0);
  const silent = places[silentRow].name;
  const waiting = looks[silentRow] === "waiting" ? silentRow : looks.indexOf("waiting");

  if (waiting === silentRow && values[waiting] === 0) {
    return {
      explain: `Sampai jam ${clockAt(arrivals.length)} tidak ada kabar dari ${silent}. Kamu menulis 0, dan regu membacanya seperti kabar: sudah dilihat, semua rumah kering. Padahal belum ada yang melihat ke sana.`,
      ask: ASK_SILENT,
    };
  }
  // The boat to the dry houses is the one that was missing for a row that is not 0
  if (waiting >= 0 && values[waiting] !== 0) {
    return {
      explain: `${places[dryRow].name} sudah berkabar: tidak ada rumah yang terendam. Di papanmu barisnya ${rowWords(board[dryRow])}${
        values[dryRow] === null ? ", seperti yang belum berkabar" : ""
      }, jadi satu dari empat perahu ke sana. Tanpa itu, masih ada perahu untuk ${places[waiting].name}.`,
      ask: "Angka apa yang cocok untuk kabar “tidak ada rumah yang terendam”?",
    };
  }
  if (waiting < 0 && values[silentRow] !== null) {
    const heardFirst = places[arrivals.find((row) => places[row].houses > 0)!];
    return {
      explain: `Kamu menulis ${values[silentRow]} untuk ${silent}, padahal radio tidak menyebut kecamatan itu. Kali ini perahunya sampai. Tetapi di papan, tebakanmu terlihat sama seperti kabar sungguhan, misalnya ${heardFirst.houses} rumah di ${heardFirst.name}.`,
      ask: ASK_SILENT,
    };
  }
  const off = waiting >= 0 ? waiting : places.findIndex(({ reported }, row) => values[row] !== reported);
  const { name, houses } = places[off];
  return {
    explain: `Kabar ${name} ada di daftar radio jam ${clockAt(arrivals.indexOf(off))}: ${
      houses === 0 ? "tidak ada rumah" : `${houses} rumah`
    } yang terendam. Di papanmu barisnya ${rowWords(board[off])}. Regu tidak ikut mendengar radio, jadi mereka percaya pada papanmu.`,
    ask: "Di papan berikutnya, apakah tiap angka sama dengan kabarnya di radio?",
  };
}

/* ---------- Screen 2: breakfast for who is in the shelters ---------- */

export const CALLS = 2;

export interface Shelter {
  readonly name: Kecamatan;
  readonly people: number;
}

export interface ShelterRecap {
  readonly rows: readonly Shelter[];
  /** Not in the recap, and nothing there shows it. */
  readonly absent: readonly (Shelter & { readonly answers: boolean })[];
}

export const SHELTER_RECAPS: readonly ShelterRecap[] = [
  {
    rows: [
      { name: "Sangir", people: 40 },
      { name: "Sungai Pagu", people: 30 },
      { name: "Pauh Duo", people: 0 },
      { name: "Sangir Jujuan", people: 20 },
      { name: "Sangir Batang Hari", people: 60 },
    ],
    absent: [
      { name: "Sangir Balai Janggo", people: 50, answers: true },
      { name: "Koto Parik Gadang Diateh", people: 30, answers: false },
    ],
  },
  {
    rows: [
      { name: "Pauh Duo", people: 50 },
      { name: "Sangir", people: 30 },
      { name: "Sangir Balai Janggo", people: 0 },
      { name: "Sungai Pagu", people: 20 },
    ],
    absent: [
      { name: "Koto Parik Gadang Diateh", people: 40, answers: true },
      { name: "Sangir Jujuan", people: 25, answers: false },
      { name: "Sangir Batang Hari", people: 35, answers: true },
    ],
  },
  {
    rows: [
      { name: "Sungai Pagu", people: 40 },
      { name: "Sangir Batang Hari", people: 20 },
      { name: "Koto Parik Gadang Diateh", people: 10 },
      { name: "Sangir", people: 0 },
      { name: "Sangir Balai Janggo", people: 60 },
      { name: "Pauh Duo", people: 30 },
    ],
    absent: [{ name: "Sangir Jujuan", people: 45, answers: true }],
  },
  {
    rows: [
      { name: "Sangir Batang Hari", people: 35 },
      { name: "Sangir Jujuan", people: 0 },
      { name: "Koto Parik Gadang Diateh", people: 25 },
      { name: "Pauh Duo", people: 45 },
      { name: "Sangir", people: 15 },
    ],
    absent: [
      { name: "Sungai Pagu", people: 60, answers: false },
      { name: "Sangir Balai Janggo", people: 40, answers: true },
    ],
  },
];

export function shelterRecapOf(round: number): ShelterRecap {
  return caseOf(SHELTER_RECAPS, round);
}

export function recapTotal({ rows }: ShelterRecap): number {
  return sum(rows.map(({ people }) => people));
}

export function phoneAnswer({ rows, absent }: ShelterRecap, name: Kecamatan): string {
  const row = rows.find((one) => one.name === name);
  if (row) return row.people === 0 ? "Tetap tidak ada pengungsi" : `Tetap ${row.people} orang`;
  const missing = absent.find((one) => one.name === name)!;
  return missing.answers ? `Di sini ${missing.people} orang` : "Tidak tersambung";
}

/** The recap together with what was said on the phone. */
export function knownSoFar(recap: ShelterRecap, calls: readonly Kecamatan[]) {
  const reached = recap.absent.filter(({ name, answers }) => answers && calls.includes(name));
  return {
    reached: reached.map(({ name }) => name),
    people: recapTotal(recap) + sum(reached.map(({ people }) => people)),
    kecamatan: recap.rows.length + reached.length,
  };
}

export interface KitchenOutcome extends Outcome {
  readonly look: "short" | "asking";
  /** What was sent is true but not finished, and there is a call left: the learner goes on with the same recap. */
  readonly goOn: boolean;
}

export function kitchenOutcome(
  recap: ShelterRecap,
  calls: readonly Kecamatan[],
  people: number,
  kecamatan: number
): KitchenOutcome | null {
  const known = knownSoFar(recap, calls);
  const all = KECAMATAN.length;
  const uncounted = recap.absent.filter(({ name }) => !known.reached.includes(name));

  if (people > known.people) {
    return {
      look: "asking",
      goOn: false,
      label: `Dapur bertanya dari mana angka ${writeNumber(people)}.`,
      why: `Semua yang sudah lapor kalau dijumlah baru ${known.people} orang.`,
    };
  }
  if (people < known.people) {
    // A kitchen that thinks everybody was counted cooks nothing more
    const everybody = known.people + sum(uncounted.map((one) => one.people));
    const onlyRecap = people === recapTotal(recap);
    return {
      look: "short",
      goOn: false,
      label: `${writeNumber((kecamatan >= all ? everybody : known.people) - people)} orang tidak kebagian sarapan.`,
      why: `Dapur memasak ${writeNumber(people)} porsi. ${
        onlyRecap
          ? `Itu total di rekap, tanpa jawaban ${listNames(known.reached)} di telepon.`
          : "Yang sudah lapor lebih banyak dari itu."
      }`,
    };
  }
  if (kecamatan > all) {
    return {
      look: "asking",
      goOn: false,
      label: "Dapur bertanya kecamatan mana lagi.",
      why: `Kamu menulis ${writeNumber(kecamatan)}. Di Solok Selatan ada ${all} kecamatan.`,
    };
  }
  if (kecamatan === all && uncounted.length > 0) {
    return {
      look: "short",
      goOn: false,
      label: `${sum(uncounted.map((one) => one.people))} orang tidak kebagian sarapan.`,
      why: `Dapur mengira ${all} kecamatan sudah terhitung, lalu mematikan kompor. Yang tidak ada di angkamu: ${listNames(
        uncounted.map(({ name }) => name)
      )}.`,
    };
  }
  if (kecamatan !== known.kecamatan) {
    const zero = recap.rows.find((row) => row.people === 0)!;
    return {
      look: "asking",
      goOn: false,
      label: `Dapur menunggu kabar dari ${writeNumber(all - kecamatan)} kecamatan.`,
      why: `${uncounted.length === 0 ? "Semuanya sudah berkabar." : `Yang belum berkabar ${uncounted.length}.`}${
        kecamatan < known.kecamatan ? ` ${zero.name} juga sudah lapor, angkanya 0.` : ""
      }`,
    };
  }

  const calledAbsent = recap.absent.filter(({ name }) => calls.includes(name)).length;
  const nobodyLeftToReach = uncounted.every(({ answers }) => !answers);
  if (nobodyLeftToReach || calledAbsent === CALLS) return null;
  return {
    look: "asking",
    goOn: calls.length < CALLS,
    label: "Dapur bertanya siapa yang belum lapor.",
    why: `Angkamu cocok, tetapi ${
      uncounted.length === 1 ? "satu kecamatan" : `${NUMBER_WORDS[uncounted.length]} kecamatan`
    } belum terhitung. Dapur mau tahu harus menunggu siapa.`,
  };
}

/** Where the figures for the kitchen came from; works out one part only when the learner goes on with the same recap. */
export function kitchenHint(
  recap: ShelterRecap,
  calls: readonly Kecamatan[],
  people: number,
  kecamatan: number
): IlaHint {
  const known = knownSoFar(recap, calls);
  const total = recapTotal(recap);
  const reached = listNames(known.reached);
  const all = KECAMATAN.length;

  if (people !== known.people) {
    const gap = Math.abs(people - known.people);
    return {
      explain: `Rekap berisi ${total} orang${
        reached ? `, ditambah ${known.people - total} dari ${reached} lewat telepon jadi ${known.people}` : ` dari ${recap.rows.length} kecamatan`
      }. Kamu mengirim ${writeNumber(people)}${
        people > known.people
          ? `, dan ${writeNumber(gap)} orang sisanya tidak dilaporkan siapa pun.`
          : `, jadi ${gap} orang yang sudah dilaporkan tidak ikut dimasakkan.`
      }${reached && people === total ? " Total di rekap tidak ikut berubah waktu kamu menelepon." : ""}`,
      ask: "Di rekap berikutnya, angka siapa saja yang harus kamu jumlahkan?",
    };
  }
  if (kecamatan !== known.kecamatan) {
    const zero = recap.rows.find((row) => row.people === 0)!;
    const absent = listNames(recap.absent.flatMap(({ name }) => (known.reached.includes(name) ? [] : [name])));
    const low = kecamatan < known.kecamatan;
    let why = `Buku telepon hanya memuat ${all} nama.`;
    if (low) why = `Angka 0 di ${zero.name} juga kabar: sudah dicek, tidak ada pengungsi.`;
    else if (absent) why = `${absent} tidak ada di rekap, dan tidak ada baris kosong yang menandainya.`;
    return {
      explain: `Angka ${people} berasal dari ${recap.rows.length} baris di rekap${reached ? ` dan jawaban ${reached}` : ""}, jadi ${
        known.kecamatan
      } kecamatan. Kamu menulis ${writeNumber(kecamatan)}. ${why}`,
      ask: low
        ? "Di rekap berikutnya, berapa baris yang sudah berisi angka?"
        : "Di rekap berikutnya, nama siapa di buku telepon yang belum ada di rekap?",
    };
  }
  if (calls.length < CALLS) {
    return {
      explain: `Angka ${people} orang dari ${kecamatan} kecamatan sudah cocok dengan kabar yang masuk. Tetapi di buku telepon ada ${all} nama, dan kamu masih sempat menelepon ${CALLS - calls.length} kali.`,
      ask: "Nama siapa di buku telepon yang belum ada di rekap dan belum kamu telepon?",
    };
  }
  const inRecap = recap.rows.flatMap(({ name }) => (calls.includes(name) ? [name] : []));
  const uncalled = recap.absent.flatMap(({ name }) => (calls.includes(name) ? [] : [name]));
  return {
    explain: `Kamu menelepon ${listNames(inRecap)}, padahal sudah ada di rekap dan jawabannya tetap sama. Untuk ${listNames(uncalled)}, waktunya sudah habis.`,
    ask: "Di rekap berikutnya, nama siapa di buku telepon yang belum ada di rekap?",
  };
}

/* ---------- Screen 3: one pump ---------- */

export interface GaugedPlace {
  readonly name: Kecamatan;
  /** Water in cm at four gauges; null where nothing was heard. */
  readonly gauges: readonly (number | null)[];
  /** What the silent gauges say in the morning. */
  readonly later: readonly number[];
}

const gauged = (
  name: Kecamatan,
  gauges: readonly (number | null)[],
  later: readonly number[] = []
): GaugedPlace => ({ name, gauges, later });

/**
 * One place with silent gauges, one with a true 0. The first needs the pump, and both careless ways
 * (silent counted as 0, the true 0 left out) send it to the second.
 */
export const PUMP_CASES: readonly (readonly GaugedPlace[])[] = [
  [
    gauged("Sungai Pagu", [60, 50, 40, 50]),
    gauged("Sangir Jujuan", [70, 70, null, null], [75, 65]),
    gauged("Pauh Duo", [120, 0, 60, 60]),
  ],
  [
    gauged("Sangir", [90, 90, 0, 60]),
    gauged("Sangir Batang Hari", [40, 40, 50, 30]),
    gauged("Sungai Pagu", [90, 60, null, 75], [75]),
  ],
  [
    gauged("Pauh Duo", [50, null, null, 50], [45, 55]),
    gauged("Sangir Balai Janggo", [0, 80, 40, 40]),
    gauged("Sangir", [30, 20, 30, 40]),
  ],
  [
    gauged("Sangir Jujuan", [40, 50, 30, 40]),
    gauged("Koto Parik Gadang Diateh", [100, 50, 0, 50]),
    gauged("Sangir Batang Hari", [null, 60, 60, 60], [60]),
  ],
];

export function pumpCaseOf(round: number): readonly GaugedPlace[] {
  return caseOf(PUMP_CASES, round);
}

export function measured({ gauges }: GaugedPlace): readonly number[] {
  return gauges.filter((one) => one !== null);
}

export function averageOf(numbers: readonly number[]): number {
  return sum(numbers) / numbers.length;
}

function near(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.01;
}

export interface PumpOutcome extends Outcome {
  /** The row the text is about. */
  readonly row: number;
  /** Where the pump went; null when two places share the top. */
  readonly sentTo: number | null;
}

/** Why a typed average is off, as far as the figure itself shows it. */
function averageStory(place: GaugedPlace, typed: number): string {
  const numbers = measured(place);
  const total = sum(numbers);
  const silentGauges = place.gauges.length - numbers.length;
  const roughly = (value: number) => Math.abs(typed - value) < 0.5;
  if (silentGauges > 0 && roughly(total / place.gauges.length)) {
    return `Di ${place.name}, ${NUMBER_WORDS[silentGauges]} tongkat yang belum berkabar ikut terhitung sebagai 0. Paginya terbaca ${listNames(
      place.later.map(String)
    )} cm.`;
  }
  if (numbers.includes(0) && roughly(total / (numbers.length - 1))) {
    return `Di ${place.name}, tongkat yang terbaca 0 tidak ikut dihitung, sedangkan di situ sudah diukur.`;
  }
  return `Untuk ${place.name} kamu menulis ${writeNumber(typed)} cm. Tongkat di sana tidak menunjukkan itu.`;
}

export function pumpOutcome(places: readonly GaugedPlace[], typed: readonly number[]): PumpOutcome | null {
  const real = places.map((place) => averageOf(measured(place)));
  const off = (row: number) => !near(typed[row], real[row]);
  const firstOff = places.findIndex((_, row) => off(row));
  if (firstOff < 0) return null;

  const highest = Math.max(...typed);
  const tops = places.flatMap((_, row) => (near(typed[row], highest) ? [row] : []));
  const best = real.indexOf(Math.max(...real));
  const about = (row: number) => ({ row, why: averageStory(places[row], typed[row]) });

  if (tops.length > 1) {
    return { ...about(tops.find(off) ?? firstOff), sentTo: null, label: "Pompanya belum berangkat, ada yang sama tinggi." };
  }
  const [sentTo] = tops;
  if (sentTo === best) {
    return { ...about(firstOff), sentTo, label: `Pompanya ke ${places[best].name}. Regu bertanya soal angkamu.` };
  }
  return {
    // The place that needed the pump when it was put too low, or else the one that was put too high
    ...about(off(best) ? best : sentTo),
    sentTo,
    label: `Pompanya ke ${places[sentTo].name}. ${places[best].name} masih tergenang.`,
  };
}

/** The place of the result card, worked out, and which division gives what the learner typed. */
export function pumpHint(place: GaugedPlace, typed: number): IlaHint {
  const numbers = measured(place);
  const total = sum(numbers);
  const divisor = place.gauges.map((_, i) => i + 1).find((one) => one !== numbers.length && Math.abs(typed - total / one) < 0.5);
  let how = "";
  if (divisor === 1) how = ": itu jumlahnya, belum dibagi";
  else if (divisor) how = `: itu ${total} dibagi ${divisor}`;
  return {
    explain: `Di ${place.name} ada ${numbers.length} tongkat yang sudah punya angka: ${listNames(numbers.map(String))}. Jumlahnya ${total}, dibagi ${
      numbers.length
    } jadi ${averageOf(numbers)} cm. Kamu menulis ${writeNumber(typed)} cm${how}.`,
    ask: "Di tempat berikutnya, berapa tongkat yang sudah punya angka?",
  };
}

/* ---------- Screen 4: the board of a colleague ---------- */

export interface HandoverRow {
  readonly name: Kecamatan;
  /** What the colleague left on the board. */
  readonly left: Cell;
  /** Houses according to the message book; null when it holds no message. */
  readonly message: number | null;
  readonly houses: number;
}

export interface Handover {
  readonly rows: readonly HandoverRow[];
  /** Not on the board and not in the message book. */
  readonly absent: readonly { readonly name: Kecamatan; readonly houses: number }[];
}

const told = (name: Kecamatan, houses: number, left: Cell = String(houses)): HandoverRow => ({
  name,
  left,
  message: houses,
  houses,
});
/** The figure on the board, when it is not 0, is the one of last year. */
const untold = (name: Kecamatan, left: string, houses: number): HandoverRow => ({ name, left, message: null, houses });

export const HANDOVERS: readonly Handover[] = [
  {
    rows: [
      told("Sangir", 10),
      told("Sungai Pagu", 0),
      untold("Pauh Duo", "0", 20),
      told("Sangir Jujuan", 0, null),
      untold("Sangir Batang Hari", "15", 40),
      told("Sangir Balai Janggo", 25),
    ],
    absent: [{ name: "Koto Parik Gadang Diateh", houses: 10 }],
  },
  {
    rows: [
      untold("Sungai Pagu", "8", 30),
      untold("Sangir", "0", 12),
      told("Pauh Duo", 20),
      told("Koto Parik Gadang Diateh", 0, null),
      told("Sangir Batang Hari", 0),
    ],
    absent: [
      { name: "Sangir Jujuan", houses: 15 },
      { name: "Sangir Balai Janggo", houses: 5 },
    ],
  },
  {
    rows: [
      told("Koto Parik Gadang Diateh", 40),
      told("Sangir Balai Janggo", 0, null),
      untold("Sangir Jujuan", "12", 25),
      told("Sangir", 5),
      told("Pauh Duo", 0),
      untold("Sungai Pagu", "0", 18),
    ],
    absent: [{ name: "Sangir Batang Hari", houses: 14 }],
  },
  {
    rows: [
      told("Sangir Batang Hari", 0),
      told("Sungai Pagu", 15),
      untold("Sangir Balai Janggo", "0", 9),
      untold("Sangir", "20", 35),
      told("Koto Parik Gadang Diateh", 0, null),
    ],
    absent: [
      { name: "Pauh Duo", houses: 16 },
      { name: "Sangir Jujuan", houses: 8 },
    ],
  },
];

export function handoverOf(round: number): Handover {
  return caseOf(HANDOVERS, round);
}

/** What the message book adds up to. */
export function toldInBook({ rows }: Handover): { readonly houses: number; readonly kecamatan: number } {
  const messages = rows.flatMap(({ message }) => (message === null ? [] : [message]));
  return { houses: sum(messages), kecamatan: messages.length };
}

export interface HandoverReport {
  readonly board: readonly Cell[];
  readonly total: number;
  readonly reported: number;
  /** "4 dari 7": the 7. */
  readonly outOf: number;
}

export interface PlaceResult {
  readonly name: Kecamatan;
  readonly look: PlaceLook;
  /** What happened there. Null when the board said what was known. */
  readonly problem: string | null;
}

function rowResult({ name, left, message, houses }: HandoverRow, cell: Cell): PlaceResult {
  const value = cellValue(cell);
  if (message === null) {
    if (value === null) return { name, look: "helped", problem: null };
    if (value === 0) {
      return { name, look: "waiting", problem: `Tertulis 0, jadi tidak ada yang ke sana. ${houses} rumah menunggu.` };
    }
    return {
      name,
      look: value < houses ? "short" : "helped",
      problem: `Regu bersiap untuk ${value} rumah. ${
        value === cellValue(left) ? "Itu angka tahun lalu" : "Tidak ada kabar yang menyebut angka itu"
      }, malam ini ${houses} rumah.`,
    };
  }
  if (houses === 0) {
    if (value === 0) return { name, look: "dry", problem: null };
    return {
      name,
      look: "dry-visited",
      problem: `${value === null ? "Barisnya kosong" : `Tertulis ${value}`}, jadi perahu ke sana. Semua rumah kering.`,
    };
  }
  if (value === message) return { name, look: "helped", problem: null };
  if (value === 0) {
    return { name, look: "waiting", problem: `Tertulis 0, sedangkan di buku pesan ${message} rumah.` };
  }
  return {
    name,
    look: value !== null && value < message ? "short" : "helped",
    problem: `${value === null ? "Barisnya kosong" : `Tertulis ${value}`}, sedangkan di buku pesan ${message} rumah.`,
  };
}

export function handoverResults(handover: Handover, { board, outOf }: HandoverReport): readonly PlaceResult[] {
  // Only who knows that there are seven misses the ones that are not on the board
  const remembered = outOf === KECAMATAN.length;
  return [
    ...handover.rows.map((row, i) => rowResult(row, board[i])),
    ...handover.absent.map(({ name, houses }) => ({
      name,
      look: remembered ? ("helped" as const) : ("waiting" as const),
      problem: remembered ? null : `Namanya tidak ada di papan, dan tidak ada yang menengok. ${houses} rumah menunggu.`,
    })),
  ];
}

export function handoverRight(handover: Handover, report: HandoverReport): boolean {
  const book = toldInBook(handover);
  return (
    report.total === book.houses &&
    report.reported === book.kecamatan &&
    handoverResults(handover, report).every(({ problem }) => problem === null)
  );
}

/** The first row on the stage that went wrong, then who is not on the board, then the sums. */
export function handoverHint(handover: Handover, report: HandoverReport): IlaHint {
  const { rows, absent } = handover;
  const row = handoverResults(handover, report).findIndex(({ problem }) => problem !== null);

  if (row >= 0 && row < rows.length) {
    const { name, left, message } = rows[row];
    const cell = report.board[row];
    const value = cellValue(cell);
    if (message === null) {
      return {
        explain: `${name} tidak ada di buku pesan malam itu, jadi angka ${value} tidak punya kabar. ${
          value === cellValue(left) ? "Angka itu sudah ada di papan sebelum kamu datang" : "Angka itu kamu tulis sendiri"
        }, dan regu membacanya seperti kabar malam itu.`,
        ask: ASK_SILENT,
      };
    }
    let why = "";
    if (value === null) why = " Baris kosong dibaca regu sebagai belum ada kabar.";
    else if (cellValue(left) === message) why = ` Di papan temanmu angkanya sudah ${message}.`;
    return {
      explain: `Di buku pesan, ${name} sudah berkabar: ${
        message === 0 ? "semua rumah kering" : `${message} rumah terendam`
      }. Di papan yang kamu kirim, barisnya ${rowWords(cell)}.${why}`,
      ask:
        message === 0
          ? "Angka apa yang cocok untuk kabar “semua rumah kering”?"
          : "Di papan berikutnya, baris mana yang berbeda dari buku pesan?",
    };
  }
  if (report.outOf !== KECAMATAN.length) {
    return {
      explain: `Papan temanmu hanya punya ${rows.length} baris, dan kamu menulis “dari ${report.outOf}”. ${listNames(
        absent.map(({ name }) => name)
      )} tidak punya baris, jadi dari papan saja tidak ada yang tahu bahwa ada yang terlewat.`,
      ask: "Di papan berikutnya, nama siapa di Daftar kecamatan yang tidak punya baris?",
    };
  }
  const { houses, kecamatan } = toldInBook(handover);
  const messages = rows.flatMap(({ message }) => (message === null ? [] : [String(message)]));
  return {
    explain: `Di buku pesan ada ${kecamatan} kabar: ${listNames(messages)} rumah. Yang kering juga sudah berkabar, jadi ${houses} rumah itu dari ${kecamatan} kecamatan. Kamu menulis ${writeNumber(
      report.total
    )} rumah dari ${report.reported} kecamatan.`,
    ask: "Di papan berikutnya, kabar siapa saja yang masuk hitungan?",
  };
}
