import { describe, expect, it } from "vitest";
import { writeNumber } from "./calculator";
import { expectClearHint } from "./hint-rules";
import {
  AKSES_UMUM_OPTIONS,
  ATURAN_VALIDASI_OPTIONS,
  EMPTY_ENTRY,
  REFERENSI_WAKTU_OPTIONS,
  STORED_AS,
  TIME_IDS,
  TIPE_DATA_OPTIONS,
  arrivalsOf,
  boatOf,
  boatsOf,
  canGiveCard,
  columnOf,
  columnsOf,
  countReady,
  evaluateMetadataForm,
  fillExample,
  fillFromCard,
  gateHint,
  gateOf,
  gateOutcome,
  labelOf,
  lookalikes,
  metadataToStore,
  needsPersonalDataAnswer,
  ownHint,
  readLimits,
  rightEntry,
  rulesOf,
  storeColumn,
  storeHint,
  storeOutcome,
  tariHint,
  tariOutcome,
  timeLabel,
  validateNamaVariabel,
  type BoatId,
  type CardEntry,
  type PersonalDataAnswer,
  type StoredAs,
} from "./kelas-6-2";
import {
  DATAKU_SEEDS,
  EMPTY_METADATA_VARIABEL,
  EMPTY_STANDAR_DATA,
  getSectorMetadataPresets,
  getSectorStandarPresets,
  type DatakuSector,
  type MetadataVariabelFields,
} from "./dataku-store";

const ROUNDS = Array.from({ length: 60 }, (_, round) => round);
const SECTORS = Object.keys(DATAKU_SEEDS) as DatakuSector[];

/** Every way to take one of `options` in each of `places` places. */
function combinations<T>(options: readonly T[], places: number): readonly (readonly T[])[] {
  return places === 0 ? [[]] : combinations(options, places - 1).flatMap((head) => options.map((one) => [...head, one]));
}

describe("the gatekeeper", () => {
  const outcome = (round: number, min: number | null, max: number | null) => gateOutcome(gateOf(round), { min, max });

  it("starts with the case of the card", () => {
    expect(arrivalsOf(gateOf(0), { min: 0, max: 120 }).map(({ value }) => value).sort((a, b) => a - b)).toEqual([-3, 0, 87, 250]);
    expect(outcome(0, 1, 60)?.label).toBe("Bayi 0 tahun dan nenek 87 tahun menangis di luar.");
    expect(outcome(0, 0, 999)?.label).toBe("Kuenya dipesan dengan 250 lilin.");
    expect(outcome(0, 0, 120)).toBeNull();
  });

  it("takes a range for the highest age and exactly 0 for the smallest", () => {
    for (const max of [100, 110, 130]) expect(outcome(0, 0, max), String(max)).toBeNull();
    expect(outcome(0, 0, 99)?.label).toBe("Kakek 100 tahun menangis di luar.");
    expect(outcome(0, 0, 90)?.label).toBe("Kakek 99 tahun menangis di luar.");
    expect(outcome(0, 0, 130.5)?.label).toBe("Kuenya dipesan dengan 130,5 lilin.");
    expect(outcome(0, 0, 140)?.why).toBe("Ini terjadi besoknya. Tidak ada orang yang berumur 140 tahun.");
    expect(outcome(0, 0.5, 120)?.label).toBe("Bayi 0 tahun menangis di luar.");
    expect(outcome(0, 1, 120)).not.toBeNull();
  });

  it("follows the limits that were typed, also mixed, turned around and empty", () => {
    expect(outcome(0, 120, 0)).toEqual({
      label: "Semua tertahan di luar.",
      why: "Tidak ada angka yang paling kecil 120 dan juga paling besar 0.",
    });
    const mixed = outcome(0, 1, 999)!;
    expect(mixed.label).toBe("Bayi 0 tahun menangis di luar.");
    expect(mixed.why).toContain("250 lilin");
    expect(outcome(0, null, 120)?.label).toBe("Kuenya dipesan dengan -3 lilin.");
    expect(outcome(0, null, null)).toMatchObject({ label: "Kuenya dipesan dengan 250 lilin.", why: expect.stringContaining("-3 juga masuk.") });
    expect(readLimits(" ", "1.000")).toEqual({ min: null, max: 1000 });
    expect(readLimits("0", "12,")).toBeNull();
  });

  it("says exactly what the limits let in, for every pair, and accepts few of them", () => {
    const numbers = Array.from({ length: 151 }, (_, n) => n);
    const accepted = ROUNDS.slice(0, 5).map((round) => {
      const gate = gateOf(round);
      let right = 0;
      for (const min of numbers) {
        for (const max of numbers) {
          const fits = min === gate.lowest && max >= gate.highest[0] && max <= gate.highest[1];
          const told = gateOutcome(gate, { min, max });
          if ((told === null) !== fits) throw new Error(`${gate.name} ${min} ${max}`);
          if (fits) right += 1;
          for (const { value, inside } of arrivalsOf(gate, { min, max })) {
            if (inside !== (value >= min && value <= max)) throw new Error(`${gate.name} ${value}`);
          }
        }
      }
      return right;
    });
    // Out of 22.801 pairs
    expect(accepted).toEqual([31, 1, 1, 1, 1]);
  });

  it("has another column on every retry, in which the limits of the one before do not hold", () => {
    for (const round of ROUNDS) {
      const { lowest, highest } = gateOf(round);
      expect(outcome(round, lowest, highest[0])).toBeNull();
      expect(outcome(round + 1, lowest, highest[0]), String(round)).not.toBeNull();
      expect(outcome(round, null, null)).not.toBeNull();
      expect(outcome(round, 1, 60)).not.toBeNull();
      expect(outcome(round, 0, 999)).not.toBeNull();
    }
  });
});

describe("number, text or date", () => {
  const kinds = STORED_AS.map(({ id }) => id);
  const right = (round: number): readonly StoredAs[] => columnsOf(round).map((id) => columnOf(id).fits);

  it("starts with the case of the card", () => {
    expect(columnsOf(0)).toEqual(["telepon", "anak", "kecamatan", "lahir"]);
    expect(right(0)).toEqual(["teks", "angka", "teks", "tanggal"]);
    expect(storeColumn("telepon", "angka")).toMatchObject({ cells: ["812", "837"], trouble: "0812 menjadi 812. Teleponnya tidak tersambung." });
    expect(storeColumn("anak", "teks").total).toBeNull();
    expect(storeColumn("anak", "angka")).toEqual({ cells: ["3", "2"], total: "5", trouble: null, told: "Jumlah semuanya 5." });
  });

  it("passes for 1 of 81 in every case, and never for one answer to all", () => {
    for (const round of ROUNDS.slice(0, 12)) {
      const columns = columnsOf(round);
      const passing = combinations(kinds, 4).filter((stored) => storeOutcome(columns, stored) === null);
      expect(passing).toEqual([right(round)]);
      for (const kind of kinds) expect(storeOutcome(columns, columns.map(() => kind)), kind).not.toBeNull();
      // Whatever consists of digits as a number
      expect(storeOutcome(columns, columns.map((id) => (columnOf(id).rows[0].includes("/") ? "tanggal" : "angka")))).not.toBeNull();
    }
  });

  it("tells for every choice what is in the table, as a spreadsheet stores it", () => {
    expect(storeColumn("telepon", "tanggal").cells[0]).toBe("22/03/1902");
    expect(storeColumn("anak", "tanggal").cells).toEqual(["03/01/1900", "02/01/1900"]);
    expect(storeColumn("lahir", "angka").cells[0]).toBe("32223");
    expect(storeColumn("kecamatan", "angka").trouble).toContain("kecamatan 411");
    for (const id of new Set(ROUNDS.flatMap(columnsOf))) {
      const { rows, fits } = columnOf(id);
      for (const kind of kinds) {
        const { cells, total, trouble } = storeColumn(id, kind);
        expect(trouble === null, `${id} ${kind}`).toBe(kind === fits);
        expect(total === null, `${id} ${kind}`).toBe(kind !== "angka");
        if (kind === fits || kind === "teks") expect(cells).toEqual(rows);
        else expect([cells[0], total].some((shown) => shown && trouble!.includes(shown)), `${id} ${kind}`).toBe(true);
      }
      // As text the later date comes first, and the text names both starts in that order
      if (fits === "tanggal") {
        const day = (text: string) => text.split("/").reverse().join("");
        expect(rows[1] < rows[0] && day(rows[1]) > day(rows[0]), id).toBe(true);
        expect(storeColumn(id, "teks").trouble).toContain(`${rows[1].slice(0, 2)} dulu, lalu ${rows[0].slice(0, 2)}`);
      }
    }
  });

  it("brings other columns on a retry, always with a text that looks like a number", () => {
    for (const round of ROUNDS) {
      const columns = columnsOf(round);
      expect(columns.filter((id) => columnsOf(round + 1).includes(id))).toEqual([]);
      expect(columnsOf(round + 3)).not.toEqual(columns);
      expect(storeOutcome(columnsOf(round + 1), right(round)), String(round)).not.toBeNull();
      expect(columns.some((id) => columnOf(id).fits === "teks" && /^\d+$/.test(columnOf(id).rows[0]))).toBe(true);
    }
    expect(lookalikes(columnsOf(0))).toBe("Nomor telepon dan kode kecamatan");
  });
});

describe("Tari takes over", () => {
  const entries: readonly CardEntry[] = [null, ...TIME_IDS].flatMap((time) => [null, 0, 1, 2].map((rule) => ({ time, rule })));
  const outcome = (boats: readonly BoatId[], card: readonly CardEntry[]) => tariOutcome(boats.flatMap((id, i) => fillFromCard(id, card[i])));

  it("starts with the case of the card: empty entries are guessed", () => {
    expect(boatsOf(0)).toEqual(["rusak", "penyewa"]);
    const [rusak, penyewa] = boatsOf(0).map((id) => fillFromCard(id, { ...rightEntry(id), rule: null }));
    expect(rusak[0]).toMatchObject({ tari: "lima", yours: "5" });
    expect(penyewa[1]).toMatchObject({ when: "Oktober, dermaga tutup", tari: "0", tariNote: null, yours: "kosong", yourNote: "tutup" });
    const lastYear = fillFromCard("penyewa", { ...rightEntry("penyewa"), time: null })[0];
    expect(lastYear).toMatchObject({ tari: "95", yours: "150" });
    expect(lastYear.trouble?.why).toContain("angka tahun lalu");
  });

  it("writes what the learner wrote for 1 of 16 entries per column, so 1 of 81 filled cards", () => {
    for (const id of new Set(ROUNDS.flatMap(boatsOf))) {
      const passing = entries.filter((entry) => fillFromCard(id, entry).every(({ trouble }) => trouble === null));
      expect(passing, id).toEqual([rightEntry(id)]);
      for (const { time, rule } of entries) {
        for (const { tari, tariNote, yours, yourNote, trouble } of fillFromCard(id, { time, rule })) {
          expect(trouble === null, `${id} ${time} ${rule}`).toBe(tari === yours && tariNote === yourNote);
        }
      }
    }
    const filled = entries.filter(({ time, rule }) => time !== null && rule !== null);
    expect(combinations(filled, 2)).toHaveLength(81);
    for (const round of ROUNDS) {
      expect(combinations(filled, 2).filter((card) => outcome(boatsOf(round), card) === null)).toEqual([boatsOf(round).map(rightEntry)]);
    }
  });

  it("asks for two different times and rules in every round, and never for the same ones twice in a row", () => {
    const rightLabels = (round: number) => boatsOf(round).map((id) => [timeLabel(rightEntry(id).time!), rulesOf(id)[rightEntry(id).rule!]]);
    const rightPlaces = (round: number) =>
      boatsOf(round).map((id) => [TIME_IDS.indexOf(rightEntry(id).time!), rightEntry(id).rule!]);
    for (const round of ROUNDS) {
      const [first, second] = rightLabels(round);
      expect([first[0] === second[0], first[1] === second[1]], String(round)).toEqual([false, false]);
      // By what the buttons say, and by where they stand: the times alone and the rules alone already change
      for (const right of [rightLabels, rightPlaces]) {
        for (const part of [0, 1]) {
          expect(right(round).map((entry) => entry[part]), `${round} ${part}`).not.toEqual(right(round + 1).map((entry) => entry[part]));
        }
      }
    }
    // Writing digits is the answer for a column in some rounds only
    expect(ROUNDS.slice(0, 4).map((round) => rightLabels(round).flat().includes("Tulis dengan angka"))).toEqual([true, false, true, false]);
  });

  it("puts a figure or an empty box into the table, and a remark beside it", () => {
    for (const id of new Set(ROUNDS.flatMap(boatsOf))) {
      const { special } = boatOf(id);
      for (const { writes, note } of special?.rules ?? []) {
        expect(writes, id).toMatch(/^(\d+(,\d+)?|kosong)$/);
        if (note) expect(writes, id).toBe("kosong");
      }
    }
  });

  it("gives as reason what stands on the card, or that nothing does", () => {
    for (const id of new Set(ROUNDS.flatMap(boatsOf))) {
      for (const { time, rule } of entries) {
        for (const { trouble } of fillFromCard(id, { time, rule })) {
          if (!trouble) continue;
          const written = [time && timeLabel(time), rule !== null && rulesOf(id)[rule]];
          const quoted = /“([^”]+)”, dan Tari/.exec(trouble.why)?.[1];
          if (quoted) expect(written, `${id} ${time} ${rule}`).toContain(quoted);
          else expect(time === null || rule === null, `${id} ${time} ${rule}`).toBe(true);
        }
      }
    }
  });

  it("does not finish with the same place everywhere, nor with an empty card", () => {
    for (const round of ROUNDS) {
      const boats = boatsOf(round);
      expect(outcome(boats, boats.map(() => EMPTY_ENTRY))).not.toBeNull();
      for (const place of [0, 1, 2]) {
        const card = boats.map(() => ({ time: TIME_IDS[place], rule: place }));
        expect(outcome(boats, card), `${round} ${place}`).not.toBeNull();
      }
      expect(outcome(boats, boats.map(rightEntry))).toBeNull();
      expect(boats.filter((id) => boatsOf(round + 1).includes(id))).toEqual([]);
    }
  });

  it("does not give the rule away by its length", () => {
    for (const id of new Set(ROUNDS.flatMap(boatsOf))) {
      const lengths = rulesOf(id).map((label) => label.length);
      expect(Math.max(...lengths) - Math.min(...lengths), id).toBeLessThanOrEqual(8);
    }
    const longest = [...new Set(ROUNDS.flatMap(boatsOf))].filter((id) => {
      const lengths = rulesOf(id).map((label) => label.length);
      return lengths[rightEntry(id).rule!] === Math.max(...lengths);
    });
    expect(longest.length).toBeLessThanOrEqual(3);
    expect(boatOf("bensin").special?.rules[rightEntry("bensin").rule!].writes).toBe("0");
  });
});

describe("the texts of the first three screens", () => {
  it("never say salah, and have no long dash or middle dot", () => {
    const texts = [
      ...ROUNDS.slice(0, 5).flatMap((round) => [gateOutcome(gateOf(round), { min: 2, max: 3 }), gateOutcome(gateOf(round), { min: null, max: null })]),
      ...ROUNDS.slice(0, 3).flatMap((round) => STORED_AS.map(({ id }) => storeOutcome(columnsOf(round), columnsOf(round).map(() => id)))),
      ...ROUNDS.slice(0, 4).flatMap((round) =>
        boatsOf(round).flatMap((id) => [0, 1, 2].flatMap((rule) => fillFromCard(id, { time: null, rule }).map(({ trouble }) => trouble)))
      ),
    ].flatMap((one) => (one ? [one.label, one.why] : []));
    for (const text of texts) expect(text).not.toMatch(/\bsalah|—|·/i);
  });
});

const NON_NEGATIVE = "Nilai >= 0, sel kosong wajib diberi catatan";
const BALITA = DATAKU_SEEDS.kesehatan;
const RENAMED = { ...DATAKU_SEEDS.sosial, name: "Daftar Nama dan NIK Penerima Bantuan" };

describe("the metadata of the own data", () => {
  const balitaForm: MetadataVariabelFields = {
    namaVariabel: "jumlah_balita_bb_kurang",
    referensiWaktu: "Bulan pelaporan",
    tipeData: "Numerik (bilangan bulat)",
    aturanValidasi: NON_NEGATIVE,
    aksesUmum: "Ya",
  };

  it("stores the same values as before", () => {
    const values = (options: readonly { readonly value: string }[]) => options.map(({ value }) => value);
    expect(values(REFERENSI_WAKTU_OPTIONS)).toEqual(["Bulan pelaporan", "Triwulan berjalan", "Akhir semester", "Tahun berjalan"]);
    expect(values(TIPE_DATA_OPTIONS)).toEqual(["Numerik (bilangan bulat)", "Numerik (desimal)", "Teks / Kategori"]);
    expect(values(ATURAN_VALIDASI_OPTIONS)).toEqual([
      NON_NEGATIVE,
      "Rentang 0 sampai 100 persen",
      "Mengikuti kode wilayah resmi",
      "Jumlah digit tetap, sel kosong wajib diberi catatan",
    ]);
    expect(values(AKSES_UMUM_OPTIONS)).toEqual(["Ya", "Tidak"]);
  });

  it("validates namaVariabel against short strings, repeated characters, and gibberish", () => {
    for (const bad of ["", "  ab  ", "1234", "aaaa", "test", "asdf", "a1b2"]) expect(validateNamaVariabel(bad).valid, bad).toBe(false);
    expect(validateNamaVariabel("jumlah_balita_bb_kurang")).toEqual({ valid: true, trimmed: "jumlah_balita_bb_kurang", reason: null });
    expect(validateNamaVariabel("  luas_panen  ")).toEqual({ valid: true, trimmed: "luas_panen", reason: null });
  });

  it("gives the card away only when every entry is there", () => {
    expect(canGiveCard(balitaForm, BALITA, null)).toBe(true);
    for (const key of Object.keys(balitaForm)) expect(canGiveCard({ ...balitaForm, [key]: "" }, BALITA, null), key).toBe(false);
    expect(canGiveCard({ ...balitaForm, namaVariabel: "test" }, BALITA, null)).toBe(false);
    expect(canGiveCard(balitaForm, RENAMED, null)).toBe(false);
    expect(canGiveCard(balitaForm, RENAMED, "ada")).toBe(true);
    expect(canGiveCard({ ...balitaForm, aksesUmum: "Tidak" }, RENAMED, null)).toBe(true);
  });

  it("names the field that has to be repaired, and trims what is stored", () => {
    expect(evaluateMetadataForm({ ...balitaForm, namaVariabel: "test" }, BALITA, null).invalidField).toBe("namaVariabel");
    expect(evaluateMetadataForm({ ...balitaForm, aksesUmum: "Tidak" }, BALITA, null).invalidField).toBe("aksesUmum");
    const right = evaluateMetadataForm({ ...balitaForm, namaVariabel: "  jumlah_balita_bb_kurang  " }, BALITA, null);
    expect(right).toMatchObject({ status: "right", invalidField: null, label: null });
    expect(right.normalized?.namaVariabel).toBe("jumlah_balita_bb_kurang");
  });

  it("refuses a Tipe Data or Aturan Validasi that does not fit a known dataset (R-11)", () => {
    for (const { value: tipeData } of TIPE_DATA_OPTIONS.slice(1)) {
      const result = evaluateMetadataForm({ ...balitaForm, tipeData }, BALITA, null);
      expect(result, tipeData).toMatchObject({ status: "wrong", invalidField: "tipeData", normalized: null });
      expect(result.whyText).toContain("anak");
    }
    for (const { value: aturanValidasi } of ATURAN_VALIDASI_OPTIONS.slice(1)) {
      const result = evaluateMetadataForm({ ...balitaForm, aturanValidasi }, BALITA, null);
      expect(result, aturanValidasi).toMatchObject({ status: "wrong", invalidField: "aturanValidasi", normalized: null });
    }
  });

  it("lets every known dataset be finished with its own Tipe Data", () => {
    for (const sector of SECTORS) {
      const preset = getSectorMetadataPresets(sector);
      expect(TIPE_DATA_OPTIONS.map(({ value }) => value), sector).toContain(preset.tipeData);
      expect(evaluateMetadataForm(preset, DATAKU_SEEDS[sector], null).status, sector).toBe("right");
    }
    expect(evaluateMetadataForm({ ...balitaForm, namaVariabel: "panjang_jalan" }, DATAKU_SEEDS.pupr, null).invalidField).toBe("tipeData");
  });

  it("explains a mistake with the rows of the dataset, not always with kecamatan", () => {
    const closed = (sector: DatakuSector) =>
      evaluateMetadataForm({ ...getSectorMetadataPresets(sector), aksesUmum: "Tidak" }, DATAKU_SEEDS[sector], null).whyText;
    expect(closed("perizinan")).toContain("per jenis izin");
    expect(closed("ketenagakerjaan")).toContain("per tingkat pendidikan");
    expect(closed("keuangan")).toContain("per jenis pendapatan");
    expect(closed("kominfo")).toContain("per kecamatan");
  });

  /** Every form that can be filled in, for a renamed dataset. */
  const everyForm = TIPE_DATA_OPTIONS.flatMap(({ value: tipeData }) =>
    ATURAN_VALIDASI_OPTIONS.flatMap(({ value: aturanValidasi }) =>
      AKSES_UMUM_OPTIONS.map(({ value: aksesUmum }): MetadataVariabelFields => ({ ...balitaForm, tipeData, aturanValidasi, aksesUmum }))
    )
  );

  it("never calls a renamed dataset right", () => {
    for (const form of everyForm) {
      for (const answer of ["ada", "tidak-ada", null] as const) {
        expect(evaluateMetadataForm(form, RENAMED, answer).status).not.toBe("right");
      }
    }
  });

  it("never lets personal data be stored as open to the public (R-11)", () => {
    for (const form of everyForm) {
      expect(needsPersonalDataAnswer(form, RENAMED)).toBe(form.aksesUmum === "Ya");
      expect(needsPersonalDataAnswer(form, BALITA)).toBe(false);
      const stored = (answer: PersonalDataAnswer | null) => evaluateMetadataForm(form, RENAMED, answer).normalized;
      expect(stored("ada")?.aksesUmum).not.toBe("Ya");
      expect(stored(null)?.aksesUmum).not.toBe("Ya");
      expect(stored("ada") === null || form.aksesUmum === "Tidak").toBe(true);
    }
    const nik = { ...balitaForm, namaVariabel: "nik_penerima", tipeData: "Teks / Kategori", aturanValidasi: "Jumlah digit tetap, sel kosong wajib diberi catatan" };
    expect(evaluateMetadataForm(nik, RENAMED, "ada")).toMatchObject({ status: "wrong", invalidField: "aksesUmum" });
    expect(evaluateMetadataForm(nik, RENAMED, "tidak-ada").status).toBe("unjudged");
    expect(evaluateMetadataForm({ ...nik, aksesUmum: "Tidak" }, RENAMED, null)).toMatchObject({ status: "unjudged", normalized: { aksesUmum: "Tidak" } });
  });

  it("keeps the stored card while the new one has to be repaired, but not open with personal data", () => {
    const open = { ...RENAMED, metadataVariabel: balitaForm };
    const closed = { ...balitaForm, aksesUmum: "Tidak" as const };
    for (const form of everyForm) {
      expect(metadataToStore(open, form, "ada").aksesUmum).not.toBe("Ya");
      expect(metadataToStore({ ...open, metadataVariabel: closed }, form, "ada").aksesUmum).toBe("Tidak");
    }
    const example = { ...BALITA, metadataVariabel: balitaForm };
    expect(metadataToStore(example, { ...balitaForm, tipeData: "Teks / Kategori" }, null)).toEqual(balitaForm);
    expect(metadataToStore(example, { ...balitaForm, namaVariabel: " balita_kurang " }, null).namaVariabel).toBe("balita_kurang");
  });

  it("refuses combinations that cannot be true, also for a renamed dataset", () => {
    const impossible = [
      ["Teks / Kategori", NON_NEGATIVE],
      ["Teks / Kategori", "Rentang 0 sampai 100 persen"],
      ["Numerik (desimal)", "Mengikuti kode wilayah resmi"],
    ];
    for (const [tipeData, aturanValidasi] of impossible) {
      const result = evaluateMetadataForm({ ...balitaForm, tipeData, aturanValidasi, aksesUmum: "Tidak" }, RENAMED, null);
      expect(result.invalidField, `${tipeData} + ${aturanValidasi}`).toBe("aturanValidasi");
    }
  });

  it("counts what is written: 10 of 13 only with a full Standar Data", () => {
    expect(countReady(getSectorStandarPresets("kominfo"), balitaForm)).toBe(10);
    expect(countReady(EMPTY_STANDAR_DATA, balitaForm)).toBe(5);
    expect(countReady({ ...EMPTY_STANDAR_DATA, konsep: "Menara", satuan: "  " }, EMPTY_METADATA_VARIABEL)).toBe(1);
  });

  it("lets Tari fill two rows as the card says", () => {
    const fill = (change: Partial<MetadataVariabelFields>) => fillExample({ ...balitaForm, ...change }, { ...BALITA, sampleUnit: "anak" });
    expect(fill({})).toEqual({
      rows: [
        { name: "Sudah melapor", written: "120", note: null },
        { name: "Belum melapor", written: "kosong", note: "catatan: belum melapor" },
      ],
      total: { written: "120", note: null },
      unit: "anak",
    });
    expect(fill({ tipeData: "Teks / Kategori" }).total).toEqual({ written: "kosong", note: "tidak keluar" });
    expect(fillExample({ ...balitaForm, tipeData: "Teks / Kategori" }, { ...RENAMED, sampleUnit: "anak" })).toMatchObject({
      rows: [{ written: "contoh isian" }, { written: "kosong" }],
      total: { written: "kosong", note: "tidak dijumlahkan" },
      unit: null,
    });
    expect(fill({ tipeData: "Numerik (desimal)" }).rows[0].written).toBe("120,5");
    for (const aturanValidasi of ["Rentang 0 sampai 100 persen", "Mengikuti kode wilayah resmi"]) {
      expect(fill({ aturanValidasi })).toMatchObject({
        rows: [{ written: "kosong", note: expect.stringMatching(/^120 tertahan, /) }, { written: "kosong" }],
        total: { written: "kosong", note: "belum ada" },
      });
    }
  });
});

describe("the hints about the own mistake", () => {
  const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

  it("says which limits were written, and which figure they treated wrongly", () => {
    const lows = [null, -20, -3, -0.5, 0, 1, 2, 5, 60, 99];
    const highs = [null, 0, 1, 23, 24, 30, 31, 60, 87, 99.5, 101, 130, 200, 850, 999];
    for (const round of upTo(5)) {
      const gate = gateOf(round);
      for (const min of lows) {
        for (const max of highs) {
          if (!gateOutcome(gate, { min, max })) continue;
          const { explain, ask } = gateHint(gate, { min, max });
          const where = `${gate.name}, ${min} ${max}`;
          expectClearHint({ explain, ask }, where);
          const [wrote, result, possible] = explain.split(/\. /);
          for (const limit of [min, max]) if (limit !== null) expect(wrote, where).toContain(writeNumber(limit));
          expect(/osongkan/.test(wrote), where).toBe(min === null || max === null);
          expect(possible, where).toContain(`mungkin ${gate.lowest},`);
          expect(possible, where).toMatch(new RegExp(` ${gate.highest[0]}\\.$`));
          if (min !== null && max !== null && min > max) {
            expect(result, where).toContain("tidak ada angka yang lolos");
            continue;
          }
          const [, figure, fate] = result.match(/^Karena itu (\S+) (tertahan|masuk)/)!;
          const arrived = arrivalsOf(gate, { min, max }).find(({ value }) => writeNumber(value) === figure)!;
          expect(arrived.inside, where).toBe(fate === "masuk");
          expect(arrived.guest === null, where).toBe(fate === "masuk");
        }
      }
    }
  });

  it("names the column of the result card, how it was stored, and what fits", () => {
    for (const round of upTo(12)) {
      const columns = columnsOf(round);
      for (const way of upTo(81)) {
        const stored = columns.map((_, i) => STORED_AS[Math.floor(way / 3 ** i) % 3].id);
        const outcome = storeOutcome(columns, stored);
        if (!outcome) continue;
        const hint = storeHint(columns, stored);
        expectClearHint(hint, `${round}, ${stored}`);
        const at = columns.findIndex((id) => outcome.label.includes(`“${columnOf(id).name}”`));
        const { name, rows, fits } = columnOf(columns[at]);
        expect(hint.explain).toContain(`Kolom “${name}” kamu simpan sebagai ${stored[at]}.`);
        expect(hint.explain).toContain(rows[0]);
        expect(hint.explain).toMatch(new RegExp(` ${fits}\\.$`));
        if (fits === "angka") expect(hint.explain).toContain(`jumlahnya: ${storeColumn(columns[at], "angka").total}.`);
      }
    }
  });

  it("quotes the habit of the learner word for word from the notebook", () => {
    for (const round of upTo(4)) {
      for (const id of boatsOf(round)) {
        const { special, notes } = boatOf(id);
        if (special) expect(notes.join(" ")).toContain(special.habit);
      }
    }
  });

  it("follows the box of the result card to the notebook, and leaves how a number is written to the learner", () => {
    const entries: readonly CardEntry[] = ([null, "day", "month", "year"] as const).flatMap((time) =>
      [null, 0, 1, 2].map((rule) => ({ time, rule }))
    );
    for (const round of upTo(4)) {
      const boats = boatsOf(round);
      boats.forEach((id, at) => {
        for (const entry of entries) {
          const card = boats.map((one, i) => (i === at ? entry : rightEntry(one)));
          const boxes = fillFromCard(id, entry);
          if (!tariOutcome(boxes)) continue;
          const hint = tariHint(boats, card);
          const { name, special, notes } = boatOf(id);
          const right = rightEntry(id);
          const where = `${name}, ${entry.time} ${entry.rule}`;
          expectClearHint(hint, where);
          expect(hint.explain, where).toContain(`Di kartu “${name}”`);
          const aboutTime = special ? boxes[0].trouble !== null : entry.rule === right.rule;
          const chosen = aboutTime ? entry.time && timeLabel(entry.time) : entry.rule === null ? null : rulesOf(id)[entry.rule];
          expect(hint.explain, where).toContain(chosen ? `kamu memilih “${chosen}”` : `${aboutTime ? "waktunya" : "aturannya"} kamu kosongkan`);
          if (aboutTime) expect(hint.explain, where).toContain(`yang cocok “${timeLabel(right.time!)}”`);
          else if (special) expect(hint.explain, where).toContain(`yang cocok “${rulesOf(id)[right.rule!]}”`);
          else {
            expect(hint.explain, where).toContain(notes[0].slice(0, -1));
            expect(`${hint.explain} ${hint.ask}`, where).not.toMatch(/dengan angka/i);
          }
        }
      });
      // An empty card: the first column goes first
      expect(tariHint(boats, boats.map(() => EMPTY_ENTRY)).explain).toContain(`“${boatOf(boats[0]).name}”`);
    }
  });

  it("asks what decides on the own card, and never names the entry that fits", () => {
    const known = Object.values(DATAKU_SEEDS).map((seed) => ({ sector: seed.sector, name: seed.name, unit: seed.sampleUnit }));
    const datasets = [...known, { sector: known[0].sector, name: "Daftar penerima kursi roda", unit: known[0].unit }];
    const asks = { tipeData: new Set<string>(), aturanValidasi: new Set<string>(), aksesUmum: new Set<string>() };
    for (const dataset of datasets) {
      const preset = getSectorMetadataPresets(dataset.sector);
      for (const { value: tipeData } of TIPE_DATA_OPTIONS) {
        for (const { value: aturanValidasi } of ATURAN_VALIDASI_OPTIONS) {
          for (const { value: aksesUmum } of AKSES_UMUM_OPTIONS) {
            const form = { ...preset, tipeData, aturanValidasi, aksesUmum };
            const { label, invalidField } = evaluateMetadataForm(form, dataset, "ada");
            if (!label) continue;
            const field = invalidField as keyof typeof asks;
            const hint = ownHint(form, field, dataset.unit);
            const where = `${dataset.name}, ${tipeData}, ${aturanValidasi}, ${aksesUmum}`;
            expectClearHint(hint, where);
            const options = { tipeData: TIPE_DATA_OPTIONS, aturanValidasi: ATURAN_VALIDASI_OPTIONS, aksesUmum: AKSES_UMUM_OPTIONS }[field];
            const said = `${hint.explain} ${hint.ask}`;
            expect(said, where).toContain(`“${labelOf(options, form[field])}”`);
            for (const { value, label: other } of options) if (value !== form[field]) expect(said, where).not.toContain(other);
            asks[field].add(field === "tipeData" ? hint.ask.replace(dataset.unit, "") : hint.ask);
            if (field === "tipeData") expect(hint.ask.startsWith("Bisakah"), where).toBe(tipeData.startsWith("Numerik"));
            // A limit for numbers on a column of text holds nothing back in the example, so the hint is about the pair
            if (label === "Penjaganya tidak bisa bekerja." && !tipeData.startsWith("Numerik")) {
              expect(hint.explain, where).toContain("teks tidak punya besar");
              expect(said, where).not.toContain("tertahan");
            }
          }
        }
      }
    }
    expect([asks.tipeData.size, asks.aturanValidasi.size, asks.aksesUmum.size]).toEqual([2, 2, 2]);
  });
});
