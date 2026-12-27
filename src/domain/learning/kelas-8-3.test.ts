import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  ACTIONS,
  ACTION_NAMES,
  bannerOf,
  noteText,
  proposalCaseOf,
  proposalHint,
  proposalResults,
  repairCaseOf,
  repairHint,
  repairOutcome,
  tableCaseOf,
  tableHint,
  tableOutcome,
  type Action,
  type StuckNote,
} from "./kelas-8-3";

/** Many times around every list, so that every case also follows the last one. */
const ROUNDS = Array.from({ length: 60 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Every way to fill `length` places from `options`. */
function allWays<T>(options: readonly T[], length: number): readonly (readonly T[])[] {
  return length === 0 ? [[]] : allWays(options, length - 1).flatMap((way) => options.map((one) => [...way, one]));
}

describe("a table that is ready to be published", () => {
  const notes: readonly (StuckNote | null)[] = [null, ...upTo(5).flatMap((sentence) => upTo(4).map((year) => ({ sentence, year })))];
  const passing = (round: number) => notes.filter((note) => tableOutcome(tableCaseOf(round), note) === null);
  const kindOf = (round: number, note: StuckNote) => tableCaseOf(round).sentences[note.sentence].kind;

  it("starts with the case of the card", () => {
    const card = tableCaseOf(0);
    expect(card.values).toEqual([5, 4, 3, 92]);
    expect(bannerOf(card)).toBe("Naik 89!");
    expect(tableOutcome(card, null)).toEqual({
      label: "“Naik 89!” Kuenya dipotong, dan uang menara sinyal dipakai untuk pesta.",
      why: "Yang membaca cuma melihat 3, lalu 92. Penghuni 8 rumah masih memanjat pohon kelapa untuk menelepon.",
    });
  });

  it("passes with 1 of 20 notes, the one that tells the change in the year of the change, and never without one", () => {
    for (const round of ROUNDS) {
      const right = passing(round);
      expect(right).toHaveLength(1);
      expect(right[0]).toMatchObject({ year: tableCaseOf(round).changed });
      expect(kindOf(round, right[0] as StuckNote)).toBe("change");
    }
  });

  it("asks for another sentence and another year in the next round, and the figure falls as often as it rises", () => {
    for (const round of ROUNDS) {
      const [now, next] = [passing(round)[0], passing(round + 1)[0]];
      expect(next?.sentence).not.toBe(now?.sentence);
      expect(next?.year).not.toBe(now?.year);
      expect(bannerOf(tableCaseOf(round)).startsWith("Naik")).toBe(round % 2 === 0);
    }
  });

  it("does not give the sentence away by its length, or by saying the year itself", () => {
    for (const round of ROUNDS) {
      const { sentences } = tableCaseOf(round);
      expect(new Set(sentences.map(({ kind }) => kind)).size).toBe(5);
      const longest = sentences.toSorted((a, b) => b.text.length - a.text.length)[0];
      expect(longest.kind).not.toBe("change");
      for (const { text } of sentences) expect(text).not.toMatch(/20\d\d/);
    }
  });

  it("celebrates or mourns the biggest jump of the table, and leaves the same people behind", () => {
    for (const round of ROUNDS) {
      const current = tableCaseOf(round);
      const { values, changed, total, years, colleague, done } = current;
      const steps = values.slice(1).map((value, i) => Math.abs(value - values[i]));
      expect(steps.indexOf(Math.max(...steps)) + 1).toBe(changed);
      const left = String(total - values[values.length - 1]);
      expect(tableOutcome(current, null)?.why).toContain(left);
      expect(colleague).toContain(`Mulai ${years[changed]} `);
      const mentioned = done.why.match(/\d+/);
      if (mentioned) expect(mentioned[0]).toBe(left);
    }
  });

  it("tells about a note only what stands on it", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = tableCaseOf(round);
      for (const note of notes) {
        const why = tableOutcome(current, note)?.why;
        if (note === null || why === undefined) continue;
        const aboutTheRule = ["change", "reversed", "vague"].includes(kindOf(round, note));
        expect(why.includes(`aturannya berganti tahun ${current.years[note.year]}`)).toBe(aboutTheRule && note.year !== current.changed);
      }
    }
  });
});

describe("three repairs", () => {
  const ways = allWays(ACTIONS, 3);
  const rightOf = (round: number) => repairCaseOf(round).repairs.map(({ right }) => right);
  const passing = (round: number) => ways.filter((way) => repairOutcome(repairCaseOf(round), way) === null);

  it("starts with the case of the card", () => {
    expect(rightOf(0)).toEqual(["change", "talk", "talk"]);
    expect(repairOutcome(repairCaseOf(0), ["change", "change", "talk"])).toMatchObject({ scene: "pingpong", at: 1 });
    expect(repairOutcome(repairCaseOf(0), ["talk", "talk", "talk"])).toMatchObject({ scene: "meeting", at: 0 });
  });

  it("passes in 1 of 27 ways, and never with the same button everywhere", () => {
    for (const round of ROUNDS) {
      expect(passing(round)).toEqual([rightOf(round)]);
      expect(new Set(rightOf(round)).size).toBeGreaterThan(1);
    }
  });

  it("does not pass with the answer of the round before", () => {
    for (const round of ROUNDS) expect(repairOutcome(repairCaseOf(round + 1), rightOf(round))).not.toBeNull();
  });

  it("has other mixes, with two of your own and with something that is still fine", () => {
    const counts = upTo(4).map((round) => ACTIONS.map((action) => rightOf(round).filter((one) => one === action).length).join());
    expect(counts).toContain("2,1,0");
    expect(counts).toContain("1,1,1");
    expect(new Set(upTo(4).map((round) => rightOf(round).join())).size).toBe(4);
  });

  it("tells what happened to every wrong way, and names the first one only", () => {
    for (const { repairs } of upTo(4).map(repairCaseOf)) {
      for (const { right, mishaps } of repairs) {
        expect(Object.keys(mishaps).toSorted()).toEqual(ACTIONS.filter((action) => action !== right).toSorted());
      }
    }
  });
});

describe("four proposals and a sheet for a note", () => {
  const decisions = ACTIONS.flatMap((action) => [true, false].map((noted) => ({ action, noted })));
  const ways = allWays(decisions, 4);
  const passes = (round: number, way: (typeof ways)[number]) =>
    proposalResults(proposalCaseOf(round), way).every(({ mishap }) => mishap === null);
  const rightOf = (round: number) => proposalCaseOf(round).map(({ right }) => right);

  it("starts with the case of the card", () => {
    expect(rightOf(0)).toEqual(["change", "change", "talk", "leave"]);
    const silent = proposalResults(proposalCaseOf(0), rightOf(0).map((action) => ({ action, noted: false })));
    expect(silent.map(({ mishap }) => mishap?.label)).toEqual([
      "“Di sini 14, di portal 12. Yang mana?”", "“Di sini 0, di portal 11. Yang mana?”", undefined, undefined,
    ]);
    const all = proposalResults(proposalCaseOf(0), upTo(4).map(() => ({ action: "change" as const, noted: true })));
    expect(all[3].mishap?.label).toBe("Bu Ros mencari warungnya di tabel, dan tidak ketemu.");
  });

  it("passes in 1 of 324 ways: a note with every change, and anything on the sheet of the rest", () => {
    for (const round of upTo(3)) {
      const right = ways.filter((way) => passes(round, way));
      expect(ways.length / right.length).toBe(324);
      for (const way of right) {
        expect(way.map(({ action }) => action)).toEqual(rightOf(round));
        for (const { action, noted } of way) if (action === "change") expect(noted).toBe(true);
      }
    }
  });

  it("fails with the same button everywhere, without any note, and with the answer of the round before", () => {
    for (const round of ROUNDS) {
      for (const one of decisions) expect(passes(round, upTo(4).map(() => one))).toBe(false);
      expect(passes(round, rightOf(round).map((action) => ({ action, noted: false })))).toBe(false);
      expect(passes(round + 1, rightOf(round).map((action) => ({ action, noted: true })))).toBe(false);
    }
  });

  it("shows the same figures in the proposal, on the note and in the question of the reader", () => {
    for (const round of upTo(3)) {
      for (const proposal of proposalCaseOf(round).filter(({ silent }) => silent)) {
        const [before, after] = proposal.what.split(" jadi ");
        for (const figure of [before, after]) expect(proposal.text).toMatch(new RegExp(`(^|\\D)${figure}(\\D|$)`));
        expect(proposal.silent?.label).toBe(`“Di sini ${before}, di portal ${after}. Yang mana?”`);
        expect(noteText(proposal, "change")).toContain(`${proposal.what}. Alasannya: ${proposal.reason}`);
      }
    }
  });

  it("never writes on the sheet that something changed when it did not", () => {
    for (const proposal of proposalCaseOf(0)) {
      for (const action of ["talk", "leave"] as const) expect(noteText(proposal, action)).not.toContain("Mulai hari ini");
    }
  });

  it("shows the right way beside the own one, in the same words", () => {
    for (const round of upTo(3)) {
      const right = proposalResults(proposalCaseOf(round), rightOf(round).map((action) => ({ action, noted: true })));
      for (const { yours, fits } of right) expect(yours).toBe(fits);
    }
  });
});

it("is written in plain words", () => {
  const texts = JSON.stringify([upTo(4).map(tableCaseOf), upTo(4).map(repairCaseOf), upTo(3).map(proposalCaseOf)]);
  expect(texts).not.toMatch(/[—–·]|\bsalah\b|EPSS|GSBPM|Kompromin|Perpres/i);
});

describe("the hint about the own mistake", () => {
  const low = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

  it("table: sets what the colleague said beside what the reader gets", () => {
    for (const round of upTo(4)) {
      const current = tableCaseOf(round);
      const { years, values, changed, colleague, subject, sentences } = current;
      expect(colleague).toContain(subject);
      const said = colleague.split(",")[0];
      expect(said).toContain(String(years[changed]));
      for (const note of [null, ...upTo(5).flatMap((sentence) => upTo(4).map((year): StuckNote => ({ sentence, year })))]) {
        const hint = tableHint(current, note);
        expect(hint === null).toBe(tableOutcome(current, note) === null);
        if (!hint) continue;
        expectClearHint(hint, `${round}, ${JSON.stringify(note)}`);
        expect(hint.explain).toContain(`“${said}”`);
        expect(hint.explain).toContain(String(values[changed]));
        if (note === null) {
          expect(hint.explain).toContain(`${values[changed - 1]} di ${years[changed - 1]}, lalu ${values[changed]} di ${years[changed]}`);
          expect(`${hint.explain} ${hint.ask}`).not.toMatch(/catatan|tempel/); // the same answer in every round
          continue;
        }
        const { kind, text } = sentences[note.sentence];
        if (hint.explain.includes("tidak menyebut")) {
          expect(hint.explain).toContain(`tempel di ${years[note.year]} tidak menyebut ${subject}`);
          expect(text.toLowerCase()).not.toContain(subject.toLowerCase());
        } else if (hint.explain.includes("sebaliknya")) {
          expect([kind, note.year]).toEqual(["reversed", changed]);
          expect(text).toContain(hint.explain.match(/sebaliknya: “(.+?)”/)![1]);
        } else {
          expect(note.year).not.toBe(changed);
          expect(hint.explain).toContain(`catatannya di ${years[note.year]}, `);
          expect(hint.explain).toContain(`dari ${values[changed - 1]} ke ${values[changed]}`);
        }
      }
    }
  });

  /** What the hint says about whose it is, for every way that something can be settled. */
  const says = { change: "buatan kantormu", talk: "Di keterangannya ada ", leave: /tidak ada yang keliru|tanpa mengubah apa pun/ };

  it("findings: names the one on the result card, and who uses it", () => {
    for (const round of upTo(4)) {
      const current = repairCaseOf(round);
      for (const way of allWays<Action>(ACTIONS, 3)) {
        const hint = repairHint(current, way);
        const outcome = repairOutcome(current, way);
        expect(hint === null).toBe(outcome === null);
        if (!hint || !outcome) continue;
        expectClearHint(hint, `${round}, ${way}`);
        const { name, right, text } = current.repairs[outcome.at];
        expect(hint.explain).toContain(`Soal ${low(name)}, kamu memilih “${ACTION_NAMES[way[outcome.at]]}”.`);
        expect(hint.explain).toMatch(says[right]);
        const list = hint.explain.match(/Di keterangannya ada (.+?),/);
        if (list) expect(text.toLowerCase()).toContain(list[1].toLowerCase());
      }
    }
  });

  it("proposals: tells a change without a note from the wrong way", () => {
    const options = ACTIONS.flatMap((action) => [true, false].map((noted) => ({ action, noted })));
    for (const round of upTo(3)) {
      const proposals = proposalCaseOf(round);
      for (const way of allWays(options, 4)) {
        const at = proposalResults(proposals, way).findIndex(({ mishap }) => mishap !== null);
        const hint = proposalHint(proposals, way);
        if (!hint) {
          expect(at).toBe(-1);
          continue;
        }
        expectClearHint(hint, `${round}, ${JSON.stringify(way)}`);
        const { name, right, reason, silent } = proposals[at];
        expect(hint.explain).toContain(`Soal ${low(name)}, `);
        if (way[at].action !== right) {
          expect(hint.explain).toContain(`memilih “${ACTION_NAMES[way[at].action]}”`);
          expect(hint.explain).toMatch(says[right]);
          if (right === "leave") expect(hint.explain).toContain(`“${reason}”`);
          continue;
        }
        expect(way[at].noted).toBe(false);
        const [before, after] = silent!.figures!;
        expect(hint.explain).toContain(`dari ${before} jadi ${after} tanpa catatan. Alasannya: ${reason}.`);
        expect(hint.ask).not.toContain("catatan"); // the same answer in every round
      }
    }
  });
});
