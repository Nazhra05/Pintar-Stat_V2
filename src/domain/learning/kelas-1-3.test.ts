import { describe, expect, it } from "vitest";
import {
  BOX_CASES,
  GLASSES_CASES,
  KECAMATAN,
  NOTHING_HANDED_OUT,
  OFFICE_CODES,
  OFFICE_CODE_LIST,
  PACKET_ROUNDS,
  VAN_CASES,
  boxCaseOf,
  boxOutcome,
  codeOf,
  countGlasses,
  glassesCaseOf,
  glassesOutcome,
  handOut,
  leftBehind,
  packetResult,
  packetsOf,
  placeOf,
  readCode,
  searchRows,
  seesClearly,
  vanCaseOf,
  vanOutcome,
  type GlassesCase,
  type Handout,
  type Office,
  type VanCase,
} from "./kelas-1-3";

const ROUNDS = [0, 1, 2, 3, 4, 5, 6, 7];
const PLACES = [0, 1, 2, 3];

/** A typing error of the other: the same digits in another order, or only one digit changed. */
const lookAlike = (a: string, b: string) =>
  [...a].sort().join() === [...b].sort().join() || [...a].filter((digit, i) => digit !== b[i]).length < 2;

function expectClearNumbers(numbers: readonly string[]) {
  numbers.forEach((a, i) => {
    expect(a).toMatch(/^\d{3}$/);
    numbers.slice(i + 1).forEach((b) => expect(lookAlike(a, b), `${a} and ${b}`).toBe(false));
  });
}

const byNumber = ({ glasses, children }: GlassesCase): Handout =>
  glasses.map((pair) => children.findIndex(({ number }) => number === pair.number));

/** From the top: the first child with that name who has no glasses yet. */
const byName = ({ glasses, children }: GlassesCase): Handout =>
  glasses.reduce<number[]>(
    (given, pair) => [...given, children.findIndex(({ name }, i) => name === pair.name && !given.includes(i))],
    []
  );

describe("handing out the glasses", () => {
  it.each(ROUNDS)("round %i: the number brings every pair to its owner", (round) => {
    const current = glassesCaseOf(round);
    const handout = byNumber(current);
    expect(new Set(handout).size).toBe(4);
    expect(glassesOutcome(current, handout)).toBeNull();
    expect(current.children.every((_, child) => seesClearly(current, handout, child))).toBe(true);
  });

  it.each(ROUNDS)("round %i: by name, from the top, only one pair arrives", (round) => {
    const current = glassesCaseOf(round);
    const handout = byName(current);
    expect(handout).not.toContain(-1);
    expect(glassesOutcome(current, handout)).toEqual({
      label: "Baru 1 dari 4 kacamata sampai ke pemiliknya.",
      why: expect.stringContaining("namanya sama persis"),
    });
    // Somebody with healthy eyes wears glasses now, and the owner still sees nothing
    expect(current.children.filter((_, child) => seesClearly(current, handout, child))).toHaveLength(1);
  });

  it("only one of the 120 ways is right, in every case", () => {
    for (const current of GLASSES_CASES) {
      let ways = 0;
      let right = 0;
      const walk = (given: readonly number[]) => {
        if (given.length === 4) {
          ways += 1;
          const outcome = glassesOutcome(current, given);
          if (outcome === null) right += 1;
          else expect(outcome.label).toMatch(/^(Tidak satu pun|Baru [123] dari 4)/);
          return;
        }
        current.children.forEach((_, child) => !given.includes(child) && walk([...given, child]));
      };
      walk([]);
      expect([ways, right]).toEqual([120, 1]);
    }
  });

  it("tells the story of the pair it talks about", () => {
    const current = glassesCaseOf(0);
    // Fajar's glasses on the child with healthy eyes, the others where they belong
    expect(glassesOutcome(current, [3, 1, 0, 2])).toEqual({
      label: "Baru 3 dari 4 kacamata sampai ke pemiliknya.",
      why: "Kacamata Fajar dipakai Rizki Ananda. Pemiliknya masih belum bisa membaca papan.",
    });
    expect(glassesOutcome(current, [3, 1, 0, null])?.why).toContain("belum dipakai siapa pun");
  });

  it("a second try cannot use the answer of the first", () => {
    for (const round of ROUNDS) {
      const next = glassesCaseOf(round + 1);
      expect(glassesOutcome(next, byNumber(glassesCaseOf(round)))).not.toBeNull();
    }
  });

  it("has no two numbers that look like a typing error", () => {
    for (const { children } of GLASSES_CASES) expectClearNumbers(children.map(({ number }) => number));
  });

  it("gives a child one pair, and takes everything back", () => {
    const first = handOut(NOTHING_HANDED_OUT, 0, 2);
    expect(handOut(first, 1, 2)).toEqual([null, 2, null, null]);
    expect(handOut(first, 0, 4)).toEqual([4, null, null, null]);
    expect(handOut(first, 0, null)).toEqual(NOTHING_HANDED_OUT);
  });
});

describe("loading the van", () => {
  const load = (current: VanCase, text: string) => vanOutcome(current, searchRows(current, text));
  const pieces = (text: string) =>
    [...text].flatMap((_, from) => [...text].slice(from).map((__, i) => text.slice(from, from + i + 1)));

  it.each(ROUNDS)("round %i: the code brings up exactly the right rows", (round) => {
    const current = vanCaseOf(round);
    expect(searchRows(current, current.target)).toHaveLength(3);
    expect(load(current, current.target)).toBeNull();
    expect(load(current, ` ${current.target.slice(-2)} `)).toBeNull(); // judged by what came up, not by the word
  });

  it("has the figures of the card when the name is typed", () => {
    const current = vanCaseOf(0);
    const loaded = searchRows(current, "Sangir");
    expect([countGlasses(loaded), countGlasses(leftBehind(current, loaded))]).toEqual([26, 4]);
    expect(vanOutcome(current, loaded)).toEqual({
      label: "13 kacamata milik kecamatan lain ikut terbawa.",
      why: 'Itu untuk Sangir Jujuan dan Sangir Batang Hari, sedangkan 4 kacamata untuk Sangir tertinggal di baris "SGR".',
    });
    expect(countGlasses(searchRows(current, "13.11.01"))).toBe(17);
  });

  it("no name, and no piece of a name, brings up exactly the right rows", () => {
    for (const current of VAN_CASES) {
      const texts = [KECAMATAN[current.target], ...current.rows.map(({ written }) => written)];
      for (const piece of new Set(texts.flatMap(pieces))) {
        if (piece.trim() === "") continue;
        expect(load(current, piece), `"${piece}" for ${current.target}`).not.toBeNull();
      }
    }
  });

  it("tells what stayed behind when nothing strayed", () => {
    expect(load(vanCaseOf(0), "sgr")).toEqual({
      label: "13 kacamata untuk Sangir tertinggal.",
      why: 'Di daftar tertulis "Sangir" dan "Kec. Sangir", jadi tidak ikut termuat.',
    });
    expect(load(vanCaseOf(0), "")?.why).toContain("anak-anak di sana masih menunggu");
  });

  it("a second try cannot use the search of the first", () => {
    for (const round of ROUNDS) expect(load(vanCaseOf(round + 1), vanCaseOf(round).target)).not.toBeNull();
  });

  it("finds nothing for a word that is not in the list", () => {
    expect(searchRows(vanCaseOf(0), "Padang")).toEqual([]);
  });
});

describe("two lists of codes", () => {
  const offices = Object.keys(OFFICE_CODES) as Office[];
  const bridge = (round: number) => {
    const { from, to } = boxCaseOf(round);
    return OFFICE_CODES[from].map((place) => codeOf(to, place));
  };

  it("holds the same places in every office, and no code twice for the same place", () => {
    for (const office of offices) {
      expect([...OFFICE_CODES[office]].sort()).toEqual([...OFFICE_CODES["Dinas Kesehatan"]].sort());
    }
    for (const code of OFFICE_CODE_LIST) {
      expect(new Set(offices.map((office) => placeOf(office, code))).size).toBe(offices.length);
    }
  });

  it.each(ROUNDS)("round %i: the bridge delivers everything, the copied codes nothing", (round) => {
    const current = boxCaseOf(round);
    expect(boxOutcome(current, bridge(round))).toBeNull();
    const all = current.glasses.reduce((a, b) => a + b, 0);
    expect(boxOutcome(current, OFFICE_CODE_LIST)?.label).toBe(`${all} kacamata tidak sampai ke kecamatannya.`);
  });

  it("has the figures of the card", () => {
    expect(bridge(0)).toEqual(["02", "04", "01", "03"]);
    expect(boxOutcome(boxCaseOf(0), OFFICE_CODE_LIST)).toEqual({
      label: "41 kacamata tidak sampai ke kecamatannya.",
      why: "Kotak 01 dari Dinas Kesehatan itu untuk Sangir. Di daftar Dinas Pendidikan, kode 01 itu Pauh Duo.",
    });
  });

  it("only one of the 256 ways is right, and one code for all boxes is not", () => {
    for (const current of BOX_CASES) {
      const ways = PLACES.flatMap((a) => PLACES.flatMap((b) => PLACES.flatMap((c) => PLACES.map((d) => [a, b, c, d]))));
      const right = ways.filter((way) => boxOutcome(current, way.map((i) => OFFICE_CODE_LIST[i])) === null);
      expect([ways.length, right.length]).toEqual([256, 1]);
      expect(new Set(right[0]).size).toBe(4);
    }
  });

  it("a second try cannot use the codes of the first", () => {
    for (const round of ROUNDS) expect(boxOutcome(boxCaseOf(round + 1), bridge(round))).not.toBeNull();
  });

  it("brings a box home when the code does not exist", () => {
    expect(boxOutcome(boxCaseOf(0), ["02", "04", "01", "07"])).toEqual({
      label: "6 kacamata tidak sampai ke kecamatannya.",
      why: "Kotak 04 dari Dinas Kesehatan itu untuk Sangir Jujuan. Kode 07 tidak ada di daftar Dinas Pendidikan, jadi kotaknya dibawa pulang.",
    });
    expect(boxOutcome(boxCaseOf(0), ["00", "04", "01", "03"])?.why).toContain("Kode 00 tidak ada");
  });

  it("reads one digit as a code", () => {
    expect(["2", "02", ""].map(readCode)).toEqual(["02", "02", ""]);
  });
});

describe("three packets", () => {
  const rightWay = (round: number) => packetsOf(round).map(({ right }) => right);
  const arrivesAll = (round: number, chosen: readonly number[]) =>
    packetsOf(round).every((packet, i) => packetResult(packet, chosen[i]).meant === null);

  it.each(ROUNDS)("round %i: the codes bring all three to the right address", (round) => {
    for (const { tag, addresses, right, offices } of packetsOf(round)) {
      expect(addresses).toHaveLength(4);
      if (offices) expect(placeOf(offices[1], addresses[right].name)).toBe(placeOf(offices[0], tag.name));
      else expect(addresses.filter(({ code }) => code === tag.code)).toEqual([addresses[right]]);
    }
    expect(arrivesAll(round, rightWay(round))).toBe(true);
  });

  it.each(ROUNDS)("round %i: the same name and the same number of another office miss", (round) => {
    const [pupil, , box] = packetsOf(round);
    const sameName = pupil.addresses.findIndex(({ name }) => name === pupil.tag.name);
    expect(sameName).toBeGreaterThanOrEqual(0);
    expect(packetResult(pupil, sameName).meant).not.toBeNull();
    const sameCode = box.addresses.findIndex(({ name }) => name === box.tag.name);
    expect(packetResult(box, sameCode).meant).not.toBeNull();
  });

  it("the shortened kecamatan fits more than one address, so only the code tells", () => {
    const fits = (short: string, name: string) => {
      const words = short.replace(".", "").split(" ");
      const parts = words.length > 1 ? words : [...short];
      const rest = name.split(" ");
      return parts.every((part) => {
        const at = rest.findIndex((word) => word.startsWith(part));
        if (at < 0) return false;
        rest.splice(0, at + 1);
        return true;
      });
    };
    for (const round of ROUNDS) {
      const { tag, addresses, right } = packetsOf(round)[1];
      const candidates = addresses.filter(({ name }) => fits(tag.name, name));
      expect(candidates).toContain(addresses[right]);
      expect(candidates.length).toBeGreaterThan(1);
    }
  });

  it("the same place for all three never finishes, and neither does the answer of the try before", () => {
    for (const round of ROUNDS) {
      for (const place of PLACES) expect(arrivesAll(round, [place, place, place])).toBe(false);
      const now = rightWay(round);
      rightWay(round + 1).forEach((right, i) => expect(right).not.toBe(now[i]));
    }
  });

  it("says what happened and where it belonged", () => {
    const [pupil, place, box] = packetsOf(0);
    expect(packetResult(pupil, 0)).toEqual({
      arrived: "Kacamatanya dipakai Rizki Ananda, nomor 340.",
      meant: "Pemiliknya Riski A., nomor 126.",
    });
    expect(packetResult(place, 1)).toEqual({
      arrived: "5 kacamata turun di Sangir Batang Hari.",
      meant: "Kode 13.11.07 itu Sangir Balai Janggo.",
    });
    expect(packetResult(box, 2)).toEqual({
      arrived: "10 kacamata turun di Sangir Jujuan.",
      meant: "Kode 03 di Dinas Kesehatan itu Pauh Duo. Di Dinas Pendidikan, Pauh Duo berkode 01.",
    });
    expect(packetResult(box, 0)).toEqual({ arrived: "10 kacamata turun di Pauh Duo.", meant: null });
  });

  it("has no two numbers that look like a typing error", () => {
    for (let round = 0; round < PACKET_ROUNDS; round++) {
      expectClearNumbers(packetsOf(round)[0].addresses.map(({ code }) => code.replace("nomor ", "")));
    }
  });
});
