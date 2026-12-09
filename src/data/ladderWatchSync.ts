/**
 * Hands the signed-in player's ladder to the ladder pop-ups (src/maths/ladderWatch.ts). Teachers get them too: they play the
 * games on the same ladder (James tests as one, 9 Dec 2026). Used once, in App.tsx.
 */
import { useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { setLadderSource } from '../maths/ladderWatch';
import { fetchMyLadder } from './ladder';

export function useLadderWatchSync(): void {
  const { profile } = useAuth();
  const pupil = profile?.id ?? null;
  useEffect(() => {
    if (!pupil) {
      setLadderSource(null);
      return;
    }
    setLadderSource({
      player: pupil,
      read: async () => {
        const mine = await fetchMyLadder();
        return { facts: mine.facts, settings: mine.settings, ladder: mine.focus.ladder };
      },
    });
  }, [pupil]);
}
