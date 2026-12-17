import { BOLTS_A_DAY, GENTLE_DAMAGE, GOLD_HP_PCT, POINT_RUNS_A_DAY, POINTS, RUNS_A_DAY, WINS_NEEDED } from '../../../shared/brawl/config';
import { RIVALS } from '../../../shared/brawl/rivals';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';
import { fetchBrawlEnabled, saveBrawlSetting } from './teacherData';

/**
 * Bolt Brawlers on the teacher's Games table, for the header's class: the on/off switch in the On column, the maths summary
 * line, how the class is going (from the Progress tab's one shared read), and a drawer (TeacherBrawl.tsx) with the maths switch
 * and "gentle for all". The server checks the switch on every request.
 */
export function useBrawlClassSwitch(classId: string) {
  return useSetting(() => fetchBrawlEnabled(classId), [classId]);
}

export const saveBrawlEnabled = (on: boolean, classId: string) => saveBrawlSetting({ enabled: on }, classId);

/** The class summary line. Null while loading. */
export function useBrawlSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'brawl');
  if (!mine.length) return 'Maths in Super charges and the Garage shop · nobody yet';
  const beaten = mine.reduce((n, r) => n + r.value, 0);
  return `Maths in Super charges and the Garage shop · ${mine.length} playing · ${beaten} rivals beaten`;
}

export const BRAWL_ABOUT = `A 1-on-1 cartoon robot fighting game (Years 3 to 6): build and paint a toy robot in the Garage and climb a ladder of ${RIVALS.length} rival robots in 3 leagues, with a champion at the end of each. Fights are best of ${WINS_NEEDED * 2 - 1} rounds of 60 seconds; a knockout powers a robot down (no injuries). Simple buttons, no tricky moves. The maths is the move: landing and taking hits fills the Super bar, and when it is full the fight pauses for one question from the student's own focus (right: a big Super move, wrong: the answer and the bar drops to half). Every Garage purchase asks one question first. Questions are never read aloud; the guide, Sprocket Sue, is (Bella's voice). The server makes and marks every question and replays every fight, so nothing can be faked. One new rival opens each day and each student has ${RUNS_A_DAY} fights a day (Unlimited today lifts both). Bolts from rematches are capped at ${BOLTS_A_DAY} a day. Gentle mode (per student, or for the whole class) makes the rival slower to react and deal ${Math.round(GENTLE_DAMAGE * 100)}% damage. Medals: bronze for a win, silver for 2-0, gold for 2-0 with ${GOLD_HP_PCT}% power left (normal mode). Points: ${POINTS.finish} for a finished fight, ${POINTS.firstWin} for a first win and ${POINTS.newGold} for a new gold, for the first ${POINT_RUNS_A_DAY} fights a day, inside the daily points cap. Nobody is ranked by maths. Off hides it from students.`;

/** The Progress tab's Bolt Brawlers column: rivals beaten, of all of them. */
export const useBrawlCells = (classId: string) => useOtherGameCells(classId, 'brawl', RIVALS.length);
