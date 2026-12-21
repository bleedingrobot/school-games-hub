import { NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/mist/config';
import { fetchMistEnabled, saveMistEnabled } from '../../data/mist';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Marble Mist on the teacher's Games table (docs/MIST-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "races finished" column. The server checks the switch on every
 * request.
 */
export function useMistClassSwitch(classId: string) {
  return useSetting(() => fetchMistEnabled(classId), [classId]);
}

export const saveMistClassSwitch = (on: boolean, classId: string) => saveMistEnabled(on, classId);

export const MIST_ABOUT = `Marble Mist (Years 3 to 8): steer a marble down 44 floating courses in thick fog against ten computer marbles, or bet play coins (never real money) on which marble wins a race. ${NEW_LEVELS_A_DAY} new courses can open each day (Unlimited today lifts it; replays are free) (from the open-source Marble Mist by nearbycoder). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a turbo roll and 3 bubbles during a race, bonus coins after one (the question comes up by itself), and unlocking a new marble. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts races finished. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMistSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'mist');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} races finished`;
}

/** The Progress tab's Marble Mist column: races finished. */
export const useMistCells = (classId: string) => useOtherGameCells(classId, 'mist');
