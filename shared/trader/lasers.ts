/** A ship's lasers together (fight.ts and flight.ts both use it): a Fighter's perk (A.1) and Queen Cutlass's laser (A.4). */
import { SHIPS, WEAPONS } from './config';
import type { Trader } from './state';

/** Queen Cutlass's own laser (A.4): as strong as a Military laser, and it never needs a slot. */
export const CUTLASS_LASER = WEAPONS[2].power;

export const laserPower = (t: Pick<Trader, 'weapons' | 'ship' | 'cutlass'>): number =>
  Math.floor((t.weapons.reduce((a, w) => a + WEAPONS[w].power, 0) * (SHIPS[t.ship]?.perks?.laserPct ?? 100)) / 100) + (t.cutlass ? CUTLASS_LASER : 0);
