import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  FEWEST,
  HANDOUTS,
  HANDOUT_NAMES,
  NOTHING_DECIDED,
  boardCaseOf,
  boardHint,
  boardResult,
  counterCaseOf,
  counterHint,
  counterMissed,
  counterResults,
  countCaseOf,
  knownFrom,
  lineCount,
  mergeLines,
  printHint,
  printResult,
  readerSum,
  safeReason,
  splitLine,
  toggleColumn,
  toggleCover,
  totalOf,
  untouched,
  type CountCase,
  type Printed,
} from "./kelas-7-2";

/** More than one time around every list and every combination of them. */
const ROUNDS = Array.from({ length: 61 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
const FEW = ["", "orangnya", "keduanya", "ketiganya", "keempatnya"];

describe("a list for the notice board", () => {
  /** All 32 ways to take columns off. */
  const WAYS = upTo(32).map((way) => upTo(5).filter((column) => way & (1 << column)));
  const passing = (round: number) => WAYS.filter((removed) => boardResult(boardCaseOf(round), removed).outcome === null);
  const column = (round: number, name: string) => boardCaseOf(round).columns.indexOf(name);

  it("starts with the case of the card", () => {
    const card = boardCaseOf(0);
    expect(card.columns).toEqual(["Nama", "NIK", "Kecamatan", "Pekerjaan", "Umur"]);
    expect(boardResult(card, [0, 1]).outcome).toEqual({
      label: "Di pesta nikah, Pak Rusdi disuguhi bubur.",
      why: "Yang lain mendapat rendang. Di daftar itu cuma ada satu wali nagari.",
    });
    const onlyAge = boardResult(card, [0, 1, 3]);
    expect(onlyAge.recognised).toBe("Nek Jamilah");
    expect(onlyAge.outcome?.why).toContain("94");
    expect(boardResult(card, [0, 1, 2, 3, 4]).outcome?.label).toBe("Dokter gigi berputar-putar sampai sore.");
    expect(boardResult(card, [0, 1, 3, 4]).outcome).toBeNull();
  });

  it("passes in 1 of 32 ways: only what the reader needs stays", () => {
    for (const round of ROUNDS) {
      const { needed } = boardCaseOf(round);
      expect(passing(round)).toEqual([upTo(5).filter((one) => one !== needed)]);
      expect(passing(round)).not.toEqual(passing(round + 1));
    }
  });

  it("fails for the careless ways of the card in every case: only name and NIK, one more left, everything", () => {
    for (const round of ROUNDS) {
      const current = boardCaseOf(round);
      const direct = [column(round, "Nama"), column(round, "NIK")];
      expect(boardResult(current, direct).recognised).not.toBeNull();
      for (const left of upTo(5).filter((one) => one !== current.needed)) {
        const removed = upTo(5).filter((one) => one !== current.needed && one !== left);
        expect(boardResult(current, removed).recognised).not.toBeNull();
      }
      expect(boardResult(current, upTo(5)).readerLost).toBe(true);
      expect(boardResult(current, []).recognised).not.toBeNull();
    }
  });

  it("has a real reason for every column: the others point at one person, the needed one at nobody", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const { rows, needed, clues, columns, nameColumn } = boardCaseOf(round);
      const howOften = (at: number, value: string) => rows.filter((row) => row[at] === value).length;
      expect(columns).toHaveLength(5);
      expect(columns[nameColumn]).toBe("Nama");
      for (const row of rows) {
        expect(row).toHaveLength(5);
        expect(howOften(needed, row[needed])).toBeGreaterThanOrEqual(2);
        expect(row[column(round, "NIK")]).toMatch(/^1311…\d\d$/); // never a full number
      }
      expect(clues.map((clue) => clue.column).sort()).toEqual(upTo(5).filter((one) => one !== needed));
      for (const clue of clues) expect(howOften(clue.column, rows[clue.row][clue.column])).toBe(1);
    }
  });

  it("tells the truth in all 32 ways, also when somebody is recognised and the reader is lost", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = boardCaseOf(round);
      for (const removed of WAYS) {
        const { recognised, readerLost, outcome } = boardResult(current, removed);
        const words = outcome ? `${outcome.label} ${outcome.why}` : "";
        const kept = upTo(5).filter((one) => !removed.includes(one));
        expect(recognised === null).toBe(kept.every((one) => one === current.needed));
        expect(readerLost).toBe(!kept.includes(current.needed));
        expect([words.includes(current.lost), words.includes(current.missing)]).toEqual([readerLost, readerLost]);
        expect(words.includes(current.feast.soft)).toBe(recognised !== null);
        // The clue that is told still hangs on the board, and belongs to the one who is named
        const told = current.clues.filter(({ text }) => words.includes(text));
        expect(told).toHaveLength(recognised === null ? 0 : 1);
        for (const clue of told) {
          expect(kept).toContain(clue.column);
          expect(current.rows[clue.row][current.nameColumn]).toBe(recognised);
        }
      }
    }
  });

  it("takes every column back", () => {
    const all = upTo(5).reduce<readonly number[]>(toggleColumn, []);
    expect(all).toEqual(upTo(5));
    expect(upTo(5).reduce(toggleColumn, all)).toEqual([]);
  });

  it("board: names a column that was left, who is known by it, and the column that the reader needs", () => {
    for (const round of upTo(4)) {
      const current = boardCaseOf(round);
      const { columns, rows, nameColumn, needed, readerName } = current;
      for (const removed of WAYS) {
        const { outcome, recognised } = boardResult(current, removed);
        if (!outcome) continue;
        const { explain, ask } = boardHint(current, removed);
        expectClearHint({ explain, ask }, `${round}, ${removed}`);
        expect(explain).toContain(readerName);
        expect(explain).toMatch(new RegExp(`kolom ${columns[needed]}`, "i"));
        expect(explain.includes("malah kamu hapus")).toBe(recognised !== null && removed.includes(needed));
        if (!recognised) {
          expect(removed).toHaveLength(5);
          for (const row of rows) expect(rows.filter((one) => one[needed] === row[needed])).toHaveLength(2);
          continue;
        }
        const left = columns.indexOf(explain.match(/kolom (.+?) masih ada di papan/i)![1]);
        expect(removed).not.toContain(left);
        expect(left).not.toBe(needed);
        expect(explain).toContain(recognised);
        const quoted = explain.match(/dari “(.+?)”/)?.[1].replace("Jalan", "Jl.");
        // Without a quote it is the name or the NIK itself; with one, both are gone
        expect(quoted === undefined).toBe(["Nama", "NIK"].includes(columns[left]));
        if (quoted) {
          expect(rows.filter((row) => row[left] === quoted).map((row) => row[nameColumn])).toEqual([recognised]);
          expect(removed).toEqual(expect.arrayContaining([columns.indexOf("Nama"), columns.indexOf("NIK")]));
        }
      }
    }
  });
});

describe("a table of counts for the newspaper", () => {
  /** Every way to put the places together, each line covered or not. */
  const waysFor = ({ places }: CountCase): readonly Printed[] => {
    const partitions = places.reduce<readonly (readonly (readonly number[])[])[]>(
      (all, _, place) =>
        all.flatMap((lines) => [
          ...lines.map((_line, at) => lines.map((line, i) => (i === at ? [...line, place] : line))),
          [...lines, [place]],
        ]),
      [[]]
    );
    return partitions.flatMap((lines) =>
      upTo(2 ** lines.length).map((way) => lines.map((line, i) => ({ places: line, covered: Boolean(way & (1 << i)) })))
    );
  };
  const passes = (current: CountCase, printed: Printed) => printResult(current, printed).outcome === null;
  const passing = (round: number) => waysFor(countCaseOf(round)).filter((way) => passes(countCaseOf(round), way));

  /** Every way to share out the total over so many places. */
  const tablesOf = (total: number, places: number): readonly (readonly number[])[] =>
    places === 1
      ? [[total]]
      : upTo(total + 1).flatMap((first) => tablesOf(total - first, places - 1).map((rest) => [first, ...rest]));

  it("starts with the case of the card", () => {
    const card = countCaseOf(0);
    expect([card.counts, totalOf(card), FEWEST]).toEqual([[8, 1, 12], 21, 5]);
    const covered = printResult(card, toggleCover(untouched(card), 1)).outcome;
    expect(covered?.label).toBe("Pembaca koran menghitung 21 - 8 - 12. Sisanya 1.");
    expect(covered?.why).toBe("Angka Sangir Jujuan ditutup, tapi totalnya tercetak. Sore itu orangnya sudah ketahuan.");
    const merged = mergeLines(untouched(card), 1, 0);
    expect(merged.map(({ places }) => lineCount(card, places))).toEqual([9, 12]);
    expect(passes(card, merged)).toBe(true);
    expect(passes(card, mergeLines(untouched(card), 1, 2))).toBe(true);
    const all = printResult(card, mergeLines(merged, 0, 1)).outcome;
    expect(all?.label).toBe("Dua mobil dokter gigi pergi ke tempat yang sama.");
  });

  it("knows exactly what a reader can work out, for every way of merging and covering", () => {
    // Beside the figures in print stand all tables that would have looked the same. What is equal in
    // all of them is known to the reader. For 5 places there are too many: there only the tables in which
    // every place has at most one person more or less, enough to see each sum that can change at all.
    for (const round of ROUNDS.slice(0, 5)) {
      const current = countCaseOf(round);
      const n = current.places.length;
      const near = current.counts
        .reduce<readonly (readonly number[])[]>((all, count) => all.flatMap((one) => [-1, 0, 1].map((step) => [...one, count + step])), [[]])
        .filter((counts) => counts.reduce((all, count) => all + count, 0) === totalOf(current));
      const tables = n > 4 ? near : tablesOf(totalOf(current), n);
      const groups = upTo(2 ** n).slice(1).map((way) => upTo(n).filter((place) => way & (1 << place)));
      for (const printed of waysFor(current)) {
        const inSight = printed.filter(({ covered }) => !covered);
        const alike = tables.filter((counts) =>
          inSight.every(({ places }) => places.reduce((all, place) => all + counts[place], 0) === lineCount(current, places))
        );
        const certain = groups.filter((group) => {
          const sums = new Set(alike.map((counts) => group.reduce((all, place) => all + counts[place], 0)));
          return sums.size === 1;
        });
        const smallKnown = certain.some((group) => lineCount(current, group) < FEWEST);
        // Something other than all places together is known: one place can be told from another
        const toldApart = certain.some((group) => group.length < n);
        expect(passes(current, printed)).toBe(!smallKnown && toldApart);
      }
    }
  });

  it("reads and works out the real figures, and adds up to the total", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const current = countCaseOf(round);
      for (const printed of waysFor(current)) {
        const known = knownFrom(current, printed);
        for (const { places, count } of known) expect(count).toBe(lineCount(current, places));
        expect(known.reduce((all, { count }) => all + count, 0)).toBe(totalOf(current));
        expect(known.flatMap(({ places }) => places).sort()).toEqual(upTo(current.places.length));
        const left = known.find(({ workedOut }) => workedOut);
        const [first, ...rest] = readerSum(current, printed).split(" - ").map(Number);
        expect(rest.reduce((all, one) => all - one, first)).toBe(left?.count ?? 0);
      }
    }
  });

  it("has a truthful text for every way", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const current = countCaseOf(round);
      for (const printed of waysFor(current)) {
        const { small, oneFigure, outcome } = printResult(current, printed);
        const covered = printed.filter((line) => line.covered);
        if (!outcome) {
          const { why } = safeReason(current, printed);
          const left = knownFrom(current, printed).find(({ workedOut }) => workedOut);
          expect(why.includes("yang digabung")).toBe(covered.length < 2);
          expect(why.includes("ditutup sekaligus")).toBe(covered.length > 1);
          if (left) expect(why).toContain(`: ${left.count}.`);
          // Where the text credits merged lines there is one
          if (covered.length < 2) expect(printed.some(({ places }) => places.length > 1)).toBe(true);
        } else if (small) {
          expect(small.count).toBeGreaterThan(0);
          expect(outcome.why).toContain(`${FEW[small.count]} sudah ketahuan`);
          expect(outcome.label.includes("menghitung")).toBe(small.workedOut);
          expect(outcome.why.includes("totalnya tercetak")).toBe(small.workedOut && covered.length === 1);
        } else {
          expect(oneFigure).toBe(true);
          expect(outcome.why).toContain(String(totalOf(current)));
        }
      }
    }
  });

  it("fails for the careless ways in every case: nothing done, each small one covered, all together, all covered", () => {
    for (const round of ROUNDS) {
      const current = countCaseOf(round);
      const table = untouched(current);
      const small = upTo(table.length).filter((i) => current.counts[i] < FEWEST);
      expect(small.length).toBeGreaterThan(0);
      // Covering what is too small is never enough, also when there are two of them
      expect(current.counts.reduce((all, one) => all + (one < FEWEST ? one : 0), 0)).toBeLessThan(FEWEST);
      expect(passes(current, table)).toBe(false);
      expect(passes(current, small.reduce(toggleCover, table))).toBe(false);
      expect(passes(current, upTo(table.length).reduce(toggleCover, table))).toBe(false);
      const together = upTo(table.length - 1).reduce<Printed>((now) => mergeLines(now, 0, 1), table);
      expect(together).toHaveLength(1);
      expect(passes(current, together)).toBe(false);
      expect(passes(current, toggleCover(together, 0))).toBe(false);
    }
  });

  it("passes when the small ones go together with any line that is big enough", () => {
    for (const round of ROUNDS) {
      const current = countCaseOf(round);
      const small = upTo(current.places.length).filter((i) => current.counts[i] < FEWEST);
      for (const big of upTo(current.places.length).filter((i) => !small.includes(i))) {
        const printed = small.reduce<Printed>((now, place) => {
          const at = (one: number) => now.findIndex(({ places }) => places.includes(one));
          return mergeLines(now, at(place), at(big));
        }, untouched(current));
        expect(passes(current, printed)).toBe(true);
      }
    }
  });

  it("does not take the way of the round before", () => {
    // The same rows of the next table; a row that the old table did not have stays as it is
    const again = (way: Printed, next: CountCase): Printed => {
      const there = next.places.length;
      const same = way.map((line) => ({ ...line, places: line.places.filter((place) => place < there) }));
      const placed = same.flatMap(({ places }) => places);
      const others = upTo(there).filter((place) => !placed.includes(place)).map((place) => ({ places: [place], covered: false }));
      return [...same.filter(({ places }) => places.length > 0), ...others];
    };
    for (const round of ROUNDS.slice(0, 5)) {
      const next = countCaseOf(round + 1);
      const still = passing(round).filter((way) => passes(next, again(way, next)));
      const share = still.length / passing(round).length;
      if (next.places.length > countCaseOf(round).places.length) expect(share).toBe(0);
      // In a smaller table some of the rows are gone, so a part of the old way can fit by chance
      expect(share).toBeLessThan(0.45);
    }
  });

  it("is met by about 4 in 10 of all ways at most, by 1 in 3 or less in most rounds", () => {
    const shares = upTo(5).map((round) => passing(round).length / waysFor(countCaseOf(round)).length);
    expect(passing(0)).toHaveLength(8);
    expect(waysFor(countCaseOf(0))).toHaveLength(22);
    for (const share of shares) expect(share).toBeLessThan(0.41);
    expect(shares.filter((share) => share < 0.34)).toHaveLength(3);
  });

  it("takes everything apart again", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const table = untouched(countCaseOf(round));
      for (const a of upTo(table.length)) {
        expect(toggleCover(toggleCover(table, a), a)).toEqual(table);
        expect(mergeLines(table, a, a)).toEqual(table);
        for (const b of upTo(table.length).filter((one) => one !== a)) {
          const merged = mergeLines(toggleCover(table, a), a, b);
          expect(merged.some(({ covered }) => covered)).toBe(false);
          expect(splitLine(merged, merged.findIndex(({ places }) => places.length === 2))).toEqual(table);
        }
      }
    }
  });

  it("newspaper: names what the reader knows, and a merge that is really safe", () => {
    for (const round of upTo(5)) {
      const current = countCaseOf(round);
      const placesIn = (names: string) => names.split(/, | dan /).map((name) => current.places.indexOf(name));
      for (const printed of waysFor(current)) {
        const { outcome, small } = printResult(current, printed);
        if (!outcome) continue;
        const { explain, ask } = printHint(current, printed);
        expectClearHint({ explain, ask }, `${round}, ${JSON.stringify(printed)}`);
        const [, names, count] = explain.match(/(?:Kalau|gabungkan) (.+?)(?: digabung, yang tercetak satu angka:|, jadi) (\d+)/)!;
        const merged = placesIn(names);
        expect(lineCount(current, merged)).toBe(Number(count));
        const solved = [merged, ...upTo(current.places.length).filter((place) => !merged.includes(place)).map((place) => [place])];
        expect(printResult(current, solved.map((places) => ({ places, covered: false }))).outcome).toBeNull();
        if (small) {
          const [, where] = explain.match(small.workedOut ? /^Angka (.+?) kamu tutup/ : /orang untuk (.+?), kurang/)!;
          expect(placesIn(where).sort()).toEqual([...small.places].sort());
          expect(explain).toContain(small.workedOut ? `totalnya, ${totalOf(current)},` : `tercetak ${small.count} orang`);
        } else {
          const [, alone, own] = explain.match(/jadi \d+\. (.+?) tetap punya angka sendiri, (\d+)\./)!;
          expect(merged).not.toContain(current.places.indexOf(alone));
          expect(current.counts[current.places.indexOf(alone)]).toBe(Number(own));
        }
      }
    }
  });
});

describe("four people at the counter", () => {
  const WAYS = upTo(81).map((i) => [27, 9, 3, 1].map((size) => HANDOUTS[Math.floor(i / size) % 3]));
  const passing = (round: number) =>
    WAYS.filter((way) => counterMissed(counterResults(counterCaseOf(round), way)) === null);

  it("starts with the four of the card", () => {
    expect(counterCaseOf(0).map(({ who }) => who)).toEqual([
      "wartawan",
      "penjual lem gigi palsu",
      "satu tim denganmu",
      "seorang keponakan",
    ]);
    expect(passing(0)).toContainEqual(["merged", "nothing", "full", "nothing"]);
    const careless = counterResults(counterCaseOf(0), ["full", "full", "merged", "full"]);
    expect(careless.map(({ right }) => right)).toEqual([false, false, false, false]);
    expect(careless[1].act.text).toContain("waktu makan siang");
  });

  it("passes in 4 of 81 ways: the full list only for who works with it, the table also for the curious", () => {
    for (const round of ROUNDS) {
      const people = counterCaseOf(round);
      const curious = people.filter(({ need }) => need === "nothing").length;
      expect(passing(round)).toHaveLength(2 ** curious);
      expect(passing(round).length).toBeLessThanOrEqual(4);
      for (const way of passing(round)) {
        people.forEach(({ need }, i) => {
          expect(way[i] === "full").toBe(need === "full");
          if (need === "merged") expect(way[i]).toBe("merged");
        });
      }
    }
  });

  it("never passes with the same for everybody or with the answer of the round before", () => {
    for (const round of ROUNDS) {
      for (const handout of HANDOUTS) {
        expect(counterMissed(counterResults(counterCaseOf(round), Array(4).fill(handout)))).not.toBeNull();
      }
      const before = passing(round).map((way) => way.join());
      expect(passing(round + 1).filter((way) => before.includes(way.join()))).toEqual([]);
    }
  });

  it("has 1 or 2 who may have the list, somebody who may not, and no place that is always right", () => {
    for (const round of upTo(4)) {
      const needs = counterCaseOf(round).map(({ need }) => need);
      expect([1, 2]).toContain(needs.filter((need) => need === "full").length);
      expect(new Set(needs).size).toBe(3);
    }
    for (const place of upTo(4)) {
      expect(new Set(upTo(4).map((round) => counterCaseOf(round)[place].need)).size).toBeGreaterThan(1);
    }
  });

  it("shows what happened with what was given, and the right one beside it", () => {
    for (const round of upTo(4)) {
      const people = counterCaseOf(round);
      expect(new Set(people.map(({ name }) => name)).size).toBe(4);
      for (const way of WAYS) {
        const results = counterResults(people, way);
        results.forEach(({ right, act, yours, fits }, i) => {
          expect(act).toBe(people[i].acts[way[i]]);
          expect(yours).toBe(HANDOUT_NAMES[way[i]]);
          expect(fits.toLowerCase().includes(yours.toLowerCase())).toBe(right);
        });
        const missed = results.filter(({ right }) => !right).length;
        expect(counterMissed(results)?.split(" ")[0]).toBe([undefined, "Satu", "Dua", "Tiga", "Empat"][missed]);
      }
      // Whoever asks if somebody is on the list hears why no answer is an answer too
      for (const { asks, note } of people) expect(note !== undefined).toBe(/ada di daftar\?/.test(asks));
    }
    expect(NOTHING_DECIDED).toHaveLength(4);
  });

  it("counter: says what each of the sixteen wants to do, and what they got instead", () => {
    const seen = new Set<string>();
    for (const round of upTo(4)) {
      for (const visitor of counterCaseOf(round)) {
        for (const handout of HANDOUTS) {
          const [{ right }] = counterResults([visitor], [handout]);
          if (right) continue;
          const { explain, ask } = counterHint(visitor, handout);
          expectClearHint({ explain, ask }, `${visitor.name}, ${handout}`);
          expect(explain).toContain(`${visitor.need === "full" ? "bertugas" : "mau"} ${visitor.wants}`);
          expect(explain).toContain(
            handout === "nothing" ? `tidak memberi ${visitor.name} apa-apa` : `memberi ${visitor.name} ${HANDOUT_NAMES[handout].toLowerCase()}`,
          );
          const endings: Record<string, string> = {
            "full merged": "hanya ada jumlah",
            "full nothing": "tidak bisa menyelesaikannya",
            "merged full": "21 nama ikut terbawa",
            "merged nothing": "sudah terbit di koran",
            "nothing full": "tetap terurus",
          };
          expect(explain).toContain(endings[`${visitor.need} ${handout}`]);
          expect(ask).toContain(visitor.need === "merged" ? "jumlahnya saja" : "berhenti tanpa nama-nama itu");
          seen.add(visitor.name);
        }
      }
    }
    expect(seen.size).toBe(16);
  });
});

describe("the words", () => {
  it("do not use the official word before a result does, and never say that something is wrong", () => {
    const words = [
      ...upTo(4).map(boardCaseOf),
      ...upTo(5).map(countCaseOf),
      ...upTo(4).map(counterCaseOf),
      ...upTo(5).flatMap((round) => [printResult(countCaseOf(round), untouched(countCaseOf(round))).outcome]),
    ]
      .map((one) => JSON.stringify(one))
      .join(" ");
    expect(words).not.toMatch(/kerahasiaan|confidential|\bsalah(?! ketik)|—|·/i);
  });
});
