import { readdirSync } from "node:fs";
import { act, createElement, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { completeLangkah } from "@/app/belajar/actions";
import { DEFAULT_DATAKU } from "@/domain/learning/dataku-store";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { useLangkahSaving } from "./use-langkah-saving";

const datakuSaved = vi.hoisted(() => vi.fn());
vi.mock("@/components/langkah/ila/dataku-provider", () => ({
  useDataku: () => ({ dataku: DEFAULT_DATAKU, hasDataku: false, updateDataku: vi.fn(), unsaved: false, datakuSaved }),
}));
vi.mock("@/app/belajar/actions", () => ({ completeLangkah: vi.fn() }));
vi.mock("./use-langkah-saving", () => ({
  useLangkahSaving: vi.fn(() => ({ saveState: "idle", retrySave: vi.fn(), resetSave: vi.fn() })),
}));

const { useLangkahSaving: useRealSaving } = await vi.importActual<typeof import("./use-langkah-saving")>("./use-langkah-saving");

// What the learner sees of it is proven in the browser: e2e/langkah-saving.spec.ts
describe("When a Langkah is saved", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Runs the hook in React. It draws nothing, so this is all React needs of a page. */
  function openLangkah() {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("window", { HTMLIFrameElement: class {} });
    const page = { nodeType: 1, tagName: "DIV", addEventListener() {}, ownerDocument: { addEventListener() {} } };
    const root = createRoot(page as unknown as Element);
    const answers: { arrive: () => void; fail: () => void }[] = [];
    vi.mocked(completeLangkah)
      .mockReset()
      .mockImplementation(() => new Promise((resolve, reject) => answers.push({ arrive: () => resolve(undefined as never), fail: () => reject(new Error()) })));
    const seen = { state: "", replay: () => {} };
    function Player({ done }: { done: boolean }) {
      // A new function on every render
      const { saveState, resetSave } = useRealSaving(7, 2, done, async () => {});
      Object.assign(seen, { state: saveState, replay: resetSave });
      return null;
    }
    const draw = (done: boolean) => root.render(createElement(Player, { done }));
    return {
      seen,
      answers,
      finish: () => act(async () => draw(true)),
      // Both at once, as `handleReplay` does
      replay: () =>
        act(async () => {
          seen.replay();
          draw(false);
        }),
      answer: (send: () => void) => act(async () => send()),
    };
  }

  it("is sent once for a summary, however often that is drawn, and again after a replay", async () => {
    const { seen, answers, finish, replay, answer } = openLangkah();
    await finish();
    await finish();
    expect(completeLangkah).toHaveBeenCalledTimes(1);
    await answer(answers[0].arrive);
    expect(seen.state).toBe("saved");
    await finish();
    expect(completeLangkah).toHaveBeenCalledTimes(1);

    await replay();
    expect(completeLangkah).toHaveBeenCalledTimes(1);
    await finish();
    expect(completeLangkah).toHaveBeenCalledTimes(2);
  });

  it("does not take the answer of the time before for that of a replay", async () => {
    const { seen, answers, finish, replay, answer } = openLangkah();
    await finish();
    await replay();
    await answer(answers[0].fail);
    expect(seen.state).toBe("idle");

    await finish();
    await replay();
    await finish();
    await answer(answers[2].fail);
    expect(seen.state).toBe("error");
    await answer(answers[1].arrive);
    expect(seen.state).toBe("error");
  });
});

describe("What each Langkah saves", () => {
  const WITH_DATAKU = ["4.2", "5.3", "6.2", "7.3"];
  const langkah = readdirSync(import.meta.dirname).flatMap((file) => {
    const [, k, l] = /^langkah-(\d)-(\d)\.tsx$/.exec(file) ?? [];
    return k ? [[Number(k), Number(l)] as const] : [];
  });

  it("covers all 30", () => {
    expect(langkah).toHaveLength(30);
    expect(langkah.every(([k, l]) => builtLangkah(k, l))).toBe(true);
  });

  it.each(langkah)("%i.%i saves itself, and Dataku before it where it has one", async (k, l) => {
    const player: Record<string, ComponentType<Record<string, unknown>>> = await import(`./langkah-${k}-${l}.tsx`);
    vi.mocked(useLangkahSaving).mockClear();
    renderToStaticMarkup(createElement(player[`Langkah${k}${l}`], { title: "Tes", opdName: null, nextHref: "/", nextLabel: "Lanjut" }));
    const before = WITH_DATAKU.includes(`${k}.${l}`) ? [datakuSaved] : [];
    expect(vi.mocked(useLangkahSaving).mock.calls).toEqual([[k, l, false, ...before]]);
  });
});
