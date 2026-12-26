import { useEffect } from "react";

/** Fetches pictures that only show after an answer, so that they are there at once. */
export function usePicturesReady(sources: readonly string[]) {
  const list = sources.join(" ");
  useEffect(() => {
    for (const src of list.split(" ")) new Image().src = src;
  }, [list]);
}
