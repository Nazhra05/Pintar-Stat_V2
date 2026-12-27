import { describe, expect, it } from "vitest";
import { DATAKU_SEEDS } from "./dataku-store";
import { expectClearHint } from "./hint-rules";
import {
  COUNTERS,
  COUNTER_NAMES,
  MAKERS,
  MAX_CHAIRS,
  NOBODY_PLACED,
  OFFICERS,
  PLACES,
  figureOutcome,
  figuresFor,
  firstFigures,
  makerHint,
  missedFigures,
  nextFigures,
  placeOfficer,
  reportHint,
  reportProblem,
  roomsCase,
  roomsHint,
  roomsProblem,
  visitorsOf,
  weekCase,
  weekHint,
  weekProblem,
  weekResult,
  type Figure,
  type Maker,
  type MakerPicks,
  type Placement,
} from "./kelas-0-4";
import { seededRandom } from "./practice-queue";

const ROUNDS = [0, 1, 2, 3];
const ALL_PLACEMENTS: readonly Placement[] = PLACES.flatMap((a) =>
  PLACES.flatMap((b) => PLACES.map((c) => [a, b, c]))
);

describe("three officers, two figures", () => {
  it("places an officer and takes the officer back", () => {
    const placed = placeOfficer(NOBODY_PLACED, 1, "houses");
    expect(placed).toEqual([null, "houses", null]);
    expect(placeOfficer(placed, 1, null)).toEqual(NOBODY_PLACED);
  });

  it("passes only with one officer at every counter: 6 of 64 placements", () => {
    for (const round of ROUNDS) {
      const passing = ALL_PLACEMENTS.filter((p) => weekProblem(weekCase(round), p) === null);
      expect(passing).toHaveLength(6);
      for (const p of passing) expect([...p].sort()).toEqual([...COUNTERS].sort());
    }
  });

  it("shows two figures and a closed counter when one officer goes round", () => {
    expect(weekProblem(weekCase(0), ["sangir", "sungai-pagu", "houses"])).toEqual({
      label: "Bupati memegang dua angka, 64 dan 70.",
      text: "Petugasmu mendapat 32 dari 50 orang, jadi 64 dari 100. Buku BPS menulis 70, dan bupati bertanya mana yang dipakai. Loket Pauh Duo tutup, 7 pencari kerja pulang tanpa tercatat.",
    });
    expect(weekResult(weekCase(0), ["sangir", "sungai-pagu", "houses"]).recorded).toBe(23);
    expect(weekProblem(weekCase(0), ["houses", "houses", "houses"])?.text).toContain("Ketiga loket tutup, 30 pencari");
  });

  it("tells the truth about every other placement", () => {
    for (const round of ROUNDS) {
      const week = weekCase(round);
      for (const placement of ALL_PLACEMENTS) {
        const problem = weekProblem(week, placement);
        if (!problem) continue;
        const said = `${problem.label} ${problem.text}`;
        const closed = COUNTERS.filter((c) => !placement.includes(c));
        const gone = closed.reduce((sum, c) => sum + week.seekers[c], 0);
        const total = COUNTERS.reduce((sum, c) => sum + week.seekers[c], 0);
        expect(said).toContain(`${gone} pencari kerja pulang tanpa tercatat`);
        const shut = said.match(/[Ll]oket [^,]*tutup/)?.[0] ?? "";
        if (closed.length < 3) {
          for (const c of COUNTERS) expect(shut.includes(COUNTER_NAMES[c])).toBe(closed.includes(c));
        }
        const walking = placement.filter((p) => p === "houses").length;
        expect(said.includes("dua angka")).toBe(walking > 0);
        if (walking > 0) {
          expect(said).toContain(`${week.foundPerOfficer * walking} dari ${50 * walking} orang`);
          expect(week.foundPerOfficer * 2).not.toBe(week.bpsRate);
        } else {
          const crowded = COUNTERS.find((c) => placement.filter((p) => p === c).length > 1)!;
          const many = placement.filter((p) => p === crowded).length === 3 ? "tiga" : "dua";
          expect(said).toContain(`loket ${COUNTER_NAMES[crowded]} dijaga ${many} petugas`);
          expect(said).toContain(`hanya ${total - gone} orang`);
        }
      }
    }
  });

  it("accepts only the figure of BPS and the sum of the counters", () => {
    const week = weekCase(0);
    expect(reportProblem(week, { rate: "70", registered: "30" })).toBeNull();
    expect(reportProblem(week, { rate: "64", registered: "30" })).toMatchObject({
      fields: ["rate"],
      label: "Bupati bertanya dari mana angka 64 itu.",
    });
    expect(reportProblem(week, { rate: "70", registered: "23" })).toMatchObject({
      fields: ["registered"],
      text: "Ketiga loket mencatat 14, 9, dan 7 orang, di kertas tertulis 23.",
    });
    expect(reportProblem(week, { rate: "30", registered: "70" })?.fields).toEqual(["rate", "registered"]);
  });

  it("does not accept the paper of one week in the next", () => {
    for (const round of ROUNDS) {
      const week = weekCase(round);
      const paper = {
        rate: String(week.bpsRate),
        registered: String(COUNTERS.reduce((sum, c) => sum + week.seekers[c], 0)),
      };
      expect(reportProblem(week, paper)).toBeNull();
      expect(reportProblem(weekCase(round + 1), paper)?.fields).toEqual(["rate", "registered"]);
    }
  });
});

describe("chairs for two rooms", () => {
  it("passes when each room uses the source made for it", () => {
    expect(visitorsOf(roomsCase(0))).toEqual({ a: 20, b: 8 });
    for (const round of ROUNDS) {
      const { a, b } = visitorsOf(roomsCase(round));
      expect(Number.isInteger(b)).toBe(true);
      expect(Math.max(a, b)).toBeLessThanOrEqual(MAX_CHAIRS);
      expect(roomsProblem(roomsCase(round), { a, b })).toBeNull();
      expect(roomsProblem(roomsCase(round + 1), { a, b })).not.toBeNull();
    }
  });

  it("leaves people standing or chairs empty when the sources are swapped", () => {
    expect(roomsProblem(roomsCase(0), { a: 10, b: 20 })).toEqual({
      label: "10 pemuda berdiri, 12 kursi kosong.",
      text: "Kursi ruang A cocok dengan lembar kampus. Kampus membuatnya untuk lulusannya, bukan untuk pemuda Pauh Duo. Kursi ruang B cocok dengan catatan loket. Catatan itu tentang pemuda Pauh Duo, bukan lulusan kampus.",
    });
    for (const round of ROUNDS) {
      const rooms = roomsCase(round);
      const right = visitorsOf(rooms);
      const campusForA = (rooms.youth * (10 - rooms.employedOfTen)) / 10;
      expect(roomsProblem(rooms, { ...right, a: campusForA })?.text).toContain("lembar kampus");
      expect(roomsProblem(rooms, { ...right, b: rooms.registered })?.text).toContain("catatan loket");
      expect(roomsProblem(rooms, { ...right, b: 10 - rooms.employedOfTen })?.text).toContain("setiap 10 lulusan");
      expect(roomsProblem(rooms, { ...right, b: (rooms.graduates * rooms.employedOfTen) / 10 })?.text).toContain(
        "sudah bekerja"
      );
    }
  });

  it("counts who stands and what stays empty for every number of chairs", () => {
    for (const round of ROUNDS) {
      const rooms = roomsCase(round);
      const came = visitorsOf(rooms);
      for (let a = 0; a <= MAX_CHAIRS; a++) {
        for (let b = 0; b <= MAX_CHAIRS; b++) {
          const problem = roomsProblem(rooms, { a, b });
          if (a === came.a && b === came.b) continue;
          const number = (words: string) => Number(problem?.label.match(new RegExp(`(\\d+) ${words}`))?.[1] ?? 0);
          expect(number("pemuda berdiri")).toBe(Math.max(0, came.a - a));
          expect(number("lulusan berdiri")).toBe(Math.max(0, came.b - b));
          expect(number("kursi kosong")).toBe(Math.max(0, a - came.a) + Math.max(0, b - came.b));
          // A room that went well is not blamed
          expect(problem?.text.includes("ruang A")).toBe(a !== came.a);
        }
      }
    }
  });
});

describe("figures for the regency profile", () => {
  const OFFICES = [...Object.values(DATAKU_SEEDS).map((seed) => seed.producer), "Dinas Perhubungan Kabupaten Solok Selatan"];
  const pickAll = (figures: readonly Figure[], pick: (figure: Figure) => Maker): MakerPicks =>
    Object.fromEntries(figures.map((figure) => [figure.id, pick(figure)]));
  const count = (figures: readonly Figure[], maker: Maker) => figures.filter((f) => f.maker === maker).length;

  it("always holds two figures of the agent's own office", () => {
    for (const office of OFFICES) {
      const seed = Object.values(DATAKU_SEEDS).find((s) => s.producer === office);
      const own = firstFigures(figuresFor(office), seededRandom(4)).filter((f) => f.maker === "own");
      expect(own).toHaveLength(2);
      expect(own.map((f) => f.text)).toContain("Jumlah pengaduan warga yang masuk ke kantormu");
      if (seed) expect(own.map((f) => f.text)).toContain(seed.name);
    }
  });

  it("changes how many figures belong to BPS and to others", () => {
    const pool = figuresFor(OFFICES[0]);
    const numbers = new Set<number>();
    for (let seed = 0; seed < 60; seed++) {
      const figures = firstFigures(pool, seededRandom(seed));
      expect(new Set(figures.map((f) => f.id)).size).toBe(6);
      expect(count(figures, "other")).toBe(4 - count(figures, "bps"));
      numbers.add(count(figures, "bps"));
    }
    expect([...numbers].sort()).toEqual([1, 2, 3]);
  });

  it("never finishes with the same answer on every row, and passes when each maker is right", () => {
    for (const office of [OFFICES[0], OFFICES.at(-1)!]) {
      const pool = figuresFor(office);
      for (const same of MAKERS) {
        const random = seededRandom(17);
        let figures = firstFigures(pool, random);
        let used: readonly string[] = [];
        for (let attempt = 0; attempt < 40; attempt++) {
          expect(missedFigures(figures, pickAll(figures, (f) => f.maker))).toEqual([]);
          const missed = missedFigures(figures, pickAll(figures, () => same));
          expect(missed.length).toBeGreaterThan(0);
          used = [...used, ...figures.map((f) => f.id)];
          figures = nextFigures(pool, figures, missed, used, random);
        }
      }
    }
  });

  it("brings a new figure for every miss and none of the try before", () => {
    for (const office of [OFFICES[0], OFFICES.at(-1)!]) {
      const pool = figuresFor(office);
      for (let seed = 0; seed < 80; seed++) {
        const random = seededRandom(seed);
        let figures = firstFigures(pool, random);
        let used: readonly string[] = [];
        for (let attempt = 0; attempt < 6; attempt++) {
          const picks = pickAll(figures, (f) => (random() < 0.3 ? f.maker : MAKERS[Math.floor(random() * 3)]));
          const missed = missedFigures(figures, picks);
          if (missed.length === 0) break;
          used = [...used, ...figures.map((f) => f.id)];
          const next = nextFigures(pool, figures, missed, used, random);
          expect(next.filter((f) => figures.includes(f))).toEqual([]);
          expect(next.length).toBeGreaterThanOrEqual(4);
          expect(next.length).toBeLessThanOrEqual(6);
          for (const maker of MAKERS) {
            expect(count(next, maker)).toBeGreaterThanOrEqual(Math.max(1, count(missed, maker)));
          }
          figures = next;
        }
      }
    }
  });

  it("gives every wrong maker a consequence of its own", () => {
    for (const figure of figuresFor(OFFICES[0])) {
      const outcomes = MAKERS.map((pick) => figureOutcome(figure, pick));
      expect(new Set(outcomes).size).toBe(3);
      for (const pick of MAKERS) {
        const wentWrong = /kosong|dua angka berbeda/.test(figureOutcome(figure, pick));
        expect(wentWrong).toBe(pick !== figure.maker);
      }
      expect(outcomes.join()).not.toContain("undefined");
    }
  });
});

describe("the hints about the own mistake", () => {
  const officersAt = (placement: Placement, place: string) => OFFICERS.filter((_, i) => placement[i] === place);

  it("names who went where, for every placement, and not where they belong", () => {
    for (const round of ROUNDS)
      for (const placement of ALL_PLACEMENTS) {
        const week = weekCase(round);
        if (!weekProblem(week, placement)) continue;
        const { explain, ask } = weekHint(week, placement);
        expectClearHint({ explain, ask }, `${round}: ${placement}`);
        const crowded = COUNTERS.find((counter) => officersAt(placement, counter).length > 1);
        const [, named] = /^(?:Kamu mengirim )?(.+?) (?:keliling|sama-sama)/.exec(explain)!;
        const walking = placement.includes("houses");
        expect(named.match(/[A-Z]\w+/g)).toEqual(officersAt(placement, walking ? "houses" : crowded!));
        const { closed } = weekResult(week, placement);
        const shut = explain.split(walking ? "Selama keliling" : "sedangkan")[1].split("kosong. ")[0];
        if (closed.length === COUNTERS.length) expect(shut).toContain("ketiga loketmu tutup");
        else for (const counter of COUNTERS) expect(shut.includes(COUNTER_NAMES[counter])).toBe(closed.includes(counter));
        expect(`${explain} ${ask}`).not.toMatch(/setiap loket|semua loket|tiap loket/);
      }
  });

  it("works on the paper without telling a figure that is still missing", () => {
    for (const round of ROUNDS) {
      const week = weekCase(round);
      const seekers = COUNTERS.map((counter) => week.seekers[counter]);
      const total = seekers.reduce((a, b) => a + b, 0);
      for (let rate = 0; rate <= 100; rate++)
        for (const registered of [0, ...seekers, ...seekers.map((one) => total - one), total, total + 1, week.bpsRate, 100]) {
          const report = { rate: String(rate), registered: String(registered) };
          const problem = reportProblem(week, report);
          if (!problem) continue;
          const { explain, ask } = reportHint(week, report);
          expectClearHint({ explain, ask }, `${round}: ${rate} and ${registered}`);
          expect(explain).toContain(`Kamu menulis ${problem.fields[0] === "rate" ? rate : registered} `);
          for (const figure of [week.bpsRate, total]) {
            if (rate !== figure && registered !== figure) {
              expect(`${explain} ${ask}`).not.toMatch(new RegExp(`\\b${figure}\\b`));
            }
          }
          const sum = /Loket (.+) bersama-sama mencatat (\d+) orang/.exec(explain);
          if (!sum) continue;
          const added = COUNTERS.filter((counter) => sum[1].includes(COUNTER_NAMES[counter]));
          expect(added.reduce((all, counter) => all + week.seekers[counter], 0)).toBe(Number(sum[2]));
          expect(added.every((counter) => !ask.includes(COUNTER_NAMES[counter]))).toBe(true);
          if (seekers.some((one) => total - one === registered)) expect(Number(sum[2])).toBe(registered);
        }
    }
  });

  it("works out one room to the chairs that were needed, for every wrong number", () => {
    for (const round of ROUNDS) {
      const rooms = roomsCase(round);
      const came = visitorsOf(rooms);
      for (let chairs = 1; chairs <= MAX_CHAIRS; chairs++) {
        for (const other of [1, came.b, MAX_CHAIRS]) {
          if (chairs === came.a) continue;
          const hint = roomsHint(rooms, { a: chairs, b: other });
          expectClearHint(hint, `${round}: A ${chairs}`);
          expect(hint.explain).toMatch(new RegExp(`^(Kursi|Di) ruang A.*\\b${chairs}\\b.*, jadi ${came.a} kursi\\.$`));
          expect(hint.explain).toContain(`${rooms.youth} pemuda`);
        }
        if (chairs === came.b) continue;
        const { explain, ask } = roomsHint(rooms, { a: came.a, b: chairs });
        expectClearHint({ explain, ask }, `${round}: B ${chairs}`);
        expect(explain).toMatch(new RegExp(`\\b${chairs}\\b.* ${came.b} (orang|kursi)\\.$`));
        expect(explain).toContain(String(rooms.graduates));
        expect(explain.includes("catatan loket")).toBe(/catatan loket/.test(roomsProblem(rooms, { a: came.a, b: chairs })!.text));
      }
    }
  });

  it("tells for every figure and wrong maker where the figure comes about", () => {
    const pools = [...Object.keys(DATAKU_SEEDS), ""].flatMap((sector) => figuresFor(sector));
    const everyOwn = Object.values(DATAKU_SEEDS).map(({ name }): Figure => ({ id: "o0", maker: "own", text: name }));
    for (const figure of [...pools, ...everyOwn])
      for (const pick of MAKERS.filter((maker) => maker !== figure.maker)) {
        const { explain, ask } = makerHint(figure, pick);
        expectClearHint({ explain, ask }, `${figure.text}, ${pick}`);
        const handed = { own: "kerjakan sendiri", bps: "serahkan ke BPS", other: "serahkan ke kampus atau organisasi" }[pick];
        expect(explain).toContain(`“${figure.text}” kamu ${handed}.`);
        const why = { own: "lahir dari pekerjaan kantormu sendiri", bps: "jadi BPS yang membuatnya", other: figure.madeBy ?? "" }[figure.maker];
        expect(explain.toLowerCase()).toContain(why.toLowerCase());
      }
  });
});
