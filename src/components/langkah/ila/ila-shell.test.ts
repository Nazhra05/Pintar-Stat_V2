import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  IlaShell,
  IlaSummaryCard,
  createLessonStepStore,
  type StorageLike,
} from "./ila-shell";
import {
  HARVEST_DROP_QUESTION,
  createInitialChoiceState,
  selectChoice,
  submitChoice,
} from "@/domain/learning/kelas-2-4";

vi.mock("@/app/belajar/actions", () => ({
  completeLangkah: vi.fn().mockResolvedValue(undefined),
}));

import { resolveLangkah24Dock } from "@/components/langkah/langkah-2-4";

describe("IlaShell feedback rendering", () => {
  it("shows the reason of a right answer once the screen is solved, and keeps it behind Kenapa? before", () => {
    const render = (primaryDisabled: boolean) =>
      renderToStaticMarkup(
        createElement(IlaShell, {
          title: "Tes",
          currentStep: 1,
          totalSteps: 4,
          feedback: { kind: "right", label: "Tepat!", showWhy: true, whyText: "Karena satuannya sama." },
          whyOpen: false,
          onToggleWhy: () => {},
          primaryLabel: "Lanjut",
          primaryDisabled,
          onPrimary: () => {},
        } as ComponentProps<typeof IlaShell>,
        createElement("div", null, "Konten"))
      );
    expect(render(false)).toContain("Karena satuannya sama.");
    expect(render(false)).not.toContain("Kenapa?");
    expect(render(true)).not.toContain("Karena satuannya sama.");
    expect(render(true)).toContain("Kenapa?");
  });

  it("renders ila-why-btn--info when feedback.kind is info and Kenapa? toggle is present", () => {
    const html = renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Tes",
        currentStep: 0,
        totalSteps: 4,
        feedback: {
          kind: "info",
          label: "Catatan penting.",
          showWhy: true,
          whyText: "Penjelasan info.",
        },
        whyOpen: false,
        onToggleWhy: () => {},
        primaryLabel: "Lanjut",
        onPrimary: () => {},
      } as ComponentProps<typeof IlaShell>,
      createElement("div", null, "Konten"))
    );

    expect(html).toContain("ila-why-btn--info");
    expect(html).not.toContain("ila-why-btn--wrong");
  });

  it("renders diagnostic whyText immediately when provided without a collapsed Kenapa? toggle", () => {
    const htmlWithoutShowWhy = renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Tes",
        currentStep: 1,
        totalSteps: 4,
        feedback: {
          kind: "wrong",
          label: "Belum tepat.",
          whyText: "Angka pembagi harus menggunakan populasi total.",
        },
        primaryLabel: "Coba lagi",
        onPrimary: () => {},
      } as ComponentProps<typeof IlaShell>,
      createElement("div", null, "Konten"))
    );

    expect(htmlWithoutShowWhy).toContain("ila-why-panel");
    expect(htmlWithoutShowWhy).toContain("Angka pembagi harus menggunakan populasi total.");
    expect(htmlWithoutShowWhy).not.toContain("Kenapa?");

    const htmlWithShowWhyTrue = renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Tes",
        currentStep: 1,
        totalSteps: 4,
        feedback: {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: true,
          whyText: "Perhatikan satuan pada sumbu vertikal.",
        },
        primaryLabel: "Coba lagi",
        onPrimary: () => {},
      } as ComponentProps<typeof IlaShell>,
      createElement("div", null, "Konten"))
    );

    expect(htmlWithShowWhyTrue).toContain("ila-why-panel");
    expect(htmlWithShowWhyTrue).toContain("Perhatikan satuan pada sumbu vertikal.");
    expect(htmlWithShowWhyTrue).not.toContain("Kenapa?");
  });

  it("keeps the reason of a mistake hidden at first, then behind Kenapa?", () => {
    const hiddenFirstAttempt = renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Tes",
        currentStep: 1,
        totalSteps: 4,
        feedback: {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: false,
          whyText: "Masih tersembunyi pada percobaan pertama.",
        },
        whyOpen: false,
        onToggleWhy: () => {},
        primaryLabel: "Coba lagi",
        onPrimary: () => {},
      } as ComponentProps<typeof IlaShell>,
      createElement("div", null, "Konten"))
    );

    expect(hiddenFirstAttempt).not.toContain("ila-why-panel");
    expect(hiddenFirstAttempt).not.toContain("Kenapa?");

    const collapsedToggle = renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Tes",
        currentStep: 1,
        totalSteps: 4,
        feedback: {
          kind: "wrong",
          label: "Belum tepat.",
          showWhy: true,
          whyText: "Penjelasan jawaban benar.",
        },
        whyOpen: false,
        onToggleWhy: () => {},
        primaryLabel: "Lanjut",
        onPrimary: () => {},
      } as ComponentProps<typeof IlaShell>,
      createElement("div", null, "Konten"))
    );

    expect(collapsedToggle).not.toContain("ila-why-panel");
    expect(collapsedToggle).toContain("ila-why-btn--wrong");
    expect(collapsedToggle).toContain("Kenapa?");
  });
});

describe("useLessonStepPersistence store", () => {
  it("falls back to in-memory step state when localStorage throws", () => {
    const throwingStorage: StorageLike = {
      getItem() {
        throw new Error("SecurityError: storage blocked");
      },
      setItem() {
        throw new Error("QuotaExceededError: storage blocked");
      },
      removeItem() {
        throw new Error("SecurityError: storage blocked");
      },
    };

    const store = createLessonStepStore(() => throwingStorage);
    const key = "ila-progress:kelas-2-4";

    expect(store.readStep(key, 4)).toBe(0);

    store.writeStep(key, 4, 1);
    expect(store.readStep(key, 4)).toBe(1);

    store.writeStep(key, 4, 3);
    expect(store.readStep(key, 4)).toBe(3);

    store.clearStep(key);
    expect(store.readStep(key, 4)).toBe(0);
  });

  it("falls back to in-memory step state when storage getter itself throws", () => {
    const store = createLessonStepStore(() => {
      throw new Error("SecurityError: access denied");
    });
    const key = "ila-progress:kelas-0-1";

    store.writeStep(key, 3, 2);
    expect(store.readStep(key, 3)).toBe(2);

    store.clearStep(key);
    expect(store.readStep(key, 3)).toBe(0);
  });

  it("persists steps and clears storage cleanly on completion so revisits start at step 0", () => {
    const backing = new Map<string, string>();
    const storage: StorageLike = {
      getItem: (k) => backing.get(k) ?? null,
      setItem: (k, v) => {
        backing.set(k, v);
      },
      removeItem: (k) => {
        backing.delete(k);
      },
    };

    const store = createLessonStepStore(() => storage);
    const key = "ila-progress:kelas-2-4";
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.writeStep(key, 4, 2);
    expect(backing.get(key)).toBe("2");
    expect(store.readStep(key, 4)).toBe(2);

    // Clearing on summary entry removes persisted key and resets to 0.
    store.clearStep(key);
    expect(backing.has(key)).toBe(false);
    expect(store.readStep(key, 4)).toBe(0);
    expect(listener).toHaveBeenCalledTimes(2);

    // Legacy callers writing step === totalSteps also clear cleanly without trapping.
    store.writeStep(key, 4, 3);
    expect(backing.get(key)).toBe("3");
    store.writeStep(key, 4, 4);
    expect(backing.has(key)).toBe(false);
    expect(store.readStep(key, 4)).toBe(0);

    unsubscribe();
  });

  it("keeps cleared state at 0 even if localStorage.removeItem throws while stale data exists", () => {
    const backing = new Map<string, string>([["ila-progress:kelas-2-4", "3"]]);
    const partialThrowStorage: StorageLike = {
      getItem: (k) => backing.get(k) ?? null,
      setItem: (k, v) => {
        backing.set(k, v);
      },
      removeItem: () => {
        throw new Error("removeItem blocked");
      },
    };

    const store = createLessonStepStore(() => partialThrowStorage);
    const key = "ila-progress:kelas-2-4";

    expect(store.readStep(key, 4)).toBe(3);
    store.clearStep(key);
    expect(store.readStep(key, 4)).toBe(0);
  });
});

describe("Langkah24 summary reachability", () => {
  it("transitions from step 3 right answer to summary while clearing persisted step", () => {
    const backing = new Map<string, string>();
    const store = createLessonStepStore(() => ({
      getItem: (k) => backing.get(k) ?? null,
      setItem: (k, v) => {
        backing.set(k, v);
      },
      removeItem: (k) => {
        backing.delete(k);
      },
    }));

    const key = "ila-progress:kelas-2-4";
    store.writeStep(key, 4, 3);

    const step4Right = submitChoice(
      selectChoice(createInitialChoiceState(), HARVEST_DROP_QUESTION.correctId),
      HARVEST_DROP_QUESTION
    );

    const dock = resolveLangkah24Dock({
      currentStep: store.readStep(key, 4),
      bothModesViewed: true,
      step2State: createInitialChoiceState(),
      step3State: createInitialChoiceState(),
      step4State: step4Right,
    });

    expect(dock.primaryLabel).toBe("Lihat ringkasan");
    expect(dock.primaryDisabled).toBe(false);
    expect(dock.primaryAction).toBe("show-summary");

    // Entering summary clears persisted step to 0 while separate showSummary state stays true.
    let showSummary = false;
    if (dock.primaryAction === "show-summary") {
      showSummary = true;
      store.clearStep(key);
    }

    expect(showSummary).toBe(true);
    expect(store.readStep(key, 4)).toBe(0);
    expect(backing.has(key)).toBe(false);

    // IlaShell renders IlaSummaryCard cleanly at isCompleteView=true even with currentStep=0.
    const summaryHtml = renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Perubahan dan Pertumbuhan",
        currentStep: store.readStep(key, 4),
        totalSteps: 4,
        isCompleteView: showSummary,
        primaryLabel: "Selesai",
        onPrimary: () => {},
      } as ComponentProps<typeof IlaShell>,
      createElement(IlaSummaryCard, {
          conceptTitle: "Perubahan dan Pertumbuhan",
          visual: createElement("div", null, "Ilustrasi"),
          ruleText: "Aturan ringkasan.",
          conceptNote: "Catatan konsep.",
          saveState: "saved",
          onRetrySave: () => {},
          nextHref: "/belajar",
          nextLabel: "Lanjut",
          onReplay: () => {},
        }))
    );

    expect(summaryHtml).toContain("Ringkasan Perubahan dan Pertumbuhan");
    expect(summaryHtml).toContain('aria-valuenow="4"');
    expect(summaryHtml).not.toContain("ila-dock");
  });
});
