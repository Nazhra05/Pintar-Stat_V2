import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  DAYS,
  NO_ANSWERS,
  NO_PICKS,
  SOURCES,
  answerFor,
  errandHint,
  errandOf,
  errandOutcome,
  eventCaseOf,
  eventHint,
  eventOutcome,
  eventReason,
  eventResult,
  lastDayOf,
  pickSource,
  shelfCaseOf,
  shelfHint,
  shelfOutcome,
  shelfResults,
  thingCaseOf,
  thingResults,
  thingsHint,
  thingsOutcome,
  totalOn,
  writeAnswer,
  type Answer,
  type EventCase,
  type Request,
  type ShelfCase,
  type Source,
} from "./kelas-7-4";

/** Many times around every list, so that every case also follows the last one. */
const ROUNDS = Array.from({ length: 101 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
const words = (text: string) => text.toLowerCase().match(/[a-z]{4,}/g) ?? [];

describe("five tables on a rack, one place to go to", () => {
  const ways = upTo(5).flatMap((table) => upTo(4).map((place) => [table, place] as const));
  const passing = (round: number) => ways.filter(([table, place]) => errandOutcome(errandOf(round), table, place) === null);
  const topOf = (values: readonly number[], largest: boolean) => values.indexOf((largest ? Math.max : Math.min)(...values));

  it("starts with the case of the card", () => {
    const card = errandOf(0);
    expect(card.tables.map(({ title }) => title)).toEqual([
      "Jumlah anak", "Kolam renang", "Juara lomba renang", "Anak yang belum bisa berenang", "Jumlah sekolah",
    ]);
    expect(card.places[0]).toBe("Sangir");
    expect(card.tables[0].values[0]).toBe(900);
    expect(errandOutcome(card, 0, 0)).toEqual({
      label: "Di Sangir pelatihnya malah diajari gaya kupu-kupu.",
      why: "Di sana cuma 50 anak yang belum bisa berenang. Tabelmu menghitung semua anak, yang sudah jago berenang juga.",
    });
    expect(passing(0)).toEqual([[3, 2]]);
    expect(card.tables[3].values[2]).toBe(300);
  });

  it("passes in 1 of 20 ways, with another table and another place than the round before", () => {
    for (const round of ROUNDS) {
      expect(passing(round)).toHaveLength(1);
      const [[table, place]] = passing(round);
      const [[nextTable, nextPlace]] = passing(round + 1);
      expect(nextTable).not.toBe(table);
      expect(nextPlace).not.toBe(place);
    }
  });

  it("never has the right place at the top or at the bottom of another table", () => {
    for (const round of upTo(4)) {
      const { tables, fits, needed } = errandOf(round);
      tables.forEach(({ values }, at) => {
        expect(values).toHaveLength(4);
        expect(new Set(values).size).toBe(4);
        const ends = [topOf(values, true), topOf(values, false)];
        if (at === fits) expect(ends).toContain(needed);
        else expect(ends).not.toContain(needed);
      });
    }
  });

  it("needs the smallest figure in one of the rounds", () => {
    const largest = upTo(4).map((round) => {
      const { tables, fits, needed } = errandOf(round);
      return topOf(tables[fits].values, true) === needed;
    });
    expect(largest).toEqual([true, true, false, true]);
  });

  it("fails for the title that looks most like the request, after the first round", () => {
    for (const round of upTo(4)) {
      const { who, ask, tables, fits } = errandOf(round);
      const asked = new Set(words(`${who} ${ask}`));
      const alike = tables.map(({ title }) => words(title).filter((word) => asked.has(word)).length);
      if (round === 0) continue; // the card: the request and the title use the same words
      const wrong = alike.filter((_, at) => at !== fits);
      expect(Math.max(...wrong)).toBeGreaterThanOrEqual(1);
      expect(alike[fits]).toBeLessThanOrEqual(Math.max(...wrong));
    }
  });

  it("says that a wrong table with the right place was luck, and what is there everywhere else", () => {
    for (const round of upTo(4)) {
      const errand = errandOf(round);
      const { tables, places, fits, needed, there } = errand;
      for (const [table, place] of ways) {
        const outcome = errandOutcome(errand, table, place);
        if (place === needed && table !== fits) {
          expect(outcome?.label).toContain("kebetulan");
          expect(outcome?.why).toContain(tables[table].tells);
        } else if (place !== needed) {
          expect(outcome?.label.startsWith(`Di ${places[place]} `)).toBe(true);
          // Always the real figure of that place, also when it does not stand in the table that was taken
          expect(outcome?.why).toBe(`${there(tables[fits].values[place])} ${tables[table].tells}`);
        }
      }
      expect(errand.elsewhere).toContain(String(tables[fits].values[needed]));
    }
  });

  it("errand: names the table and the place that were taken, and the figure that was asked for", () => {
    for (const round of upTo(4)) {
      const errand = errandOf(round);
      const { places, tables, fits, needed } = errand;
      for (const table of upTo(5)) {
        for (const place of upTo(4)) {
          if (!errandOutcome(errand, table, place)) continue;
          const { explain, ask } = errandHint(errand, table, place);
          expectClearHint({ explain, ask }, `${round}, ${table}, ${place}`);
          expect(explain).toContain(`“${tables[table].title}”`);
          expect(explain).toContain(`“${tables[fits].title}”`);
          expect(explain).toContain(places[place]);
          expect(explain).toContain(places[needed]);
          const numbers = [...explain.matchAll(/[:,] (\d[\d.]*) /g)].map(([, one]) => Number(one.replace(".", "")));
          expect(numbers).toEqual([tables[table].values[place], tables[fits].values[needed]]);
          const { values } = tables[fits];
          expect(values[needed]).toBe(explain.includes("paling besar") ? Math.max(...values) : Math.min(...values));
        }
      }
    }
  });
});

describe("three requests, and time to record one of them", () => {
  /** Every way that the stage allows: at most one thing is recorded today. */
  const ways = SOURCES.flatMap((a) => SOURCES.flatMap((b) => SOURCES.map((c): readonly Source[] => [a, b, c])))
    .filter((way) => way.filter((source) => source === "today").length <= 1);
  const outcome = (round: number, way: readonly Source[]) => thingsOutcome(thingResults(thingCaseOf(round), way));
  const passing = (round: number) => ways.filter((way) => outcome(round, way) === null);
  const kinds = (round: number) => thingCaseOf(round).map(({ good }) => (good.length === 2 ? "never" : good[0] === "today" ? "day" : "year"));

  it("starts with the case of the card", () => {
    expect(thingCaseOf(0).map(({ name }) => name)).toEqual(["Letak sarang tawon", "Jumlah murid SD", "Panjang jembatan"]);
    expect(passing(0)).toEqual([["today", "new", "old"], ["today", "new", "new"]]);
    expect(outcome(0, ["new", "new", "today"])).toEqual({
      label: "Satu permintaan berakhir kacau.",
      why: "Harimu habis untuk sesuatu yang sudah ada di tabel.",
    });
  });

  it("passes in 2 of 20 ways: both tables serve for what never changes", () => {
    expect(ways).toHaveLength(20);
    for (const round of ROUNDS) {
      expect(kinds(round).toSorted()).toEqual(["day", "never", "year"]);
      expect(passing(round)).toHaveLength(2);
      const never = kinds(round).indexOf("never");
      expect(passing(round).map((way) => way[never]).toSorted()).toEqual(["new", "old"]);
    }
  });

  it("cannot reuse an answer of the round before", () => {
    for (const round of ROUNDS) for (const way of passing(round)) expect(outcome(round + 1, way)).not.toBeNull();
  });

  it("fails for one habit: always old, always new, nothing recorded, the day spent on something else", () => {
    for (const round of upTo(4)) {
      expect(outcome(round, ["old", "old", "old"])).not.toBeNull();
      expect(outcome(round, ["new", "new", "new"])?.why).toBe("Hari ini tidak ada yang kamu catat.");
      for (const way of ways) {
        if (way[kinds(round).indexOf("day")] !== "today" || way[kinds(round).indexOf("year")] !== "new") expect(outcome(round, way)).not.toBeNull();
      }
    }
  });

  it("does not repeat the list on the card, counts who suffered, and says what became of the day", () => {
    for (const round of upTo(4)) {
      for (const way of ways) {
        const result = outcome(round, way);
        if (!result) continue;
        const results = thingResults(thingCaseOf(round), way);
        for (const { act } of results) expect(`${result.label} ${result.why}`).not.toContain(act);
        const suffered = results.filter(({ right, yours }) => !right && yours !== "today").length;
        expect(result.label).toBe(`${["", "Satu", "Dua", "Tiga"][suffered]} permintaan berakhir kacau.`);
        expect(suffered).toBeGreaterThan(0);
        expect(result.why.includes("tidak ada yang kamu catat")).toBe(!way.includes("today"));
        expect(result.why.includes("Harimu habis")).toBe(results.some(({ right, yours }) => !right && yours === "today"));
        if (result.why.includes("lima tahun lalu")) expect(way).toContain("old");
      }
    }
  });

  it("gives no clue about how fast something changes", () => {
    for (const round of upTo(4)) {
      for (const { name, ask } of thingCaseOf(round)) {
        expect(`${name} ${ask}`).not.toMatch(/hari ini|besok|sekarang|tiap|selalu|berubah|pindah|tetap|baru|lama|keliling|sedang|tahun ini/i);
      }
    }
  });

  it("works out the differences that the texts name", () => {
    for (const round of upTo(4)) {
      const { happens } = thingCaseOf(round)[kinds(round).indexOf("year")];
      const [then, missing] = happens.old.match(/\d+/g)!.map(Number);
      expect(then + missing).toBe(Number(happens.today.match(/\d+/)![0]));
    }
  });

  it("gives the day to one thing only, and takes everything back", () => {
    const first = pickSource(NO_PICKS, 0, "today");
    expect(first).toEqual(["today", null, null]);
    expect(pickSource(first, 2, "today")).toEqual([null, null, "today"]);
    expect(pickSource(first, 0, "today")).toEqual(NO_PICKS);
    expect(pickSource(first, 1, "old")).toEqual(["today", "old", null]);
    expect(pickSource(["today", "old", null], 0, "new")).toEqual(["new", "old", null]);
  });

  it("ages: names what was taken from where, and how fast it changes", () => {
    for (const round of upTo(4)) {
      const things = thingCaseOf(round);
      const speed = { daily: things.find(({ good }) => good.includes("today"))!, lasting: things.find(({ good }) => good.includes("old"))! };
      for (const a of SOURCES) for (const b of SOURCES) for (const c of SOURCES) {
        const picks = [a, b, c];
        const results = thingResults(things, picks);
        if (picks.filter((one) => one === "today").length > 1 || !thingsOutcome(results)) continue;
        const { explain, ask } = thingsHint(results);
        expectClearHint({ explain, ask }, `${round}, ${picks}`);
        const pickOf = (name: string) => picks[things.findIndex((thing) => thing.name === name)];
        for (const [, name, source] of explain.matchAll(/“([^”]+)” kamu ambil dari (tabel 5 tahun lalu|tabel tahun ini)/g)) {
          expect(pickOf(name)).toBe(source === "tabel tahun ini" ? "new" : "old");
          expect(things.find((thing) => thing.name === name)!.good).not.toContain(pickOf(name));
        }
        expect(explain).toContain("kamu ambil dari");
        const wasted = explain.match(/^Harimu habis untuk “(.+?)”/)?.[1];
        expect(wasted).toBe(results.find(({ yours, right }) => yours === "today" && !right)?.thing.name);
        const daily = pickOf(speed.daily.name) !== "today";
        expect(explain.includes("berubah tiap hari")).toBe(daily);
        expect(explain).toContain(`“${daily ? speed.daily.name : speed.lasting.name}”`);
      }
    }
  });
});

describe("reports come in day by day", () => {
  const notes = upTo(128);
  const names = ({ reports }: EventCase, bits: number) => reports.filter((_, i) => (bits >> i) & 1).map(({ nagari }) => nagari);
  const missingOn = ({ reports }: EventCase, day: number) => reports.filter((one) => one.day > day).map(({ nagari }) => nagari);
  const inOn = (current: EventCase, day: number) => current.reports.length - missingOn(current, day).length;
  const passing = (round: number) => {
    const current = eventCaseOf(round);
    return upTo(lastDayOf(current) + 1).flatMap((day) =>
      notes.filter((bits) => eventOutcome(current, day, names(current, bits)) === null).map((bits) => ({ day, note: names(current, bits) }))
    );
  };

  it("starts with the case of the card", () => {
    const card = eventCaseOf(0);
    expect([0, 1, 2, 3, 4, 5].map((day) => inOn(card, day))).toEqual([3, 3, 6, 6, 6, 7]);
    expect(DAYS[card.deadline]).toBe("Rabu");
    expect(DAYS[card.eventDay]).toBe("Jumat");
    expect(passing(0)).toEqual([{ day: 2, note: ["Koto Baru"] }]);
    expect(eventOutcome(card, 5, [])).toEqual({
      label: "Es buah datang hari Sabtu. Pawai sudah selesai hari Jumat.",
      why: "Angkamu lengkap, tapi tidak ada lagi yang memakainya.",
    });
    expect(eventOutcome(card, 2, [])?.label).toBe("Anak-anak dari Koto Baru memandangi gelas kosong.");
    expect(eventOutcome(card, 2, ["Abai"])).toEqual({
      label: "Anak-anak dari Koto Baru memandangi gelas kosong.",
      why: "Mereka tidak ada di angkamu, dan tidak ada di catatanmu. Es untuk Abai dibuat dua kali, lalu mencair di jalan.",
    });
    expect(eventOutcome(card, 0, missingOn(card, 0))).toEqual({
      label: "Tukang es buah harus menebak. Esnya kebanyakan dan meleleh ke sepatu penonton.",
      why: "Tiga laporan lagi masuk sebelum Rabu habis.",
    });
  });

  it("passes in one way only: as much as comes in time, with the missing ones named", () => {
    for (const round of ROUNDS) {
      const current = eventCaseOf(round);
      expect(current.reports).toHaveLength(7);
      expect(passing(round)).toHaveLength(1);
      const [{ day, note }] = passing(round);
      expect(day).toBeLessThanOrEqual(current.deadline);
      expect(inOn(current, day)).toBe(inOn(current, current.deadline));
      expect(note).toEqual(missingOn(current, day));
      // Out of at least four days and 128 notes on each of them
      expect(lastDayOf(current)).toBeGreaterThanOrEqual(2);
    }
  });

  it("cannot reuse the answer of the round before", () => {
    for (const round of ROUNDS) {
      const [{ day, note }] = passing(round);
      expect(eventOutcome(eventCaseOf(round + 1), day, note)).not.toBeNull();
    }
  });

  it("fails for sending at once without a note, and for waiting for everything unless it comes in time", () => {
    for (const round of upTo(4)) {
      const current = eventCaseOf(round);
      expect(eventOutcome(current, 0, [])).not.toBeNull();
      const waited = eventOutcome(current, lastDayOf(current), []);
      if (lastDayOf(current) <= current.deadline) expect(waited).toBeNull();
      else expect(waited?.label).toContain("sudah selesai");
    }
    expect(upTo(4).filter((round) => lastDayOf(eventCaseOf(round)) <= eventCaseOf(round).deadline)).toEqual([2]);
  });

  it("does not take a note about somebody missing when nobody is", () => {
    const current = eventCaseOf(2);
    const day = lastDayOf(current);
    expect(eventOutcome(current, day, ["Abai"])).toEqual({
      label: "Topi untuk Abai dibuat dua kali. Sekarang ayam di sana juga bertopi.",
      why: "Di angkamu mereka sudah ikut dihitung.",
    });
    expect(eventReason(current, [])).toContain("Semua laporan sudah masuk");
  });

  it("lets the goods arrive after the event whenever the figure is late", () => {
    for (const round of upTo(4)) {
      const current = eventCaseOf(round);
      for (const day of upTo(lastDayOf(current) + 1)) {
        const { late, arrives } = eventResult(current, day, []);
        expect(late).toBe(day > current.deadline);
        expect(arrives).toBeGreaterThan(current.eventDay);
        expect(arrives).toBeGreaterThanOrEqual(day);
        expect(DAYS[arrives]).toBeDefined();
      }
    }
  });

  it("names nobody as forgotten who is in the figure or in the note", () => {
    for (const round of upTo(4)) {
      const current = eventCaseOf(round);
      for (const day of upTo(lastDayOf(current) + 1)) {
        for (const bits of notes) {
          const note = names(current, bits);
          const { forgotten, doubled } = eventResult(current, day, note);
          expect([...forgotten, ...note].toSorted()).toEqual([...new Set([...missingOn(current, day), ...note])].toSorted());
          expect(doubled.some((one) => missingOn(current, day).includes(one))).toBe(false);
          expect(eventOutcome(current, day, note)?.why).not.toBe("");
        }
      }
    }
  });

  it("adds up the people in the reports that are in", () => {
    expect(totalOn(eventCaseOf(0), 0)).toBe(60 + 40 + 30);
    expect(totalOn(eventCaseOf(0), 5)).toBe(60 + 35 + 40 + 55 + 45 + 30 + 50);
  });

  it("reports: counts what was in, and names who was still missing", () => {
    for (const round of upTo(4)) {
      const current = eventCaseOf(round);
      const { reports, deadline } = current;
      const nagari = reports.map((one) => one.nagari);
      const mentioned = (text: string) => nagari.filter((one) => text.includes(one)).sort();
      const after = (day: number) => reports.filter((one) => one.day > day).map((one) => one.nagari).sort();
      for (const day of upTo(lastDayOf(current) + 1)) {
        for (const way of upTo(128)) {
          const note = nagari.filter((_, i) => way & (1 << i));
          if (!eventOutcome(current, day, note)) continue;
          const { late, forgotten, doubled, missedInTime } = eventResult(current, day, note);
          const { explain, ask } = eventHint(current, day, note);
          expectClearHint({ explain, ask }, `${round}, ${day}, ${note}`);
          if (late || missedInTime > 0) {
            expect(explain).toContain(DAYS[day]);
            expect(explain).toContain(`batasnya ${DAYS[deadline]}`);
            expect(explain).toContain(`${7 - after(late ? deadline : day).length} dari 7 laporan`);
            if (late) expect(explain).toContain(` ${totalOn(current, deadline)} `);
            expect(mentioned(explain)).toEqual(after(deadline));
          } else if (forgotten.length > 0) {
            expect(mentioned(explain)).toEqual([...forgotten].sort());
            expect(explain).toContain(`angka ${totalOn(current, day)} belum`);
          } else {
            const [, name, count] = explain.match(/menyebut (.+?) belum termasuk, padahal laporannya sudah masuk, (\d+)/)!;
            expect(doubled).toContain(name);
            expect(reports.find((one) => one.nagari === name)!.count).toBe(Number(count));
            expect(explain).toContain(`Angka ${totalOn(current, day)} sudah`);
            expect(mentioned(explain)).toEqual([name, ...after(day)].sort());
          }
        }
      }
    }
  });
});

describe("four requests, one rack", () => {
  const ANSWERS: readonly Answer[] = [0, 1, 2, 3, 4, 5, "none"];
  const right = (round: number) => shelfCaseOf(round).requests.map((request) => answerFor(shelfCaseOf(round), request));
  const outcome = (round: number, answers: readonly Answer[]) => shelfOutcome(shelfResults(shelfCaseOf(round), answers));
  const by = (round: number, rule: (request: Request, current: ShelfCase) => number) =>
    shelfCaseOf(round).requests.map((request): Answer => {
      const at = rule(request, shelfCaseOf(round));
      return at < 0 ? "none" : at;
    });

  it("passes in 1 of 2,401 ways", () => {
    for (const round of upTo(4)) {
      const ways = ANSWERS.flatMap((a) => ANSWERS.flatMap((b) => ANSWERS.flatMap((c) => ANSWERS.map((d) => [a, b, c, d]))));
      expect(ways).toHaveLength(2401);
      expect(ways.filter((way) => outcome(round, way) === null)).toEqual([right(round)]);
    }
  });

  it("has one or two requests without a table, at changing places", () => {
    const without = (round: number) => right(round).flatMap((answer, at) => (answer === "none" ? [at] : []));
    expect(upTo(4).map(without)).toEqual([[2], [0, 3], [1], [0, 2]]);
    for (const round of ROUNDS) {
      expect(without(round)).not.toEqual(without(round + 1));
      expect(outcome(round + 1, right(round))).not.toBeNull();
      // Every table answers one request at most, and one or two answer none
      const used = right(round).filter((answer) => answer !== "none");
      expect(new Set(used).size).toBe(used.length);
    }
  });

  it("has exactly one table that fits in content, area and year, or none", () => {
    for (const round of upTo(4)) {
      const { tables, requests } = shelfCaseOf(round);
      expect(tables).toHaveLength(6);
      expect(new Set(tables.map((_, at) => writeAnswer(shelfCaseOf(round), at))).size).toBe(6);
      for (const request of requests) {
        const { title, area, year } = request;
        const same = tables.filter((one) => one.title === title && one.area === area && (!year || one.year === year));
        expect(same).toHaveLength(answerFor(shelfCaseOf(round), request) === "none" ? 0 : 1);
        // The area stands in the request, and so does the year where it matters
        expect(request.ask).toContain(` di ${area}`);
        expect(request.ask.includes("2026")).toBe(year !== undefined);
        // Something that never changes has one table only, whatever its year
        if (!year) expect(tables.filter((one) => one.title === title)).toHaveLength(1);
      }
    }
  });

  it("has a look-alike for every request without a table", () => {
    for (const round of upTo(4)) {
      const { tables, requests } = shelfCaseOf(round);
      requests.forEach(({ title, area }, at) => {
        if (right(round)[at] === "none") expect(tables.some((one) => one.title === title || one.area === area)).toBe(true);
      });
    }
  });

  it("fails for one habit instead of looking at all three", () => {
    const habits: Readonly<Record<string, (request: Request, current: ShelfCase) => number>> = {
      nothing: () => -1,
      contentOnly: ({ title }, { tables }) => tables.findIndex((one) => one.title === title),
      areaOnly: ({ area }, { tables }) => tables.findIndex((one) => one.area === area),
      yearOnly: (_, { tables }) => tables.findIndex((one) => one.year === 2026),
      contentAndArea: ({ title, area }, { tables }) => tables.findIndex((one) => one.title === title && one.area === area),
      contentAndYear: ({ title }, { tables }) => tables.findIndex((one) => one.title === title && one.year === 2026),
    };
    for (const [name, rule] of Object.entries(habits)) {
      const passed = upTo(4).filter((round) => outcome(round, by(round, rule)) === null);
      expect([name, passed]).toEqual([name, []]);
    }
    for (const answer of ANSWERS) for (const round of upTo(4)) expect(outcome(round, Array<Answer>(4).fill(answer))).not.toBeNull();
  });

  it("has a consequence of its own for every wrong answer", () => {
    for (const round of upTo(4)) {
      const current = shelfCaseOf(round);
      for (const answer of ANSWERS) {
        for (const { request, yours, fits, mishap, act } of shelfResults(current, Array<Answer>(4).fill(answer))) {
          expect(mishap === null).toBe(yours === fits);
          if (mishap === null) expect(act).toBe(request.served);
          if (mishap === "alone") expect(act).toBe(`${request.alone} Tabelnya ada di rakmu.`);
          if (mishap === "year") expect(act).toBe(`${request.who} memakai tabel tahun ${current.tables[yours as number].year}. ${request.stale}`);
          if (mishap === "place" || mishap === "topic") expect(act.endsWith(request.lost)).toBe(true);
          expect(act).not.toMatch(/undefined| {2}|\. $/);
        }
      }
    }
  });

  it("says how many left with a wrong table and how many looked for themselves", () => {
    expect(outcome(0, ["none", "none", "none", "none"])).toBe("Semua pulang dengan tangan kosong, padahal rakmu penuh.");
    const [a, b, , d] = right(0);
    expect(outcome(0, [a, b, 4, d])).toBe("Satu penanya berangkat dengan tabel yang bukan untuknya.");
    expect(outcome(0, [a, "none", 4, d])).toBe(
      "Satu penanya berangkat dengan tabel yang bukan untuknya, dan satu penanya mencari sendiri yang ada di rakmu."
    );
    expect(NO_ANSWERS).toHaveLength(shelfCaseOf(0).requests.length);
  });

  it("rack: says what did not match, and whether the rack has it", () => {
    for (const round of upTo(4)) {
      const current = shelfCaseOf(round);
      for (const answer of [...upTo(6), "none"] as Answer[]) {
        for (const result of shelfResults(current, [answer, answer, answer, answer])) {
          const { request: { who, title, area, year }, mishap, fits } = result;
          if (!mishap) continue;
          const { explain, ask } = shelfHint(current, result);
          expectClearHint({ explain, ask }, `${round}, ${who}, ${answer}`);
          for (const one of [who, title, area]) expect(explain).toContain(one);
          if (year) expect(explain).toContain(String(year));
          expect(/tetapi bukan untuk|belum ada tabel/.test(explain)).toBe(fits === "none");
          // Every table that is quoted lies on the rack
          for (const [, one] of explain.matchAll(/“([^”]+)”/g)) if (one !== "Belum ada") expect(current.tables.map((table) => table.title)).toContain(one);
          if (answer === "none") expect(explain).toContain("“Belum ada”");
          else expect(explain).toContain({ place: `untuk ${current.tables[answer].area}`, year: `dari ${current.tables[answer].year}`, topic: `“${current.tables[answer].title}”`, alone: "" }[mishap]);
        }
      }
    }
  });
});
