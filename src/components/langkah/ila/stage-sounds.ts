import { useRef, type MouseEvent, type PointerEvent } from "react";
import { playSound } from "./sound";

const CONTROL = "button, [role=radio], [role=slider], input[type=range]";
const DRAGGED_PX = 8;

/**
 * The sounds of the hand on the stage, for every Langkah at once: something is picked when its button
 * is pressed in, and put when a tap or the end of a drag lets go of it.
 */
export function useStageSounds() {
  const held = useRef(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const draggedAt = useRef(-Infinity);

  return {
    onPointerDownCapture: (event: PointerEvent<HTMLElement>) => {
      const onControl = (event.target as Element).closest(CONTROL) !== null;
      start.current = onControl ? { x: event.clientX, y: event.clientY } : null;
    },
    // Scrolling with a finger ends in pointercancel, so it never comes here
    onPointerUpCapture: (event: PointerEvent<HTMLElement>) => {
      const from = start.current;
      start.current = null;
      if (!from || Math.hypot(event.clientX - from.x, event.clientY - from.y) < DRAGGED_PX) return;
      draggedAt.current = event.timeStamp;
      void playSound("put");
    },
    onClickCapture: (event: MouseEvent<HTMLElement>) => {
      held.current = event.currentTarget.querySelector("[aria-pressed=true]") !== null;
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      const control = (event.target as Element).closest("button, [role=radio]");
      if (!control || event.timeStamp - draggedAt.current < 50) return;
      const wasHeld = held.current;
      // After the screen has been drawn again
      setTimeout(() => {
        const pressed = control.isConnected && control.getAttribute("aria-pressed") === "true";
        void playSound(wasHeld && !pressed ? "put" : "pick");
      });
    },
  };
}
