import { FIRST_TRIP, POINT_TRIPS_A_DAY, POINTS } from '../../../shared/reel/config';
import { FISH_IDS } from '../../../shared/reel/fish';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';
import { fetchReelEnabled, saveReelSetting } from './teacherData';

/**
 * Reel Bay on the teacher's Games table, for the header's class: the on/off switch in the On column, the maths
 * summary line, how the class is going (from the Progress tab's one shared read), and a drawer (TeacherReel.tsx)
 * with "gentle for all". The server checks the switch on every request.
 */
export function useReelClassSwitch(classId: string) {
  return useSetting(() => fetchReelEnabled(classId), [classId]);
}

export const saveReelEnabled = (on: boolean, classId: string) => saveReelSetting({ enabled: on }, classId);

/** The class summary line. Null while loading. */
export function useReelSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'reel');
  if (!mine.length) return 'Maths at every bite and tackle shed buy · nobody yet';
  const best = mine.reduce((n, r) => Math.max(n, r.value), 0);
  return `Maths at every bite and tackle shed buy · ${mine.length} playing · most kinds of fish in a log: ${best} of ${FISH_IDS.length}`;
}

export const REEL_ABOUT = `A fishing game (Years 3 to 6): pick a spot around a New Zealand bay and a time of day, cast, wait for a bite, then reel the fish in by keeping the line's tension in the green zone. The maths is the move: when a fish bites the game pauses for one question from the student's own focus (right: the fish is hooked, wrong: it steals the bait and the right answer is shown), and every tackle shed purchase asks one question first. Questions are never read aloud; the guide, Gus the gull, is (Bella's voice). A trip is one bait box of casts (6 to start) at the spot; Aunty Moana's fish stand buys the catch for coins, and the coins buy better line, reel, rod, a bigger bait box, a boat for new spots, a lantern for night and a fish finder. Students fill a fish log of ${FISH_IDS.length} kinds and earn size medals. The first trip is guided: ${FIRST_TRIP.casts} casts at the Wharf and the fish can't snap the line. The server makes and marks every question and replays every fight, so nothing can be faked. There is no daily limit. Points: ${POINTS.trip} for a trip and ${POINTS.newSpecies} for each new kind of fish, for the first ${POINT_TRIPS_A_DAY} trips a day, inside the daily points cap. Nobody is ranked by maths. Off hides it from students.`;

/** The Progress tab's Reel Bay column: kinds of fish in the fish log, of all of them. */
export const useReelCells = (classId: string) => useOtherGameCells(classId, 'reel', FISH_IDS.length);
