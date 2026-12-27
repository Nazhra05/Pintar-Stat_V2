import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  DIRECTIONS,
  DONOR_COLUMNS,
  EMPTY_CHANGE,
  MEMO_ROOM,
  SENTENCES,
  canReport,
  changeWords,
  dogChange,
  donorFigure,
  donorHint,
  donorResult,
  donorsMissed,
  marketHint,
  marketOf,
  marketOutcome,
  memoCaseOf,
  memoHint,
  memoOutcome,
  notebooksOf,
  officerCount,
  rabiesCaseOf,
  rabiesHint,
  rabiesOutcome,
  registerOf,
  sentencesOf,
  sketchRows,
  temporaryMarket,
  toiletAt,
  type Change,
  type SentenceId,
  type SpotLook,
} from "./kelas-5-1";

/** More than one time around every list of cases. */
const ROUNDS = Array.from({ length: 9 }, (_, round) => round);
const TEN = Array.from({ length: 10 }, (_, i) => i);
const subsets = <T>(items: readonly T[]): T[][] =>
  Array.from({ length: 2 ** items.length }, (_, bits) => items.filter((_, i) => (bits >> i) & 1));

describe("the market moves", () => {
  /** One number for every seller: for a seller with two spots either the first or the last one. */
  const thoughtful = (round: number, pick: "first" | "last") => {
    const names = marketOf(round).map(({ seller }) => seller);
    return TEN.filter((i) => names[i] !== null && i === (pick === "first" ? names.indexOf(names[i]) : names.lastIndexOf(names[i])));
  };
  const looking = (round: number, looks: readonly SpotLook[]) => TEN.filter((i) => looks.includes(marketOf(round)[i].look));

  it("starts with the case of the card", () => {
    expect(marketOf(0).map(({ look }) => look).sort()).toEqual(
      ["cart", "kiosk", "kiosk", "kiosk", "mat", "mat", "porter", "storage", "table", "table"]
    );
    const outcome = marketOutcome(marketOf(0), looking(0, ["kiosk", "storage", "table"]));
    expect(outcome?.label).toBe("Tiga penjual berdiri kehujanan di luar.");
    expect(outcome?.why).toContain("Bu Erna, Mas Budi, dan Nek Ijah tidak ada di daftarmu.");
    expect(outcome?.why).toContain("Kardus gudang dapat tempat sendiri.");
    expect(outcome?.why).toContain("Pak Jon dapat dua");
  });

  it("passes in 2 of the 1024 ways only: either spot of the seller who has two", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const passed = subsets(TEN).filter((tagged) => marketOutcome(marketOf(round), tagged) === null);
      expect(passed).toHaveLength(2);
      expect(passed).toEqual(expect.arrayContaining([thoughtful(round, "first"), thoughtful(round, "last")]));
    }
  });

  it("fails for whoever goes by the looks, for everybody, and for the numbers of the round before", () => {
    for (const round of ROUNDS) {
      const ways = [looking(round, ["kiosk"]), looking(round, ["kiosk", "table"]), looking(round, ["kiosk", "storage", "closed", "table"]), TEN];
      for (const tagged of ways) expect(marketOutcome(marketOf(round), tagged)).not.toBeNull();
      for (const pick of ["first", "last"] as const) {
        expect(marketOutcome(marketOf(round + 1), thoughtful(round, pick))).not.toBeNull();
      }
    }
  });

  it("tells exactly who is outside and which stall is not used, for every way", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const market = marketOf(round);
      const sellers = new Set(market.flatMap(({ seller }) => seller ?? []));
      for (const tagged of subsets(TEN)) {
        const { stalls, outside } = temporaryMarket(market, tagged);
        expect(stalls).toHaveLength(tagged.length);
        expect(stalls.filter(({ use }) => use === "seller").length + outside.length).toBe(sellers.size);
        const outcome = marketOutcome(market, tagged);
        if (!outcome) continue;
        expect(outcome.label.includes("kehujanan")).toBe(outside.length > 0);
        expect(outcome.why.includes("dapat dua")).toBe(stalls.some(({ use }) => use === "empty"));
        TEN.filter((i) => market[i].seller === null).forEach((i) => {
          expect(outcome.why.includes(market[i].wasted ?? "?")).toBe(tagged.includes(i));
        });
        expect(`${outcome.label} ${outcome.why}`).not.toMatch(/undefined|null/);
      }
    }
  });
});

describe("a memo for two officers", () => {
  const memosOf = (round: number) => subsets(sentencesOf(round)).filter((memo) => memo.length <= MEMO_ROOM);
  const count = (round: number, memo: readonly SentenceId[]) =>
    (["rudi", "sari"] as const).map((officer) => officerCount(memoCaseOf(round), memo, officer));

  it("starts with the case of the card", () => {
    expect(count(0, [])).toEqual([11, 4]);
    expect(count(0, ["careful", "again"])).toEqual([11, 4]);
    expect(count(0, ["mat", "closed", "helper"])).toEqual([8, 10]);
    expect(memoOutcome(memoCaseOf(0), ["careful"])?.label).toBe("Toiletnya dibangun di Sangir.");
    expect(memoOutcome(memoCaseOf(0), ["mat", "closed"])?.why).toContain("Rudi menghitung pembantu, Sari tidak.");
  });

  it("offers seven sentences, of which one set of three out of 35 is right", () => {
    for (const round of ROUNDS) {
      expect([...sentencesOf(round)].sort()).toEqual(Object.keys(SENTENCES).sort());
      const full = memosOf(round).filter((memo) => memo.length === MEMO_ROOM);
      expect(full).toHaveLength(35);
      const passed = memosOf(round).filter((memo) => memoOutcome(memoCaseOf(round), memo) === null);
      expect(passed.map((memo) => [...memo].sort())).toEqual([[...memoCaseOf(round).groups].sort()]);
      expect(memoOutcome(memoCaseOf(round), sentencesOf(round).slice(0, MEMO_ROOM))).not.toBeNull();
    }
  });

  it("builds the toilet in the wrong market as soon as one needed sentence is missing", () => {
    for (const round of ROUNDS) {
      const current = memoCaseOf(round);
      for (const memo of memosOf(round)) {
        const [rudi, sari] = count(round, memo);
        if (current.groups.every((kind) => memo.includes(kind))) expect(sari).toBeGreaterThan(rudi);
        else expect(rudi, `round ${round}: ${memo}`).toBeGreaterThan(sari);
        expect(toiletAt(current, memo)).toBe(rudi > sari ? "rudi" : "sari");
      }
    }
  });

  it("says the truth about every missing group: Rudi counted them and Sari did not", () => {
    for (const round of ROUNDS) {
      const current = memoCaseOf(round);
      for (const memo of memosOf(round)) {
        const [rudi, sari] = (["rudi", "sari"] as const).map((officer) => sketchRows(current, memo, officer));
        rudi.forEach(({ kind, size, counted }, i) => {
          expect(Math.min(size, sari[i].size)).toBeGreaterThan(0);
          const silent = kind !== "open" && !memo.includes(kind);
          expect(counted !== sari[i].counted).toBe(silent);
        });
      }
    }
  });

  it("does not accept the memo of the round before", () => {
    for (const round of ROUNDS) expect(memoOutcome(memoCaseOf(round + 1), memoCaseOf(round).groups)).not.toBeNull();
  });
});

describe("two years of rabies vaccinations", () => {
  const report = (change: number): Change => ({
    direction: change > 0 ? "up" : change < 0 ? "down" : "same",
    amount: change === 0 ? "" : String(Math.abs(change)),
  });

  it("starts with the case of the card", () => {
    const card = rabiesCaseOf(0);
    expect(notebooksOf(card).map(({ animals }) => animals.length)).toEqual([9, 14]);
    expect(changeWords(dogChange(card))).toBe("Turun 1 ekor");
    expect(rabiesOutcome(card, report(-1))).toBeNull();
    const careless = rabiesOutcome(card, report(5));
    expect(careless?.label).toBe("Petugas vaksinnya dikurangi.");
    expect(careless?.why).toContain("Dari 14 ekor tahun ini, 6 kucing.");
  });

  it("can be worked out from the two notebooks alone, and in no careless way", () => {
    for (const round of ROUNDS) {
      const current = rabiesCaseOf(round);
      const [last, now] = notebooksOf(current).map(({ animals }) => animals);
      const dogs = (animals: readonly string[]) => animals.filter((animal) => animal === "dog").length;
      const cats = now.length - dogs(now);
      expect(last).not.toContain("cat");
      expect(rabiesOutcome(current, report(dogs(now) - last.length))).toBeNull();
      for (const guess of [now.length - last.length, last.length - now.length, cats, -cats, now.length, dogs(now), dogs(now) - cats]) {
        expect(rabiesOutcome(current, report(guess)), `round ${round}: ${guess}`).not.toBeNull();
      }
      // Whoever subtracts the totals always reports more
      expect(now.length).toBeGreaterThan(last.length);
      expect(rabiesOutcome(rabiesCaseOf(round + 1), report(dogChange(current)))).not.toBeNull();
    }
  });

  it("blames the cats only on those who counted them", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = rabiesCaseOf(round);
      const naive = current.dogs + current.cats - current.lastDogs;
      for (let change = -15; change <= 15; change++) {
        const outcome = rabiesOutcome(current, report(change));
        expect(outcome === null).toBe(change === dogChange(current));
        expect(outcome?.why.includes("kucing") ?? false).toBe(change === naive);
      }
    }
  });

  it("waits for a direction, and for an amount unless it stayed the same", () => {
    expect(canReport(EMPTY_CHANGE)).toBe(false);
    expect(canReport({ direction: null, amount: "5" })).toBe(false);
    expect(DIRECTIONS.map((direction) => canReport({ direction, amount: "" }))).toEqual([false, false, true]);
    expect(canReport({ direction: "down", amount: "1" })).toBe(true);
  });
});

describe("three columns from one register", () => {
  const right = (round: number) => DONOR_COLUMNS.map((column) => donorFigure(registerOf(round), column));
  const missed = (round: number, answers: readonly number[]) =>
    donorsMissed(DONOR_COLUMNS.map((column, i) => donorResult(registerOf(round), column, String(answers[i]))));

  it("starts with the case of the card", () => {
    const register = registerOf(0);
    expect(right(0)).toEqual([7, 5, 2]);
    expect(register.filter(({ taken }) => !taken)).toHaveLength(3);
    expect(register.filter(({ firstTime }) => firstTime)).toHaveLength(3);
    expect(missed(0, [10, 10, 10])).toBe("Tiga angka membuat repot.");
    expect(donorResult(register, "bags", "10").label).toBe(
      "Rumah sakit menunggu 10 kantong, yang datang 7. Operasi Pak Syaf ditunda sampai besok."
    );
  });

  it("passes with the three right figures, never with one figure for all or those of the round before", () => {
    for (const round of ROUNDS) {
      expect(missed(round, right(round))).toBeNull();
      for (let figure = 0; figure <= 10; figure++) expect(missed(round, [figure, figure, figure])).not.toBeNull();
      expect(missed(round + 1, right(round))).not.toBeNull();
    }
  });

  it("fails in each column for whoever counts without its definition", () => {
    for (const round of ROUNDS) {
      const register = registerOf(round);
      const names = new Set(register.map(({ name }) => name)).size;
      const marks = register.filter(({ firstTime }) => firstTime).length;
      const [bags, donors, fresh] = right(round);
      expect(register).toHaveLength(10);
      expect([register.length, names]).not.toContain(bags);
      expect([register.length, names, bags]).not.toContain(donors);
      expect([register.length, marks]).not.toContain(fresh);
    }
  });

  it("has registers in which nobody comes for the first time twice, or after being there already", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const names = registerOf(round).map(({ name }) => name);
      registerOf(round).forEach(({ name, firstTime }, i) => {
        if (firstTime) expect(names.indexOf(name)).toBe(i);
        // The reasons say "datang dua kali", and that who was refused is not a donor
        const visits = registerOf(round).filter((row) => row.name === name);
        expect(visits.length).toBeLessThanOrEqual(2);
        expect(new Set(visits.map(({ taken }) => taken)).size).toBe(1);
      });
    }
  });

  it("tells for too many and too few what comes of it, with the right figure beside theirs", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      for (const column of DONOR_COLUMNS) {
        const real = donorFigure(registerOf(round), column);
        const [few, exact, many] = [real - 1, real, real + 1].map((answer) => donorResult(registerOf(round), column, String(answer)));
        expect([few.right, exact.right, many.right]).toEqual([false, true, false]);
        expect(few.label).not.toBe(many.label);
        expect([few.real, few.yours]).toEqual([real, real - 1]);
        expect(few.why).toMatch(/^\S/);
        expect(exact.why).toBeUndefined();
      }
    }
  });
});

describe("the hint about the own mistake", () => {
  it("market: names whom the result card names first, and how they could be recognised", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const market = marketOf(round);
      for (const tagged of subsets(TEN)) {
        const hint = marketHint(market, tagged);
        const outcome = marketOutcome(market, tagged);
        expect(hint === null, `${round}, ${tagged}`).toBe(outcome === null);
        if (!hint || !outcome) continue;
        expectClearHint(hint, `${round}, ${tagged}`);
        const missed = market.find(({ seller }) => seller !== null && !tagged.some((i) => market[i].seller === seller));
        if (missed) {
          expect(hint.explain).toMatch(new RegExp(`^${missed.seller} tidak dapat nomor`));
          expect(hint.explain.includes("tutup")).toBe(missed.look === "closed");
          continue;
        }
        const named = market.find(({ seller }) => seller !== null && hint.explain.startsWith(seller));
        if (named) expect(tagged.filter((i) => market[i].seller === named.seller)).toHaveLength(2);
        else {
          const looks = tagged.filter((i) => market[i].seller === null).map((i) => market[i].look);
          const said = hint.explain.includes("menyimpan") ? "storage" : hint.explain.includes("karung") ? "porter" : "singer";
          expect(looks).toContain(said);
        }
      }
    }
  });

  it("memo: takes a group that is missing, with its size in both markets", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = memoCaseOf(round);
      const memos = subsets(sentencesOf(round)).filter((memo) => memo.length <= MEMO_ROOM);
      for (const memo of memos.flatMap((one) => [one, one.toReversed()])) {
        const hint = memoHint(current, memo);
        expect(hint === null, `${round}, ${memo}`).toBe(memoOutcome(current, memo) === null);
        if (!hint) continue;
        expectClearHint(hint, `${round}, ${memo}`);
        const missing = current.groups.find((kind) => !memo.includes(kind))!;
        const [rudi, sari] = (["rudi", "sari"] as const).map((officer) => ({
          place: current.markets[officer].place,
          size: sketchRows(current, memo, officer).find(({ kind }) => kind === missing)!.size,
        }));
        expect(hint.explain).toContain(`menghitung ${rudi.size} orang di ${rudi.place}, sedangkan Sari melewatkan ${sari.size} orang di ${sari.place}.`);
        // The words of the result card for the same people
        expect(memoOutcome(current, memo)!.why).toContain(hint.explain.match(/tidak menyebut (.+?)\./)![1]);
        const spent = memo.filter((id) => !(current.groups as readonly string[]).includes(id));
        expect(hint.explain.includes("tiap petugas memutuskan sendiri")).toBe(spent.length === 0);
        if (hint.explain.includes("Kalimat “")) expect(memo.some((id) => hint.explain.includes(SENTENCES[id].slice(0, -1)))).toBe(true);
        if (hint.explain.includes("Kalimatmu")) expect(spent.some((id) => id !== "careful" && id !== "again")).toBe(true);
      }
    }
  });

  it("rabies: compares the dogs, whatever was reported", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = rabiesCaseOf(round);
      const { lastDogs, dogs, cats } = current;
      for (const direction of DIRECTIONS) {
        for (let amount = 0; amount <= 30; amount++) {
          const change: Change = { direction, amount: String(amount) };
          if (rabiesOutcome(current, change) === null) continue;
          const hint = rabiesHint(current, change);
          const where = `${round}, ${direction} ${amount}`;
          expectClearHint(hint, where);
          expect(hint.explain).toContain(`${lastDogs} tahun lalu dan ${dogs} tahun ini, jadi ${changeWords(dogs - lastDogs).toLowerCase()}.`);
          const reported = direction === "same" ? 0 : direction === "up" ? amount : -amount;
          expect(hint.explain.includes("sampul"), where).toBe(reported === dogs + cats - lastDogs);
          expect(hint.explain.includes("terbalik"), where).toBe(reported === lastDogs - dogs);
        }
      }
    }
  });

  it("donors: works the first wrong column out, with the names in the register", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const register = registerOf(round);
      for (const column of DONOR_COLUMNS) {
        const real = donorFigure(register, column);
        for (let answer = 0; answer <= 14; answer++) {
          if (answer === real) continue;
          const hint = donorHint(register, donorResult(register, column, String(answer)));
          expectClearHint(hint, `${round}, ${column} ${answer}`);
          expect(hint.explain).toContain(`Kamu menulis ${answer} untuk`);
          expect(hint.explain).toMatch(new RegExp(` ${real}\\.$`));
          const named = register.filter(({ name }) => hint.explain.includes(name.split(" ")[0]));
          if (column === "bags") expect(named).toEqual([]);
          if (column === "fresh") expect(new Set(named.map(({ name }) => name))).toEqual(new Set(register.filter(({ firstTime }) => firstTime).map(({ name }) => name)));
          if (column === "donors") {
            for (const { name } of named) expect(register.filter((row) => row.taken && row.name === name)).toHaveLength(2);
            expect(donorFigure(register, "bags") - named.length / 2).toBe(real);
          }
        }
      }
    }
  });
});
