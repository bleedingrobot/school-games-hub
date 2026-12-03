/**
 * The one sound player (Web Audio context) every game's made-in-the-browser sounds share (shared code item 3,
 * docs/plans/shared-code-dec/PLAN.md).
 *
 * Seven games each made their own, and two of them (src/games/sounds.ts, used by Chess, Checkers, Star Trader and most of
 * the older games, and Toon Flap's Christmas beat) never woke it: iPads and Safari start a sound player asleep
 * ("suspended") until a tap, so those sounds could stay silent. Here it is made once, woken on every use and on the first
 * tap or key anywhere on the page, and the old webkit name is used where that is all the browser has. iPads also allow
 * only a few players per page, which one shared player never runs into.
 *
 * Each game still builds its own sounds (and its own volume) on top: this only hands out the player.
 */
let shared: AudioContext | null = null;
let failed = false;

function wake() {
  if (shared && shared.state === 'suspended') void shared.resume().catch(() => undefined);
}

/** The shared sound player, awake if the browser allows it; null where there is no Web Audio (or it couldn't start). */
export function sharedAudio(): AudioContext | null {
  if (shared) {
    wake();
    return shared;
  }
  if (failed || typeof window === 'undefined') return null;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    shared = new AC();
  } catch {
    failed = true;
    return null;
  }
  // A sound asked for before any tap is still asleep: the first tap or key on the page wakes it.
  for (const name of ['pointerdown', 'touchend', 'keydown'] as const) window.addEventListener(name, wake, { capture: true, passive: true });
  wake();
  return shared;
}
