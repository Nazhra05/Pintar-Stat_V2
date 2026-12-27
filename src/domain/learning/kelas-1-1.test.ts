import { describe, expect, it } from "vitest";
import {
  AGE_CASES,
  EMPTY_ROW,
  KADER_CASES,
  MESSAGE_CASES,
  ORDER_CASES,
  VACCINES,
  agesCase,
  cardHint,
  cellOf,
  cellText,
  changeCell,
  childrenIn,
  copyRow,
  crossWord,
  eraseWord,
  judgeCards,
  judgeMessages,
  judgeOrder,
  kaderCase,
  kaderHint,
  kaderRows,
  messageCase,
  messageHint,
  messageReceivers,
  orderCase,
  orderCells,
  orderHint,
  posyandusIn,
  sheetTotal,
  spoken,
  usesOf,
  writeWord,
  youngestFirst,
  type AgeRow,
  type Filled,
  type KaderCase,
  type KaderRow,
  type MessageCase,
  type MessageRow,
  type Use,
} from "./kelas-1-1";
import { expectClearHint } from "./hint-rules";
import { seededRandom } from "./practice-queue";

const subsets = <T,>(items: readonly T[]): T[][] =>
  items.reduce<T[][]>((all, item) => [...all, ...all.map((some) => [...some, item])], [[]]);

/** What a hint quotes with “ ”. */
const quoted = (text: string) => [...text.matchAll(/“([^”]*)”/g)].map(([, words]) => words);

const row = (child: string[], parent: string[], vaccine: string[]): MessageRow => ({ child, parent, vaccine });
const own = (current: MessageCase) =>
  current.siblings.map(({ name, needs }) => row([name], [current.parent], [needs]));

describe("a row for each child", () => {
  const first = MESSAGE_CASES[0];

  it("lets both children come when each has a row, in any order", () => {
    for (const current of MESSAGE_CASES) {
      const [a, b] = own(current);
      for (const rows of [[a, b], [b, a], [a, EMPTY_ROW, b]]) expect(judgeMessages(current, rows)).toBeNull();
    }
  });

  it("passes over the row with both children, for both messages", () => {
    const rows = [row(["Reza", "Hana"], ["Bu Nila"], ["campak", "polio"])];
    for (const vaccine of VACCINES) expect(messageReceivers(first, rows, vaccine)).not.toContain("Bu Nila");
    expect(judgeMessages(first, rows)).toEqual({
      label: "3 dari 5 anak mendapat vaksinnya.",
      why: "Sel “campak dan polio” dilewati oleh kedua pesan. Bu Nila tidak mendapat pesan untuk Reza dan Hana, jadi mereka tidak datang.",
      at: ["0"],
    });
  });

  it("tells each mixed way by what happened", () => {
    const why = (...rows: MessageRow[]) => judgeMessages(first, rows)?.why;
    const nila = ["Bu Nila"];
    expect(why(row(["Reza"], nila, ["campak", "polio"]), row(["Hana"], nila, ["campak", "polio"]))).toContain("pesan untuk Reza dan Hana");
    expect(why(row(["Reza"], nila, ["polio"]), row(["Hana"], nila, ["campak"]))).toBe(
      "Bu Nila diminta membawa Reza untuk vaksin polio, padahal Reza menunggu campak. Bu Nila diminta membawa Hana untuk vaksin campak, padahal Hana menunggu polio."
    );
    expect(why(row(["Reza"], nila, ["campak"]), row(["Hana"], [], ["polio"]))).toContain("Nama orang tua Hana kosong");
    expect(why(row(["Reza"], nila, ["campak"]))).toContain("Hana tidak tertulis");
    expect(why(row(["Reza"], nila, []), row(["Hana"], nila, ["polio"]))).toContain("Sel vaksin untuk Reza kosong");
    expect(why(row(["Reza", "Hana"], nila, ["campak"]))).toContain("Hana untuk vaksin campak, padahal Hana menunggu polio");
    expect(why(row(["Reza", "Bu Nila"], nila, ["campak"]), row(["Hana"], nila, ["polio"]))).toContain("“Reza dan Bu Nila”");
    expect(why(row(["Reza"], ["Hana"], ["campak"]), row(["Hana"], nila, ["polio"]))).toContain("tertulis “Hana”");
    expect(why(...own(first), row(["Reza"], [], []))).toContain("tidak menghasilkan pesan");
    expect(why(...own(first), own(first)[0])).toContain("lebih dari sekali");
  });

  // What the app does, worked out apart from the texts
  const vaccinated = (current: MessageCase, rows: readonly MessageRow[]) => {
    const names = current.siblings.map((child) => child.name);
    return current.siblings.filter(({ name, needs }) =>
      rows.some(
        ({ child, parent, vaccine }) =>
          vaccine.join() === needs &&
          parent.join() === current.parent &&
          child.includes(name) &&
          child.every((word) => names.includes(word))
      )
    );
  };
  const isTidy = (current: MessageCase, rows: readonly MessageRow[]) => {
    const text = (all: readonly MessageRow[]) =>
      all.map((r) => [r.child, r.parent, r.vaccine].map((cell) => cell.join("+")).join("|")).filter((r) => r !== "||").sort().join("\n");
    return text(rows) === text(own(current));
  };
  const likelyRows = ({ siblings: [a, b], parent }: MessageCase) =>
    subsets([a.name, b.name]).flatMap((child) =>
      [[], [parent], [a.name]].flatMap((who) =>
        [...subsets([...VACCINES]), [b.name]].map((vaccine) => row(child, who, vaccine))
      )
    );
  const check = (current: MessageCase, rows: readonly MessageRow[]) => {
    const result = judgeMessages(current, rows);
    if ((result === null) !== isTidy(current, rows)) throw new Error(`wrong verdict: ${JSON.stringify(rows)}`);
    if (!result) return;
    const came = vaccinated(current, rows);
    const label = came.length === 2 ? "Semua 5 anak datang" : `${3 + came.length} dari 5 anak`;
    if (!result.label.startsWith(label) || result.why === "") throw new Error(`${result.label} for ${JSON.stringify(rows)}`);
    if (came.length === 2) return;
    // Nobody who came is said to stay at home, and nobody who stayed is left out
    for (const { name } of current.siblings) {
      const stayed = !came.some((child) => child.name === name);
      if (stayed && !result.why.includes(name)) throw new Error(`${name} not told: ${JSON.stringify(rows)}`);
    }
  };

  it("has a true consequence for every row that can be written, and for pairs and threes of them", () => {
    const words = [...first.siblings.map((child) => child.name), first.parent, ...VACCINES];
    const cells = subsets(words);
    const every = cells.flatMap((child) => cells.flatMap((parent) => cells.map((vaccine) => row(child, parent, vaccine))));
    for (const one of every) check(first, [one]);
    const random = seededRandom(11);
    const any = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)];
    const likely = likelyRows(first);
    for (const a of likely) for (const b of likely) check(first, [a, b]);
    for (let i = 0; i < 20_000; i++) check(first, [any(likely), any(likely), any(i % 2 ? likely : every)]);
  });

  it("explains the table that the learner wrote, in every case", () => {
    const random = seededRandom(3);
    const asks = new Set<string>();
    for (const current of MESSAGE_CASES) {
      const { siblings, parent, parentIs } = current;
      const likely = likelyRows(current);
      const cells = subsets([...siblings.map((child) => child.name), parent, ...VACCINES]);
      const any = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)];
      const tables = [
        ...likely.flatMap((a) => likely.map((b) => [a, b])),
        ...Array.from({ length: 3000 }, (_, i) => [any(likely), any(likely), i % 2 ? any(likely) : row(any(cells), any(cells), any(cells))]),
      ];
      for (const rows of tables) {
        const result = judgeMessages(current, rows);
        if (!result) continue;
        const hint = messageHint(current, rows, result);
        const where = JSON.stringify(rows);
        expectClearHint(hint, where);
        asks.add(hint.ask);
        const { explain } = hint;
        const stayed = siblings.filter((child) => !vaccinated(current, rows).includes(child));
        if (stayed.length > 0) expect(explain, where).toMatch(new RegExp(stayed.map((child) => child.name).join("|")));
        // Quotes come from the note or from the learner's own rows
        const known = [
          "Tambah baris",
          `${parentIs} ${parent}`,
          ...VACCINES,
          ...siblings.map(({ name, needs }) => `${name} ${needs}`),
          ...rows.flatMap((r) => [spoken(r.child), spoken(r.parent), spoken(r.vaccine)]),
        ];
        for (const words of quoted(explain)) expect(known, where).toContain(words);
        const written = explain.match(/di baris (.+) kamu menulis (campak|polio)\./);
        if (written) expect(rows.some((r) => spoken(r.child) === written[1] && r.vaccine.join() === written[2]), where).toBe(true);
        const absent = explain.match(/belum ada baris dengan (\S+) di kolom Anak dan (\S+) di/);
        if (absent) expect(rows.some((r) => r.child.includes(absent[1]) && r.vaccine.includes(absent[2] as "campak")), where).toBe(false);
        const twice = explain.match(/^(\S+) kamu tulis di lebih/);
        if (twice) expect(rows.filter((r) => r.child.includes(twice[1])).length, where).toBeGreaterThan(1);
        const idle = explain.match(/Baris ke-(\d) di tabelmu tidak mengirim/);
        if (idle) expect(VACCINES.flatMap((v) => messageReceivers(current, [rows[Number(idle[1]) - 4]], v)), where).not.toContain(parent);
        const parentless = explain.match(/Di baris (.+), kolom Orang tua (?:kamu biarkan kosong|berisi “(.+)”)/);
        if (parentless) expect(rows.some((r) => spoken(r.child) === parentless[1] && spoken(r.parent) === (parentless[2] ?? "")), where).toBe(true);
        const example = explain.match(/isinya “(\S+)” saja, seperti di baris (\S+)\.$/);
        if (example) expect(current.rows.find((r) => r.child === example[2])?.vaccine, where).toBe(example[1]);
      }
    }
    expect(asks.size).toBe(7);
  });

  it("takes back what was written, and does not write a word twice in a cell", () => {
    const rows = writeWord([EMPTY_ROW], 0, "child", "Reza");
    expect(writeWord(rows, 0, "child", "Reza")).toEqual(rows);
    expect(eraseWord(rows, 0, "child", "Reza")).toEqual([EMPTY_ROW]);
  });

  it("brings other children on the next try", () => {
    MESSAGE_CASES.forEach((current, round) => {
      expect(judgeMessages(messageCase(round + 1), own(current))).not.toBeNull();
    });
  });
});

describe("words between the numbers", () => {
  it("adds only the cells with nothing but a number", () => {
    const cells = orderCells(ORDER_CASES[0]);
    expect(sheetTotal(cells)).toBe(20);
    expect(childrenIn(ORDER_CASES[0])).toBe(40);
    expect(sheetTotal(cells.map((cell, i) => (i === 1 ? crossWord(cell, 1) : cell)))).toBe(29);
    expect(cellText(crossWord(crossWord(cells[1], 1), 1))).toBe("9 anak");
  });

  it("leaves children without a meal when the total of the table is trusted", () => {
    expect(judgeOrder(ORDER_CASES[0], orderCells(ORDER_CASES[0]), 20)).toEqual({
      label: "20 anak tidak kebagian makanan.",
      why: "Sel “9 anak” dan “11 anak” berisi kata, jadi tidak ikut dijumlah. Tabelnya tidak memberi peringatan.",
      at: ["Mawar", "Anggrek"],
    });
  });

  it("accepts the number of children, and explains every total that the table can show", () => {
    for (const current of ORDER_CASES) {
      const children = childrenIn(current);
      let states = [[...orderCells(current)]];
      current.rows.forEach((_, i) => {
        states = states.flatMap((cells) =>
          subsets(cells[i].words.map((_word, w) => w)).map((crossed) =>
            cells.map((cell, at) => (at === i ? { ...cell, crossed } : cell))
          )
        );
      });
      for (const cells of states) {
        expect(judgeOrder(current, cells, children)).toBeNull();
        const shown = sheetTotal(cells);
        const result = judgeOrder(current, cells, shown);
        expect(result === null).toBe(shown === children);
        if (result) {
          expect(result.label).toBe(`${children - shown} anak tidak kebagian makanan.`);
          const lost = current.rows.filter((_, i) => cellText(cells[i]) !== String(current.rows[i].children));
          expect(result.at).toEqual(lost.map((r) => r.posyandu));
        }
        for (const order of [shown, children - 2, children + 3]) {
          if (order === 0 || order === children) continue;
          const hint = orderHint(current, cells, order);
          const where = `${order} for ${cells.map(cellText).join("|")}`;
          expectClearHint(hint, where);
          expect(hint.explain, where).toContain(`memesan ${order}`);
          const sum = hint.explain.match(/Total itu baru ([\d +]+), dari (.+?)\. /);
          if (sum) {
            const counted = current.rows.filter((r) => spoken(sum[2].split(/, | dan /)).split(/, | dan /).includes(r.posyandu));
            expect(sum[1], where).toBe(counted.map((r) => r.children).join(" + "));
            expect(counted.reduce((all, r) => all + r.children, 0), where).toBe(shown);
          }
          const pairs = [...hint.explain.matchAll(/(\S+) dengan (\d+) anak|(\d+) dari ([A-Z]\w+)|(\d+) anak di (\S+) tetap/g)];
          for (const [, a, b, c, d, e, g] of pairs) {
            const r = current.rows.find(({ posyandu }) => posyandu === (a ?? d ?? g))!;
            expect(String(r.children), where).toBe(b ?? c ?? e);
            expect(cellText(cells[current.rows.indexOf(r)]), where).not.toBe(String(r.children));
          }
        }
      }
      expect(judgeOrder(current, orderCells(current), children + 3)?.label).toBe("3 porsi tidak ada yang makan.");
    }
  });

  it("needs another number on the next try", () => {
    ORDER_CASES.forEach((current, round) => {
      const next = orderCase(round + 1);
      expect(judgeOrder(next, orderCells(next), childrenIn(current))).not.toBeNull();
    });
  });
});

describe("every row complete by itself", () => {
  const complete = (rows: readonly AgeRow[]): Filled =>
    Object.fromEntries(rows.filter((r) => !r.written).map((r) => [r.child, r.posyandu]));

  it("sorts the youngest first", () => {
    expect(youngestFirst(AGE_CASES[0]).map((r) => `${r.child} ${r.months}`)).toEqual([
      "Putri 7", "Ilham 9", "Gilang 11", "Zahra 14", "Salsa 20",
    ]);
  });

  it("sends three of five cards nowhere when the empty cells stay empty", () => {
    for (const rows of AGE_CASES) {
      const result = judgeCards(rows, {});
      expect(result?.label).toBe("3 dari 5 kartu tidak punya alamat.");
      expect(result?.at).toHaveLength(3);
    }
  });

  it("lets one of the 27 ways to fill the cells pass, and names every card that goes astray", () => {
    for (const rows of AGE_CASES) {
      const places = ["", ...new Set(rows.map((r) => r.posyandu))];
      const open = rows.filter((r) => !r.written);
      const ways = open.reduce<Filled[]>(
        (all, r) => all.flatMap((way) => places.map((place) => ({ ...way, [r.child]: place }))),
        [{}]
      );
      expect(ways).toHaveLength(27);
      expect(ways.filter((way) => judgeCards(rows, way) === null)).toEqual([complete(rows)]);
      for (const way of ways) {
        const result = judgeCards(rows, way);
        const wrong = open.filter((r) => way[r.child] !== r.posyandu).map((r) => r.child);
        expect([...(result?.at ?? [])].sort()).toEqual(wrong.sort());
        if (!result) continue;
        const hint = cardHint(rows, way);
        const where = JSON.stringify(way);
        expectClearHint(hint, where);
        const [, child, posyandu] = hint.explain.match(/^Di baris (\S+?),? (?:kolom Posyandu kamu biarkan kosong|kamu menulis (\S+))\./)!;
        expect(wrong, where).toContain(child);
        expect(way[child], where).toBe(posyandu ?? "");
        // An empty cell is told first, as on the result card
        expect(posyandu === undefined, where).toBe(wrong.some((name) => !way[name]));
        const mine = rows.find((r) => r.child === child)!;
        expect(hint.explain, where).toContain(mine.posyandu);
        const sorted = youngestFirst(rows);
        const above = sorted[sorted.indexOf(mine) - 1];
        const other = hint.explain.match(/di atasnya ada (\S+), dan \1 bukan anak/);
        if (other) expect([above.child, above.posyandu === mine.posyandu], where).toEqual([other[1], false]);
        if (hint.explain.includes("siapa-siapa")) expect(above, where).toBeUndefined();
        const chance = hint.explain.match(/kebetulan masih ada (\S+) dari/);
        if (chance) expect([above.child, above.posyandu], where).toEqual([chance[1], mine.posyandu]);
        if (posyandu) {
          const first = (place: string) => rows.findIndex((r) => r.posyandu === place);
          expect(hint.explain.includes("di bawahnya"), where).toBe(first(posyandu) > rows.indexOf(mine));
          expect(hint.explain, where).toContain(`di baris ${rows[first(mine.posyandu)].child}.`);
        }
      }
    }
  });

  it("brings other children on the next try", () => {
    AGE_CASES.forEach((rows, round) => expect(judgeCards(agesCase(round + 1), complete(rows))).not.toBeNull());
  });
});

describe("one table for three people", () => {
  const passes = (current: KaderCase, rows: readonly KaderRow[]) => usesOf(current, rows).every((use) => use.fine);
  const change = (rows: readonly KaderRow[], id: string, column: "posyandu" | "kader" | "children", ...words: number[]) =>
    changeCell(rows, id, column, (cell) => words.reduce(crossWord, cell));

  /** Fills the empty cell, crosses out the word, and gives both kaders of the shared row a row of their own. */
  const tidied = (current: KaderCase) => {
    let rows = kaderRows(current);
    for (const [i, line] of rows.entries()) {
      if (line.posyandu.words.length === 0) {
        rows = changeCell(rows, line.id, "posyandu", () => cellOf(cellText(rows.find((r) => r.id === `r${i}`)!.posyandu)));
      }
      if (line.kader.pair) {
        rows = copyRow(rows, line.id);
        for (const column of ["kader", "children"] as const) {
          rows = change(change(rows, line.id, column, 1), `${line.id}-copy`, column, 0);
        }
      } else if (line.children.words.length > 1) rows = change(rows, line.id, "children", 1);
    }
    return rows;
  };
  const results = (current: KaderCase, rows: readonly KaderRow[]) =>
    usesOf(current, rows).map((use) => `${use.result}. ${use.why}`.trim());
  const first = KADER_CASES[0];

  it("serves everybody from the tidy table, in every case", () => {
    for (const current of KADER_CASES) expect(passes(current, tidied(current))).toBe(true);
  });

  it("shows all three what happens when the table is left as it is", () => {
    expect(results(first, kaderRows(first))).toEqual([
      "4 kartu nama untuk 5 kader. Ada kartu bertulis “Dewi dan Siska”, padahal mereka dua orang.",
      "15 porsi untuk 30 anak. Sel “5 anak” dan “6 dan 4” tidak ikut dijumlah.",
      "Ada paket alat yang bermasalah. Paket untuk Yanti tidak punya alamat.",
    ]);
    for (const current of KADER_CASES) expect(usesOf(current, kaderRows(current)).some((use) => use.fine)).toBe(false);
  });

  it("gives every way of leaving something untidy its own consequence", () => {
    const good = tidied(first);
    const split = change(change(copyRow(good, "r4"), "r4", "kader", 1), "r4-copy", "kader", 0);
    expect(results(first, split)[0]).toContain("Ada kartu untuk “Nur” dan untuk “Aini”, dua orang yang tidak ada.");
    expect(results(first, change(good, "r4", "kader", 0))[0]).toContain("bertulis “Aini”, padahal namanya Nur Aini");
    const swapped = change(change(good, "r3", "children", 0, 1), "r3-copy", "children", 0, 1);
    expect(results(first, swapped)).toEqual([
      "5 kartu nama untuk 5 kader.",
      "30 porsi untuk 30 anak.",
      "Ada paket alat yang bermasalah. Paket untuk Dewi cukup untuk 4 anak, padahal anaknya 6. Paket untuk Siska cukup untuk 6 anak, padahal anaknya 4.",
    ]);
    expect(results(first, changeCell(good, "r2", "posyandu", () => cellOf("Mawar")))[2]).toContain("sampai di Mawar, padahal seharusnya ke Melati");
    expect(results(first, copyRow(good, "r1"))).toEqual([
      "6 kartu nama untuk 5 kader. Rina mendapat dua kartu.",
      "37 porsi untuk 30 anak. Ada anak yang terhitung dua kali.",
      "Semua paket alat sampai.",
    ]);
    expect(results(first, change(kaderRows(first), "r3", "kader", 1))[0]).toContain("Siska tidak mendapat kartu.");
    expect(results(first, change(good, "r1", "children", 0))[1]).toContain("Ada angka yang ikut tercoret.");
  });

  /** Which of the three results a question belongs to. */
  const ASKS: Readonly<Record<Use["id"], RegExp>> = {
    cards: /lebih dari satu orang|baris sendiri|perlu disalin|mana yang dua|setelah kamu mencoret/,
    meals: /bukan satu angka|nama pertama|setelah kamu mencoret/,
    tools: /posyandunya sendiri|nama pertama/,
  };
  const asked = new Set<string>();
  const checkHint = (current: KaderCase, rows: readonly KaderRow[], uses: readonly Use[]) => {
    const hint = kaderHint(current, rows);
    const where = rows.map((r) => [r.posyandu, r.kader, r.children].map(cellText).join("|")).join(" ; ") + `\n${hint.explain}`;
    expectClearHint(hint, where);
    expect(hint.ask, where).toMatch(ASKS[uses.find((use) => !use.fine)!.id]);
    asked.add(hint.ask);
    const { explain } = hint;
    const names = rows.map((r) => cellText(r.kader));
    const at = (name: string) => rows.find((r) => cellText(r.kader) === name)!;
    const known = [...current.texts.flat(), ...rows.flatMap((r) => [cellText(r.kader), cellText(r.children)]), "anak", ...current.kaders.map((k) => k.name)];
    for (const words of quoted(explain)) expect(known, where).toContain(words);
    const gone = explain.match(/^Kamu mencoret (.+), dan tidak ada/);
    if (gone) expect(names, where).not.toContain(gone[1]);
    const twice = explain.match(/sekarang tertulis (.+?)\. Satu/);
    if (twice) expect(names.filter((name) => name === twice[1]), where).toHaveLength(2);
    const lost = explain.match(/yang tadinya sebaris|Ia tadinya sebaris dengan (\S+)\./);
    if (lost?.[1]) expect(current.texts.some(([, text]) => text.includes(lost[1]) && text.includes(gone![1])), where).toBe(true);
    const got = explain.match(/Di tabelmu (\S+) mendapat (\d+)\.$/);
    if (got) {
      expect(cellText(at(got[1]).children), where).toBe(got[2]);
      for (const [, figure, name] of explain.matchAll(/(\d+) milik (\S+?)(?= dan|\.)/g)) {
        expect(current.kaders.find((k) => k.name === name)?.children, where).toBe(Number(figure));
      }
    }
    const word = explain.match(/^Di baris (.+) masih tertulis “(.+?)”/);
    if (word) expect(cellText(at(word[1]).children), where).toBe(word[2]);
    const figure = explain.match(/^Di baris (.+) kamu mencoret (\d+), jadi jumlah/);
    if (figure) {
      expect(current.kaders.find((k) => k.name === figure[1])?.children, where).toBe(Number(figure[2]));
      expect(cellText(at(figure[1]).children), where).not.toMatch(/\d/);
    }
    const place = explain.match(/^Di baris (.+?),? (?:kolom Posyandu kamu biarkan (kosong)|kamu mencoret (\D+), jadi kolom Posyandu|kamu menulis (\S+)\.)/);
    if (place) {
      const kader = current.kaders.find((k) => k.name === place[1])!;
      expect(cellText(at(place[1]).posyandu), where).toBe(place[4] ?? "");
      expect(place[4], where).not.toBe(kader.posyandu);
      if (!place[3]) expect(explain, where).toContain(kader.posyandu);
    }
  };

  it("passes only a table that says for each kader where and how many, whatever is crossed out or copied", () => {
    const random = seededRandom(5);
    const flip = (chance: number) => random() < chance;
    const text = (r: KaderRow) => [r.posyandu, r.kader, r.children].map(cellText).join("|");
    for (const current of KADER_CASES) {
      const truth = current.kaders.map((k) => `${k.posyandu}|${k.name}|${k.children}`).sort().join("\n");
      let passed = 0;
      for (let i = 0; i < 20_000; i++) {
        // From the untouched and from the tidy table, with few or many random changes
        let rows = i % 2 ? tidied(current) : kaderRows(current);
        const chance = i % 3 ? 0.08 : 0.4;
        for (const { id } of rows) if (!id.endsWith("-copy") && flip(chance)) rows = copyRow(rows, id);
        for (const { id } of rows) {
          for (const column of ["posyandu", "kader", "children"] as const) {
            rows = changeCell(rows, id, column, (cell) => cell.words.reduce((c, _, w) => (flip(chance) ? crossWord(c, w) : c), cell));
          }
          if (flip(chance)) {
            const places = posyandusIn(current);
            rows = changeCell(rows, id, "posyandu", () => cellOf(places[Math.floor(random() * places.length)]));
          }
        }
        const tidy = rows.map(text).filter((line) => line !== "||").sort().join("\n") === truth;
        const uses = usesOf(current, rows);
        if (uses.every((use) => use.fine) !== tidy) throw new Error(`wrong verdict: ${rows.map(text).join(" ; ")}`);
        expect(uses.every((use) => use.fine === (use.why === ""))).toBe(true);
        if (tidy) passed++;
        else checkHint(current, rows, uses);
      }
      expect(passed).toBeGreaterThan(0);
    }
    expect(asked.size).toBe(8);
  });

  it("brings other kaders, and another place for each problem, on the next try", () => {
    const places = (current: KaderCase) =>
      [(t: readonly string[]) => t[0] === "", (t: readonly string[]) => t[1].includes(" dan "), (t: readonly string[]) => t[2].includes("anak")].map(
        (is) => current.texts.findIndex(is)
      );
    KADER_CASES.forEach((current, round) => {
      const next = kaderCase(round + 1);
      expect(passes(next, tidied(current))).toBe(false);
      places(next).forEach((at, i) => expect(at).not.toBe(places(current)[i]));
    });
  });
});
