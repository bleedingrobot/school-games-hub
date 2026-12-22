import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS, WORLDS } from '../../../shared/heist/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/heist/save';
import { fetchHeistEnabled, saveHeistEnabled } from '../../data/heist';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Carrot Heist on the teacher's Games table (docs/HEIST-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "gardens" column. The server checks the switch on every request.
 */
export function useHeistClassSwitch(classId: string) {
  return useSetting(() => fetchHeistEnabled(classId), [classId]);
}

export const saveHeistClassSwitch = (on: boolean, classId: string) => saveHeistEnabled(on, classId);

export const HEIST_ABOUT = `Carrot Heist (Years 3 to 6): two rabbits race the clock to carry carrots home through ${LEVELS.length} gardens in ${WORLDS.length} places, dodging cheeky possums, plus Midnight Raid, an endless run against the clock. Two students play live as one team, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with a computer rabbit. The first ${OPEN_AT_START} gardens are open, then ${NEW_LEVELS_A_DAY} new gardens a day once the open ones are finished (Unlimited today lifts it; replays are free). At the start and half way both players answer two questions from their own maths ladder at the same time (made and marked on the server), and can answer more whenever they like; right answers give zoom juice, which keeps a rabbit safe for a moment, and more time. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts gardens and raids finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHeistSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'heist');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} gardens and raids finished`;
}

/** The Progress tab's Carrot Heist column: gardens and raids finished. */
export const useHeistCells = (classId: string) => useOtherGameCells(classId, 'heist');
