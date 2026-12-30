import { describe, expect, it } from "vitest";
import {
  BEND_AT,
  CLIFF_METERS,
  FENCE_PLACES,
  HARVEST_CASES,
  ORDER_IDS,
  WATER_CASES,
  WATER_NEED,
  broughtLiters,
  fenceHint,
  fenceOutcome,
  harvestCaseOf,
  harvestHint,
  harvestOutcome,
  inTons,
  orderHint,
  orderOf,
  orderProblem,
  tankEmptyAt,
  topPlace,
  waterCaseOf,
  waterHint,
  waterOutcome,
  writeHarvest,
  type HarvestNote,
} from "./kelas-1-2";
import { writeNumber } from "./calculator";
import { expectClearHint } from "./hint-rules";

const ROUNDS = [0, 1, 2, 3, 4, 5];
const sum = (numbers: readonly number[]) => numbers.reduce((a, b) => a + b, 0);

describe("the fence", () => {
  it("is long enough only when the sheets are counted in meters", () => {
    expect(CLIFF_METERS).toBe(600);
    expect(fenceOutcome(600)).toBeNull();
  });

  it("stops before the bend when the bare numbers are added up", () => {
    const careless = sum(FENCE_PLACES.map(({ recap }) => recap));
    expect(careless).toBe(300);
    expect(careless).toBeLessThan(BEND_AT);
    expect(fenceOutcome(careless)).toEqual({
      label: "Pagarnya habis sebelum tikungan.",
      why: expect.stringContaining("terpasang 100 meter, persis angka di rekap"),
    });
  });

  it("tells for every other amount where the fence ends, without the missing meters", () => {
    expect(fenceOutcome(50)?.why).toContain("belum ada pagar");
    expect(fenceOutcome(200)?.why).toContain("belum ada pagar");
    expect(fenceOutcome(450)?.why).toContain("terpasang 250 meter.");
    expect(fenceOutcome(BEND_AT)?.label).toContain("sebelum tikungan");
    expect(fenceOutcome(BEND_AT + 1)?.label).toContain("di tengah tikungan");
    expect(fenceOutcome(1200)?.label).toContain("kebanyakan");
    for (const ordered of [100, 350, 550, 900]) {
      expect(fenceOutcome(ordered)?.why).not.toContain(String(Math.abs(600 - ordered)));
    }
  });

  it("hints at one part of the same fence, and never at the total or the meters of the sheets", () => {
    const orders = [0.5, 250.5, 1200, 2400, ...Array.from({ length: 999 }, (_, i) => i + 1)].filter((n) => n !== 600);
    for (const ordered of orders) {
      const hint = fenceHint(ordered);
      expectClearHint(hint, String(ordered));
      const text = `${hint.explain} ${hint.ask}`;
      expect(text).toContain(writeNumber(ordered));
      // The figures that are still to be found, unless the learner's own order leads to them
      if (ordered !== 400 && ordered !== 600 + 200) expect(text).not.toMatch(/(?<![\d.,])(400|600)(?![\d,])/);
      const rest = text.match(/Sisanya (\S+) meter/);
      if (rest) expect(rest[1]).toBe(writeNumber(ordered - 200));
      if (text.includes("belum ada yang tersisa")) expect(ordered).toBeLessThanOrEqual(200);
    }
    expect(fenceHint(300).explain).toContain("120 + 80 + 100");
    expect(fenceHint(1200).explain).toContain("300 × 4");
  });
});

describe("water for the shelter", () => {
  it("is short by the figures of the card in the first case", () => {
    expect(broughtLiters(WATER_CASES[0])).toBe(350);
    expect(waterOutcome(WATER_CASES[0], 150)).toBeNull();
    expect(waterOutcome(WATER_CASES[0], 0)).toEqual({
      label: "Pukul 14 baknya sudah kosong.",
      why: "Isi satu jerigennya 20, 10, dan 5 liter, jadi yang datang 350 liter.",
    });
  });

  it("accepts the reasoned answer in every case, and there is always something missing", () => {
    for (const current of WATER_CASES) {
      const short = WATER_NEED - broughtLiters(current);
      expect(short).toBeGreaterThan(0);
      expect(waterOutcome(current, short)).toBeNull();
      expect(waterOutcome(current, short - 1)?.label).toMatch(/^Pukul \d+ baknya sudah kosong\.$/);
      expect(waterOutcome(current, short + 20)?.label).toBe("20 liter tidak muat di bak.");
    }
  });

  it("looks like enough when every jerigen is taken for the one that is written down", () => {
    for (const { jerigens, nagari } of WATER_CASES) {
      const written = nagari.filter((one) => one.written);
      expect(written).toHaveLength(1);
      expect(jerigens * 3 * written[0].liters).toBeGreaterThanOrEqual(WATER_NEED);
    }
  });

  it("cannot be right by accident without all the calls", () => {
    for (const current of WATER_CASES) {
      const { jerigens, nagari } = current;
      const answer = (liters: readonly number[]) => Math.max(0, WATER_NEED - jerigens * sum(liters));
      const contents = nagari.map(({ liters }) => liters);
      // One content for all, whichever it is
      for (let liters = 0; liters <= 40; liters++) {
        expect(waterOutcome(current, answer([liters, liters, liters]))).not.toBeNull();
      }
      contents.forEach((_, unknown) => {
        const known = contents.filter((_, i) => i !== unknown);
        // One nagari not called: left out, or taken for one of the others
        for (const guess of [0, ...known]) {
          expect(waterOutcome(current, answer([...known, guess]))).not.toBeNull();
        }
      });
    }
  });

  it("explains the water of the case, and only calls a nagari unknown that was neither written nor phoned", () => {
    for (const current of WATER_CASES) {
      const { jerigens, nagari } = current;
      const short = WATER_NEED - broughtLiters(current);
      for (const phoned of [[], [0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]]) {
        const unknown = nagari.filter(({ written }, i) => !written && !phoned.includes(i));
        for (const extra of [0, 1, 50, short - 1, short + 1, 300, 1000, 12.5]) {
          const hint = waterHint(current, extra, phoned);
          const { explain } = hint;
          const where = `${extra}, phoned ${phoned}: ${explain}`;
          expectClearHint(hint, where);
          expect(explain, where).toContain(writeNumber(extra));
          if (unknown.length > 0) {
            expect(explain, where).toContain(`Catatan ${unknown.map(({ name }) => name).join(" dan ")}`);
            // What the others hold is told only by the result card
            expect(explain, where).not.toContain(String(short));
            const all = explain.match(/berisi (\d+) liter seperti di (.+): (\d+) liter/);
            if (extra === 0) {
              const written = nagari.find(({ name }) => name === all![2])!;
              expect([written.written, written.liters, 3 * jerigens * written.liters], where).toEqual([true, Number(all![1]), Number(all![3])]);
              expect(Number(all![3]), where).toBeGreaterThanOrEqual(WATER_NEED);
            }
          } else {
            const told = nagari.map(({ name }) => Number(explain.match(new RegExp(`${name}[^,]*? (\\d+) liter`))![1]));
            expect(told, where).toEqual(nagari.map(({ liters }) => liters * jerigens));
            expect(explain, where).toContain(`masih kurang ${short} liter`);
          }
        }
      }
    }
  });

  it("empties the tank within the day, later with more water", () => {
    expect([0, 350, 499].map(tankEmptyAt)).toEqual([6, 14, 17]);
    expect(tankEmptyAt(WATER_NEED)).toBeNull();
  });

  it("brings another shortage on a retry", () => {
    for (const round of ROUNDS) {
      expect(broughtLiters(waterCaseOf(round + 1))).not.toBe(broughtLiters(waterCaseOf(round)));
    }
  });
});

describe("the column in ton", () => {
  const copied = (notes: readonly HarvestNote[]) => notes.map(({ amount }) => amount);
  const onlyKg = (notes: readonly HarvestNote[]) =>
    notes.map((note) => (note.unit === "kg" ? inTons(note) : note.amount));
  const at = (notes: readonly HarvestNote[], row: number | null | undefined) =>
    row === null || row === undefined ? row : notes[row].place;

  it("holds the figures of the card in the first case", () => {
    const [first] = HARVEST_CASES;
    expect(first.map(inTons)).toEqual([0.9, 1.2, 4, 2.5]);
    expect(at(first, harvestOutcome(first, copied(first))?.builtAt)).toBe("Sangir Jujuan");
    expect(at(first, harvestOutcome(first, onlyKg(first))?.builtAt)).toBe("Sungai Pagu");
    expect(harvestOutcome(first, copied(first))?.why).toBe(
      "Kopi Pauh Duo paling banyak, dan sekarang kehujanan. Di tabelmu Sangir Jujuan 2.500 ton, di catatannya 2.500 kg."
    );
  });

  it("accepts the converted column, and sends both careless ways to two other places", () => {
    for (const notes of HARVEST_CASES) {
      const real = notes.map(inTons);
      expect(harvestOutcome(notes, real)).toBeNull();
      const places = [real, copied(notes), onlyKg(notes)].map(topPlace);
      expect(new Set(places).size).toBe(3);
      expect(harvestOutcome(notes, copied(notes))?.builtAt).toBe(places[1]);
      expect(harvestOutcome(notes, onlyKg(notes))?.builtAt).toBe(places[2]);
      // The right card says that a figure under 1 is not a mistake
      expect(Math.min(...real)).toBeLessThan(1);
    }
  });

  it("points at a row that really differs, whatever was typed", () => {
    for (const notes of HARVEST_CASES) {
      const real = notes.map(inTons);
      for (let row = 0; row < real.length; row++) {
        for (const value of [0, 0.01, 1, 3, 4, 5, 12, 5000]) {
          const typed = real.map((ton, i) => (i === row ? value : ton));
          const outcome = harvestOutcome(notes, typed);
          if (value === real[row]) expect(outcome).toBeNull();
          else expect(outcome?.row).toBe(row);
        }
      }
    }
  });

  it("works out the row of the result card, with the figure that was typed", () => {
    for (const notes of HARVEST_CASES) {
      notes.forEach((note, row) => {
        for (const value of [note.amount, note.amount / 100, note.amount * 10, 0, 0.004, 5000]) {
          const typed = notes.map(inTons).map((ton, i) => (i === row ? value : ton));
          const outcome = harvestOutcome(notes, typed);
          if (!outcome) continue;
          const hint = harvestHint(notes[outcome.row], typed[outcome.row]);
          const where = `${writeHarvest(note)} as ${value}: ${hint.explain}`;
          expectClearHint(hint, where);
          for (const part of [note.place, writeNumber(value), writeNumber(note.amount)]) expect(hint.explain, where).toContain(part);
          expect(hint.explain.includes("kamu menyalin"), where).toBe(note.unit !== "ton" && value === note.amount);
          if (note.unit !== "ton") {
            const [, inOne, tons] = hint.explain.match(/Satu ton itu (\S+) .* (\S+) ton\.$/)!;
            expect([inOne, tons], where).toEqual([note.unit === "kg" ? "1.000" : "10", writeNumber(inTons(note))]);
          }
        }
      });
    }
  });

  it("has a consequence when the right place is on top but another figure is off", () => {
    const outcome = (typed: readonly number[]) => harvestOutcome(HARVEST_CASES[0], typed);
    expect(outcome([0.09, 1.2, 4, 2.5])?.label).toBe("Truk yang datang ke Sangir terlalu kecil.");
    expect(outcome([0.9, 1.2, 40, 2.5])?.label).toBe("Truk yang datang ke Pauh Duo terlalu besar.");
  });

  it("builds nothing while two places share the top", () => {
    const outcome = harvestOutcome(HARVEST_CASES[0], [0.9, 4, 4, 2.5]);
    expect(outcome).toMatchObject({ builtAt: null, row: 1 });
    expect(outcome?.why).toContain("Sungai Pagu dan Pauh Duo sama-sama");
  });

  it("brings other figures, and another place on top, on a retry", () => {
    for (const round of ROUNDS) {
      const [now, next] = [harvestCaseOf(round), harvestCaseOf(round + 1)];
      expect(topPlace(next.map(inTons))).not.toBe(topPlace(now.map(inTons)));
      next.forEach((note, i) => expect(inTons(note)).not.toBe(inTons(now[i])));
    }
  });
});

describe("three orders", () => {
  const numbersIn = (text: string) => (text.match(/\d+/g) ?? []).map(Number);

  it("asks for the totals of the card first", () => {
    expect(ORDER_IDS.map((id) => orderOf(id, 0).total)).toEqual([2800, 350, 145]);
    expect(orderProblem(orderOf("road", 0), 802)).toBe("1.998 m jalan tetap berlubang.");
    expect(orderProblem(orderOf("blankets", 0), 70)).toBe("75 orang kedinginan malam ini.");
  });

  it("accepts the right total and not the numbers of the note added up", () => {
    for (const round of ROUNDS) {
      for (const id of ORDER_IDS) {
        const order = orderOf(id, round);
        expect(orderProblem(order, order.total)).toBeNull();
        expect(orderProblem(order, sum(numbersIn(order.note)))).not.toBeNull();
        expect(orderProblem(order, 0)).not.toBeNull();
        expect(orderProblem(order, order.total * 2)).toMatch(/tidak/);
      }
    }
  });

  it("does not accept sacks of one size, or a guessed size of a family", () => {
    for (const round of ROUNDS) {
      const [big, , small] = numbersIn(orderOf("rice", round).note);
      for (const size of [25, 50]) expect(orderProblem(orderOf("rice", round), (big + small) * size)).not.toBeNull();
      const [, people, families] = [0, ...numbersIn(orderOf("blankets", round).note)];
      for (let size = 1; size <= 8; size++) {
        expect(orderProblem(orderOf("blankets", round), people + families * size)).not.toBeNull();
      }
    }
  });

  it("follows what was sent back to the figures of the order", () => {
    for (const round of ROUNDS) {
      for (const id of ORDER_IDS) {
        const order = orderOf(id, round);
        const [a, b, c] = numbersIn(order.note);
        const parts = id === "rice" ? [a, c] : [a, b];
        const added = sum(parts);
        for (const asked of [false, true]) {
          for (const sent of [added, order.total - 1, order.total + 40, order.total / 1000, 0, 5000]) {
            const hint = orderHint(id, round, sent, asked);
            const where = `${id} ${round}, ${sent}, asked ${asked}: ${hint.explain}`;
            expectClearHint(hint, where);
            for (const part of [sent, ...(id === "blankets" && asked ? [a] : parts)]) expect(hint.explain, where).toContain(writeNumber(part));
            const inFamilies = numbersIn(order.answer)[1];
            if (id === "road" && sent !== added) expect(hint.explain, where).toContain(`${writeNumber(order.total - a)} m.`);
            if (id === "rice" && sent !== added) {
              const [, , big, , , small] = numbersIn(hint.explain);
              expect(big + small, where).toBe(order.total);
            }
            // Who did not phone is not told the figure: the question leads to the phone
            if (id === "blankets") expect(numbersIn(hint.explain.replace(/\./g, "")).includes(inFamilies), where).toBe(asked);
          }
        }
      }
    }
  });

  it("brings another total on a retry", () => {
    for (const round of ROUNDS) {
      for (const id of ORDER_IDS) expect(orderOf(id, round + 1).total).not.toBe(orderOf(id, round).total);
    }
  });
});
