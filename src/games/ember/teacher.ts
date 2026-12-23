import { FIRST_MISSIONS, HELIS_TO_WIN, HERO_SECONDS, LEVELS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/ember/config';
import { fetchEmberEnabled, saveEmberEnabled } from '../../data/ember';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Ember Rescue on the teacher's Games table (docs/EMBER-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "missions finished" column. The server checks the switch on every
 * request.
 */
export function useEmberClassSwitch(classId: string) {
  return useSetting(() => fetchEmberEnabled(classId), [classId]);
}

export const saveEmberClassSwitch = (on: boolean, classId: string) => saveEmberEnabled(on, classId);

export const EMBER_ABOUT = `Ember Rescue (best for Years 3 to 8): fly a rescue helicopter through ${LEVELS} missions in 5 lands, winching people and animals off cliffs, dropping water on fires and flying through hoops (based on the open-source Ember Rescue by Fitri Wulandari). Gentle: nobody is ever hurt, and anyone missed comes round again. The first ${FIRST_MISSIONS} missions open on day one, then a new one each day; replays are free, and the Long Shift (as many jobs as you can) opens after mission 3. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): Hero Time (nothing hurts for ${HERO_SECONDS} seconds, once a flight), a full tank when fuel is low (once a flight), getting back in the air after a crash (once a flight), each of ${HELIS_TO_WIN} new helicopters, and double coins at the end. A wrong answer shows the right one and the game carries on without the reward. Each Hangar upgrade bought with coins also needs one right answer first (a wrong answer or “Not now” keeps them unspent). A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the longest Long Shift. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useEmberSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'ember');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const missions = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${missions} missions finished`;
}

/** The Progress tab's Ember Rescue column: missions finished (of 20). */
export const useEmberCells = (classId: string) => useOtherGameCells(classId, 'ember', LEVELS);
