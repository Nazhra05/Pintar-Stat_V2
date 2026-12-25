import { describe, expect, it } from "vitest";
import { DATAKU_SEEDS, EMPTY_QUALITY_CHECK, DEFAULT_DATAKU } from "./dataku-store";
import {
  FILES,
  FORMATS,
  OWN_CHECKS,
  UNTOUCHED,
  isAnswered,
  printSheet,
  receiverCaseOf,
  receiverResults,
  receiversMissed,
  recordAnswers,
  sheetCaseOf,
  sheetOutcome,
  shirtOrderOf,
  toggled,
  type Format,
  type SheetCase,
  type SheetWork,
} from "./kelas-7-3";

/** More than one time around every list and every combination of them. */
const ROUNDS = Array.from({ length: 61 }, (_, round) => round);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

describe("four files for a shirt machine", () => {
  const passing = (round: number) => upTo(4).filter((at) => FILES[shirtOrderOf(round).files[at]].printed === null);

  it("starts with the four files of the card", () => {
    expect([...shirtOrderOf(0).files].sort()).toEqual(["csv", "pdf", "photo", "scan"]);
    expect(FILES.photo.printed?.why).toContain("jempol");
    expect(FILES.scan.printed?.why).toContain("stempel");
    expect(FILES.pdf.printed?.label).toBe("Satu halaman penuh di setiap punggung.");
  });

  it("passes with 1 of 4 files, in another place and for another team than the round before", () => {
    for (const round of ROUNDS) {
      const { files, team, players } = shirtOrderOf(round);
      expect(new Set(files).size).toBe(4);
      expect(passing(round)).toHaveLength(1);
      expect(passing(round)).not.toEqual(passing(round + 1));
      expect(team).not.toBe(shirtOrderOf(round + 1).team);
      expect([players.length, new Set(players.map(({ number }) => number)).size]).toEqual([5, 5]);
    }
    for (const at of upTo(4)) expect(upTo(4).some((round) => passing(round)[0] !== at)).toBe(true);
  });
});

describe("a table that is too pretty", () => {
  const rowsOf = (current: SheetCase, ...kinds: string[]) => upTo(current.rows.length).filter((at) => kinds.includes(current.rows[at].kind));
  const marked = (current: SheetCase) => upTo(current.rows.length).filter((at) => current.rows[at].marked);
  const careful = (current: SheetCase): SheetWork => ({ removed: rowsOf(current, "title", "extra"), column: marked(current) });
  const words = (current: SheetCase, work: SheetWork) => {
    const outcome = sheetOutcome(current, work);
    return outcome ? `${outcome.label} ${outcome.why}` : "";
  };
  /** Every way to take rows out, each without a column and with every way to fill one. */
  const everyWay = (current: SheetCase) => {
    const players = rowsOf(current, "player");
    const subsets = (of: readonly number[]) => upTo(2 ** of.length).map((bits) => of.filter((_, i) => bits & (1 << i)));
    return subsets(upTo(current.rows.length)).flatMap((removed) =>
      [null, ...subsets(players)].map((column): SheetWork => ({ removed, column })));
  };

  it("starts with the table of the card: a shirt TOTAL with number 45, and a cold goalkeeper", () => {
    const outcome = sheetOutcome(sheetCaseOf(0), UNTOUCHED);
    expect(outcome?.label).toBe("Ada kaus bertulisan “Nama”, “TOTAL” dan “Mengetahui, Kepala Bidang”.");
    expect(outcome?.why).toContain("Kaus TOTAL bernomor 45");
    expect(outcome?.why).toContain("kipernya kedinginan");
  });

  it("has figures that were really worked out from the back numbers", () => {
    const worked: Readonly<Record<string, (numbers: readonly number[]) => number>> = {
      TOTAL: (numbers) => numbers.reduce((sum, one) => sum + one, 0),
      "RATA-RATA": (numbers) => numbers.reduce((sum, one) => sum + one, 0) / numbers.length,
      "JUMLAH PEMAIN": (numbers) => numbers.length,
      "NOMOR PALING BESAR": (numbers) => Math.max(...numbers),
    };
    for (const round of upTo(4)) {
      const { rows, joke } = sheetCaseOf(round);
      const numbers = rows.flatMap(({ kind, number }) => (kind === "player" && number !== null ? [number] : []));
      const extras = rows.filter(({ kind, number }) => kind === "extra" && number !== null);
      expect([numbers.length, new Set(numbers).size, extras.length]).toEqual([5, 5, 1]);
      expect(extras[0].number).toBe(worked[extras[0].name](numbers));
      expect(joke).toContain(`Kaus ${extras[0].name} bernomor ${extras[0].number}`);
    }
  });

  it("passes in exactly one of all ways: only the column names and the players, with the color in words", () => {
    for (const round of upTo(4)) {
      const current = sheetCaseOf(round);
      const passing = everyWay(current).filter((work) => sheetOutcome(current, work) === null);
      expect(passing).toEqual([careful(current)]);
    }
  });

  it("fails every careless way in every case, each with its own consequence", () => {
    for (const round of ROUNDS) {
      const current = sheetCaseOf(round);
      const { mark, rows } = current;
      const right = careful(current);
      const [header] = rowsOf(current, "header");
      const players = rowsOf(current, "player");
      expect(sheetOutcome(current, right)).toBeNull();
      expect(words(current, { ...right, column: null })).toContain("Mesinnya tidak melihat warna.");
      expect(sheetOutcome(current, { ...right, column: [] })).not.toBeNull();
      expect(words(current, { ...right, column: players })).toContain(mark.overdone("").trim());
      // The title stays: the machine takes it for the column names
      const withTitle = { ...right, removed: right.removed.filter((at) => at !== 0) };
      expect(words(current, withTitle)).toContain("“Nama”");
      expect(words(current, withTitle)).toContain(`Kolom ${mark.column} tidak dikenali mesinnya.`);
      // Without the column names the first player is taken for them
      const headless = { ...right, removed: toggled(right.removed, header) };
      expect(words(current, headless)).toContain(`Mesinnya mengira ${rows[players[0]].name} itu judul kolom`);
      for (const at of rowsOf(current, "extra")) {
        expect(words(current, { ...right, removed: toggled(right.removed, at) })).toContain(
          // What lies above the column names is taken for them, so these get a shirt themselves
          at < header ? "“Nama”" : `“${rows[at].name}”`,
        );
      }
      for (const at of players) {
        expect(words(current, { ...right, removed: toggled(right.removed, at) })).toContain(`${rows[at].name} ikut terbuang`);
      }
      expect(sheetOutcome(current, { removed: upTo(rows.length), column: null })?.label).toBe("Mesinnya tidak mencetak satu kaus pun.");
    }
  });

  it("never says something that the shirts do not show", () => {
    for (const round of upTo(4)) {
      const current = sheetCaseOf(round);
      const { mark, rows } = current;
      for (const work of everyWay(current)) {
        const { shirts, swallowed } = printSheet(current, work);
        const said = words(current, work);
        const about = (name: string) => new RegExp(`\\b${name}\\b`).test(said);
        for (const { name, kind, odd } of shirts) {
          if (kind === "player" && !odd && about(name)) throw new Error(`${name} has the right shirt: ${said}`);
        }
        if (said.includes("Tidak ada pemain dengan nama itu")) expect(shirts.some(({ kind }) => kind !== "player")).toBe(true);
        if (said.includes("judul kolom")) expect(rows.find(({ name }) => name === swallowed)?.kind).toBe("player");
        if (said.includes("tidak melihat warna")) expect(work.column).toBeNull();
        if (said.includes("Yang lain sudah pas.")) {
          expect(shirts.filter(({ odd }) => odd).length + 5 - shirts.filter(({ kind }) => kind === "player").length).toBeGreaterThan(0);
        }
        if (said.includes(`Kolom ${mark.column}`)) expect(shirts.every(({ special }) => !special)).toBe(true);
      }
    }
  });

  it("brings another table, other extras and another meaning of the color, so the last answer does not fit", () => {
    for (const round of ROUNDS) {
      const [now, next] = [sheetCaseOf(round), sheetCaseOf(round + 1)];
      expect(now.mark.id).not.toBe(next.mark.id);
      expect(now.mark.highlight).not.toBe(next.mark.highlight);
      expect(now.rows.map(({ name }) => name).filter((name) => name !== "Nama" && next.rows.some((row) => row.name === name))).toEqual([]);
      expect(sheetOutcome(next, careful(now))).not.toBeNull();
    }
  });

  it("takes everything back", () => {
    expect(toggled(toggled([3], 5), 5)).toEqual([3]);
  });
});

describe("four receivers", () => {
  const WAYS: readonly (readonly Format[])[] = upTo(81).map((i) => [27, 9, 3, 1].map((unit) => FORMATS[Math.floor(i / unit) % 3]));
  const passes = (round: number, parcels: readonly Format[]) => receiversMissed(receiverResults(receiverCaseOf(round), parcels)) === null;

  it("starts with the four of the card", () => {
    const { receivers } = receiverCaseOf(0);
    expect(receivers.map(({ fits }) => fits.join())).toEqual(["csv", "pdf,image", "pdf,image", "csv"]);
    expect(receivers[2].happens.csv).toContain("Ini kode apa, Pak?");
    expect(receivers[0].happens.pdf).toContain("mengetik ulang isinya sampai malam");
  });

  it("has one to three machines, which only use CSV, and people who never do", () => {
    for (const round of ROUNDS) {
      const { receivers } = receiverCaseOf(round);
      const machines = receivers.filter(({ machine }) => machine !== null);
      expect(machines.length).toBeGreaterThanOrEqual(1);
      expect(machines.length).toBeLessThanOrEqual(3);
      for (const { machine, fits, happens } of receivers) {
        expect(fits.includes("csv")).toBe(machine !== null);
        expect(fits).toContain(machine ? "csv" : "image");
        if (machine) expect(fits).toHaveLength(1);
        expect(new Set(Object.values(happens)).size).toBe(3);
      }
    }
  });

  it("passes in at most 4 of 81 ways, never with one format for all", () => {
    for (const round of ROUNDS) {
      expect(passes(round, receiverCaseOf(round).receivers.map(({ fits }) => fits[0]))).toBe(true);
      expect(WAYS.filter((way) => passes(round, way)).length).toBeLessThanOrEqual(4);
      for (const format of FORMATS) expect(passes(round, [format, format, format, format])).toBe(false);
    }
  });

  it("never lets the answer of one round pass in the next", () => {
    for (const round of ROUNDS) {
      expect(WAYS.filter((way) => passes(round, way) && passes(round + 1, way))).toEqual([]);
    }
  });

  it("shows what each of them could have used", () => {
    const results = receiverResults(receiverCaseOf(1), ["csv", "pdf", "csv", "image"]);
    expect(results.map(({ right, usable }) => [right, usable])).toEqual([
      [false, "PDF atau gambar"],
      [false, "Gambar"],
      [true, "CSV"],
      [true, "PDF atau gambar"],
    ]);
    expect(receiversMissed(results)).toBe("Dua kiriman tidak bisa dipakai.");
  });
});

describe("the own file", () => {
  const dataku = { ...DEFAULT_DATAKU, ...DATAKU_SEEDS.pendidikan, qualityCheck: { ...EMPTY_QUALITY_CHECK, akurasiChecked: true } };
  const answers = { akurasiChecked: false, kelengkapanChecked: true, kerahasiaanChecked: true, formatTerbukaChecked: false };

  it("asks about each of the four checks, and needs all four answers", () => {
    expect(OWN_CHECKS.map(({ id }) => id).sort()).toEqual(Object.keys(EMPTY_QUALITY_CHECK).sort());
    expect(isAnswered(answers)).toBe(true);
    for (const { id } of OWN_CHECKS) expect(isAnswered({ ...answers, [id]: undefined })).toBe(false);
  });

  it("takes an earlier yes back, and leaves the rest of Dataku alone", () => {
    expect(recordAnswers(dataku, answers)).toEqual({ ...dataku, qualityCheck: answers });
  });
});

describe("texts", () => {
  it("never name the official term before the result, and never judge", () => {
    const texts = JSON.stringify([
      FILES,
      upTo(4).map((round) => [sheetCaseOf(round), sheetOutcome(sheetCaseOf(round), UNTOUCHED)]),
      upTo(5).map(receiverCaseOf),
      OWN_CHECKS,
    ]);
    expect(texts).not.toMatch(/format terbuka|salah|—|·/i);
  });
});
