import { describe, expect, it } from "vitest";
import {
  BUYERS,
  FEVER_STARTS,
  FEVER_TOP,
  PLACES,
  SEATS,
  SEEN_SLOPE,
  carOutcome,
  carsOf,
  chartResult,
  departures,
  drawnHeight,
  drawnSlope,
  fanCaseOf,
  feverOf,
  feverOutcome,
  feverSeen,
  honestAxes,
  lampShares,
  meetingOf,
  newLamps,
  posterOutcome,
  priceCaseOf,
  ridersOf,
  roadMoney,
  savingOf,
  ticksOf,
  type Axis,
  type ChartPart,
  type FanCase,
  type MeetingChart,
  type Topic,
} from "./kelas-3-2";

const ROUNDS = Array.from({ length: 40 }, (_, round) => round);
const lastOf = <T>(all: readonly T[]) => all[all.length - 1];

describe("the drawn picture", () => {
  it("measures heights and slopes from where the axis starts", () => {
    expect(drawnHeight(52, { start: 46, top: 54 })).toBe(0.75);
    expect(drawnHeight(48, { start: 46, top: 54 })).toBe(0.25);
    expect(drawnSlope([5, 5], { start: 0, top: 10 })).toBe(0);
    // 90 of the 130 high, over half of the 240 wide
    expect(drawnSlope([0, 9], { start: 0, top: 13 })).toBeCloseTo((Math.atan(90 / 120) * 180) / Math.PI);
  });

  it("always writes where the axis starts", () => {
    expect(ticksOf({ start: 46, top: 54 })).toEqual([46, 48, 50, 52, 54]);
    expect(ticksOf({ start: 0, top: 54 })).toEqual([0, 10, 20, 30, 40, 50]);
    expect(ticksOf({ start: 0, top: 90 })).toEqual([0, 20, 40, 60, 80, 90]);
  });
});

describe("the price poster", () => {
  it("starts with the case of the card", () => {
    const card = priceCaseOf(0);
    expect(card.prices.map(({ place, price }) => `${place} ${price}`)).toEqual(["Sangir 52", "Sungai Pagu 50", "Pauh Duo 48"]);
    expect(lastOf(card.starts)).toBe(46);
    expect(posterOutcome(card, 46)?.label).toBe("8 dari 10 pembeli naik ojek ke Pauh Duo.");
    expect(posterOutcome(card, 46)?.why).toContain("15 ribu pulang pergi, tetapi hanya hemat 4 ribu");
    expect(posterOutcome(card, 0)).toBeNull();
  });

  it("only passes from 0, and fewer people go the closer the start is to 0", () => {
    for (const round of ROUNDS) {
      const current = priceCaseOf(round);
      const { prices, starts, top, fare } = current;
      const riders = starts.map((start) => ridersOf(current, start));
      expect(starts[0]).toBe(0);
      expect(riders[0]).toBe(0);
      riders.slice(1).forEach((count, i) => {
        expect(count, `${prices[0].price} from ${starts[i + 1]}`).toBeGreaterThanOrEqual(Math.max(1, riders[i]));
        expect(posterOutcome(current, starts[i + 1])).not.toBeNull();
      });
      // Left as the app set it, most of them go
      expect(lastOf(riders)).toBeGreaterThan(BUYERS / 2);
      expect(new Set(riders).size).toBeGreaterThanOrEqual(4);
      // The trip never pays off
      expect(fare).toBeGreaterThanOrEqual(savingOf(current) * 2);
      const kilo = prices.map(({ price }) => price);
      expect([Math.min(...kilo), Math.max(...kilo)]).toEqual([kilo[2], kilo[0]]);
      expect(lastOf(starts)).toBeLessThan(kilo[2]);
      expect(top).toBeGreaterThan(kilo[0]);
    }
  });
});

describe("the minibuses", () => {
  /** Sangir's cars for whoever divides them by the height of the bars. */
  const byHeight = (current: FanCase) => {
    const [sangir, pauhDuo] = current.fans.map((fans) => drawnHeight(fans, current.axis));
    return Math.round((carsOf(current) * sangir) / (sangir + pauhDuo));
  };

  it("starts with the case of the card", () => {
    const card = fanCaseOf(0);
    expect(carsOf(card)).toBe(21);
    expect(ticksOf(card.axis)).toEqual([90, 100, 110]);
    expect(byHeight(card)).toBe(14);
    expect(carOutcome(card, 14)).toEqual({
      label: "30 orang Pauh Duo tertinggal di pinggir jalan.",
      why: "3 mobil Sangir berangkat kosong. Yang mau menonton 110 orang dari Sangir dan 100 orang dari Pauh Duo.",
    });
    expect(carOutcome(card, 11)).toBeNull();
  });

  it("lets exactly one division pass, and never the one by height or an equal one", () => {
    for (const round of ROUNDS) {
      const current = fanCaseOf(round);
      const all = carsOf(current);
      const passing = Array.from({ length: all + 1 }, (_, cars) => cars).filter((cars) => carOutcome(current, cars) === null);
      expect(passing).toEqual([current.fans[0] / SEATS]);
      // Both can be read from a figure that is written on the axis
      for (const fans of current.fans) expect(ticksOf(current.axis)).toContain(fans);
      const careless = byHeight(current);
      expect(Math.abs(careless - passing[0])).toBeGreaterThanOrEqual(3);
      // 21 cars for 110 and 100 is the case of the card: there the halves are 10 and 11
      if (round % 6 !== 0) {
        for (const half of [Math.floor(all / 2), Math.ceil(all / 2)]) expect(carOutcome(current, half)).not.toBeNull();
      }
    }
  });

  it("tells the truth for every division", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      const current = fanCaseOf(round);
      for (let cars = 0; cars <= carsOf(current); cars++) {
        const sides = departures(current, cars);
        sides.forEach(({ full, empty, left }, i) => {
          expect(full + empty).toBe(i === 0 ? cars : carsOf(current) - cars);
          expect(full * SEATS + left).toBe(current.fans[i]);
        });
        const outcome = carOutcome(current, cars);
        if (!outcome) continue;
        const [, left, short] = /^(\d+) orang (.+) tertinggal/.exec(outcome.label) ?? [];
        const [, empty, long] = /^(\d+) mobil (.+) berangkat kosong/.exec(outcome.why) ?? [];
        expect(Number(left)).toBe(Number(empty) * SEATS);
        expect([short, long].sort()).toEqual([...PLACES].sort());
        expect(Number(left)).toBeGreaterThan(0);
      }
    }
  });
});

describe("the temperature of Naufal", () => {
  it("starts with the case of the card", () => {
    const card = feverOf(0);
    expect(card).toEqual([36.8, 37.4, 38.2, 39.1]);
    expect(feverOutcome(card, 0)?.why).toContain("dari 36,8 ke 39,1 derajat");
    expect(feverOutcome(card, 36)).toBeNull();
  });

  it("passes when the line is drawn clearly rising, wherever the axis starts", () => {
    for (const round of ROUNDS) {
      const fever = feverOf(round);
      expect(Math.min(...fever)).toBeGreaterThan(lastOf(FEVER_STARTS));
      expect(Math.max(...fever)).toBeLessThan(FEVER_TOP);
      const seen = FEVER_STARTS.map((start) => feverSeen(fever, start));
      // From 0, 10 and 20 it looks flat; the two closest to the temperatures show it
      expect(seen.slice(0, 3)).toEqual([false, false, false]);
      expect(seen.slice(-2)).toEqual([true, true]);
      for (const start of FEVER_STARTS) {
        const slope = drawnSlope(fever, { start, top: FEVER_TOP });
        // Never on the edge, so that "hampir datar" and "naik" are both true to the eye
        expect(Math.abs(slope - SEEN_SLOPE), `${fever} from ${start}: ${slope}`).toBeGreaterThan(1);
        expect(feverOutcome(fever, start) === null).toBe(slope > SEEN_SLOPE);
      }
    }
  });
});

describe("three charts for the meeting", () => {
  const find = (charts: readonly MeetingChart[], topic: Topic) => charts.find((chart) => chart.topic === topic)!;
  const asSent = ({ parts }: MeetingChart) => parts.map(({ sent }) => sent);
  const choices = ({ starts, tops }: ChartPart): readonly Axis[] => starts.flatMap((start) => tops.map((top) => ({ start, top })));
  /** Every setting the learner can make for one chart, or for the two side by side. */
  const everySetting = ({ parts }: MeetingChart): readonly (readonly Axis[])[] =>
    parts.reduce<readonly (readonly Axis[])[]>((all, part) => all.flatMap((axes) => choices(part).map((axis) => [...axes, axis])), [[]]);
  const passes = (charts: readonly MeetingChart[], axes: (chart: MeetingChart) => readonly Axis[]) =>
    charts.every((chart) => chartResult(chart, axes(chart)).right);

  it("starts with the case of the card", () => {
    const [road, fridge, lamps] = meetingOf(0);
    expect([road.topic, fridge.topic, lamps.topic]).toEqual(["road", "fridge", "lamps"]);
    expect(road.parts[0].sent).toEqual({ start: 90, top: 100 });
    expect(chartResult(road, asSent(road)).label).toBe("Sangir dapat 15 miliar, Pauh Duo 5 miliar.");
    expect(chartResult(fridge, asSent(fridge)).right).toBe(true);
    expect(lamps.parts.map(({ sent, values }) => [sent.top, lastOf(values)])).toEqual([[50, 40], [500, 400]]);
    expect(chartResult(lamps, asSent(lamps)).label).toBe("180 lampu menumpuk di Sangir, 180 lampu jalan Pauh Duo tetap mati.");
  });

  it("can be set right, and not by doing nothing or the same thing everywhere", () => {
    for (const round of ROUNDS) {
      const charts = meetingOf(round);
      expect(passes(charts, honestAxes)).toBe(true);
      expect(passes(charts, asSent)).toBe(false);
      expect(passes(charts, ({ parts }) => parts.map(() => ({ start: 0, top: 500 })))).toBe(false);
      expect(passes(charts, ({ parts }) => parts.map(({ sent }) => ({ ...sent, start: 0 })))).toBe(false);
      expect(passes(charts, ({ parts }) => parts.map(({ starts, tops }) => ({ start: lastOf(starts), top: tops[0] })))).toBe(false);
      for (const { parts } of charts) {
        for (const { sent, starts, tops, values } of parts) {
          expect(starts).toContain(sent.start);
          expect(tops).toContain(sent.top);
          expect(lastOf(starts)).toBeLessThan(Math.min(...values));
          expect(Math.min(...tops)).toBeGreaterThanOrEqual(Math.max(...values));
        }
      }
    }
  });

  it("wants 0 for the bars, the same axis for the pair, and a visible climb for the line", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const charts = meetingOf(round);
      for (const axes of everySetting(find(charts, "road"))) {
        expect(chartResult(find(charts, "road"), axes).right).toBe(axes[0].start === 0);
      }
      for (const [left, right] of everySetting(find(charts, "lamps"))) {
        const same = left.start === right.start && left.top === right.top;
        expect(chartResult(find(charts, "lamps"), [left, right]).right, JSON.stringify([left, right])).toBe(same);
      }
      const fridge = find(charts, "fridge");
      for (const axes of everySetting(fridge)) {
        // Any start will do; only a far too high top hides it
        expect(chartResult(fridge, axes).right).toBe(axes[0].top === 10);
        expect(Math.abs(drawnSlope(fridge.parts[0].values, axes[0]) - SEEN_SLOPE)).toBeGreaterThan(1);
      }
    }
  });

  it("tells the truth for every setting", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const charts = meetingOf(round);
      const road = find(charts, "road");
      const km = road.parts[0].values;
      expect(Math.min(...km) / Math.max(...km)).toBeGreaterThan(0.9); // "hampir sama"
      for (const axes of everySetting(road).filter(([{ start }]) => start > 0)) {
        const money = roadMoney(road, axes[0]);
        // The place with slightly more gets visibly more
        expect(money[0] > money[1]).toBe(km[0] > km[1]);
        const drawn = km.map((value) => drawnHeight(value, axes[0]));
        expect(Math.min(...drawn) / Math.max(...drawn)).toBeLessThan(Math.min(...km) / Math.max(...km));
      }
      const lamps = find(charts, "lamps");
      const dead = lamps.parts.map(({ values }) => lastOf(values));
      for (const axes of everySetting(lamps)) {
        const shares = lampShares(lamps, axes);
        expect(shares[0] + shares[1]).toBe(newLamps(lamps));
        const { right, label } = chartResult(lamps, axes);
        if (right) continue;
        const [, piled, there, missing, dark] = /^(\d+) lampu menumpuk di (.+), (\d+) lampu jalan (.+) tetap mati/.exec(label) ?? [];
        const at = (place: string) => PLACES.findIndex((one) => one === place);
        expect(shares[at(there)] - dead[at(there)]).toBe(Number(piled));
        expect(dead[at(dark)] - shares[at(dark)]).toBe(Number(missing));
        expect(Number(piled)).toBeGreaterThan(0);
      }
    }
  });

  it("hides the misleading charts in other places every time", () => {
    const misleading = (round: number) =>
      meetingOf(round).flatMap((chart, i) => (chartResult(chart, asSent(chart)).right ? [] : [{ topic: chart.topic, i }]));
    for (const round of ROUNDS) {
      const [now, then] = [misleading(round), misleading(round + 1)];
      expect([1, 2]).toContain(now.length);
      expect(then.map(({ topic }) => topic).sort()).not.toEqual(now.map(({ topic }) => topic).sort());
      expect(meetingOf(round + 1).map(({ topic }) => topic)).not.toEqual(meetingOf(round).map(({ topic }) => topic));
    }
    const harmless = ROUNDS.map((round) => [0, 1, 2].find((i) => !misleading(round).some((one) => one.i === i)));
    expect(new Set(harmless).size).toBeGreaterThan(1);
  });
});

it("a second try cannot reuse the first answer", () => {
  for (const round of ROUNDS) {
    const next = round + 1;
    expect(priceCaseOf(next).prices).not.toEqual(priceCaseOf(round).prices);
    expect(carOutcome(fanCaseOf(next), fanCaseOf(round).fans[0] / SEATS)).not.toBeNull();
    expect(feverOf(next)).not.toEqual(feverOf(round));
  }
});
