import { describe, expect, it } from "vitest";
import { expectClearHint } from "./hint-rules";
import {
  JOB_NAMES,
  NO_WEEKS,
  ROUTES,
  ROUTE_NAMES,
  itemCaseOf,
  itemHint,
  itemResults,
  itemsOutcome,
  jobCaseOf,
  placeJob,
  planCaseOf,
  planHint,
  runOutcome,
  runWeeks,
  takeJob,
  visitResult,
  weeksHint,
  type Choice,
  type Item,
  type Job,
  type Plan,
  type Route,
  type Trouble,
} from "./kelas-8-1";

/** Around every list and once more, so that every case also follows the last one. */
const ROUNDS = Array.from({ length: 9 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
const words = (text: string) => new Set(text.toLowerCase().match(/[a-z]{4,}/g) ?? []);
const everyWay = <T,>(options: readonly T[], length: number): readonly (readonly T[])[] =>
  length === 0 ? [[]] : everyWay(options, length - 1).flatMap((way) => options.map((option) => [...way, option]));

describe("three plans beside five of other offices", () => {
  const ways = everyWay<Choice>(["alone", 0, 1, 2, 3, 4], 3);
  const result = (round: number, way: readonly Choice[]) => visitResult(planCaseOf(round), way);
  const passing = (round: number) => ways.filter((way) => result(round, way).kind === "together");
  const samePeople = (a: Plan, b: Plan) => a.who === b.who && a.where === b.where && a.when === b.when;

  it("starts with the case of the card: three teams at one door", () => {
    expect(result(0, ["alone", "alone", "alone"])).toMatchObject({
      kind: "twice",
      label: "Di pintu Mak Ijah, timmu disambut ayam.",
      why: "Tim pertama dapat pisang goreng, tim kedua teh manis. Timmu menanyakan hal yang sama dengan tim pertama, dan dijawab “terserah”. Senamnya dijadwalkan menurut jawaban itu, dan lapangannya kosong.",
    });
    expect(result(0, [0, "alone", "alone"])).toMatchObject({
      kind: "stray",
      why: "Yang ditanyai orang Pauh Duo, bukan orang Sangir. Jam itu lansia di Sangir masih di kebun.",
    });
    expect(passing(0)).toEqual([[2, "alone", "alone"]]);
  });

  it("passes in 1 of 216 ways, never the same as in the round before", () => {
    expect(ways).toHaveLength(216);
    for (const round of ROUNDS) {
      expect(passing(round)).toHaveLength(1);
      expect(passing(round + 1)).not.toEqual(passing(round));
      expect(passing(round)[0]).toContain("alone");
      expect(passing(round)[0].some((choice) => choice !== "alone")).toBe(true);
    }
  });

  it("has a twin with the same people, place and time, and another title", () => {
    for (const round of upTo(4)) {
      const { own, others } = planCaseOf(round);
      for (const plan of own) {
        if (plan.twin === null) continue;
        const twin = others[plan.twin];
        expect(samePeople(plan, twin)).toBe(true);
        expect([...words(twin.title)].filter((word) => words(plan.title).has(word))).toEqual([]);
        // A second team stands at the door when another office asks the same people something else
        const others2 = others.filter((other) => other !== twin && samePeople(plan, other));
        expect(others2).toHaveLength(plan.door!.gifts.length - 1);
      }
    }
  });

  it("has for every plan a title that looks like it and differs in one thing that counts", () => {
    const kinds = new Set<string>();
    for (const round of upTo(4)) {
      const { own, others } = planCaseOf(round);
      const byTitle = own.map((plan): Choice => {
        const alike = others.map(({ title }) => [...words(title)].filter((word) => words(plan.title).has(word)).length);
        return alike.indexOf(Math.max(...alike));
      });
      byTitle.forEach((choice, i) => {
        expect(choice).not.toBe(own[i].twin);
        const other = others[choice as number];
        const differs = (["who", "where", "when", "about"] as const).filter((fact) => other[fact] !== own[i][fact]);
        expect(differs).toHaveLength(1);
        kinds.add(differs[0]);
        if (differs[0] === "when") expect(Number(other.when.slice(-4))).toBeGreaterThan(Number(own[i].when.slice(-4)));
      });
      expect(result(round, byTitle).kind).toBe("stray");
      // Alone except for the plans that have a twin, and those by their title
      expect(result(round, own.map(({ twin }, i) => (twin === null ? "alone" : byTitle[i]))).kind).toBe("stray");
    }
    expect([...kinds].toSorted()).toEqual(["about", "when", "where", "who"]);
  });

  it("fails for the same button everywhere", () => {
    for (const round of ROUNDS) {
      for (const choice of ["alone", ...upTo(5)] as Choice[]) {
        expect(result(round, [choice, choice, choice]).kind).toBe(choice === "alone" ? "twice" : "stray");
      }
    }
  });

  it("tells one thing that is true, and never which plan would have been the same", () => {
    for (const round of upTo(4)) {
      const current = planCaseOf(round);
      for (const way of ways) {
        const { kind, plan, joined, label, why } = visitResult(current, way);
        if (kind === "together") continue;
        const choice = way[current.own.indexOf(plan)];
        expect(choice).not.toBe(plan.twin ?? "alone");
        expect(joined).toBe(choice === "alone" ? null : current.others[choice]);
        if (plan.twin !== null) {
          expect(`${label} ${why}`).not.toContain(current.others[plan.twin].office);
          expect(`${label} ${why}`).not.toContain(current.others[plan.twin].title);
        }
      }
    }
  });
});

describe("six jobs in six weeks", () => {
  const JOBS = Object.keys(JOB_NAMES) as Job[];
  const orders = (left: readonly Job[]): readonly (readonly Job[])[] =>
    left.length === 0 ? [[]] : left.flatMap((job) => orders(left.filter((one) => one !== job)).map((rest) => [job, ...rest]));
  const ALL = orders(JOBS);
  const troubleOf = (...jobs: readonly Job[]) => runWeeks(jobs);

  it("passes in 2 of 720 orders: only printing and training may change places", () => {
    expect(ALL).toHaveLength(720);
    expect(ALL.filter((jobs) => runWeeks(jobs).trouble === null)).toEqual([
      ["send", "fix", "print", "train", "ask", "hand"],
      ["send", "fix", "train", "print", "ask", "hand"],
    ]);
  });

  it("wraps peanuts in what was printed for the discount", () => {
    expect(troubleOf("print", "send", "fix", "train", "ask", "hand")).toEqual({ last: 2, trouble: "peanuts" });
    expect(troubleOf("send", "print", "fix", "train", "ask", "hand")).toEqual({ last: 2, trouble: "peanuts" });
  });

  it("brings the note of BPS too late when the plan is sent last", () => {
    expect(troubleOf("print", "train", "ask", "hand", "send", "fix")).toEqual({ last: 4, trouble: "late" });
  });

  it("stops where the trouble shows, and only when its text is true", () => {
    const seen = new Set<Trouble>();
    for (const jobs of ALL) {
      const { last, trouble } = runWeeks(jobs);
      if (!trouble) continue;
      seen.add(trouble);
      const did = new Set(jobs.slice(0, last));
      const facts: Readonly<Record<Trouble, boolean>> = {
        noNote: jobs[last] === "fix" && !did.has("send"),
        peanuts: jobs[last] === "fix" && did.has("send") && did.has("print"),
        oldScript: jobs[last] === "fix" && did.has("send") && did.has("train") && !did.has("print"),
        late: jobs[last] === "send" && did.has("ask") && did.has("print") && did.has("train"),
        unread: jobs[last] === "ask" && did.has("send") && !did.has("fix") && did.has("print") && did.has("train"),
        emptyHands: jobs[last] === "ask" && !did.has("print"),
        untrained: jobs[last] === "ask" && did.has("print") && !did.has("train"),
        emptyFolder: jobs[last] === "hand" && !did.has("ask"),
      };
      expect(facts[trouble]).toBe(true);
    }
    expect(seen.size).toBe(8);
  });

  it("fails for the cards from the desk in their order, forwards and backwards, in every round", () => {
    for (const round of ROUNDS) {
      const { desk, note } = jobCaseOf(round);
      expect(desk.toSorted()).toEqual(JOBS.toSorted());
      expect(runWeeks(desk).trouble).not.toBeNull();
      expect(runWeeks(desk.toReversed()).trouble).not.toBeNull();
      const next = jobCaseOf(round + 1);
      expect(next.desk).not.toEqual(desk);
      expect(next.note.number).not.toBe(note.number);
      expect(next.note.old).not.toBe(note.old);
    }
    expect(jobCaseOf(0).desk[0]).toBe("print");
  });

  it("says what happened, and nothing when all went well", () => {
    const { note } = jobCaseOf(0);
    expect(runOutcome({ last: 5, trouble: null }, note)).toBeNull();
    expect(runOutcome({ last: 2, trouble: "peanuts" }, note)?.label).toBe("300 kuesioner jadi bungkus kacang.");
    expect(runOutcome({ last: 3, trouble: "unread" }, note)?.label).toBe("“Sering itu seberapa?” kata warga.");
  });

  it("puts a job in a week, swaps two, and takes one back", () => {
    let weeks = placeJob(NO_WEEKS, "print", 0);
    weeks = placeJob(weeks, "send", 1);
    expect(placeJob(weeks, "send", 0)).toEqual(["send", "print", null, null, null, null]);
    expect(placeJob(weeks, "fix", 0)).toEqual(["fix", "send", null, null, null, null]); // print is back on the desk
    expect(placeJob(weeks, "print", 5)).toEqual([null, "send", null, null, null, "print"]);
    expect(placeJob(weeks, "print", 0)).toEqual(weeks);
    expect(takeJob(weeks, "print")).toEqual([null, "send", null, null, null, null]);
  });
});

describe("six plans on the desk", () => {
  const ways = everyWay(ROUTES, 6);
  const outcome = (round: number, way: readonly Route[]) => itemsOutcome(itemResults(itemCaseOf(round), way));
  const by = (round: number, choose: (item: Item) => Route) => outcome(round, itemCaseOf(round).map(choose));
  const called = (item: Item) => /^survei/i.test(item.name);

  it("passes in 1 of 729 ways, with other plans and another pattern than the round before", () => {
    expect(ways).toHaveLength(729);
    for (const round of upTo(3)) {
      const right = ways.filter((way) => outcome(round, way) === null);
      expect(right).toEqual([itemCaseOf(round).map(({ fits }) => fits)]);
      const next = itemCaseOf(round + 1);
      expect(next.map(({ fits }) => fits)).not.toEqual(right[0]);
      expect(next.filter(({ name }) => itemCaseOf(round).some((item) => item.name === name))).toEqual([]);
      expect(outcome(round + 1, right[0])).not.toBeNull();
    }
  });

  it("sends three plans to ROMANTIK, most of them not called survei, and has one called so that is none", () => {
    for (const round of upTo(3)) {
      const items = itemCaseOf(round);
      const sent = items.filter(({ fits }) => fits === "romantik");
      expect(sent).toHaveLength(3);
      expect(sent.filter(called).length).toBeLessThanOrEqual(1);
      expect(items.filter((item) => called(item) && item.fits === "direct")).toHaveLength(1);
      expect(items.some(({ fits }) => fits === "existing")).toBe(true);
    }
  });

  it("asks for ROMANTIK for a survey of the office for itself, not for a table made from reports", () => {
    const published = ({ text }: Item) => /terbit di|masuk buku|tampil di/.test(text);
    for (const round of upTo(3)) {
      const items = itemCaseOf(round);
      const own = items.filter((item) => item.fits === "romantik" && !published(item));
      expect(own).toHaveLength(1);
      expect(own[0].text).toMatch(/\d dari [\d.]+.*(cuma untuk|tidak diterbitkan)/);
      expect(items.filter(({ text }) => /^Susun tabel .* dari /.test(text)).map(({ fits }) => fits)).toEqual(["direct"]);
      // Who asks only whether the result gets published fails
      expect(by(round, (item) => (item.fits === "romantik" && !published(item) ? "direct" : item.fits))).not.toBeNull();
    }
  });

  it("fails for the same button everywhere and for the name", () => {
    for (const round of upTo(3)) {
      for (const route of ROUTES) expect(by(round, () => route)).not.toBeNull();
      for (const other of ["direct", "existing"] as const) {
        expect(by(round, (item) => (called(item) ? "romantik" : other))).not.toBeNull();
      }
    }
  });

  it("says what lies on the desk of BPS", () => {
    expect(by(0, () => "romantik")).toEqual({
      label: "Rancangan yang penting tertimbun di bawah survei lokasi panggung.",
      why: "Tiga dari enam rencana berakhir lain dari yang kamu mau.",
    });
    expect(by(0, (item) => (called(item) ? "romantik" : "direct"))?.label)
      .toBe("BPS menerima formulir survei lokasi panggung, tetapi tidak tahu soal angket online.");
    expect(by(0, ({ fits }) => (fits === "romantik" ? "direct" : fits))?.label).toBe("BPS tidak tahu apa-apa soal angket online.");
    expect(by(0, ({ fits }) => (fits === "existing" ? "romantik" : fits))?.label)
      .toBe("Petugas BPS membaca formulir pendataan penduduk sampai dua kali.");
    expect(by(0, ({ fits }) => (fits === "existing" ? "direct" : fits))?.label)
      .toBe("BPS dapat yang perlu, tetapi di kantormu ada yang kacau.");
  });

  it("draws for every wrong way what went wrong", () => {
    const [phone, stage, , people] = itemCaseOf(0);
    const mishap = (item: Item, yours: Route) => itemResults([item], [yours])[0].mishap;
    expect(ROUTES.map((route) => mishap(phone, route))).toEqual([null, "unannounced", "guessed"]);
    expect(ROUTES.map((route) => mishap(stage, route))).toEqual(["paperwork", null, "outdated"]);
    expect(ROUTES.map((route) => mishap(people, route))).toEqual(["paperwork", "counting", null]);
  });
});

describe("the hint about the own mistake", () => {
  const low = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

  it("plans: names the columns that differ from the own plan, and the office that fits, if there is one", () => {
    const heads = { "Siapa": "who", "Di mana": "where", "Kapan": "when", "Soal apa": "about" } as const;
    for (const round of upTo(4)) {
      const current = planCaseOf(round);
      for (const way of everyWay<Choice>(["alone", 0, 1, 2, 3, 4], 3)) {
        const { kind, plan, joined } = visitResult(current, way);
        const hint = planHint(current, way);
        expect(hint === null).toBe(kind === "together");
        if (!hint) continue;
        expectClearHint(hint, `${round}, ${way}`);
        expect(hint.explain).toContain(`ntuk ${low(plan.title)}`);
        const twin = plan.twin === null ? null : current.others[plan.twin];
        expect(hint.explain.includes("Tidak ada kantor lain")).toBe(!twin);
        if (twin) {
          for (const said of [twin.office, `“${twin.about}”`, `“${plan.about}”`]) expect(hint.explain).toContain(said);
          for (const key of ["who", "where", "when"] as const) expect(twin[key]).toBe(plan[key]);
        }
        if (!joined) {
          for (const said of [low(plan.who), plan.where, plan.when]) expect(hint.explain).toContain(said);
          continue;
        }
        expect(hint.explain).toContain(`bergabung dengan ${joined.office}, `);
        const first = hint.explain.split(". ")[0];
        for (const [head, key] of Object.entries(heads)) expect(first.includes(`“${head}”`)).toBe(joined[key] !== plan[key]);
      }
    }
  });

  it("weeks: names one pair in the wrong order, with its weeks, and never the whole order", () => {
    const jobs = Object.keys(JOB_NAMES) as Job[];
    const orders = everyWay(jobs, 6).filter((order) => new Set(order).size === 6);
    expect(orders).toHaveLength(720);
    for (const order of orders) {
      const hint = weeksHint(order);
      const { last, trouble } = runWeeks(order);
      expect(hint === null).toBe(trouble === null);
      if (!hint) continue;
      expectClearHint(hint, order.join());
      const [early, needed] = [...hint.explain.matchAll(/“(.+?)” (?:ada|baru) di minggu (\d)/g)]
        .map(([, name, week]) => ({ job: jobs.find((job) => JOB_NAMES[job] === name)!, week: Number(week) }));
      expect(order.indexOf(early.job) + 1).toBe(early.week);
      expect(order.indexOf(needed.job) + 1).toBe(needed.week);
      expect([early.week, needed.week]).toContain(last + 1); // where the weeks stopped
      expect(needed.week).toBeGreaterThan(early.week);
      // In every order that works the pair stands the other way around
      for (const right of orders.filter((one) => runWeeks(one).trouble === null)) {
        expect(right.indexOf(needed.job)).toBeLessThan(right.indexOf(early.job));
      }
      expect(jobs.filter((job) => hint.explain.includes(JOB_NAMES[job]))).toHaveLength(2);
    }
  });

  it("six plans: quotes the plan that the card names, and says why another way fits", () => {
    for (const round of upTo(3)) {
      const items = itemCaseOf(round);
      for (const way of everyWay(ROUTES, 6)) {
        const results = itemResults(items, way);
        const hint = itemHint(results);
        const outcome = itemsOutcome(results);
        expect(hint === null).toBe(outcome === null);
        if (!hint || !outcome) continue;
        expectClearHint(hint, `${round}, ${way}`);
        const at = items.findIndex(({ name }) => hint.explain.startsWith(`Soal ${low(name)}, `));
        const { name, text, fits } = items[at];
        expect(way[at]).not.toBe(fits);
        if (items.some((one) => outcome.label.includes(low(one.name)))) expect(outcome.label).toContain(low(name));
        expect(hint.explain).toContain(`memilih “${ROUTE_NAMES[way[at]]}”`);
        const [, quote] = hint.explain.match(/Isinya “(.+?)”/)!;
        expect(text.startsWith(`${quote}.`)).toBe(true);
        expect(hint.explain.includes("survei, dan BPS") || hint.explain.includes("jadi itu survei")).toBe(fits === "romantik");
        expect(hint.explain.includes("sudah pernah terbit")).toBe(fits === "existing");
      }
    }
  });
});
