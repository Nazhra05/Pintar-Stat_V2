import { describe, expect, it } from "vitest";
import { CALCULATOR_OFF, pressKey, type CalculatorKey } from "./calculator";
import { expectClearHint } from "./hint-rules";
import {
  LAST_BUNDLES,
  RECAP_IDS,
  addsUp,
  canSend,
  cashCaseOf,
  cashOutcome,
  cellsOf,
  costumeCaseOf,
  costumeOutcome,
  figureFrom,
  guideCaseOf,
  guideOutcome,
  lastCaseOf,
  lastProblem,
  lastReason,
  lastRecapHint,
  miswritten,
  recapHint,
  sentFigures,
  writeMoney,
  type Edits,
  type Outcome,
  type Recap,
  type SentFigure,
} from "./kelas-2-1";

const ROUNDS = Array.from({ length: 40 }, (_, round) => round);

interface Task {
  readonly name: string;
  readonly caseOf: (round: number) => Recap;
  readonly problem: (figures: readonly SentFigure[]) => string | null;
  readonly hint: HintOf;
}

type HintOf = (figures: readonly SentFigure[], opened?: string) => ReturnType<typeof recapHint>;
const hintAt =
  (outcomeOf: (figures: readonly SentFigure[]) => Outcome | null): HintOf =>
  (figures, opened) =>
    recapHint(figures, { at: outcomeOf(figures)?.at, opened });

const text = (outcome: Outcome | null) => (outcome ? `${outcome.label} ${outcome.why}` : null);
const TASKS: readonly Task[] = [
  { name: "costumes", caseOf: costumeCaseOf, problem: (figures) => text(costumeOutcome(figures)), hint: hintAt(costumeOutcome) },
  { name: "guides", caseOf: guideCaseOf, problem: (figures) => text(guideOutcome(figures)), hint: hintAt(guideOutcome) },
  { name: "cash", caseOf: cashCaseOf, problem: (figures) => text(cashOutcome(figures)), hint: hintAt(cashOutcome) },
  ...RECAP_IDS.map((id) => ({
    name: `last: ${id}`,
    caseOf: (round: number) => lastCaseOf(id, round),
    problem: (figures: readonly SentFigure[]) => lastProblem(id, figures),
    hint: (figures: readonly SentFigure[]) => lastRecapHint(id, figures),
  })),
];

/** What somebody types who trusts the stubs. */
const repaired = (recap: Recap): Edits =>
  Object.fromEntries(miswritten(recap).map(({ id, real }) => [id, String(real)]));
/** Every total overwritten until it fits what stands in the recap. */
const forced = (recap: Recap): Edits => {
  const cells = cellsOf(recap.figures);
  return Object.fromEntries(
    recap.figures
      .filter(({ kind }) => kind !== "cell")
      .map(({ id, kind, row, column }) => {
        const under = cells.filter((cell) => kind === "total" || (kind === "row" ? cell.row === row : cell.column === column));
        return [id, String(under.reduce((sum, { written }) => sum + written, 0))];
      })
  );
};
const written = (recap: Recap) => recap.figures.map((figure) => figure.written);

describe.each(TASKS)("$name", ({ caseOf, problem, hint }) => {
  it("names in the hint what was changed for nothing and where the mistake was, with the real figures", () => {
    for (const round of ROUNDS) {
      const recap = caseOf(round);
      const right = repaired(recap);
      const wrong = miswritten(recap);
      const spoil = recap.figures.flatMap(({ id, real }) => [{ [id]: String(real + 20) }, { [id]: "0" }, { [id]: "1234" }]);
      const halves = wrong.map(({ id, real }) => ({ [id]: String(real) }));
      const missed = Object.fromEntries(wrong.map(({ id }) => [id, "7"]));
      for (const edits of [{}, missed, forced(recap), ...halves, ...spoil, ...spoil.flatMap((one) => [right, missed].map((rest) => ({ ...rest, ...one })))]) {
        const figures = sentFigures(recap, edits);
        if (problem(figures) === null) continue;
        const where = `${round} ${JSON.stringify(edits)}`;
        const { explain, ask } = hint(figures);
        expectClearHint({ explain, ask }, where);
        const left = figures.filter((one) => one.written !== one.real && one.sent !== one.real);
        const spoiled = figures.filter((one) => one.written === one.real && one.sent !== one.real);
        const isTotal = wrong[0].kind === "total";
        for (const { name, real, sent } of left) {
          if (!isTotal) expect(explain, where).toContain(name.split(", ")[0]);
          if (!isTotal) for (const group of name.split(", ")) expect(explain, where).toContain(group);
          if (wrong.length === 2 || isTotal) expect(explain, where).toMatch(new RegExp(`\\b${real} (tiket|tamu), bukan ${sent}\\b`));
          else expect(explain, where).toMatch(new RegExp(`(tertulis|kamu menulis) ${sent}\\.`));
        }
        expect(explain.includes("sudah kamu betulkan"), where).toBe(left.length === 0);
        expect(/kamu mengganti/i.test(explain), where).toBe(spoiled.length > 0);
        const [, before, after] = explain.match(/kamu mengganti .+ dari (\d+) menjadi (\d+), padahal \1 sudah benar/i) ?? [];
        if (before) expect(spoiled.some((one) => one.real === Number(before) && one.sent === Number(after)), where).toBe(true);
      }
    }
  });

  it("passes for the real figures, in every case", () => {
    for (const round of ROUNDS) {
      const recap = caseOf(round);
      expect(problem(sentFigures(recap, repaired(recap)))).toBeNull();
    }
  });

  it("does not pass as it came", () => {
    for (const round of ROUNDS) expect(problem(sentFigures(caseOf(round), {}))).not.toBeNull();
  });

  it("does not pass with any single figure off, whichever it is", () => {
    for (const round of ROUNDS) {
      const recap = caseOf(round);
      for (const { id, real } of recap.figures) {
        for (const typed of [real - 5, real + 1, real + 25]) {
          expect(problem(sentFigures(recap, { ...repaired(recap), [id]: String(typed) })), `${round} ${id} ${typed}`).not.toBeNull();
        }
      }
    }
  });

  it("does not pass with the same number everywhere", () => {
    for (const round of ROUNDS) {
      const recap = caseOf(round);
      for (const same of ["0", "10", "20", "40", "90"]) {
        expect(problem(sentFigures(recap, Object.fromEntries(recap.figures.map(({ id }) => [id, same]))))).not.toBeNull();
      }
    }
  });

  it("brings another recap the next time, for which the previous repair does not work", () => {
    for (const round of ROUNDS) {
      const next = caseOf(round + 1);
      expect(written(next)).not.toEqual(written(caseOf(round)));
      expect(problem(sentFigures(next, repaired(caseOf(round))))).not.toBeNull();
    }
  });

  it("has stubs that add up, and only positive figures", () => {
    for (const round of ROUNDS) {
      const recap = caseOf(round);
      expect(addsUp(sentFigures(recap, repaired(recap)))).toBe(true);
      expect(recap.figures.every((figure) => figure.written > 0 && figure.real > 0)).toBe(true);
    }
  });
});

describe("the totals that were overwritten until they fit", () => {
  it.each([TASKS[0], TASKS[1], TASKS[3]])("$name: the recap adds up and guests still go without", ({ caseOf, problem }) => {
    for (const round of ROUNDS) {
      const recap = caseOf(round);
      const sent = sentFigures(recap, forced(recap));
      expect(addsUp(sentFigures(recap, {}))).toBe(false);
      expect(addsUp(sent)).toBe(true);
      expect(problem(sent)).toMatch(/^\d+ tamu (tidak kebagian baju|tanpa pemandu|kehujanan)\./);
    }
  });
});

describe("costumes", () => {
  const recap = costumeCaseOf(0);
  const outcome = (edits: Edits) => costumeOutcome(sentFigures(recap, edits));

  it("is the recap of the card", () => expect(written(recap)).toEqual([30, 5, 25, 20, 90]));

  it.each<[string, Edits, string, string]>([
    ["sent as it came", {}, "10 tamu tidak kebagian baju.", "Di Timur datang 35 tamu, bajunya 25."],
    ["the total overwritten", { total: "80" }, "10 tamu tidak kebagian baju.", "Di Timur datang 35 tamu, bajunya 25. Padahal isi dan total di rekapmu cocok."],
    ["the odd figure changed", { "cell-1-0": "15" }, "10 tamu tidak kebagian baju.", "Di Timur datang 35 tamu, bajunya 25. Di Selatan malah lebih 10 baju. Padahal isi dan total di rekapmu cocok."],
    ["the cell repaired and the total overwritten", { "cell-2-0": "35", total: "80" }, "Yang disewa 90 baju, yang dibayar 80.", "Semua tamu kebagian, tetapi sewanya dibayar menurut total di rekapmu."],
    ["one cell repaired, another broken", { "cell-2-0": "35", "cell-0-0": "20" }, "10 tamu tidak kebagian baju.", "Di Utara datang 30 tamu, bajunya 20."],
    ["too low in two places", { "cell-0-0": "10" }, "30 tamu tidak kebagian baju.", "Misalnya di Utara datang 30 tamu, bajunya 10."],
    ["only too much", { "cell-2-0": "40" }, "5 baju tidak ada yang memakai.", "Di Timur datang 35 tamu, bajunya 40."],
  ])("%s", (_, edits, label, why) => expect(outcome(edits)).toMatchObject({ label, why }));

  it("lets only one of the five changes that make it fit pass", () => {
    for (const round of ROUNDS) {
      const current = costumeCaseOf(round);
      const missing = miswritten(current)[0].real - miswritten(current)[0].written;
      const fits = current.figures
        .map(({ id, kind, written: now }): Edits => ({ [id]: String(kind === "total" ? now - missing : now + missing) }))
        .map((edits) => sentFigures(current, edits));
      expect(fits.every(addsUp)).toBe(true);
      expect(fits.filter((figures) => costumeOutcome(figures) === null)).toHaveLength(1);
    }
  });

  it("has one odd figure that is right, in every case", () => {
    for (const round of ROUNDS) {
      const { figures } = costumeCaseOf(round);
      const lowest = cellsOf(figures).reduce((low, cell) => (cell.written < low.written ? cell : low));
      expect(lowest.written).toBe(5);
      expect(lowest.real).toBe(5);
      expect(miswritten(costumeCaseOf(round))).toHaveLength(1);
    }
  });
});

describe("guides", () => {
  const recap = guideCaseOf(0);
  const outcome = (edits: Edits) => guideOutcome(sentFigures(recap, edits));

  it("is the recap of the card", () =>
    expect(written(recap)).toEqual([20, 10, 30, 10, 20, 10, 20, 20, 10, 60, 40, 70, 70, 50, 50, 170]));

  it("has exactly one row and one column that are off, and they meet at the wrong figure", () => {
    for (const round of ROUNDS) {
      const { figures } = guideCaseOf(round);
      const cells = cellsOf(figures);
      const offIn = (kind: "row" | "column") =>
        figures.filter(
          (total) =>
            total.kind === kind &&
            total.written !== cells.filter((cell) => cell[kind] === total[kind]).reduce((sum, cell) => sum + cell.written, 0)
        );
      const [rows, columns] = [offIn("row"), offIn("column")];
      expect([rows.length, columns.length]).toEqual([1, 1]);
      expect(miswritten(guideCaseOf(round)).map(({ row, column }) => [row, column])).toEqual([[rows[0].row, columns[0].column]]);
    }
  });

  it("has a right figure as the biggest one, so that opening that bundle does not help", () => {
    for (const round of ROUNDS) {
      const cells = cellsOf(guideCaseOf(round).figures);
      const most = Math.max(...cells.map((cell) => cell.written));
      expect(cells.filter((cell) => cell.written === most).every((cell) => cell.real === cell.written)).toBe(true);
    }
  });

  it("follows in the hint the row and the column that do not add up, and tells which bundle was opened", () => {
    for (const round of ROUNDS) {
      const current = guideCaseOf(round);
      const [{ row, column, written: low }] = miswritten(current);
      const sumOver = (cells: readonly { readonly written: number }[]) => cells.reduce((sum, cell) => sum + cell.written, 0);
      const cells = cellsOf(current.figures);
      const total = (id: string) => current.figures.find((one) => one.id === id)!.written;
      for (const opened of cells) {
        const sent = sentFigures(current, {});
        const { explain, ask } = recapHint(sent, { at: guideOutcome(sent)!.at, opened: opened.id });
        expectClearHint({ explain, ask }, `${round} ${opened.id}`);
        const [loket, time] = opened.name.split(", ");
        expect(explain).toContain(`Kamu membuka bundel ${loket} waktu ${time}, isinya ${opened.real} tiket.`);
        expect(explain).toContain(`baris ${current.rows[row]} berisi ${sumOver(cells.filter((one) => one.row === row))} (jumlahnya ${total(`row-${row}`)})`);
        expect(explain).toContain(`kolom ${current.columns[column]} berisi ${sumOver(cells.filter((one) => one.column === column))} (jumlahnya ${total(`column-${column}`)})`);
        expect(explain).toContain(`bertemu di ${current.rows[row]} waktu ${current.columns[column]}, tertulis ${low}.`);
      }
    }
  });

  it("puts the wrong figure in all nine places in turn", () => {
    expect(new Set(ROUNDS.slice(0, 9).map((round) => miswritten(guideCaseOf(round))[0].id)).size).toBe(9);
  });

  it.each<[string, Edits, string, string]>([
    ["sent as it came", {}, "20 tamu tanpa pemandu.", "Di Timur waktu pagi datang 40 tamu, pemandunya 2."],
    ["repaired, and another cell broken", { "cell-2-0": "40", "cell-0-2": "10" }, "20 tamu tanpa pemandu.", "Di Utara waktu sore datang 30 tamu, pemandunya 1."],
    ["repaired, and a total changed", { "cell-2-0": "40", "row-2": "50" }, "Laporannya menyebut angka lain.", "Pemandunya cukup. Tetapi di rekapmu jumlah Timur tertulis 50 tamu, padahal yang datang 70."],
    ["repaired, and the total of all changed", { "cell-2-0": "40", total: "150" }, "Laporannya menyebut angka lain.", "Pemandunya cukup. Tetapi di rekapmu totalnya tertulis 150 tamu, padahal yang datang 170."],
    ["nearly", { "cell-2-0": "38" }, "Laporannya menyebut angka lain.", "Pemandunya cukup. Tetapi di rekapmu di Timur waktu pagi tertulis 38 tamu, padahal yang datang 40."],
    ["too much", { "cell-2-0": "60" }, "2 pemandu tidak punya tamu.", "Di Timur waktu pagi datang 40 tamu, pemandunya 6."],
  ])("%s", (_, edits, label, why) => expect(outcome(edits)).toMatchObject({ label, why }));
});

describe("cash", () => {
  const recap = cashCaseOf(0);
  const outcome = (edits: Edits) => cashOutcome(sentFigures(recap, edits));

  it("is the recap of the card", () => expect(written(recap)).toEqual([40, 10, 30, 20, 100]));

  it("adds up in every case, although two lokets changed places", () => {
    for (const round of ROUNDS) {
      expect(addsUp(sentFigures(cashCaseOf(round), {}))).toBe(true);
      const [a, b, ...others] = miswritten(cashCaseOf(round));
      expect(others).toEqual([]);
      expect([a.written, b.written]).toEqual([b.real, a.real]);
    }
  });

  it.each<[string, Edits, string, string]>([
    ["sent as it came", {}, "Wati di loket Utara menombok Rp200 ribu.", "Di Utara tertulis 40 tiket, jadi dicari Rp400 ribu. Isi kotaknya Rp200 ribu. Totalnya cocok, jadi tidak ada yang bertanya."],
    ["only the shortage repaired", { "cell-0-0": "20" }, "Rp200 ribu tidak jelas dari mana.", "Di Barat tertulis 20 tiket, tetapi isi kotaknya Rp400 ribu."],
    ["only the surplus repaired", { "cell-3-0": "40" }, "Wati di loket Utara menombok Rp200 ribu.", "Di Utara tertulis 40 tiket, jadi dicari Rp400 ribu. Isi kotaknya Rp200 ribu."],
    ["both repaired, the total changed", { "cell-0-0": "20", "cell-3-0": "40", total: "90" }, "Bendahara mengembalikan rekapmu.", "Tiap kotak sudah pas. Tetapi totalnya tertulis 90 tiket, padahal yang terjual 100."],
    ["two keepers short", { "cell-1-0": "20" }, "2 penjaga loket menombok Rp300 ribu.", "Misalnya di Utara tertulis 40 tiket, jadi dicari Rp400 ribu. Isi kotaknya Rp200 ribu."],
  ])("%s", (_, edits, label, why) => expect(outcome(edits)).toMatchObject({ label, why }));

  it("writes money the way people say it", () =>
    expect([20, 100, 120].map(writeMoney)).toEqual(["Rp200 ribu", "Rp1 juta", "Rp1,2 juta"]));
});

describe("three recaps at once", () => {
  const problem = (id: (typeof RECAP_IDS)[number], edits: Edits) => lastProblem(id, sentFigures(lastCaseOf(id, 0), edits));

  it("are the recaps of the card", () => {
    expect(RECAP_IDS.map((id) => written(lastCaseOf(id, 0)))).toEqual([
      [10, 15, 30, 20, 35, 50, 40, 45, 85],
      [20, 10, 30, 20, 30, 50, 160],
      [30, 50, 20, 100],
    ]);
  });

  it("need three bundles, so there is one to spare", () => {
    for (const round of ROUNDS) {
      const cells = RECAP_IDS.flatMap((id) => miswritten(lastCaseOf(id, round)).filter(({ kind }) => kind === "cell"));
      expect(cells).toHaveLength(LAST_BUNDLES - 1);
    }
  });

  it.each<[(typeof RECAP_IDS)[number], string, Edits, string]>([
    ["umbrella", "as it came", {}, "10 tamu kehujanan."],
    ["umbrella", "repaired, a total changed", { "cell-0-1": "25", "column-1": "35" }, "Payungnya pas, tetapi jumlah siang tertulis 35, padahal tamunya 45."],
    ["umbrella", "repaired, another too high", { "cell-0-1": "25", "cell-1-0": "40" }, "10 payung tidak terpakai."],
    ["water", "as it came", {}, "80 botol tidak ada yang minum, tetapi tetap dibayar."],
    ["water", "too low", { total: "50" }, "30 tamu tidak dapat air."],
    ["water", "repaired, a cell changed", { total: "80", "cell-0-0": "30" }, "Airnya pas, tetapi di Utara untuk dewasa tertulis 30, padahal tamunya 20."],
    ["cash", "as it came", {}, "Hendri di loket Selatan menombok Rp300 ribu."],
  ])("%s, %s", (id, _, edits, expected) => expect(problem(id, edits)).toBe(expected));

  it("says afterwards what was off in the recap as it came", () => {
    expect(RECAP_IDS.map((id) => lastReason(id, lastCaseOf(id, 0)))).toEqual([
      "Di rekap awal, jumlah Utara dan jumlah siang sama-sama tidak cocok, selisihnya 10.",
      "Di rekap awal, jumlah tiap loket ikut dihitung lagi, jadi totalnya dua kali lipat.",
      "Di rekap awal, isi Selatan dan Timur tertukar.",
    ]);
  });
});

describe("typing", () => {
  const press = (keys: string) => [...keys].reduce((state, key) => pressKey(state, key as CalculatorKey), CALCULATOR_OFF);

  it.each([
    ["35", "35"],
    ["70−20", "50"],
    ["200+", "200"],
    ["0", "0"],
    ["20−70", null], // no number of tickets
    ["5÷2", null],
    ["", null],
  ])("the calculator with '%s' writes %s", (keys, result) => expect(figureFrom(press(keys))).toBe(result));

  it("does not send a recap with an empty figure", () => {
    expect(canSend(costumeCaseOf(0), {})).toBe(true);
    expect(canSend(costumeCaseOf(0), { total: "" })).toBe(false);
  });
});
