import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  BIN,
  CAPACITY,
  COMPOST,
  MARKETS,
  NO_BLOCK,
  PEOPLE,
  SHAPES,
  TOTAL,
  TRUCK,
  allBlocked,
  binTable,
  blockWords,
  blockedCells,
  chartHint,
  chartOf,
  chartOutcome,
  compostTable,
  fittingChart,
  fullestMarket,
  peopleTable,
  readChart,
  realShare,
  risingMarket,
  tapColumn,
  tapCorner,
  tapRow,
  truckTable,
  type Block,
  type Chart,
  type Errand,
  type Shape,
  type Table,
} from "./kelas-3-1";

// Fifteen rounds: every case with every order of the markets
const ROUNDS = Array.from({ length: 15 }, (_, round) => round);
const SCREENS: readonly (readonly [string, (round: number) => Table, Errand])[] = [
  ["bin", binTable, BIN],
  ["truck", truckTable, TRUCK],
  ["compost", compostTable, COMPOST],
  ...PEOPLE.map((errand) => [errand.who, peopleTable, errand] as const),
];

const subsets = (length: number) =>
  Array.from({ length: 2 ** length - 1 }, (_, i) => Array.from({ length }, (_, bit) => bit).filter((bit) => ((i + 1) >> bit) & 1));
/** Every chart that can be made from a table: all rectangles in all shapes. */
const everyChart = (table: Table): Chart[] =>
  subsets(table.names.length).flatMap((rows) =>
    subsets(table.columns.length).flatMap((columns) => SHAPES.map((shape) => ({ rows, columns, shape })))
  );
const chart = (table: Table, names: readonly string[], months: readonly string[], shape: Shape): Chart => ({
  rows: names.map((name) => table.names.indexOf(name)),
  columns: months.map((month) => table.columns.indexOf(month)),
  shape,
});
const everything = (table: Table, shape: Shape) => chart(table, table.names, table.columns, shape);
const [SWEEPERS, DRIVER, TREASURER] = PEOPLE;
/** What a market brings next month when it goes on like the last one. */
const nextMonth = (table: Table, market: number) => {
  const [before, now] = table.values[market].slice(-2);
  return market === risingMarket(table) ? now + (now - before) : now;
};

describe("blocking a table", () => {
  const market = peopleTable(0);
  const [sangir, , pauhDuo, jumlah] = [0, 1, 2, 3];
  const cells = (block: Block, table = market) => blockedCells(table, block);

  it("takes a whole column with the row Jumlah, which its name takes out and puts back", () => {
    const august = tapColumn(NO_BLOCK, 3);
    expect(cells(august)).toEqual({ rows: [0, 1, 2, 3], columns: [3] });
    const without = tapRow(market, august, jumlah);
    expect(cells(without)).toEqual({ rows: [0, 1, 2], columns: [3] });
    expect(cells(tapRow(market, without, jumlah))).toEqual({ rows: [0, 1, 2, 3], columns: [3] });
    expect(cells(tapColumn(august, 3))).toEqual({ rows: [], columns: [] });
  });

  it("combines rows and columns into a rectangle, in any order", () => {
    const rowsFirst = tapColumn(tapRow(market, tapRow(market, NO_BLOCK, pauhDuo), sangir), 3);
    const columnFirst = tapRow(market, tapRow(market, tapColumn(NO_BLOCK, 3), 1), jumlah);
    expect(cells(rowsFirst)).toEqual({ rows: [0, 2], columns: [3] });
    expect(columnFirst).toEqual(rowsFirst);
    expect(cells(tapRow(market, NO_BLOCK, sangir))).toEqual({ rows: [0], columns: [0, 1, 2, 3] });
  });

  it("takes out the row that is tapped while it is in, whichever it is, and the last one leaves nothing", () => {
    const august = tapColumn(NO_BLOCK, 3);
    for (const row of [0, 1, 2, 3]) {
      const without = tapRow(market, august, row);
      expect(cells(without)).toEqual({ rows: [0, 1, 2, 3].filter((other) => other !== row), columns: [3] });
      expect(cells(tapRow(market, without, row))).toEqual(cells(august));
    }
    expect([0, 1, 2, 3].reduce((block, row) => tapRow(market, block, row), august)).toEqual(NO_BLOCK);
  });

  it("takes everything with the corner, and nothing with the corner again", () => {
    const all = tapCorner(market, tapColumn(NO_BLOCK, 1));
    expect(allBlocked(market, all)).toBe(true);
    expect(tapCorner(market, all)).toEqual(NO_BLOCK);
    expect(cells(tapRow(market, tapColumn(all, 0), jumlah))).toEqual({ rows: [0, 1, 2], columns: [1, 2, 3] });
  });

  it("makes a chart only from a block with a shape", () => {
    expect(chartOf(market, NO_BLOCK, "bar")).toBeNull();
    expect(chartOf(market, tapColumn(NO_BLOCK, 0), null)).toBeNull();
    expect(chartOf(market, tapColumn(NO_BLOCK, 0), "pie")).toEqual({ rows: [0, 1, 2, 3], columns: [0], shape: "pie" });
  });

  it("says in words what is in it", () => {
    expect(blockWords(market, everything(market, "bar"))).toBe("Sangir, Sungai Pagu, Pauh Duo dan Jumlah, Mei sampai Agustus");
    expect(blockWords(market, { rows: [0], columns: [0, 3] })).toBe("Sangir, Mei dan Agustus");
    expect(blockWords(compostTable(0), { rows: [0, 4], columns: [0] })).toBe("Sayur dan Jumlah");
  });
});

describe("the tables", () => {
  it("start with the figures of the card", () => {
    expect(binTable(0).values).toEqual([[40, 34, 28, 22], [18, 22, 27, 32], [20, 21, 20, 21]]);
    expect(truckTable(0).values).toEqual([[28, 29, 28, 28], [20, 19, 21, 20], [8, 13, 19, 25]]);
    expect(compostTable(0).values).toEqual([[36], [10], [8], [6], [60]]);
    expect(realShare(compostTable(0))).toBe(0.6);
  });

  it("have the row Jumlah only where the card has one, and it is the sum", () => {
    for (const round of ROUNDS) {
      expect(binTable(round).names).toEqual(MARKETS);
      expect(truckTable(round).names).toEqual(MARKETS);
      for (const table of [compostTable(round), peopleTable(round)]) {
        expect(table.names.at(-1)).toBe(TOTAL);
        table.columns.forEach((_, column) => {
          const figures = table.values.map((row) => row[column]);
          expect(figures.at(-1)).toBe(figures.slice(0, -1).reduce((a, b) => a + b));
        });
      }
    }
  });

  it("never leave the eye between two markets", () => {
    for (const round of ROUNDS) {
      for (const table of [binTable(round), truckTable(round), peopleTable(round)]) {
        table.columns.forEach((_, column) => {
          const figures = table.values.map((row) => row[column]);
          expect(new Set(figures).size).toBe(figures.length);
        });
        for (const columns of subsets(4)) {
          const tops = table.values.slice(0, 3).map((row) => Math.max(...columns.map((column) => row[column])));
          expect(tops.filter((top) => top === Math.max(...tops))).toHaveLength(1);
        }
      }
    }
  });

  it("keep the climbing market below a steady one, and let only that one overflow next month", () => {
    for (const round of ROUNDS) {
      const table = truckTable(round);
      const [rising, fullest] = [risingMarket(table), fullestMarket(table)];
      const [climb, steady] = [table.values[rising], table.values[fullest]];
      climb.forEach((figure, i) => {
        expect(figure).toBeLessThan(steady[i]);
        if (i > 0) expect(figure).toBeGreaterThan(climb[i - 1]);
      });
      expect(Math.max(...steady) - Math.min(...steady)).toBeLessThanOrEqual(2);
      expect(steady[3] - climb[3]).toBeGreaterThanOrEqual(3); // enough to see from the chair
      MARKETS.forEach((_, market) => {
        expect(Math.max(...table.values[market])).toBeLessThan(CAPACITY);
        expect(nextMonth(table, market) > CAPACITY).toBe(market === rising);
      });
    }
  });
});

describe("what can be seen", () => {
  it("lets the thoughtful chart do its work in every round", () => {
    for (const round of ROUNDS) {
      for (const [, tableOf, errand] of SCREENS) {
        if (errand.question === "share") continue;
        const table = tableOf(round);
        expect(chartOutcome(table, fittingChart(table, errand), errand)).toBeNull();
      }
      const compost = compostTable(round);
      expect(chartOutcome(compost, chart(compost, ["Sayur", "Plastik", "Kertas", "Lainnya"], ["Gerobak"], "pie"), COMPOST)).toBeNull();
      expect(chartOutcome(compost, chart(compost, ["Sayur", TOTAL], ["Gerobak"], "bar"), COMPOST)).toBeNull();
      // The bin: a pie of this month and the lines of three markets show it too
      const bins = binTable(round);
      expect(chartOutcome(bins, chart(bins, MARKETS, ["Agustus"], "pie"), BIN)).toBeNull();
      expect(chartOutcome(bins, everything(bins, "line"), BIN)).toBeNull();
    }
  });

  it("shows what the careless ways of the card lead to", () => {
    const bins = binTable(0);
    expect(chartOutcome(bins, everything(bins, "bar"), BIN)).toEqual({
      label: "Bak baru kosong di Sangir, sampah meluber di Sungai Pagu.",
      why: "Batang tertinggi milik Sangir, bulan Mei. Sekarang sudah Agustus.",
    });
    const trucks = truckTable(0);
    expect(chartOutcome(trucks, chart(trucks, MARKETS, ["Agustus"], "bar"), TRUCK)?.label).toBe(
      "Truk menganggur di Sangir, sampah meluber di Pauh Duo."
    );
    const compost = compostTable(0);
    const { why, label } = chartOutcome(compost, everything(compost, "pie"), COMPOST)!;
    expect(label).toBe("Rumah kompos kekecilan, sayur menumpuk di luar.");
    expect(why).toBe("Di lingkarannya sayur tampak 30%, karena Jumlah ikut jadi potongan. Rumahnya hanya muat 18 gerobak, sayurnya 36.");
    expect(chartOutcome(compost, chart(compost, ["Sayur", "Plastik", "Kertas", "Lainnya"], ["Gerobak"], "bar"), COMPOST)?.label).toBe(
      "Rumah kompos kebesaran."
    );
  });

  it("fails for every careless way in every round", () => {
    for (const round of ROUNDS) {
      const bins = binTable(round);
      for (const shape of ["bar", "pie"] as const) expect(chartOutcome(bins, everything(bins, shape), BIN)).not.toBeNull();
      expect(chartOutcome(bins, chart(bins, MARKETS, ["Agustus"], "line"), BIN)).not.toBeNull();
      const trucks = truckTable(round);
      for (const { shape, columns } of everyChart(trucks)) {
        // Neither bars nor a pie of whatever months sends the truck where it is needed
        if (shape !== "line") expect(chartOutcome(trucks, { rows: [0, 1, 2], columns, shape }, TRUCK)).not.toBeNull();
      }
      const compost = compostTable(round);
      for (const shape of SHAPES) expect(chartOutcome(compost, everything(compost, shape), COMPOST)).not.toBeNull();
    }
  });

  it("sends the bin right only with a chart in which this month can be seen", () => {
    for (const round of ROUNDS) {
      for (const [tableOf, errand] of [[binTable, BIN], [peopleTable, SWEEPERS]] as const) {
        const table = tableOf(round);
        for (const one of everyChart(table)) {
          if (!readChart(table, one, errand).right) continue;
          expect(one.columns).toContain(3);
          expect(one.rows).toEqual([0, 1, 2]);
        }
      }
    }
  });

  it("needs three months or more to show that something keeps rising", () => {
    for (const round of ROUNDS) {
      for (const [tableOf, errand] of [[truckTable, TRUCK], [peopleTable, DRIVER]] as const) {
        const table = tableOf(round);
        for (const one of everyChart(table)) {
          const enough = one.shape === "line" && one.columns.length >= 3 && [0, 1, 2].every((row) => one.rows.includes(row));
          expect(readChart(table, one, errand).right).toBe(enough);
        }
      }
    }
  });

  it("shares out the costs only with a pie of all markets, this month, without Jumlah", () => {
    for (const round of ROUNDS) {
      const table = peopleTable(round);
      const right = everyChart(table).filter((one) => readChart(table, one, TREASURER).right);
      expect(right).toEqual([fittingChart(table, TREASURER)]);
    }
  });

  it("builds a house that can be seen to be too large or too small, unless it fits", () => {
    for (const round of ROUNDS) {
      const table = compostTable(round);
      const real = realShare(table);
      expect(Number.isInteger(Math.round(real * 1000) / 100)).toBe(true); // whole bays of a tenth
      const right = everyChart(table).filter((one) => {
        const { right: fits, act } = readChart(table, one, COMPOST);
        if (act.kind !== "build") throw new Error(act.kind);
        if (!fits) expect(Math.round(act.share * 10)).not.toBe(Math.round(real * 10));
        const { label } = chartOutcome(table, one, COMPOST) ?? { label: "" };
        if (label.includes("kebesaran")) expect(act.share).toBeGreaterThan(real);
        if (label.includes("kekecilan")) expect(act.share).toBeLessThan(real);
        return fits;
      });
      expect(right.map(({ rows, shape }) => `${shape} ${rows.join("")}`).sort()).toEqual(["bar 04", "pie 0123"]);
    }
  });

  it("says something true for every chart there is", () => {
    for (const round of ROUNDS) {
      for (const [name, tableOf, errand] of SCREENS) {
        const table = tableOf(round);
        for (const one of everyChart(table)) {
          const outcome = chartOutcome(table, one, errand);
          const where = `${name} ${round}: ${one.shape}, ${blockWords(table, one)}`;
          if (outcome === null) continue;
          const words = `${outcome.label} ${outcome.why}`;
          expect(words, where).not.toMatch(/undefined|NaN|salah| {2}/);
          // A figure or a name in the text is one of the chart
          const largest = /(?:Batang tertinggi|Potongan terbesar) milik ([^,.]+?), bulan (\w+)\./.exec(words);
          if (largest) {
            const figures = one.rows.flatMap((row) => one.columns.map((column) => table.values[row][column]));
            const eye = table.values[table.names.indexOf(largest[1])][table.columns.indexOf(largest[2])];
            expect(eye, where).toBe(Math.max(...figures));
          }
          for (const lacking of table.names) {
            if (words.includes(`${lacking} tidak ada di grafik`)) expect(one.rows, where).not.toContain(table.names.indexOf(lacking));
          }
          if (words.includes(TOTAL)) expect(one.rows, where).toContain(table.names.indexOf(TOTAL));
          const slices = /jadi (\d+) potongan/.exec(words);
          if (slices) expect(Number(slices[1]), where).toBe(one.rows.length * one.columns.length);
          if (words.includes("Sekarang sudah Agustus")) expect(words, where).not.toContain("bulan Agustus");
          if (words.includes("turun")) {
            const [before, end] = one.rows.slice(-2).map((row) => table.values[row][one.columns.at(-1)!]);
            expect(end, where).toBeLessThan(before);
          }
        }
      }
    }
  });
});

describe("the same answer everywhere", () => {
  // The same taps on every table: all, this month, this month without Jumlah, all without Jumlah
  const habits = SHAPES.flatMap((shape) =>
    [
      (table: Table) => everything(table, shape),
      (table: Table) => ({ ...everything(table, shape), columns: [table.columns.length - 1] }),
      (table: Table) => ({ rows: table.names.flatMap((name, i) => (name === TOTAL ? [] : [i])), columns: [table.columns.length - 1], shape }),
      (table: Table) => ({ ...everything(table, shape), rows: table.names.flatMap((name, i) => (name === TOTAL ? [] : [i])) }),
    ] as const
  );

  it("never gets past all screens, nor past the three people", () => {
    for (const round of ROUNDS) {
      for (const habit of habits) {
        const passes = (screens: typeof SCREENS) =>
          screens.every(([, tableOf, errand]) => readChart(tableOf(round), habit(tableOf(round)), errand).right);
        expect(passes(SCREENS.slice(0, 3))).toBe(false);
        expect(passes(SCREENS.slice(3))).toBe(false);
      }
    }
  });
});

it("brings other figures and another market on the next try", () => {
  for (const round of ROUNDS) {
    for (const tableOf of [binTable, truckTable, peopleTable]) {
      const [now, next] = [tableOf(round), tableOf(round + 1)];
      expect(next.values).not.toEqual(now.values);
      expect(fullestMarket(next)).not.toBe(fullestMarket(now));
      expect(risingMarket(next)).not.toBe(risingMarket(now));
    }
    expect(compostTable(round + 1).values).not.toEqual(compostTable(round).values);
  }
});

describe("the hints", () => {
  const row = (table: Table, name: string) => table.values[table.names.indexOf(name)];

  it("are clear and true for every chart that went wrong", () => {
    for (const round of ROUNDS) {
      for (const [name, tableOf, errand] of SCREENS) {
        const table = tableOf(round);
        const last = table.columns.length - 1;
        for (const one of everyChart(table)) {
          const outcome = chartOutcome(table, one, errand);
          if (outcome === null) continue;
          const where = `${name} ${round}: ${one.shape}, ${blockWords(table, one)}`;
          const { explain, ask } = chartHint(table, one, errand);
          expectClearHint({ explain, ask }, where);
          // The answer is the same in every round, so its shape is not named
          expect(ask, where).not.toMatch(/batang|garis|Agustus/i);

          const seen = /menonjol di grafikmu ([^,]+), (\d+) gerobak di bulan (\w+)\./.exec(explain);
          if (seen) {
            const figures = one.rows.flatMap((r) => one.columns.map((column) => table.values[r][column]));
            expect(row(table, seen[1])[table.columns.indexOf(seen[3])], where).toBe(Number(seen[2]));
            if (one.shape !== "line") expect(Number(seen[2]), where).toBe(Math.max(...figures));
            expect(outcome.why, where).toContain(seen[1]);
          }
          const fell = /sampahnya tinggal (\d+), dan ([^,]+) sudah (\d+)\./.exec(explain);
          if (fell) {
            expect(Number(fell[1]), where).toBe(row(table, seen![1])[last]);
            expect(Number(fell[1]), where).toBeLessThan(Number(seen![2]));
            expect(fell[2], where).toBe(table.names[fullestMarket(table)]);
            expect(Number(fell[3]), where).toBe(row(table, fell[2])[last]);
          }
          const all = /sampahnya ([\d, ]+)\. Di ([^,]+?) (\d[\d, ]+)\./.exec(explain);
          if (all) {
            expect(all[1], where).toBe(row(table, seen![1]).join(", "));
            expect(all[2], where).toBe(table.names[risingMarket(table)]);
            expect(all[3], where).toBe(row(table, all[2]).join(", "));
          }
          const only = /Yang tergambar hanya (.+?)(?:, sesuai|, \d+ gerobak|\. Bu)/.exec(explain);
          if (only) for (const known of table.names) expect(only[1].includes(known), where).toBe(one.rows.includes(table.names.indexOf(known)));
          const month = /^Kamu memblok (\w+), waktu sampah (.+) masih (\d+) gerobak\. Di bulan Agustus tinggal (\d+)\./.exec(explain);
          if (month) {
            expect(row(table, month[2])[table.columns.indexOf(month[1])], where).toBe(Number(month[3]));
            expect(row(table, month[2])[last], where).toBe(Number(month[4]));
            expect(Number(month[4]), where).toBeLessThan(Number(month[3]));
          }
          const slices = /memblok (\d+) baris dan (\d+) bulan, jadi lingkarannya terbagi (\d+)/.exec(explain);
          if (slices) {
            expect(slices.slice(1).map(Number), where).toEqual([one.rows.length, one.columns.length, one.rows.length * one.columns.length]);
            expect(outcome.why, where).toContain(`${slices[3]} potongan`);
          }
          const share = /sayur (\d+) dari (\d+) gerobak(, karena|\. Padahal)/.exec(explain);
          if (share) {
            const inPie = one.rows.reduce((sum, r) => sum + table.values[r][0], 0);
            expect(share.slice(1, 3).map(Number), where).toEqual([row(table, "Sayur")[0], inPie]);
          }
          if (explain.startsWith(`${TOTAL} ikut`)) {
            const column = one.columns.at(-1)!;
            expect(one.rows, where).toContain(table.names.indexOf(TOTAL));
            expect(explain, where).toContain(`${table.columns[column]} angkanya ${row(table, TOTAL)[column]},`);
          }
        }
      }
    }
  });

  it("speak about what the result card names", () => {
    const [bin, truck, compost, people] = [binTable(0), truckTable(0), compostTable(0), peopleTable(0)];
    const months = [...bin.columns];
    const about = (table: Table, one: Chart, errand: Errand) => chartHint(table, one, errand).explain;
    expect(about(bin, everything(bin, "bar"), BIN)).toContain("Sangir, 40 gerobak di bulan Mei");
    // One market in many slices: the card says who is missing, except to the treasurer
    expect(about(bin, chart(bin, ["Sangir"], months, "pie"), BIN)).toContain("hanya Sangir");
    expect(about(people, chart(people, ["Sangir"], months, "pie"), TREASURER)).toContain("terbagi 4");
    expect(about(bin, chart(bin, MARKETS, ["Agustus"], "line"), BIN)).toContain("menyambung Sangir ke Sungai Pagu");
    expect(about(truck, chart(truck, MARKETS, ["Agustus"], "bar"), TRUCK)).toContain("Di Pauh Duo 8, 13, 19, 25.");
    expect(about(truck, chart(truck, MARKETS, ["Juli", "Agustus"], "line"), TRUCK)).toContain("memblok Juli dan Agustus");
    expect(about(compost, everything(compost, "pie"), COMPOST)).toContain("sayur 36 dari 120 gerobak");
    expect(about(people, everything(people, "bar"), SWEEPERS)).toContain("Jumlah ikut diblok");
    expect(about(people, chart(people, MARKETS, ["Agustus"], "bar"), DRIVER)).toContain("Di Sungai Pagu 8, 13, 19, 25.");
    expect(about(people, chart(people, MARKETS, ["Agustus"], "bar"), TREASURER)).toContain("30 + 25 + 20 = 75 gerobak");
    expect(about(people, chart(people, MARKETS, ["Mei"], "pie"), TREASURER)).toContain("waktu sampah Pauh Duo masih 40 gerobak");
  });
});
