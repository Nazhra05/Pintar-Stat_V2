import { describe, expect, it } from "vitest";
import {
  CABINETS,
  EMPTY_BOARD,
  GUEST_CASES,
  HARVEST_CASES,
  NOTHING_GIVEN,
  boardHint,
  boardOf,
  boardProblem,
  boardStory,
  cabinetPairs,
  carryDoc,
  correctedRecords,
  fateOf,
  givePaper,
  guestCase,
  guestHint,
  guestStory,
  guestTask,
  harvestCase,
  harvestStory,
  leakHint,
  leakLoss,
  leakStory,
  remadeStatistics,
  tapHint,
  tapProblem,
  unhelpedGuests,
  type Doc,
  type GivenPapers,
  type NumberTap,
  type Paper,
} from "./kelas-0-1";
import { captionOf } from "./caption";
import { expectClearHint } from "./hint-rules";

const PAPERS: readonly Paper[] = ["list", "recap"];
const ROUNDS = Array.from({ length: 12 }, (_, i) => i);

describe("two guests, two papers", () => {
  const passes = (round: number, given: GivenPapers) => unhelpedGuests(guestCase(round), given).length === 0;

  it("has a recap that adds up to the list, with one kecamatan that received the most", () => {
    for (const current of GUEST_CASES) {
      const counts = current.recap.map((row) => row.count);
      expect(counts.reduce((a, b) => a + b)).toBe(current.total);
      expect(counts.filter((count) => count === Math.max(...counts))).toHaveLength(1);
      const places = current.recap.map((row) => row.place);
      for (const row of current.rows) expect(places).toContain(row.address.split(", ")[1]);
    }
  });

  it("lets exactly one of the four ways to hand out the papers pass", () => {
    for (const round of GUEST_CASES.keys()) {
      const passing = PAPERS.flatMap((a) => PAPERS.map((b): GivenPapers => [a, b])).filter((given) => passes(round, given));
      expect(passing).toEqual([guestCase(round).guests.map((guest) => guest.needs)]);
    }
  });

  it("does not let the answer of one try pass the next", () => {
    for (const round of ROUNDS) {
      const [first, second] = guestCase(round).guests;
      expect(passes(round + 1, [first.needs, second.needs])).toBe(false);
    }
  });

  it("defeats rules of thumb: the recap for everybody, or the list for whoever goes out", () => {
    const goingOut: readonly string[] = ["courier", "driver", "storekeeper"];
    const wins = (rule: (goesOut: boolean) => Paper) =>
      GUEST_CASES.filter((current) => current.guests.every((guest) => rule(goingOut.includes(guest.look)) === guest.needs)).length;
    expect(wins(() => "recap")).toBe(1);
    expect(wins(() => "list")).toBe(1);
    expect(wins((goesOut) => (goesOut ? "list" : "recap"))).toBe(1);
  });

  it("gives one paper per guest, and the same paper may go to both", () => {
    const first = givePaper(NOTHING_GIVEN, 0, "list");
    expect(first).toEqual(["list", null]);
    expect(givePaper(first, 1, "list")).toEqual(["list", "list"]);
    expect(givePaper(first, 0, "recap")).toEqual(["recap", null]);
  });
});

describe("what is told before the work", () => {
  const plain = (says: readonly string[]) => says.flatMap(captionOf).map((word) => word.text).join(" ");

  it("says who comes for what data, in every case, and the task names the same two", () => {
    for (const round of GUEST_CASES.keys()) {
      const { goods, total, receiver, guests } = guestCase(round);
      const story = plain(guestStory(round));
      expect(story).toContain(`${goods} ${round === 0 ? "gratis " : ""}untuk ${total} ${receiver}`);
      for (const { who } of guests) {
        expect(story.toLowerCase()).toContain(who.toLowerCase());
        expect(guestTask(guestCase(round))).toContain(who.toLowerCase());
      }
    }
  });

  it("says who calls, what they harvested and what was written down", () => {
    for (const round of HARVEST_CASES.keys()) {
      const { crop, farmers, caller, correct, records } = harvestCase(round);
      const story = plain(harvestStory(round));
      expect(story).toContain(`panen ${crop}`);
      expect(story).toContain(`${farmers[caller]} menelepon. Panennya ${correct} kg, tetapi tercatat ${records[caller]} kg.`);
    }
  });

  it("brings in two things in the picture of every beat, and is over within ten seconds", () => {
    const beats = ROUNDS.flatMap((round) => [guestStory(round), harvestStory(round), boardStory(harvestCase(round)), leakStory(round)].flat());
    for (const beat of new Set(beats)) {
      const words = captionOf(beat);
      expect(words.reduce((sum, word) => sum + word.pause, 0), beat).toBeLessThan(10_000);
      expect(words.filter((word) => word.cue).length, beat).toBe(/menelepon/.test(beat) ? 1 : 2);
    }
  });
});

describe("the hint about the two guests", () => {
  it("names who was not helped, the paper they got, and what is on the other one", () => {
    for (const current of GUEST_CASES) {
      for (const guest of current.guests) {
        const hint = guestHint(current, guest);
        expectClearHint(hint, `${current.goods}, ${guest.who}`);
        expect(hint.explain).toContain(`${guest.who} mencari ${guest.seeks}, tetapi yang dibawanya ${guest.needs === "list" ? "rekap" : "daftar"}.`);
        if (guest.needs === "recap") expect(hint.explain).toContain(`${current.total} baris`);
      }
    }
  });
});

describe("correct the record, then the board", () => {
  const taps = (records: readonly number[]): readonly NumberTap[] => [...records.keys(), "total", "average"];

  it("shows the old record of the caller twice: in the records and as the average", () => {
    for (const current of HARVEST_CASES) {
      const { total, average } = boardOf(current.records);
      const old = current.records[current.caller];
      expect(average).toBe(old);
      expect([...current.records, total, average].filter((number) => number === old)).toHaveLength(2);
    }
  });

  it("swapped two digits of the record; the new average is a whole number", () => {
    for (const current of HARVEST_CASES) {
      const after = boardOf(correctedRecords(current));
      expect(Number.isInteger(after.average)).toBe(true);
      const digits = (number: number) => [...String(number)].sort().join("");
      expect(digits(current.correct)).toBe(digits(current.records[current.caller]));
    }
    expect(boardOf(correctedRecords(HARVEST_CASES[0]))).toEqual({ total: 1164, average: 291 });
  });

  it("accepts only the caller's record out of the six numbers", () => {
    for (const current of HARVEST_CASES) {
      const accepted = taps(current.records).filter((tap) => tapProblem(current, tap) === null);
      expect(accepted).toEqual([current.caller]);
    }
  });

  it("lets the one whose number went wrong say it, with their own harvest", () => {
    for (const current of HARVEST_CASES) {
      for (const [i, farmer] of current.farmers.entries()) {
        if (i === current.caller) continue;
        expect(tapProblem(current, i)).toMatchObject({ farmer, says: expect.stringContaining(`Panen saya ${current.records[i]} kg`) });
      }
      for (const tap of ["total", "average"] as const) {
        expect(tapProblem(current, tap)).toMatchObject({
          farmer: current.farmers[current.caller],
          says: expect.stringContaining(`${current.correct} kg itu panen saya sendiri.`),
        });
      }
    }
  });

  it("moves the right number to another place in the next case", () => {
    for (const round of ROUNDS) expect(harvestCase(round + 1).caller).not.toBe(harvestCase(round).caller);
  });

  it("accepts only the new total with the new average", () => {
    for (const current of HARVEST_CASES) {
      const before = boardOf(current.records);
      const after = boardOf(correctedRecords(current));
      const right = { total: String(after.total), average: String(after.average) };
      expect(boardProblem(current, right)).toBeNull();
      expect(boardProblem(current, EMPTY_BOARD)?.which).toBe("total");
      for (const total of [before.total, current.correct, after.total + 1]) {
        expect(boardProblem(current, { ...right, total: String(total) })?.which).toBe("total");
      }
      for (const average of [before.average, current.correct, after.average + 1]) {
        expect(boardProblem(current, { ...right, average: String(average) })?.which).toBe("average");
      }
    }
  });

  it("tells in the hint what was changed and which record it should have been", () => {
    for (const current of HARVEST_CASES) {
      const caller = current.farmers[current.caller];
      for (const tap of taps(current.records).filter((one) => one !== current.caller)) {
        const hint = tapHint(current, tap);
        expectClearHint(hint, `${current.crop}, ${tap}`);
        const changed = { total: "Total di papan", average: "Rata-rata di papan" }[String(tap)] ?? `catatan ${current.farmers[Number(tap)]}`;
        expect(hint.explain).toContain(`yang kamu ganti ${changed}.`);
        expect(hint.explain).toContain(`catatan ${caller} di buku, ${current.records[current.caller]} kg.`);
      }
    }
  });

  it("leaves to the learner what is still to be worked out", () => {
    for (const current of HARVEST_CASES) {
      const { total, average } = boardOf(correctedRecords(current));
      const [ofTotal, ofAverage] = (["total", "average"] as const).map((which) => boardHint(current, which));
      expectClearHint(ofTotal, current.crop);
      expectClearHint(ofAverage, current.crop);
      expect(ofTotal.explain).toContain(`dari ${current.records[current.caller]} menjadi ${current.correct} kg`);
      expect(`${ofTotal.explain} ${ofTotal.ask}`).not.toMatch(new RegExp(`\\b(${total}|${average})\\b`));
      expect(`${ofAverage.explain} ${ofAverage.ask}`).not.toMatch(new RegExp(`\\b${average}\\b`));
    }
  });

  it("says what a wrong average would add up to", () => {
    const problem = boardProblem(HARVEST_CASES[0], { total: "1164", average: "246" });
    expect(problem?.why).toBe("Kalau 4 orang masing-masing mendapat 246 kg, totalnya 984 kg, bukan 1164.");
  });
});

describe("the leaking roof", () => {
  const raws = (round: number) => cabinetPairs(round).map((pair) => pair.find((doc) => doc.kind === "raw")!);
  const ids = (docs: readonly Doc[]) => docs.map((doc) => doc.id);
  /** The eight ways to take one out of each pair. */
  const ways = (round: number) =>
    Array.from({ length: 8 }, (_, way) => cabinetPairs(round).map((pair, i) => pair[(way >> i) & 1]));

  it("puts the records and the statistic about the same thing in one pair", () => {
    for (const round of ROUNDS) {
      const pairs = cabinetPairs(round);
      expect(pairs).toHaveLength(3);
      for (const [first, second] of pairs) {
        expect(first.topic).toBe(second.topic);
        expect(first.kind).not.toBe(second.kind);
      }
    }
  });

  it("lets only the three records pass, out of the eight ways to choose", () => {
    for (const round of ROUNDS) {
      const passing = ways(round).filter((docs) => leakLoss(cabinetPairs(round), ids(docs)) === null);
      expect(passing.map(ids)).toEqual([ids(raws(round))]);
    }
  });

  it("carries one of a pair at most: the other one goes back", () => {
    const [[first, second], [other]] = cabinetPairs(0);
    const one = carryDoc(carryDoc([], other), first);
    expect(one).toEqual([other.id, first.id]);
    expect(carryDoc(one, second)).toEqual([other.id, second.id]);
    expect(carryDoc(one, first)).toEqual([other.id]);
  });

  it("does not let the first, or the second, document of every pair pass", () => {
    for (const round of ROUNDS) {
      for (const place of [0, 1]) {
        expect(leakLoss(cabinetPairs(round), ids(cabinetPairs(round).map((pair) => pair[place])))).not.toBeNull();
      }
    }
  });

  it("defeats choosing by the length of the title or by the amount of rows or numbers", () => {
    const text = (doc: Doc) => doc.rows.flat().join(" ");
    const sizes = [(doc: Doc) => doc.title.length, (doc: Doc) => doc.rows.length, (doc: Doc) => text(doc).replace(/\D/g, "").length];
    for (const round of CABINETS.keys()) {
      for (const size of sizes) {
        for (const direction of [1, -1]) {
          const chosen = cabinetPairs(round).map(([a, b]) => (direction * (size(a) - size(b)) > 0 ? a : b));
          expect(leakLoss(cabinetPairs(round), ids(chosen)), `${round} ${chosen.map((doc) => doc.title)}`).not.toBeNull();
        }
      }
    }
  });

  it("shows records and statistics in three different forms each, and names those of the statistics", () => {
    for (const round of CABINETS.keys()) {
      expect(new Set(CABINETS[round].map(({ raw }) => raw.form)).size).toBe(3);
      expect(new Set(CABINETS[round].map(({ result }) => result.form)).size).toBe(3);
    }
    const { say, docs } = remadeStatistics(0);
    expect(say).toContain("^satu angka, ^grafik batang, dan ^tabel.");
    expect(docs.map((doc) => doc.form)).toEqual(["number", "bars", "table"]);
  });

  it("puts other documents in other places in the next cabinet", () => {
    const places = (round: number) => cabinetPairs(round).map(([first]) => first.kind).join();
    const all = (round: number) => ids(cabinetPairs(round).flat());
    for (const round of ROUNDS) {
      expect(places(round + 1)).not.toBe(places(round));
      expect(all(round + 1).some((id) => all(round).includes(id))).toBe(false);
    }
  });

  it("tells about records that were really lost, and works that out in the hint", () => {
    for (const round of CABINETS.keys()) {
      for (const docs of ways(round)) {
        const carried = ids(docs);
        const loss = leakLoss(cabinetPairs(round), carried);
        if (!loss) continue;
        expect(fateOf(loss.raw, carried)).toBe("lost");
        expect(loss.pair).toContainEqual(loss.raw);
        expect(loss.why).toContain(loss.raw.topic.nobodyKnows);
        const hint = leakHint(loss.raw);
        expectClearHint(hint, carried.join());
        expect(hint.explain).toContain(`${loss.raw.title} basah`);
        expect(carried).toContain(`${loss.raw.topic.id}-result`);
      }
    }
  });

  it("can make a wet statistic again from its records, but not the other way round", () => {
    const find = (id: string) => cabinetPairs(0).flat().find((doc) => doc.id === id)!;
    expect(fateOf(find("jalan-result"), ["jalan-raw"])).toBe("remade");
    expect(fateOf(find("jalan-raw"), ["jalan-result"])).toBe("lost");
    expect(fateOf(find("jalan-result"), ["usaha-raw"])).toBe("lost");
  });
});
