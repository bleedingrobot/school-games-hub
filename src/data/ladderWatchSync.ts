/**
 * Hands the signed-in player's ladder to the ladder pop-ups (src/maths/ladderWatch.ts). Teachers get them too: they play the
 * games on the same ladder (James tests as one, 9 Dec 2026). While they play literacy it is their literacy ladder. Used once, in
 * App.tsx.
 */
import { useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useSubject } from '../literacy/subject';
import { setLadderSource } from '../maths/ladderWatch';
import { fetchMyLadder } from './ladder';
import { fetchMyLiteracyLadder } from './literacy';

export function useLadderWatchSync(): void {
  const { profile } = useAuth();
  const pupil = profile?.id ?? null;
  const literacy = useSubject() === 'literacy';
  useEffect(() => {
    if (!pupil) {
      setLadderSource(null);
      return;
    }
    if (literacy) {
      let live = true;
      void import('../literacy/cheers').then(
        ({ literacyCheers }) => {
          if (!live) return;
          const read = async () => ({ facts: (await fetchMyLiteracyLadder()).facts, settings: {}, ladder: undefined });
          setLadderSource({ player: pupil, compare: literacyCheers, read });
        },
        () => undefined, // No cheers is fine.
      );
      return () => {
        live = false;
      };
    }
    setLadderSource({
      player: pupil,
      read: async () => {
        const mine = await fetchMyLadder();
        return { facts: mine.facts, settings: mine.settings, ladder: mine.focus.ladder };
      },
    });
  }, [pupil, literacy]);
}
