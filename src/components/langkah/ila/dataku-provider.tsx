"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { saveDataku } from "@/app/belajar/actions";
import { DEFAULT_DATAKU, type DatakuState } from "@/domain/learning/dataku-store";

interface DatakuAccess {
  /** The example of Dinas Kesehatan as long as the learner has chosen nothing. */
  readonly dataku: DatakuState;
  readonly hasDataku: boolean;
  /** Shows the change at once and sends it to the server. Name only the parts that change. */
  readonly updateDataku: (patch: Partial<DatakuState>) => void;
  /** Whether the last change did not reach the server. */
  readonly unsaved: boolean;
  /** Resolves when the server has everything, and sends again what did not arrive. */
  readonly datakuSaved: () => Promise<void>;
}

const DatakuContext = createContext<DatakuAccess | null>(null);

export function DatakuProvider({ stored, children }: { readonly stored: DatakuState | null; readonly children: ReactNode }) {
  const [current, setCurrent] = useState(stored);
  const [unsaved, setUnsaved] = useState(false);
  const waiting = useRef<Partial<DatakuState>>({});
  const lastRun = useRef<Promise<void>>(Promise.resolve());

  const datakuSaved = useCallback(() => {
    const send = async () => {
      const patch = waiting.current;
      if (Object.keys(patch).length === 0) return;
      try {
        await saveDataku(patch);
      } catch (error) {
        setUnsaved(true);
        throw error;
      }
      if (waiting.current === patch) waiting.current = {};
      setUnsaved(false);
    };
    // One after the other, also after a failed one
    lastRun.current = lastRun.current.then(send, send);
    return lastRun.current;
  }, []);

  const updateDataku = useCallback(
    (patch: Partial<DatakuState>) => {
      setCurrent((now) => ({ ...(now ?? DEFAULT_DATAKU), ...patch }));
      waiting.current = { ...waiting.current, ...patch };
      // A failure is kept in `unsaved`; the summary of the Langkah sends it again
      datakuSaved().catch(() => {});
    },
    [datakuSaved],
  );

  const value = useMemo(
    () => ({ dataku: current ?? DEFAULT_DATAKU, hasDataku: current !== null, updateDataku, unsaved, datakuSaved }),
    [current, updateDataku, unsaved, datakuSaved],
  );
  return <DatakuContext value={value}>{children}</DatakuContext>;
}

export function useDataku() {
  const access = useContext(DatakuContext);
  if (!access) throw new Error("useDataku needs a DatakuProvider");
  return access;
}
