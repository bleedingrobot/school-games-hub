import { useEffect } from 'react';

/**
 * Keeps the screen on while a game page is open (James, 5 Dec 2026: every game and Class Live, big screen and iPads).
 * Uses the Screen Wake Lock API; the browser drops the lock whenever the tab is hidden, so it is asked for again when the
 * page comes back. Leaving the page lets the screen sleep as normal. Browsers without it (iPads before iOS 16.4) just
 * carry on as before. Several pages may hold it at once: the screen stays on until the last one lets go.
 */
type Sentinel = { release: () => Promise<void>; released?: boolean };
type WakeNavigator = { wakeLock?: { request: (type: 'screen') => Promise<Sentinel> } };

let holders = 0;
let sentinel: Sentinel | null = null;
let asking = false;

function ask() {
  const lock = (globalThis.navigator as WakeNavigator | undefined)?.wakeLock;
  if (!lock || holders === 0 || asking || (sentinel && !sentinel.released)) return;
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
  asking = true;
  try {
    lock.request('screen').then(
      (s) => {
        asking = false;
        if (holders === 0) s.release().catch(() => {});
        else sentinel = s;
      },
      () => { asking = false; },
    );
  } catch {
    asking = false;
  }
}

function onVisible() {
  if (document.visibilityState === 'visible') ask();
}

export function holdScreenAwake(): () => void {
  holders += 1;
  if (holders === 1 && typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible);
  ask();
  let done = false;
  return () => {
    if (done) return;
    done = true;
    holders -= 1;
    if (holders > 0) return;
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisible);
    const s = sentinel;
    sentinel = null;
    s?.release().catch(() => {});
  };
}

/** Screen stays on while the calling component is on screen. */
export function useKeepAwake(on = true) {
  useEffect(() => (on ? holdScreenAwake() : undefined), [on]);
}
