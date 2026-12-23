import { MOST_SEATS, NEW_A_DAY, TOUR, TOUR_OPEN } from '../../../shared/booster/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { fetchBoosterEnabled, saveBoosterEnabled } from '../../data/booster';
import { useSetting } from '../../teacher/useSetting';

/**
 * Booster Draft on the teacher's Games table (docs/BOOSTER-PLAN.md): the on/off switch for the class, a Maths column line (from the
 * Progress tab's one shared read) and the Progress tab's "games" column. The server checks the switch on every request.
 */
export function useBoosterClassSwitch(classId: string) {
  return useSetting(() => fetchBoosterEnabled(classId), [classId]);
}

export const saveBoosterClassSwitch = (on: boolean, classId: string) => saveBoosterEnabled(on, classId);

export const BOOSTER_ABOUT = `Booster Draft (Years 3 to 6): a card game a whole class can play at once. Everyone opens a pack of creature cards, keeps one and passes the rest on. After three cards each pupil answers two questions from their own maths ladder (made and marked on the server), feeds their creatures the snacks they won, and their line battles somebody else’s by itself. Four rounds take about ten minutes, and nobody is ever knocked out. Class draft: each class has its own table for up to ${MOST_SEATS} players. When you are there you start it, and Big screen shows the battles and the leaders on your projector; if you aren’t, the first student there can start one. Computer players fill empty seats, and take over for a student whose wifi drops. Alone, there is a Tour of ${TOUR.length} tables: the first ${TOUR_OPEN} are open, then ${NEW_A_DAY} new one a day (Unlimited today lifts it; replays are free), and the Long Parade. A wrong answer shows the right one and play goes on. Students see each other’s game names, crowns and set cheers, never answers, and no typed messages. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts games finished. Off hides it from students, and the class table needs friends’ games on.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBoosterSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'booster');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} games finished`;
}

/** The Progress tab's Booster Draft column: games finished. */
export const useBoosterCells = (classId: string) => useOtherGameCells(classId, 'booster');
