import { describe, expect, it } from "vitest";
import { BPS_STANDARDS, SECTOR_BPS_STANDARD, type BpsStandardName } from "./bps-standards";
import { DATAKU_SEEDS, EMPTY_STANDAR_DATA, getSectorStandarPresets, type DatakuSector } from "./dataku-store";
import { expectClearHint } from "./hint-rules";
import {
  FIELD_NOTES,
  PARTS,
  STANDARD_NAMES,
  addCase,
  agree,
  canSaveStandard,
  deliver,
  deliveryOutcome,
  describeAnswer,
  fieldHint,
  fieldOutcome,
  fieldsOf,
  harvestedArea,
  hasCase,
  headingLine,
  machinesFor,
  needHint,
  needOf,
  needsOf,
  pairHint,
  pairsOf,
  partLabel,
  placeMachines,
  recount,
  recountOutcome,
  reportOf,
  savedFeedback,
  searchStandards,
  standardUsed,
  validateStandarField,
  type Answer,
  type Field,
  type FieldKind,
  type StandardPart,
} from "./kelas-5-3";

const ROUNDS = Array.from({ length: 60 }, (_, round) => round);
const SECTORS = Object.keys(DATAKU_SEEDS) as DatakuSector[];
const ANSWERS: readonly Answer[] = [...STANDARD_NAMES, "write", "ask"];
const rightAnswers = (round: number): readonly Answer[] => needsOf(round).map((id) => needOf(id).standard ?? "ask");
const outcomeOf = (round: number, answers: readonly Answer[]) =>
  deliveryOutcome(needsOf(round).map((id, i) => deliver(id, answers[i])));
const area = (fields: readonly Field[]) => fields.reduce((sum, { hectares }) => sum + hectares, 0);

describe("the harvested area", () => {
  it("starts with the case of the card: 5 is right, 7 and 6 are not", () => {
    const fields = fieldsOf(0);
    expect(fieldOutcome(fields, 5)).toBeNull();
    expect(fieldOutcome(fields, 7)?.label).toBe("2 mesin menganggur.");
    expect(fieldOutcome(fields, 6)?.label).toBe("1 mesin menganggur.");
    expect(fieldOutcome(fields, 3)?.label).toBe("Jagung dari 2 hektare membusuk.");
  });

  it("never lets another reading of the word come out right by accident", () => {
    const kinds = Object.keys(FIELD_NOTES) as FieldKind[];
    for (const round of ROUNDS) {
      const fields = fieldsOf(round);
      const readings = Array.from({ length: 2 ** kinds.length }, (_, n) => kinds.filter((_, i) => n & (2 ** i)));
      const others = kinds.filter((kind) => kind !== "harvested" && fields.some((field) => field.kind === kind));
      expect(others).toHaveLength(2);
      for (const reading of readings) {
        const read = fields.filter(({ kind }) => reading.includes(kind));
        const same = reading.includes("harvested") && !others.some((kind) => reading.includes(kind));
        expect(fieldOutcome(fields, area(read)) === null, `${round} ${reading}`).toBe(same);
      }
      expect(harvestedArea(fieldsOf(round + 1))).not.toBe(harvestedArea(fields));
    }
  });

  it("tells the truth about every number that can be typed", () => {
    for (const round of ROUNDS.slice(0, 5)) {
      const fields = fieldsOf(round);
      const needed = harvestedArea(fields);
      for (const amount of [0, 0.5, needed - 0.5, needed + 0.5, area(fields), area(fields) + 1, needed * 10000, 99999999]) {
        const machines = machinesFor(fields, amount);
        const { inField, roadside } = placeMachines(fields, machines);
        expect(inField.reduce((sum, n) => sum + n, 0) + roadside).toBe(machines);
        const working = fields.reduce((sum, { kind }, i) => sum + (kind === "harvested" ? inField[i] : 0), 0);
        const { label } = fieldOutcome(fields, amount)!;
        if (amount < needed) expect(label).toBe(`Jagung dari ${needed - working} hektare membusuk.`);
        else expect(label).toBe(`${new Intl.NumberFormat("id-ID").format(machines - needed)} mesin menganggur.`);
        expect(roadside > 0, String(amount)).toBe(machines > area(fields));
      }
    }
  });
});

describe("the catalogue", () => {
  it("searches like the site: any place in the name, the konsep and the definisi, whatever the case", () => {
    expect(searchStandards("siswa")).toHaveLength(6);
    expect(searchStandards("siswa")).not.toContain("jumlah peserta didik");
    expect(searchStandards("siswa")).toContain("persentase peserta didik yang menerima beasiswa/bantuan pendidikan");
    expect(searchStandards("  Peserta   DIDIK ")).toContain("jumlah peserta didik");
    expect(searchStandards("titian")).toEqual(["jumlah jembatan"]);
    for (const nothing of ["", "  ", "menara", "donor", "rabies", "pedagang", "pasar", "pemandian"]) {
      expect(searchStandards(nothing), nothing).toEqual([]);
    }
  });
});

describe("three data and one search box", () => {
  it("starts with the case of the card", () => {
    expect(rightAnswers(0)).toEqual(["jumlah peserta didik", "jumlah pengunjung objek wisata", "ask"]);
    const visits = deliver("pemandian", "jumlah kunjungan wisatawan nusantara");
    expect(visits).toMatchObject({ came: 12, trouble: { label: "8 loker tidak terpakai." } });
    expect(visits.text).toContain("4 orang datang 3 kali");
  });

  it("passes for exactly one answer to each, and the same answer to everything never does", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      const right = rightAnswers(round);
      expect(outcomeOf(round, right)).toBeNull();
      right.forEach((_, i) => {
        for (const answer of ANSWERS) {
          const answers = right.map((one, at) => (at === i ? answer : one));
          expect(outcomeOf(round, answers) === null, `${round} ${answers}`).toBe(answer === right[i]);
        }
      });
      for (const answer of ANSWERS) expect(outcomeOf(round, right.map(() => answer)), answer).not.toBeNull();
    }
  });

  it("has one without a standard, never in the same place twice, and nothing of the round before", () => {
    const place = (round: number) => rightAnswers(round).indexOf("ask");
    for (const round of ROUNDS) {
      expect(rightAnswers(round).filter((answer) => answer === "ask")).toHaveLength(1);
      expect(place(round + 1)).not.toBe(place(round));
      expect(needsOf(round).filter((id) => needsOf(round + 1).includes(id))).toEqual([]);
    }
  });

  it("draws and tells the same number, for every answer", () => {
    for (const id of new Set(ROUNDS.flatMap(needsOf))) {
      const { needed, item } = needOf(id);
      for (const answer of ANSWERS) {
        const { came, trouble, text } = deliver(id, answer);
        expect(came === needed, `${id} ${answer}`).toBe(trouble === null);
        if (came > 0) expect(text, `${id} ${answer}`).toContain(`${came} ${item}`);
        if (trouble) for (const name of STANDARD_NAMES) expect(text + trouble.why).not.toContain(`“${name}”`);
      }
    }
  });
});

describe("two officers", () => {
  const parts = PARTS.map(({ id }) => id);

  it("starts with the case of the card", () => {
    const amounts = pairsOf(0).map(({ fields, ways }) => ways.map((way) => reportOf(fields, way)[0].amount).sort());
    expect(amounts).toEqual([["5", "50.000"], ["5 hektare", "7 hektare"], ["4 kebun", "5 hektare"]]);
  });

  it("agree for exactly one of the five parts, and differ before", () => {
    for (const round of ROUNDS) {
      const pairs = pairsOf(round);
      expect(new Set(pairs.map(({ differsIn }) => differsIn)).size).toBe(3);
      for (const pair of pairs) {
        const [one, other] = pair.ways.map((way) => reportOf(pair.fields, way));
        expect(one).not.toEqual(other);
        expect(parts.filter((part) => recount(pair, part).same)).toEqual([pair.differsIn]);
      }
    }
  });

  it("leaves 5 and 50.000 as they are when the definition is agreed on", () => {
    const { reports, same } = recount(pairsOf(0)[0], "definisi");
    expect(same).toBe(false);
    expect(reports.map(([{ amount }]) => amount)).toEqual(["5", "50.000"]);
  });

  it("follows the standard in the catalogue, also on the unit", () => {
    const standard = BPS_STANDARDS["luas panen"];
    const [satuan] = pairsOf(0);
    expect(recount(satuan, "satuan").reports[0]).toEqual([{ group: null, amount: `50.000 ${standard.satuan}` }]);
    expect(standard).toMatchObject({ ukuran: "luas", klasifikasi: "wilayah" });
    expect(agree(satuan.ways[0], "konsep")).toEqual(satuan.ways[0]);
  });

  it("does not take the answers of the round before in any place, nor one answer for all", () => {
    for (const round of ROUNDS) {
      const pairs = pairsOf(round);
      const next = pairsOf(round + 1);
      pairs.forEach(({ differsIn }, i) => expect(next[i].differsIn).not.toBe(differsIn));
      for (const part of parts) expect(recountOutcome(pairs, pairs.map((pair) => recount(pair, part)))).not.toBeNull();
      const right = pairs.map((pair) => recount(pair, pair.differsIn));
      expect(recountOutcome(pairs, right)).toBeNull();
    }
  });

  it("does not name a part before the answers are sent", () => {
    for (const says of ROUNDS.slice(0, 4).flatMap((round) => pairsOf(round).flatMap((pair) => pair.says))) {
      for (const part of parts) expect(says.toLowerCase()).not.toContain(part);
    }
  });
});

describe("a field of the standard", () => {
  const check = (part: StandardPart, value: string) => validateStandarField(part, value);

  it("refuses text without meaning", () => {
    expect(check("satuan", "1").valid).toBe(false);
    expect(check("satuan", "  ").valid).toBe(false);
    expect(check("definisi", "Pendek saja").valid).toBe(false);
    expect(check("konsep", "aaaa").valid).toBe(false);
    expect(check("klasifikasi", "abcdefg").valid).toBe(false);
  });

  it("refuses a unit as Ukuran and a measure as Satuan, with the reason (R-10)", () => {
    for (const unit of ["orang", "orang.", "Km", "hektar", "anak", "meter persegi", "ekor", "ribu rupiah", "malam"]) {
      const result = check("ukuran", unit);
      expect(result.valid, unit).toBe(false);
      expect(result.reason).toContain("satuan");
    }
    for (const measure of ["Jumlah", "Jumlah.", "panjang", "Luas", "Jumlah orang", "proporsi", "massa", "rata-rata"]) {
      const result = check("satuan", measure);
      expect(result.valid, measure).toBe(false);
      expect(result.reason).toContain("ukuran");
    }
    for (const unit of ["m", "m2", "%"]) expect(check("satuan", unit).valid, unit).toBe(true);
  });

  it("takes every standard of the catalogue and every example, but not with Ukuran and Satuan swapped", () => {
    const all = [...Object.values(BPS_STANDARDS), ...SECTORS.map(getSectorStandarPresets)];
    for (const fields of all) {
      for (const { id } of PARTS) expect(check(id, fields[id]).valid, `${id} ${fields[id]}`).toBe(true);
      const swapped = { ...fields, ukuran: fields.satuan, satuan: fields.ukuran };
      expect(canSaveStandard(swapped), `${fields.ukuran} ${fields.satuan}`).toBe(false);
    }
  });
});

describe("the standard of the own data", () => {
  const own = getSectorStandarPresets("kominfo");
  const dataku = (sector: DatakuSector, name = DATAKU_SEEDS[sector].name) => ({ sector, name });

  it("is a standard only as long as every word is the same", () => {
    for (const name of STANDARD_NAMES) expect(standardUsed(BPS_STANDARDS[name])).toBe(name);
    expect(standardUsed({ ...BPS_STANDARDS["luas panen"], satuan: "hektare" })).toBeNull();
    expect(standardUsed(EMPTY_STANDAR_DATA)).toBeNull();
    expect(canSaveStandard(BPS_STANDARDS["luas panen"])).toBe(true);
  });

  it("asks an own text for one case, which becomes a plain sentence", () => {
    expect(canSaveStandard(own)).toBe(false);
    const definisi = addCase(own.definisi, " menara di atas atap. ", false);
    expect(definisi).toBe(`${own.definisi} Menara di atas atap tidak ikut dihitung.`);
    expect(canSaveStandard({ ...own, definisi })).toBe(true);
    expect(addCase("Menara yang berdiri", "menara mati", true)).toBe("Menara yang berdiri. Menara mati ikut dihitung.");
    for (const empty of ["", "  ", "...", "aaaa", "12"]) {
      expect(hasCase(addCase("Menara yang berdiri", empty, true)), empty).toBe(false);
    }
  });

  it("shows what a stranger reads, also when it is odd", () => {
    expect(headingLine(own)).toBe("Total, dalam unit. Dibagi menurut Status: Aktif, Tidak Aktif.");
    expect(headingLine({ ...own, ukuran: "unit", satuan: "Total" })).toContain("Unit, dalam Total.");
    expect(headingLine(EMPTY_STANDAR_DATA)).toContain("dalam (belum diisi).");
  });

  it("knows the standard of an example only as long as it has its name", () => {
    for (const sector of SECTORS) {
      const known: BpsStandardName | undefined = SECTOR_BPS_STANDARD[sector];
      const text = { ...own, definisi: addCase(own.definisi, "menara mati", true) };
      const { label, why } = savedFeedback(dataku(sector), text);
      expect(label === "Di katalog ada standar untuk data ini.", sector).toBe(known !== undefined);
      if (known) {
        expect(why).toContain(known);
        expect(savedFeedback(dataku(sector), BPS_STANDARDS[known]).label).toContain("bisa dibandingkan");
      }
      expect(savedFeedback(dataku(sector, "Jumlah pohon"), text).label).toBe("Isianmu tersimpan di Dataku.");
    }
    expect(savedFeedback(dataku("pendidikan"), BPS_STANDARDS["luas panen"]).why).toContain("jumlah peserta didik");
  });
});

it("names every answer and every part for the learner", () => {
  expect(ANSWERS.map(describeAnswer)).toEqual([...STANDARD_NAMES, "Tulis sendiri", "Tanya Diskominfo"]);
  expect(PARTS.map(({ id }) => partLabel(id))).toEqual(["Konsep", "Definisi", "Klasifikasi", "Ukuran", "Satuan"]);
});

describe("the hint about the own mistake", () => {
  it("fields: names the four fields as they are, for every number", () => {
    for (const round of ROUNDS.slice(0, 20)) {
      const fields = fieldsOf(round);
      const needed = harvestedArea(fields);
      for (const amount of [...Array.from({ length: 21 }, (_, i) => i), 0.5, needed * 10000, 70000]) {
        if (amount === needed) continue;
        const { explain, ask } = fieldHint(fields, amount);
        expectClearHint({ explain, ask }, `${round}, ${amount}`);
        expect(explain).toContain(`Kamu menulis ${new Intl.NumberFormat("id-ID").format(amount)}`);
        expect(explain).toContain(`= ${needed} hektare`);
        expect(explain.includes("meter persegi")).toBe(amount === needed * 10000);
        if (amount === needed * 10000) continue;
        expect(explain.includes("keempat kebun")).toBe(amount === area(fields));
        const [, standing, young, counted] = explain.match(/Di (.+?) jagungnya belum dipanen, dan di (.+?) dipetik.+hanya (.+?):/)!;
        const placesOf = (...kinds: FieldKind[]) => fields.filter(({ kind }) => kinds.includes(kind)).map(({ place }) => place);
        expect([standing]).toEqual(placesOf("green", "ripe"));
        expect([young]).toEqual(placesOf("young"));
        expect(counted.split(" dan ")).toEqual(placesOf("harvested"));
      }
    }
  });

  it("data: names the answer that was given and the way that fits, for every answer", () => {
    for (const id of new Set(ROUNDS.flatMap((round) => needsOf(round)))) {
      const { name, standard } = needOf(id);
      for (const answer of ANSWERS) {
        if (deliver(id, answer).trouble === null) continue;
        const { explain, ask } = needHint(id, answer);
        expectClearHint({ explain, ask }, `${id}, ${answer}`);
        expect(explain).toContain(`“${name}”`);
        expect(explain).toContain(answer === "write" ? "menulis sendiri" : answer === "ask" ? "bertanya ke Diskominfo" : `memakai “${answer}”`);
        if (standard) expect(explain).toContain(`: “${standard}”`.slice(answer === "write" || answer === "ask" ? 0 : 2));
        else expect(explain).toMatch(/Di katalog .*(belum|tidak) ada.*Diskominfo/);
      }
    }
  });

  it("officers: says what both do, what the chosen part settles and which part it was", () => {
    for (const round of ROUNDS.slice(0, 12)) {
      for (const pair of pairsOf(round)) {
        for (const { id } of PARTS) {
          if (recount(pair, id).same) continue;
          const { explain, ask } = pairHint(pair, id);
          expectClearHint({ explain, ask }, `${round}, ${pair.differsIn}, ${id}`);
          const [wati, dodi] = pair.says.map((words) => words.slice(0, -1));
          expect(explain).toContain(`Wati berkata “${wati}”, sedangkan Dodi “${dodi}”. ${partLabel(id)} mengatur`);
          expect(explain).toMatch(new RegExp(` diatur ${partLabel(pair.differsIn)}\\.$`));
        }
      }
    }
  });
});
