import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  MARKET_OPENS_AT,
  NO_ANSWERS,
  averagePercent,
  canSend,
  canSendAll,
  doseCaseOf,
  doseHint,
  doseOutcome,
  lastCaseOf,
  lastHint,
  lastResults,
  marketCaseOf,
  marketHint,
  marketOpens,
  marketOutcome,
  officerGoesTo,
  percentOf,
  returnCaseOf,
  returnHint,
  returnOutcome,
  sumOf,
  waitingAt,
  type Answers,
  type Herd,
  type RequestId,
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

  it("works out both places in the hint, whatever was sent", () => {
    for (const round of ROUNDS) {
      const places = doseCaseOf(round);
      const high = percentOf(places[0]) > percentOf(places[1]) ? 0 : 1;
      for (let first = 0; first <= dosesIn(round); first++) {
        if (doseOutcome(places, first) === null) continue;
        const hint = doseHint(places, first);
        expectClearHint(hint, `${round} ${first}`);
        const sent = [first, dosesIn(round) - first][high];
        const { name, part, cattle } = places[high];
        expect(hint.explain).toContain(`${sent} dosis ke ${name}, tempat yang ${percentOf(places[high])}%`);
        expect(hint.explain).toContain(`hanya ${cattle}, jadi yang sakit ${part} ekor`);
        const other = places[1 - high];
        expect(hint.explain).toContain(`Di ${other.name}, ${percentOf(other)}% dari ${other.cattle} sapi itu ${other.part} ekor.`);
      }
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

  it("divides in the hint for the place of the result card, and finds the division behind the typed figure", () => {
    for (const round of ROUNDS) {
      const places = returnCaseOf(round);
      const all = sumOf(places);
      const right = places.map(percentOf);
      const everywhere = (figure: (one: Herd) => number) => places.map(figure);
      const ways: readonly (readonly [readonly number[], ((one: Herd) => string) | null])[] = [
        [everywhere(({ part }) => (part / all.part) * 100), ({ part }) => `itu ${part} dibagi ${all.part}`],
        [everywhere(({ part }) => (part / all.cattle) * 100), ({ part }) => `itu ${part} dibagi ${all.cattle}`],
        [everywhere((one) => 100 - percentOf(one)), (one) => `itu ${waitingAt(one)} sapi yang belum`],
        [everywhere(({ part, cattle }) => (cattle / part) * 100), ({ part, cattle }) => `itu ${cattle} dibagi ${part}`],
        [everywhere(({ part, cattle }) => part / cattle), () => "belum dikali 100"],
        [[50, 50, 50], null],
        [[0, 0, 100], null],
        ...right.map((figure, i) => [right.with(i, figure + 3), null] as const),
      ];
      for (const [figures, way] of ways) {
        const typed = figures.map((figure) => typedAs(Math.round(figure * 100) / 100));
        const outcome = returnOutcome(places, typed);
        if (!outcome) continue;
        const { explain, ask } = returnHint(places, typed, outcome.figure);
        const where = `${round} ${typed}`;
        expectClearHint({ explain, ask }, where);
        const at = places.findIndex(({ name }) => explain.startsWith(`Di ${name}, `));
        const { part, cattle } = places[at];
        if (outcome.figure >= 0) expect(at, where).toBe(outcome.figure);
        else expect(explain, where).toContain("sama seperti di");
        expect(explain, where).toContain(`${part} : ${cattle} × 100 = ${percentOf(places[at])}%. Kamu menulis ${typed[at]}%`);
        // More than one way can lead to the same figure; the first one is told
        if (way && outcome.figure >= 0 && !explain.includes(way(places[at]))) {
          expect(ways.some(([others, other]) => other !== way && other && explain.includes(other(places[at])) && Math.abs(others[at] - figures[at]) <= 0.5), where).toBe(true);
        }
      }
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

  it("adds up the animals of both pens in the hint", () => {
    for (const round of ROUNDS) {
      const pens = marketCaseOf(round);
      const all = sumOf(pens);
      for (const figure of [averagePercent(pens), ...pens.map(percentOf), 100 - real(round), all.part, 0.26, 384]) {
        const typed = typedAs(figure);
        if (marketOutcome(pens, typed) === null) continue;
        const { explain, ask } = marketHint(pens, typed);
        expectClearHint({ explain, ask }, `${round} ${typed}`);
        for (const pen of pens) {
          expect(explain).toContain(`${pen.name.toLowerCase()}, ${percentOf(pen)}% dari ${pen.cattle} sapi itu ${pen.part} ekor`);
        }
        expect(explain).toContain(`${all.part} dari ${all.cattle} sapi, jadi ${Math.round(real(round))}%`);
        if (Math.abs(figure - averagePercent(pens)) > 0.5) expect(explain).toContain(`kamu menulis ${typed}%`);
        else expect(explain).toContain(`lebih dekat ke ${percentOf(pens[1])}% karena`);
        expect(Math.abs(real(round) - percentOf(pens[1]))).toBeLessThan(Math.abs(real(round) - percentOf(pens[0])));
      }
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

  it("tells in the hint about the request that is wrong, with the figures of the table", () => {
    const hintFor = (round: number, answers: Answers, wrong: RequestId) => {
      expect(lastResults(lastCaseOf(round), answers)?.find(({ right }) => !right)?.id).toBe(wrong);
      const hint = lastHint(lastCaseOf(round), answers, wrong);
      expectClearHint(hint, `${round} ${JSON.stringify(answers)}`);
      return hint.explain;
    };
    for (const round of ROUNDS) {
      const pens = lastCaseOf(round);
      const right = thoughtful(round);
      const [closed, other] = [pens[1 - right.pen!], pens[right.pen!]];
      const [first, second] = ownPercents(pens);
      expect(hintFor(round, { ...right, doses: [first, second] }, "doses")).toContain(`${first} dan ${second} dosis, sama dengan kolom Persen`);
      const swapped = hintFor(round, { ...right, doses: [right.doses[1], right.doses[0]] }, "doses");
      expect(swapped).toContain(`${pens[0].part} ekor di ${pens[0].name} dan ${pens[1].part} ekor di ${pens[1].name}`);
      expect(swapped).not.toContain("kolom Persen");

      const pen = hintFor(round, { ...right, pen: 1 - right.pen! }, "pen");
      expect(pen).toContain(`Kamu menutup ${closed.name}, yang sapi sakitnya lebih banyak: ${closed.part} ekor.`);
      expect(pen).toContain(`baru ${percentOf(closed)}%. Di ${other.name} hanya ${other.part} ekor, tetapi sudah ${percentOf(other)}%`);
      expect(closed.part).toBeGreaterThan(other.part);
      expect(closed.cattle).toBeGreaterThan(other.cattle);

      for (const percent of [typedAs(averagePercent(pens)), first, second, "384", "0,3"]) {
        const text = hintFor(round, { ...right, percent }, "percent");
        const all = sumOf(pens);
        expect(text).toContain(`Kamu menulis ${percent}%.`);
        expect(text).toContain(`lebih dekat ke ${percentOf(closed)}% di ${closed.name}. Hitungannya ${all.part} dari ${all.cattle} sapi, atau ${Math.round(percentOf(all))}%`);
        expect(Math.abs(percentOf(all) - percentOf(closed))).toBeLessThan(Math.abs(percentOf(all) - percentOf(other)));
      }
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
