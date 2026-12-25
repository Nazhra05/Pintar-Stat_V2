import { describe, expect, it } from "vitest";
import {
  NO_PINS,
  VERDICTS,
  fileCaseOf,
  fileResults,
  filesOutcome,
  guideCaseOf,
  guideOutcome,
  pinPhoto,
  sheetCaseOf,
  sheetOutcome,
  toggle,
  type Pins,
  type Verdict,
  type WifiPoint,
} from "./kelas-8-2";

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
/** More than once around every list, so that every case also follows the last one. */
const ROUNDS = upTo(13);

describe("a sheet with six wifi points, and the town as it is today", () => {
  /** Every way to mark six rows. */
  const ways = upTo(64).map((bits) => upTo(6).filter((at) => bits & (1 << at)));
  const passing = (round: number) => ways.filter((marked) => sheetOutcome(sheetCaseOf(round), marked) === null);
  /** The learner who holds every row against the place itself. */
  const compared = (points: readonly WifiPoint[]) =>
    upTo(6).filter((at) => {
      const { listed, today } = points[at];
      return listed.name !== today.name || listed.keeper !== today.keeper || listed.hours !== today.hours;
    });
  const looksOther = ({ listed, today }: WifiPoint) => listed.art !== today.art || listed.wall !== today.wall;

  it("starts with the case of the card", () => {
    const card = sheetCaseOf(0);
    expect(compared(card)).toEqual([1, 3, 5]);
    expect(card[1].listed.name).toBe("Warung Bu Ros");
    expect(card[1].today.name).toBe("Cuci Motor Bu Ros");
    expect(sheetOutcome(card, [])?.label).toBe("PR anak-anak basah kuyup.");
  });

  it("passes in 1 of 64 ways, the one that compares every row", () => {
    for (const round of ROUNDS) expect(passing(round)).toEqual([compared(sheetCaseOf(round))]);
  });

  it("asks for other rows than the round before, two to four of them", () => {
    const counts = new Set<number>();
    for (const round of ROUNDS) {
      const rows = compared(sheetCaseOf(round));
      counts.add(rows.length);
      expect(rows).not.toEqual(compared(sheetCaseOf(round + 1)));
      expect(sheetOutcome(sheetCaseOf(round + 1), rows)).not.toBeNull();
    }
    expect([...counts].toSorted()).toEqual([2, 3, 4]);
  });

  it("changes one thing per row, and in every round only paint on one of them", () => {
    for (const round of upTo(4)) {
      const points = sheetCaseOf(round);
      expect(points).toHaveLength(6);
      for (const { listed, today, trouble } of points) {
        const changed = (["name", "keeper", "hours"] as const).filter((what) => listed[what] !== today[what]);
        expect(changed).toHaveLength(trouble ? 1 : 0);
        // What has become something else keeps its keeper, so only looking at the place tells it
        if (listed.name !== today.name) expect(listed.art).not.toBe(today.art);
        else expect(listed.art).toBe(today.art);
      }
      expect(points.filter((point) => looksOther(point) && !point.trouble)).toHaveLength(1);
      expect(points.filter(({ listed, today }) => listed.name !== today.name)).toHaveLength(1);
      expect(points.some(({ listed, today }) => listed.keeper !== today.keeper)).toBe(true);
      expect(new Set(points.map(({ listed }) => listed.name)).size).toBe(6);
    }
  });

  it("fails for signing right away, for marking everything, and for judging by the looks", () => {
    for (const round of ROUNDS) {
      const points = sheetCaseOf(round);
      const homework = points.find(({ listed, today }) => listed.name !== today.name);
      expect(sheetOutcome(points, [])).toBe(homework?.trouble);
      expect(sheetOutcome(points, upTo(6))?.scene).toBe("roof");
      expect(sheetOutcome(points, upTo(6).filter((at) => looksOther(points[at])))).not.toBeNull();
      expect(sheetOutcome(points, upTo(6).filter((at) => points[at].trouble === homework?.trouble))).not.toBeNull();
    }
  });

  it("tells only what really follows from the marks", () => {
    for (const round of upTo(4)) {
      const points = sheetCaseOf(round);
      for (const marked of ways) {
        const outcome = sheetOutcome(points, marked);
        if (!outcome) continue;
        const at = points.findIndex(({ trouble }) => trouble === outcome);
        if (at >= 0) expect(marked).not.toContain(at);
        else if (outcome.scene === "roof") expect(marked).toHaveLength(6);
        else {
          expect(outcome.scene).toBe("technician");
          expect(marked.some((row) => !points[row].trouble && outcome.why.includes(points[row].listed.name))).toBe(true);
          expect(outcome.why.includes("catnya")).toBe(marked.some((row) => !points[row].trouble && looksOther(points[row]) && outcome.why.includes(points[row].listed.name)));
        }
      }
    }
  });

  it("takes a mark back", () => {
    expect(toggle(toggle([], 3), 3)).toEqual([]);
    expect(toggle([1], 3)).toEqual([1, 3]);
  });
});

describe("an old instruction and five photos of today", () => {
  const spots = [null, ...upTo(6)];
  /** Every photo on the desk or on one of the lines. */
  const ways: readonly Pins[] = spots.flatMap((a) =>
    spots.flatMap((b) => spots.flatMap((c) => spots.flatMap((d) => spots.map((e): Pins => [a, b, c, d, e]))))
  );
  const thoughtful = (round: number): Pins => {
    const { lines, photos } = guideCaseOf(round);
    return photos.map(({ art }) => {
      const line = lines.findIndex(({ against }) => against === art);
      return line < 0 ? null : line;
    });
  };

  it("starts with the case of the card", () => {
    const card = guideCaseOf(0);
    expect(card.lines.filter(({ trouble }) => trouble).map(({ text }) => text)).toEqual([
      "Rumah bisa dihubungi kalau punya telepon rumah.",
      "Kode nagari diambil dari daftar tahun 2009.",
      "Kirim hasilnya lewat faks kantor.",
    ]);
    expect(guideOutcome(card, NO_PINS)?.label).toBe("Kantor membeli gong untuk memanggil warga.");
  });

  it("passes in 1 of 16807 ways, the thoughtful one", () => {
    expect(ways).toHaveLength(16807);
    for (const round of upTo(3)) {
      const current = guideCaseOf(round);
      expect(ways.filter((pins) => guideOutcome(current, pins) === null)).toEqual([thoughtful(round)]);
    }
  });

  it("has three photos that contradict a line and two that contradict none", () => {
    for (const round of upTo(3)) {
      const { lines, photos } = guideCaseOf(round);
      expect(lines).toHaveLength(6);
      expect(photos).toHaveLength(5);
      expect(thoughtful(round).filter((line) => line !== null)).toHaveLength(3);
      expect(lines.filter(({ against }) => against)).toHaveLength(3);
      for (const { against, trouble } of lines) {
        expect(Boolean(against)).toBe(Boolean(trouble));
        if (against) expect(photos.map(({ art }) => art)).toContain(against);
      }
    }
  });

  it("does not pass with the answer of the round before", () => {
    for (const round of ROUNDS) {
      expect(guideOutcome(guideCaseOf(round + 1), thoughtful(round))).not.toBeNull();
      const linesOf = (at: number) => thoughtful(at).filter((line) => line !== null).toSorted();
      expect(linesOf(round)).not.toEqual(linesOf(round + 1));
    }
  });

  it("fails for nothing, everything on one line, and one photo per line from the top", () => {
    for (const round of ROUNDS) {
      const current = guideCaseOf(round);
      expect(guideOutcome(current, NO_PINS)).toBe(current.lines.find(({ trouble }) => trouble)?.trouble);
      for (const line of upTo(6)) expect(guideOutcome(current, NO_PINS.map(() => line))).not.toBeNull();
      expect(guideOutcome(current, upTo(5))).not.toBeNull();
      expect(guideOutcome(current, upTo(5).map((photo) => 5 - photo))).not.toBeNull();
    }
  });

  it("holds a meeting when a photo too many is stuck somewhere, and names that photo and that line", () => {
    for (const round of upTo(3)) {
      const current = guideCaseOf(round);
      const right = thoughtful(round);
      const idle = right.indexOf(null);
      for (const line of upTo(6)) {
        const outcome = guideOutcome(current, pinPhoto(right, idle, line));
        expect(outcome?.scene).toBe("meeting");
        expect(outcome?.why).toContain(current.photos[idle].caption);
        expect(outcome?.why).toContain(current.lines[line].text);
      }
    }
  });

  it("leaves a line in use when it carries another photo than the one that contradicts it", () => {
    const card = guideCaseOf(0);
    const swapped = thoughtful(0).map((line) => (line === 1 ? 5 : line === 5 ? 1 : line));
    expect(guideOutcome(card, swapped)).toBe(card.lines[1].trouble);
  });

  it("moves a photo to another line and takes it off again", () => {
    const once = pinPhoto(NO_PINS, 2, 4);
    expect(once).toEqual([null, null, 4, null, null]);
    expect(pinPhoto(once, 2, 1)).toEqual([null, null, 1, null, null]);
    expect(pinPhoto(once, 2, 4)).toEqual(NO_PINS);
  });
});

describe("four files, sent at once", () => {
  const ways = VERDICTS.flatMap((a) => VERDICTS.flatMap((b) => VERDICTS.flatMap((c) => VERDICTS.map((d): readonly Verdict[] => [a, b, c, d]))));
  const outcome = (round: number, way: readonly Verdict[]) => filesOutcome(fileResults(fileCaseOf(round), way));
  const truth = (round: number) => fileCaseOf(round).map((file) => file.truth);
  const kinds = (round: number) =>
    fileCaseOf(round).map(({ truth: verdict, before }) => (verdict !== "fits" ? verdict : before === undefined ? "old" : "dropped"));

  it("starts with the case of the card", () => {
    expect(fileCaseOf(0).map(({ name, count }) => `${name} ${count}`)).toEqual([
      "Air terjun 9", "Lapangan voli 6", "Tempat cetak foto 0", "Pengrajin gerabah 3",
    ]);
    expect(truth(0)).toEqual(["fits", "figure", "rule", "fits"]);
  });

  it("passes in 1 of 81 ways", () => {
    expect(ways).toHaveLength(81);
    for (const round of ROUNDS) expect(ways.filter((way) => outcome(round, way) === null)).toEqual([truth(round)]);
  });

  it("has all four kinds, each in another place in every round", () => {
    for (const round of upTo(3)) {
      expect(kinds(round).toSorted()).toEqual(["dropped", "figure", "old", "rule"]);
      kinds(round).forEach((kind, at) => {
        expect(kinds(round + 1)[at]).not.toBe(kind);
        expect(kinds(round + 2)[at]).not.toBe(kind);
      });
      expect(outcome(round + 1, truth(round))).not.toBeNull();
    }
  });

  it("fails for the same button everywhere, and for the old and the sunken ones as suspects", () => {
    for (const round of ROUNDS) {
      const files = fileCaseOf(round);
      for (const verdict of VERDICTS) expect(outcome(round, files.map(() => verdict))).not.toBeNull();
      const oldest = Math.min(...files.map(({ ruleYear }) => ruleYear));
      expect(files.find(({ ruleYear }) => ruleYear === oldest)?.truth).toBe("fits");
      for (const { before, count, truth: verdict } of files) {
        if (before === undefined) continue;
        expect(count).toBeLessThan(before / 2);
        expect(verdict).toBe("fits");
      }
      expect(outcome(round, files.map(({ ruleYear, before }) => (before ? "figure" : ruleYear === oldest ? "rule" : "fits")))).not.toBeNull();
    }
  });

  it("counts what went wrong, and says so when nothing was written down", () => {
    expect(outcome(0, ["fits", "fits", "fits", "fits"])).toBe("Keempat berkas kembali ke lemari apa adanya.");
    expect(outcome(0, ["figure", "figure", "rule", "figure"])).toBe("Dua berkas berakhir kacau.");
    expect(outcome(0, ["rule", "rule", "figure", "rule"])).toBe("Empat berkas berakhir kacau.");
    expect(fileResults(fileCaseOf(0), ["figure", "figure", "rule", "fits"]).map(({ right }) => right)).toEqual([false, true, true, true]);
  });
});

describe("what the learner reads", () => {
  it("has no dash, no dot between words, and never says that something is wrong", () => {
    const all = JSON.stringify([upTo(4).map(sheetCaseOf), upTo(3).map(guideCaseOf), upTo(3).map(fileCaseOf)]);
    expect(all).not.toMatch(/[\u2014\u2013\u00b7]|\bsalah\b|undefined/i);
  });
});
