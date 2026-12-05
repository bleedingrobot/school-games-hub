/**
 * Hands the signed-in pupil's ladder to the ladder pop-ups (src/maths/ladderWatch.ts). Teachers get none. Used once, in App.tsx.
 */
import { useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { setLadderSource } from '../maths/ladderWatch';
import { fetchMyLadder } from './ladder';

export function useLadderWatchSync(): void {
  const { profile } = useAuth();
  const pupil = profile && profile.role !== 'teacher' ? profile.id : null;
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
