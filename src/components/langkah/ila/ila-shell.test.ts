import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  IlaShell,
  IlaSummaryCard,
  NO_MISTAKES,
  createLessonStepStore,
  splitSentences,
  trackMistakes,
  type StorageLike,
} from "./ila-shell";

vi.mock("@/app/belajar/actions", () => ({
  completeLangkah: vi.fn().mockResolvedValue(undefined),
}));

describe("The summary, told sentence by sentence", () => {
  it("splits at the end of a sentence, not at a figure or an abbreviation", () => {
    expect(splitSentences("Mulai dari 0. Harganya 2.500 kg/ha. Baca dulu!")).toEqual([
      "Mulai dari 0.", "Harganya 2.500 kg/ha.", "Baca dulu!",
    ]);
    expect(splitSentences("Untuk mesin, kirim CSV")).toEqual(["Untuk mesin, kirim CSV"]);
  });
});

describe("Wrong tries on one screen", () => {
  /** Every item is one render: the screen, and whether it shows a wrong result. */
  const after = (renders: readonly (readonly [screen: string, wrong: boolean])[]) =>
    renders.reduce((state, [screen, wrong]) => trackMistakes(state, screen, wrong), NO_MISTAKES);
  const wrongTry = (screen: string) => [[screen, false], [screen, true]] as const;

  it("counts a result once, however often it is drawn", () => {
    const twoTries = [...wrongTry("step-0"), ...wrongTry("step-0")];
    expect(after(twoTries).count).toBe(2);
    expect(after([...twoTries, ["step-0", true], ["step-0", true]]).count).toBe(2);
    expect(after([...twoTries, ...wrongTry("step-0")]).count).toBe(3);
  });

  it("starts again on another screen, and forgets the hint that was read", () => {
    const read = { ...after([...wrongTry("step-0"), ...wrongTry("step-0")]), read: { at: 2, explain: "a", ask: "b" } };
    expect(trackMistakes(read, "step-0", false).read).toBe(read.read);
    expect(trackMistakes(read, "step-1", false)).toMatchObject({ count: 0, read: null });
    expect(trackMistakes(read, "step-1", true).count).toBe(1);
  });
});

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

describe("the summary", () => {
  it("fills the progress bar and has no dock, although the step was cleared", () => {
    const html = renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Tes",
        currentStep: 0,
        totalSteps: 4,
        isCompleteView: true,
        primaryLabel: "Selesai",
        onPrimary: () => {},
      } as ComponentProps<typeof IlaShell>,
      createElement(IlaSummaryCard, {
        card: { title: "Tes", art: createElement("div", null, "Ilustrasi"), rule: "Aturan ringkasan.", note: "Catatan konsep." },
        saveState: "saved",
        onRetrySave: () => {},
        nextHref: "/belajar",
        nextLabel: "Lanjut",
        onReplay: () => {},
      }))
    );

    expect(html).toContain("Ringkasan Tes");
    expect(html).toContain('aria-valuenow="4"');
    expect(html).not.toContain("ila-dock");
  });
});

describe("a screen in three moments", () => {
  const screen = (props: Partial<ComponentProps<typeof IlaShell>> = {}) =>
    renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Data dan Statistik",
        currentStep: 0,
        totalSteps: 3,
        moments: { opening: { id: "a", beats: [{ say: "Kurir ^datang." }] }, task: "Berikan kertasnya" },
        primaryLabel: "Serahkan",
        ...props,
      } as ComponentProps<typeof IlaShell>, "KERTAS")
    );

  it("tells what is going on with nothing beside it, and no way on before the last word", () => {
    const markup = screen();
    expect(markup).toContain("Kurir");
    expect(markup).toContain("datang.");
    for (const other of ["KERTAS", "Berikan kertasnya", "Serahkan", "Mulai", "^"]) expect(markup).not.toContain(other);
  });

  it("is over in the summary", () => {
    expect(screen({ isCompleteView: true })).not.toContain("Kurir");
  });
});

describe("the calculator of the shell", () => {
  const render = (props: Partial<ComponentProps<typeof IlaShell>>) =>
    renderToStaticMarkup(
      createElement(IlaShell, {
        title: "Tes",
        currentStep: 0,
        totalSteps: 4,
        instruction: { task: "Hitung.", onStage: "Berapa bagian tiap orang?", how: "Tulis angkanya." },
        primaryLabel: "Kirim",
        onPrimary: () => {},
        ...props,
      } as ComponentProps<typeof IlaShell>,
      createElement("div", null, "Konten"))
    );

  it("stands closed in the top bar, and the first instruction tells where it is", () => {
    const html = render({ howToCount: "Bagi rata." });
    expect(html).toContain('aria-label="Buka kalkulator"');
    expect(html).toContain("Kalkulatornya ada di atas.");
    expect(html).not.toContain("Layar kalkulator");
    expect(render({ howToCount: "Bagi rata.", currentStep: 1 })).not.toContain("Kalkulatornya ada di atas.");
  });

  it("is not there in a Langkah without sums, nor in the summary", () => {
    expect(render({})).not.toContain("alkulator");
    expect(render({ howToCount: "Bagi rata.", isCompleteView: true })).not.toContain("alkulator");
  });
});
