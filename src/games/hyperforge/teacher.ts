import { NEW_RACES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/hyperforge/config';
import { fetchHyperforgeEnabled, saveHyperforgeEnabled } from '../../data/hyperforge';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Hyperforge on the teacher's Games table (docs/HYPERFORGE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "races" column. The server checks the switch on every
 * request.
 */
export function useHyperforgeClassSwitch(classId: string) {
  return useSetting(() => fetchHyperforgeEnabled(classId), [classId]);
}

export const saveHyperforgeClassSwitch = (on: boolean, classId: string) => saveHyperforgeEnabled(on, classId);

export const HYPERFORGE_ABOUT = `Hyperforge (Years 3 to 6): hover racing on 3D tracks with loops, twisters and jumps. Students draw a line, add pieces and race on the track it makes. Five cups of four races, the last of each on a track drawn to a champion's wish list, ${NEW_RACES_A_DAY} new race a day after the first three (Unlimited today lifts it; replays, own tracks and time trials are free), plus upgrades and craft (from the open-source Hyperforge by rickey1990). Track names are made by the game, so nothing is typed, and tracks are never shared. Nobody is hurt: a craft with no shields left is back in two seconds. Each upgrade, and four other moments, need a right answer to a question from the student's own maths ladder (made and marked on the server): a Hyper boost (once a race), shields back (once a race), a gold star with double sparks after a race, and each new craft or paint. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts races finished. Nobody is ranked by maths. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHyperforgeSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'hyperforge');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} races finished`;
}

/** The Progress tab's Hyperforge column: races finished. */
export const useHyperforgeCells = (classId: string) => useOtherGameCells(classId, 'hyperforge');
