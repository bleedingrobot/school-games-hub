import { useEffect, useState } from 'react';
import { DAILY_GOAL } from '../../shared/century/config';
import { fetchMyCentury, type MyCentury } from '../data/century';
import { partOf, type HomePage } from '../data/homePage';

/**
 * Century Club on the home page: a normal game card (James, 3 Dec 2026: not in the top bar, "just a card like a normal game").
 * The pupil's day, or null while loading, when it can't load, or when it is off for their class.
 */
export function useMyCentury(homePage?: Promise<HomePage> | null): MyCentury | null {
  const [me, setMe] = useState<MyCentury | null>(null);
  useEffect(() => {
    // Wait for the home page's answer (it carries Century Club's part), so the page stays one request.
    if (!homePage) return;
    let live = true;
    partOf(homePage ?? undefined, 'century', (raw) => raw as MyCentury | null, fetchMyCentury).then((m) => live && setMe(m), () => {});
    return () => {
      live = false;
    };
  }, [homePage]);
  return me?.on ? me : null;
}

/** The line under the card's name: today's count and the streak. */
export function centuryTagline(me: MyCentury): string {
  const answered = me.today?.answered ?? 0;
  const streak = me.stats?.streak ?? 0;
  const day =
    answered >= DAILY_GOAL ? `Century done today: ${answered}!` : answered ? `${answered} of ${DAILY_GOAL} today. Keep climbing!` : `Answer ${DAILY_GOAL} ladder questions today`;
  return streak > 1 ? `${day} · 🔥 ${streak} days` : day;
}
