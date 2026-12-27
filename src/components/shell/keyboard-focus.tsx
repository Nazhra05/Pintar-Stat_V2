/**
 * Tells the styles whether the learner moves with the keyboard (`data-keyboard` on <html>).
 * When the app moves the focus itself, the browser guesses whether to show the focus ring, so a
 * button got a ring now and then without a key being pressed. See the rule in `globals.css`.
 * An inline script, because a Tab can come before React has started, and would then show no ring.
 */
const SCRIPT = `(function (root) {
  addEventListener("keydown", function (event) { if (event.key === "Tab") root.setAttribute("data-keyboard", ""); }, true);
  addEventListener("pointerdown", function () { root.removeAttribute("data-keyboard"); }, true);
})(document.documentElement);`;

export function KeyboardFocus() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
