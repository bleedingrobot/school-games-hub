import { NEW_RACES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/waveriders/config';
import { fetchWaveRidersEnabled, saveWaveRidersEnabled } from '../../data/waveriders';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Wave Riders on the teacher's Games table (docs/WAVERIDERS-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "races" column. The server checks the switch on every
 * request.
 */
export function useWaveRidersClassSwitch(classId: string) {
  return useSetting(() => fetchWaveRidersEnabled(classId), [classId]);
}

export const saveWaveRidersClassSwitch = (on: boolean, classId: string) => saveWaveRidersEnabled(on, classId);

export const WAVERIDERS_ABOUT = `Wave Riders (Years 3 to 6): 3D boat racing on a rolling sea. A cup of 20 races on eleven courses (lagoon, ramps, icebergs, a volcano, storms and a submarine run) with a boss at the end of each of its five cups, ${NEW_RACES_A_DAY} new race a day after the first three (Unlimited today lifts it; replays are free), plus Quick race, Time trial and a dock for upgrades (from the open-source Wave Riders by Davi). Each upgrade, and four other moments, need a right answer to a question from the student's own maths ladder (made and marked on the server): a Super Boost (once a race), a dolphin tow when they are last and far behind (once a race), a gold star with double shells after a race, and each new boat or outfit. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts races finished. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useWaveRidersSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'waveriders');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} races finished`;
}

/** The Progress tab's Wave Riders column: races finished. */
export const useWaveRidersCells = (classId: string) => useOtherGameCells(classId, 'waveriders');
