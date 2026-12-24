import type { PanInfo } from "motion/react";

/** The position of the element under the finger while something is dragged; null beside all of them. */
export function dropTargetAt(targets: Iterable<Element> | undefined, info: PanInfo): number | null {
  const x = info.point.x - window.scrollX;
  const y = info.point.y - window.scrollY;
  const at = [...(targets ?? [])].findIndex((target) => {
    const box = target.getBoundingClientRect();
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  });
  return at < 0 ? null : at;
}
