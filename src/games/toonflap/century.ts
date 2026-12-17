/**
 * Century Club looks for Toon Flap (shared/century/unlocks.ts): the Ladder Lark flyer and the Rainbow-rung trail. They are
 * looks only. The server's saved picks only know the earned flyers and trails, so these two are remembered on this device
 * and laid over the saved picks; the flight, hit box and scores are the same.
 */
import { hasUnlock } from '../../../shared/century/unlocks';
import type { Picks } from './backend';

export const LARK = 'century-lark';
export const RUNG_TRAIL = 'century-trail';
export const LARK_UNLOCK = 'toonflap-lark';
export const TRAIL_UNLOCK = 'toonflap-trail';

const KEY = 'toonflap-century';
export interface CenturyPicks {
  lark: boolean;
  trail: boolean;
}

export const readCentury = (): CenturyPicks => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<CenturyPicks> | null;
    return { lark: v?.lark === true, trail: v?.trail === true };
  } catch {
    return { lark: false, trail: false };
  }
};

export const saveCentury = (c: CenturyPicks) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    // Not remembered on this computer; that's fine.
  }
};

/** The saved picks with the century looks laid over them. Still locked (or days not loaded)? The normal look. */
export const withCentury = (saved: Picks, c: CenturyPicks, days: number | null): Picks => ({
  flyer: c.lark && hasUnlock(LARK_UNLOCK, days ?? 0) ? LARK : saved.flyer,
  trail: c.trail && hasUnlock(TRAIL_UNLOCK, days ?? 0) ? RUNG_TRAIL : saved.trail,
  ...(saved.looks ? { looks: saved.looks } : {}),
});
