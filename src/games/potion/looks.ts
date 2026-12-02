/**
 * Century Club looks (shared/century/unlocks.ts): the Hundred Lantern decoration and the Ladder Tower shop front. Looks only:
 * free, never sold, and kept on this device (not in the shop save the server checks), so nothing about speed or coins changes.
 */
import { useCallback, useState } from 'react';
import { hasUnlock } from '../../../shared/century/unlocks';

export const LANTERN = 'potion-lantern';
export const TOWER = 'potion-tower';
const KEY = 'potion-century-looks';

const read = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => x === LANTERN || x === TOWER) : [];
  } catch {
    return [];
  }
};

/** Which looks are switched on, and a way to flip one. A look that is (still) locked never counts as on. */
export function useLooks(days: number | null) {
  const [on, setOn] = useState<string[]>(read);
  const toggle = useCallback((id: string) => {
    setOn((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: it just won't be kept */ }
      return next;
    });
  }, []);
  const worn = (id: string) => on.includes(id) && hasUnlock(id, days ?? 0);
  return { worn, toggle };
}
