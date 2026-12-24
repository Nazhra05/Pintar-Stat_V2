import { describe, expect, it } from "vitest";
import {
  MARKET_OPENS_AT,
  NO_ANSWERS,
  averagePercent,
  canSend,
  canSendAll,
  doseCaseOf,
  doseOutcome,
  lastCaseOf,
  lastResults,
  marketCaseOf,
  marketOpens,
  marketOutcome,
  officerGoesTo,
  percentOf,
  returnCaseOf,
  returnOutcome,
  sumOf,
  waitingAt,
  type Answers,
  type Herd,
} from "./kelas-2-2";

const ROUNDS = Array.from({ length: 24 }, (_, round) => round);
const typedAs = (value: number) => String(value).replace(".", ",");
const ownPercents = (herds: readonly Herd[]) => herds.map((one) => typedAs(percentOf(one)));
const whole = (value: number) => Math.abs(value - Math.round(value)) < 1e-9;
/** The place with the lowest value. */
const least = (herds: readonly Herd[], value: (one: Herd) => number) =>
  herds.reduce((low, one, i) => (value(one) < value(herds[low]) ? i : low), 0);

describe("the cases", () => {
  it.each([
    ["doses", doseCaseOf],
    ["return", returnCaseOf],
    ["market", marketCaseOf],
    ["last", lastCaseOf],
  ] as const)("%s: whole percentages of whole animals, another case every time", (_, caseOf) => {
    for (const round of ROUNDS) {
      const herds: readonly Herd[] = caseOf(round);
      for (const one of herds) {
        expect(one.part).toBeGreaterThan(0);
        expect(one.part).toBeLessThan(one.cattle);
        expect(whole(percentOf(one)), `${round} ${one.name}`).toBe(true);
      }
      expect(new Set(herds.map(({ name }) => name)).size).toBe(herds.length);
      expect(caseOf(round + 1)).not.toEqual(herds);
    }
  });
});

describe("doses", () => {
  const dosesIn = (round: number) => sumOf(doseCaseOf(round)).part;

  it("is the case of the card", () => {
    expect(dosesIn(0)).toBe(22);
    expect(doseCaseOf(0).map(percentOf)).toEqual([50, 10]);
  });

  it("lets exactly one division pass, in every case, and never the one of the round before", () => {
    for (const round of ROUNDS) {
      const places = doseCaseOf(round);
      const passing = Array.from({ length: dosesIn(round) + 1 }, (_, i) => i).filter((i) => doseOutcome(places, i) === null);
      expect(passing).toEqual([places[0].part]);
      expect(doseOutcome(doseCaseOf(round + 1), places[0].part)).not.toBeNull();
    }
  });

  it("does not pass when halved, or when divided by percentage in either direction", () => {
    for (const round of ROUNDS) {
      const places = doseCaseOf(round);
      const doses = dosesIn(round);
      const share = percentOf(places[0]) / (percentOf(places[0]) + percentOf(places[1]));
      for (const first of [doses / 2, doses * share, doses * (1 - share)]) {
        for (const given of [Math.floor(first), Math.ceil(first)]) {
          expect(doseOutcome(places, given), `${round} ${given}`).not.toBeNull();
        }
      }
      // The high percentage belongs to the few animals
      const high = percentOf(places[0]) > percentOf(places[1]) ? 0 : 1;
      expect(places[high].part * 2).toBeLessThan(places[1 - high].part);
    }
  });

  it("fits on the tray", () => {
    for (const round of ROUNDS) expect(dosesIn(round)).toBeLessThanOrEqual(24);
  });

  it("tells what happened on both sides", () => {
    const places = doseCaseOf(0);
    expect(doseOutcome(places, 18)).toEqual({
      at: 1,
      label: "16 sapi di Sangir tidak kebagian obat.",
      why: "Di Pauh Duo ada 4 sapi dan yang sakit 2, jadi 16 dosis tersisa. Di Sangir ada 200 sapi, yang sakit 20.",
    });
    expect(doseOutcome(places, 0)).toEqual({
      at: 0,
      label: "2 sapi di Pauh Duo tidak kebagian obat.",
      why: "Di Sangir ada 200 sapi dan yang sakit 20, jadi 2 dosis tersisa. Di Pauh Duo ada 4 sapi, yang sakit 2.",
    });
  });
});

describe("back to the lowest percentage", () => {
  const card = returnCaseOf(0);

  it("is the case of the card", () => expect(card.map(percentOf)).toEqual([80, 50, 75]));

  it("passes for the percentage of every place, also rounded and with a dot", () => {
    for (const round of ROUNDS) expect(returnOutcome(returnCaseOf(round), ownPercents(returnCaseOf(round)))).toBeNull();
    expect(returnOutcome(card, ["80.0", "50,4", "74,6"])).toBeNull();
  });

  it("sends the officer to another place when everything is divided by one total", () => {
    for (const round of ROUNDS) {
      const places = returnCaseOf(round);
      const all = sumOf(places);
      expect(all.part).toBe(100);
      const needed = least(places, percentOf);
      for (const total of [all.part, all.cattle]) {
        const typed = places.map(({ part }) => typedAs((part / total) * 100));
        const goesTo = officerGoesTo(typed);
        expect(goesTo).not.toBe(needed);
        expect(goesTo).toBe(least(places, ({ part }) => part));
        expect(returnOutcome(places, typed)).toMatchObject({ at: needed, figure: goesTo });
        // Hardly anybody is waiting where the officer went
        expect(waitingAt(places[goesTo as number]) * 2).toBeLessThan(waitingAt(places[needed]));
      }
    }
  });

  it("has the most animals waiting where the percentage is lowest, and hardly a careless figure that is right", () => {
    for (const round of ROUNDS) {
      const places = returnCaseOf(round);
      const needed = least(places, percentOf);
      for (const [i, place] of places.entries()) {
        if (i !== needed) expect(waitingAt(place), `${round} ${place.name}`).toBeLessThan(waitingAt(places[needed]));
      }
      const lucky = places.filter((place) => percentOf(place) === place.part).length;
      expect(lucky, `${round}`).toBeLessThanOrEqual(round === 0 ? 0 : 1);
    }
  });

  it("draws five animals at a time", () => {
    for (const round of ROUNDS) for (const place of returnCaseOf(round)) expect(waitingAt(place) % 5).toBe(0);
  });

  it("does not pass with one figure off, with the same figure everywhere, or with the previous answers", () => {
    for (const round of ROUNDS) {
      const places = returnCaseOf(round);
      const right = ownPercents(places);
      for (const [i, place] of places.entries()) {
        for (const value of [percentOf(place) - 2, percentOf(place) + 2, place.part / place.cattle, 150]) {
          expect(returnOutcome(places, right.with(i, typedAs(value))), `${round} ${i} ${value}`).not.toBeNull();
        }
      }
      for (const same of ["0", "50", "100"]) expect(returnOutcome(places, [same, same, same])).not.toBeNull();
      expect(returnOutcome(returnCaseOf(round + 1), right)).not.toBeNull();
    }
  });

  it.each<[string, string[], number, number, string, string]>([
    ["divided by all treated animals", ["40", "45", "15"], 1, 2, "Petugas ke Pauh Duo. Di Sungai Pagu 45 sapi masih menunggu.", "Di Pauh Duo sudah 15 dari 20 sapi diobati, tinggal 5. Di Pauh Duo tertulis 15%. Itu bagian dari 100 sapi yang sudah diobati di semua tempat."],
    ["divided by all animals", ["25", "28,13", "9,38"], 1, 2, "Petugas ke Pauh Duo. Di Sungai Pagu 45 sapi masih menunggu.", "Di Pauh Duo sudah 15 dari 20 sapi diobati, tinggal 5. Di Pauh Duo tertulis 9,38%. Itu bagian dari 160 sapi di semua tempat."],
    ["the ones that were not treated", ["20", "50", "25"], 1, 0, "Petugas ke Sangir. Di Sungai Pagu 45 sapi masih menunggu.", "Di Sangir sudah 40 dari 50 sapi diobati, tinggal 10. Di Sangir tertulis 20%. Itu yang belum diobati."],
    ["only the lowest one too high", ["80", "90", "75"], 1, 1, "Petugas ke Pauh Duo. Di Sungai Pagu 45 sapi masih menunggu.", "Di Pauh Duo sudah 15 dari 20 sapi diobati, tinggal 5. Di Sungai Pagu tertulis 90%, padahal yang sudah diobati 45 dari 90 sapi."],
    ["the right place, one figure off", ["80", "50", "99"], 2, 2, "Petugas sampai di Sungai Pagu, tetapi laporanmu dikembalikan.", "Di Pauh Duo tertulis 99%, padahal yang sudah diobati 15 dari 20 sapi."],
    ["not times 100", ["0,8", "0,5", "0,75"], 0, 0, "Petugas sampai di Sungai Pagu, tetapi laporanmu dikembalikan.", "Di Sangir tertulis 0,8%. Itu belum sampai 1 dari 100 sapi."],
    ["divided the other way round", ["125", "200", "133,33"], 1, 0, "Petugas ke Sangir. Di Sungai Pagu 45 sapi masih menunggu.", "Di Sangir sudah 40 dari 50 sapi diobati, tinggal 10. Di Sangir tertulis 125%, padahal 100% saja sudah berarti semua sapi."],
    ["two equal ones", ["50", "80", "50"], -1, -1, "Petugas tidak tahu harus ke mana.", "Persen terendahmu sama di Sangir dan Pauh Duo."],
    ["three equal ones", ["50", "50", "50"], -1, -1, "Petugas tidak tahu harus ke mana.", "Persen terendahmu sama di Sangir, Sungai Pagu dan Pauh Duo."],
  ])("%s", (_, typed, at, figure, label, why) => expect(returnOutcome(card, typed)).toEqual({ at, figure, label, why }));
});

describe("one percentage for two pens", () => {
  const card = marketCaseOf(0);
  const real = (round: number) => percentOf(sumOf(marketCaseOf(round)));

  it("is the case of the card", () => {
    expect(card.map(percentOf)).toEqual([80, 20]);
    expect(real(0)).toBe(26);
  });

  it("passes for the percentage of all animals together, and keeps the market closed", () => {
    for (const round of ROUNDS) {
      expect(whole(real(round))).toBe(true);
      const typed = typedAs(real(round));
      expect(marketOutcome(marketCaseOf(round), typed)).toBeNull();
      expect(marketOpens(typed)).toBe(false);
      expect(marketOutcome(marketCaseOf(round + 1), typed)).not.toBeNull();
    }
    expect(marketOutcome(card, "26.4")).toBeNull();
  });

  it("opens the market too early with the average, in every case", () => {
    for (const round of ROUNDS) {
      const pens = marketCaseOf(round);
      expect(averagePercent(pens)).toBeGreaterThanOrEqual(MARKET_OPENS_AT);
      const outcome = marketOutcome(pens, typedAs(averagePercent(pens)));
      expect(outcome?.label).toBe(`Pasar dibuka. ${waitingAt(sumOf(pens))} sapi yang belum diobati ikut masuk.`);
      expect(outcome?.why).toContain("tengah-tengah");
    }
  });

  it("has no single figure that passes everywhere", () => {
    for (const same of ["0", "26", "30", "50", "100"]) {
      expect(ROUNDS.slice(0, 3).every((round) => marketOutcome(marketCaseOf(round), same) === null)).toBe(false);
    }
  });

  const OPEN = "Pasar dibuka. 74 sapi yang belum diobati ikut masuk.";
  const CLOSED = "Pasar tetap tutup, tetapi laporanmu dikembalikan.";
  const IN_PENS = "Di kandang kecil sudah 8 dari 10 sapi, di kandang besar baru 18 dari 90.";
  it.each<[string, string, string]>([
    ["50", OPEN, "50% itu tengah-tengah 80% dan 20%. Padahal di kandang kecil hanya ada 10 sapi, di kandang besar 90."],
    ["74", OPEN, "74% itu yang belum diobati."],
    ["80", OPEN, "80% itu kandang kecil saja, isinya 10 sapi."],
    ["100", OPEN, `Kamu menulis 100%. ${IN_PENS}`],
    ["384", OPEN, "Kamu menulis 384%, padahal 100% saja sudah berarti semua sapi."],
    ["20", CLOSED, "20% itu kandang besar saja, isinya 90 sapi."],
    ["0,26", CLOSED, `0,26% itu belum sampai 1 dari 100 sapi. ${IN_PENS}`],
    ["49,9", CLOSED, "49,9% itu tengah-tengah 80% dan 20%. Padahal di kandang kecil hanya ada 10 sapi, di kandang besar 90."],
    ["33", CLOSED, `Kamu menulis 33%. ${IN_PENS}`],
  ])("%s%", (typed, label, why) => expect(marketOutcome(card, typed)).toEqual({ at: -1, label, why }));

  it("knows the number of animals when it is not the percentage", () => {
    expect(marketOutcome(marketCaseOf(1), "17")?.why).toBe("17 itu jumlah sapi yang sudah diobati, belum persennya.");
  });
});

describe("three requests at once", () => {
  const thoughtful = (round: number): Answers => {
    const pens = lastCaseOf(round);
    return {
      doses: [String(pens[0].part), String(pens[1].part)],
      pen: least(pens, (pen) => -percentOf(pen)),
      percent: typedAs(percentOf(sumOf(pens))),
    };
  };
  const passed = (round: number, answers: Answers) => lastResults(lastCaseOf(round), answers)?.map(({ right }) => right);
  const ALL = [true, true, true];

  it("is the case of the card", () => {
    expect(thoughtful(0)).toEqual({ doses: ["20", "12"], pen: 1, percent: "32" });
    expect(averagePercent(lastCaseOf(0))).toBe(42.5);
  });

  it("passes for the thoughtful answers only, one by one", () => {
    for (const round of ROUNDS) {
      const pens = lastCaseOf(round);
      const right = thoughtful(round);
      expect(passed(round, right)).toEqual(ALL);
      expect(whole(percentOf(sumOf(pens)))).toBe(true);
      const [first, second] = ownPercents(pens);
      expect(passed(round, { ...right, doses: [first, second] })).toEqual([false, true, true]);
      expect(passed(round, { ...right, pen: least(pens, ({ part }) => -part) })).toEqual([true, false, true]);
      expect(passed(round, { ...right, percent: typedAs(averagePercent(pens)) })).toEqual([true, true, false]);
      expect(passed(round + 1, right)).not.toEqual(ALL);
    }
  });

  it("has exactly one pen in which more than half is sick, with a margin", () => {
    for (const round of ROUNDS) {
      const [low, high] = lastCaseOf(round).map(percentOf).toSorted((a, b) => a - b);
      expect(low).toBeLessThanOrEqual(40);
      expect(high).toBeGreaterThanOrEqual(60);
    }
  });

  it("does not pass with the same number everywhere", () => {
    for (const round of ROUNDS) {
      for (const same of ["0", "10", "20", "32", "50"]) {
        for (const pen of [0, 1]) expect(passed(round, { doses: [same, same], pen, percent: same })).not.toEqual(ALL);
      }
    }
  });

  it("says nothing before everything is filled in", () => {
    expect(canSendAll(NO_ANSWERS)).toBe(false);
    expect(lastResults(lastCaseOf(0), { ...thoughtful(0), pen: null })).toBeNull();
    expect(lastResults(lastCaseOf(0), { ...thoughtful(0), percent: "" })).toBeNull();
    expect(canSend(["50", "8,5"])).toBe(true);
    expect(canSend(["50", "8,"])).toBe(false);
  });

  it.each<[readonly [string, string], string]>([
    [["25", "60"], "53 dosis tersisa."],
    [["9", "23"], "11 sapi sakit tidak kebagian obat, 11 dosis tersisa."],
    [["9,4", "12"], "11 sapi sakit tidak kebagian obat."],
    [["20", "12"], "Semua sapi sakit dapat obat."],
  ])("doses %s", (doses, label) => expect(lastResults(lastCaseOf(0), { ...thoughtful(0), doses })?.[0].label).toBe(label));

  it("puts theirs beside what it had to be", () => {
    const [, pen, percent] = lastResults(lastCaseOf(0), { ...thoughtful(0), pen: 0, percent: "42,5" }) ?? [];
    expect(pen).toMatchObject({
      label: "Kandang Sangir ditutup, Pauh Duo tetap buka.",
      rows: [{ sent: "Sangir", real: "Pauh Duo" }],
      why: "Di Pauh Duo yang sakit 12 dari 20 sapi. Di Sangir 20 dari 80, belum separuhnya.",
    });
    expect(percent).toMatchObject({
      label: "Laporanmu dikembalikan.",
      rows: [{ sent: "42,5%", real: "32%" }],
      why: "42,5% itu tengah-tengah 25% dan 60%, padahal isi kandangnya tidak sama. Yang sakit 20 ditambah 12, jadi 32 dari 100 sapi.",
    });
  });
});
