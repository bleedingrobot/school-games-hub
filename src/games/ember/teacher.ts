import { FIRST_NIGHTS, HEROES_TO_UNLOCK, LEVELS, STARLIGHT_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/ember/config';
import { fetchEmberEnabled, saveEmberEnabled } from '../../data/ember';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Ember Rescue on the teacher's Games table (docs/EMBER-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "nights won" column. The server checks the switch on every
 * request.
 */
export function useEmberClassSwitch(classId: string) {
  return useSetting(() => fetchEmberEnabled(classId), [classId]);
}

export const saveEmberClassSwitch = (on: boolean, classId: string) => saveEmberEnabled(on, classId);

export const EMBER_ABOUT = `Ember Rescue (best for Years 3 to 8): wizards circle a small planet and keep it safe from grumbly night creatures, ${LEVELS} nights on 5 planets with a boss on each (based on the open-source Ember Rescue by goodstuff2). Wizards fire by themselves; students aim spells, build a team and pick relics. Gentle: foes pop in a puff of stars. The first ${FIRST_NIGHTS} nights open on day one, then a new one each day; replays are free, and the Long Night (as many waves as you can) opens after night 3. Six moments need a right answer to a question from the student's own maths focus (made and marked on the server): Starlight (everyone twice as strong for ${STARLIGHT_SECONDS} seconds, once a night), Mend (planet health back, once a night), Second Dawn when the planet is worn out (once a night), two relics instead of one (once a night), each of ${HEROES_TO_UNLOCK} new wizards, and double crystals at the end. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the longest Long Night. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useEmberSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'ember');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const nights = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${nights} nights won`;
}

/** The Progress tab's Ember Rescue column: nights won (of 20). */
export const useEmberCells = (classId: string) => useOtherGameCells(classId, 'ember', LEVELS);
