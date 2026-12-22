import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { NEW_RIVALS_A_DAY, OPEN_RIVALS, RIVALS } from '../../../shared/volley/config';
import { fetchVolleyEnabled, saveVolleyEnabled } from '../../data/volley';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/** Blobby Beach Volley on the teacher's Games table: the class switch, a Maths column line and the Progress tab's "matches" column. */
export function useVolleyClassSwitch(classId: string) {
  return useSetting(() => fetchVolleyEnabled(classId), [classId]);
}

export const saveVolleyClassSwitch = (on: boolean, classId: string) => saveVolleyEnabled(on, classId);

export const VOLLEY_ABOUT = `Blobby Beach Volley (Years 3 to 6): two squishy blobs, a net and a beach ball. Two students play each other live, each on their own device, or a student plays the computer: a Beach Tour of ${RIVALS.length} rivals (${OPEN_RIVALS} open, then ${NEW_RIVALS_A_DAY} new one a day; Unlimited today lifts it, replays are free) and King of the Beach, which goes on until three points are lost (from the open-source Blobby Beach Volley by CTBot000). Maths is questions from each student's own maths ladder, made and marked on the server: every few points both answer two at the same time to win stars for special moves, and a right answer also wins a gold star, double shells or a new look. Nobody sees how the other student did. A wrong answer shows the right one and play carries on. There is no typing between students, only set cheers. If a friend's wifi drops, the computer plays for them until they are back. Points: ${SET_POINTS} for each ${SET_QUESTIONS} questions and 1 for each right answer, inside the daily points cap. The Progress tab counts matches finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useVolleySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'volley');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Blobby Beach Volley column: matches finished. */
export const useVolleyCells = (classId: string) => useOtherGameCells(classId, 'volley');
