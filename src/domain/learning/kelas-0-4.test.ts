import { describe, expect, it } from "vitest";
import {
  BAR_DECISION_SCREENS_0_4,
  HANDOVER_CORRECT_ID,
  HANDOVER_STOPS,
  SCREEN_5_PROMPT,
  SUMMARY_0_4,
  TOTAL_STEPS_0_4,
  createInitialScreenState,
  getDiscoveryFeedbackText,
  getDockFeedback04,
  getExtremeBarId,
  retryScreen04,
  selectOption04,
  submitCommit04,
  submitDiscovery04,
  toggleWhy04,
} from "./kelas-0-4";

describe("kelas-0-4 domain data integrity", () => {
  it("defines 5 interactive screens", () => {
    expect(TOTAL_STEPS_0_4).toBe(5);
    expect(BAR_DECISION_SCREENS_0_4).toHaveLength(4);
    expect(HANDOVER_STOPS).toHaveLength(4);
  });

  it("asks whether the typo moves the decision, with at least one case where it does not", () => {
    // Which kecamatan the leader takes from the typed table, and which one the true figure gives.
    const trueValues: Record<string, readonly [string, number]> = {
      "typo-shift": ["sangir-jujuan", 64],
      "typo-same": ["sungai-pagu", 89],
      "transfer-education": ["pauh-duo", 11],
    };
    for (const screen of BAR_DECISION_SCREENS_0_4.slice(1)) {
      const [typoId, value] = trueValues[screen.id];
      const trueBars = screen.bars.map((bar) => (bar.id === typoId ? { ...bar, value } : bar));
      const real = getExtremeBarId(trueBars, screen.direction);
      const seen = getExtremeBarId(screen.bars, screen.direction);
      expect(screen.correctId).toBe(real === seen ? "stays" : `to-${seen}`);
    }
    expect(BAR_DECISION_SCREENS_0_4.some((screen) => screen.correctId === "stays")).toBe(true);
    expect(BAR_DECISION_SCREENS_0_4[0].correctId).toBe(
      getExtremeBarId(BAR_DECISION_SCREENS_0_4[0].bars, "lowest")
    );
  });

  it("ensures every typo screen explicitly states the leader only sees the submitted table", () => {
    const typoScreens = BAR_DECISION_SCREENS_0_4.slice(1);
    for (const screen of typoScreens) {
      expect(screen.tableTitle).toBe("Tabel yang diterima pimpinan");
      expect(screen.prompt.toLowerCase()).toContain("tidak tahu angka aslinya");
      expect(screen.prompt.toLowerCase()).toContain("hanya melihat tabel ini");
    }
    expect(SCREEN_5_PROMPT.toLowerCase()).not.toContain("walidata");
    expect(SCREEN_5_PROMPT.toLowerCase()).not.toContain("pimpinan");
    const opdStop = HANDOVER_STOPS.find((stop) => stop.id === HANDOVER_CORRECT_ID);
    expect(opdStop?.title.toLowerCase()).not.toContain("kamu");
    expect(opdStop?.title.toLowerCase()).not.toContain("produsen data");
  });

  it("keeps Step 2 Sungai Pagu 81% comparison factually accurate against Sangir 84%", () => {
    const step2Why = BAR_DECISION_SCREENS_0_4[2].rightWhyText;
    expect(step2Why.toLowerCase()).not.toContain("lebih tinggi daripada kecamatan lain");
    expect(step2Why).toContain("64%");
  });

  it("keeps the right judgement out of a fixed position and explains every wrong one", () => {
    const positions = BAR_DECISION_SCREENS_0_4.slice(1).map((screen) =>
      screen.choices?.findIndex((choice) => choice.id === screen.correctId)
    );
    expect(new Set(positions).size).toBeGreaterThan(1);
    expect(positions).not.toContain(-1);
    for (const screen of BAR_DECISION_SCREENS_0_4.slice(1)) {
      for (const choice of screen.choices ?? []) {
        expect(Boolean(choice.whyWrong)).toBe(choice.id !== screen.correctId);
      }
    }
    expect(HANDOVER_CORRECT_ID).toBe("opd");
  });

  it("uses official Statistik Sektoral title and scoped pemanfaatan data keywords in summary", () => {
    expect(SUMMARY_0_4.conceptTitle).toBe("Statistik Sektoral");
    const note = SUMMARY_0_4.conceptNote.toLowerCase();
    expect(note).toContain("statistik sektoral");
    expect(note).toContain("perencanaan");
    expect(note).toContain("kebijakan");
    expect(note).not.toContain("monitoring");
    expect(note).not.toContain("evaluasi");
  });
});

describe("kelas-0-4 interaction state machine", () => {
  it("accepts any pick on open_discovery screen with calm info reveal", () => {
    const start = createInitialScreenState();
    expect(submitDiscovery04(start).status).toBe("idle");

    const picked = selectOption04(start, "sangir");
    const done = submitDiscovery04(picked);
    expect(done.status).toBe("info");
    expect(done.wrongAttempts).toBe(0);

    const feedback = getDockFeedback04(0, done);
    expect(feedback?.kind).toBe("info");
    expect(feedback?.label).toContain("Sangir Jujuan");
    expect(feedback?.label).toContain("64%");
    expect(getDiscoveryFeedbackText("sangir-jujuan")).toContain("64%");
  });

  it("locks choices on wrong commit and shows the consequence of the chosen judgement", () => {
    const screen = BAR_DECISION_SCREENS_0_4[1];
    const s0 = selectOption04(createInitialScreenState(), "stays");

    const wrong1 = submitCommit04(s0, screen.correctId);
    expect(wrong1.status).toBe("wrong");
    expect(wrong1.wrongAttempts).toBe(1);
    expect(selectOption04(wrong1, screen.correctId).selectedId).toBe("stays");

    const fb1 = getDockFeedback04(1, wrong1);
    expect(fb1?.label).toBe("Belum tepat.");
    expect(fb1?.whyText).toBe(screen.choices?.find((c) => c.id === "stays")?.whyWrong);
    expect(fb1?.whyText).not.toContain("Koto Parik");

    const retried = retryScreen04(wrong1);
    expect(retried.status).toBe("idle");
    expect(retried.selectedId).toBeNull();

    const wrong2 = submitCommit04(selectOption04(retried, "to-sungai-pagu"), screen.correctId);
    expect(wrong2.wrongAttempts).toBe(2);
    expect(getDockFeedback04(1, wrong2)?.whyText).not.toBe(fb1?.whyText);
    expect(toggleWhy04(wrong2).whyOpen).toBe(true);
  });

  it("returns right feedback with Kenapa? on correct commit and keeps dock empty while idle", () => {
    const idle = createInitialScreenState();
    expect(getDockFeedback04(2, idle)).toBeNull();

    const correct = submitCommit04(selectOption04(idle, "stays"), "stays");
    expect(correct.status).toBe("right");
    expect(selectOption04(correct, "to-sungai-pagu").selectedId).toBe("stays");

    const fb = getDockFeedback04(2, correct);
    expect(fb?.kind).toBe("right");
    expect(fb?.label).toBe("Tepat!");
    expect(fb?.showWhy).toBe(true);
    expect(fb?.whyText).toContain("64%");
  });

  it("evaluates handover screen 5 correctly", () => {
    const wrong = submitCommit04(selectOption04(createInitialScreenState(), "walidata"), HANDOVER_CORRECT_ID);
    expect(wrong.status).toBe("wrong");
    expect(getDockFeedback04(4, wrong)?.label).toBe("Belum tepat.");

    const right = submitCommit04(
      selectOption04(retryScreen04(wrong), "opd"),
      HANDOVER_CORRECT_ID
    );
    expect(right.status).toBe("right");
    expect(getDockFeedback04(4, right)?.label).toBe("Tepat!");
    expect(getDockFeedback04(4, right)?.whyText?.toLowerCase()).toContain("produsen data");
  });
});
