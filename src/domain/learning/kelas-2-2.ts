import { readNumber, writeNumber } from "./calculator";
import type { IlaHint } from "./hint";

/**
 * Persentase. The learner divides doses over two kecamatan of which only the percentages stand out,
 * works out where the officer has to go back, joins two percentages into one, then answers three
 * requests at once from the same table.
 * Desk practice; the modules only name "Persentase" (ukuran) and "Persen" (satuan), modul-03 Tabel 3.
 * Card: `docs/content/v3/10-persentase.md`.
 */

export const LESSON_22_TOTAL_STEPS = 4;

/** A part of the cattle in one place: treated or sick, whatever the screen counts. */
export interface Herd {
  readonly name: string;
  readonly part: number;
  readonly cattle: number;
}

/** What happened, for the result card. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
  /** The place that the text is about; -1 for none. */
  readonly at: number;
}

export function percentOf({ part, cattle }: Herd): number {
  return (part / cattle) * 100;
}

export function sumOf(herds: readonly Herd[]): Herd {
  return {
    name: "Semua",
    part: herds.reduce((sum, { part }) => sum + part, 0),
    cattle: herds.reduce((sum, { cattle }) => sum + cattle, 0),
  };
}

/** The careless way to join percentages. */
export function averagePercent(herds: readonly Herd[]): number {
  return herds.reduce((sum, herd) => sum + percentOf(herd), 0) / herds.length;
}

export function writePercent(value: number): string {
  return `${writeNumber(value)}%`;
}

/** Everybody rounds a little differently. */
function near(typed: number, value: number): boolean {
  return Math.abs(typed - value) <= 0.5;
}

/** Every field holds a number. */
export function canSend(typed: readonly string[]): boolean {
  return typed.every((one) => !Number.isNaN(readNumber(one)));
}

/** The first round is the case of the card; every next one has other places and figures. */
function caseOf<T>(cases: readonly T[], round: number): T {
  return cases[round % cases.length];
}

const herd = (name: string, part: number, cattle: number): Herd => ({ name, part, cattle });

/* ---------- Screen 1: one dose for every sick animal ---------- */

/**
 * The place with the high percentage always has the small herd. Doses that are halved, or divided
 * by percentage in either direction, never fit.
 */
const DOSE_CASES: readonly (readonly [Herd, Herd])[] = [
  [herd("Pauh Duo", 2, 4), herd("Sangir", 20, 200)],
  [herd("Sungai Pagu", 15, 150), herd("Sangir Jujuan", 3, 10)],
  [herd("Pauh Duo", 5, 10), herd("Sungai Pagu", 16, 160)],
  [herd("Sangir", 20, 100), herd("Sangir Jujuan", 3, 6)],
  [herd("Sungai Pagu", 4, 8), herd("Sangir", 14, 140)],
  [herd("Pauh Duo", 12, 120), herd("Sangir Jujuan", 1, 4)],
  [herd("Sangir Jujuan", 6, 10), herd("Pauh Duo", 18, 180)],
  [herd("Sangir", 16, 80), herd("Sungai Pagu", 1, 2)],
];

export function doseCaseOf(round: number): readonly [Herd, Herd] {
  return caseOf(DOSE_CASES, round);
}

/** All doses are always given: what does not go to the first place goes to the second. */
export function doseOutcome(places: readonly [Herd, Herd], toFirst: number): Outcome | null {
  const left = toFirst - places[0].part;
  if (left === 0) return null;
  const at = left > 0 ? 1 : 0;
  const short = places[at];
  const over = places[1 - at];
  const count = Math.abs(left);
  return {
    at,
    label: `${count} sapi di ${short.name} tidak kebagian obat.`,
    why: `Di ${over.name} ada ${over.cattle} sapi dan yang sakit ${over.part}, jadi ${count} dosis tersisa. Di ${short.name} ada ${short.cattle} sapi, yang sakit ${short.part}.`,
  };
}

/** Works for too many and for too few doses to the place with the high percentage. */
export function doseHint(places: readonly [Herd, Herd], toFirst: number): IlaHint {
  const first = percentOf(places[0]) > percentOf(places[1]);
  const [high, low] = first ? places : [places[1], places[0]];
  const doses = first ? toFirst : sumOf(places).part - toFirst;
  return {
    explain: `Kamu mengirim ${doses} dosis ke ${high.name}, tempat yang ${writePercent(percentOf(high))}. Menurut Catatan petugas, sapinya di sana hanya ${
      high.cattle
    }, jadi yang sakit ${high.part} ekor. Di ${low.name}, ${writePercent(percentOf(low))} dari ${low.cattle} sapi itu ${low.part} ekor.`,
    ask: "Di kiriman berikutnya, persen itu dari berapa sapi?",
  };
}

/* ---------- Screen 2: back to the place with the lowest percentage ---------- */

/**
 * 100 animals were treated in all, so the number of animals looks like a percentage already. The
 * place with the fewest treated is never the one with the lowest percentage, and that one always
 * has the most animals waiting.
 */
const RETURN_CASES: readonly (readonly Herd[])[] = [
  [herd("Sangir", 40, 50), herd("Sungai Pagu", 45, 90), herd("Pauh Duo", 15, 20)],
  [herd("Pauh Duo", 30, 100), herd("Sangir Jujuan", 15, 20), herd("Sangir", 55, 110)],
  [herd("Sungai Pagu", 10, 20), herd("Sangir", 60, 80), herd("Pauh Duo", 30, 75)],
  [herd("Sangir Jujuan", 40, 100), herd("Sungai Pagu", 45, 50), herd("Pauh Duo", 15, 25)],
  [herd("Sangir", 35, 50), herd("Sungai Pagu", 45, 90), herd("Sangir Jujuan", 20, 25)],
  [herd("Pauh Duo", 10, 20), herd("Sungai Pagu", 70, 100), herd("Sangir", 20, 80)],
  [herd("Pauh Duo", 15, 20), herd("Sungai Pagu", 25, 50), herd("Sangir Jujuan", 60, 75)],
  [herd("Pauh Duo", 50, 125), herd("Sangir", 30, 50), herd("Sungai Pagu", 20, 40)],
];

export function returnCaseOf(round: number): readonly Herd[] {
  return caseOf(RETURN_CASES, round);
}

export function waitingAt({ part, cattle }: Herd): number {
  return cattle - part;
}

/** The places with the lowest figure; more than one when they are equal. */
function lowest(figures: readonly number[]): readonly number[] {
  const least = Math.min(...figures);
  return figures.flatMap((figure, i) => (figure === least ? [i] : []));
}

/** Where the officer goes with these figures. Null when the lowest figure stands at more than one place. */
export function officerGoesTo(typed: readonly string[]): number | null {
  const places = lowest(typed.map(readNumber));
  return places.length === 1 ? places[0] : null;
}

/** What a figure that is off does say. */
function figureSays(places: readonly Herd[], at: number, figure: number): string {
  const place = places[at];
  const all = sumOf(places);
  const written = `Di ${place.name} tertulis ${writePercent(figure)}`;
  if (near(figure, (place.part / all.part) * 100)) {
    return `${written}. Itu bagian dari ${all.part} sapi yang sudah diobati di semua tempat.`;
  }
  if (near(figure, (place.part / all.cattle) * 100)) return `${written}. Itu bagian dari ${all.cattle} sapi di semua tempat.`;
  if (near(figure, 100 - percentOf(place))) return `${written}. Itu yang belum diobati.`;
  if (figure > 100) return `${written}, padahal 100% saja sudah berarti semua sapi.`;
  if (figure < 1) return `${written}. Itu belum sampai 1 dari 100 sapi.`;
  return `${written}, padahal yang sudah diobati ${place.part} dari ${place.cattle} sapi.`;
}

export interface ReturnOutcome extends Outcome {
  /** The field that the text is about; -1 for none. */
  readonly figure: number;
}

export function returnOutcome(places: readonly Herd[], typed: readonly string[]): ReturnOutcome | null {
  const figures = typed.map(readNumber);
  const goesTo = officerGoesTo(typed);
  if (goesTo === null) {
    const names = lowest(figures).map((i) => places[i].name);
    return {
      at: -1,
      figure: -1,
      label: "Petugas tidak tahu harus ke mana.",
      why: `Persen terendahmu sama di ${names.slice(0, -1).join(", ")} dan ${names.at(-1)}.`,
    };
  }
  const off = (at: number) => !near(figures[at], percentOf(places[at]));
  const [needed] = lowest(places.map(percentOf));
  if (goesTo !== needed) {
    const [visited, waiting] = [places[goesTo], places[needed]];
    const figure = off(goesTo) ? goesTo : needed;
    return {
      at: needed,
      figure,
      label: `Petugas ke ${visited.name}. Di ${waiting.name} ${waitingAt(waiting)} sapi masih menunggu.`,
      why: `Di ${visited.name} sudah ${visited.part} dari ${visited.cattle} sapi diobati, tinggal ${waitingAt(visited)}. ${figureSays(places, figure, figures[figure])}`,
    };
  }
  const figure = places.findIndex((_, i) => off(i));
  if (figure < 0) return null;
  return {
    at: figure,
    figure,
    label: `Petugas sampai di ${places[needed].name}, tetapi laporanmu dikembalikan.`,
    why: figureSays(places, figure, figures[figure]),
  };
}

/** The place of the result card (one of the equal ones when there are more), and where the typed figure comes from. */
export function returnHint(places: readonly Herd[], typed: readonly string[], figure: number): IlaHint {
  const figures = typed.map(readNumber);
  const equal = lowest(figures);
  const at = figure >= 0 ? figure : equal.find((i) => !near(figures[i], percentOf(places[i])))!;
  const { name, part, cattle } = places[at];
  const all = sumOf(places);
  const yours = figures[at];
  let how = "";
  if (figure < 0) how = `, sama seperti di ${places[equal.find((i) => i !== at)!].name}`;
  else if (near(yours, (part / all.part) * 100)) how = `: itu ${part} dibagi ${all.part}, jumlah di baris paling bawah`;
  else if (near(yours, (part / all.cattle) * 100)) how = `: itu ${part} dibagi ${all.cattle}, jumlah di baris paling bawah`;
  else if (near(yours, 100 - percentOf(places[at]))) how = `: itu ${waitingAt(places[at])} sapi yang belum diobati`;
  else if (near(yours, (cattle / part) * 100)) how = `: itu ${cattle} dibagi ${part}`;
  else if (Math.abs(yours - part / cattle) < 0.01) how = ", jadi belum dikali 100";
  return {
    explain: `Di ${name}, ${part} dari ${cattle} sapi sudah diobati. Hitungannya ${part} : ${cattle} × 100 = ${writePercent(
      percentOf(places[at])
    )}. Kamu menulis ${writePercent(yours)}${how}.`,
    ask: "Di kunjungan berikutnya, berapa dari berapa sapi yang sudah diobati di tiap kecamatan?",
  };
}

/* ---------- Screen 3: one percentage for two pens ---------- */

/** The market opens at this percentage. Part of the story, not a rule from anywhere. */
export const MARKET_OPENS_AT = 50;

/** The average of the two percentages always opens the market, the real percentage never does. */
const MARKET_CASES: readonly (readonly [Herd, Herd])[] = (
  [
    [8, 10, 18, 90],
    [9, 10, 8, 40],
    [15, 20, 45, 180],
    [3, 5, 18, 45],
    [16, 20, 24, 80],
    [9, 10, 19, 190],
    [4, 5, 4, 20],
    [7, 10, 12, 40],
  ] as const
).map(([few, small, some, big]) => [herd("Kandang kecil", few, small), herd("Kandang besar", some, big)]);

export function marketCaseOf(round: number): readonly [Herd, Herd] {
  return caseOf(MARKET_CASES, round);
}

export function marketOpens(typed: string): boolean {
  return readNumber(typed) >= MARKET_OPENS_AT;
}

export function marketOutcome(pens: readonly [Herd, Herd], typed: string): Outcome | null {
  const figure = readNumber(typed);
  const all = sumOf(pens);
  if (near(figure, percentOf(all))) return null;
  const [small, big] = pens;
  const written = writePercent(figure);
  const inPens = `Di kandang kecil sudah ${small.part} dari ${small.cattle} sapi, di kandang besar baru ${big.part} dari ${big.cattle}.`;

  let why = `Kamu menulis ${written}. ${inPens}`;
  if (near(figure, averagePercent(pens))) {
    why = `${written} itu tengah-tengah ${writePercent(percentOf(small))} dan ${writePercent(percentOf(big))}. Padahal di kandang kecil hanya ada ${small.cattle} sapi, di kandang besar ${big.cattle}.`;
  } else if (near(figure, 100 - percentOf(all))) {
    why = `${written} itu yang belum diobati.`;
  } else if (near(figure, percentOf(small))) {
    why = `${written} itu kandang kecil saja, isinya ${small.cattle} sapi.`;
  } else if (near(figure, percentOf(big))) {
    why = `${written} itu kandang besar saja, isinya ${big.cattle} sapi.`;
  } else if (figure === all.part) {
    why = `${all.part} itu jumlah sapi yang sudah diobati, belum persennya.`;
  } else if (figure > 100) {
    why = `Kamu menulis ${written}, padahal 100% saja sudah berarti semua sapi.`;
  } else if (figure < 1) {
    why = `${written} itu belum sampai 1 dari 100 sapi. ${inPens}`;
  }
  return {
    at: -1,
    label: marketOpens(typed)
      ? `Pasar dibuka. ${waitingAt(all)} sapi yang belum diobati ikut masuk.`
      : "Pasar tetap tutup, tetapi laporanmu dikembalikan.",
    why,
  };
}

export function marketHint(pens: readonly [Herd, Herd], typed: string): IlaHint {
  const all = sumOf(pens);
  const figure = readNumber(typed);
  const [small, big] = pens.map((pen) => `${writePercent(percentOf(pen))} dari ${pen.cattle} sapi itu ${pen.part} ekor`);
  return {
    explain: `Di kandang kecil, ${small}. Di kandang besar, ${big}. Semuanya ${all.part} dari ${all.cattle} sapi, jadi ${writePercent(
      percentOf(all)
    )}, ${
      near(figure, averagePercent(pens))
        ? `lebih dekat ke ${writePercent(percentOf(pens[1]))} karena di sana sapinya lebih banyak`
        : `sedangkan kamu menulis ${writePercent(figure)}`
    }.`,
    ask: "Di pasar berikutnya, berapa ekor yang sudah diobati di tiap kandang?",
  };
}

/* ---------- Screen 4: three requests, sent together ---------- */

/** One pen has more sick animals, the other one the higher percentage; only that one is over half. */
const LAST_CASES: readonly (readonly [Herd, Herd])[] = [
  [herd("Sangir", 20, 80), herd("Pauh Duo", 12, 20)],
  [herd("Sungai Pagu", 15, 25), herd("Sangir Jujuan", 35, 175)],
  [herd("Pauh Duo", 40, 160), herd("Sangir", 32, 40)],
  [herd("Sangir Jujuan", 6, 10), herd("Sungai Pagu", 8, 40)],
  [herd("Sangir", 54, 180), herd("Pauh Duo", 14, 20)],
  [herd("Sungai Pagu", 3, 5), herd("Sangir Jujuan", 9, 45)],
  [herd("Pauh Duo", 27, 90), herd("Sungai Pagu", 8, 10)],
  [herd("Sangir", 7, 10), herd("Sangir Jujuan", 19, 190)],
];

export function lastCaseOf(round: number): readonly [Herd, Herd] {
  return caseOf(LAST_CASES, round);
}

export interface Answers {
  readonly doses: readonly [string, string];
  /** The pen that closes. */
  readonly pen: number | null;
  readonly percent: string;
}

export const NO_ANSWERS: Answers = { doses: ["", ""], pen: null, percent: "" };

export function canSendAll({ doses, pen, percent }: Answers): boolean {
  return pen !== null && canSend([...doses, percent]);
}

export type RequestId = "doses" | "pen" | "percent";

export interface RequestResult {
  readonly id: RequestId;
  readonly right: boolean;
  /** What came of it. */
  readonly label: string;
  /** Theirs beside what it had to be. */
  readonly rows: readonly { readonly name: string; readonly sent: string; readonly real: string }[];
  readonly why: string;
}

function dosesResult(pens: readonly [Herd, Herd], typed: Answers["doses"]): RequestResult {
  // Nobody gives half a dose
  const given = typed.map((one) => Math.floor(readNumber(one)));
  const short = pens.reduce((sum, { part }, i) => sum + Math.max(0, part - given[i]), 0);
  const over = pens.reduce((sum, { part }, i) => sum + Math.max(0, given[i] - part), 0);
  let label = "Semua sapi sakit dapat obat.";
  if (short > 0 && over > 0) label = `${short} sapi sakit tidak kebagian obat, ${writeNumber(over)} dosis tersisa.`;
  else if (short > 0) label = `${short} sapi sakit tidak kebagian obat.`;
  else if (over > 0) label = `${writeNumber(over)} dosis tersisa.`;
  return {
    id: "doses",
    right: short === 0 && over === 0,
    label,
    rows: pens.map(({ name, part }, i) => ({ name, sent: writeNumber(given[i]), real: String(part) })),
    why: "Satu dosis untuk satu sapi, jadi yang dipakai jumlah sapinya.",
  };
}

function penResult(pens: readonly [Herd, Herd], pen: number): RequestResult {
  const sick = pens.findIndex((one) => percentOf(one) > 50);
  const other = pens[1 - sick];
  const right = pen === sick;
  return {
    id: "pen",
    right,
    label: right ? `Kandang ${pens[sick].name} ditutup.` : `Kandang ${other.name} ditutup, ${pens[sick].name} tetap buka.`,
    rows: [{ name: "Ditutup", sent: pens[pen].name, real: pens[sick].name }],
    why: `Di ${pens[sick].name} yang sakit ${pens[sick].part} dari ${pens[sick].cattle} sapi. Di ${other.name} ${other.part} dari ${other.cattle}, belum separuhnya.`,
  };
}

function percentResult(pens: readonly [Herd, Herd], typed: string): RequestResult {
  const figure = readNumber(typed);
  const all = sumOf(pens);
  const right = near(figure, percentOf(all));
  const middle = `${writePercent(figure)} itu tengah-tengah ${pens.map((pen) => writePercent(percentOf(pen))).join(" dan ")}, padahal isi kandangnya tidak sama. `;
  return {
    id: "percent",
    right,
    label: right ? "Laporanmu diterima." : "Laporanmu dikembalikan.",
    rows: [{ name: "Semuanya", sent: writePercent(figure), real: writePercent(percentOf(all)) }],
    why: `${near(figure, averagePercent(pens)) ? middle : ""}Yang sakit ${pens[0].part} ditambah ${pens[1].part}, jadi ${all.part} dari ${all.cattle} sapi.`,
  };
}

/** Null while something is still missing. */
export function lastResults(pens: readonly [Herd, Herd], answers: Answers): readonly RequestResult[] | null {
  if (answers.pen === null || !canSendAll(answers)) return null;
  return [dosesResult(pens, answers.doses), penResult(pens, answers.pen), percentResult(pens, answers.percent)];
}

/** About the first request on the stage that is wrong. */
export function lastHint(pens: readonly [Herd, Herd], { doses, percent }: Answers, wrong: RequestId): IlaHint {
  const [small, big] = pens[0].cattle < pens[1].cattle ? pens : [pens[1], pens[0]];
  if (wrong === "doses") {
    const given = doses.map(readNumber);
    const copied = pens.every((pen, i) => near(given[i], percentOf(pen)));
    return {
      explain: `Kolom Sakit menulis ${pens[0].part} ekor di ${pens[0].name} dan ${pens[1].part} ekor di ${pens[1].name}. Kamu mengirim ${writeNumber(
        given[0]
      )} dan ${writeNumber(given[1])} dosis${copied ? ", sama dengan kolom Persen" : ""}.`,
      ask: "Di permintaan berikutnya, kolom mana yang berisi banyaknya sapi sakit?",
    };
  }
  // The big pen always has more sick animals and the lower percentage
  if (wrong === "pen") {
    return {
      explain: `Kamu menutup ${big.name}, yang sapi sakitnya lebih banyak: ${big.part} ekor. Tetapi kandangnya juga lebih besar, jadi itu baru ${writePercent(
        percentOf(big)
      )}. Di ${small.name} hanya ${small.part} ekor, tetapi sudah ${writePercent(percentOf(small))}.`,
      ask: "Di permintaan berikutnya, kandang mana yang sakitnya lewat dari separuh?",
    };
  }
  const all = sumOf(pens);
  return {
    explain: `Kamu menulis ${writePercent(readNumber(percent))}. ${big.name} punya ${big.cattle} sapi dan ${small.name} hanya ${
      small.cattle
    }, jadi hasilnya harus lebih dekat ke ${writePercent(percentOf(big))} di ${big.name}. Hitungannya ${all.part} dari ${all.cattle} sapi, atau ${writePercent(
      percentOf(all)
    )}.`,
    ask: "Di permintaan berikutnya, berapa sapi sakit dan berapa semua sapi di kedua kandang?",
  };
}
