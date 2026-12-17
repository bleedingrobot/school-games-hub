import { RUNS_A_DAY, POINT_RUNS_A_DAY, POINTS, STARS_A_DAY, GENTLE_SHOT, GENTLE_DAMAGE, CRATE_CONSOLATION, CRATE_SHIELD } from '../../../shared/falcon/config';
import { SECTORS, WAVES } from '../../../shared/falcon/waves';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';
import { fetchFalconEnabled, saveFalconSetting } from './teacherData';

/**
 * Falcon Flight on the teacher's Games table, for the header's class: the on/off switch in the On column, the maths
 * summary line, how the class is going (from the Progress tab's one shared read), and a drawer (TeacherFalcon.tsx)
 * with "gentle for all". The server checks the switch on every request.
 */
export function useFalconClassSwitch(classId: string) {
  return useSetting(() => fetchFalconEnabled(classId), [classId]);
}

export const saveFalconEnabled = (on: boolean, classId: string) => saveFalconSetting({ enabled: on }, classId);

/** The class summary line. Null while loading. */
export function useFalconSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'falcon');
  if (!mine.length) return 'Maths in supply crates and the Hangar shop · nobody yet';
  const waves = mine.reduce((n, r) => n + r.value, 0);
  return `Maths in supply crates and the Hangar shop · ${mine.length} playing · ${waves} waves cleared`;
}

export const FALCON_ABOUT = `A top-down plane shooter over ${WAVES.length} waves in ${SECTORS.length} areas (Years 3 to 6): drag to fly Falcon, pop the Scrap Swarm robots for stars, and beat a boss at the end of each area (the last 7 areas, the Far Islands, open after the Scrap King on wave 12). The guns fire by themselves; a shield (not lives) wears down and a flight that runs out limps home and keeps its stars. The maths is the move: shoot a yellow supply crate and the game pauses for one question from the student's own focus (right: a power-up for that wave, wrong: the answer and ${CRATE_CONSOLATION} stars), and every Hangar purchase asks one question first. Questions are never read aloud; the guide is (Bella's voice). The server makes and marks every question and replays every flight, so nothing can be faked. One new wave opens each day and each student has ${RUNS_A_DAY} flights a day (Unlimited today lifts both). Stars from replays are capped at ${STARS_A_DAY} a day. Gentle mode (per student, or for the whole class) slows enemy shots to ${Math.round(GENTLE_SHOT * 100)}% and halves the shield damage (${Math.round(GENTLE_DAMAGE * 100)}%). Crates can repair ${CRATE_SHIELD} shield. Points: ${POINTS.finish} for a cleared wave, ${POINTS.firstClear} for a first clear and ${POINTS.newGold} for a new gold, for the first ${POINT_RUNS_A_DAY} cleared waves a day, inside the daily points cap. Nobody is ranked by maths. Off hides it from students.`;

/** The Progress tab's Falcon Flight column: waves cleared, of all of them. */
export const useFalconCells = (classId: string) => useOtherGameCells(classId, 'falcon', WAVES.length);
