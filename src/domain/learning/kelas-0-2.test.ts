import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  EMPTY_COUNTS,
  FERTILIZER_SETS,
  FIRST_REQUESTS,
  KECAMATAN,
  PILE_CHOICES,
  REPORT_SETS,
  REQUESTS,
  TOOLS,
  TRAINING_SETS,
  TRUCKS,
  answers,
  areTrucksReady,
  countHint,
  countProblem,
  deliver,
  fertilizerOf,
  isBestTool,
  isCountInputReady,
  missedRequests,
  nextRequests,
  outcomeOf,
  parkTruck,
  pileUp,
  recapHint,
  recapRows,
  repairedWith,
  reportsOf,
  sendTruck,
  toolHint,
  trainingsOf,
  truckHint,
  type Counted,
  type Destinations,
  type Fertilizer,
  type Kecamatan,
  type Per,
  type Recipe,
} from "./kelas-0-2";
import { seededRandom } from "./practice-queue";

const SEEDS = Array.from({ length: 60 }, (_, i) => i);

describe("one crew: count seven reports per kecamatan", () => {
  it("accepts only Sangir 4, Sungai Pagu 2, Pauh Duo 1", () => {
    const accepted: string[] = [];
    for (let a = 0; a <= 8; a++)
      for (let b = 0; b <= 8; b++)
        for (let c = 0; c <= 8; c++)
          if (countProblem([a, b, c].map(String)) === null) accepted.push(`${a} ${b} ${c}`);
    expect(accepted).toEqual(["4 2 1"]);
  });

  it("says what happened: one missed, too many, or in the wrong place", () => {
    expect(countProblem(["3", "2", "1"])?.label).toBe("Baru 6 dari 7 laporan yang terhitung.");
    expect(countProblem(["5", "2", "1"])?.label).toMatch(/mencatat 8 laporan/);
    expect(countProblem(["3", "3", "1"])?.label).toMatch(/tertukar/);
  });

  it("waits for three whole numbers", () => {
    expect(isCountInputReady(EMPTY_COUNTS)).toBe(false);
    expect(isCountInputReady(["4", "2", ""])).toBe(false);
    expect(isCountInputReady(["4", "dua", "1"])).toBe(false);
    expect(isCountInputReady(["4", " 2", "0"])).toBe(true);
  });
});

describe("one kind of tool: the same reports in other piles", () => {
  it("starts with the reports of the first screen: 5 clogged, 1 leaking, 1 stuck gate", () => {
    const sizes = (by: (typeof PILE_CHOICES)[number]) => pileUp(reportsOf(0), by, null).map((p) => p.reports.length);
    expect(sizes("kecamatan")).toEqual([4, 2, 1]);
    expect(sizes("kerusakan")).toEqual([5, 1, 1]);
    expect(sizes("pelapor")).toEqual([1, 1, 1, 1, 1, 1, 1]);
  });

  it("keeps all seven reports in every way of stacking, and puts the pulled one on top", () => {
    for (const reports of REPORT_SETS) {
      expect(new Set(reports.map((r) => r.reporter)).size).toBe(7);
      for (const by of PILE_CHOICES) {
        const pulled = reports[0].reporter;
        const piles = pileUp(reports, by, pulled);
        expect(piles.flatMap((p) => p.reports)).toHaveLength(7);
        expect(piles.some((p) => p.reports.at(-1)?.reporter === pulled)).toBe(true);
      }
    }
  });

  it("has one best tool per set, and another one after a wrong try", () => {
    const best = REPORT_SETS.map((reports) => TOOLS.filter((tool) => isBestTool(reports, tool.name)).map((t) => t.name));
    expect(best).toEqual([["Sekop"], ["Semen"], ["Kunci pintu air"]]);
    expect(reportsOf(REPORT_SETS.length)).toBe(REPORT_SETS[0]);
  });

  it("does not show the answer on top of the tallest kecamatan pile", () => {
    for (const reports of REPORT_SETS) {
      const [tallest] = [...pileUp(reports, "kecamatan", null)].sort((a, b) => b.reports.length - a.reports.length);
      const tool = TOOLS.find((t) => t.repairs === tallest.reports.at(-1)?.damage)!;
      expect(isBestTool(reports, tool.name)).toBe(false);
    }
  });

  it("repairs 1 of 7 with cement in the first set", () => {
    expect(repairedWith(reportsOf(0), "Semen")).toHaveLength(1);
  });
});

describe("three trucks: add up what the slips ask for", () => {
  const PERMUTATIONS = [[10, 20, 40], [10, 40, 20], [20, 10, 40], [20, 40, 10], [40, 10, 20], [40, 20, 10]] as const;
  const leftBehind = (fertilizer: Fertilizer, destinations: Destinations) =>
    deliver(fertilizer, destinations).reduce((total, d) => total + d.left, 0);
  /** The largest truck to the kecamatan that scores highest, and so on. */
  const byScore = (fertilizer: Fertilizer, score: (slips: readonly number[]) => number): Destinations => {
    const ranked = [...KECAMATAN].sort((a, b) => score(fertilizer[a]) - score(fertilizer[b]));
    return Object.fromEntries(ranked.map((name, i) => [name, TRUCKS[i]]));
  };
  const total = (slips: readonly number[]) => slips.reduce((a, b) => a + b, 0);

  it("follows the card: 10, 20 and 40 sacks; the big truck to the tallest pile leaves 30", () => {
    const first = fertilizerOf(0);
    expect(KECAMATAN.map((name) => total(first[name]))).toEqual([40, 20, 10]);
    expect(leftBehind(first, byScore(first, (slips) => slips.length))).toBe(30);
  });

  it("leaves nothing behind when the slips are added up, and that is the only way", () => {
    for (const fertilizer of FERTILIZER_SETS) {
      expect(leftBehind(fertilizer, byScore(fertilizer, total))).toBe(0);
      const good = PERMUTATIONS.filter(
        (trucks) => leftBehind(fertilizer, Object.fromEntries(KECAMATAN.map((name, i) => [name, trucks[i]]))) === 0
      );
      expect(good).toHaveLength(1);
    }
  });

  it("fails for the tallest pile, the largest slip and the slip on either end", () => {
    const careless: ((slips: readonly number[]) => number)[] = [
      (slips) => slips.length,
      (slips) => Math.max(...slips),
      (slips) => slips[0],
      (slips) => slips[slips.length - 1],
    ];
    for (const fertilizer of FERTILIZER_SETS) {
      for (const score of careless) expect(leftBehind(fertilizer, byScore(fertilizer, score))).toBeGreaterThan(0);
    }
  });

  it("cannot reuse the solution of one try in any other", () => {
    FERTILIZER_SETS.forEach((solved, i) => {
      FERTILIZER_SETS.forEach((other, j) => {
        if (i !== j) expect(leftBehind(other, byScore(solved, total))).toBeGreaterThan(0);
      });
    });
  });

  it("takes a truck back to the warehouse", () => {
    const all = sendTruck(sendTruck(sendTruck({}, 40, "Sangir"), 20, "Pauh Duo"), 10, "Sungai Pagu");
    const back = parkTruck(all, 20);
    expect(back).toEqual({ Sangir: 40, "Sungai Pagu": 10 });
    expect(areTrucksReady(back)).toBe(false);
    expect(parkTruck(back, 20)).toBe(back);
  });

  it("sends each truck to one place: trades places, or goes back to the garage", () => {
    const one = sendTruck({}, 40, "Sangir");
    expect(sendTruck(one, 10, "Sangir")).toEqual({ Sangir: 10 });
    const two = sendTruck(one, 20, "Pauh Duo");
    expect(sendTruck(two, 40, "Pauh Duo")).toEqual({ Sangir: 20, "Pauh Duo": 40 });
    expect(areTrucksReady(two)).toBe(false);
    expect(areTrucksReady(sendTruck(two, 10, "Sungai Pagu"))).toBe(true);
    expect(areTrucksReady(sendTruck(one, 40, "Pauh Duo"))).toBe(false);
  });
});

describe("three requests: choose the recap", () => {
  const PERS: readonly Per[] = ["kecamatan", "materi", "digabung"];
  const COUNTED: readonly Counted[] = ["pertemuan", "peserta"];
  const RECIPES: readonly Recipe[] = PERS.flatMap((per) => COUNTED.map((counted) => ({ per, counted })));

  it("adds the first six records up to the figures of the card", () => {
    const rows = (per: Per) => recapRows(trainingsOf(0), per).map((r) => [r.name, r.pertemuan, r.peserta]);
    expect(rows("kecamatan")).toEqual([["Sangir", 3, 40], ["Sungai Pagu", 1, 15], ["Pauh Duo", 2, 15]]);
    expect(rows("materi")).toEqual([["Menjahit", 4, 45], ["Komputer", 2, 25]]);
    expect(rows("digabung")).toEqual([["Semua", 6, 70]]);
  });

  it("answers every request with exactly one of six different recaps", () => {
    for (const trainings of TRAINING_SETS) {
      expect(trainings).toHaveLength(6);
      const shown = RECIPES.map((recipe) =>
        JSON.stringify(recapRows(trainings, recipe.per).map((row) => [row.name, row[recipe.counted]]))
      );
      expect(new Set(shown).size).toBe(6);
    }
    for (const request of REQUESTS) expect(RECIPES.filter((recipe) => answers(request, recipe))).toHaveLength(1);
  });

  it("does not name the grouping or the measure in a request, but asks for a number each", () => {
    for (const request of REQUESTS) {
      expect(request.text).not.toMatch(/kecamatan|materi|peserta|pertemuan/i);
      expect(request.text).toContain(`tiap ${request.each}`);
    }
  });

  it("tells what happened with each recap, never the same as when it fits", () => {
    const [kitchen, printer, trainers] = FIRST_REQUESTS;
    const trainings = trainingsOf(0);
    const screenOne: Recipe = { per: "kecamatan", counted: "pertemuan" };
    expect(outcomeOf(kitchen, screenOne, trainings)).toBe(
      "Yang disiapkan hanya 6 nasi kotak, padahal yang ikut 70 orang."
    );
    expect(outcomeOf(printer, screenOne, trainings)).toBe(
      "Yang disiapkan hanya 6 buku, padahal yang ikut 70 orang. Angka untuk tiap judul tidak ada di rekapmu."
    );
    expect(outcomeOf(trainers, { per: "materi", counted: "peserta" }, trainings)).toBe(
      "Mereka mengira pelatihannya 70 kali, padahal hanya 6 kali."
    );
    for (const request of REQUESTS) {
      const fits = outcomeOf(request, request.needs, trainings);
      for (const recipe of RECIPES) {
        if (!answers(request, recipe)) expect(outcomeOf(request, recipe, trainings)).not.toBe(fits);
      }
    }
  });

  it("cannot be passed with the same recap every time, in the first or a later round", () => {
    for (const seed of SEEDS) {
      const random = seededRandom(seed);
      for (const recipe of RECIPES) {
        let requests = FIRST_REQUESTS;
        let used: readonly string[] = [];
        for (let round = 0; round < 5; round++) {
          const missed = missedRequests(requests, requests.map(() => recipe));
          expect(missed.length).toBeGreaterThanOrEqual(1);
          used = [...used, ...requests.map((r) => r.id)];
          requests = nextRequests(missed, used, random);
        }
      }
    }
  });

  it("misses all three with the recap of the first screen", () => {
    const sent = FIRST_REQUESTS.map((): Recipe => ({ per: "kecamatan", counted: "pertemuan" }));
    expect(missedRequests(FIRST_REQUESTS, sent)).toEqual(FIRST_REQUESTS);
  });

  it("brings what was missed back as another request, with at most three at a time", () => {
    const used = FIRST_REQUESTS.map((r) => r.id);
    for (const seed of SEEDS) {
      for (const missed of [FIRST_REQUESTS.slice(0, 1), FIRST_REQUESTS.slice(1), FIRST_REQUESTS]) {
        const next = nextRequests(missed, used, seededRandom(seed));
        expect(next).toHaveLength(Math.min(3, missed.length + 1));
        expect(next.some((r) => used.includes(r.id))).toBe(false);
        for (const miss of missed) expect(next.some((r) => answers(r, miss.needs))).toBe(true);
      }
    }
    expect(trainingsOf(1)).not.toEqual(trainingsOf(0));
  });

  it("is passed by the recap each request needs, in every round", () => {
    for (const seed of SEEDS) {
      const next = nextRequests(FIRST_REQUESTS.slice(2), FIRST_REQUESTS.map((r) => r.id), seededRandom(seed));
      expect(missedRequests(next, next.map((r) => r.needs))).toEqual([]);
    }
  });
});

it("uses the three kecamatan in every set", () => {
  const all: readonly Kecamatan[][] = [
    ...REPORT_SETS.map((set) => set.map((r) => r.kecamatan)),
    ...TRAINING_SETS.map((set) => set.map((t) => t.kecamatan)),
  ];
  for (const names of all) expect(new Set(names)).toEqual(new Set(KECAMATAN));
});

describe("the hints about the own mistake", () => {
  const add = (numbers: readonly number[]) => numbers.reduce((a, b) => a + b, 0);

  it("names a kecamatan whose count is off, and never how many it has", () => {
    const real = KECAMATAN.map((name) => reportsOf(0).filter((report) => report.kecamatan === name).length);
    for (let a = 0; a <= 8; a++)
      for (let b = 0; b <= 8; b++)
        for (let c = 0; c <= 8; c++) {
          const typed = [a, b, c];
          const input = typed.map(String);
          if (!countProblem(input)) continue;
          const { explain, ask } = countHint(input);
          expectClearHint({ explain, ask }, input.join());
          const claims = [...explain.matchAll(/(?:menulis (\d+) untuk ([A-Z][\p{L} ]*?),)|(?:Untuk ([A-Z][\p{L} ]*?) kamu menulis (\d+),)/gu)];
          expect(claims.length).toBeGreaterThan(0);
          for (const [, first, firstName, secondName, second] of claims) {
            const at = KECAMATAN.indexOf((firstName ?? secondName) as Kecamatan);
            expect(Number(first ?? second)).toBe(typed[at]);
            expect(typed[at]).not.toBe(real[at]);
            const tooMany = firstName ? /tidak sebanyak itu|lebih banyak dari kertasnya/.test(explain) : false;
            expect(typed[at] > real[at], explain).toBe(tooMany);
          }
          expect(claims.some(([, , first, second]) => ask.includes((first ?? second) as string))).toBe(true);
        }
  });

  it("tells how the reports were stacked, and names the right way only to those who used it", () => {
    for (const [round, reports] of REPORT_SETS.entries())
      for (const { name, repairs } of TOOLS)
        for (const by of PILE_CHOICES) {
          if (isBestTool(reports, name)) continue;
          const { explain, ask } = toolHint(reports, name, by);
          expectClearHint({ explain, ask }, `${round}, ${name}, ${by}`);
          expect(explain).toContain(`ditumpuk per ${by}`);
          if (by === "kerusakan") {
            const own = repairedWith(reports, name).length;
            expect(explain).toContain(`${name} cocok untuk tumpukan ${repairs}, isinya ${own} kertas`);
            expect(Math.max(...pileUp(reports, by, null).map((pile) => pile.reports.length))).toBeGreaterThan(own);
            continue;
          }
          expect(`${explain} ${ask}`).not.toContain("per kerusakan");
          if (by === "pelapor") {
            expect(pileUp(reports, by, null).every((pile) => pile.reports.length === 1)).toBe(true);
            continue;
          }
          const [, tallest] = /Tumpukan tertinggi, ([^,]+), berisi tiga macam/.exec(explain)!;
          const piles = pileUp(reports, by, null);
          const pile = piles.find((one) => one.name === tallest)!;
          expect(piles.every((one) => one === pile || one.reports.length < pile.reports.length)).toBe(true);
          expect(new Set(pile.reports.map((report) => report.damage)).size).toBe(3);
        }
  });

  it("adds up the slips where the truck went and where it was needed", () => {
    for (const fertilizer of FERTILIZER_SETS)
      for (const order of [[10, 20, 40], [10, 40, 20], [20, 10, 40], [20, 40, 10], [40, 10, 20], [40, 20, 10]] as const) {
        const destinations: Destinations = Object.fromEntries(KECAMATAN.map((name, i) => [name, order[i]]));
        const deliveries = deliver(fertilizer, destinations);
        const most = Math.max(...deliveries.map((delivery) => delivery.left));
        if (most === 0) continue;
        const hint = truckHint(fertilizer, destinations);
        expectClearHint(hint, order.join());
        const [, truck, went] = /^Truk muatan (\d+) kamu kirim ke ([^.]+)\./.exec(hint.explain)!;
        const short = deliveries.find((delivery) => delivery.left === most)!;
        expect(destinations[went as Kecamatan]).toBe(Number(truck));
        expect(Number(truck)).toBeGreaterThanOrEqual(short.asked);
        expect(add(fertilizer[went as Kecamatan])).toBeLessThan(short.asked);
        const claims = [...hint.explain.matchAll(/kertas dari ([^.]+?) meminta ([\d+ ]+?)(?:, jadi (\d+))? karung/g)];
        expect(claims.map(([, name]) => name)).toEqual([went, short.kecamatan]);
        for (const [, name, slips, total] of claims) {
          expect(slips).toBe(fertilizer[name as Kecamatan].join(" + "));
          expect(Number(total ?? slips)).toBe(add(fertilizer[name as Kecamatan]));
        }
      }
  });

  it("tells what the sent recap held and what the request needed, for every request and recipe", () => {
    for (const trainings of TRAINING_SETS)
      for (const request of REQUESTS)
        for (const per of ["kecamatan", "materi", "digabung"] as const)
          for (const counted of ["pertemuan", "peserta"] as const) {
            if (answers(request, { per, counted })) continue;
            const { explain, ask } = recapHint(request, { per, counted }, trainings);
            expectClearHint({ explain, ask }, `${request.id}, ${per}, ${counted}`);
            const needed = recapRows(trainings, request.needs.per);
            if (per !== request.needs.per) {
              const [got, wanted] = explain.split("Yang cocok");
              expect(got).toContain(`${request.from} butuh angka untuk tiap ${request.each}`);
              if (per !== "digabung") for (const { name } of recapRows(trainings, per)) expect(got).toContain(name);
              expect(wanted).toContain(`kolom ${request.needs.per === "materi" ? "Materi" : "Kecamatan"}`);
              for (const { name } of needed) expect(wanted).toContain(name);
              continue;
            }
            const [, wrote, name] = /^Rekapmu menulis (\d+) untuk ([^,]+),/.exec(explain)!;
            const row = needed.find((one) => one.name === name)!;
            expect(Number(wrote)).toBe(row[counted]);
            expect(explain).toMatch(new RegExp(`\\b${row[request.needs.counted]} (orang|kali)\\.$`));
          }
  });
});
