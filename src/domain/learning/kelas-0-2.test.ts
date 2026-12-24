import { describe, expect, it } from "vitest";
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
  recapRows,
  repairedWith,
  reportsOf,
  sendTruck,
  trainingsOf,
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
