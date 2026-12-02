/**
 * Century Club "Ladder Stripe" (shared/century/unlocks.ts, id 'iron-stripe'): a gold ladder drawn along the pupil's own
 * car, instead of its Garage decal. Looks only and device-local (nothing the server checks): the pick lives in
 * localStorage, and only the pupil's own screen draws it.
 */
import { hasUnlock } from '../../../shared/century/unlocks';
import type { CarLook } from '../../../shared/iron/garage';

export const LADDER_UNLOCK = 'iron-stripe';
const KEY = 'iron-ladder-stripe';

/** A car look that may also carry the local ladder decal (garage.ts's server-checked kinds stay as they are). */
export type LocalLook = Omit<CarLook, 'decal'> & { decal?: { kind: NonNullable<CarLook['decal']>['kind'] | 'ladder'; colour: string } };

export function ladderPicked(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function pickLadder(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // No storage: the pick just isn't remembered.
  }
}

/** Is the ladder worn right now: picked on this device and the Century days open it (null or 0 days = locked). */
export const ladderWorn = (days: number | null): boolean => ladderPicked() && hasUnlock(LADDER_UNLOCK, days ?? 0);

/** The look with the gold ladder in place of its decal when worn. */
export const withLadder = (look: CarLook, worn: boolean): LocalLook => (worn ? { ...look, decal: { kind: 'ladder', colour: '#ffd23f' } } : look);
