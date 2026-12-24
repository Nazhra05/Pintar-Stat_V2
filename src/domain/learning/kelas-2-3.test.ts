import { describe, expect, it } from "vitest";
import {
  REQUEST_IDS,
  STAFF,
  averageOf,
  boardOutcome,
  farOff,
  filesCaseOf,
  handOut,
  lineCaseOf,
  lineOutcome,
  medianOf,
  moveFiles,
  moveInLine,
  requestAnswer,
  requestCaseOf,
  requestProblem,
  requestReason,
  shareOutcome,
  turnOf,
  waitsCaseOf,
  type RequestId,
} from "./kelas-2-3";

const ROUNDS = Array.from({ length: 60 }, (_, round) => round);
const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
const sorted = (values: readonly number[]) => [...values].sort((a, b) => a - b);
/** The average of those who are left when the far one is not counted. */
const withoutFar = (values: readonly number[]) => averageOf(values.filter((_, i) => i !== farOff(values)));

interface Task {
  readonly name: string;
  readonly caseOf: (round: number) => readonly number[];
  readonly right: (values: readonly number[]) => number;
  readonly passes: (values: readonly number[], answer: number) => boolean;
}

const TASKS: readonly Task[] = [
  { name: "files", caseOf: filesCaseOf, right: averageOf, passes: (values, answer) => shareOutcome(values, answer) === null },
  { name: "board", caseOf: waitsCaseOf, right: medianOf, passes: (values, answer) => boardOutcome(values, answer) === null },
  { name: "line", caseOf: lineCaseOf, right: medianOf, passes: (values, answer) => lineOutcome(values, answer) === null },
  ...REQUEST_IDS.map(
    (id): Task => ({
      name: `request: ${id}`,
      caseOf: (round) => requestCaseOf(id, round),
      right: (values) => requestAnswer(id, values),
      passes: (values, answer) => requestProblem(id, values, answer) === null,
    })
  ),
];

describe.each(TASKS)("$name", ({ name, caseOf, right, passes }) => {
  const shares = name === "files" || name === "request: road";

  it("passes for the figure that fits the question, and not for the other one, in every case", () => {
    for (const round of ROUNDS) {
      const values = caseOf(round);
      expect(passes(values, right(values))).toBe(true);
      expect(passes(values, shares ? medianOf(values) : averageOf(values)), `${round}: ${values}`).toBe(false);
    }
  });

  it("does not pass for the smallest, the total, or halfway between the smallest and the largest", () => {
    for (const round of ROUNDS) {
      const values = caseOf(round);
      const [low, high] = [Math.min(...values), Math.max(...values)];
      for (const guess of [0, low, sum(values), (low + high) / 2]) expect(passes(values, guess), `${round}: ${guess}`).toBe(false);
    }
  });

  it("brings other figures the next time, for which no answer that fitted before works", () => {
    for (const round of ROUNDS) {
      const [now, next] = [caseOf(round), caseOf(round + 1)];
      expect(sorted(next)).not.toEqual(sorted(now));
      for (let answer = 0; answer <= 100; answer++) expect(passes(now, answer) && passes(next, answer)).toBe(false);
    }
  });

  it("has whole, positive figures", () => {
    for (const round of ROUNDS) expect(caseOf(round).every((value) => Number.isInteger(value) && value > 0)).toBe(true);
  });
});

it("cannot be finished with the same number on every screen", () => {
  for (const round of ROUNDS) {
    for (let same = 0; same <= 100; same++) {
      expect(TASKS.every(({ caseOf, passes }) => passes(caseOf(round), same))).toBe(false);
      expect(REQUEST_IDS.every((id) => requestProblem(id, requestCaseOf(id, round), same) === null)).toBe(false);
    }
  }
});

describe("files", () => {
  const piles = filesCaseOf(0);
  const spread = (share: number) => {
    const files = moveFiles(piles, share);
    return { desks: STAFF.map((_, desk) => files.filter(({ to }) => to.desk === desk).length), floor: files.filter(({ to }) => to.desk === null).length };
  };

  it("are the five piles of the card", () => expect(piles).toEqual([2, 3, 3, 4, 8]));

  it.each<[number, string, string]>([
    [3, "5 berkas tersisa di lantai.", "Kamu menjatah 3 berkas untuk 5 petugas, jadi baru 15 dari 20 berkas yang punya meja."],
    [0, "20 berkas tersisa di lantai.", "Kamu menjatah 0 berkas untuk 5 petugas, jadi baru 0 dari 20 berkas yang punya meja."],
    [5, "Eka tidak kebagian berkas.", "Kamu menjatah 5 berkas untuk tiap petugas, dan 20 berkas sudah habis di meja Dedi."],
    [6, "Eka tidak kebagian berkas.", "Kamu menjatah 6 berkas untuk tiap petugas, dan 20 berkas sudah habis di meja Dedi."],
    [8, "Dedi dan Eka tidak kebagian berkas.", "Kamu menjatah 8 berkas untuk tiap petugas, dan 20 berkas sudah habis di meja Citra."],
    [20, "Budi, Citra, Dedi, dan Eka tidak kebagian berkas.", "Kamu menjatah 20 berkas untuk tiap petugas, dan 20 berkas sudah habis di meja Ani."],
    [4.5, "Berkasnya tidak bisa dibelah.", "Kamu menjatah 4,5 berkas untuk tiap petugas."],
  ])("share %s", (share, label, why) => expect(shareOutcome(piles, share)).toMatchObject({ label, why }));

  it("says how many the last desk got when it is not empty", () =>
    expect(shareOutcome([6, 6, 6, 6, 6], 7)).toMatchObject({ label: "Eka hanya kebagian 2 berkas.", desks: [4] }));

  it("move to where the text says they are", () => {
    expect(spread(4)).toEqual({ desks: [4, 4, 4, 4, 4], floor: 0 });
    expect(spread(3)).toEqual({ desks: [3, 3, 3, 3, 3], floor: 5 });
    expect(spread(5)).toEqual({ desks: [5, 5, 5, 5, 0], floor: 0 });
    expect(spread(4.5)).toEqual({ desks: [2, 3, 3, 4, 8], floor: 0 });
  });

  it("never get lost or lie in the same place, and nothing that can stay moves", () => {
    for (const round of ROUNDS) {
      const now = filesCaseOf(round);
      for (let share = 0; share <= sum(now) + 1; share++) {
        const files = moveFiles(now, share);
        const given = handOut(now, share);
        expect(new Set(files.map(({ id }) => id)).size).toBe(sum(now));
        expect(new Set(files.map(({ to }) => `${to.desk} ${to.level}`)).size).toBe(sum(now));
        expect(files.filter(({ from, to }) => from === to)).toHaveLength(sum(now.map((pile, desk) => Math.min(pile, given[desk]))));
        const levels = given.map((_, desk) => files.filter(({ to }) => to.desk === desk).map(({ to }) => to.level));
        // From the lowest to the highest, without a gap: they are drawn in this order
        expect(levels).toEqual(given.map((files_) => Array.from({ length: files_ }, (_, level) => level)));
      }
    }
  });
});

describe("board", () => {
  const waits = waitsCaseOf(0);

  it("shows the five waiting times of the card", () => expect(waits).toEqual([5, 10, 10, 15, 60]));

  // 10 is what most people waited; 15 is as true, because four of the five were helped within 15 minutes
  it.each([10, 12, 12.5, 15])("%s minutes counts as usual", (minutes) => expect(boardOutcome(waits, minutes)).toBeNull());

  it.each<[number, string, string]>([
    [20, "Giliran Bu Rina lewat.", "Di papan tertulis 20 menit, jadi ia ke pasar dulu dan kembali di menit ke-20. Namanya dipanggil di menit ke-10, lalu sekali lagi di menit ke-15."],
    [60, "Giliran Bu Rina lewat.", "Di papan tertulis 60 menit, jadi ia ke pasar dulu dan kembali di menit ke-60. Namanya dipanggil di menit ke-10, lalu sekali lagi di menit ke-15."],
    [5, "Bu Rina pergi sebelum dipanggil.", "Di papan tertulis 5 menit, jadi ia tidak menunggu lebih lama dari itu. Namanya baru dipanggil di menit ke-10."],
    [0, "Bu Rina pergi sebelum dipanggil.", "Di papan tertulis 0 menit, jadi ia tidak menunggu lebih lama dari itu. Namanya baru dipanggil di menit ke-10."],
  ])("%s minutes does not", (minutes, label, why) => expect(boardOutcome(waits, minutes)).toEqual({ label, why }));

  it("accepts every sensible way to find it, in every case", () => {
    for (const round of ROUNDS) {
      const values = waitsCaseOf(round);
      const { first, again } = turnOf(values);
      for (const usual of [first, again, withoutFar(values)]) expect(boardOutcome(values, usual)).toBeNull();
      // Four of the five were helped before Bu Rina is called for the last time
      expect(values.filter((wait) => wait <= again)).toHaveLength(4);
    }
  });
});

describe("line", () => {
  const line = lineCaseOf(0);

  it("is the line of the card", () => expect(line).toEqual([20, 5, 10, 90, 15, 25, 10]));

  it("never has the middle one standing in the middle, nor stands in order", () => {
    for (const round of ROUNDS) {
      const now = lineCaseOf(round);
      expect(now).toHaveLength(7);
      expect(lineOutcome(now, now[3])).not.toBeNull();
      expect(now).not.toEqual(sorted(now));
      expect(now).not.toEqual(sorted(now).reverse());
    }
  });

  it("has two equal ones, which are not in the middle, and exactly three on both sides", () => {
    for (const round of ROUNDS) {
      const now = lineCaseOf(round);
      const middle = medianOf(now);
      expect(new Set(now).size).toBe(6);
      expect(now.filter((wait) => wait === middle)).toHaveLength(1);
      expect(now.filter((wait) => wait < middle)).toHaveLength(3);
      expect(now.filter((wait) => wait > middle)).toHaveLength(3);
    }
  });

  it.each<[number, string, string]>([
    [90, "Warga berikutnya langsung pulang.", "Di papan tertulis 90 menit, dan ia tidak punya waktu selama itu. Dari tujuh warga ini, 6 menunggu lebih sebentar dan tidak ada yang menunggu lebih lama."],
    [20, "Warga berikutnya langsung pulang.", "Di papan tertulis 20 menit, dan ia tidak punya waktu selama itu. Dari tujuh warga ini, 4 menunggu lebih sebentar dan 2 menunggu lebih lama."],
    [10, "Warga berikutnya pulang sebelum dilayani.", "Di papan tertulis 10 menit, dan ia hanya menyediakan waktu selama itu. Dari tujuh warga ini, 1 menunggu lebih sebentar dan 4 menunggu lebih lama."],
    [5, "Warga berikutnya pulang sebelum dilayani.", "Di papan tertulis 5 menit, dan ia hanya menyediakan waktu selama itu. Dari tujuh warga ini, tidak ada yang menunggu lebih sebentar dan 6 menunggu lebih lama."],
  ])("%s on the board", (minutes, label, why) => expect(lineOutcome(line, minutes)).toEqual({ label, why }));

  it("can be put in order, one visitor at a time", () => {
    expect(moveInLine([0, 1, 2, 3], 0, 2)).toEqual([1, 2, 0, 3]);
    expect(moveInLine([0, 1, 2, 3], 3, 0)).toEqual([3, 0, 1, 2]);
    expect(moveInLine([0, 1, 2, 3], 1, 1)).toEqual([0, 1, 2, 3]);
  });
});

describe("three requests at once", () => {
  const problem = (id: RequestId, answer: number) => requestProblem(id, requestCaseOf(id, 0), answer);

  it("are the requests of the card", () => {
    expect(REQUEST_IDS.map((id) => requestCaseOf(id, 0))).toEqual([[2, 3, 3, 4, 8], [10, 15, 15, 20, 90], [30, 30, 5, 30, 30]]);
    expect(REQUEST_IDS.map((id) => requestAnswer(id, requestCaseOf(id, 0)))).toEqual([4, 15, 30]);
  });

  it("fail when all are averages, and when all are medians, in every case", () => {
    for (const round of ROUNDS) {
      const failed = (way: (values: readonly number[]) => number) =>
        REQUEST_IDS.filter((id) => requestProblem(id, requestCaseOf(id, round), way(requestCaseOf(id, round))) !== null);
      expect(failed(averageOf)).toEqual(["walk", "chairs"]);
      expect(failed(medianOf)).toEqual(["road"]);
    }
  });

  it("accept the usual figure when the far one was left out", () => {
    for (const round of ROUNDS) {
      for (const id of ["walk", "chairs"] as const) {
        const values = requestCaseOf(id, round);
        expect(requestProblem(id, values, withoutFar(values)), `${id} ${values}`).toBeNull();
      }
    }
  });

  it.each<[RequestId, number, string | null]>([
    ["road", 3, "Uang jalannya kurang Rp5 juta."],
    ["road", 4.5, "Terkumpul Rp2,5 juta lebih banyak dari biayanya."],
    ["road", 0, "Uang jalannya kurang Rp20 juta."],
    ["walk", 30, "Puskesmas belum buka, padahal 4 dari 5 warga sudah sampai."],
    ["walk", 100, "Puskesmas belum buka, padahal semua warga sudah sampai."],
    ["walk", 12, "Puskesmas sudah buka, padahal 4 dari 5 warga masih di jalan."],
    ["walk", 5, "Puskesmas sudah buka, padahal semua warga masih di jalan."],
    ["walk", 20, null],
    ["chairs", 25, "25 kursi untuk 30 orang, jadi 5 orang berdiri."],
    ["chairs", 27.5, "27 kursi untuk 30 orang, jadi 3 orang berdiri."],
    ["chairs", 125, "125 kursi untuk 30 orang, jadi 95 kursi kosong."],
    ["chairs", 35, null], // a few to spare
  ])("%s: %s", (id, answer, expected) => expect(problem(id, answer)).toBe(expected));

  it("say afterwards where the right figure comes from", () => {
    expect(REQUEST_IDS.map((id) => requestReason(id, requestCaseOf(id, 0)))).toEqual([
      "Biayanya Rp20 juta dan harus tertutup semua, jadi dibagi rata: 20 : 5 = 4.",
      "Rata-ratanya 30 menit, tertarik satu warga yang berjalan 90 menit. Yang di tengah 15 menit.",
      "Rata-ratanya 25 orang, tertarik satu hari hujan yang hanya didatangi 5 orang. Yang di tengah 30 orang.",
    ]);
  });

  it("have one far figure to which the remark on the list belongs", () => {
    for (const round of ROUNDS) {
      const far = (id: RequestId) => requestCaseOf(id, round)[farOff(requestCaseOf(id, round))];
      expect(far("road")).toBe(Math.max(...requestCaseOf("road", round)));
      expect(far("walk")).toBe(Math.max(...requestCaseOf("walk", round)));
      expect(far("chairs")).toBe(Math.min(...requestCaseOf("chairs", round)));
    }
  });
});
