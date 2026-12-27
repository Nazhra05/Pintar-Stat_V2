import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  BOATS,
  CALLS,
  HANDOVERS,
  KECAMATAN,
  NIGHTS,
  PUMP_CASES,
  SHELTER_RECAPS,
  averageOf,
  boatsGoTo,
  cellValue,
  cellWords,
  clockAt,
  handoverHint,
  handoverOf,
  handoverResults,
  handoverRight,
  kitchenHint,
  kitchenOutcome,
  knownSoFar,
  measured,
  nightHint,
  nightLooks,
  nightOf,
  nightOutcome,
  phoneAnswer,
  pumpCaseOf,
  pumpHint,
  pumpOutcome,
  recapTotal,
  shelterRecapOf,
  toldInBook,
  typeInCell,
  type Cell,
  type GaugedPlace,
  type Handover,
  type HandoverReport,
  type Night,
  type ShelterRecap,
} from "./kelas-1-4";

const ROUNDS = [0, 1, 2, 3, 4, 5];
const ANYWHERE = Array.from({ length: 251 }, (_, n) => n);
const sum = (numbers: readonly number[]) => numbers.reduce((a, b) => a + b, 0);
const write = (value: number | null): Cell => (value === null ? null : String(value));
/** Every way to fill `length` places from `options`. */
function fillings<T>(options: readonly T[], length: number): readonly (readonly T[])[] {
  return length === 0 ? [[]] : fillings(options, length - 1).flatMap((rest) => options.map((one) => [...rest, one]));
}

describe("a cell on the board", () => {
  it("keeps never touched, emptied and 0 apart", () => {
    const cells: readonly Cell[] = [null, "", "0"];
    expect(cells.map(cellWords)).toEqual(["belum diisi", "dikosongkan", "tertulis 0"]);
    expect(cells.map(cellValue)).toEqual([null, null, 0]);
  });

  it("takes digits only, and is emptied rather than untouched afterwards", () => {
    expect(typeInCell("1a2-")).toBe("12");
    expect(typeInCell("")).toBe("");
  });
});

describe("the board of tonight", () => {
  const thoughtful = ({ places }: Night) => places.map(({ reported }) => write(reported));
  const silentRow = ({ places }: Night) => places.findIndex(({ reported }) => reported === null);
  const dryRow = ({ places }: Night) => places.findIndex(({ houses }) => houses === 0);
  const withRow = (board: readonly Cell[], row: number, cell: Cell) => board.map((one, i) => (i === row ? cell : one));

  it.each(NIGHTS.map((night, i) => [i, night] as const))("night %i has one silent row below one true 0", (_, night) => {
    expect(night.places.filter(({ reported }) => reported === null)).toHaveLength(1);
    expect(night.places.filter(({ houses }) => houses === 0)).toHaveLength(1);
    expect(silentRow(night)).toBeGreaterThan(dryRow(night));
    expect(night.places[silentRow(night)].houses).toBeGreaterThan(0);
    expect([...night.arrivals, silentRow(night)].sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it.each(ROUNDS)("round %i: what was heard, and nothing for who was silent, reaches everybody", (round) => {
    const night = nightOf(round);
    for (const nothing of [null, ""]) {
      const board = withRow(thoughtful(night), silentRow(night), nothing);
      expect(nightOutcome(night, board)).toBeNull();
      expect(nightLooks(night, board).filter((look) => look === "helped")).toHaveLength(BOATS);
    }
  });

  it.each(ROUNDS)("round %i: a 0 for who was silent leaves a boat at the post", (round) => {
    const night = nightOf(round);
    const board = withRow(thoughtful(night), silentRow(night), "0");
    expect(boatsGoTo(board)).toHaveLength(BOATS - 1);
    expect(nightLooks(night, board)[silentRow(night)]).toBe("waiting");
    expect(nightOutcome(night, board)?.why).toContain("satu perahu di pos");
  });

  it.each(ROUNDS)("round %i: an empty row for the true 0 sends the last boat to dry houses", (round) => {
    const night = nightOf(round);
    const board = withRow(thoughtful(night), dryRow(night), null);
    expect(nightLooks(night, board)[dryRow(night)]).toBe("dry-visited");
    expect(nightOutcome(night, board)?.label).toContain(night.places[silentRow(night)].name);
    expect(nightOutcome(night, board)?.why).toContain("masih kosong");
  });

  it("only passes with exactly what was heard, and tells what the drawing shows", () => {
    for (const night of NIGHTS) {
      const right = thoughtful(night);
      for (const wrong of fillings<Cell | "right">(["right", null, "0", "1", "99"], 5)) {
        const board = wrong.map((cell, row) => (cell === "right" ? right[row] : cell));
        const outcome = nightOutcome(night, board);
        const same = board.every((cell, row) => cellValue(cell) === night.places[row].reported);
        expect(outcome === null).toBe(same);
        const waiting = night.places.filter((_, row) => nightLooks(night, board)[row] === "waiting");
        if (waiting.length > 0) {
          expect(waiting.map(({ name, houses }) => `Di ${name}, ${houses} rumah menunggu sampai pagi.`)).toContain(
            outcome!.label
          );
        }
        if (outcome) expect(outcome.label + outcome.why).not.toMatch(/null|undefined|NaN|kabarnya 0|masuk 0/);
      }
    }
  });

  it("does not take the same thing in every row, nor the board of the night before", () => {
    for (const round of ROUNDS) {
      const night = nightOf(round);
      for (const cell of [null, "", ...ANYWHERE.map(String)]) {
        expect(nightOutcome(night, night.places.map(() => cell))).not.toBeNull();
      }
      expect(nightOutcome(nightOf(round + 1), thoughtful(night))).not.toBeNull();
    }
  });

  it("tells in the hint about the place of the result card, with what was heard and what stood on the board", () => {
    for (const [round, night] of NIGHTS.entries()) {
      const right = thoughtful(night);
      const silent = night.places[silentRow(night)].name;
      for (const wrong of fillings<Cell | "right">(["right", null, "", "0", "2", "99"], 5)) {
        const board = wrong.map((cell, row) => (cell === "right" ? right[row] : cell));
        const outcome = nightOutcome(night, board);
        if (!outcome) continue;
        const where = `${round}: ${board}`;
        const { explain, ask } = nightHint(night, board);
        expectClearHint({ explain, ask }, where);
        const about = night.places.find(({ name }) => (outcome.label + outcome.why).includes(` ${name}`))!;
        expect(explain, where).toContain(about.name);

        const [, name, time, heard, written] =
          explain.match(/^Kabar (.+) ada di daftar radio jam ([\d.]+): (\d+|tidak ada) rumah yang terendam\. Di papanmu barisnya (kosong|berisi \d+)/) ?? [];
        if (name) {
          const row = night.places.findIndex((place) => place.name === name);
          expect(clockAt(night.arrivals.indexOf(row))).toBe(time);
          expect(night.places[row].reported).toBe(heard === "tidak ada" ? 0 : Number(heard));
          expect(cellValue(board[row])).toBe(written === "kosong" ? null : Number(written.slice(7)));
          expect(cellValue(board[row])).not.toBe(night.places[row].reported);
        } else if (explain.includes("satu dari empat perahu")) {
          expect(explain.startsWith(night.places[dryRow(night)].name), where).toBe(true);
          // Without it there is a boat for the place it names
          const repaired = nightLooks(night, withRow(board, dryRow(night), "0"));
          expect(night.places.some((place, row) => explain.endsWith(`untuk ${place.name}.`) && repaired[row] === "helped"), where).toBe(true);
        } else {
          expect(explain, where).toContain(`Kamu menulis ${cellValue(board[silentRow(night)])}`);
          expect(explain, where).toContain(silent);
          // The answer is the same every night: only asked
          expect(explain + ask).not.toContain("kosong");
        }
      }
    }
  });

  it("moves the clock by half an hour per report", () => {
    expect([0, 1, 2, 3, 4].map(clockAt)).toEqual(["19.00", "19.30", "20.00", "20.30", "21.00"]);
  });
});

describe("breakfast for the shelters", () => {
  const send = (recap: ShelterRecap, calls: Parameters<typeof knownSoFar>[1]) => {
    const { people, kecamatan } = knownSoFar(recap, calls);
    return kitchenOutcome(recap, calls, people, kecamatan);
  };
  const callAbsent = ({ absent }: ShelterRecap) => absent.slice(0, CALLS).map(({ name }) => name);

  it.each(SHELTER_RECAPS.map((recap, i) => [i, recap] as const))("recap %i and who is absent make seven", (_, recap) => {
    const names = [...recap.rows, ...recap.absent].map(({ name }) => name);
    expect([...names].sort()).toEqual([...KECAMATAN].sort());
    expect(recap.rows.filter(({ people }) => people === 0)).toHaveLength(1);
    expect(recap.absent.some(({ answers }) => answers)).toBe(true);
    expect(recap.absent.every(({ people }) => people > 0)).toBe(true);
  });

  it("has the figures of the card in the first round", () => {
    const recap = shelterRecapOf(0);
    expect(recapTotal(recap)).toBe(150);
    expect(kitchenOutcome(recap, [], 150, 7)?.label).toBe("80 orang tidak kebagian sarapan.");
    expect(knownSoFar(recap, callAbsent(recap))).toMatchObject({ people: 200, kecamatan: 6 });
  });

  it.each(ROUNDS)("round %i: calling who is absent and sending what is known feeds everybody", (round) => {
    const recap = shelterRecapOf(round);
    const names = recap.absent.map(({ name }) => name);
    for (const a of names) {
      for (const b of names) {
        if (names.length > 1 && a === b) continue;
        expect(send(recap, [a, b])).toBeNull();
      }
    }
  });

  it.each(ROUNDS)("round %i: the total of the recap as if it were everybody", (round) => {
    const recap = shelterRecapOf(round);
    const outcome = kitchenOutcome(recap, [], recapTotal(recap), KECAMATAN.length);
    expect(outcome?.label).toBe(`${sum(recap.absent.map(({ people }) => people))} orang tidak kebagian sarapan.`);
    for (const { name } of recap.absent) expect(outcome?.why).toContain(name);
  });

  it.each(ROUNDS)("round %i: a true answer without looking for who is absent is asked about, not passed", (round) => {
    const recap = shelterRecapOf(round);
    expect(send(recap, [])).toMatchObject({ look: "asking", goOn: true });
    const present = recap.rows.map(({ name }) => name);
    expect(send(recap, [present[0]])).toMatchObject({ look: "asking", goOn: true });
    expect(send(recap, [present[0], present[1]])).toMatchObject({ look: "asking", goOn: false });
  });

  it.each(ROUNDS)("round %i: who reported 0 counts as having reported", (round) => {
    const recap = shelterRecapOf(round);
    const calls = callAbsent(recap);
    const { people, kecamatan } = knownSoFar(recap, calls);
    const zero = recap.rows.find((row) => row.people === 0)!;
    expect(kitchenOutcome(recap, calls, people, kecamatan - 1)?.why).toContain(`${zero.name} juga sudah lapor`);
  });

  it.each(ROUNDS)("round %i: an answer on the phone that is left out is missed at breakfast", (round) => {
    const recap = shelterRecapOf(round);
    const calls = callAbsent(recap);
    const { people, kecamatan, reached } = knownSoFar(recap, calls);
    const outcome = kitchenOutcome(recap, calls, recapTotal(recap), Math.min(kecamatan, KECAMATAN.length - 1));
    expect(outcome?.label).toBe(`${people - recapTotal(recap)} orang tidak kebagian sarapan.`);
    expect(outcome?.why).toContain(reached.at(-1));
  });

  it("only passes with what is known, and never tells of nobody or of less than nobody", () => {
    for (const recap of SHELTER_RECAPS) {
      for (const calls of [[], callAbsent(recap).slice(0, 1), callAbsent(recap), [recap.rows[0].name]]) {
        const known = knownSoFar(recap, calls);
        for (const people of [0, recapTotal(recap), known.people - 1, known.people, known.people + 1, 999]) {
          for (const kecamatan of [0, 1, 4, 5, 6, 7, 8]) {
            const outcome = kitchenOutcome(recap, calls, people, kecamatan);
            if (outcome === null) expect([people, kecamatan]).toEqual([known.people, known.kecamatan]);
            else expect(outcome.label + outcome.why).not.toMatch(/-\d|\b0 orang|undefined|NaN|: \.|jawaban {2}/);
          }
        }
      }
    }
  });

  it("does not take one number for everything, nor the answer of the time before", () => {
    for (const round of ROUNDS) {
      const recap = shelterRecapOf(round);
      const next = shelterRecapOf(round + 1);
      for (const n of ANYWHERE) expect(kitchenOutcome(recap, callAbsent(recap), n, n)).not.toBeNull();
      const { people, kecamatan } = knownSoFar(recap, callAbsent(recap));
      expect(kitchenOutcome(next, callAbsent(next), people, kecamatan)).not.toBeNull();
    }
  });

  it("works out in the hint where the figures came from, and names nobody when the recap stays", () => {
    for (const recap of SHELTER_RECAPS) {
      const pairs = KECAMATAN.flatMap((a) => KECAMATAN.filter((b) => a !== b).map((b) => [a, b]));
      for (const calls of [[], ...KECAMATAN.map((name) => [name]), ...pairs]) {
        const known = knownSoFar(recap, calls);
        for (const people of [0, recapTotal(recap), known.people - 1, known.people, known.people + 1, 1234]) {
          for (const kecamatan of [0, 1, 4, 5, 6, 7, 8, 40]) {
            const outcome = kitchenOutcome(recap, calls, people, kecamatan);
            if (!outcome) continue;
            const where = `${calls}: ${people} from ${kecamatan}`;
            const { explain, ask } = kitchenHint(recap, calls, people, kecamatan);
            expectClearHint({ explain, ask }, where);
            const absent = recap.absent.map(({ name }) => name);
            if (outcome.goOn) {
              for (const name of absent) expect(explain + ask, where).not.toContain(name);
              expect(explain).toContain(`menelepon ${CALLS - calls.length} kali`);
            } else if (people !== known.people) {
              expect(explain, where).toContain(`${recapTotal(recap)} orang`);
              expect(explain, where).toContain(`Kamu mengirim ${people === 1234 ? "1.234" : people}`);
              for (const name of known.reached) expect(explain, where).toContain(name);
              if (known.reached.length > 0) expect(explain, where).toContain(`jadi ${known.people}`);
            } else if (kecamatan !== known.kecamatan) {
              expect(explain, where).toContain(`jadi ${known.kecamatan} kecamatan. Kamu menulis ${kecamatan}.`);
              if (kecamatan > known.kecamatan) for (const name of absent) expect(explain, where).toContain(name);
              else expect(explain).toContain(recap.rows.find((row) => row.people === 0)!.name);
            } else {
              for (const name of absent) expect(explain.includes(name), where).toBe(!calls.includes(name));
              for (const { name } of recap.rows) {
                expect(explain.split(", padahal")[0].match(new RegExp(`${name}(?= dan|$)`)) !== null, where).toBe(calls.includes(name));
              }
            }
          }
        }
      }
    }
  });

  it("answers on the phone what is true", () => {
    const recap = shelterRecapOf(0);
    expect(phoneAnswer(recap, "Sangir")).toBe("Tetap 40 orang");
    expect(phoneAnswer(recap, "Pauh Duo")).toBe("Tetap tidak ada pengungsi");
    expect(phoneAnswer(recap, "Sangir Balai Janggo")).toBe("Di sini 50 orang");
    expect(phoneAnswer(recap, "Koto Parik Gadang Diateh")).toBe("Tidak tersambung");
  });
});

describe("one pump", () => {
  const thoughtful = (places: readonly GaugedPlace[]) => places.map((place) => averageOf(measured(place)));
  const silentAsZero = (places: readonly GaugedPlace[]) =>
    places.map(({ gauges }) => averageOf(gauges.map((one) => one ?? 0)));
  const zeroLeftOut = (places: readonly GaugedPlace[]) =>
    places.map((place) => averageOf(measured(place).filter((one) => one > 0)));
  const bothMistakes = (places: readonly GaugedPlace[]) =>
    places.map((place) =>
      place.gauges.includes(null) ? silentAsZero([place])[0] : zeroLeftOut([place])[0]
    );
  const silentPlace = (places: readonly GaugedPlace[]) => places.findIndex(({ gauges }) => gauges.includes(null));
  const zeroPlace = (places: readonly GaugedPlace[]) => places.findIndex(({ gauges }) => gauges.includes(0));

  it.each(PUMP_CASES.map((places, i) => [i, places] as const))("case %i can be done in the head", (_, places) => {
    const real = thoughtful(places);
    expect(real.every(Number.isInteger)).toBe(true);
    expect(real.indexOf(Math.max(...real))).toBe(silentPlace(places));
    expect(new Set(real).size).toBe(3);
    // The morning does not contradict the average of who had reported
    const place = places[silentPlace(places)];
    expect(place.later).toHaveLength(place.gauges.filter((one) => one === null).length);
    expect(averageOf([...measured(place), ...place.later])).toBe(real[silentPlace(places)]);
  });

  it.each(ROUNDS)("round %i: dividing by who has reported passes", (round) => {
    expect(pumpOutcome(pumpCaseOf(round), thoughtful(pumpCaseOf(round)))).toBeNull();
  });

  it.each(ROUNDS)("round %i: every careless average sends the pump to the place with the true 0", (round) => {
    const places = pumpCaseOf(round);
    for (const careless of [silentAsZero, zeroLeftOut, bothMistakes]) {
      const typed = careless(places).map((one) => Math.round(one * 100) / 100); // as the calculator writes it
      expect(pumpOutcome(places, typed)?.sentTo).toBe(zeroPlace(places));
    }
    expect(pumpOutcome(places, silentAsZero(places))?.why).toContain("ikut terhitung sebagai 0");
    expect(pumpOutcome(places, zeroLeftOut(places))?.why).toContain("tidak ikut dihitung");
  });

  it("divides in the hint by who has reported, and finds the division behind the typed figure", () => {
    for (const [round, places] of PUMP_CASES.entries()) {
      for (const [row, place] of places.entries()) {
        const total = sum(measured(place));
        const n = measured(place).length;
        for (const typed of [silentAsZero([place])[0], zeroLeftOut([place])[0], total, 0, 999, 12.34]) {
          const outcome = pumpOutcome(places, thoughtful(places).with(row, Math.round(typed * 100) / 100));
          if (!outcome) continue;
          expect(outcome.row).toBe(row);
          const hint = pumpHint(place, Math.round(typed * 100) / 100);
          expectClearHint(hint, `${round} ${place.name} ${typed}`);
          expect(hint.explain).toContain(`Di ${place.name} ada ${n} tongkat`);
          expect(hint.explain).toContain(`Jumlahnya ${total}, dibagi ${n} jadi ${total / n} cm.`);
          if (typed === total) expect(hint.explain).toContain("belum dibagi");
          else if (typed === total / 4) expect(hint.explain).toContain(`itu ${total} dibagi 4`);
          else if (typed === total / (n - 1)) expect(hint.explain).toContain(`itu ${total} dibagi ${n - 1}`);
          else expect(hint.explain).not.toContain("itu ");
        }
      }
    }
  });

  it("has a text of its own for the right place with a wrong average", () => {
    const places = pumpCaseOf(0);
    expect(pumpOutcome(places, [50, 65, 60])).toMatchObject({ sentTo: 1, row: 1 });
    expect(pumpOutcome(places, [50, 65, 60])?.label).toContain("Regu bertanya soal angkamu");
    expect(pumpOutcome(places, [70, 70, 60])).toMatchObject({ sentTo: null, row: 0 });
  });

  it("does not take one number for everything, nor the answer of the time before", () => {
    for (const round of ROUNDS) {
      const places = pumpCaseOf(round);
      for (const n of ANYWHERE) expect(pumpOutcome(places, [n, n, n])).not.toBeNull();
      expect(pumpOutcome(pumpCaseOf(round + 1), thoughtful(places))).not.toBeNull();
    }
  });
});

describe("the board of a colleague", () => {
  const thoughtful = (handover: Handover, nothing: Cell = ""): HandoverReport => {
    const { houses, kecamatan } = toldInBook(handover);
    return {
      board: handover.rows.map(({ message }) => (message === null ? nothing : String(message))),
      total: houses,
      reported: kecamatan,
      outOf: KECAMATAN.length,
    };
  };
  const problems = (handover: Handover, report: HandoverReport) =>
    handoverResults(handover, report).filter(({ problem }) => problem !== null);
  const changed = (handover: Handover, name: string, cell: Cell): HandoverReport => ({
    ...thoughtful(handover),
    board: thoughtful(handover).board.map((one, i) => (handover.rows[i].name === name ? cell : one)),
  });

  it.each(HANDOVERS.map((handover, i) => [i, handover] as const))("board %i holds every trap", (_, handover) => {
    const names = [...handover.rows, ...handover.absent].map(({ name }) => name);
    expect([...names].sort()).toEqual([...KECAMATAN].sort());
    const { rows } = handover;
    expect(rows.some(({ left, message }) => left === "0" && message === null)).toBe(true);
    expect(rows.some(({ left, message }) => left === null && message === 0)).toBe(true);
    expect(rows.some(({ left, message }) => left === "0" && message === 0)).toBe(true);
    expect(rows.some(({ left, message }) => Number(left) > 0 && message === null)).toBe(true);
    // Who stayed silent has houses under water, and more than the figure of last year
    expect(rows.every(({ left, message, houses }) => message !== null || houses > Number(left))).toBe(true);
  });

  it("has the figures of the card in the first round", () => {
    const handover = handoverOf(0);
    expect(toldInBook(handover)).toEqual({ houses: 35, kecamatan: 4 });
    expect(sum(handover.rows.map(({ left }) => Number(left)))).toBe(50);
  });

  it.each(ROUNDS)("round %i: the book followed row by row, and seven in all, passes", (round) => {
    for (const nothing of [null, ""]) {
      expect(handoverRight(handoverOf(round), thoughtful(handoverOf(round), nothing))).toBe(true);
    }
  });

  it.each(ROUNDS)("round %i: the board sent as it was found goes wrong in three rows and for everybody who is not on it", (round) => {
    const handover = handoverOf(round);
    const report = {
      board: handover.rows.map(({ left }) => left),
      total: sum(handover.rows.map(({ left }) => Number(left))),
      reported: handover.rows.length,
      outOf: handover.rows.length,
    };
    expect(handoverRight(handover, report)).toBe(false);
    expect(problems(handover, report)).toHaveLength(3 + handover.absent.length);
  });

  it("tells per row what came of it", () => {
    const handover = handoverOf(0);
    const only = (name: string, cell: Cell) => problems(handover, changed(handover, name, cell));
    expect(only("Pauh Duo", "0")).toMatchObject([{ name: "Pauh Duo", look: "waiting" }]);
    expect(only("Sangir Jujuan", null)).toMatchObject([{ name: "Sangir Jujuan", look: "dry-visited" }]);
    expect(only("Sangir Batang Hari", "15")[0].problem).toContain("angka tahun lalu, malam ini 40 rumah");
    expect(only("Sangir Batang Hari", "16")[0].problem).not.toContain("tahun lalu");
    expect(only("Sangir", "0")).toMatchObject([{ look: "waiting" }]);
    expect(only("Sangir", "")).toMatchObject([{ look: "helped" }]);
    expect(only("Sangir", "9")).toMatchObject([{ look: "short" }]);
  });

  it("tells in the hint about the first row that went wrong, else who is not on the board, else the sums", () => {
    for (const handover of HANDOVERS) {
      const right = thoughtful(handover);
      const { rows, absent } = handover;
      for (const [i, { name, message, left }] of rows.entries()) {
        for (const cell of [null, "", "0", "1", "99", left]) {
          const report = { ...right, outOf: 6, board: right.board.map((one, row) => (row < i ? one : row === i ? cell : "7")) };
          const [first] = problems(handover, report);
          const { explain, ask } = handoverHint(handover, report);
          expectClearHint({ explain, ask }, `${name} ${cell}`);
          expect(explain).toContain(first.name);
          if (first.name !== name) continue;
          expect(explain).toContain(`${cellValue(cell) ?? "kosong"}`);
          if (message === null) {
            expect(explain.includes("sebelum kamu datang")).toBe(cell === left);
            expect(explain + ask).not.toContain("kosong");
          } else expect(explain).toContain(message === 0 ? "semua rumah kering" : `${message} rumah terendam`);
        }
      }
      for (const outOf of [0, rows.length, 9]) {
        const hint = handoverHint(handover, { ...right, outOf });
        expectClearHint(hint, `out of ${outOf}`);
        for (const { name } of absent) expect(hint.explain).toContain(name);
        expect(hint.explain + hint.ask).not.toMatch(/\b(7|tujuh)\b/);
      }
      const sums = handoverHint(handover, { ...right, total: 1234 });
      expectClearHint(sums, "sums");
      expect(sums.explain).toContain(`${right.total} rumah itu dari ${right.reported} kecamatan. Kamu menulis 1.234 rumah`);
    }
  });

  it("does not pass on a total or a coverage that is off", () => {
    for (const handover of HANDOVERS) {
      const right = thoughtful(handover);
      expect(handoverRight(handover, { ...right, total: right.total + 1 })).toBe(false);
      expect(handoverRight(handover, { ...right, reported: right.reported + 1 })).toBe(false);
      expect(handoverRight(handover, { ...right, outOf: handover.rows.length })).toBe(false);
    }
  });

  it("does not take the same thing everywhere, nor the answer of the time before", () => {
    for (const round of ROUNDS) {
      const handover = handoverOf(round);
      for (const cell of [null, "", ...ANYWHERE.map(String)]) {
        const board = handover.rows.map(() => cell);
        const n = cellValue(cell) ?? 0;
        expect(handoverRight(handover, { board, total: n, reported: n, outOf: n })).toBe(false);
        expect(handoverRight(handover, { ...thoughtful(handover), board })).toBe(false);
      }
      const { total, reported } = thoughtful(handover);
      const next = handoverOf(round + 1);
      expect(handoverRight(next, { ...thoughtful(next), total, reported })).toBe(false);
    }
  });
});
