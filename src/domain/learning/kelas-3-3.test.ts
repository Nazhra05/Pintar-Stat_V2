import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  BRIDGE_PLACES,
  MOST_QUESTIONS,
  PARTS,
  QUESTION_WORDS,
  answerOf,
  askingOutcome,
  bridgeCaseOf,
  bridgeHint,
  copyCaseOf,
  copyHint,
  copyMistakes,
  copyOutcome,
  crewOutcome,
  idleAnswers,
  knownNeeds,
  lampCaseOf,
  lampHint,
  lampReadings,
  mostIn,
  neediest,
  questionsOf,
  shownPart,
  treeCaseOf,
  treeHint,
  treeTotals,
  yearLater,
  type Phrase,
  type Question,
} from "./kelas-3-3";

const ROUNDS = Array.from({ length: 24 }, (_, round) => round);

function subsets<T>(items: readonly T[]): T[][] {
  return Array.from({ length: 2 ** items.length }, (_, mask) => items.filter((_item, i) => mask & (1 << i)));
}

describe("carpenters by the table of somebody else", () => {
  const columnOf = (round: number, letter: string) =>
    bridgeCaseOf(round).columns.findIndex((column) => column.letter === letter);
  const worst = (round: number) => bridgeCaseOf(round).columns.find(({ bridge }) => bridge === "snapping")!;

  it("starts with the case of the card", () => {
    const card = bridgeCaseOf(0);
    expect(card.columns.map(({ letter }) => letter).join("")).toBe("BSR");
    expect([card.rows[0], card.rows[2]]).toEqual([[2, 3, 14], [12, 3, 1]]);
    expect(BRIDGE_PLACES[neediest(card)]).toBe("Pauh Duo");
    const sangir = crewOutcome(card, 0);
    expect(sangir.bridge).toBe("loose");
    expect(sangir.why).toContain("di Sangir ada 14.");
    expect(sangir.why).toContain("Di kecamatan lain 12 jembatan hampir putus");
  });

  it("sends the crew to the wrong place for the letter that everybody reads as the worst", () => {
    // Rusak, buruk or berat; T for tinggi; and the letters of an earlier round
    const guesses = [["R"], ["R", "B"], ["R", "T"], ["B", "S"]];
    for (const round of ROUNDS) {
      const current = bridgeCaseOf(round);
      for (const letter of guesses[round % guesses.length]) {
        expect(mostIn(current, columnOf(round, letter)), `${round} ${letter}`).not.toBe(neediest(current));
      }
      const before = columnOf(round + 1, worst(round).letter);
      if (before >= 0) expect(mostIn(bridgeCaseOf(round + 1), before)).not.toBe(neediest(bridgeCaseOf(round + 1)));
      // The most bridges of all kinds together is no way in either
      const totals = current.rows.map((row) => row[0] + row[1] + row[2]);
      expect(totals.indexOf(Math.max(...totals))).not.toBe(neediest(current));
    }
  });

  it("tells for every place what is there, and only one place is about to snap", () => {
    for (const round of ROUNDS) {
      const current = bridgeCaseOf(round);
      const worstAt = current.columns.indexOf(worst(round));
      current.rows.forEach((row, place) => {
        const highest = Math.max(...row);
        expect(row.filter((n) => n === highest)).toHaveLength(1);
        const outcome = crewOutcome(current, place);
        expect(outcome.bridge === "snapping").toBe(place === neediest(current));
        expect(outcome.why).toContain(`di ${BRIDGE_PLACES[place]} ada ${highest}.`);
        if (place !== neediest(current)) {
          expect(row[worstAt]).toBeLessThan(current.rows[neediest(current)][worstAt] / 2);
          expect(outcome.why).not.toContain(BRIDGE_PLACES[neediest(current)] + " ");
        }
      });
      // The note tells every letter
      for (const { letter } of current.columns) expect(current.note).toMatch(new RegExp(`\\b${letter}\\b`));
      expect(neediest(bridgeCaseOf(round + 1))).not.toBe(neediest(current));
      expect(columnOf(round + 1, worst(round + 1).letter)).not.toBe(worstAt);
    }
  });
});

describe("your own table", () => {
  const PHRASES: readonly Phrase[] = [...PARTS, "extra"];

  it("starts with the case of the card", () => {
    const [technician, buyer, writer] = lampReadings(lampCaseOf(0), []);
    expect(technician.label).toBe("Memanjat di Pauh Duo.");
    expect(technician.why).toBe("Dikira 15 itu yang menyala. Di Sangir 40 tiang tetap gelap.");
    expect(buyer.label).toBe("Membeli 80 lampu.");
    expect(buyer.why).toBe("Satu tiang butuh 2, jadi kurang 80.");
    expect(writer.why).toBe('Ia menulis: "kira-kira tahun lalu, kata teman".');
    expect(lampReadings(lampCaseOf(0), PARTS)[1].label).toBe("Membeli 160 lampu.");
  });

  it("lets every reader act on what is written, for every subset", () => {
    for (const round of ROUNDS) {
      const current = lampCaseOf(round);
      expect(new Set(current.poles).size).toBe(3);
      for (const written of subsets(PHRASES)) {
        const [technician, buyer, writer] = lampReadings(current, written);
        expect(technician.right).toBe(written.includes("what"));
        expect(buyer.right).toBe(written.includes("unit"));
        expect(writer.right).toBe(written.includes("time") && written.includes("source"));
        expect(writer.why.includes("tahun lalu")).toBe(!written.includes("time"));
        expect(writer.why.includes("teman")).toBe(!written.includes("source"));
        // Something extra changes nothing
        expect(lampReadings(current, written.filter((phrase) => phrase !== "extra"))).toEqual([technician, buyer, writer]);
      }
    }
  });
});

describe("a table made from an old file", () => {
  it("starts with the case of the card", () => {
    const card = copyCaseOf(0);
    expect(card.values).toEqual([3, 1, 0]);
    expect(copyOutcome(card, [])?.label).toBe("Mobil baru parkir di Pauh Duo.");
    expect(copyOutcome(card, ["what", "time"])).toBeNull();
  });

  it("passes for one of the sixteen, never for leaving or replacing everything", () => {
    for (const round of ROUNDS) {
      const current = copyCaseOf(round);
      const passing = subsets(PARTS).filter((replaced) => copyOutcome(current, replaced) === null);
      expect(passing).toEqual([PARTS.filter((part) => current.stale.includes(part))]);
      expect(copyOutcome(current, [])).not.toBeNull();
      expect(copyOutcome(current, PARTS)).not.toBeNull();
      // What passed here does not pass on the next one
      expect(copyOutcome(copyCaseOf(round + 1), current.stale)).not.toBeNull();
    }
  });

  it("has a consequence for each part, which speaks of what stands on the table", () => {
    for (const round of ROUNDS) {
      const current = copyCaseOf(round);
      for (const replaced of subsets(PARTS)) {
        const mistakes = copyMistakes(current, replaced);
        const outcome = copyOutcome(current, replaced);
        for (const { part, label, why } of mistakes) {
          expect(`${outcome?.label} ${outcome?.why}`).toContain(label);
          expect(outcome?.why).toContain(why);
          // "tahun lalu" has to be true: the table shows last year whenever its time is wrong
          if (part === "time") expect(shownPart(current, part, replaced)).toBe("2025");
          if (part === "source") expect(label).toContain(shownPart(current, part, replaced));
        }
      }
      // The note settles source and time
      const right = (part: (typeof PARTS)[number]) => shownPart(current, part, current.stale);
      expect(current.note).toContain(right("source"));
      expect(right("time")).toBe("2026");
      for (const part of PARTS) expect(current.old[part]).not.toBe(current.other[part]);
    }
  });
});

describe("before Pak Hendra moves", () => {
  const QUESTIONS = Object.keys(QUESTION_WORDS) as Question[];
  const triples = subsets(QUESTIONS).filter((asked) => asked.length === MOST_QUESTIONS);

  it("starts with the case of the card", () => {
    const card = treeCaseOf(0);
    expect(treeTotals(card)).toEqual([30, 24]);
    const [successor] = yearLater(card, ["typist", "file", "meeting"]);
    expect(successor.reader).toBe("Penggantinya");
    expect(successor.label).toBe("Jalannya tinggal 6 pohon.");
    expect(askingOutcome(card, ["typist", "file", "meeting"])).toEqual({
      label: "Tiga orang harus menebak.",
      why: "Tiga jawabannya tidak dipakai siapa pun.",
    });
  });

  it("passes for exactly one of the 56 sets, and that set is no use on the next table", () => {
    expect(triples).toHaveLength(56);
    for (const round of ROUNDS) {
      const current = treeCaseOf(round);
      const passing = triples.filter((asked) => askingOutcome(current, asked) === null);
      expect(passing.map((asked) => [...asked].sort())).toEqual([[...current.gaps].sort()]);
      expect(askingOutcome(treeCaseOf(round + 1), current.gaps)).not.toBeNull();
      expect(knownNeeds(current, [])).toHaveLength(2);
      expect(knownNeeds(current, current.gaps)).toHaveLength(5);
    }
  });

  it("counts every question that nobody had to ask", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = treeCaseOf(round);
      for (const asked of triples) {
        const later = yearLater(current, asked);
        expect(later).toHaveLength(3);
        const missed = later.filter(({ right }) => !right).length;
        expect(idleAnswers(current, asked)).toHaveLength(missed);
        const outcome = askingOutcome(current, asked);
        const useless = asked.filter((question) => ["typist", "file", "meeting"].includes(question)).length;
        expect(outcome?.why.includes("tidak dipakai") ?? false).toBe(useless > 0);
        expect(outcome?.why.includes("sudah tertulis") ?? false).toBe(missed > useless);
      }
    }
  });

  it("changes the meaning of the letter, so that it has to be asked", () => {
    for (const round of ROUNDS) {
      const current = treeCaseOf(round);
      expect(treeCaseOf(round + 1).meaning).not.toBe(current.meaning);
      const letter = yearLater(current, []).find(({ need }) => need === "column");
      if (letter) {
        expect(current.meaning).not.toBe("harus dipangkas"); // has no story of its own
        // What the successor takes it for is not what it is
        expect(letter.why).toMatch(/^H dikira (hidup|hilang), /);
        expect(letter.why).not.toContain(`H dikira ${current.meaning},`);
      }
      const [planted, h] = treeTotals(current);
      expect(h).toBeLessThan(planted);
      expect(answerOf(current, "column")).toBe(`H = ${current.meaning}`);
    }
  });

  it("asks the same eight in another order", () => {
    for (const round of ROUNDS) {
      expect([...questionsOf(round)].sort()).toEqual([...QUESTIONS].sort());
      expect(questionsOf(round)).not.toEqual(questionsOf(round + 1));
    }
  });
});

describe("the hints", () => {
  it("bridges: the letter that counts, in the chosen place and where the crew was needed", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = bridgeCaseOf(round);
      const column = current.columns.findIndex(({ bridge }) => bridge === "snapping");
      const { letter, meaning } = current.columns[column];
      const needed = neediest(current);
      BRIDGE_PLACES.forEach((name, place) => {
        if (place === needed) return;
        const hint = bridgeHint(current, place);
        expectClearHint(hint, `round ${round}, ${name}`);
        expect(hint.explain).toContain(`huruf ${letter} berarti ${meaning}. Di ${name}, yang kamu pilih, angka ${letter} hanya ${current.rows[place][column]},`);
        expect(hint.explain).toContain(`di ${BRIDGE_PLACES[needed]} ${current.rows[needed][column]}.`);
        expect(current.note).toContain(letter);
      });
    }
  });

  it("lamps: about the first who guesses, and never the words that are still to be written", () => {
    const phrases: readonly Phrase[] = ["what", "unit", "time", "source", "extra"];
    for (const round of ROUNDS.slice(0, 3)) {
      const current = lampCaseOf(round);
      for (const written of subsets(phrases)) {
        const guessing = lampReadings(current, written).find(({ right }) => !right);
        if (!guessing) continue;
        const hint = lampHint(current, written);
        const text = `${hint.explain} ${hint.ask}`;
        expectClearHint(hint, `round ${round}, ${written.join()}`);
        expect(hint.explain.startsWith(guessing.reader)).toBe(true);
        if (guessing.reader !== "Penulis laporan") expect(hint.explain).toContain(current.poles.join(", ").replace(/, (\d+)$/, " dan $1"));
        else {
          expect(text.includes("kapan lampunya dihitung")).toBe(!written.includes("time"));
          expect(text.includes("kantor mana yang punya angkanya")).toBe(!written.includes("source"));
        }
        for (const phrase of phrases) expect(text).not.toContain(current.words[phrase]);
        expect(text).not.toMatch(/\bmati\b|tiang/);
      }
    }
  });

  it("old file: what was sent and what the note says, for the part in the headline", () => {
    const names = { what: "Judul", unit: "Satuan", time: "Tahun", source: "Sumber" };
    for (const round of ROUNDS.slice(0, 4)) {
      const current = copyCaseOf(round);
      for (const replaced of subsets(PARTS)) {
        const [first] = copyMistakes(current, replaced);
        if (!first) continue;
        const { part } = first;
        const hint = copyHint(current, replaced);
        expectClearHint(hint, `round ${round}, ${replaced.join()}`);
        expect(hint.explain.startsWith(`${names[part]} di tabel yang kamu kirim “${shownPart(current, part, replaced)}”`)).toBe(true);
        expect(hint.explain).toContain(replaced.includes(part) ? "hasil gantianmu" : "sisa dari berkas lama");
        // What the note calls fitting is what a table without mistakes shows
        expect(hint.explain).toContain(`yang cocok dengan angkanya “${shownPart(current, part, current.stale)}”.`);
      }
    }
    expect(copyMistakes(copyCaseOf(0), copyCaseOf(0).stale)).toEqual([]);
  });

  it("Pak Hendra: an answer that did not help, and who had to guess for want of another", () => {
    const missingWords = { column: "huruf H", what: "dihitung,", unit: "satuannya", time: "kapan", source: "dari mana" };
    for (const round of ROUNDS.slice(0, 4)) {
      const current = treeCaseOf(round);
      for (const asked of subsets(Object.keys(QUESTION_WORDS) as Question[]).filter(({ length }) => length === MOST_QUESTIONS)) {
        const guessing = yearLater(current, asked).find(({ right }) => !right);
        if (!guessing) continue;
        const hint = treeHint(current, asked);
        expectClearHint(hint, `round ${round}, ${asked.join()}`);
        const idle = asked.find((question) => hint.explain.startsWith(`Jawaban “${answerOf(current, question)}”`))!;
        expect(idleAnswers(current, asked)).toContain(idle);
        expect(hint.explain.includes("sudah tertulis di tabel sebelum")).toBe(knownNeeds(current, []).some((need) => need === idle));
        expect(hint.explain).toContain(missingWords[guessing.need]);
        expect(hint.explain).toContain(`Karena itu ${guessing.reader.toLowerCase()} harus menebak.`);
      }
    }
  });
});
