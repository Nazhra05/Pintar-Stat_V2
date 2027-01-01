import { useCallback, useEffect, useRef, useState } from "react";
import { completeLangkah } from "@/app/belajar/actions";

/**
 * Saves the Langkah as done, once, when its summary opens. What `before` sends has to arrive first; if it fails, the
 * Langkah is not done and `retrySave` starts with it again.
 */
export function useLangkahSaving(kelas: number, langkah: number, isCompleteView: boolean, before?: () => Promise<void>) {
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  // The save of this summary: it starts by itself only once, and an answer from before a replay no longer counts
  const latest = useRef<symbol>(undefined);

  const save = useCallback(async () => {
    const own = Symbol();
    latest.current = own;
    let outcome: "saved" | "error" = "saved";
    try {
      await before?.();
      await completeLangkah(kelas, langkah);
    } catch {
      outcome = "error";
    }
    if (latest.current === own) setSaveState(outcome);
  }, [kelas, langkah, before]);

  useEffect(() => {
    if (isCompleteView && !latest.current) void save();
  }, [isCompleteView, save]);

  return {
    saveState,
    retrySave: () => {
      setSaveState("saving");
      void save();
    },
    /** For a replay: the next summary saves again. */
    resetSave: () => {
      latest.current = undefined;
      setSaveState("idle");
    },
  };
}
