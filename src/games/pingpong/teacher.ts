import { NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pingpong/config';
import { fetchPingPongEnabled, savePingPongEnabled } from '../../data/pingpong';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Hyper Ping Pong on the teacher's Games table (docs/PINGPONG-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "levels solved" column. The server checks the switch on every
 * request.
 */
export function usePingPongClassSwitch(classId: string) {
  return useSetting(() => fetchPingPongEnabled(classId), [classId]);
}

export const savePingPongClassSwitch = (on: boolean, classId: string) => savePingPongEnabled(on, classId);

export const PINGPONG_ABOUT = `Hyper Ping Pong (Years 3 to 6): draw the missing pingpong parts of a chain-reaction machine, press GO, and real physics sets every piece off the next: 100 levels in ten worlds, ${NEW_LEVELS_A_DAY} new levels a day (Unlimited today lifts it; replays are free) (from the open-source Hyper Ping Pong by winchxyz). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a hint (the known answer drawn faintly, free for the rest of that level), an extra box of pingpong when a level runs out, a skip ticket past a level that keeps beating them, and a gold sticker each time they solve a level (the question comes up by itself). A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts levels solved. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePingPongSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'pingpong');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} levels solved`;
}

/** The Progress tab's Hyper Ping Pong column: levels solved. */
export const usePingPongCells = (classId: string) => useOtherGameCells(classId, 'pingpong');
