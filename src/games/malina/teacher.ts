import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LANDS, LEVELS } from '../../../shared/malina/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/malina/save';
import { fetchMalinaEnabled, saveMalinaEnabled } from '../../data/malina';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Malina on the teacher's Games table (docs/MALINA-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "battles" column. The server checks the switch on every request.
 */
export function useMalinaClassSwitch(classId: string) {
  return useSetting(() => fetchMalinaEnabled(classId), [classId]);
}

export const saveMalinaClassSwitch = (on: boolean, classId: string) => saveMalinaEnabled(on, classId);

export const MALINA_ABOUT = `Malina (Years 3 to 6): two garden heroes work together to keep nibbling bugs off a raspberry bush, building towers beside the paths and swatting with garden tools, in ${LEVELS} battles across ${LANDS.length} lands, plus the Long Night, an endless battle. Nothing is hurt: nibblers pop and go home. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with a computer partner. The first ${OPEN_AT_START} battles are open, then ${NEW_LEVELS_A_DAY} new ones a day once the open ones are won (Unlimited today lifts it; replays are free). At the start and halfway both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give that player berries to build with. Any time in a battle a student can choose a question for a Berry Burst. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts battles finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMalinaSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'malina');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} battles finished`;
}

/** The Progress tab's Malina column: battles finished. */
export const useMalinaCells = (classId: string) => useOtherGameCells(classId, 'malina');
