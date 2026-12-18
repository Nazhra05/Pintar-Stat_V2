// Which drop target a dragged object is over: the one it covers most. Measuring the
// object's area, not the pointer, lets a drop count even when the finger is just
// outside the target (DESIGN.md "Signifiers": the target is the main element).

export type Box = { left: number; top: number; right: number; bottom: number };

export function dropTarget<K extends string>(dragged: Box, targets: Record<K, Box | undefined>): K | null {
  let best: K | null = null;
  let bestArea = 0;
  for (const key of Object.keys(targets) as K[]) {
    const t = targets[key];
    if (!t) continue;
    const w = Math.min(dragged.right, t.right) - Math.max(dragged.left, t.left);
    const h = Math.min(dragged.bottom, t.bottom) - Math.max(dragged.top, t.top);
    const area = w > 0 && h > 0 ? w * h : 0;
    if (area > bestArea) {
      bestArea = area;
      best = key;
    }
  }
  return best;
}
