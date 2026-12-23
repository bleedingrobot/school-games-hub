import { MARCHES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/clay/config';
import { fetchClayEnabled, saveClayEnabled } from '../../data/clay';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Clay Brigade on the teacher's Games table (docs/CLAY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useClayClassSwitch(classId: string) {
  return useSetting(() => fetchClayEnabled(classId), [classId]);
}

export const saveClayClassSwitch = (on: boolean, classId: string) => saveClayEnabled(on, classId);

export const CLAY_ABOUT = `Clay Brigade (Years 3 to 6): march a green clay toy soldier up a road, shoot gates to turn them blue, grow a toy army and beat four silly red clay bosses (from the open-source Clay Brigade by storybook808). Everything is a clay toy: they pop into crumbs, and nobody is hurt. Four moments need a maths question from the pupil’s focus: a supply drop once a stage, getting back up once a run, doubling the coins after a run, and winning each of the five new strikes. Each lasting upgrade bought with coins (not the toy shop inside a march) also needs one right answer first (a wrong answer or “Not now” keeps them unspent). ${VISIT_QUESTIONS} questions make a maths set, worth ${VISIT_POINTS} points plus 1 for each right answer. Pupils can start ${MARCHES_A_DAY} marches a day (Unlimited today lifts this).`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useClaySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'clay');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Clay Brigade column: maths sets finished. */
export const useClayCells = (classId: string) => useOtherGameCells(classId, 'clay');
