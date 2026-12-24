import { describe, expect, it } from "vitest";
import {
  COMPLAINT_BOOK,
  COMPLAINT_VILLAGE,
  HOUSES,
  METHODS,
  NO_VISITS,
  OFFICE_BOOKS,
  REQUESTED_RECORD_IDS,
  REQUESTS,
  SAMPLE_SIZE,
  STREETS,
  UNRECORDED_HOUSES,
  askHouse,
  censusResult,
  countDry,
  createCensusVillage,
  createVillage,
  firstRequests,
  housesInStreet,
  judgeEstimate,
  missedRequests,
  nextRequests,
  recordsProblem,
  unrecordedProblem,
  visit,
  type Picks,
} from "./kelas-0-3";
import { seededRandom } from "./practice-queue";

const ROUNDS = [0, 1, 2, 3, 4, 5];

describe("survei: ask 10 of 40 houses, then estimate", () => {
  it("stops at 10 houses and ignores a second tap on the same house", () => {
    let asked: readonly number[] = [];
    asked = askHouse(askHouse(asked, 3), 3);
    expect(asked).toEqual([3]);
    for (let house = 0; house < HOUSES; house++) asked = askHouse(asked, house);
    expect(asked).toHaveLength(SAMPLE_SIZE);
  });

  it("accepts the scaled result of every sample with two houses per street", () => {
    for (const round of ROUNDS) {
      const village = createVillage(round);
      for (let first = 0; first < 8; first++) {
        for (let second = first + 1; second < 8; second++) {
          const asked = Array.from({ length: STREETS }, (_, s) => [s * 8 + first, s * 8 + second]).flat();
          const estimate = asked.filter((h) => village.dry[h]).length * 4;
          expect(judgeEstimate(village, asked, estimate)).toBe("close");
        }
      }
    }
  });

  it("does not accept houses from only the streets nearest to or farthest from the pipe", () => {
    for (const round of ROUNDS) {
      const village = createVillage(round);
      for (const start of [0, HOUSES - SAMPLE_SIZE]) {
        const asked = Array.from({ length: SAMPLE_SIZE }, (_, i) => start + i);
        const estimate = asked.filter((h) => village.dry[h]).length * 4;
        expect(judgeEstimate(village, asked, estimate)).toBe("uneven-sample");
      }
    }
  });

  it("does not accept a guess that ignores the asked houses, even when it is the truth", () => {
    const village = createVillage(0);
    const asked = housesInStreet(4).concat([24, 25]);
    expect(judgeEstimate(village, asked, countDry(village))).toBe("ignores-sample");
  });

  it("never accepts leaving the slider at 0, in the middle or at the end", () => {
    for (const round of ROUNDS) {
      const truth = countDry(createVillage(round));
      for (const lazy of [0, HOUSES / 2, HOUSES]) expect(Math.abs(truth - lazy)).toBeGreaterThan(5);
    }
  });

  it("gives another nagari in the next round", () => {
    expect(createVillage(1).dry).not.toEqual(createVillage(0).dry);
    expect(countDry(createVillage(1))).not.toBe(countDry(createVillage(0)));
  });
});

describe("sensus: count everyone", () => {
  const village = createCensusVillage(0);
  const allStreets = Array.from({ length: STREETS }, (_, s) => s * 8).reduce(
    (state, house) => visit(state, village, house),
    NO_VISITS
  );

  it("walks a whole street per tap but leaves the closed houses open", () => {
    expect(village.closed).toHaveLength(2);
    const left = censusResult(allStreets, village);
    expect(left.housesLeft).toBe(2);
    expect(left.peopleLeft).toBe(village.closed.reduce((sum, h) => sum + village.people[h], 0));
  });

  it("is complete only after the second visit to the closed houses", () => {
    const done = village.closed.reduce((state, house) => visit(state, village, house), allStreets);
    expect(censusResult(done, village)).toMatchObject({ housesLeft: 0, peopleLeft: 0, days: 21 });
  });

  it("does not count a house twice", () => {
    expect(visit(allStreets, village, 0)).toBe(allStreets);
  });
});

describe("Kompromin: collect the records of the office", () => {
  it("asks for the new family cards of June only", () => {
    expect(REQUESTED_RECORD_IDS).toEqual(["1b", "1d", "2b", "3a", "3c"]);
    expect(recordsProblem(REQUESTED_RECORD_IDS)).toBeNull();
  });

  it("refuses every record at once and an incomplete collection, for different reasons", () => {
    const all = OFFICE_BOOKS.flatMap((book) => book.records.map((record) => record.id));
    expect(recordsProblem(all)).toMatch(/ikut terambil/);
    expect(recordsProblem(REQUESTED_RECORD_IDS.slice(1))).toMatch(/belum kamu ambil/);
  });
});

describe("what the complaint book misses", () => {
  it("knows 5 of the 12 houses without water", () => {
    expect(COMPLAINT_BOOK.every((house) => COMPLAINT_VILLAGE.dry[house])).toBe(true);
    expect([COMPLAINT_BOOK.length, UNRECORDED_HOUSES.length]).toEqual([5, 7]);
    expect(unrecordedProblem(UNRECORDED_HOUSES)).toBeNull();
  });

  it("names the mistake: in the book, already has water, or not complete", () => {
    const booked = COMPLAINT_BOOK[0];
    expect(unrecordedProblem([booked])).toEqual({ text: `Rumah ${booked + 1} ada di buku keluhan.`, house: booked });
    expect(unrecordedProblem([HOUSES - 1])).toEqual({ text: `Rumah ${HOUSES} sudah punya air bersih.`, house: HOUSES - 1 });
  });

  it("does not point at a house that is still missing", () => {
    const problem = unrecordedProblem(UNRECORDED_HOUSES.slice(1));
    expect(problem?.text).toMatch(/Masih ada/);
    expect(problem?.house).toBeUndefined();
  });
});

describe("requests", () => {
  const seeds = Array.from({ length: 60 }, (_, i) => i);
  const answerAll = (requests: readonly { id: string }[], method: (typeof METHODS)[number]): Picks =>
    Object.fromEntries(requests.map((request) => [request.id, method]));

  it("starts with four different requests that need all three methods", () => {
    for (const seed of seeds) {
      const requests = firstRequests(seededRandom(seed));
      expect(new Set(requests.map((r) => r.id)).size).toBe(4);
      expect(new Set(requests.map((r) => r.answer)).size).toBe(3);
    }
  });

  it("cannot be passed with the same answer every time, in the first or the next round", () => {
    for (const seed of seeds) {
      const random = seededRandom(seed);
      for (const method of METHODS) {
        const first = firstRequests(random);
        const missed = missedRequests(first, answerAll(first, method));
        expect(missed.length).toBeGreaterThanOrEqual(2);
        const next = nextRequests(missed.slice(0, 1), first.map((r) => r.id), random);
        expect(missedRequests(next, answerAll(next, method)).length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("asks new requests for the methods that were missed", () => {
    for (const seed of seeds) {
      const random = seededRandom(seed);
      const first = firstRequests(random);
      const missed = first.slice(0, 1);
      const next = nextRequests(missed, first.map((r) => r.id), random);
      expect(next).toHaveLength(2);
      expect(next.map((r) => r.answer)).toContain(missed[0].answer);
      expect(next.some((r) => first.includes(r))).toBe(false);
    }
  });

  it("gives the actor nothing away: BPS also asks for a survei and a Kompromin", () => {
    const byBps = REQUESTS.filter((r) => r.text.startsWith("BPS")).map((r) => r.answer);
    expect(new Set(byBps).size).toBe(3);
  });
});
