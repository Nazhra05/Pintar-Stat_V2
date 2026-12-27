import { describe, expect, it } from "vitest";
import { MONTHS } from "../beranda/period";
import { expectClearHint } from "./hint-rules";
import {
  EMPTY_READING,
  FOLDER_IDS,
  FOLDER_NAMES,
  GIFTS,
  NO_GIFTS,
  READING_PARTS,
  cakeCaseOf,
  cakeFolders,
  cakeHint,
  cakeOutcome,
  folderHint,
  foundIn,
  giveTo,
  guestCaseOf,
  guestResults,
  guestsMissed,
  isOldest,
  readingCaseOf,
  readingHint,
  readingOutcome,
  schoolCaseOf,
  schoolHint,
  schoolOutcome,
  tripCaseOf,
  tripHint,
  tripOutcome,
  type FolderId,
  type Folders,
  type Reading,
} from "./kelas-6-1";

/** More than one time around every list and every combination of them. */
const ROUNDS = Array.from({ length: 61 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
const textOf = (folders: Folders, id: FolderId) => folders[id].flat().join(" ");
/** The other two folders, which must not tell what only one of them can. */
const others = (folders: Folders, id: FolderId) =>
  FOLDER_IDS.filter((one) => one !== id).map((one) => textOf(folders, one)).join(" ");

describe("a trophy and something to send", () => {
  /** All 12 ways: two different rows. */
  const WAYS = upTo(4).flatMap((trophy) => upTo(4).filter((help) => help !== trophy).map((help) => [trophy, help] as const));
  const passing = (round: number) => WAYS.filter(([trophy, help]) => schoolOutcome(schoolCaseOf(round), trophy, help) === null);
  const rowOf = (round: number, pick: "max" | "min") => {
    const figures = schoolCaseOf(round).places.map(({ figure }) => figure);
    return figures.indexOf(Math[pick](...figures));
  };

  it("starts with the case of the card", () => {
    const { measure, places } = schoolCaseOf(0);
    expect(measure).toBe("Murid per guru");
    expect(places.map(({ figure }) => figure).sort((a, b) => a - b)).toEqual([12, 18, 24, 36]);
    const careless = schoolOutcome(schoolCaseOf(0), rowOf(0, "max"), rowOf(0, "min"));
    expect(careless?.label).toBe("Anak-anak di Sungai Pagu memegang piala di jendela.");
    expect(careless?.why).toContain("satu guru mengajar 36 murid");
    expect(schoolOutcome(schoolCaseOf(0), rowOf(0, "min"), rowOf(0, "max"))).toBeNull();
  });

  it("passes in 1 of 12 ways, the one that the folder on counting tells", () => {
    for (const round of ROUNDS) {
      const { folders } = schoolCaseOf(round);
      const low = textOf(folders, "counting").includes("Makin kecil, makin baik.");
      expect(textOf(folders, "counting").includes("Makin besar, makin baik.")).toBe(!low);
      expect(others(folders, "counting")).not.toMatch(/makin|baik/i);
      expect(passing(round)).toEqual([[rowOf(round, low ? "min" : "max"), rowOf(round, low ? "max" : "min")]]);
    }
  });

  it("fails the biggest figure for the trophy twice, and no habit passes every time", () => {
    const passesWith = (round: number, trophy: "max" | "min") =>
      schoolOutcome(schoolCaseOf(round), rowOf(round, trophy), rowOf(round, trophy === "max" ? "min" : "max")) === null;
    expect(upTo(4).map((round) => passesWith(round, "max"))).toEqual([false, false, true, true]);
    const habits: readonly ((round: number) => "max" | "min")[] = [
      () => "max",
      () => "min",
      (round) => (round % 2 === 0 ? "max" : "min"),
      (round) => (round % 2 === 0 ? "min" : "max"),
    ];
    for (const habit of habits) expect(upTo(4).every((round) => passesWith(round, habit(round)))).toBe(false);
  });

  it("puts the unit of the folder into the head, and nothing about which end is good", () => {
    for (const round of ROUNDS) {
      const { measure, unit, folders } = schoolCaseOf(round);
      expect(textOf(folders, "columns")).toContain(`satuannya ${unit}.`);
      expect(`${measure} (${unit})`).not.toMatch(/makin|baik/i);
    }
  });

  it("never keeps the rows", () => {
    for (const round of ROUNDS) {
      expect(passing(round)).not.toEqual(passing(round + 1));
      expect(new Set(schoolCaseOf(round).places.map(({ place }) => place)).size).toBe(4);
    }
  });

  it("tells the trophy and the help apart, and both together", () => {
    for (const round of ROUNDS) {
      const current = schoolCaseOf(round);
      for (const [trophy, help] of WAYS) {
        const outcome = schoolOutcome(current, trophy, help);
        if (!outcome) continue;
        const words = `${outcome.label} ${outcome.why}`;
        const [trophyFits, helpFits] = [current.places[trophy].rank === 0, current.places[help].rank === 3];
        expect(words.includes(current.protest)).toBe(!trophyFits);
        expect(words.includes(current.missed)).toBe(!helpFits);
        expect(words.includes("Pialanya sudah pas.")).toBe(trophyFits);
        expect(words.includes("dan itu pas.")).toBe(helpFits);
        expect(outcome.label === current.absurd(current.places[trophy].place)).toBe(current.places[trophy].rank === 3);
        expect(words).toContain(current.fact(current.places[trophyFits ? help : trophy].figure));
      }
    }
  });

  it("gives back what lies in a row already, and takes back everything", () => {
    const both = giveTo(giveTo(NO_GIFTS, "trophy", 1), "help", 2);
    expect(both).toEqual({ trophy: 1, help: 2 });
    expect(giveTo(both, "trophy", 2)).toEqual({ trophy: 2, help: null });
    expect(GIFTS.reduce((gifts, gift) => giveTo(gifts, gift, null), both)).toEqual(NO_GIFTS);
  });
});

describe("a cake for the oldest", () => {
  const passing = (round: number) => upTo(8).filter((row) => cakeOutcome(cakeCaseOf(round), row) === null);
  const byShown = (round: number) =>
    upTo(8).sort((a, b) => cakeCaseOf(round).residents[b].shown - cakeCaseOf(round).residents[a].shown);

  it("starts with the case of the card", () => {
    const { residents, code } = cakeCaseOf(0);
    expect(code).toBe(99);
    expect(byShown(0).slice(0, 3).map((row) => residents[row].shown)).toEqual([99, 84, 71]);
    expect(cakeOutcome(cakeCaseOf(0), byShown(0)[0])).toEqual({
      label: "Yang membuka pintu seorang pemuda.",
      why: "Yusri baru berumur 23 tahun. Di kuenya ada 99 lilin.",
    });
    expect(cakeOutcome(cakeCaseOf(0), byShown(0)[1])).toBeNull();
  });

  it("passes for 1 of 8, whom the folder on the columns tells", () => {
    for (const round of ROUNDS) {
      const { residents, code } = cakeCaseOf(round);
      const told = Number(textOf(cakeFolders(cakeCaseOf(round)), "columns").match(/(\d+) berarti umurnya tidak diketahui/)?.[1]);
      const known = residents.map(({ shown }) => (shown === told ? -1 : shown));
      expect(passing(round)).toEqual([known.indexOf(Math.max(...known))]);
      expect(others(cakeFolders(cakeCaseOf(round)), "columns")).not.toMatch(new RegExp(`\\b${code}\\b|diketahui`));
      expect(new Set(residents.map(({ name }) => name)).size).toBe(8);
      // Who has no code stands in the table with the real age, and nobody else is as old
      for (const { shown, age } of residents) expect(shown === age).toBe(shown !== code);
      expect(residents.filter((_, row) => isOldest(cakeCaseOf(round), row))).toHaveLength(1);
    }
  });

  it("lets neither the highest, the second highest nor the third highest figure win every time", () => {
    const wins = (rank: number) => upTo(5).filter((round) => passing(round)[0] === byShown(round)[rank]);
    expect(wins(0)).toEqual([2, 3]);
    for (const rank of upTo(8)) expect(wins(rank).length).toBeLessThan(3);
    for (const round of ROUNDS) expect(passing(round)).not.toEqual(passing(round + 1));
  });

  it("has a truthful text for each of the others", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const current = cakeCaseOf(round);
      const oldest = Math.max(...current.residents.map(({ age }) => age));
      current.residents.forEach(({ shown, age, name }, row) => {
        const outcome = cakeOutcome(current, row);
        if (!outcome) return;
        if (shown === current.code) {
          expect(outcome.why).toContain(`${name} baru berumur ${age} tahun.`);
          expect(age).toBeGreaterThanOrEqual(17);
          expect(age).toBeLessThan(35);
        } else {
          expect(outcome.label).toBe(`${name} meniup ${shown} lilin.`);
          expect(age).toBeLessThan(oldest);
        }
      });
    }
  });
});

describe("one trip in one month", () => {
  const passing = (round: number) => upTo(12).filter((month) => tripOutcome(tripCaseOf(round), month) === null);

  it("starts with the case of the card", () => {
    const card = tripCaseOf(0);
    expect([card.name, card.count, MONTHS[card.now]]).toEqual(["Penjual durian", 65, "Juni"]);
    expect(tripOutcome(card, card.now)?.label).toBe("Truknya datang di bulan Juni. Penjualnya cuma 3.");
    expect(tripOutcome(card, card.now)?.why).toContain("kucing");
    expect(passing(0)).toEqual([MONTHS.indexOf("Desember")]);
  });

  it("passes in 1 of 12 months, which the folder on collecting tells, and never now", () => {
    for (const round of ROUNDS) {
      const { folders, now, name, plan } = tripCaseOf(round);
      const told = MONTHS.filter((month) => textOf(folders, "collecting").includes(month));
      expect(passing(round).map((month) => MONTHS[month])).toEqual(told);
      expect(passing(round)).not.toContain(now);
      expect(passing(round)).not.toEqual(passing(round + 1));
      for (const month of MONTHS) expect(`${name} ${plan} ${others(folders, "collecting")}`).not.toContain(month);
    }
  });

  it("counts in the unit of the folder on the column", () => {
    for (const round of ROUNDS) {
      const { folders, unit } = tripCaseOf(round);
      expect(textOf(folders, "columns")).toContain(`Satuannya ${unit}.`);
    }
  });

  it("counts as many as it says, also beside the right month", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const current = tripCaseOf(round);
      const { collected, count, near, far } = current;
      expect(upTo(12).filter((month) => foundIn(current, month) === near)).toHaveLength(2);
      expect([far < near, near < count]).toEqual([true, true]);
      expect(tripOutcome(current, (collected + 11) % 12)?.label).toContain(`baru ${near}.`);
      expect(tripOutcome(current, (collected + 1) % 12)?.label).toContain(`tinggal ${near}.`);
      expect(tripOutcome(current, (collected + 2) % 12)?.label).toContain(`cuma ${far}.`);
      const parts = textOf(current.folders, "counting").match(/\d+/g)?.map(Number) ?? [];
      expect(parts.reduce((sum, part) => sum + part, 0)).toBe(count);
    }
  });
});

describe("how to read a percentage", () => {
  const WAYS: readonly Reading[] = upTo(27).map((i) => ({ meaning: Math.floor(i / 9), direction: Math.floor(i / 3) % 3, limit: i % 3 }));
  const passing = (round: number) => WAYS.filter((reading) => readingOutcome(readingCaseOf(round), reading) === null);

  it("starts with the case of the card", () => {
    const { name, percent, options } = readingCaseOf(0);
    expect([name, percent]).toEqual(["Telur pecah", 10]);
    const right = READING_PARTS.map((part) => options[part].find((option) => option.right)?.text);
    expect(right).toEqual(["Dari 100 telur, 10 pecah.", "Makin kecil, makin baik.", "Ini angka empat truk digabung."]);
    const bonus = options.direction.find(({ text }) => text === "Makin besar, makin baik.");
    expect(bonus?.act).toBe("Bonusnya untuk sopir yang telurnya paling banyak pecah.");
  });

  it("passes in 1 of 27 ways, never with the same place in all three parts or that of the round before", () => {
    for (const round of ROUNDS) {
      expect(passing(round)).toHaveLength(1);
      const [{ meaning, direction, limit }] = passing(round);
      expect(new Set([meaning, direction, limit]).size).toBeGreaterThan(1);
      expect(passing(round)).not.toEqual(passing(round + 1));
      expect(readingCaseOf(round).name).not.toBe(readingCaseOf(round + 1).name);
      const good = (at: number) => readingCaseOf(at).options.direction.find((option) => option.right)?.text;
      expect(good(round)).not.toBe(good(round + 1));
    }
  });

  it("prepares for 500 what each reading says, and only the right one is enough", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const { percent, options } = readingCaseOf(round);
      const prepared = (right: boolean) =>
        options.meaning.filter((option) => option.right === right).map(({ act }) => Number(act.match(/\d+/)?.[0]));
      expect(prepared(true)).toEqual([(500 * percent) / 100]);
      expect(prepared(false)).toEqual([percent, 2 * percent]);
      for (const { act, right } of options.meaning) {
        expect(act.includes("Jumlahnya pas.")).toBe(right);
        expect(act).toContain(String(5 * percent));
      }
    }
  });

  it("does not give the right sentence away by its length", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const { options } = readingCaseOf(round);
      const longest = READING_PARTS.filter((part) => {
        const most = Math.max(...options[part].map(({ text }) => text.length));
        return options[part].some(({ right, text }) => right && text.length === most && options[part].filter((o) => o.text.length === most).length === 1);
      });
      expect(longest).toEqual([]);
    }
  });

  it("finds the limit in the folder on counting, where the reading is still empty", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const { folders, options } = readingCaseOf(round);
      const group = options.limit.find(({ right }) => right)?.text.match(/angka (empat \S+) digabung/)?.[1] ?? "?";
      expect(textOf(folders, "counting")).toContain(group);
      expect(textOf(folders, "counting")).toContain("Belum diisi.");
      expect(others(folders, "counting")).not.toMatch(/empat|dibagi/);
    }
  });

  it("counts how many were misled", () => {
    const { options } = readingCaseOf(0);
    for (const reading of WAYS) {
      const misled = READING_PARTS.filter((part) => !options[part][reading[part] ?? 0].right).length;
      expect(readingOutcome(readingCaseOf(0), reading)?.label.split(" ")[0]).toBe([undefined, "Satu", "Dua", "Tiga"][misled]);
    }
    expect(Object.values(EMPTY_READING)).toEqual([null, null, null]);
  });
});

describe("four guests, one folder each", () => {
  const WAYS = upTo(81).map((i) => [27, 9, 3, 1].map((size) => FOLDER_IDS[Math.floor(i / size) % 3]));
  const passing = (round: number) => WAYS.filter((way) => guestsMissed(guestResults(guestCaseOf(round), way)) === null);

  it("passes in 1 of 81 ways, never with one folder for all or the answer of the round before", () => {
    for (const round of ROUNDS) {
      expect(passing(round)).toEqual([guestCaseOf(round).guests.map(({ folder }) => folder)]);
      expect(new Set(passing(round)[0]).size).toBeGreaterThan(1);
      expect(passing(round)).not.toEqual(passing(round + 1));
    }
  });

  it("spreads the questions over the folders in other numbers every round", () => {
    const spread = (round: number) =>
      FOLDER_IDS.map((id) => guestCaseOf(round).guests.filter(({ folder }) => folder === id).length).join(" ");
    expect(new Set(upTo(4).map(spread)).size).toBe(4);
  });

  it("asks without the words on the folders", () => {
    for (const round of upTo(4)) {
      for (const { question } of guestCaseOf(round).guests) {
        expect(question).not.toMatch(/kumpul|\barti|berarti|kolom|hitung|\bcara\b|metadata/i);
      }
    }
  });

  it("shows for every guest what they read and did, with the right folder beside theirs", () => {
    for (const round of upTo(4)) {
      const { guests, found } = guestCaseOf(round);
      for (const way of WAYS) {
        const results = guestResults(guestCaseOf(round), way);
        results.forEach(({ right, act, yours, real, found: read }, i) => {
          expect([yours, real, read]).toEqual([way[i], guests[i].folder, found[way[i]]]);
          expect(act).toBe(right ? guests[i].helped : guests[i].lost);
        });
        const missed = results.filter(({ right }) => !right).length;
        expect(guestsMissed(results)?.split(" ")[0]).toBe([undefined, "Satu", "Dua", "Tiga", "Empat"][missed]);
      }
    }
  });
});

describe("the whole Langkah", () => {
  it("cannot be finished by pressing the same places everywhere, however often", () => {
    // The first gift in one row and the second in the next, one row, one month, one place, one folder
    for (const at of upTo(3)) {
      for (const round of ROUNDS) {
        expect(readingOutcome(readingCaseOf(round), { meaning: at, direction: at, limit: at })).not.toBeNull();
        expect(guestsMissed(guestResults(guestCaseOf(round), Array(4).fill(FOLDER_IDS[at])))).not.toBeNull();
      }
    }
  });

  it("fails on every screen for the careless way of the card in the first case", () => {
    const school = schoolCaseOf(0);
    const ranked = (rank: number) => school.places.findIndex((place) => place.rank === rank);
    expect(schoolOutcome(school, ranked(3), ranked(0))).not.toBeNull();
    const cake = cakeCaseOf(0);
    expect(cakeOutcome(cake, cake.residents.findIndex(({ shown }) => shown === 99))).not.toBeNull();
    expect(tripOutcome(tripCaseOf(0), tripCaseOf(0).now)).not.toBeNull();
    const { options } = readingCaseOf(0);
    const at = (part: "meaning" | "direction" | "limit", words: string) => options[part].findIndex(({ text }) => text.includes(words));
    const right = { meaning: at("meaning", "Dari 100"), direction: at("direction", "kecil"), limit: at("limit", "digabung") };
    expect(readingOutcome(readingCaseOf(0), right)).toBeNull();
    expect(readingOutcome(readingCaseOf(0), { ...right, direction: at("direction", "besar") })?.label).toMatch(/^Satu/);
    expect(readingOutcome(readingCaseOf(0), { ...right, limit: at("limit", "setiap") })?.label).toMatch(/^Satu/);
  });
});

describe("the hints about the own mistake", () => {
  it("follows the gift of the result card to what its folder says", () => {
    for (const round of ROUNDS) {
      const current = schoolCaseOf(round);
      const { places, help, folders } = current;
      for (const trophy of upTo(4)) {
        for (const other of upTo(4)) {
          if (trophy === other || !schoolOutcome(current, trophy, other)) continue;
          const hint = schoolHint(current, trophy, other);
          expectClearHint(hint, `${round}, ${trophy} ${other}`);
          const [sent, target, fits] =
            places[trophy].rank === 0
              ? [`${help} ke`, places[other], places.find(({ rank }) => rank === 3)!]
              : ["piala ke", places[trophy], places.find(({ rank }) => rank === 0)!];
          expect(hint.explain).toContain(`${sent} ${target.place}, yang angkanya ${target.figure}.`);
          expect(hint.explain).toMatch(new RegExp(`${fits.place}, dengan ${fits.figure}\\.$`));
          expect(textOf(folders, "counting")).toContain(hint.explain.match(/tertulis “(.+?)”/)![1]);
        }
      }
    }
  });

  it("names who was given the cake, the code as the folder has it, and the oldest", () => {
    for (const round of ROUNDS) {
      const current = cakeCaseOf(round);
      const oldest = current.residents.find((_, row) => isOldest(current, row))!;
      current.residents.forEach(({ name, shown }, row) => {
        if (!cakeOutcome(current, row)) return;
        const hint = cakeHint(current, row);
        expectClearHint(hint, `${round}, ${name}`);
        expect(hint.explain).toContain(`kue ke ${name},`);
        expect(hint.explain).toContain(oldest.name);
        expect(hint.explain).toContain(String(oldest.age));
        expect(hint.explain.includes(`${shown} di barisnya bukan umur`)).toBe(shown === current.code);
        expect(textOf(cakeFolders(current), "columns")).toContain(hint.explain.match(/tertulis “(.+?)”/)![1]);
      });
    }
  });

  it("puts the month of the folder beside the chosen one, with how many there were", () => {
    for (const round of ROUNDS) {
      const current = tripCaseOf(round);
      for (const month of upTo(12)) {
        if (!tripOutcome(current, month)) continue;
        const hint = tripHint(current, month);
        expectClearHint(hint, `${round}, ${MONTHS[month]}`);
        const [before, chosen] = hint.explain.split("Kamu memilih ");
        expect(before).toContain(`bulan ${MONTHS[current.collected]}`);
        expect(before).toContain(`memang ${current.count}.`);
        expect(chosen).toMatch(new RegExp(`^${MONTHS[month]}, .* ${foundIn(current, month)}\\.$`));
      }
    }
  });

  it("quotes the first sentence that misled somebody, and never says what is right in every round", () => {
    for (const round of ROUNDS) {
      const current = readingCaseOf(round);
      const { options, percent, readers } = current;
      for (const way of upTo(27)) {
        const reading: Reading = { meaning: way % 3, direction: Math.floor(way / 3) % 3, limit: Math.floor(way / 9) };
        if (!readingOutcome(current, reading)) continue;
        const part = READING_PARTS.find((id) => !options[id][reading[id]!].right)!;
        const hint = readingHint(current, reading);
        const where = `${round}, ${way}`;
        expectClearHint(hint, where);
        expect(hint.explain, where).toContain(`“${options[part][reading[part]!].text.slice(0, -1)}”`);
        const right = options[part].find((option) => option.right)!.text;
        const whole = `${hint.explain} ${hint.ask}`;
        if (part === "direction") {
          expect(hint.explain, where).toMatch(new RegExp(`${right.slice(1)}$`));
          expect(hint.explain, where).toContain(`mendekati ${right.includes("kecil") ? "0%" : "100%"}`);
        } else expect(whole, where).not.toMatch(/dari 100|tiap 100|digabung/i);
        if (part === "meaning") expect(hint.explain, where).toContain(`dari 500 jadinya ${(500 * percent) / 100}.`);
        if (part === "limit") expect(hint.explain, where).toContain(readers.limit.name);
      }
    }
  });

  it("names the guest, the folder they got and the one that has the answer", () => {
    for (const round of ROUNDS) {
      const current = guestCaseOf(round);
      for (const folder of FOLDER_IDS) {
        for (const result of guestResults(current, Array(4).fill(folder))) {
          if (result.right) continue;
          const hint = folderHint(result);
          expectClearHint(hint, `${round}, ${result.name}`);
          expect(hint.explain).toContain(`Kamu memberi ${result.name} map “${FOLDER_NAMES[folder]}”`);
          expect(hint.explain).toMatch(new RegExp(`dicatat di map “${FOLDER_NAMES[result.real]}”\\.$`));
        }
      }
    }
  });
});
