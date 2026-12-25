import { describe, expect, it } from "vitest";
import { DATA_SOURCE_OPTIONS, SCHEDULE_CHIPS } from "./dataku-choice";
import { MONTHS } from "../beranda/period";
import {
  SCHEDULES,
  deskOf,
  figureOn,
  fittingSchedule,
  frontOf,
  nameOf,
  oldListOf,
  ownYear,
  pilesOf,
  runYear,
  yearOutcome,
  type DataList,
  type Item,
  type Schedule,
  type Trouble,
} from "./kelas-4-2";

const ROUNDS = Array.from({ length: 45 }, (_, round) => round);

/** Every way to answer: for each item one of the choices, undefined for "not on the list". */
function* answers<T>(items: readonly Item[], choices: readonly T[]): Generator<readonly T[]> {
  for (let n = 0; n < choices.length ** items.length; n++) {
    yield items.map((_, i) => choices[Math.floor(n / choices.length ** i) % choices.length]);
  }
}
const listOf = (items: readonly Item[], chosen: readonly (Schedule | null | undefined)[]): DataList =>
  items.flatMap(({ id }, i) => {
    const schedule = chosen[i];
    return schedule === undefined ? [] : [{ id, schedule }];
  });
const outcomeOf = (items: readonly Item[], list: DataList) => yearOutcome(runYear(items, list));
const troublesOf = (items: readonly Item[], list: DataList): readonly Trouble[] =>
  runYear(items, list).flatMap(({ trouble }) => trouble?.kind ?? []);
const everySchedule = [...SCHEDULES, undefined];

describe("the desk of October", () => {
  it("starts with the case of the card", () => {
    const desk = deskOf(0);
    expect(desk).toHaveLength(6);
    const all = runYear(desk, listOf(desk, desk.map(() => null)));
    const people = all.find(({ about }) => about === "warga");
    expect(people).toMatchObject({ month: 7, trouble: { kind: "double", label: "1.000 orang tidak kebagian air." } });
    expect(people?.text).toContain("9.000");
    expect(people?.text).toContain("10.000");
    const withoutWells = runYear(desk, [{ id: "pipa", schedule: null }, { id: "saluran", schedule: null }]);
    expect(withoutWells.find(({ about }) => about === "sumur")).toMatchObject({
      month: 7,
      trouble: { kind: "missing", label: "Satu nagari menunggu air 9 hari." },
    });
  });

  it("passes for exactly one of all lists: what the own officers record", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      const desk = deskOf(round);
      const right = [...answers(desk, [null, undefined])].filter((chosen) => !outcomeOf(desk, listOf(desk, chosen)));
      expect(right).toHaveLength(1);
      const listed = listOf(desk, right[0]).map(({ id }) => id);
      expect(listed).toEqual(desk.filter(({ id }) => frontOf(id) === "dicatat petugasmu").map(({ id }) => id));
    }
  });

  it("does not give it away by counting or by the place on the desk", () => {
    const places = (round: number) =>
      deskOf(round).flatMap(({ forms }, place) => (forms ? [place] : []));
    expect(new Set(ROUNDS.map((round) => places(round).length))).toEqual(new Set([2, 3, 4]));
    for (const round of ROUNDS) expect(places(round + 1)).not.toEqual(places(round));
  });

  it("has a drought in every year, and somebody who looks for water", () => {
    for (const round of ROUNDS) {
      const desk = deskOf(round);
      const need = runYear(desk, []).filter(({ month }) => MONTHS[month] === "Agustus");
      expect(need.some(({ text }) => text.startsWith("Kemarau. BPBD mencari"))).toBe(true);
    }
  });
});

describe("the piles of forms", () => {
  it("starts with the rhythm of the card", () => {
    const piles = pilesOf(0);
    expect(piles.map(fittingSchedule)).toEqual(["Bulanan", "Triwulanan", "Tahunan"]);
    expect(piles[1].forms.map((month) => MONTHS[month])).toEqual(["Maret", "Juni", "September", "Desember"]);
    const yearly = runYear(piles, listOf(piles, ["Tahunan", "Tahunan", "Tahunan"]));
    expect(yearly.find(({ about }) => about === "sumur")?.text).toContain("masih angka Desember tahun lalu");
    const monthly = runYear(piles, listOf(piles, ["Bulanan", "Bulanan", "Bulanan"]));
    expect(monthly.find(({ about }) => about === "pipa")?.trouble?.why).toContain("Dari 12 kiriman setahun, 11 berisi");
  });

  it("passes only for the rhythm of the forms", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      const piles = pilesOf(round);
      const fitting = piles.map(fittingSchedule);
      for (const chosen of answers(piles, SCHEDULES)) {
        expect(outcomeOf(piles, listOf(piles, chosen)) === null, chosen.join()).toBe(chosen.join() === fitting.join());
      }
    }
  });

  it("has no case in which one schedule fits everything, and no answer that works twice", () => {
    for (const round of ROUNDS) {
      const fitting = pilesOf(round).map(fittingSchedule);
      expect(new Set(fitting).size).toBeGreaterThan(1);
      expect(pilesOf(round + 1).map(fittingSchedule)).not.toEqual(fitting);
    }
  });

  it("shows a new figure on every form", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      for (const { id, forms } of pilesOf(round)) {
        expect(new Set(forms.map((month) => figureOn(id, month))).size).toBe(forms.length);
        expect([1, 2, 4, 12]).toContain(forms.length);
      }
    }
  });
});

describe("an old figure on the list", () => {
  it("really is older than the newest form, in every case of screen 2 and 3", () => {
    let seen = 0;
    for (const round of ROUNDS.slice(0, 7)) {
      for (const items of [pilesOf(round), oldListOf(round).items]) {
        for (const item of items) {
          for (const schedule of SCHEDULES) {
            const [event] = runYear([item], [{ id: item.id, schedule }]);
            if (event.trouble?.kind !== "stale") continue;
            seen += 1;
            const shown = /masih angka (\w+)( tahun lalu)?\./.exec(event.text)!;
            const month = MONTHS.findIndex((name) => name === shown[1]);
            const newest = item.forms!.filter((form) => form <= event.month).pop();
            expect(item.forms).toContain(month);
            expect(newest, `${item.id} ${schedule}`).toBeDefined();
            if (!shown[2]) expect(month, `${item.id} ${schedule}`).toBeLessThan(newest!);
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(40);
  });
});

describe("last year's list", () => {
  it("starts with the case of the card", () => {
    const { list, items, notes } = oldListOf(0);
    expect(list.map(({ id }) => id)).toEqual(["sumur", "saluran", "pipa", "sumurBantuan"]);
    expect(notes).toEqual([
      "Saluran yang tersumbat sekarang dicatat tiap bulan.",
      "Rumah tersambung pipa sekarang dicatat dinas lain.",
      "Program sumur bantuan sudah selesai.",
      "Mulai tahun ini petugasmu mencatat tangki air keliling, tiap bulan.",
    ]);
    expect(troublesOf(items, list)).toEqual(expect.arrayContaining(["ended", "double", "stale", "missing"]));
    expect(runYear(items, list).map(({ trouble }) => trouble?.label)).toContain("Dua tangki datang ke nagari yang sama.");
  });

  it("passes for exactly one of the 3125 lists", () => {
    for (const round of ROUNDS.slice(0, 7)) {
      const { items } = oldListOf(round);
      const right = [...answers(items, everySchedule)].filter((chosen) => !outcomeOf(items, listOf(items, chosen)));
      expect(right).toEqual([items.map((item) => fittingSchedule(item) ?? undefined)]);
    }
  });

  it("goes wrong in four ways when it is sent unchanged, and with any single thing left undone", () => {
    for (const round of ROUNDS) {
      const { items, list } = oldListOf(round);
      expect(troublesOf(items, list)).toHaveLength(4);
      const right = items.map((item) => fittingSchedule(item) ?? undefined);
      const old = items.map(({ id }) => list.find((row) => row.id === id)?.schedule ?? undefined);
      right.forEach((_, i) => {
        if (right[i] === old[i]) return;
        const almost = right.map((schedule, j) => (j === i ? old[i] : schedule));
        expect(outcomeOf(items, listOf(items, almost)), `round ${round}, item ${i}`).not.toBeNull();
      });
    }
  });

  it("changes other rows on a second try", () => {
    const answer = (round: number) => oldListOf(round).items.slice(0, 4).map(fittingSchedule);
    for (const round of ROUNDS) {
      expect(answer(round + 1)).not.toEqual(answer(round));
      expect(oldListOf(round + 1).notes).not.toEqual(oldListOf(round).notes);
      // What one note says about a row, a note of the next round does not say again
      expect(oldListOf(round + 1).notes.some((note) => oldListOf(round).notes.includes(note))).toBe(false);
    }
  });

  it("names every row and every note only once", () => {
    for (const round of ROUNDS) {
      const { items, notes } = oldListOf(round);
      expect(new Set(items.map(({ id }) => id)).size).toBe(5);
      const told = items.filter(({ id }) =>
        notes.some((note) => note.toLowerCase().includes(nameOf(id).toLowerCase()))
      );
      expect(told).toHaveLength(4);
    }
  });
});

describe("the result card", () => {
  it("names the worst thing and counts the others", () => {
    const { items, list } = oldListOf(0);
    const outcome = outcomeOf(items, list);
    expect(outcome?.label).toBe("Dua tangki datang ke nagari yang sama.");
    expect(outcome?.why).toContain("Tahun itu ada tiga kejadian lagi.");
  });

  it("prefers the drought among things that are equally bad", () => {
    const desk = deskOf(0);
    expect(outcomeOf(desk, desk.map(({ id }) => ({ id, schedule: null })))?.label).toBe("1.000 orang tidak kebagian air.");
  });

  it("never says that something is wrong, and says the same as a sentence of the year", () => {
    for (const round of ROUNDS.slice(0, 7)) {
      const cases: [readonly Item[], Iterable<readonly (Schedule | null | undefined)[]>][] = [
        [deskOf(round), answers(deskOf(round), [null, undefined])],
        [pilesOf(round), answers(pilesOf(round), SCHEDULES)],
        [oldListOf(round).items, answers(oldListOf(round).items, everySchedule)],
      ];
      for (const [items, all] of cases) {
        for (const chosen of all) {
          const events = runYear(items, listOf(items, chosen));
          const outcome = yearOutcome(events);
          const words = [outcome?.label, outcome?.why, ...events.map(({ text }) => text)].join(" ");
          if (/salah|undefined|—|·/.test(words)) expect.fail(words);
          expect(outcome === null).toBe(events.every(({ trouble }) => !trouble));
          expect(events.map(({ month }) => month)).toEqual(events.map(({ month }) => month).sort((a, b) => a - b));
        }
      }
    }
  });
});

describe("the row of the own office", () => {
  it("goes well only when the schedule fits how the figures are made", () => {
    for (const { schedule: madeEvery } of DATA_SOURCE_OPTIONS) {
      for (const schedule of SCHEDULE_CHIPS) {
        const events = ownYear("Jumlah Siswa SD per Kecamatan", madeEvery, schedule);
        expect(events.every(({ text }) => !text.includes("undefined"))).toBe(true);
        expect(yearOutcome(events) === null, `${madeEvery} ${schedule}`).toBe(madeEvery === schedule);
      }
    }
  });

  it("tells an old figure from one that is sent too often", () => {
    const kind = (...args: Parameters<typeof ownYear>) => ownYear(...args).at(-1)?.trouble?.kind;
    expect(kind("Data", "Bulanan", "Tahunan")).toBe("stale");
    expect(kind("Data", "Bulanan", "Sesuai permintaan")).toBe("stale");
    expect(kind("Data", "Tahunan", "Bulanan")).toBe("ignored");
    expect(kind("Data", "Sesuai permintaan", "Harian")).toBe("ignored");
  });
});
