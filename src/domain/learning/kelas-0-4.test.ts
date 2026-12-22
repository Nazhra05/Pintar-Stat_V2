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

  it("matches each screen correctId with the extreme value in its submitted table", () => {
    for (const screen of BAR_DECISION_SCREENS_0_4) {
      expect(getExtremeBarId(screen.bars, screen.direction)).toBe(screen.correctId);
    }
  });

  it("ensures every typo screen explicitly states the leader only sees the submitted table", () => {
    const typoScreens = BAR_DECISION_SCREENS_0_4.slice(1);
    for (const screen of typoScreens) {
      expect(screen.tableTitle).toBe("Tabel yang diterima pimpinan");
      expect(screen.prompt.toLowerCase()).toContain("tidak tahu angka aslinya");
      expect(screen.prompt.toLowerCase()).toMatch(/hanya melihat tabel (di bawah )?ini/);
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
    expect(step2Why).toContain("84%");
    expect(step2Why).toContain("64%");
  });

  it("covers the expected correct answers for screens 1 through 5", () => {
    expect(BAR_DECISION_SCREENS_0_4[0].correctId).toBe("sangir-jujuan");
    expect(BAR_DECISION_SCREENS_0_4[1].correctId).toBe("koto-parik");
    expect(BAR_DECISION_SCREENS_0_4[2].correctId).toBe("sangir-jujuan");
    expect(BAR_DECISION_SCREENS_0_4[3].correctId).toBe("sungai-pagu");
    expect(HANDOVER_CORRECT_ID).toBe("opd");
  });

  it("provides 3 candidate options including the correct answer on typo screens", () => {
    for (const screen of BAR_DECISION_SCREENS_0_4.slice(1)) {
      expect(screen.candidates).toHaveLength(3);
      expect(screen.candidates?.some((c) => c.id === screen.correctId)).toBe(true);
    }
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

  it("locks choices on wrong commit and shows diagnostic why on attempt #1", () => {
    const correctId = BAR_DECISION_SCREENS_0_4[1].correctId;
    const s0 = selectOption04(createInitialScreenState(), "sangir-jujuan");

    const wrong1 = submitCommit04(s0, correctId);
    expect(wrong1.status).toBe("wrong");
    expect(wrong1.wrongAttempts).toBe(1);
    expect(selectOption04(wrong1, "koto-parik").selectedId).toBe("sangir-jujuan");

    const fb1 = getDockFeedback04(1, wrong1);
    expect(fb1?.kind).toBe("wrong");
    expect(fb1?.label).toBe("Belum tepat.");
    expect(fb1?.showWhy).toBe(true);
    expect(fb1?.whyText?.toLowerCase()).not.toContain("koto parik");

    const retried = retryScreen04(wrong1);
    expect(retried.status).toBe("idle");
    expect(retried.selectedId).toBeNull();
    expect(retried.wrongAttempts).toBe(1);

    const wrong2 = submitCommit04(selectOption04(retried, "pauh-duo"), correctId);
    expect(wrong2.status).toBe("wrong");
    expect(wrong2.wrongAttempts).toBe(2);

    const fb2 = getDockFeedback04(1, wrong2);
    expect(fb2?.kind).toBe("wrong");
    expect(fb2?.showWhy).toBe(true);
    expect(fb2?.whyText?.toLowerCase()).not.toContain("koto parik");

    const opened = toggleWhy04(wrong2);
    expect(opened.whyOpen).toBe(true);
  });

  it("returns right feedback with Kenapa? on correct commit and keeps dock empty while idle", () => {
    const idle = createInitialScreenState();
    expect(getDockFeedback04(2, idle)).toBeNull();

    const correct = submitCommit04(selectOption04(idle, "sangir-jujuan"), "sangir-jujuan");
    expect(correct.status).toBe("right");
    expect(selectOption04(correct, "sungai-pagu").selectedId).toBe("sangir-jujuan");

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
