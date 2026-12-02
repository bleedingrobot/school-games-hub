/**
 * The Rung Knight look (Century Club reward): the hero is drawn in golden armour. Looks only, the armour's strength is
 * the same. Whether it is worn is kept on this browser only, and only counts while the look is open to the pupil.
 */
import { useEffect, useState } from 'react';
import { hasUnlock } from '../../../shared/century/unlocks';
import { useCenturyDays } from '../../century/unlocks';

export const RUNG_KNIGHT = 'dragon-rung-knight';
const KEY = 'dragon-maths-rung-knight';
const listeners = new Set<() => void>();

export function rungKnightWorn(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

export function setRungKnightWorn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Storage blocked: the pick just isn't kept.
  }
  listeners.forEach((l) => l());
}

/** Is the golden look open to this pupil? (null or 0 days = locked.) */
export function useRungKnightOpen(): boolean {
  const days = useCenturyDays();
  return hasUnlock(RUNG_KNIGHT, days ?? 0);
}

/** True when the pupil's own hero should be drawn golden: picked, and still open. */
export function useRungKnight(): boolean {
  const open = useRungKnightOpen();
  const [worn, setWorn] = useState(rungKnightWorn);
  useEffect(() => {
    const l = () => setWorn(rungKnightWorn());
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return open && worn;
}
