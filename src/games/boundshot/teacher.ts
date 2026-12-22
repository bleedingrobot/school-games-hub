import { NEW_A_DAY, OPEN_FIRST, VOLLEYS_A_BREAK } from '../../../shared/boundshot/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { fetchBoundshotEnabled, saveBoundshotEnabled } from '../../data/boundshot';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/** Boundshot on the teacher's Games table (docs/BOUNDSHOT-PLAN.md): the class switch, a Maths line and the Progress tab's column. */
export function useBoundshotClassSwitch(classId: string) {
  return useSetting(() => fetchBoundshotEnabled(classId), [classId]);
}

export const saveBoundshotClassSwitch = (on: boolean, classId: string) => saveBoundshotEnabled(on, classId);

export const BOUNDSHOT_ABOUT = `Boundshot (Years 3 to 6): two cartoon tanks lob balls over the hills and both aim at the same moment (from Joshua Garrison’s open-source Boundshot). Students play a friend live, each on their own device, or the computer: the Boom Road has 24 battles, the first ${OPEN_FIRST} open, then ${NEW_A_DAY} new one a day (Unlimited today lifts it; replays are free), and Hill King is a run of rivals. Each player answers two questions from their own maths ladder at the start and after every ${VOLLEYS_A_BREAK} shots; right answers are the only way to win power for special shots and repairs. Nobody waits while a friend answers, and nobody sees how a friend did. No typed chat, only set cheers. If a friend’s wifi drops, the computer plays for them. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts battles finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBoundshotSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'boundshot');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} battles finished`;
}

/** The Progress tab's Boundshot column: battles finished. */
export const useBoundshotCells = (classId: string) => useOtherGameCells(classId, 'boundshot');
