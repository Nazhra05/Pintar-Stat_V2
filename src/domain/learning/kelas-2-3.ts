import { writeNumber } from "./calculator";
import type { IlaHint } from "./hint";
import { seededRandom, shuffled } from "./practice-queue";

/**
 * Rata-rata dan Median. The learner shares files equally, writes on a board how long people usually
 * wait, finds the visitor in the middle, then answers three requests at once.
 * Desk practice, not in the modules. Card: `docs/content/v3/11-rata-rata-dan-median.md`.
 */

export const LESSON_23_TOTAL_STEPS = 4;

type Values = readonly number[];

function sum(values: Values): number {
  return values.reduce((a, b) => a + b, 0);
}

export function averageOf(values: Values): number {
  return sum(values) / values.length;
}

/** For an odd number of values. */
export function medianOf(values: Values): number {
  return [...values].sort((a, b) => a - b)[(values.length - 1) / 2];
}

/** What happened, for the result card. */
export interface Outcome {
  readonly label: string;
  readonly why: string;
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

/** Five amounts with a whole average, another one every time, and one amount far above the rest. */
function sharedCase(round: number, seed: number, averages: Values): Values {
  const random = seededRandom(round + seed);
  const average = averages[round % averages.length];
  const small = Array.from({ length: average }, (_, i) => i + 1);
  const values = until(
    () => {
      const four = [1, 2, 3, 4].map(() => pick(random, small));
      return [...four, 5 * average - sum(four)];
    },
    (made) =>
      made[4] >= average + 3 &&
      made[4] <= 10 &&
      medianOf(made) < average &&
      Math.min(...made) + made[4] !== 2 * average
  );
  return shuffled(values, random);
}

/** Up to this much above the middle value is still what people usually see: four of the five stay below it. */
export const USUAL_MARGIN = 5;

/** Four values close together and one far above; the average of all five lies above the usual ones. */
function usualCase(round: number, seed: number, medians: Values): Values {
  const random = seededRandom(round + seed);
  const median = medians[round % medians.length];
  const far = pick(random, [60, 75, 90].filter((value) => value >= median + 35));
  return shuffled([median - 5, median, median, median + USUAL_MARGIN, far], random);
}

function isUsual(values: Values, answer: number): boolean {
  const median = medianOf(values);
  return answer >= median && answer <= median + USUAL_MARGIN;
}

/* ---------- Screen 1: the same share of files for every desk ---------- */

export const STAFF = ["Ani", "Budi", "Citra", "Dedi", "Eka"] as const;

export function filesCaseOf(round: number): Values {
  return round === 0 ? [2, 3, 3, 4, 8] : sharedCase(round, 251, [4, 6, 5, 3]);
}

/** What every desk gets, from the first to the last, until the files run out. */
export function handOut(piles: Values, share: number): Values {
  let left = sum(piles);
  return piles.map(() => {
    const given = Math.min(share, left);
    left -= given;
    return given;
  });
}

export interface FilePlace {
  /** Null on the floor. */
  readonly desk: number | null;
  readonly level: number;
}

export interface MovedFile {
  readonly id: string;
  readonly from: FilePlace;
  readonly to: FilePlace;
}

/** Every file with its place before and after, the lowest first. Null while nothing has been shared out. */
export function moveFiles(piles: Values, share: number | null): readonly MovedFile[] {
  const given = share === null || !Number.isInteger(share) ? piles : handOut(piles, share);
  const files = piles.flatMap((pile, desk) =>
    Array.from({ length: pile }, (_, level) => ({ id: `${desk}-${level}`, from: { desk, level } }))
  );
  const stays = files.filter(({ from }) => from.level < given[from.desk]).map((file) => ({ ...file, to: file.from }));
  const free = given.flatMap((most, desk) =>
    Array.from({ length: Math.max(0, most - piles[desk]) }, (_, i) => ({ desk, level: piles[desk] + i }))
  );
  const moves = files
    .filter(({ from }) => from.level >= given[from.desk])
    .map((file, i) => ({ ...file, to: free[i] ?? { desk: null, level: i - free.length } }));
  return [...stays, ...moves];
}

function listed(names: readonly string[]): string {
  if (names.length < 3) return names.join(" dan ");
  return `${names.slice(0, -1).join(", ")}, dan ${names[names.length - 1]}`;
}

export interface ShareOutcome extends Outcome {
  /** The desks that the text is about. */
  readonly desks: readonly number[];
  readonly floor: boolean;
}

export function shareOutcome(piles: Values, share: number): ShareOutcome | null {
  const total = sum(piles);
  if (!Number.isInteger(share)) {
    return {
      label: "Berkasnya tidak bisa dibelah.",
      why: `Kamu menjatah ${writeNumber(share)} berkas untuk tiap petugas.`,
      desks: [],
      floor: false,
    };
  }
  const given = handOut(piles, share);
  const left = total - sum(given);
  if (left > 0) {
    return {
      label: `${left} berkas tersisa di lantai.`,
      why: `Kamu menjatah ${share} berkas untuk ${piles.length} petugas, jadi baru ${sum(given)} dari ${total} berkas yang punya meja.`,
      desks: [],
      floor: true,
    };
  }
  const desks = given.flatMap((files, desk) => (files < share ? [desk] : []));
  if (desks.length === 0) return null;
  const empty = desks.filter((desk) => given[desk] === 0);
  const last = given.filter((files) => files > 0).length - 1;
  return {
    label:
      empty.length > 0
        ? `${listed(empty.map((desk) => STAFF[desk]))} tidak kebagian berkas.`
        : `${STAFF[last]} hanya kebagian ${given[last]} berkas.`,
    why: `Kamu menjatah ${writeNumber(share)} berkas untuk tiap petugas, dan ${total} berkas sudah habis di meja ${STAFF[last]}.`,
    desks: empty.length > 0 ? empty : desks,
    floor: false,
  };
}

/** The next try brings other files, so the share is worked out to its end. */
export function shareHint(piles: Values, share: number): IlaHint {
  const [total, right] = [sum(piles), averageOf(piles)];
  let rest = `Dengan jatah ${writeNumber(share)}, lima petugas butuh ${writeNumber(share * piles.length)} berkas. Kalau ${total} dibagi ${piles.length}, tiap petugas dapat ${right}.`;
  if (!Number.isInteger(share)) {
    rest = `Dibagi ke ${piles.length} petugas, tiap petugas dapat ${right}. Hasilnya bulat, jadi tidak perlu ${writeNumber(share)}.`;
  } else if (share < right) {
    rest = `Kamu menjatah ${share}, dan yang tersisa masih cukup untuk ${right - share} lagi di tiap meja. Jadi jatahnya ${right}.`;
  }
  return {
    explain: `Di kelima meja ada ${piles.join(" + ")} = ${total} berkas. ${rest}`,
    ask: "Di hari berikutnya, ada berapa berkas di kelima meja seluruhnya?",
  };
}

/* ---------- Screen 2: how long people usually wait ---------- */

export function waitsCaseOf(round: number): Values {
  return round === 0 ? [5, 10, 10, 15, 60] : usualCase(round, 257, [10, 25, 15, 30]);
}

/** Bu Rina's turn comes after the time most people waited yesterday; her name is called once more a little later. */
export function turnOf(waits: Values): { readonly first: number; readonly again: number } {
  const first = medianOf(waits);
  return { first, again: first + USUAL_MARGIN };
}

/** Bu Rina plans by the board: she goes to the market first, or she waits that long and no longer. */
export function boardOutcome(waits: Values, minutes: number): Outcome | null {
  if (isUsual(waits, minutes)) return null;
  const { first, again } = turnOf(waits);
  const written = writeNumber(minutes);
  if (minutes > again) {
    return {
      label: "Giliran Bu Rina lewat.",
      why: `Di papan tertulis ${written} menit, jadi ia ke pasar dulu dan kembali di menit ke-${written}. Namanya dipanggil di menit ke-${first}, lalu sekali lagi di menit ke-${again}.`,
    };
  }
  return {
    label: "Bu Rina pergi sebelum dipanggil.",
    why: `Di papan tertulis ${written} menit, jadi ia tidak menunggu lebih lama dari itu. Namanya baru dipanggil di menit ke-${first}.`,
  };
}

/** The next try brings another day. */
export function boardHint(waits: Values, minutes: number): IlaHint {
  const [low, usual, same, high, far] = [...waits].sort((a, b) => a - b);
  const written = `Kamu menulis ${writeNumber(minutes)} menit`;
  let explain = `${written}. Empat dari lima warga kemarin menunggu ${low}, ${usual}, ${same}, dan ${high} menit, jadi biasanya sekitar ${usual}. Hanya satu warga yang menunggu ${far} menit.`;
  if (minutes === averageOf(waits)) {
    explain = `${written}, rata-rata kelima warga. Satu warga yang menunggu ${far} menit menariknya naik. Empat warga lainnya menunggu ${low}, ${usual}, ${same}, dan ${high} menit, jadi biasanya sekitar ${usual}.`;
  } else if (minutes < usual) {
    explain = `${written}, padahal kemarin ${minutes < low ? "tidak ada warga" : "hanya satu warga"} yang dipanggil secepat itu. Tiga warga menunggu ${usual}, ${same}, dan ${high} menit, jadi biasanya sekitar ${usual}.`;
  }
  return { explain, ask: "Di hari berikutnya, angka mana saja yang saling berdekatan?" };
}

/* ---------- Screen 3: the visitor in the middle ---------- */

/** Seven visitors as they stand. The one who stands in the middle never has the middle waiting time. */
export function lineCaseOf(round: number): Values {
  if (round === 0) return [20, 5, 10, 90, 15, 25, 10];
  const random = seededRandom(round + 263);
  const median = [15, 25, 20, 30][round % 4];
  const steps = Array.from({ length: median / 5 - 1 }, (_, i) => (i + 1) * 5);
  const [twice, once] = shuffled(steps, random);
  const [near, further] = shuffled([5, 10, 15], random);
  const visitors = [twice, twice, once, median, median + near, median + further, pick(random, [60, 75, 90])];
  return until(
    () => shuffled(visitors, random),
    (line) => line[3] !== median
  );
}

/** The visitor at `from` goes to stand at `to`; the others close up. */
export function moveInLine(line: readonly number[], from: number, to: number): readonly number[] {
  const others = line.filter((_, i) => i !== from);
  return [...others.slice(0, to), line[from], ...others.slice(to)];
}

export function lineOutcome(line: Values, minutes: number): Outcome | null {
  const median = medianOf(line);
  if (minutes === median) return null;
  const shorter = line.filter((wait) => wait < minutes).length;
  const longer = line.filter((wait) => wait > minutes).length;
  const count = (many: number, how: string) => `${many === 0 ? "tidak ada yang" : many} menunggu lebih ${how}`;
  const around = `Dari tujuh warga ini, ${count(shorter, "sebentar")} dan ${count(longer, "lama")}.`;
  if (minutes > median) {
    return {
      label: "Warga berikutnya langsung pulang.",
      why: `Di papan tertulis ${minutes} menit, dan ia tidak punya waktu selama itu. ${around}`,
    };
  }
  return {
    label: "Warga berikutnya pulang sebelum dilayani.",
    why: `Di papan tertulis ${minutes} menit, dan ia hanya menyediakan waktu selama itu. ${around}`,
  };
}

/** `line` as it stood when the visitor at `place` was written on the board. The next try brings other visitors. */
export function lineHint(line: Values, place: number): IlaHint {
  const [minutes, median] = [line[place], medianOf(line)];
  const inOrder = `Kalau lama menunggunya diurutkan, barisannya jadi ${[...line].sort((a, b) => a - b).join(", ")}.`;
  return {
    explain:
      place === (line.length - 1) / 2
        ? `Warga yang kamu pilih, ${minutes} menit, memang berdiri di tengah. ${inOrder} Sekarang yang di tengah ${median} menit.`
        : `${inOrder} Yang di tengah ${median} menit. Angka ${minutes} yang kamu pilih ada di sebelah ${minutes < median ? "kirinya" : "kanannya"}.`,
    ask: "Di barisan berikutnya, siapa yang di tengah kalau lama menunggunya urut?",
  };
}

/* ---------- Screen 4: three requests, sent together ---------- */

export type RequestId = "road" | "walk" | "chairs";
export const REQUEST_IDS: readonly RequestId[] = ["road", "walk", "chairs"];
export const REQUEST_NAMES: Readonly<Record<RequestId, string>> = {
  road: "Iuran jalan",
  walk: "Puskesmas",
  chairs: "Penyuluhan",
};

export function requestCaseOf(id: RequestId, round: number): Values {
  if (id === "road") return round === 0 ? [2, 3, 3, 4, 8] : sharedCase(round, 269, [4, 5, 3, 6]);
  if (id === "walk") return round === 0 ? [10, 15, 15, 20, 90] : usualCase(round, 271, [15, 30, 20, 35]);
  if (round === 0) return [30, 30, 5, 30, 30];
  const random = seededRandom(round + 277);
  const guests = [30, 50, 40, 60][round % 4];
  return shuffled([guests, guests, guests, guests + pick(random, [0, USUAL_MARGIN]), pick(random, [5, 10])], random);
}

/** The figure that lies far from the others: its row on the list has a remark, in all three requests. */
export function farOff(values: Values): number {
  const median = medianOf(values);
  return values.reduce((far, value, i) => (Math.abs(value - median) > Math.abs(values[far] - median) ? i : far), 0);
}

export function requestAnswer(id: RequestId, values: Values): number {
  return id === "road" ? averageOf(values) : medianOf(values);
}

/** What became of the answer that was sent. Null when it does what was asked. */
export function requestProblem(id: RequestId, values: Values, answer: number): string | null {
  if (id === "road") {
    const gap = values.length * answer - sum(values);
    if (gap < 0) return `Uang jalannya kurang Rp${writeNumber(-gap)} juta.`;
    return gap > 0 ? `Terkumpul Rp${writeNumber(gap)} juta lebih banyak dari biayanya.` : null;
  }
  const median = medianOf(values);
  if (id === "walk") {
    if (isUsual(values, answer)) return null;
    const early = answer > median;
    const many = values.filter((minutes) => (early ? minutes < answer : minutes > answer)).length;
    const who = many === values.length ? "semua warga" : `${many} dari ${values.length} warga`;
    return early
      ? `Puskesmas belum buka, padahal ${who} sudah sampai.`
      : `Puskesmas sudah buka, padahal ${who} masih di jalan.`;
  }
  // As many people come as usual
  const chairs = Math.floor(answer);
  if (isUsual(values, chairs)) return null;
  const count = `${writeNumber(chairs)} kursi untuk ${median} orang`;
  return chairs < median ? `${count}, jadi ${median - chairs} orang berdiri.` : `${count}, jadi ${writeNumber(chairs - median)} kursi kosong.`;
}

/** Where the right figure comes from, shown once it is over. */
export function requestReason(id: RequestId, values: Values): string {
  const [average, median, total] = [writeNumber(averageOf(values)), medianOf(values), sum(values)];
  const far = values[farOff(values)];
  if (id === "road") {
    return `Biayanya Rp${total} juta dan harus tertutup semua, jadi dibagi rata: ${total} : ${values.length} = ${average}.`;
  }
  if (id === "walk") {
    return `Rata-ratanya ${average} menit, tertarik satu warga yang berjalan ${far} menit. Yang di tengah ${median} menit.`;
  }
  return `Rata-ratanya ${average} orang, tertarik satu hari hujan yang hanya didatangi ${far} orang. Yang di tengah ${median} orang.`;
}

/** About one answer that missed; the next try brings three other requests. */
export function requestHint(id: RequestId, values: Values, answer: number): IlaHint {
  const written = `Untuk ${REQUEST_NAMES[id]} kamu menulis`;
  const ask = "Permintaan berikutnya mencari jatah yang menutup semuanya, atau yang biasa terjadi?";
  if (id === "road") {
    const middle = answer === medianOf(values);
    const end = middle
      ? "Jembatan yang mahal tidak menggeser angka tengah, tetapi tetap harus dibayar."
      : `Biaya itu dibagi lima, jadi tiap nagari Rp${averageOf(values)} juta.`;
    return {
      explain: `${written} Rp${writeNumber(answer)} juta${middle ? ", angka yang di tengah" : ""}. Dari lima nagari terkumpul Rp${writeNumber(answer * values.length)} juta, sedangkan biayanya Rp${sum(values)} juta. ${end}`,
      ask,
    };
  }
  const far = farOff(values);
  const near = values.filter((_, i) => i !== far);
  const [low, high] = [Math.min(...near), Math.max(...near)];
  const range = low === high ? low : `${low} sampai ${high}`;
  const { unit, usual } = {
    walk: { unit: "menit", usual: `Jam buka mengikuti warga yang biasa datang, dan empat dari lima warga berjalan ${range} menit.` },
    chairs: { unit: "kursi", usual: `Kursi disewa untuk warga yang biasa hadir, dan empat dari lima kali yang hadir ${range} orang.` },
  }[id];
  return {
    explain:
      answer === averageOf(values)
        ? `${written} ${writeNumber(answer)} ${unit}, hasil membagi rata. Membagi rata cocok untuk iuran, karena uangnya harus pas. ${usual}`
        : `${written} ${writeNumber(answer)} ${unit}. ${usual} Satu angka yang jauh sendiri, ${values[far]}, tidak perlu diikuti.`,
    ask,
  };
}
