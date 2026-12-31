import { describe, expect, it } from "vitest";
import { captionOf } from "./caption";
import { expectClearHint } from "./hint-rules";
import {
  ADVICE_STORY,
  ADVICE_TITLES,
  CENSUS_STORY,
  COMPLAINT_BOOK,
  COMPLAINT_STORY,
  COMPLAINT_VILLAGE,
  FIRST_IN_QUEUE,
  HOUSES,
  HOUSES_HINT,
  METHODS,
  METHOD_NAMES,
  NO_VISITS,
  OFFICE_BOOKS,
  OFFICE_STORY,
  REQUESTED_RECORD_IDS,
  REQUESTS,
  SAMPLE_SIZE,
  STREETS,
  STREET_NAMES,
  UNRECORDED_HOUSES,
  askHouse,
  censusHint,
  censusProblem,
  censusResult,
  countDry,
  createCensusVillage,
  createVillage,
  driftHint,
  estimateHint,
  housesInStreet,
  judgeEstimate,
  methodHint,
  recordsHint,
  recordsProblem,
  replyToEstimate,
  sampleHint,
  streetOf,
  surveyStory,
  unrecordedHint,
  unrecordedProblem,
  visit,
} from "./kelas-0-3";

const ROUNDS = [0, 1, 2, 3, 4, 5];

it("tells every beat within ten seconds", () => {
  const beats = [
    ...surveyStory(0), ...surveyStory(1), ...CENSUS_STORY, ...OFFICE_STORY, ...COMPLAINT_STORY, ADVICE_STORY,
    ...REQUESTS.flatMap(({ text, replies }) => [text, ...Object.values(replies)]),
  ];
  for (const beat of beats) expect(captionOf(beat).reduce((ms, word) => ms + word.pause, 0), beat).toBeLessThan(10_000);
});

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

  it("never calls two houses in every street uneven, and tells apart what went wrong", () => {
    const verdicts = new Set<string>();
    for (const round of ROUNDS) {
      const village = createVillage(round);
      const truth = countDry(village);
      for (let first = 0; first < 8; first++) {
        for (let second = 0; second < 8; second++) {
          if (second === first) continue;
          const asked = Array.from({ length: STREETS }, (_, s) => [s * 8 + (s % 2 ? first : second), s * 8 + (s % 2 ? second : first)]).flat();
          const said = asked.filter((h) => village.dry[h]).length * 4;
          for (let estimate = Math.max(0, said - 4); estimate <= Math.min(HOUSES, said + 4); estimate++) {
            const verdict = judgeEstimate(village, asked, estimate);
            verdicts.add(verdict);
            expect(verdict).toBe(Math.abs(estimate - truth) > 5 ? "drifted" : "close");
          }
        }
      }
    }
    expect(verdicts.size).toBe(2);
  });

  it("does not accept a corner because the estimate was nudged towards the truth", () => {
    const village = createVillage(0);
    // Five houses of the driest street: 5 of 10 stand for 20 houses, and 12 are dry
    const asked = [0, 1, 2, 3, 4, 24, 25, 32, 33, 34];
    expect(asked.filter((h) => village.dry[h])).toHaveLength(5);
    for (const estimate of [16, 17, 20, 24]) expect(judgeEstimate(village, asked, estimate)).toBe("uneven-sample");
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

  it("lets somebody from a street that was not walked speak first, then somebody who was out", () => {
    const oneStreet = visit(NO_VISITS, village, 0);
    expect(censusProblem(oneStreet, village)).toMatchObject({ by: "resident", text: `Kami tinggal di ${STREET_NAMES[1]}. Kamu belum datang ke 8 rumah di sini.` });
    const { peopleLeft } = censusResult(allStreets, village);
    expect(censusProblem(allStreets, village)).toMatchObject({ by: "farmer", title: `${peopleLeft} orang belum terhitung.` });
    const done = village.closed.reduce((state, house) => visit(state, village, house), allStreets);
    expect(censusProblem(done, village)).toBeNull();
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
    expect(recordsProblem(all)).toMatchObject({ by: "Camat", record: { id: "1a" }, text: "Yang ini terbit tanggal 29 Mei. Saya hanya butuh yang bulan Juni." });
    expect(recordsProblem([...REQUESTED_RECORD_IDS, "2a"])?.text).toBe("Yang ini KTP hilang. Saya hanya butuh kartu keluarga baru.");
    expect(recordsProblem(REQUESTED_RECORD_IDS.slice(1))).toMatchObject({ by: "warga", record: { id: REQUESTED_RECORD_IDS[0] } });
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
    expect(unrecordedProblem([booked])).toMatchObject({ kind: "in-book", house: booked });
    expect(unrecordedProblem([HOUSES - 1])).toMatchObject({ kind: "has-water", house: HOUSES - 1 });
    expect(unrecordedProblem(UNRECORDED_HOUSES.slice(1))).toMatchObject({ kind: "forgotten", house: UNRECORDED_HOUSES[0] });
  });
});

describe("requests, one at a time", () => {
  it("gives nothing away by who asks: BPS needs all three methods, and two of them from the start", () => {
    const needs = (requests: typeof REQUESTS) => new Set(requests.filter(({ from }) => from === "BPS").map(({ answer }) => answer)).size;
    expect(needs(REQUESTS)).toBe(3);
    const first = METHODS.map((method) => REQUESTS.find(({ answer }) => answer === method)!);
    expect(needs(first)).toBe(2);
    expect(first).toContain(FIRST_IN_QUEUE.current);
  });

  it("says after every choice what came of it, never which method was right", () => {
    for (const { answer, replies } of REQUESTS)
      for (const pick of METHODS) {
        expect(`${ADVICE_TITLES[answer][pick]} ${replies[pick]}`).not.toMatch(/sensus|survei|kompromin|salah/i);
        expect(ADVICE_TITLES[answer][pick].endsWith("!")).toBe(pick === answer);
      }
  });
});

describe("the hints about the own mistake", () => {
  /** Ten houses for every way to spread them over the streets, the first houses of each street. */
  const samples: (readonly number[])[] = [];
  const spread = (street: number, left: number, houses: readonly number[]) => {
    if (street === STREETS) {
      if (left === 0) samples.push(houses);
      return;
    }
    for (let count = 0; count <= Math.min(8, left); count++) {
      const own = housesInStreet(street);
      spread(street + 1, left - count, [...houses, ...own.slice(0, count)]);
      if (count > 0 && count < 8) spread(street + 1, left - count, [...houses, ...own.slice(-count)]);
    }
  };
  spread(0, SAMPLE_SIZE, []);

  it("brings the estimate back to ten houses, and never tells what the answers add up to", () => {
    const seen = new Set<string>();
    for (const round of [0, 1])
      for (const asked of samples) {
        const village = createVillage(round);
        const found = asked.filter((house) => village.dry[house]).length;
        for (let estimate = 0; estimate <= HOUSES; estimate++) {
          if (judgeEstimate(village, asked, estimate) !== "ignores-sample" || seen.has(`${found}/${estimate}`)) continue;
          seen.add(`${found}/${estimate}`);
          const { explain, ask } = estimateHint(village, asked, estimate);
          expectClearHint({ explain, ask }, `${found} found, ${estimate} estimated`);
          expect(explain).toContain(`Perkiraanmu ${estimate} dari 40 rumah`);
          // What is told in tenths is told as such; the figure that is asked for never stands there
          const rest = `${explain} ${ask}`.replace(/(\d+ atau )?\d+ dari 10 rumah|dari 40 rumah|di 40 rumah/g, "");
          expect(rest).not.toMatch(new RegExp(`\\b${found * 4}\\b`));
          if (found === 0) continue;
          expect(explain).toContain(`Yang kamu temukan ${found} dari 10 rumah, jadi ${found * 4 > estimate ? "lebih banyak" : "lebih sedikit"}`);
          const [, low, high] = /sama dengan (\d+)(?: atau (\d+))? dari 10/.exec(explain) ?? [null, "0", "1"];
          expect(Number(low) * 4).toBeLessThanOrEqual(estimate);
          expect(Number(high ?? low) * 4).toBeGreaterThanOrEqual(estimate);
        }
      }
    expect(seen.size).toBeGreaterThan(250);
  });

  it("tells an estimate that drifted from good answers by how far it went", () => {
    let drifted = 0;
    for (const round of [0, 1, 2, 3]) {
      const village = createVillage(round);
      const truth = countDry(village);
      for (const asked of samples) {
        const found = asked.filter((house) => village.dry[house]).length;
        for (let estimate = 0; estimate <= HOUSES; estimate++) {
          if (judgeEstimate(village, asked, estimate) !== "drifted") continue;
          drifted++;
          const hint = driftHint(village, asked, estimate);
          expectClearHint(hint, `${round}: ${asked}`);
          expect(hint.explain).toContain(`${found} belum punya air. Di 40 rumah itu berarti ${found * 4}, sedangkan perkiraanmu ${estimate}.`);
          expect(Math.abs(found * 4 - truth)).toBeLessThan(Math.abs(estimate - truth));
        }
      }
    }
    expect(drifted).toBeGreaterThan(100);
  });

  it("points at a street that was asked too much or too little, and does not say how to spread", () => {
    const kinds = new Set<string>();
    for (const round of [0, 1, 2, 3]) {
      const village = createVillage(round);
      const truth = countDry(village);
      for (const asked of samples) {
        const dryAmong = (houses: readonly number[]) => houses.filter((house) => village.dry[house]).length;
        const found = dryAmong(asked);
        if (judgeEstimate(village, asked, found * 4) !== "uneven-sample") continue;
        const { explain, ask } = sampleHint(village, asked);
        expectClearHint({ explain, ask }, `${round}: ${asked}`);
        expect(`${explain} ${ask}`).not.toMatch(/tiap jalan|semua jalan|sama banyak|2 rumah/);
        const street = STREET_NAMES.findIndex((name) => explain.startsWith(`Di ${name}`));
        expect(street).toBeGreaterThanOrEqual(0);
        const here = asked.filter((house) => housesInStreet(street).includes(house));
        const dry = dryAmong(housesInStreet(street));
        expect(dry).toBeGreaterThan(0);
        if (found * 4 > truth) {
          kinds.add("too much");
          expect(here.length).toBeGreaterThan(2);
          expect(explain).toContain(`menanya ${here.length} dari 10 rumah, dan ${dryAmong(here) === here.length ? "semuanya" : `${dryAmong(here)} di antaranya`} belum`);
          expect(dryAmong(here)).toBeGreaterThan(1);
          expect(explain).toContain("terlalu besar");
        } else {
          kinds.add("too little");
          expect(here.length).toBeLessThan(2);
          expect(explain).toContain(`, ${dry === 8 ? "semua" : `${dry} dari 8`} rumah belum punya air.`);
          expect(explain).toContain(here.length === 0 ? "tidak bertanya" : "hanya bertanya ke 1 rumah");
          expect(explain).toContain("terlalu kecil");
        }
      }
    }
    expect(kinds.size).toBe(2);
  });

  it("says after every estimate who was passed over or what does not fit, true to the nagari", () => {
    const by = new Set<string>();
    for (const round of [0, 1, 2, 3]) {
      const village = createVillage(round);
      const truth = countDry(village);
      for (const asked of samples) {
        const said = asked.filter((house) => village.dry[house]).length * 4;
        for (const estimate of [said - 5, said - 4, said, said + 4].filter((one) => one >= 0 && one <= HOUSES)) {
          const verdict = judgeEstimate(village, asked, estimate);
          const reply = replyToEstimate(village, asked, estimate);
          expect(reply.by === undefined).toBe(verdict === "close");
          expect(reply.title.includes(`sebenarnya ${truth} rumah`) || reply.title.includes(`memang ${truth} rumah`)).toBe(verdict !== "ignores-sample");
          if (!reply.by?.startsWith("Warga")) continue;
          by.add(reply.text.includes("ada di jalan kami") ? "too much" : "too little");
          const street = STREET_NAMES.indexOf(reply.by.replace("Warga ", ""));
          const here = asked.filter((house) => streetOf(house) === street);
          if (reply.text.includes("ada di jalan kami")) {
            expect(reply.text.startsWith(`${here.length} dari 10 rumah`)).toBe(true);
          } else {
            const dry = housesInStreet(street).filter((house) => village.dry[house]).length;
            expect(reply.text).toContain(`Di jalan kami ${dry} rumah belum punya air.`);
            expect(reply.text.includes("satu rumah pun")).toBe(here.length === 0);
          }
        }
      }
    }
    expect(by.size).toBe(2);
  });

  it("names the first street that was not walked, or the street of a closed house", () => {
    for (const round of ROUNDS) {
      const village = createCensusVillage(round);
      for (let walked = 1; walked < 2 ** STREETS; walked++) {
        const streets = STREET_NAMES.map((_, street) => street).filter((street) => walked & (1 << street));
        let visits = streets.reduce((state, street) => visit(state, village, street * 8), NO_VISITS);
        for (const again of [null, ...village.closed]) {
          if (again !== null && visits.knocked.includes(again)) visits = visit(visits, village, again);
          if (censusResult(visits, village).housesLeft === 0) continue;
          const hint = censusHint(visits);
          expectClearHint(hint, `${round}: ${streets}`);
          const missed = STREET_NAMES.findIndex((_, street) => !streets.includes(street));
          const closed = village.closed.find((house) => !visits.visited.includes(house))!;
          expect(hint.explain).toMatch(new RegExp(missed >= 0 ? `^${STREET_NAMES[missed]} belum kamu lewati` : `^Di ${STREET_NAMES[streetOf(closed)]} ada rumah bertanda tanya`, "i"));
        }
      }
    }
  });

  it("works out one record or one book, for every set of picked records", () => {
    expectClearHint(HOUSES_HINT, "houses");
    expect(`${HOUSES_HINT.explain} ${HOUSES_HINT.ask}`).not.toMatch(/kantor|loket/i);
    const records = OFFICE_BOOKS.flatMap((book) => book.records.map((record) => ({ ...record, book: book.name })));
    for (let set = 1; set < 2 ** records.length; set++) {
      const taken = records.filter((_, i) => set & (1 << i));
      const picked = taken.map(({ id }) => id);
      if (!recordsProblem(picked)) continue;
      const { explain, ask } = recordsHint(picked);
      const wrong = taken.find(({ service, date, book }) => explain.startsWith(`Di ${book} kamu mengambil ${service} tanggal ${date}.`));
      if (wrong) {
        expect(REQUESTED_RECORD_IDS.includes(wrong.id)).toBe(false);
        expect(explain.includes("Bulannya cocok")).toBe(wrong.date.endsWith("Juni"));
        expect(explain.includes("Jenisnya cocok")).toBe(wrong.service === "Kartu keluarga baru");
      } else {
        expect(picked.every((id) => REQUESTED_RECORD_IDS.includes(id))).toBe(true);
        const open = records.filter(({ id }) => REQUESTED_RECORD_IDS.includes(id) && !picked.includes(id));
        expect(open.some(({ book }) => explain.includes(`Di ${book} masih ada`) && ask.includes(book))).toBe(true);
        expect(open.some(({ date }) => `${explain} ${ask}`.includes(date))).toBe(false);
      }
      if (set % 7 === 0) expectClearHint({ explain, ask }, picked.join());
    }
  });

  it("works out one marked house, or names only the street of a forgotten one", () => {
    const all = Array.from({ length: HOUSES }, (_, house) => house);
    for (const house of all.filter((one) => !UNRECORDED_HOUSES.includes(one))) {
      const { explain, ask } = unrecordedHint([UNRECORDED_HOUSES[0], house]);
      expectClearHint({ explain, ask }, `house ${house + 1}`);
      expect(explain).toMatch(new RegExp(`^Rumah ${house + 1} kamu tandai`));
      expect(explain.includes("tertulis di buku keluhan")).toBe(COMPLAINT_BOOK.includes(house));
      expect(explain.includes("atapnya biru")).toBe(!COMPLAINT_VILLAGE.dry[house]);
    }
    for (let set = 1; set < 2 ** UNRECORDED_HOUSES.length - 1; set++) {
      const marked = UNRECORDED_HOUSES.filter((_, i) => set & (1 << i));
      const hint = unrecordedHint(marked);
      expectClearHint(hint, marked.join());
      const open = UNRECORDED_HOUSES.filter((house) => !marked.includes(house));
      expect(open.some((house) => hint.explain.includes(`Di ${STREET_NAMES[streetOf(house)]} masih ada`))).toBe(true);
      expect(`${hint.explain} ${hint.ask}`).not.toMatch(/\d/);
    }
  });

  it("tells for every request what the chosen method does and which words of the request decide", () => {
    for (const request of REQUESTS)
      for (const pick of METHODS.filter((method) => method !== request.answer)) {
        const { explain, ask } = methodHint(request, pick);
        expectClearHint({ explain, ask }, `${request.id}, ${pick}`);
        expect(explain).toContain(`Untuk ${request.about} kamu memilih ${METHOD_NAMES[pick]}, jadi`);
        expect(explain).not.toContain(METHOD_NAMES[request.answer]);
        expect(explain.includes("tidak tercatat di kantor")).toBe(request.answer === "survei" && pick === "kompromin");
        expect(request.unwritten !== undefined).toBe(request.answer === "survei");
        const end = { sensus: "semuanya harus didatangi.", survei: "sebagian saja sudah cukup.", kompromin: "tinggal dirangkum." };
        expect(explain.endsWith(end[request.answer])).toBe(true);
      }
  });
});
