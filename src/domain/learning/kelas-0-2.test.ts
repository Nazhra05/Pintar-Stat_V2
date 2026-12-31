import { describe, expect, it } from "vitest";
import { captionOf } from "./caption";
import { expectClearHint } from "./hint-rules";
import {
  COUNT_STORY,
  EMPTY_COUNTS,
  FERTILIZER_SETS,
  KECAMATAN,
  PILE_CHOICES,
  REPORT_SETS,
  REQUESTS,
  TOOLS,
  TRAININGS,
  TRUCKS,
  answers,
  areTrucksReady,
  countHint,
  countProblem,
  deliver,
  fertilizerOf,
  isBestTool,
  isCountInputReady,
  parkTruck,
  pileUp,
  recapHint,
  recapRows,
  repairedWith,
  replyTo,
  reportsOf,
  requestAfter,
  requestStory,
  sendTruck,
  shortOf,
  stillWaiting,
  toolHint,
  toolStory,
  truckHint,
  truckStory,
  trucksRight,
  worstDelivery,
  type Counted,
  type Destinations,
  type Fertilizer,
  type Kecamatan,
  type Per,
  type RecapRequest,
  type Recipe,
} from "./kelas-0-2";

it("tells every beat of the week within ten seconds", () => {
  const beats = [...COUNT_STORY, ...[0, 1].flatMap((round) => [toolStory(round), ...truckStory(round)]), ...REQUESTS.flatMap(requestStory)];
  for (const beat of beats) expect(captionOf(beat).reduce((ms, word) => ms + word.pause, 0), beat).toBeLessThan(10_000);
});

describe("one crew: count seven reports per kecamatan", () => {
  it("accepts only Sangir 4, Sungai Pagu 2, Pauh Duo 1", () => {
    const accepted: string[] = [];
    for (let a = 0; a <= 8; a++)
      for (let b = 0; b <= 8; b++)
        for (let c = 0; c <= 8; c++)
          if (countProblem([a, b, c]) === null) accepted.push(`${a} ${b} ${c}`);
    expect(accepted).toEqual(["4 2 1"]);
  });

  it("lets the one who was left out say it, before a figure that is too high", () => {
    expect(countProblem([3, 2, 1])).toMatchObject({ missed: { reporter: "Pak Ujang" }, text: "Saya Pak Ujang dari Sangir. Laporan saya belum kamu hitung." });
    expect(countProblem([5, 1, 1])?.missed?.kecamatan).toBe("Sungai Pagu");
    const twice = countProblem([5, 2, 1])!;
    expect(twice.missed).toBeUndefined();
    expect(twice.text).toBe("Kamu menulis 5 untuk Sangir. Kertasnya tidak sebanyak itu.");
  });

  it("waits until every kecamatan has been counted", () => {
    expect(isCountInputReady(EMPTY_COUNTS)).toBe(false);
    expect(isCountInputReady([4, 2, 0])).toBe(false);
    expect(isCountInputReady([1, 1, 1])).toBe(true);
  });
});

describe("one kind of tool: the same reports in other piles", () => {
  it("starts with the reports of the first screen: 5 clogged, 1 leaking, 1 stuck gate", () => {
    const sizes = (by: (typeof PILE_CHOICES)[number]) => pileUp(reportsOf(0), by).map((p) => p.reports.length);
    expect(sizes("kecamatan")).toEqual([4, 2, 1]);
    expect(sizes("kerusakan")).toEqual([5, 1, 1]);
  });

  it("keeps all seven reports in every way of stacking", () => {
    for (const reports of REPORT_SETS) {
      expect(new Set(reports.map((r) => r.reporter)).size).toBe(7);
      for (const by of PILE_CHOICES) expect(pileUp(reports, by).flatMap((p) => p.reports)).toHaveLength(7);
    }
  });

  it("has one best tool per set, and another one after a wrong try", () => {
    const best = REPORT_SETS.map((reports) => TOOLS.filter((tool) => isBestTool(reports, tool.name)).map((t) => t.name));
    expect(best).toEqual([["Sekop"], ["Semen"], ["Kunci pintu air"]]);
    expect(reportsOf(REPORT_SETS.length)).toBe(REPORT_SETS[0]);
  });

  it("lets somebody with the most common damage say that they still wait", () => {
    expect(stillWaiting(reportsOf(0), "Semen")?.says).toBe("Saluran saya tersumbat, tetapi regunya membawa semen.");
    for (const reports of REPORT_SETS)
      for (const { name } of TOOLS) {
        const waiting = stillWaiting(reports, name);
        expect(waiting === null).toBe(isBestTool(reports, name));
        if (waiting) expect(repairedWith(reports, name)).not.toContain(waiting.report);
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

  it("lets the farmers with the most sacks left say it, and tells papers from sacks", () => {
    const first = fertilizerOf(0);
    const careless = byScore(first, (slips) => slips.length);
    expect(shortOf(first, worstDelivery(deliver(first, careless)))).toBe("Kami di Sangir meminta 15 + 15 + 10 karung. Truknya hanya muat 20.");
    for (const fertilizer of FERTILIZER_SETS) {
      const [, papers, sacks] = /^Kertas terbanyak dari (.+), tetapi karung terbanyak untuk (.+?)\./.exec(trucksRight(fertilizer))!;
      expect(papers).not.toBe(sacks);
      for (const name of KECAMATAN) {
        expect(fertilizer[name].length).toBeLessThanOrEqual(fertilizer[papers as Kecamatan].length);
        expect(total(fertilizer[name])).toBeLessThanOrEqual(total(fertilizer[sacks as Kecamatan]));
      }
    }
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

const PERS: readonly Per[] = ["kecamatan", "materi"];
const COUNTED: readonly Counted[] = ["pertemuan", "peserta"];
const RECIPES: readonly Recipe[] = PERS.flatMap((per) => COUNTED.map((counted) => ({ per, counted })));

describe("two requests: choose the recap", () => {
  it("adds the six records up", () => {
    const rows = (per: Per) => recapRows(per).map((r) => [r.name, r.pertemuan, r.peserta]);
    expect(TRAININGS).toHaveLength(6);
    expect(rows("kecamatan")).toEqual([["Sangir", 3, 40], ["Sungai Pagu", 1, 15], ["Pauh Duo", 2, 15]]);
    expect(rows("materi")).toEqual([["Kompos", 4, 45], ["Mesin", 2, 25]]);
  });

  it("answers every request with exactly one of the four recaps, and says so only then", () => {
    for (const request of REQUESTS) {
      expect(RECIPES.filter((recipe) => answers(request, recipe))).toEqual([expect.objectContaining(request.needs)]);
      for (const recipe of RECIPES) expect(replyTo(request, recipe).startsWith("Pas, "), request.from).toBe(answers(request, recipe));
    }
  });

  it("asks for a number for each, and says who gets one for every participant", () => {
    for (const request of REQUESTS) {
      expect(request.text).toMatch(/\btiap\b/);
      expect(/Setiap peserta/.test(request.text)).toBe(request.needs.counted === "peserta");
      expect(request.thing !== undefined).toBe(request.needs.counted === "peserta");
    }
  });

  it("cannot be passed with the same recap twice, whoever is missed on the way", () => {
    for (const recipe of RECIPES) {
      let current: RecapRequest = REQUESTS[0];
      let helped: RecapRequest | null = null;
      for (let i = 0; i < 20; i++) {
        if (answers(current, recipe)) {
          expect(helped).toBeNull();
          helped = current;
        }
        const next = requestAfter(current, helped);
        expect(next).not.toBe(current);
        if (!helped) expect(answers(next, current.needs)).toBe(false);
        current = next;
      }
    }
  });

  it("tells the cook how many boxes are missing", () => {
    expect(replyTo(REQUESTS[0], { per: "kecamatan", counted: "pertemuan" })).toBe(
      "Di rekap ini hanya ada 6 kotak, padahal pesertanya 70 orang."
    );
  });
});

it("uses the three kecamatan in every set", () => {
  const all: readonly Kecamatan[][] = [...REPORT_SETS.map((set) => set.map((r) => r.kecamatan)), TRAININGS.map((t) => t.kecamatan)];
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
          if (!countProblem(typed)) continue;
          const { explain, ask } = countHint(typed);
          expectClearHint({ explain, ask }, typed.join());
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
            expect(Math.max(...pileUp(reports, by).map((pile) => pile.reports.length))).toBeGreaterThan(own);
            continue;
          }
          expect(`${explain} ${ask}`).not.toContain("per kerusakan");
          const [, tallest] = /Tumpukan tertinggi, ([^,]+), berisi tiga macam/.exec(explain)!;
          const piles = pileUp(reports, by);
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
    for (const request of REQUESTS)
      for (const recipe of RECIPES) {
        if (answers(request, recipe)) continue;
        const { explain, ask } = recapHint(request, recipe);
        expectClearHint({ explain, ask }, `${request.from}, ${recipe.per}, ${recipe.counted}`);
        const needed = recapRows(request.needs.per);
        if (recipe.per !== request.needs.per) {
          const [got, wanted] = explain.split("Yang dikelompokkan");
          expect(got).toContain(`${request.from} butuh angka untuk tiap ${request.needs.per}`);
          for (const { name } of recapRows(recipe.per)) expect(got).toContain(name);
          for (const { name } of needed) expect(wanted).toContain(name);
          continue;
        }
        const [, wrote, name] = /^Rekapmu menulis (\d+) untuk ([^,]+),/.exec(explain)!;
        const row = needed.find((one) => one.name === name)!;
        expect(Number(wrote)).toBe(row[recipe.counted]);
        expect(explain).toMatch(new RegExp(`\\b${row[request.needs.counted]} (orang|kali)\\.$`));
      }
  });
});
