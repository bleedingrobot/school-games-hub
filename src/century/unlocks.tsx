/**
 * Ladder-only looks in other games (shared/century/unlocks.ts). A game calls useCenturyDays() once, then hasUnlock(id,
 * days) to show the look, and puts <CenturyLock> on the card of one it hasn't opened yet. Days load once a page load.
 */
import { useEffect, useState } from 'react';
import { centuryUnlock, lockWords, type CenturyUnlock } from '../../shared/century/unlocks';
import { fetchCenturyDays } from '../data/century';
import './unlocks.css';

let loading: Promise<number> | null = null;

/** Forget the loaded days (tests, or after a daily 100). */
export function resetCenturyDays() {
  loading = null;
}

/** The pupil's daily 100s, or null while loading. Teachers and failures read 0. */
export function useCenturyDays(): number | null {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    loading ??= fetchCenturyDays().catch(() => 0);
    void loading.then((n) => live && setDays(n));
    return () => {
      live = false;
    };
  }, []);
  return days;
}

/** The small "Century Club reward" line on a locked look's card. */
export function CenturyLock({ unlock }: { unlock: CenturyUnlock | string }) {
  const u = typeof unlock === 'string' ? centuryUnlock(unlock) : unlock;
  if (!u) return null;
  return (
    <a className="century-lock" href="/century">
      <span aria-hidden="true">🔒</span> {lockWords(u)}
    </a>
  );
}
