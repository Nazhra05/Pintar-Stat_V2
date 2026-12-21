import { describe, expect, it } from "vitest";
import {
  DISCOVERY_CHOICES,
  DISCOVERY_LOG_ROWS,
  INITIAL_TRANSFER_STATE,
  INITIAL_TRIAGE_STATE,
  TOTAL_STEPS,
  TRANSFER_CHOICES,
  TRANSFER_LOGS,
  TRIAGE_CARDS,
  createInitialTriageState,
  evaluateDiscoveryChoice,
  evaluateTriageDrop,
  isTriageComplete,
  retryTransfer,
  selectTransferChoice,
  submitTransfer,
} from "./kelas-0-1";

describe("kelas-0-1 domain invariants", () => {
  it("defines 4 lesson screens and 6 discovery log rows", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(DISCOVERY_LOG_ROWS).toHaveLength(6);
    expect(DISCOVERY_CHOICES.map((c) => c.id)).toEqual(["bisa", "belum"]);
    for (const row of DISCOVERY_LOG_ROWS) {
      expect(row.applicant.trim().length).toBeGreaterThan(0);
      expect(row.kecamatan.trim().length).toBeGreaterThan(0);
      expect(row.businessType.trim().length).toBeGreaterThan(0);
    }
  });

  it("orders 6 unique triage cards with balanced, non-alternating buckets and no 3 consecutive matches", () => {
    expect(TRIAGE_CARDS).toHaveLength(6);
    const ids = new Set(TRIAGE_CARDS.map((card) => card.id));
    expect(ids.size).toBe(6);

    const buckets = TRIAGE_CARDS.map((card) => card.bucket);
    const mentahCount = buckets.filter((b) => b === "mentah").length;
    const ringkasanCount = buckets.filter((b) => b === "ringkasan").length;
    expect(mentahCount).toBe(3);
    expect(ringkasanCount).toBe(3);

    let strictlyAlternating = true;
    for (let i = 1; i < buckets.length; i += 1) {
      if (buckets[i] === buckets[i - 1]) {
        strictlyAlternating = false;
      }
      if (i >= 2 && buckets[i] === buckets[i - 1] && buckets[i - 1] === buckets[i - 2]) {
        throw new Error(`Found 3 consecutive identical buckets at index ${i}`);
      }
    }
    expect(strictlyAlternating).toBe(false);
  });

  it("keeps wrong-hint copy free of spoilers and forbidden symbols", () => {
    for (const card of TRIAGE_CARDS) {
      const lowerHint = card.wrongWhyNoSpoiler.toLowerCase();
      if (card.bucket === "ringkasan") {
        expect(lowerHint).not.toContain("ringkasan");
        expect(lowerHint).not.toContain("statistik");
      } else {
        expect(lowerHint).not.toContain("mentah");
      }
      expect(card.rightWhy).not.toMatch(/[·✓✕]/);
      expect(card.wrongWhyNoSpoiler).not.toMatch(/[·✓✕]/);
    }

    expect(TRANSFER_LOGS).toHaveLength(7);
    expect(TRANSFER_CHOICES.map((c) => c.id)).toEqual(["mentah", "ringkasan"]);
    const transferWrong = submitTransfer(selectTransferChoice(INITIAL_TRANSFER_STATE, "ringkasan"));
    const transferWrong2 = submitTransfer(
      selectTransferChoice(retryTransfer(transferWrong), "ringkasan")
    );
    expect(transferWrong2.feedback?.whyText?.toLowerCase()).not.toContain("mentah");
  });
});

describe("screen 1 open_discovery", () => {
  it("accepts either discovery choice with calm info reveal", () => {
    const bisa = evaluateDiscoveryChoice("bisa");
    const belum = evaluateDiscoveryChoice("belum");

    expect(bisa.kind).toBe("info");
    expect(bisa.showWhy).toBe(true);
    expect(bisa.whyText.length).toBeGreaterThan(20);

    expect(belum.kind).toBe("info");
    expect(belum.showWhy).toBe(true);
    expect(belum.whyText.length).toBeGreaterThan(20);
  });
});

describe("screen 2 direct_instant triage", () => {
  it("keeps card active on wrong drop and unlocks Kenapa only on 2nd miss of that card", () => {
    const firstCard = TRIAGE_CARDS[0];
    expect(firstCard.bucket).toBe("ringkasan");

    const miss1 = evaluateTriageDrop(INITIAL_TRIAGE_STATE, "mentah");
    expect(miss1.activeIndex).toBe(0);
    expect(miss1.placed.mentah).toHaveLength(0);
    expect(miss1.placed.ringkasan).toHaveLength(0);
    expect(miss1.missesByCard[firstCard.id]).toBe(1);
    expect(miss1.feedback?.kind).toBe("wrong");
    expect(miss1.feedback?.label).toBe("Belum tepat.");
    expect(miss1.feedback?.showWhy).toBe(false);

    const miss2 = evaluateTriageDrop(miss1, "mentah");
    expect(miss2.activeIndex).toBe(0);
    expect(miss2.missesByCard[firstCard.id]).toBe(2);
    expect(miss2.feedback?.kind).toBe("wrong");
    expect(miss2.feedback?.showWhy).toBe(true);
    expect(miss2.feedback?.whyText).toBe(firstCard.wrongWhyNoSpoiler);
  });

  it("places card immediately on right drop, advances index, and isolates miss counts per card", () => {
    const card0 = TRIAGE_CARDS[0];
    const card1 = TRIAGE_CARDS[1];

    let state = evaluateTriageDrop(createInitialTriageState(), "mentah");
    state = evaluateTriageDrop(state, "mentah");
    expect(state.feedback?.showWhy).toBe(true);

    state = evaluateTriageDrop(state, card0.bucket);
    expect(state.activeIndex).toBe(1);
    expect(state.placed.ringkasan).toEqual([card0.id]);
    expect(state.feedback?.kind).toBe("right");
    expect(state.feedback?.label).toBe("Tepat!");
    expect(state.feedback?.showWhy).toBe(true);
    expect(state.feedback?.whyText).toBe(card0.rightWhy);

    // Miss on card 1 starts at 1, so Kenapa stays hidden
    state = evaluateTriageDrop(state, "ringkasan");
    expect(state.activeIndex).toBe(1);
    expect(state.missesByCard[card1.id]).toBe(1);
    expect(state.feedback?.showWhy).toBe(false);
  });

  it("completes cleanly when all 6 cards are sorted and ignores extra drops", () => {
    let state = createInitialTriageState();
    for (const card of TRIAGE_CARDS) {
      state = evaluateTriageDrop(state, card.bucket);
    }

    expect(isTriageComplete(state)).toBe(true);
    expect(state.placed.mentah).toHaveLength(3);
    expect(state.placed.ringkasan).toHaveLength(3);

    const afterDone = evaluateTriageDrop(state, "mentah");
    expect(afterDone).toBe(state);
  });
});

describe("screen 3 explicit_commit transfer", () => {
  it("ignores submit when no option is selected", () => {
    const result = submitTransfer(INITIAL_TRANSFER_STATE);
    expect(result).toBe(INITIAL_TRANSFER_STATE);
  });

  it("locks on wrong attempt #1 without Kenapa, unlocks on retry, shows Kenapa on attempt #2+", () => {
    const pickedWrong = selectTransferChoice(INITIAL_TRANSFER_STATE, "ringkasan");
    const wrong1 = submitTransfer(pickedWrong);

    expect(wrong1.locked).toBe(true);
    expect(wrong1.solved).toBe(false);
    expect(wrong1.attempts).toBe(1);
    expect(wrong1.feedback?.kind).toBe("wrong");
    expect(wrong1.feedback?.label).toBe("Belum tepat.");
    expect(wrong1.feedback?.showWhy).toBe(false);

    // Changing selection while locked is ignored
    expect(selectTransferChoice(wrong1, "mentah")).toBe(wrong1);

    const retried = retryTransfer(wrong1);
    expect(retried.locked).toBe(false);
    expect(retried.selected).toBeNull();
    expect(retried.attempts).toBe(1);
    expect(retried.feedback).toBeNull();

    const wrong2 = submitTransfer(selectTransferChoice(retried, "ringkasan"));
    expect(wrong2.locked).toBe(true);
    expect(wrong2.attempts).toBe(2);
    expect(wrong2.feedback?.kind).toBe("wrong");
    expect(wrong2.feedback?.showWhy).toBe(true);
    expect(wrong2.feedback?.whyText).toBeTruthy();

    const retried2 = retryTransfer(wrong2);
    const right = submitTransfer(selectTransferChoice(retried2, "mentah"));
    expect(right.solved).toBe(true);
    expect(right.locked).toBe(true);
    expect(right.feedback?.kind).toBe("right");
    expect(right.feedback?.label).toBe("Tepat!");
    expect(right.feedback?.showWhy).toBe(true);
  });
});
