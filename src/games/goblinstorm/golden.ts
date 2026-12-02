/**
 * The Golden Rung hero look (Century Club reward 'goblin-golden-rung'): a gold skin for any hero. Looks only: the
 * hero's stats, size and powers are the same. The pick is kept on this device only (like the effects setting).
 */
import { hasUnlock } from '../../../shared/century/unlocks';
import type { HeroLook } from './look';

export const GOLDEN_ID = 'goblin-golden-rung';
const KEY = 'goblinstorm-golden-rung';

export function readGolden(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function saveGolden(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    // Not remembered on this device; that's fine.
  }
}

/** Picked and opened (locked or still loading means the usual look). */
export const goldenWorn = (days: number | null): boolean => days !== null && hasUnlock(GOLDEN_ID, days) && readGolden();

/** Set by the screen once the days are known; the canvas reads it each frame. */
let worn = false;
export const setGoldenWorn = (on: boolean): void => { worn = on; };
export const isGoldenWorn = (): boolean => worn;

/** A hero's own shape in gold (stand-in until the painted look exists). */
export const goldenLook = (L: HeroLook): HeroLook => ({ ...L, body: '#e8b92f', trim: '#fff1a8', skin: L.skin, cape: '#b8860b' });

/** Painted picture paths, same folder and shape as the hero pictures: heroes/century-golden-rung-stand|hurt. */
export const goldenArt = (pose: 'stand' | 'hurt') => `heroes/century-golden-rung-${pose}`;
