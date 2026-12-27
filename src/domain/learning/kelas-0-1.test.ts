import { describe, expect, it } from "vitest";
import {
  CABINETS,
  EMPTY_BOARD,
  GUEST_CASES,
  HANDS_FULL,
  HARVEST_CASES,
  NOTHING_GIVEN,
  boardHint,
  boardOf,
  boardProblem,
  cabinetFolders,
  carryFolder,
  correctedRecords,
  fateOf,
  givePaper,
  guestCase,
  guestHint,
  harvestCase,
  leakHint,
  leakLoss,
  tapConsequence,
  tapHint,
  unhelpedGuests,
  type Folder,
  type GivenPapers,
  type NumberTap,
  type Paper,
} from "./kelas-0-1";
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
      // The text about a changed total says that the harvest seems to have failed
      expect(current.correct).toBeLessThan(boardOf(current.records).total / 2);
    }
    expect(boardOf(correctedRecords(HARVEST_CASES[0]))).toEqual({ total: 1164, average: 291 });
  });

  it("accepts only the caller's record out of the six numbers", () => {
    for (const current of HARVEST_CASES) {
      const accepted = taps(current.records).filter((tap) => tapConsequence(current, tap) === null);
      expect(accepted).toEqual([current.caller]);
    }
  });

  it("tells whether the changed average makes the harvest look rich or failed", () => {
    for (const current of HARVEST_CASES) {
      const raised = current.correct > current.records[current.caller];
      expect(tapConsequence(current, "average")?.why).toMatch(raised ? /melimpah/ : /gagal/);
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
  const ids = (folders: readonly Folder[]) => folders.map((folder) => folder.id);
  const raws = (folders: readonly Folder[]) => ids(folders.filter((folder) => folder.kind === "raw"));
  const triples = (all: readonly string[]) =>
    all.flatMap((a, i) => all.slice(i + 1).flatMap((b, j) => all.slice(i + j + 2).map((c) => [a, b, c])));
  const text = (folder: Folder) => [folder.title, ...folder.lines].join(" ");
  const digits = (folder: Folder) => text(folder).replace(/\D/g, "").length;

  it("puts the two folders about the same thing side by side", () => {
    for (const round of ROUNDS) {
      const folders = cabinetFolders(round);
      expect(new Set(ids(folders)).size).toBe(6);
      for (const first of [0, 2, 4]) {
        expect(folders[first].topic).toBe(folders[first + 1].topic);
        expect(folders[first].kind).not.toBe(folders[first + 1].kind);
      }
    }
  });

  it("does not let the first, or the second, folder of every pair pass", () => {
    for (const round of ROUNDS) {
      const all = ids(cabinetFolders(round));
      for (const place of [0, 1]) {
        expect(leakLoss(cabinetFolders(round), all.filter((_, i) => i % 2 === place))).not.toBeNull();
      }
    }
  });

  it("lets only the three raw folders pass, out of 20 ways to carry three", () => {
    for (const round of ROUNDS) {
      const folders = cabinetFolders(round);
      const passing = triples(ids(folders)).filter((carried) => leakLoss(folders, carried) === null);
      expect(triples(ids(folders))).toHaveLength(20);
      expect(passing).toEqual([raws(folders)]);
    }
  });

  it("defeats choosing by length or by the amount of numbers, in both directions", () => {
    for (const round of CABINETS.keys()) {
      const folders = cabinetFolders(round);
      for (const size of [digits, (folder: Folder) => text(folder).length, (folder: Folder) => folder.title.length]) {
        for (const direction of [1, -1]) {
          const order = [...folders].sort((a, b) => direction * (size(a) - size(b)));
          expect(leakLoss(folders, ids(order.slice(0, HANDS_FULL)))).not.toBeNull();
        }
      }
      for (const size of [digits, (folder: Folder) => text(folder).length]) {
        const biggestOfEachPair = CABINETS[round].map((topic) => {
          const [a, b] = folders.filter((folder) => folder.topic === topic);
          return size(a) > size(b) ? a.id : b.id;
        });
        expect(leakLoss(folders, biggestOfEachPair)).not.toBeNull();
      }
    }
  });

  it("puts other folders in other places in the next cabinet", () => {
    for (const round of ROUNDS) {
      const places = (folders: readonly Folder[]) => folders.map((folder) => folder.kind).join();
      expect(places(cabinetFolders(round + 1))).not.toBe(places(cabinetFolders(round)));
      expect(ids(cabinetFolders(round + 1)).some((id) => ids(cabinetFolders(round)).includes(id))).toBe(false);
    }
  });

  it("names a folder that was really lost, and says that its result is left only when it is", () => {
    for (const round of CABINETS.keys()) {
      const folders = cabinetFolders(round);
      for (const carried of triples(ids(folders))) {
        const loss = leakLoss(folders, carried);
        if (!loss) continue;
        expect(fateOf(loss.folder, carried)).toBe("lost");
        expect(loss.folder.kind).toBe("raw");
        expect(/masih ada/.test(loss.why)).toBe(carried.includes(`${loss.folder.topic.id}-result`));
      }
    }
  });

  it("tells in the hint what was carried and what is wet, for every way to lose something", () => {
    for (const round of CABINETS.keys()) {
      const folders = cabinetFolders(round);
      const titles = (kept: (folder: Folder) => boolean) => folders.filter(kept).map((folder) => folder.title);
      for (const carried of triples(ids(folders))) {
        const loss = leakLoss(folders, carried);
        if (!loss) continue;
        const { explain, ask } = leakHint(folders, carried, loss.folder);
        expectClearHint({ explain, ask }, carried.join());
        expect(ask).toContain(loss.folder.title);
        const [, brought] = /^Kamu membawa (.*?)(?:, sedangkan| sekaligus)/.exec(explain)!;
        for (const title of brought.split(" dan ").filter((one) => titles(() => true).includes(one))) {
          expect(titles((folder) => carried.includes(folder.id))).toContain(title);
        }
        expect(titles((folder) => !carried.includes(folder.id))).toContain(loss.folder.title);
      }
    }
  });

  it("can make a wet result again from its records, but not the other way round", () => {
    const folders = cabinetFolders(0);
    const find = (id: string) => folders.find((folder) => folder.id === id)!;
    expect(fateOf(find("jalan-result"), ["jalan-raw"])).toBe("remade");
    expect(fateOf(find("jalan-raw"), ["jalan-result"])).toBe("lost");
    expect(fateOf(find("jalan-result"), ["usaha-raw"])).toBe("lost");
  });

  it("holds three folders, and a folder can be put back", () => {
    const full = ["a", "b", "c", "d"].reduce<readonly string[]>(carryFolder, []);
    expect(full).toEqual(["a", "b", "c"]);
    expect(carryFolder(full, "b")).toEqual(["a", "c"]);
  });
});
