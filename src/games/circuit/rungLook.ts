/** Rung Racer: a ladder-gold car look (Century Club, shared/century/unlocks.ts). Looks only: the pick lives on this device. */
import { hasUnlock } from '../../../shared/century/unlocks';

export const RUNG_ID = 'circuit-rung-racer';
export const RUNG_GOLD = '#fbbf24';
const KEY = 'circuit.rungLook';

/** Painted picture if one exists: art/paint/racers/century-rung-racer-small.webp (else the picker draws gold in CSS). */
const painted = import.meta.glob('./art/paint/racers/century-rung-racer-small.webp', { eager: true, import: 'default' }) as Record<string, string>;
export const RUNG_ART: string | null = Object.values(painted)[0] ?? null;

export function readRungPick(): boolean {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}
export function saveRungPick(on: boolean) {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private mode: just this visit */ }
}
/** Worn only while picked and still open (locked or still loading: the normal look). */
export const rungWorn = (picked: boolean, days: number | null) => picked && hasUnlock(RUNG_ID, days ?? 0);
