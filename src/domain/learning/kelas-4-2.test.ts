import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import { DATA_SOURCE_OPTIONS, SCHEDULE_CHIPS } from "./dataku-choice";
import { MONTHS } from "../beranda/period";
import {
  SCHEDULES,
  deskHint,
  deskOf,
  figureOn,
  fittingSchedule,
  frontOf,
  listOutcome,
  marksOf,
  nameOf,
  oldListHint,
  oldListOf,
  openList,
  ownHint,
  ownFind,
  pileHint,
  pilesOf,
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
const outcomeOf = (items: readonly Item[], list: DataList) => listOutcome(openList(items, list));
const troublesOf = (items: readonly Item[], list: DataList): readonly Trouble[] =>
  openList(items, list).flatMap(({ trouble }) => trouble?.kind ?? []);
const everySchedule = [...SCHEDULES, undefined];

describe("the desk of October", () => {
  it("starts with the case of the card", () => {
    const desk = deskOf(0);
    expect(desk).toHaveLength(6);
    const all = openList(desk, listOf(desk, desk.map(() => null)));
    const people = all.find(({ about }) => about === "warga");
    expect(people).toMatchObject({ month: 7, after: "1.000 orang tidak kebagian air.", trouble: { kind: "double" } });
    expect(people?.listed).toEqual([
      { text: "10.000 orang", from: "dari Dukcapil" },
      { text: "9.000 orang", from: "dari salinanmu" },
    ]);
    const withoutWells = openList(desk, [{ id: "pipa", schedule: null }, { id: "saluran", schedule: null }]);
    expect(withoutWells.find(({ about }) => about === "sumur")).toMatchObject({
      month: 7,
      listed: [],
      atDesk: { text: "7 sumur", from: "Agustus" },
      after: "Satu nagari menunggu air 9 hari.",
      trouble: { kind: "missing" },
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
      const need = openList(desk, []).filter(({ month }) => MONTHS[month] === "Agustus");
      expect(need.some(({ who }) => who === "BPBD")).toBe(true);
    }
  });
});

describe("the piles of forms", () => {
  it("starts with the rhythm of the card", () => {
    const piles = pilesOf(0);
    expect(piles.map(fittingSchedule)).toEqual(["Bulanan", "Triwulanan", "Tahunan"]);
    expect(piles[1].forms.map((month) => MONTHS[month])).toEqual(["Maret", "Juni", "September", "Desember"]);
    const yearly = openList(piles, listOf(piles, ["Tahunan", "Tahunan", "Tahunan"]));
    expect(yearly.find(({ about }) => about === "sumur")).toMatchObject({
      listed: [{ text: "23 sumur", from: "Desember tahun lalu" }],
      atDesk: { text: "7 sumur", from: "Agustus" },
    });
    const monthly = openList(piles, listOf(piles, ["Bulanan", "Bulanan", "Bulanan"]));
    const pipes = monthly.find(({ about }) => about === "pipa");
    expect(pipes?.sendings).toEqual({ sent: 12, fresh: 1 });
    expect(pipes?.trouble?.why).toContain("Dari 12 kiriman setahun, 11 berisi");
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

describe("what stands in a row", () => {
  const amount = (text: string) => Number(text.split(" ")[0].replace(".", ""));
  /** Every item of screen 2 and 3 with every schedule. */
  const rows = ROUNDS.slice(0, 7).flatMap((round) =>
    [pilesOf(round), oldListOf(round).items].flatMap((items) =>
      items.flatMap((item) => SCHEDULES.map((schedule) => ({ item, find: openList([item], [{ id: item.id, schedule }])[0] })))
    )
  );

  it("is really older than the figure on the desk, with another figure", () => {
    const stale = rows.filter(({ find }) => find.trouble?.kind === "stale");
    expect(stale.length).toBeGreaterThan(40);
    for (const { item, find } of stale) {
      const [old] = find.listed;
      expect(find.listed).toHaveLength(1);
      expect(find.trouble?.why).toContain(old.text === "belum ada angka" ? "belum ada angka" : `masih angka ${old.from}.`);
      const newest = MONTHS.indexOf(find.atDesk!.from);
      expect(item.forms).toContain(newest);
      expect(newest).toBeLessThanOrEqual(find.month);
      if (old.text === "belum ada angka") {
        expect(item.isNew).toBe(true);
        expect(MONTHS.indexOf(old.from.replace("menunggu ", ""))).toBeGreaterThan(find.month);
        continue;
      }
      expect(amount(old.text), old.text).not.toBe(amount(find.atDesk!.text));
      if (old.from.endsWith(" tahun lalu")) expect(item.isNew).not.toBe(true);
      else expect(MONTHS.indexOf(old.from)).toBeLessThan(newest);
      // Fewer wells than on the list: some are dry. More houses with a pipe, more nagari that had their turn
      if (item.id === "sumur" || item.id === "mataAir") expect(amount(old.text)).toBeGreaterThan(amount(find.atDesk!.text));
      if (item.id === "pipa" || item.id === "tangki") expect(amount(old.text)).toBeLessThan(amount(find.atDesk!.text));
    }
  });

  it("shows without a sentence what went wrong", () => {
    for (const { find } of rows) {
      const { listed, atDesk, sendings, trouble } = find;
      if (!trouble) expect([listed.length, atDesk, sendings]).toEqual([1, undefined, undefined]);
      if (trouble?.kind === "double") expect(new Set(listed.map(({ text }) => text)).size).toBe(2);
      if (trouble?.kind === "ended") expect(listed).toEqual([]);
      if (trouble?.kind === "ignored") {
        expect(sendings!.sent % sendings!.fresh).toBe(0);
        expect(sendings!.sent).toBeGreaterThan(sendings!.fresh);
      }
      expect(find.after.split(" ").length, find.after).toBeLessThanOrEqual(9);
    }
  });

  it("has the 50 houses of the label between the two figures", () => {
    const pipes = rows.find(({ item, find }) => item.id === "pipa" && find.trouble?.kind === "double")!.find;
    expect(amount(pipes.listed[1].text) - amount(pipes.listed[0].text)).toBe(50);
    expect(pipes.after).toBe("Air bersih dikirim ke 50 rumah yang sudah punya.");
  });

  it("keeps the order of the list, and puts what is missing at the end", () => {
    const { items, list } = oldListOf(0);
    const turned = [...list].reverse();
    expect(openList(items, turned).map(({ about }) => about)).toEqual([...turned.map(({ id }) => id), "tangki"]);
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
    expect(openList(items, list).map(({ after }) => after)).toContain("Dua tangki datang ke nagari yang sama.");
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

  it("marks what went wrong until the learner changes that row, and never says whether the change fits", () => {
    for (const round of ROUNDS.slice(0, 7)) {
      const { items, list: sent } = oldListOf(round);
      const finds = openList(items, sent);
      const wrong = finds.filter(({ trouble }) => trouble);
      expect(marksOf(items, sent, sent)).toEqual(new Map(wrong.map(({ about, after }) => [about, after])));
      for (const { about } of wrong) {
        const item = items.find(({ id }) => id === about)!;
        for (const schedule of everySchedule) {
          const others = sent.filter(({ id }) => id !== item.id);
          const list = schedule === undefined ? others : [...others, { id: item.id, schedule }];
          const untouched = sent.find(({ id }) => id === item.id)?.schedule === schedule;
          expect(marksOf(items, sent, list).has(item.id), `${item.id} ${schedule}`).toBe(untouched);
          expect(marksOf(items, sent, list).size).toBe(untouched ? 4 : 3);
        }
      }
    }
  });

  it("changes other rows when the Langkah is repeated", () => {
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
    expect(outcome?.why).toContain("Ada tiga baris lagi yang ditandai.");
  });

  it("prefers the drought among things that are equally bad", () => {
    const desk = deskOf(0);
    expect(outcomeOf(desk, desk.map(({ id }) => ({ id, schedule: null })))?.label).toBe("1.000 orang tidak kebagian air.");
  });

  it("never says that something is wrong, and is about a row of the list", () => {
    for (const round of ROUNDS.slice(0, 7)) {
      const cases: [readonly Item[], Iterable<readonly (Schedule | null | undefined)[]>][] = [
        [deskOf(round), answers(deskOf(round), [null, undefined])],
        [pilesOf(round), answers(pilesOf(round), SCHEDULES)],
        [oldListOf(round).items, answers(oldListOf(round).items, everySchedule)],
      ];
      for (const [items, all] of cases) {
        for (const chosen of all) {
          const finds = openList(items, listOf(items, chosen));
          const outcome = listOutcome(finds);
          const words = [outcome?.label, outcome?.why, ...finds.flatMap(({ listed, atDesk, after }) => [after, atDesk?.text, atDesk?.from, ...listed.flatMap(({ text, from }) => [text, from])].filter(Boolean))].join(" ");
          if (/salah|undefined|—|·/.test(words)) expect.fail(words);
          expect(outcome === null).toBe(finds.every(({ trouble }) => !trouble));
          if (outcome) expect(finds.find(({ about }) => about === outcome.about)?.after).toBe(outcome.label);
        }
      }
    }
  });
});

describe("the row of the own office", () => {
  it("goes well only when the schedule fits how the figures are made", () => {
    for (const { schedule: madeEvery } of DATA_SOURCE_OPTIONS) {
      for (const schedule of SCHEDULE_CHIPS) {
        const find = ownFind(madeEvery, schedule);
        expect(listOutcome([find]) === null, `${madeEvery} ${schedule}`).toBe(madeEvery === schedule);
      }
    }
  });

  it("tells an old figure from one that is sent too often", () => {
    const kind = (...args: Parameters<typeof ownFind>) => ownFind(...args).trouble?.kind;
    expect(kind("Bulanan", "Tahunan")).toBe("stale");
    expect(kind("Bulanan", "Sesuai permintaan")).toBe("stale");
    expect(kind("Tahunan", "Bulanan")).toBe("ignored");
    expect(kind("Sesuai permintaan", "Harian")).toBe("ignored");
  });
});

describe("the hints", () => {
  /** What the result card is about. */
  const worst = (items: readonly Item[], list: DataList) => {
    const about = outcomeOf(items, list)?.about;
    return items.find(({ id }) => id === about);
  };

  it("desk: the file of the result card, and what is written on it", () => {
    const seen = new Set<string>();
    for (const round of ROUNDS.slice(0, 6)) {
      const desk = deskOf(round);
      for (const chosen of answers(desk, [null, undefined])) {
        const list = listOf(desk, chosen);
        const item = worst(desk, list);
        if (!item || list.length === 0) continue;
        const { explain, ask } = deskHint(desk, list);
        expectClearHint({ explain, ask }, `round ${round}, ${list.map(({ id }) => id).join()}`);
        const listed = list.some(({ id }) => id === item.id);
        expect(explain).toContain(`Berkas “${nameOf(item.id)}” kamu ${listed ? "taruh di daftar" : "tinggalkan di meja"}.`);
        expect(explain).toContain(`Di berkasnya tertulis “${frontOf(item.id)}”`);
        expect(explain.includes("kantor itu juga membuat daftar sendiri")).toBe(frontOf(item.id).startsWith("salinan dari"));
        seen.add(explain);
      }
    }
    expect(seen.size).toBeGreaterThan(10);
  });

  it("piles: the forms, the schedule that follows from them, and the chosen one", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      const piles = pilesOf(round);
      for (const chosen of answers(piles, SCHEDULES)) {
        const list = listOf(piles, chosen);
        const item = worst(piles, list);
        if (!item?.forms) continue;
        const { explain, ask } = pileHint(piles, list);
        expectClearHint({ explain, ask }, `round ${round}, ${chosen.join()}`);
        expect(explain).toContain(`“${nameOf(item.id)}” berisi ${item.forms.length} formulir`);
        if (item.forms.length < 12) for (const month of item.forms) expect(explain).toContain(MONTHS[month]);
        expect(explain).toContain(`jadwalnya ${fittingSchedule(item)}. Kamu memilih ${list.find(({ id }) => id === item.id)?.schedule},`);
      }
    }
  });

  it("last year's list: the note about the row, or that there is none", () => {
    for (const round of ROUNDS.slice(0, 7)) {
      const old = oldListOf(round);
      for (const chosen of answers(old.items, everySchedule)) {
        const list = listOf(old.items, chosen);
        const item = worst(old.items, list);
        if (!item || list.length === 0) continue;
        const { explain, ask } = oldListHint(old, list);
        const where = `round ${round}, ${chosen.join()}`;
        expectClearHint({ explain, ask }, where);
        const name = nameOf(item.id);
        const quoted = /“(.+?)”/.exec(explain)?.[1];
        const last = old.list.find(({ id }) => id === item.id);
        // Only the row that stayed the same is in no note
        if (last && last.schedule === fittingSchedule(item)) expect(quoted, where).toBe(name);
        else {
          expect(old.notes, where).toContain(`${quoted}.`);
          expect(quoted?.toLowerCase(), where).toContain(name.toLowerCase());
        }
        const fitting = fittingSchedule(item);
        const row = list.find(({ id }) => id === item.id);
        expect(explain, where).toContain(fitting ? `perlu ada, dengan jadwal ${fitting},` : "tidak perlu ada lagi,");
        let yours = "tidak ada.";
        if (row) yours = fitting ? `jadwalnya ${row.schedule}.` : "masih ada.";
        expect(explain.endsWith(`sedangkan di daftarmu ${yours}`), where).toBe(true);
      }
    }
  });

  it("own data: both answers, and not which one to change", () => {
    for (const { schedule: made, label } of DATA_SOURCE_OPTIONS) {
      for (const schedule of SCHEDULE_CHIPS.filter((chip) => chip !== made)) {
        const { explain, ask } = ownHint(made, schedule);
        expectClearHint({ explain, ask }, `${made}, ${schedule}`);
        expect(explain).toContain(`“${label}”, tetapi jadwalnya kamu isi ${schedule}.`);
        expect(`${explain} ${ask}`).not.toContain(made); // the schedule that would fit
      }
    }
  });
});
