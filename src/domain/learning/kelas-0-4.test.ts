import { describe, expect, it } from "vitest";
import { captionOf } from "./caption";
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
  REPORT_STORY,
  chairsHint,
  chairsProblem,
  comingTo,
  figuresFor,
  firstFigure,
  kindOf,
  makerHint,
  placeOfficer,
  profileStory,
  reportHint,
  reportProblem,
  roomStory,
  roomsCase,
  weekCase,
  weekComplaints,
  weekHint,
  weekResult,
  weekStory,
  wrongMakerReply,
  type Figure,
  type Guests,
  type Placement,
} from "./kelas-0-4";

const ROUNDS = [0, 1, 2, 3];
const ALL_PLACEMENTS: readonly Placement[] = PLACES.flatMap((a) =>
  PLACES.flatMap((b) => PLACES.map((c) => [a, b, c]))
);

const GUESTS: readonly Guests[] = ["youth", "graduates"];
const OFFICES = [...Object.values(DATAKU_SEEDS).map((seed) => seed.producer), "Dinas Perhubungan Kabupaten Solok Selatan"];

it("tells every beat within ten seconds", () => {
  const beats = [
    ...weekStory(0), ...weekStory(1), REPORT_STORY,
    ...[0, 1].flatMap((round) => GUESTS.flatMap((guests) => roomStory(roomsCase(round), guests, round))),
    ...OFFICES.flatMap((office) => profileStory(office, false)), ...profileStory(OFFICES[0], true),
  ];
  for (const beat of beats) expect(captionOf(beat).reduce((ms, word) => ms + word.pause, 0), beat).toBeLessThan(10_000);
});

describe("three officers, two figures", () => {
  it("places an officer and takes the officer back", () => {
    const placed = placeOfficer(NOBODY_PLACED, 1, "houses");
    expect(placed).toEqual([null, "houses", null]);
    expect(placeOfficer(placed, 1, null)).toEqual(NOBODY_PLACED);
  });

  it("passes only with one officer at every counter: 6 of 64 placements", () => {
    for (const round of ROUNDS) {
      const passing = ALL_PLACEMENTS.filter((p) => weekComplaints(weekCase(round), p).length === 0);
      expect(passing).toHaveLength(6);
      for (const p of passing) expect([...p].sort()).toEqual([...COUNTERS].sort());
    }
  });

  it("lets the regent speak about two figures, then somebody who found a closed counter", () => {
    expect(weekComplaints(weekCase(0), ["sangir", "sungai-pagu", "houses"])).toEqual([
      { title: "Bupati memegang dua angka.", text: "Petugasmu mendapat 64 dari 100 warga, buku BPS menulis 70. Angka mana yang harus saya pakai?", by: "bupati" },
      { title: "7 pencari kerja tidak tercatat.", text: "Saya datang ke loket Pauh Duo, tetapi tidak ada petugas. Saya pulang tanpa mendaftar.", by: "seeker" },
    ]);
  });

  it("tells the truth about every other placement", () => {
    for (const round of ROUNDS) {
      const week = weekCase(round);
      expect(week.ownRate).not.toBe(week.bpsRate);
      for (const placement of ALL_PLACEMENTS) {
        const closed = COUNTERS.filter((c) => !placement.includes(c));
        if (closed.length === 0) continue;
        const said = weekComplaints(week, placement);
        expect(said.map(({ by }) => by)).toEqual(placement.includes("houses") ? ["bupati", "seeker"] : ["seeker"]);
        const seeker = said.at(-1)!;
        expect(seeker.title).toBe(`${closed.reduce((sum, c) => sum + week.seekers[c], 0)} pencari kerja tidak tercatat.`);
        expect(closed.some((c) => seeker.text.includes(COUNTER_NAMES[c]))).toBe(true);
      }
    }
  });

  it("accepts only the figure of BPS and the sum of the counters", () => {
    const week = weekCase(0);
    expect(reportProblem(week, { rate: "70", registered: "30" })).toBeNull();
    expect(reportProblem(week, { rate: "64", registered: "23" })).toBe("Dari mana angka 64 ini? Di buku BPS tertulis angka lain.");
    expect(reportProblem(week, { rate: "70", registered: "23" })).toBe(
      "Ketiga loket mencatat 14, 9, dan 7 orang. Kenapa di kertas ini tertulis 23?"
    );
    expect(reportProblem(week, { rate: "30", registered: "70" })).not.toBeNull();
  });

  it("does not accept the paper of one week in the next", () => {
    for (const round of ROUNDS) {
      const week = weekCase(round);
      const paper = {
        rate: String(week.bpsRate),
        registered: String(COUNTERS.reduce((sum, c) => sum + week.seekers[c], 0)),
      };
      expect(reportProblem(week, paper)).toBeNull();
      expect(reportProblem(weekCase(round + 1), paper)).not.toBeNull();
      expect(reportProblem(weekCase(round + 1), { ...paper, rate: String(weekCase(round + 1).bpsRate) })).not.toBeNull();
    }
  });
});

describe("chairs for one room after the other", () => {
  it("passes only with a chair for everybody who comes, whoever is invited", () => {
    expect(GUESTS.map((guests) => comingTo(roomsCase(0), guests))).toEqual([20, 8]);
    for (const round of ROUNDS)
      for (const guests of GUESTS) {
        const passing = Array.from({ length: MAX_CHAIRS + 1 }, (_, chairs) => chairs).filter((chairs) => !chairsProblem(roomsCase(round), guests, chairs));
        expect(passing).toEqual([comingTo(roomsCase(round), guests)]);
        expect(chairsProblem(roomsCase(round + 1), guests, passing[0])).not.toBeNull();
      }
  });

  it("does not pass with the source that was made for the other room", () => {
    for (const round of ROUNDS) {
      const rooms = roomsCase(round);
      for (const share of [rooms.employedOfTen, 10 - rooms.employedOfTen]) {
        expect(chairsProblem(rooms, "youth", (rooms.youth * share) / 10)).not.toBeNull();
      }
      for (const chairs of [rooms.registered, (rooms.graduates * rooms.employedOfTen) / 10, 10 - rooms.employedOfTen]) {
        expect(chairsProblem(rooms, "graduates", chairs)).not.toBeNull();
      }
    }
  });

  it("lets a guest without a chair speak, or the one who carried too many", () => {
    expect(chairsProblem(roomsCase(0), "youth", 10)).toMatchObject({ title: "10 pemuda tidak mendapat kursi.", by: "guest" });
    expect(chairsProblem(roomsCase(0), "graduates", 20)).toEqual({
      title: "12 kursi kosong.",
      text: "Saya mengangkat 20 kursi ke sini. Yang datang hanya 8 lulusan.",
      by: "porter",
    });
  });
});

describe("figures for the regency profile", () => {
  it("asks for the best known data of the own office first", () => {
    for (const office of OFFICES) {
      const seed = Object.values(DATAKU_SEEDS).find((s) => s.producer === office);
      const [first] = figuresFor(office).filter(({ answer }) => answer === "own");
      expect(first.text).toBe(seed?.name ?? "Jumlah pengaduan warga yang masuk ke kantormu");
    }
  });

  it("needs two figures of the own office, and never two of the same maker after each other", () => {
    const { left } = firstFigure(figuresFor(OFFICES[0]));
    expect([...left].sort()).toEqual(["bps", "other", "own", "own"]);
    left.slice(1).forEach((maker, i) => expect(maker).not.toBe(left[i]));
  });

  it("gives every wrong maker an answer of its own, said by who was asked", () => {
    for (const figure of figuresFor(OFFICES[0])) {
      const replies = MAKERS.filter((pick) => pick !== figure.answer).map((pick) => ({ pick, ...wrongMakerReply(figure, pick) }));
      expect(new Set(replies.map(({ text }) => text)).size).toBe(2);
      for (const { pick, by, text } of replies) {
        expect(by).toBe(figure.answer === "bps" && pick === "own" ? "bupati" : pick);
        expect(text).not.toMatch(/undefined|statistik/i);
      }
      expect(kindOf(figure)).not.toContain("undefined");
    }
  });
});

describe("the hints about the own mistake", () => {
  const officersAt = (placement: Placement, place: string) => OFFICERS.filter((_, i) => placement[i] === place);

  it("names who went where, for every placement, and not where they belong", () => {
    for (const round of ROUNDS)
      for (const placement of ALL_PLACEMENTS) {
        const week = weekCase(round);
        if (weekComplaints(week, placement).length === 0) continue;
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
          if (!reportProblem(week, report)) continue;
          const { explain, ask } = reportHint(week, report);
          expectClearHint({ explain, ask }, `${round}: ${rate} and ${registered}`);
          expect(explain).toContain(`Kamu menulis ${rate === week.bpsRate ? registered : rate} `);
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

  it("works out the chairs that were needed, for every wrong number", () => {
    for (const round of ROUNDS)
      for (const guests of GUESTS) {
        const rooms = roomsCase(round);
        const came = comingTo(rooms, guests);
        for (let chairs = 1; chairs <= MAX_CHAIRS; chairs++) {
          if (chairs === came) continue;
          const { explain, ask } = chairsHint(rooms, guests, chairs);
          expectClearHint({ explain, ask }, `${round}: ${guests} ${chairs}`);
          expect(explain).toMatch(new RegExp(`\\b${chairs}\\b.* ${came} (orang|kursi)\\.$`));
          expect(explain).toContain(String(rooms[guests]));
          if (guests === "graduates") {
            const fromCounter = [rooms.registered, (rooms.graduates * rooms.registered) / rooms.youth].includes(chairs);
            expect(explain.includes("catatan loket")).toBe(fromCounter);
          }
        }
      }
  });

  it("tells for every figure and wrong maker where the figure comes about", () => {
    const pools = [...Object.keys(DATAKU_SEEDS), ""].flatMap((sector) => figuresFor(sector));
    const everyOwn = Object.values(DATAKU_SEEDS).map(({ name }): Figure => ({ id: "o0", answer: "own", text: name }));
    for (const figure of [...pools, ...everyOwn])
      for (const pick of MAKERS.filter((maker) => maker !== figure.answer)) {
        const { explain, ask } = makerHint(figure, pick);
        expectClearHint({ explain, ask }, `${figure.text}, ${pick}`);
        const handed = { own: "cari di kantormu", bps: "minta ke BPS", other: "minta ke kampus atau organisasi" }[pick];
        expect(explain).toContain(`“${figure.text}” kamu ${handed}.`);
        const why = { own: "lahir dari pekerjaan kantormu sendiri", bps: "jadi BPS yang membuatnya", other: figure.madeBy ?? "" }[figure.answer];
        expect(explain.toLowerCase()).toContain(why.toLowerCase());
      }
  });
});
