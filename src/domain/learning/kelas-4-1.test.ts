import { describe, expect, it } from "vitest";
import {
  COUNTED,
  COUNTED_WORDS,
  DECISIONS,
  DESTINATIONS,
  EMPTY_ANSWER,
  EMPTY_REPAIR,
  FIXERS,
  PLACES,
  RECEIVERS,
  canSendRepair,
  complaintHint,
  complaintResult,
  complaintsMissed,
  complaintsOf,
  deskHint,
  deskOf,
  deskOutcome,
  deskResult,
  gluedFigure,
  isDecided,
  receiverWords,
  repairHint,
  repairOutcome,
  returnedCaseOf,
  shareCaseOf,
  shareHint,
  shareOutcome,
  spotWords,
  truckLoad,
  type Decision,
  type DeskAnswer,
  type DeskTable,
  type Fixer,
  type Receiver,
  type Repair,
} from "./kelas-4-1";
import { expectClearHint } from "./hint-rules";

const ROUNDS = Array.from({ length: 48 }, (_, round) => round);
/** Every way to hand out at least one copy. */
const SHARINGS: readonly (readonly Receiver[])[] = Array.from({ length: 15 }, (_, i) =>
  RECEIVERS.filter((_, bit) => ((i + 1) >> bit) & 1)
);
const decide = (decision: Decision): DeskAnswer => ({ ...EMPTY_ANSWER, decision });
const fix = (figure: number | string, unit: DeskAnswer["unit"] = null): DeskAnswer => ({
  decision: "fix",
  figure: String(figure),
  unit,
});
const tableOf = <K extends DeskTable["kind"]>(round: number, kind: K) =>
  deskOf(round).find((table) => table.kind === kind) as Extract<DeskTable, { kind: K }>;

describe("three people ask for your table", () => {
  it("starts with the case of the card", () => {
    const card = shareCaseOf(0);
    expect(card).toEqual({ figures: [12, 8, 5], late: 2, real: 9 });
    expect(shareOutcome(card, ["bappeda", "camat", "yayasan"])?.label).toBe("4 orang di Pauh Duo pulang tanpa kursi roda.");
  });

  it("keeps everybody in step only through Diskominfo and nobody else", () => {
    for (const round of ROUNDS) {
      const passed = SHARINGS.filter((to) => shareOutcome(shareCaseOf(round), to) === null);
      expect(passed).toEqual([["diskominfo"]]);
    }
  });

  it("tells for every way what happened to each asker, and to nobody else", () => {
    const current = shareCaseOf(0);
    for (const to of SHARINGS) {
      const outcome = shareOutcome(current, to);
      if (!outcome) continue;
      const portal = to.includes("diskominfo");
      for (const [asker, passedOn] of [["yayasan", "sopir truk"], ["bappeda", "belanja"], ["camat", "membacakan"]] as const) {
        const holds = to.includes(asker);
        expect(outcome.why.includes(passedOn), `${to}: ${asker}`).toBe(holds);
        const words = receiverWords(current, to, asker, "done");
        expect(words.includes(holds ? "5" : portal ? "9" : "menunggu"), `${to}: ${words}`).toBe(true);
      }
      expect(outcome.why.includes("masih menunggu")).toBe(!portal && to.length < 3);
      expect(truckLoad(current, to)).toBe(to.includes("yayasan") ? 5 : portal ? 9 : null);
    }
  });

  it("tells in the hint which old figure the first one on the result card still holds", () => {
    const names = { bappeda: "Bappeda", camat: "Camat", yayasan: "Yayasan" };
    for (const round of ROUNDS.slice(0, 5)) {
      const current = shareCaseOf(round);
      for (const to of SHARINGS) {
        const outcome = shareOutcome(current, to);
        if (!outcome) continue;
        const hint = shareHint(current, to);
        expectClearHint(hint, `${round}, ${to}`);
        const first = Object.values(names).find((name) => outcome.why.startsWith(name))!;
        expect(hint.explain).toContain(`${first} memegang salinan dengan angka ${current.figures[current.late]} untuk ${PLACES[current.late]}.`);
        expect(to.map((receiver) => names[receiver as keyof typeof names])).toContain(first);
      }
    }
  });

  it("brings another place with a visible gap on every retry", () => {
    for (const round of ROUNDS) {
      const { figures, late, real } = shareCaseOf(round);
      expect(real - figures[late]).toBeGreaterThanOrEqual(4);
      expect(shareCaseOf(round + 1).late).not.toBe(late);
    }
  });
});

describe("three tables on the desk of Diskominfo", () => {
  it("starts with the case of the card", () => {
    const [chairs, fish, bus] = deskOf(0);
    expect(deskResult(chairs, fix(12)).label).toBe("Yang sampai di Pauh Duo 12 kursi roda, dan masih ada orang yang menunggu.");
    expect(deskResult(chairs, decide("publish")).label).toBe("127 kursi roda datang ke Pauh Duo dan menumpuk.");
    expect(deskResult(fish, decide("publish")).label).toBe("Kolam besar diisi 40 ekor benih ikan.");
    expect(deskResult(bus, decide("return")).label).toBe("Jadwal bus telat, anak-anak menunggu di halte.");
  });

  it("holds one table of each kind, and shows what its kind says", () => {
    for (const round of ROUNDS) {
      const desk = deskOf(round);
      expect(desk.map(({ kind }) => kind).sort()).toEqual(["explained", "glued", "unitless"]);
      const glued = tableOf(round, "glued");
      expect(glued.figures[glued.at]).toBe(gluedFigure(glued.sheets));
      expect(tableOf(round, "unitless")).not.toHaveProperty("unit");
    }
  });

  it("passes with exactly one combination of the three buttons, and never with the one before", () => {
    const passing = (round: number) =>
      DECISIONS.flatMap((a) => DECISIONS.flatMap((b) => DECISIONS.map((c) => [a, b, c]))).filter((decisions) => {
        const results = deskOf(round).map((table, i) =>
          deskResult(table, decisions[i] === "fix" ? fix(table.figures[table.at] + 1, "small") : decide(decisions[i]))
        );
        return deskOutcome(results) === null;
      });
    for (const round of ROUNDS) {
      const right = deskOf(round).map(({ kind }) => (kind === "explained" ? "publish" : "return"));
      expect(passing(round)).toEqual([right]);
      expect(passing(round + 1)).not.toEqual(passing(round));
    }
  });

  it("has a truth that is none of the obvious guesses", () => {
    for (const round of ROUNDS) {
      const { sheets, figures, at } = tableOf(round, "glued");
      const shown = String(figures[at]);
      const guesses = [0, 1, 2].map((i) => Number(shown.slice(0, i) + shown.slice(i + 1)));
      expect([...guesses, ...sheets, Math.round(figures[at] / 10)]).not.toContain(sheets[0] + sheets[1]);
    }
  });

  it("does not pass whatever is typed over a doubtful figure, also when it is true by luck", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      const glued = tableOf(round, "glued");
      const unitless = tableOf(round, "unitless");
      const needed = glued.sheets[0] + glued.sheets[1];
      const meant = unitless.figures[unitless.at];
      for (let figure = 0; figure <= 200; figure++) {
        const result = deskResult(glued, fix(figure));
        expect(result.right).toBe(false);
        expect(result.picture).toBe(figure === needed ? "two-figures" : figure < needed ? "short" : "pile");
        // The next screen asks for this figure
        if (figure !== needed && figure !== Math.abs(needed - figure)) {
          expect(`${result.label} ${result.why}`).not.toMatch(new RegExp(`\\b(${needed}|${Math.abs(needed - figure)})\\b`));
        }
        for (const unit of ["small", "large"] as const) expect(deskResult(unitless, fix(figure, unit)).right).toBe(false);
      }
      expect(deskResult(glued, fix(needed)).label).toBe(
        `Di portal ${needed}, di tabel ${glued.office} masih ${gluedFigure(glued.sheets)}.`
      );
      for (const lucky of [fix(meant, "large"), fix(meant * 1000, "small")]) {
        expect(deskResult(unitless, lucky).why).toContain("kebetulan cocok");
      }
      expect(deskResult(unitless, fix(meant + 1, "large")).picture).toBe("pile");
    }
  });

  it("treats typing the same figure as publishing it", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      for (const table of deskOf(round)) {
        expect(deskResult(table, fix(table.figures[table.at], "small"))).toEqual(deskResult(table, decide("publish")));
      }
      const explained = tableOf(round, "explained");
      expect(deskResult(explained, fix(explained.figures[explained.at] + 3)).right).toBe(false);
    }
  });

  it("tells in the hint what the table shows, and that a filled in figure is a guess", () => {
    for (const round of ROUNDS.slice(0, 4)) {
      for (const table of deskOf(round)) {
        const shown = String(table.figures[table.at]);
        for (const answer of [decide("publish"), decide("return"), fix(shown, "small"), fix(1234, "small"), fix(19, "large")]) {
          if (deskResult(table, answer).right) continue;
          const hint = deskHint(table, answer);
          expectClearHint(hint, `${table.title}, ${answer.decision} ${answer.figure}`);
          expect(hint.explain).toContain(table.title);
          expect(hint.explain).toContain(shown);
          if (table.kind === "explained") expect(hint.explain).toContain(table.note);
          else {
            expect(hint.explain).toContain(table.office);
            expect(hint.explain.includes("tebakan")).toBe(answer.decision === "fix");
          }
        }
      }
    }
  });

  it("waits for a figure, and for a unit where there is none", () => {
    const [chairs, fish] = deskOf(0);
    expect(isDecided(chairs, EMPTY_ANSWER)).toBe(false);
    expect(isDecided(chairs, decide("return"))).toBe(true);
    expect(isDecided(chairs, fix(""))).toBe(false);
    expect(isDecided(chairs, fix(12))).toBe(true);
    expect(isDecided(fish, fix(40))).toBe(false);
    expect(isDecided(fish, fix(40, "large"))).toBe(true);
  });
});

describe("your own table is back", () => {
  const right: Repair = { figure: "19", counted: "without", to: "diskominfo" };

  it("passes with both sheets, who was counted, and Diskominfo", () => {
    expect(repairOutcome(returnedCaseOf(0), right)).toBeNull();
    for (const round of ROUNDS) {
      const current = returnedCaseOf(round);
      expect(current.figures[current.at]).toBe(gluedFigure(current.sheets));
      const passed = COUNTED.flatMap((counted) => DESTINATIONS.map((to) => ({ counted, to }))).filter(
        (rest) => repairOutcome(current, { ...rest, figure: String(current.sheets[0] + current.sheets[1]) }) === null
      );
      expect(passed).toEqual([{ counted: "without", to: "diskominfo" }]);
    }
  });

  it("fails for one sheet only and for the old figure, without telling the sum", () => {
    for (const round of ROUNDS.slice(0, 3)) {
      const current = returnedCaseOf(round);
      const needed = current.sheets[0] + current.sheets[1];
      for (const figure of [...current.sheets, current.figures[current.at], needed + 1]) {
        const outcome = repairOutcome(current, { ...right, figure: String(figure) });
        expect(outcome?.part).toBe("figure");
        expect(`${outcome?.label} ${outcome?.why}`).not.toMatch(new RegExp(`\\b(${needed}|${Math.abs(needed - figure)})\\b`));
      }
    }
  });

  it("leaves the old figure on the portal when Diskominfo is passed by, whatever was repaired", () => {
    for (const to of ["bps", "yayasan"] as const) {
      for (const figure of ["12", "19", "127"]) {
        const outcome = repairOutcome(returnedCaseOf(0), { ...right, figure, to });
        expect(outcome?.part).toBe("to");
        expect(outcome?.label).toContain("127");
      }
    }
  });

  it("tells in the hint about the part of the result card, and never the sum", () => {
    for (const round of ROUNDS.slice(0, 3)) {
      const current = returnedCaseOf(round);
      const needed = current.sheets[0] + current.sheets[1];
      for (const figure of [...current.sheets, current.figures[current.at], needed, needed + 1, 1234]) {
        for (const counted of COUNTED) {
          for (const to of DESTINATIONS) {
            const repair: Repair = { figure: String(figure), counted, to };
            const outcome = repairOutcome(current, repair);
            if (!outcome) continue;
            const hint = repairHint(current, repair, outcome.part);
            expectClearHint(hint, JSON.stringify(repair));
            expect(`${hint.explain} ${hint.ask}`).not.toMatch(new RegExp(`\\b${needed}\\b`));
            if (outcome.part === "to") expect(hint.explain).toContain({ bps: "BPS", yayasan: "Yayasan", diskominfo: "" }[to]);
            if (outcome.part === "counted") expect(hint.explain).toContain(COUNTED_WORDS[counted]);
          }
        }
      }
      const only = repairHint(current, { ...right, figure: String(current.sheets[1]) }, "figure");
      expect(only.explain).toContain("cocok dengan lembar Juli sampai Desember saja");
    }
  });

  it("waits until everything is filled in", () => {
    expect(canSendRepair(EMPTY_REPAIR)).toBe(false);
    expect(canSendRepair({ ...right, figure: "" })).toBe(false);
    expect(canSendRepair({ ...right, counted: null })).toBe(false);
    expect(canSendRepair({ ...right, to: null })).toBe(false);
    expect(canSendRepair(right)).toBe(true);
  });
});

describe("three complaints", () => {
  const send = (round: number, fixers: readonly Fixer[]) =>
    complaintsMissed(complaintsOf(round).map((complaint, i) => complaintResult(complaint, fixers[i])));
  const rightOf = (round: number) => complaintsOf(round).map(({ fixer }) => fixer);

  it("starts with the case of the card", () => {
    expect(complaintsOf(0).map(({ register, sent, portal }) => [register, sent, portal])).toEqual([
      [16, 6, 6],
      [14, 14, 41],
      [30, 30, 30],
    ]);
    expect(rightOf(0)).toEqual(["office", "diskominfo", "bps"]);
    expect(send(0, ["diskominfo", "diskominfo", "diskominfo"])).toBe("Dua keluhan belum beres.");
    expect(complaintResult(complaintsOf(0)[0], "diskominfo").label).toContain("Di tabelmu memang tertulis 6.");
  });

  it("can be worked out from the four places alone", () => {
    for (const round of ROUNDS) {
      const found = complaintsOf(round).map((complaint): Fixer => {
        const [register, sent, portal, template] = (["register", "sent", "portal", "template"] as const).map((spot) =>
          spotWords(complaint, spot)
        );
        if (register.figure !== sent.figure) return "office";
        if (sent.figure !== portal.figure) return "diskominfo";
        expect(template.words).not.toContain(complaint.topic.ways[1]);
        return "bps";
      });
      expect(send(round, found)).toBeNull();
    }
  });

  it("never passes with the same answer three times, nor with the answers of the round before", () => {
    for (const round of ROUNDS) {
      for (const fixer of FIXERS) expect(send(round, [fixer, fixer, fixer])).not.toBeNull();
      expect(send(round + 1, rightOf(round))).not.toBeNull();
    }
  });

  it("follows the figures to the right one in the hint", () => {
    const names: Readonly<Record<Fixer, string>> = { office: "kantormu", diskominfo: "Diskominfo", bps: "BPS" };
    for (const round of ROUNDS) {
      for (const complaint of complaintsOf(round)) {
        const hint = complaintHint(complaint);
        expectClearHint(hint, complaint.topic.name);
        expect(hint.explain).toContain(`Keluhan ${complaint.topic.name}:`);
        expect(hint.explain).toContain(`Jadi ${names[complaint.fixer]} yang`);
        for (const figure of [complaint.sent, complaint.fixer === "office" ? complaint.register : complaint.portal]) {
          expect(hint.explain).toContain(String(figure));
        }
      }
    }
  });

  it("draws every mix, also two of one kind", () => {
    const mixes = new Set(ROUNDS.slice(0, 24).map((round) => rightOf(round).join()));
    expect(mixes.size).toBe(24);
  });

  it("shows the right one beside theirs only after a miss, with a reply that fits the figures", () => {
    for (const round of ROUNDS) {
      for (const complaint of complaintsOf(round)) {
        for (const chosen of FIXERS) {
          const result = complaintResult(complaint, chosen);
          expect(result.right).toBe(chosen === complaint.fixer);
          expect(result.real === undefined).toBe(result.right);
          if (result.right) continue;
          // These replies would be false otherwise
          if (chosen === "office") expect(complaint.sent).toBe(complaint.register);
          if (chosen === "diskominfo") expect(complaint.portal).toBe(complaint.sent);
          if (chosen === "bps") expect(spotWords(complaint, "template").words).toContain(complaint.topic.ways[1]);
        }
      }
    }
  });
});
