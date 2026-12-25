import { describe, expect, it } from "vitest";
import {
  NOTHING_JUDGED,
  NOTHING_PICKED,
  NOTHING_SORTED,
  VERDICTS,
  VERDICT_NAMES,
  contestCaseOf,
  contestMissed,
  contestResults,
  formCaseOf,
  newsCaseOf,
  newsResult,
  percentHappy,
  sortingResult,
  type Form,
  type Pile,
} from "./kelas-7-5";

/** More than one time around every list and every combination of them. */
const ROUNDS = Array.from({ length: 121 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

const FORM_ROUNDS = upTo(5);
const NEWS_ROUNDS = upTo(6);
const CONTEST_ROUNDS = upTo(4);

describe("ten forms from the counter", () => {
  const sort = (forms: readonly Form[], counted: (one: Form, at: number) => boolean): Pile[] =>
    forms.map((one, at) => (counted(one, at) ? "counted" : "aside"));
  const byRule = (round: number) => sort(formCaseOf(round).forms, ({ counts }) => counts);
  const EVERY_WAY = upTo(1024).map((i) => upTo(10).map((at): Pile => ((i >> at) & 1 ? "counted" : "aside")));

  it("starts with the case of the card: 40% by the rule, 50% of everybody, 100% without the complaints", () => {
    const current = formCaseOf(0);
    expect(current.rule).toBe("Yang dihitung: warga yang sudah dilayani.");
    expect(sortingResult(current, byRule(0))).toEqual({
      right: true,
      label: "Loket ketiga dibuka. Antreannya tinggal sedikit.",
      why: "2 dari 5 orang puas, jadi 40%. Aturannya sama untuk yang memuji dan yang mengeluh.",
      scene: { percent: 40, open: 3, queue: 3 },
    });
    const all = sortingResult(current, sort(current.forms, () => true));
    expect(all.why).toBe("Di papan tertulis 50% puas. Lima formulir di luar aturan ikut dihitung.");
    const praise = sortingResult(current, sort(current.forms, ({ happy }) => happy));
    expect(praise.label).toContain("Antreannya sampai ke jalan.");
    expect(praise.why).toBe(
      "Di papan tertulis 100% puas. Tiga keluhan yang masuk aturan disisihkan, dan tiga formulir di luar aturan ikut dihitung."
    );
    expect(current.forms.find(({ text }) => text.includes("anak saya, rajin"))).toMatchObject({ happy: true, counts: false });
  });

  it("gives three different figures by the rule, for everybody and without the complaints", () => {
    for (const round of ROUNDS) {
      const { forms } = formCaseOf(round);
      const figures = [forms.filter(({ counts }) => counts), forms, forms.filter(({ happy }) => happy)].map(percentHappy);
      expect(new Set(figures).size).toBe(3);
      expect(figures[2]).toBe(100);
    }
  });

  it("has ten forms, and on both sides of the rule both praise and complaints", () => {
    for (const round of FORM_ROUNDS) {
      const { forms } = formCaseOf(round);
      expect(forms).toHaveLength(NOTHING_SORTED.length);
      expect(new Set(forms.map(({ counts, happy }) => `${counts} ${happy}`)).size).toBe(4);
      expect(new Set(forms.map(({ text }) => text)).size).toBe(10);
    }
    expect(new Set(FORM_ROUNDS.map((round) => formCaseOf(round).rule)).size).toBe(5);
    // The rule is not always bad news
    expect(FORM_ROUNDS.some((round) => (percentHappy(formCaseOf(round).forms.filter(({ counts }) => counts)) ?? 0) > 50)).toBe(true);
  });

  it("passes in exactly 1 of 1024 ways", () => {
    for (const round of FORM_ROUNDS) {
      const passing = EVERY_WAY.filter((way) => sortingResult(formCaseOf(round), way).right);
      expect(passing).toEqual([byRule(round)]);
    }
  });

  it("fails for every careless way and for the answer of the round before", () => {
    for (const round of ROUNDS) {
      const current = formCaseOf(round);
      const ways = [
        sort(current.forms, () => true),
        sort(current.forms, () => false),
        sort(current.forms, ({ happy }) => happy),
        sort(current.forms, ({ happy }) => !happy),
        // The colleague is right about every form
        sort(current.forms, ({ note }) => note === undefined),
        sort(current.forms, ({ happy, note }) => happy || note === undefined),
        // The rule, but only for the complaints, or only for the praise
        sort(current.forms, ({ happy, counts }) => happy || counts),
        sort(current.forms, ({ happy, counts }) => happy && counts),
        sort(current.forms, ({ happy, counts }) => !happy || counts),
        byRule(round + 1),
        byRule(round + 4),
      ];
      for (const way of ways) expect(sortingResult(current, way).right).toBe(false);
    }
  });

  it("hangs notes on both sides of the rule, and on every complaint", () => {
    for (const round of FORM_ROUNDS) {
      const { forms } = formCaseOf(round);
      const noted = forms.filter(({ note }) => note);
      expect(noted.some(({ counts }) => counts) && noted.some(({ counts }) => !counts)).toBe(true);
      expect(noted.some(({ happy, counts }) => happy && !counts)).toBe(true);
      expect(forms.filter(({ happy, note }) => !happy && !note)).toEqual([]);
    }
  });

  it("says only what is true, for every way of sorting", () => {
    for (const round of FORM_ROUNDS) {
      const current = formCaseOf(round);
      const truth = percentHappy(current.forms.filter(({ counts }) => counts)) ?? 0;
      for (const way of EVERY_WAY) {
        const { right, label, why, scene } = sortingResult(current, way);
        const counted = current.forms.filter((_, at) => way[at] === "counted");
        const percent = percentHappy(counted);
        expect(scene.percent).toBe(percent);
        if (right) continue;
        const wrong = current.forms.filter(({ counts }, at) => counts !== (way[at] === "counted"));
        const kinds = [
          ["keluhan yang masuk aturan disisihkan", wrong.some(({ counts, happy }) => counts && !happy)],
          ["pujian yang masuk aturan disisihkan", wrong.some(({ counts, happy }) => counts && happy)],
          ["di luar aturan ikut dihitung", wrong.some(({ counts }) => !counts)],
        ] as const;
        for (const [text, holds] of kinds) expect(why.includes(text)).toBe(holds);
        expect(why).toMatch(/^[A-Z][^]*\.$/);
        expect(label.includes("kosong")).toBe(percent === null);
        if (percent === null) continue;
        expect(label.includes("kebetulan cocok")).toBe(percent === truth);
        expect(label.includes("lima loket")).toBe(percent < truth);
        expect(label.includes("ditutup") || label.includes("tidak ditambah")).toBe(percent > truth);
        expect(why.includes(`${percent}% puas`)).toBe(percent !== truth);
        expect(scene.open).toBe(label.includes("lima loket") ? 5 : label.includes("ditutup") ? 1 : label.includes("tidak ditambah") ? 2 : scene.open);
      }
    }
  });

  it("never lets a form say in the words of the rule whether it counts", () => {
    for (const round of FORM_ROUNDS) {
      for (const { text, note = "" } of formCaseOf(round).forms) expect(`${text} ${note}`).not.toMatch(/dilayani|dihitung|aturan/i);
    }
  });
});

describe("the news about a place", () => {
  const WAYS = upTo(27).map((i) => [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3]);
  const rightPicks = (round: number) => newsCaseOf(round).parts.map((options) => options.findIndex(({ off }) => off === undefined));

  it("starts with the case of the card", () => {
    const current = newsCaseOf(0);
    expect([current.last, current.now]).toEqual([200, 150]);
    expect(newsResult(current, rightPicks(0)).right).toBe(true);
    const pleasant = newsResult(current, [0, 0, 0]);
    expect(pleasant.label).toBe("50 balon tidak laku, dan tukang balonnya terangkat.");
    expect(pleasant.why).toBe("Ia membaca “Hampir 200 orang datang” dan “Tamannya tetap ramai” dan membawa 200 balon untuk 150 pengunjung.");
    expect(newsResult(current, [2, 1, 0]).label).toBe("Semua pedagang pulang. 150 pengunjung kehausan.");
  });

  it("passes in exactly 1 of 27 ways", () => {
    for (const round of ROUNDS) {
      const passing = WAYS.filter((way) => newsResult(newsCaseOf(round), way).right);
      expect(passing).toEqual([rightPicks(round)]);
    }
  });

  it("writes the figure and the direction as they are, up and down", () => {
    for (const round of NEWS_ROUNDS) {
      const { last, now, balloons, parts } = newsCaseOf(round);
      const [figure, direction] = rightPicks(round).map((at, part) => parts[part][at].text);
      expect(figure).toBe(`${now} orang datang.`);
      expect(direction).toBe(`${now > last ? "Naik" : "Turun"} ${Math.abs(now - last)} dari bulan lalu.`);
      expect(balloons).toBeGreaterThan(now);
      for (const options of parts.slice(0, 2)) expect(options.map(({ off }) => off ?? "").sort()).toEqual(["", "dark", "sunny"]);
    }
    const ups = NEWS_ROUNDS.filter((round) => newsCaseOf(round).now > newsCaseOf(round).last);
    expect(ups).toHaveLength(3);
  });

  it("has rounds without a known cause, and rounds in which leaving a known one out fails", () => {
    const UNKNOWN = "Sebabnya belum diketahui.";
    for (const round of NEWS_ROUNDS) {
      const current = newsCaseOf(round);
      const causes = current.parts[2];
      expect(causes[rightPicks(round)[2]].text === UNKNOWN).toBe(!current.causeIsKnown);
      const left = causes.findIndex(({ off }) => off === "hidden");
      expect(left >= 0).toBe(current.hidden !== undefined);
      if (left >= 0) expect(causes[left].text).toBe(UNKNOWN);
    }
    expect(NEWS_ROUNDS.filter((round) => !newsCaseOf(round).causeIsKnown)).toHaveLength(2);
    expect(NEWS_ROUNDS.filter((round) => newsCaseOf(round).hidden)).toHaveLength(2);
  });

  it("fails for everything pleasant, everything dark, the same place everywhere and the answer before", () => {
    for (const round of ROUNDS) {
      const current = newsCaseOf(round);
      const at = (part: number, lean: string) => current.parts[part].findIndex(({ off }) => off === lean);
      for (const cause of upTo(3)) {
        for (const lean of ["sunny", "dark"]) {
          expect(newsResult(current, [at(0, lean), at(1, lean), cause]).right).toBe(false);
        }
      }
      for (const place of upTo(3)) expect(newsResult(current, [place, place, place]).right).toBe(false);
      expect(newsResult(current, rightPicks(round + 1)).right).toBe(false);
      for (const length of [Math.max, Math.min]) {
        const byLength = current.parts.map((options) => {
          const sizes = options.map(({ text }) => text.length);
          return sizes.indexOf(length(...sizes));
        });
        expect(newsResult(current, byLength).right).toBe(false);
      }
    }
  });

  it("says only what is true, for all 27 ways", () => {
    for (const round of NEWS_ROUNDS) {
      const current = newsCaseOf(round);
      const texts = new Set<string>();
      for (const way of WAYS) {
        const { right, label, why, leans, guess } = newsResult(current, way);
        const chosen = way.map((at, part) => current.parts[part][at]);
        const said = `${label} ${why}`;
        texts.add(said);
        const sunny = chosen.slice(0, 2).filter(({ off }) => off === "sunny");
        const dark = chosen.slice(0, 2).filter(({ off }) => off === "dark");
        expect(leans.includes("sunny")).toBe(sunny.length > 0);
        expect(leans.includes("dark")).toBe(dark.length > 0);
        expect(said.includes("terangkat")).toBe(sunny.length > 0);
        expect(said.includes("kehausan")).toBe(dark.length > 0);
        // Only what the learner wrote is quoted
        expect([...said.matchAll(/“([^”]+)”/g)].map(([, text]) => `${text}.`)).toEqual([...sunny, ...dark].map(({ text }) => text));
        expect(guess).toBe(chosen[2].off ?? null);
        if (!right) expect(leans.length + (guess ? 1 : 0)).toBeGreaterThan(0);
        // Everybody can see how many came, never that the answer was something else
        if (!right && leans.length === 0) expect(said).not.toContain(chosen[2].text);
      }
      // Each combination of consequences has a text of its own
      expect(texts.size).toBe(27);
    }
    expect(NOTHING_PICKED).toHaveLength(3);
  });
});

describe("the longest fish", () => {
  const WAYS = upTo(81).map((i) => [27, 9, 3, 1].map((size) => VERDICTS[Math.floor(i / size) % 3]));
  const fits = (round: number) => contestCaseOf(round).map((one) => one.fits);

  it("starts with the four of the card", () => {
    expect(fits(0)).toEqual(["keep", "keep", "measure", "change"]);
    expect(contestCaseOf(0)[0].acts.change.text).toContain("50 cm");
    expect(contestMissed(contestResults(contestCaseOf(0), fits(0)))).toBeNull();
  });

  it("passes in exactly 1 of 81 ways", () => {
    for (const round of ROUNDS) {
      const passing = WAYS.filter((way) => contestMissed(contestResults(contestCaseOf(round), way)) === null);
      expect(passing).toEqual([fits(round)]);
    }
  });

  it("fails for refusing, granting or measuring everybody, and for the answers of another round", () => {
    for (const round of ROUNDS) {
      const people = contestCaseOf(round);
      const labels = VERDICTS.map((one) => contestMissed(contestResults(people, Array(4).fill(one))));
      expect(labels).not.toContain(null);
      expect(new Set(labels).size).toBe(3);
      for (const other of [1, 2, 3]) expect(contestMissed(contestResults(people, fits(round + other)))).not.toBeNull();
      expect(new Set(fits(round)).size).toBe(3);
    }
    for (const place of upTo(4)) {
      expect(new Set(CONTEST_ROUNDS.map((round) => fits(round)[place])).size).toBeGreaterThan(1);
    }
  });

  it("lets proof decide, not who somebody is: a child, a friend and a loud guest are on both sides", () => {
    const people = CONTEST_ROUNDS.flatMap((round) => contestCaseOf(round));
    const verdict = (who: string) => people.find((one) => one.who.startsWith(who))?.fits;
    expect([verdict("9 tahun"), verdict("6 tahun")]).toEqual(["measure", "keep"]);
    expect([verdict("tamu penting"), verdict("temanmu"), verdict("satu panitia")]).toEqual(["measure", "keep", "keep"]);
    // Who has a sheet, a photo or a video in hand is never refused
    for (const { says, fits: right } of people) expect(/lembar|foto|video|potongannya/.test(says)).toBe(right !== "keep");
  });

  it("shows what happened with every verdict, and the fitting one beside it", () => {
    for (const round of CONTEST_ROUNDS) {
      const people = contestCaseOf(round);
      expect(new Set(people.map(({ name }) => name)).size).toBe(4);
      expect(new Set(people.flatMap(({ acts }) => VERDICTS.map((one) => acts[one].text))).size).toBe(12);
      for (const way of WAYS) {
        const results = contestResults(people, way);
        results.forEach(({ right, act, yours, fits: fitting }, i) => {
          expect(act).toBe(people[i].acts[way[i]]);
          expect(yours).toBe(VERDICT_NAMES[way[i]]);
          expect(yours === fitting).toBe(right);
        });
        const missed = results.filter(({ right }) => !right).length;
        const label = contestMissed(results);
        if (missed > 0 && new Set(way).size > 1) expect(label?.split(" ")[0]).toBe(["", "Satu", "Dua", "Tiga", "Empat"][missed]);
      }
    }
    expect(NOTHING_JUDGED).toHaveLength(4);
  });
});

describe("the words", () => {
  it("do not use the official word before a result does, and never say that something is wrong", () => {
    const words = JSON.stringify([
      ...FORM_ROUNDS.map(formCaseOf),
      ...NEWS_ROUNDS.map(newsCaseOf),
      ...CONTEST_ROUNDS.map(contestCaseOf),
      ...FORM_ROUNDS.map((round) => sortingResult(formCaseOf(round), NOTHING_SORTED)),
      ...NEWS_ROUNDS.flatMap((round) => upTo(3).map((at) => newsResult(newsCaseOf(round), [at, at, at]))),
    ]);
    expect(words).not.toMatch(/objektiv|\bsalah\b|—|·/i);
  });
});
