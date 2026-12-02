/**
 * Century Club looks (shared/century/unlocks.ts): free, looks-only extras worn on top of the Workshop's. The pupil's
 * pick is kept on this device (prefs.century), never sent to the server. The drawn ids below are also the painting
 * names (art/paint/ropes/century-ladder-rope.webp, hats/century-party-hat.webp), so a painting is used once it exists.
 */
import { hasUnlock } from '../../../shared/century/unlocks';
import type { Worn } from './art/items';

export const LADDER = 'diamond-ladder-rope';
export const PARTY_HAT = 'diamond-party-hat';
export const CENTURY_LOOKS = [LADDER, PARTY_HAT] as const;

/** The worn looks with the opened Century Club picks on top (a pick that is not open is ignored: the default look). */
export function centuryWorn(worn: Worn, picks: readonly string[], days: number | null): Worn {
  const on = (id: string) => picks.includes(id) && hasUnlock(id, days ?? 0);
  return {
    ...worn,
    ...(on(LADDER) ? { rope: 'century-ladder-rope', trail: 'century-ladder-trail' } : {}),
    ...(on(PARTY_HAT) ? { hat: 'century-party-hat' } : {}),
  };
}
