import { describe, expect, it } from "vitest";
import { writeNumber } from "./calculator";
import { expectClearHint } from "./hint-rules";
import {
  DAYS,
  NOTHING_CHOSEN,
  bootsCaseOf,
  bootsHint,
  bootsOutcome,
  figureCaseOf,
  figureHint,
  figureResults,
  figuresOutcome,
  pairsIn,
  penCaseOf,
  penHint,
  penOutcome,
  writeFigure,
  type BootsRow,
  type Choice,
  type Figure,
} from "./kelas-7-1";

/** More than one time around every list and every combination of them. */
const ROUNDS = Array.from({ length: 217 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

describe("boots for four kecamatan", () => {
  /** What somebody makes of a figure without asking: a digit gone, a zero more or less, turned around, halfway. */
  const guesses = ({ last, now }: BootsRow) => {
    const digits = String(now);
    return [
      last,
      ...upTo(digits.length).map((at) => Number(digits.slice(0, at) + digits.slice(at + 1))),
      Number([...digits].reverse().join("")),
      now * 10,
      Math.floor(now / 10),
      Math.round(now / 10),
      Math.floor((last + now) / 2),
      Math.ceil((last + now) / 2),
    ];
  };
  const isOdd = ({ last, now }: BootsRow) => Math.abs(now - last) > 10;
  const right = (round: number) => bootsCaseOf(round).map(({ truth }) => truth);

  it("starts with the case of the card", () => {
    const card = bootsCaseOf(0);
    expect(card.map(({ last }) => last)).toEqual([60, 31, 25, 54]);
    expect(card.map(({ now }) => now)).toEqual([62, 330, 48, 55]);
    expect(right(0)).toEqual([62, 130, 48, 55]);
    expect(card[1].place).toBe("Sangir Jujuan");
    expect(bootsOutcome(card, [62, 330, 48, 55])).toEqual({
      label: "200 pasang sepatu bot di Sangir Jujuan tidak ada kakinya.",
      why: "Yang datang 330 pasang untuk 130 petani.",
    });
    expect(bootsOutcome(card, [62, 33, 48, 55])?.label).toBe("97 petani di Sangir Jujuan turun ke sawah tanpa sepatu bot.");
    expect(bootsOutcome(card, [62, 130, 25, 55])).toEqual({
      label: "23 petani di Pauh Duo turun ke sawah tanpa sepatu bot.",
      why: "Yang datang 25 pasang untuk 48 petani. Sawah di sana memang bertambah.",
    });
    expect(bootsOutcome(card, [60, 31, 25, 54])).toEqual({
      label: "Di empat kecamatan jumlah sepatunya tidak pas.",
      why: "Sangir: 60 pasang untuk 62 petani. Sangir Jujuan: 31 pasang untuk 130 petani. Pauh Duo: 25 pasang untuk 48 petani. Sungai Pagu: 54 pasang untuk 55 petani.",
    });
  });

  it("has two odd figures in every round, of which one is wrong", () => {
    for (const round of ROUNDS) {
      const odd = bootsCaseOf(round).filter(isOdd);
      expect(odd).toHaveLength(2);
      expect(odd.filter(({ now, truth }) => now !== truth)).toHaveLength(1);
      for (const { now, truth } of bootsCaseOf(round).filter((row) => !isOdd(row))) expect(now).toBe(truth);
      expect(new Set(bootsCaseOf(round).map(({ place }) => place)).size).toBe(4);
    }
  });

  it("lets neither the big jump nor the modest one be the wrong one every time", () => {
    const bigIsWrong = upTo(6).map((round) => {
      const factor = ({ last, now }: BootsRow) => Math.max(last / now, now / last);
      const [big] = bootsCaseOf(round).filter(isOdd).sort((a, b) => factor(b) - factor(a));
      return big.now !== big.truth;
    });
    expect(bigIsWrong.filter(Boolean)).toHaveLength(3);
  });

  it("passes with what the source says after two calls", () => {
    for (const round of ROUNDS) {
      const told = bootsCaseOf(round).map((row) =>
        isOdd(row) ? Number(row.said.match(/^Bukan \d+, tapi (\d+)\.|^Benar, cuma (\d+)\.|^Benar (\d+)\./)?.slice(1).find(Boolean)) : row.now
      );
      expect(bootsOutcome(bootsCaseOf(round), told)).toBeNull();
    }
  });

  it("fails for every guess and every mix of guesses", () => {
    for (const round of ROUNDS) {
      const current = bootsCaseOf(round);
      const wrong = current.findIndex(({ now, truth }) => now !== truth);
      for (const pairs of [current[wrong].now, ...guesses(current[wrong])]) {
        // The rest cannot make up for this row, whatever stands there
        expect(pairs).not.toBe(current[wrong].truth);
        expect(bootsOutcome(current, right(round).map((one, row) => (row === wrong ? pairs : one)))).not.toBeNull();
      }
      const correct = current.findIndex((row) => isOdd(row) && row.now === row.truth);
      for (const pairs of guesses(current[correct])) {
        if (pairs === current[correct].now) continue; // 22 turned around is still 22
        expect(bootsOutcome(current, right(round).map((one, row) => (row === correct ? pairs : one)))).not.toBeNull();
      }
    }
  });

  it("counts for every row what is too much or too little", () => {
    for (const round of upTo(30)) {
      const current = bootsCaseOf(round);
      current.forEach(({ place, last, now, truth, reason }, row) => {
        for (const pairs of [last, now, 0, truth + 1]) {
          if (pairs === truth) continue;
          const outcome = bootsOutcome(current, right(round).map((one, i) => (i === row ? pairs : one)));
          expect(outcome?.label).toContain(place);
          expect(outcome?.label.startsWith(`${Math.abs(pairs - truth)} `)).toBe(true);
          expect(outcome?.label.includes("tanpa sepatu bot")).toBe(pairs < truth);
          expect(outcome?.why).toContain(`${pairs} pasang untuk ${truth} petani.`);
          expect(outcome?.why.endsWith(reason)).toBe(true);
        }
      });
    }
  });

  it("cannot reuse the answer of any of the five rounds before", () => {
    for (const round of ROUNDS) {
      for (const later of upTo(5)) expect(bootsOutcome(bootsCaseOf(round + later + 1), right(round))).not.toBeNull();
    }
  });

  it("takes whole pairs only", () => {
    expect(["130", "1.300", "0"].map(pairsIn)).toEqual([130, 1300, 0]);
    expect(["", "33,5", "3.3", ","].map(pairsIn)).toEqual([null, null, null, null]);
  });
});

describe("five pens, one visit", () => {
  const passing = (round: number) => upTo(5).filter((at) => penOutcome(penCaseOf(round), at) === null);
  const steps = (milk: readonly number[]) => milk.slice(1).map((liters, i) => liters - milk[i]);
  /** The same step every day, or the same few figures over and over. */
  const isNeat = (milk: readonly number[]) =>
    new Set(steps(milk)).size === 1 || [2, 3].some((period) => milk.every((liters, i) => liters === milk[i % period]));

  it("starts with the case of the card", () => {
    const { pens } = penCaseOf(0);
    const [away] = passing(0);
    expect(pens[away].milk).toEqual(Array(7).fill(20));
    const fever = pens.findIndex(({ note }) => note?.includes("demam"));
    expect(penOutcome(penCaseOf(0), fever)?.label).toBe("Di Kandang Surau kambingnya memang habis demam.");
    expect(penOutcome(penCaseOf(0), fever)?.why).toContain("sudah tertulis di catatannya");
  });

  it("passes for 1 of 5: the only pen that is too neat without a reason", () => {
    for (const round of ROUNDS) {
      const { pens } = penCaseOf(round);
      expect(pens).toHaveLength(5);
      for (const { milk } of pens) expect(milk).toHaveLength(DAYS.length);
      const reasonless = ({ note }: (typeof pens)[number]) => !note || /^Semua (aman|baik-baik saja)\.$/.test(note);
      expect(upTo(5).filter((at) => isNeat(pens[at].milk) && reasonless(pens[at]))).toEqual(passing(round));
      expect(passing(round)).toHaveLength(1);
      expect(passing(round)).not.toEqual(passing(round + 1));
    }
  });

  it("explains every sudden change, and lets the other pens vary without a pattern", () => {
    for (const round of upTo(5)) {
      for (const { milk, note, state } of penCaseOf(round).pens) {
        const sudden = steps(milk).findIndex((step) => Math.abs(step) > 5);
        if (sudden >= 0) expect(note?.startsWith(`${DAYS[sudden + 1]}: `)).toBe(true);
        else if (state !== "away" && !isNeat(milk)) {
          expect(new Set(milk).size).toBeGreaterThanOrEqual(4);
          expect(new Set(steps(milk)).size).toBeGreaterThanOrEqual(4);
        }
      }
    }
  });

  it("is neat in another way every round", () => {
    const kinds = upTo(5).map((round) => new Set(steps(penCaseOf(round).pens[passing(round)[0]].milk)));
    expect(kinds.map((kind) => [...kind].join())).toEqual(["0", "1", "5,-5", "-2", "0"]);
  });

  it("does not let one rule about the look of the figures win", () => {
    const choose = (rule: (milk: readonly number[]) => number) => (round: number) => {
      const scores = penCaseOf(round).pens.map(({ milk }) => rule(milk));
      return scores.indexOf(Math.max(...scores));
    };
    const biggestChange = choose((milk) => Math.max(...steps(milk).map(Math.abs)));
    const neverChanges = choose((milk) => -(Math.max(...milk) - Math.min(...milk)));
    const least = choose((milk) => -milk.reduce((sum, liters) => sum + liters, 0));
    const wins = (rule: (round: number) => number) => upTo(5).filter((round) => rule(round) === passing(round)[0]);
    expect(wins(biggestChange)).toEqual([]);
    expect(wins(neverChanges)).toEqual([0]);
    expect(wins(least)).toEqual([]);
  });

  it("tells for a wrong visit what the notebook said already, and only then", () => {
    for (const round of upTo(5)) {
      penCaseOf(round).pens.forEach(({ name, note }, at) => {
        const outcome = penOutcome(penCaseOf(round), at);
        if (!outcome) return;
        expect(outcome.label.startsWith(`Di ${name} `)).toBe(true);
        expect(outcome.why.startsWith("Itu sudah tertulis")).toBe(Boolean(note));
        expect(outcome.why).toContain("susu dari satu kandang lain tidak datang");
      });
    }
  });
});

describe("six figures, one afternoon", () => {
  const WAYS = upTo(64).map((way) => upTo(6).map((at): Choice => ((way >> at) & 1 ? "ask" : "send")));
  const outcome = (round: number, choices: readonly Choice[]) => figuresOutcome(figureResults(figureCaseOf(round), choices));
  const passing = (round: number) => WAYS.filter((way) => outcome(round, way) === null);
  const all = (choice: Choice) => Array<Choice>(6).fill(choice);
  const same = ({ last, now }: Figure) => last === now;

  it("starts with the case of the card", () => {
    const asked = figureCaseOf(0).filter((_, i) => passing(0)[0][i] === "ask");
    expect(asked.map(({ name }) => name)).toEqual(["Jalan mantap di Sangir Jujuan", "Pelanggan air bersih", "Guru SD di Sungai Pagu"]);
    const road = figureResults(figureCaseOf(0), all("send"))[1];
    expect(road.act).toBe("Truk aspalnya pergi ke kecamatan lain. Yang benar 64%.");
  });

  it("passes in 1 of 64 ways, another one every round, with two to four to ask", () => {
    for (const round of ROUNDS) {
      expect(passing(round)).toHaveLength(1);
      expect(passing(round)).not.toEqual(passing(round + 1));
      const asks = passing(round)[0].filter((choice) => choice === "ask").length;
      expect(asks).toBeGreaterThanOrEqual(2);
      expect(asks).toBeLessThanOrEqual(4);
    }
    expect(new Set(upTo(5).map((round) => passing(round)[0].filter((choice) => choice === "ask").length)).size).toBe(3);
  });

  it("asks about what is unlike last year, or a copy of it, without an explanation", () => {
    for (const round of upTo(5)) {
      for (const figure of figureCaseOf(round)) {
        const change = Math.abs(figure.now - figure.last) / figure.last;
        if (figure.open) expect(change === 0 || change > 0.25).toBe(true);
        else if (!figure.note) expect(change > 0 && change <= 0.1).toBe(true);
        // A note beside a figure to ask about explains nothing: it says that nothing has happened
        if (figure.open && figure.note) expect(figure.note).toMatch(/^Tahun ini tidak ada /);
      }
    }
  });

  it("fails for one simple rule instead of looking", () => {
    const rules: Readonly<Record<string, (figure: Figure) => boolean>> = {
      everything: () => true,
      nothing: () => false,
      withoutNote: ({ note }) => !note,
      withNote: ({ note }) => Boolean(note),
      changedMuch: ({ last, now }) => Math.abs(now - last) / last > 0.25,
      same,
    };
    for (const rule of Object.values(rules)) {
      for (const round of upTo(5)) {
        expect(outcome(round, figureCaseOf(round).map((figure) => (rule(figure) ? "ask" : "send")))).not.toBeNull();
      }
    }
  });

  it("does not reward remembering the topics", () => {
    for (const round of upTo(5)) {
      const before = new Map(figureCaseOf(round).map(({ topic }, i) => [topic, passing(round)[0][i]]));
      const next = figureCaseOf(round + 1).map(({ topic, open }) => [before.get(topic), open ? "ask" : "send"]);
      expect(next.some(([remembered, fits]) => remembered !== undefined && remembered !== fits)).toBe(true);
    }
  });

  it("tells what is really there, and what an unneeded call did", () => {
    for (const round of upTo(5)) {
      for (const choice of ["send", "ask"] as const) {
        for (const { figure, yours, fits, act } of figureResults(figureCaseOf(round), all(choice))) {
          expect([yours, fits]).toEqual([choice, figure.open ? "ask" : "send"]);
          if (figure.open) expect(act).toContain(`${writeNumber(figure.open.real)}${figure.percent ? "%" : ""}.`);
          else if (choice === "ask") expect(act).toMatch(figure.note ? /sudah ada di mejamu/ : /Angkanya memang/);
        }
      }
    }
  });

  it("works out the differences that the texts name", () => {
    const named = (round: number, at: number) => figureCaseOf(round)[at];
    const difference = ({ now, open }: Figure) => Math.abs(now - (open?.real ?? now));
    for (const [round, at, words] of [[0, 3, 160], [2, 0, 200], [3, 3, 25], [4, 0, 55]] as const) {
      expect(difference(named(round, at))).toBe(words);
      expect(named(round, at).open?.sent).toContain(`${words} `);
    }
    expect(difference(named(1, 2))).toBe(10);
    expect(named(2, 4).last - named(2, 4).now).toBe(56);
    expect(named(3, 2).last - named(3, 2).now).toBe(32);
  });

  it("says how many were sent unasked and how many were bothered", () => {
    expect(outcome(0, all("ask"))).toBe("Tidak ada lagi yang mengangkat teleponmu.");
    expect(outcome(0, all("send"))).toBe("Tiga angka janggal terkirim tanpa ditanya.");
    expect(outcome(0, ["ask", "ask", "send", "ask", "send", "ask"])).toBe("Satu orang repot tanpa perlu.");
    expect(outcome(0, ["ask", "send", "send", "ask", "send", "ask"])).toBe("Satu angka janggal terkirim tanpa ditanya, dan satu orang repot tanpa perlu.");
    expect(NOTHING_CHOSEN).toHaveLength(figureCaseOf(0).length);
  });
});

describe("the whole Langkah", () => {
  it("cannot be finished by pressing the same places everywhere, however often", () => {
    for (const round of ROUNDS) {
      // Nothing typed on the first screen, and one button for all six on the last
      expect(bootsOutcome(bootsCaseOf(round), bootsCaseOf(round).map(({ now }) => now))).not.toBeNull();
      for (const choice of ["send", "ask"] as const) {
        expect(figuresOutcome(figureResults(figureCaseOf(round), Array(6).fill(choice)))).not.toBeNull();
      }
    }
  });
});

describe("the hints about the own mistake", () => {
  it("takes the first row that does not fit, with what was ordered and what the source says", () => {
    for (const round of ROUNDS) {
      const current = bootsCaseOf(round);
      const truths = current.map(({ truth }) => truth);
      current.forEach(({ place, last, now, truth, said, reason }, at) => {
        for (const pairs of new Set([now, last, now * 10, Math.floor(now / 10), 0, 12345])) {
          if (pairs === truth) continue;
          // The rows below it are wrong as well
          const orders = truths.map((right, i) => (i === at ? pairs : i > at ? right + 1 : right));
          for (const called of [[], [at], [(at + 1) % 4]]) {
            const hint = bootsHint(current, orders, called);
            const where = `${round}, ${place} ${pairs}, ${called}`;
            expectClearHint(hint, where);
            expect(hint.explain, where).toContain(`Untuk ${place} kamu memesan ${writeNumber(pairs)} pasang`);
            const answer = hint.explain.match(/menjawab “(.+?)”/)![1];
            expect(said.startsWith(`${answer}.`), where).toBe(true);
            expect(answer, where).toMatch(new RegExp(` ${truth}$`));
            expect(hint.explain.includes("tanpa menelepon"), where).toBe(!called.includes(at));
            if (called.includes(at)) continue;
            expect(hint.explain.toLowerCase(), where).toContain(`dari ${last} menjadi ${now}`);
            expect(hint.explain.includes("Kenapa"), where).toBe(truth !== now || reason !== "");
          }
        }
      });
    }
  });

  it("shows the visited pen and the figures of the empty one, without the word that solves every week", () => {
    for (const round of ROUNDS) {
      const current = penCaseOf(round);
      const empty = current.pens.find(({ state }) => state === "away")!;
      current.pens.forEach(({ name, note, milk }, at) => {
        if (!penOutcome(current, at)) return;
        const hint = penHint(current, at);
        expectClearHint(hint, `${round}, ${name}`);
        const [visited, missed] = hint.explain.split("Yang kosong ternyata ");
        expect(visited).toContain(`Kamu ke ${name},`);
        if (note) expect(visited).toContain(note.slice(0, -1));
        else expect(visited).toContain(`antara ${Math.min(...milk)} dan ${Math.max(...milk)} liter`);
        expect(missed.startsWith(empty.name)).toBe(true);
        expect(missed.match(/\d+/g)!.map(Number)).toEqual(empty.milk);
        expect(`${hint.explain} ${hint.ask}`).not.toMatch(/rapi|persis|menyalin/);
      });
    }
  });

  it("only says of an ordinary pen that its milk goes up and down", () => {
    for (const round of ROUNDS) {
      for (const { state, note, milk } of penCaseOf(round).pens) {
        if (state === "away" || note) continue;
        const steps = milk.slice(1).map((liters, day) => liters - milk[day]);
        expect(steps.some((step) => step > 0) && steps.some((step) => step < 0)).toBe(true);
      }
    }
  });

  it("takes the first odd figure that was sent, and only then one that was asked needlessly", () => {
    const ways = upTo(64).map((way) => upTo(6).map((bit): Choice => ((way >> bit) & 1 ? "ask" : "send")));
    for (const round of upTo(5)) {
      const figures = figureCaseOf(round);
      for (const choices of ways) {
        const results = figureResults(figures, choices);
        if (!figuresOutcome(results)) continue;
        const hint = figureHint(results);
        const where = `${round}, ${choices}`;
        expectClearHint(hint, where);
        const wrong = results.filter(({ yours, fits }) => yours !== fits);
        const { figure, yours, fits } = wrong.find((one) => one.fits === "ask") ?? wrong[0];
        const { name, last, now, note, open } = figure;
        expect(hint.explain, where).toContain(`Untuk “${name}” kamu memilih “${yours === "ask" ? "Tanya dulu" : "Kirim"}”.`);
        expect(hint.explain, where).toContain(
          last === now
            ? `sama dengan tahun lalu, ${writeFigure(figure, now)}`
            : `dari ${writeFigure(figure, last)} menjadi ${writeFigure(figure, now)}`
        );
        if (note) expect(hint.explain, where).toContain(`“${note.slice(0, -1)}”`);
        expect(hint.explain.includes("tidak tertulis kenapa"), where).toBe(Boolean(open) && !note);
        expect(hint.explain, where).toMatch(fits === "ask" ? /perlu ditanya dulu\.$/ : /langsung dikirim\.$/);
      }
    }
  });
});
