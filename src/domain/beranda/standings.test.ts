import { describe, expect, it } from "vitest";
import { chase, rankOpds, type OpdProgress } from "./standings";

const opd = (name: string, agents: number, done: number, lastAt: number | null = done > 0 ? 1 : null): OpdProgress => ({ id: name, slug: name, name, agents, done, lastAt });
const LANGKAH = 30;
const ranks = (all: readonly OpdProgress[]) => rankOpds(all).map(({ name, rank }) => [name, rank]);

describe("the ranking of the OPD", () => {
  it("goes by Langkah per agent, not by Langkah", () => {
    expect(ranks([opd("many", 4, 6), opd("few", 1, 2)])).toEqual([["few", 1], ["many", 2]]);
  });

  it("puts the OPD that reached the same score first above the other, whatever they are called", () => {
    expect(ranks([opd("a", 2, 3, 200), opd("b", 4, 6, 100)])).toEqual([["b", 1], ["a", 2]]);
  });

  it("gives no number to an OPD without a Langkah or without agents", () => {
    expect(ranks([opd("c", 2, 0), opd("b", 0, 0), opd("a", 1, 1)])).toEqual([["a", 1], ["b", null], ["c", null]]);
    expect(rankOpds([opd("b", 0, 0)])[0].score).toBe(0);
  });
});

describe("what the own OPD needs to pass the next one", () => {
  const steps = (all: readonly OpdProgress[]) => {
    const found = chase(rankOpds(all), "own", LANGKAH);
    return [found?.ahead?.name ?? null, found?.steps];
  };

  it("counts the Langkah that really bring it past, also from the same score", () => {
    const others = [opd("first", 1, 9), opd("next", 2, 5)];
    expect(steps([...others, opd("own", 2, 3)])).toEqual(["next", 3]);
    expect(steps([...others, opd("own", 2, 5, 9)])).toEqual(["next", 1]);
    expect(steps([...others, opd("own", 3, 2)])).toEqual(["next", 6]);
  });

  it("is right: with that many it stands above, with one less it does not", () => {
    for (const agents of [1, 2, 3, 5]) for (const done of [0, 1, 4]) for (const [a, d] of [[1, 7], [2, 9], [3, 20]]) {
      const all = (more: number) => rankOpds([opd("next", a, d, 1), opd("own", agents, done + more, done + more > 0 ? 2 : null)]);
      const needed = chase(all(0), "own", LANGKAH)!.steps!;
      expect(all(needed)[0].name).toBe("own");
      expect(all(needed - 1)[0].name).toBe("next");
    }
  });

  it("starts behind the last one that began, or at the top when nobody did", () => {
    expect(steps([opd("first", 1, 3), opd("last", 2, 1), opd("own", 2, 0)])).toEqual(["last", 2]);
    expect(steps([opd("other", 1, 0), opd("own", 2, 0)])).toEqual([null, 1]);
  });

  it("promises no passing that the Langkah left cannot bring, and counts these instead", () => {
    const own = (agents: number, done: number) => chase(rankOpds([opd("next", 2, 60, 1), opd("own", agents, done, 2)]), "own", LANGKAH);
    expect(own(2, 57)).toMatchObject({ steps: null, left: 3 });
    expect(own(2, 60)).toMatchObject({ steps: null, left: 0 });
    expect(chase(rankOpds([opd("next", 2, 59, 1), opd("own", 2, 57, 2)]), "own", LANGKAH)).toMatchObject({ steps: 3, left: 3 });
  });

  it("has nobody ahead of the first, and nothing to say about an OPD that is not there", () => {
    expect(chase(rankOpds([opd("own", 1, 3), opd("b", 1, 1)]), "own", LANGKAH)?.ahead).toBeNull();
    expect(chase(rankOpds([opd("b", 1, 1)]), "own", LANGKAH)).toBeNull();
  });
});
