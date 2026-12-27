import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  FIRST_ROPE,
  LAST_ROPE,
  START_ROPES,
  ageToPlace,
  answerOf,
  beltCaseOf,
  beltHint,
  beltItems,
  beltOutcome,
  boxesFor,
  floatsNeededAt,
  groupsOf,
  guestCaseOf,
  isReplied,
  moveRope,
  openSpring,
  orderHint,
  orderOutcome,
  placeToRope,
  poolsCaseOf,
  rangeWords,
  requestHint,
  requestResult,
  requestsMissed,
  requestsOf,
  springHint,
  type BoxLabel,
  type PoolsCase,
  type Reply,
  type Request,
  type Ropes,
} from "./kelas-5-2";

/** More rounds than there are cases, so that the last one is followed by the first. */
const ROUNDS = Array.from({ length: 21 }, (_, round) => round);
const ALL_ROPES: readonly Ropes[] = Array.from({ length: LAST_ROPE }, (_, i) =>
  Array.from({ length: LAST_ROPE - 1 - i }, (_, j): Ropes => [i + 1, i + j + 2])
).flat();
const sum = (figures: readonly number[]) => figures.reduce((total, figure) => total + figure, 0);

describe("ropes on the age line", () => {
  it("can be put at every age from 1 to 80, also by hand", () => {
    for (let rope = FIRST_ROPE; rope <= LAST_ROPE; rope++) {
      expect(placeToRope(ageToPlace(rope))).toBe(rope);
      expect(ageToPlace(rope)).toBeGreaterThan(ageToPlace(rope - 1));
    }
    expect(ageToPlace(0)).toBe(0);
    expect(ageToPlace(81)).toBe(1);
    expect(placeToRope(-1)).toBe(FIRST_ROPE);
    expect(placeToRope(2)).toBe(LAST_ROPE);
  });

  it("do not pass each other", () => {
    expect(moveRope([18, 50], 0, 70)).toEqual([49, 50]);
    expect(moveRope([18, 50], 1, 2)).toEqual([18, 19]);
    expect(moveRope([18, 50], 0, -4)).toEqual([FIRST_ROPE, 50]);
    expect(moveRope([18, 50], 1, 99)).toEqual([18, LAST_ROPE]);
  });

  it("put everybody in exactly one group", () => {
    const { ages } = guestCaseOf(0);
    expect(groupsOf(ages, [18, 50]).map((group) => [rangeWords(group), group.count])).toEqual([
      ["0-17", 7],
      ["18-49", 2],
      ["50 ke atas", 3],
    ]);
    expect(rangeWords({ from: 4, to: 4 })).toBe("4");
    for (const ropes of ALL_ROPES) expect(sum(groupsOf(ages, ropes).map(({ count }) => count))).toBe(12);
  });
});

describe("the guest book of the hot spring", () => {
  it("starts with the case of the card", () => {
    const opening = openSpring(guestCaseOf(0), [18, 50]);
    expect(opening).toMatchObject({ floats: 7, floatsNeeded: 4, tickets: 3, ticketsNeeded: 2 });
    expect(opening.outcome?.label).toBe("Yang berumur 13 tahun mendapat pelampung bebek.");
    expect(opening.outcome?.why).toContain("Yang berumur 59 tahun masuk gratis.");
  });

  it("passes for exactly one of the 3160 ways to put the ropes, never for the one before", () => {
    expect(ALL_ROPES).toHaveLength(3160);
    for (const round of ROUNDS.slice(0, 6)) {
      const current = guestCaseOf(round);
      const passed = ALL_ROPES.filter((ropes) => openSpring(current, ropes).outcome === null);
      expect(passed).toEqual([[current.floatBelow, current.freeFrom]]);
      expect(openSpring(current, START_ROPES).outcome).not.toBeNull();
      const next = guestCaseOf(round + 1);
      expect(next.floatBelow).not.toBe(current.floatBelow);
      expect(next.freeFrom).not.toBe(current.freeFrom);
    }
  });

  it("adds the rows within a limit, and takes the row across it only when there is no other", () => {
    const gate = (ropes: Ropes) => {
      const { floats, tickets } = openSpring(guestCaseOf(0), ropes);
      return [floats, tickets];
    };
    expect(gate([3, 7])).toEqual([1, 7]); // 0-2 for the floats; 7 and older for the tickets
    expect(gate([2, 5])).toEqual([4, 8]); // 0-1 and 2-4 together are 0-4
    expect(gate([58, 66])).toEqual([9, 1]);
    expect(gate([62, 66])).toEqual([11, 1]); // 62-65 is empty
  });

  it("tells for every way what really happened at the gate", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const current = guestCaseOf(round);
      const { ages, floatBelow, freeFrom } = current;
      expect(ages).toHaveLength(12);
      expect([...ages].sort((a, b) => a - b)).toEqual(ages);
      for (const ropes of ALL_ROPES) {
        const { floats, floatsNeeded, tickets, ticketsNeeded, outcome } = openSpring(current, ropes);
        const told = `${outcome?.label} ${outcome?.why}`;
        const inDuck = told.match(/berumur (\d+) tahun mendapat/);
        const free = told.match(/berumur (\d+) tahun masuk/);
        const pays = told.match(/berumur (\d+) tahun harus/);
        const dry = told.match(/(\d+) anak berdiri/);
        expect(Boolean(inDuck)).toBe(floats > floatsNeeded);
        expect(Boolean(dry)).toBe(floats < floatsNeeded);
        expect(Boolean(free)).toBe(tickets > ticketsNeeded);
        expect(Boolean(pays)).toBe(tickets < ticketsNeeded);
        if (inDuck) expect(Number(inDuck[1])).toBeGreaterThanOrEqual(floatBelow);
        if (free) expect(Number(free[1])).toBeLessThan(freeFrom);
        if (pays) expect(Number(pays[1])).toBeGreaterThanOrEqual(freeFrom);
        if (dry) expect(Number(dry[1])).toBe(ages.filter((age) => age < floatBelow).length - floats);
      }
    }
  });
});

describe("three pools, one order", () => {
  const firstRows = ({ pools }: PoolsCase) => pools.map(({ ages, ropes }) => groupsOf(ages, ropes)[0].count);
  /** Every row that begins below the limit, also the ones that reach beyond it. */
  const touching = ({ pools, floatBelow }: PoolsCase) =>
    pools.map(({ ages, ropes }) => sum(groupsOf(ages, ropes).filter(({ from }) => from < floatBelow).map(({ count }) => count)));

  it("starts with the case of the card", () => {
    const card = poolsCaseOf(0);
    const rows = card.pools.map(({ ages, ropes }) => groupsOf(ages, ropes).map((group) => `${rangeWords(group)}: ${group.count}`));
    expect(rows[0][0]).toBe("0-4: 7");
    expect(rows[1].slice(0, 2)).toEqual(["0-1: 2", "2-4: 8"]);
    expect(rows[2][0]).toBe("0-6: 6");
    expect([floatsNeededAt(card), sum(firstRows(card)), sum(touching(card))]).toEqual([21, 15, 23]);
    expect(orderOutcome(card, 15)?.label).toBe("6 anak berdiri di tepi kolam tanpa pelampung.");
    expect(orderOutcome(card, 23)?.label).toBe("2 pelampung sisa.");
  });

  it("has one pool that fits, one with smaller rows and one with a wider row", () => {
    for (const round of ROUNDS) {
      const { pools, floatBelow } = poolsCaseOf(round);
      const kinds = pools.map(({ ropes }) =>
        ropes[0] === floatBelow ? "fits" : ropes.includes(floatBelow) ? "split" : ropes[0] > floatBelow ? "wide" : "crossing"
      );
      expect([...kinds].sort()).toEqual(["fits", "split", "wide"]);
      expect(pools.every(({ ropes }) => ropes.length > 1)).toBe(true); // there is always more than the first rows
    }
  });

  it("passes only with the ages of the wide pool, and fails for every mix of careless readings", () => {
    for (const round of ROUNDS) {
      const current = poolsCaseOf(round);
      const needed = floatsNeededAt(current);
      expect(orderOutcome(current, needed)).toBeNull();
      const [first, touch] = [firstRows(current), touching(current)];
      const right = current.pools.map(({ ages }) => ages.filter((age) => age < current.floatBelow).length);
      for (let mix = 0; mix < 27; mix++) {
        const readings = [0, 1, 2].map((i) => [first, touch, right][Math.floor(mix / 3 ** i) % 3][i]);
        const allRight = readings.every((reading, i) => reading === right[i]);
        expect(orderOutcome(current, sum(readings)) === null, `${round}: ${readings}`).toBe(allRight);
      }
      expect(floatsNeededAt(poolsCaseOf(round + 1))).not.toBe(needed);
    }
  });

  it("names a pool to which its words apply", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = poolsCaseOf(round);
      const needed = floatsNeededAt(current);
      for (let order = 0; order < 60; order++) {
        const outcome = orderOutcome(current, order);
        if (!outcome) continue;
        const { ages, ropes, name } = current.pools[outcome.pool];
        expect(outcome.why).toContain(name);
        if (order < needed) {
          expect(ropes.indexOf(current.floatBelow)).toBe(1);
        } else {
          const [row] = groupsOf(ages, ropes);
          expect(ages.some((age) => age >= current.floatBelow && age <= (row.to ?? 0))).toBe(true);
        }
      }
    }
  });
});

describe("the conveyor", () => {
  const triples = <T>(all: readonly T[]) =>
    all.flatMap((a, i) => all.slice(i + 1).flatMap((b, j) => all.slice(i + j + 2).map((c) => [a, b, c])));
  const passing = (round: number) => {
    const current = beltCaseOf(round);
    return triples(current.labels).filter((labels) => beltOutcome(current, labels) === null);
  };
  const pick = (labels: readonly BoxLabel[], names: readonly string[]) =>
    names.map((name) => labels.find((label) => label.name === name)!);

  it("starts with the case of the card", () => {
    const card = beltCaseOf(0);
    const outcome = beltOutcome(card, pick(card.labels, ["Pakaian", "Barang anak", "Makanan"]));
    expect(outcome?.label).toBe("Rekapnya 15, barangnya 10.");
    expect(outcome?.why).toBe("Baju anak dan bubur bayi ditulis di lebih dari satu kotak.");
    expect(passing(0)[0].map(({ name }) => name).sort()).toEqual(["Makanan", "Pakaian anak", "Pakaian dewasa"]);
    expect(beltOutcome(card, pick(card.labels, ["Pakaian anak", "Makanan", "Makanan bayi"]))?.why).toContain(
      "Baju dewasa jatuh ke lantai."
    );
  });

  it("has exactly one set of labels out of 35 that fits", () => {
    for (const round of ROUNDS) {
      const { labels, kinds } = beltCaseOf(round);
      expect(labels).toHaveLength(7);
      expect(triples(labels)).toHaveLength(35);
      expect(passing(round)).toHaveLength(1);
      expect(beltItems(beltCaseOf(round))).toHaveLength(10);
      const known = kinds.map(({ id }) => id);
      for (const { fits } of labels) expect(fits.length > 0 && fits.every((id) => known.includes(id))).toBe(true);
    }
  });

  it("puts the right labels in other places on every retry, and never in the first three", () => {
    const places = (round: number) => passing(round)[0].map((label) => beltCaseOf(round).labels.indexOf(label)).join();
    for (const round of ROUNDS) {
      expect(places(round)).not.toBe("0,1,2");
      expect(places(round + 1)).not.toBe(places(round));
    }
  });

  it("counts for every set what was written twice and what fell", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = beltCaseOf(round);
      for (const labels of triples(current.labels)) {
        const outcome = beltOutcome(current, labels);
        if (!outcome) continue;
        for (const { id, name } of current.kinds) {
          const told = outcome.why.toLowerCase().includes(name);
          if (boxesFor(id, labels).length !== 1) expect(told, `${labels.map((label) => label.name)}: ${name}`).toBe(true);
        }
        const recap = sum(beltItems(current).map(({ id }) => boxesFor(id, labels).length));
        expect(outcome.label).toContain(recap === 10 ? "ada di lantai" : `Rekapnya ${recap}, barangnya 10.`);
        if (recap === 10) expect(outcome.label).not.toContain(" 0 barang");
      }
    }
  });
});

describe("three requests at once", () => {
  const typed = (figure: number): Reply => ({ figure: String(figure), notes: false });
  const NOTES: Reply = { figure: "", notes: true };
  const send = (round: number, replies: readonly Reply[]) =>
    requestsMissed(requestsOf(round).map((request, i) => requestResult(request, replies[i])));
  const rightOf = (round: number) =>
    requestsOf(round).map((request) => {
      const answer = answerOf(request);
      return answer === null ? NOTES : typed(answer);
    });
  /** What comes out when rows are added because they stand side by side, or because there is no other row. */
  const careless = ({ tables: [a, b] }: Request) => {
    const counts = [a, b].map(({ rows }) => rows.map(({ count }) => count));
    const last = Math.min(counts[0].length, counts[1].length);
    return [
      ...Array.from({ length: last }, (_, i) => counts[0][i] + counts[1][i]),
      ...Array.from({ length: last }, (_, i) => counts[0][counts[0].length - 1 - i] + counts[1][counts[1].length - 1 - i]),
      sum(counts.flat()),
      ...counts.flat(),
    ];
  };

  it("starts with the case of the card", () => {
    expect(requestsOf(0).map(answerOf)).toEqual([null, 22, 17]);
    const results = requestsOf(0).map((request, i) => requestResult(request, typed([8, 17, 13][i])));
    expect(results.map(({ label }) => label)).toEqual([
      "Di Pauh Duo, semua sekolah di baris “Tidak layak” ikut antre tukang.",
      "5 anak tidak mendapat helm sepeda.",
      "4 sekolah negeri tidak mendapat bendera.",
    ]);
    expect(requestsMissed(results)).toBe("Tiga permintaan belum beres.");
  });

  it("reads the same rows out of the ages as a person would", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      for (const { what, topic, tables } of requestsOf(round)) {
        if (topic !== "helmets") continue;
        const [low, high] = what.match(/\d+/g)!.map(Number);
        for (const { label, asked } of tables.flatMap(({ rows }) => rows)) {
          const [from, to] = label.split("-").map(Number);
          const inside = from >= low && to <= high;
          const outside = to < low || from > high;
          expect(asked, `${what}: ${label}`).toBe(inside ? "yes" : outside ? "no" : "part");
        }
      }
    }
  });

  it("passes with the right figures, and asks for the notes only where the tables cannot tell", () => {
    for (const round of ROUNDS) {
      expect(send(round, rightOf(round))).toBeNull();
      const blocked = requestsOf(round).filter((request) => answerOf(request) === null).length;
      expect(blocked).toBeGreaterThanOrEqual(1);
      expect(blocked).toBeLessThanOrEqual(2);
    }
  });

  it("fails with the notes everywhere, with rows side by side, and with the answers of the round before", () => {
    for (const round of ROUNDS) {
      expect(send(round, [NOTES, NOTES, NOTES])).not.toBeNull();
      expect(send(round + 1, rightOf(round))).not.toBeNull();
      for (const request of requestsOf(round)) {
        for (const figure of careless(request)) expect(requestResult(request, typed(figure)).right).toBe(false);
      }
    }
  });

  it("changes which request needs the notes", () => {
    const needs = (round: number) => requestsOf(round).map((request) => answerOf(request) === null).join();
    for (const round of ROUNDS) expect(needs(round + 1)).not.toBe(needs(round));
  });

  it("shows the right result beside theirs only where it went wrong", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      for (const request of requestsOf(round)) {
        const answer = answerOf(request);
        for (const reply of [NOTES, ...Array.from({ length: 50 }, (_, figure) => typed(figure))]) {
          const { right, real, yours, picture, label } = requestResult(request, reply);
          expect(right).toBe(reply.notes ? answer === null : Number(reply.figure) === answer);
          expect(real).toBe(right ? undefined : answer === null ? "Minta catatannya" : String(answer));
          expect(yours === undefined).toBe(right);
          if (picture === "short") expect(label).toContain(String(answer! - Number(reply.figure)));
          if (picture === "over") expect(label).toContain(String(Number(reply.figure) - answer!));
        }
      }
    }
  });

  it("waits for a figure or the notes", () => {
    expect(isReplied({ figure: "", notes: false })).toBe(false);
    expect(isReplied(NOTES)).toBe(true);
    expect(isReplied(typed(0))).toBe(true);
  });
});

describe("the hint about the own mistake", () => {
  it("spring: names an own row that lies across the limit, and the rope that would have fitted", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const current = guestCaseOf(round);
      const { floatBelow, freeFrom } = current;
      for (const ropes of ALL_ROPES) {
        const { floats, floatsNeeded, outcome } = openSpring(current, ropes);
        if (!outcome) continue;
        const { explain, ask } = springHint(current, ropes);
        expectClearHint({ explain, ask }, `${round}, ${ropes}`);
        const limit = floats === floatsNeeded ? freeFrom : floatBelow;
        expect(explain).toContain(floats === floatsNeeded ? `gratis mulai umur ${freeFrom},` : `umur 0-${floatBelow - 1},`);
        const [, from, to] = explain.match(/baris (\d+)(?:-(\d+))? tahun/)!.map(Number);
        expect([0, ...ropes]).toContain(from);
        expect(from).toBeLessThan(limit);
        if (to) expect(to).toBeGreaterThanOrEqual(limit);
        expect(explain).toContain(`antara umur ${limit - 1} dan ${limit}. Dengan tali di ${limit},`);
      }
    }
  });

  it("order: adds up the children of the three pools, and says where the own figure came from", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = poolsCaseOf(round);
      const needed = floatsNeededAt(current);
      const each = current.pools.map(({ ages }) => ages.filter((age) => age < current.floatBelow).length);
      const firstRows = current.pools.map(({ ages, ropes }) => groupsOf(ages, ropes)[0].count);
      for (let order = 0; order <= 60; order++) {
        if (order === needed) continue;
        const hint = orderHint(current, order);
        expectClearHint(hint, `${round}, ${order}`);
        expect(hint.explain).toContain(`Kamu memesan ${order}`);
        expect(hint.explain).toContain(`Semuanya ${each.join(" + ")}, jadi ${needed} pelampung.`);
        expect(hint.explain.includes("baris pertama")).toBe(order === sum(firstRows));
        // In the pool with the wider row the first row holds more than those who need a float
        const wide = firstRows.findIndex((count, i) => count > each[i]);
        const whole = order === needed + firstRows[wide] - each[wide];
        expect(hint.explain.includes("termasuk semua anak")).toBe(whole);
        expect(hint.explain).toContain(`dan di ${current.pools[wide].name} ${each[wide]} menurut catatannya`);
        const [, narrow, parts] = hint.explain.match(/di (Kolam .) ada ([\d +]+),/)!;
        expect(sum(parts.split(" + ").map(Number))).toBe(each[current.pools.findIndex(({ name }) => name === narrow)]);
      }
    }
  });

  it("belt: names a thing that was written twice or fell, and three labels that fit", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = beltCaseOf(round);
      const { kinds, labels: all } = current;
      for (const one of all) for (const two of all) for (const three of all) {
        const labels = [one, two, three];
        if (new Set(labels).size < 3 || beltOutcome(current, labels) === null) continue;
        const hint = beltHint(current, labels);
        expectClearHint(hint, `${round}, ${labels.map(({ name }) => name)}`);
        const recap = sum(beltItems(current).map(({ id }) => boxesFor(id, labels).length));
        const said = hint.explain.match(/(?:^|\. )([A-Z][a-z ]+?) (?:tidak )?cocok dengan/)![1].toLowerCase();
        const kind = kinds.find(({ name }) => name === said)!;
        const boxes = boxesFor(kind.id, labels).length;
        expect(hint.explain).toContain(`jadi ${kind.count} barang itu`);
        if (recap > 10) {
          expect(boxes).toBeGreaterThan(1);
          expect(hint.explain).toContain(`ditulis ${boxes === 2 ? "dua" : "tiga"} kali`);
        } else expect(boxes).toBe(0);
        const fitting = hint.explain.match(/Dengan label (.+?), tiap barang/)![1].split(/, | dan /);
        expect(beltOutcome(current, fitting.map((name) => all.find((label) => label.name === name)!))).toBeNull();
      }
    }
  });

  it("requests: works out what the tables tell, for a figure and for the notes", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      for (const request of requestsOf(round)) {
        const answer = answerOf(request);
        const replies = Array.from({ length: 61 }, (_, figure): Reply => ({ figure: String(figure), notes: false }));
        for (const reply of [...replies, { figure: "", notes: true }]) {
          if (requestResult(request, reply).right) continue;
          const { explain, ask } = requestHint(request, reply);
          expectClearHint({ explain, ask }, `${round}, ${request.what} ${reply.figure}`);
          expect(explain).toContain(reply.notes ? `catatan untuk ${request.what},` : `Kamu menulis ${reply.figure} untuk ${request.what}`);
          const mixed = request.tables.find(({ rows }) => rows.some(({ asked }) => asked === "part"));
          if (mixed) {
            const other = request.tables.find((table) => table !== mixed)!;
            const clear = explain.match(/Di (.+?) jumlahnya terbaca, ([\d +]+)\./)!;
            expect(clear[1]).toBe(other.place);
            expect(sum(clear[2].split(" + ").map(Number))).toBe(sum(other.rows.filter(({ asked }) => asked === "yes").map(({ count }) => count)));
            for (const { label, asked } of mixed.rows) expect(explain.includes(`“${label}”`)).toBe(asked === "part");
            continue;
          }
          expect(explain).toContain(`, jadi ${answer}.`);
          for (const { rows } of request.tables) {
            for (const { count, asked } of rows) if (asked === "yes") expect(explain).toMatch(new RegExp(`\\b${count}\\b`));
          }
          const beside = explain.match(/jumlah baris (\S+) di kedua tabel/)?.[1];
          if (beside) {
            const row = ["pertama", "kedua", "ketiga", "keempat"].indexOf(beside);
            expect(String(sum(request.tables.map(({ rows }) => rows[row].count)))).toBe(reply.figure);
          }
        }
      }
    }
  });
});
