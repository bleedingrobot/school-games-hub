import { NEW_DAYS_A_DAY, LANTERN_POINTS, LANTERN_QUESTIONS } from '../../../shared/hearthlight/config';
import { fetchHearthlightEnabled, saveHearthlightEnabled } from '../../data/hearthlight';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Hearthlight solo on the teacher's Games table (docs/HEARTHLIGHT-PLAN.md): the on/off switch for the class, a Maths column
 * line (from the Progress tab's one shared read) and the Progress tab's "lanterns" column. The server checks the switch on
 * every request.
 */
export function useHearthlightClassSwitch(classId: string) {
  return useSetting(() => fetchHearthlightEnabled(classId), [classId]);
}

export const saveHearthlightClassSwitch = (on: boolean, classId: string) => saveHearthlightEnabled(on, classId);

export const HEARTHLIGHT_ABOUT = `Hearthlight (Years 3 to 6): a cozy farming and adventure game from the open-source Hearthlight (MIT), played on their own. Students farm, fish, forage, make friends, fund town projects, shop and explore the wild lands, with ${NEW_DAYS_A_DAY} new game days a day (Unlimited today lifts it). Maths comes at natural moments: paying at the shop, opening a chest, funding a town project and a morning question each new day. Every question comes from the student's own maths focus (made and marked on the server); a wrong answer shows the right one. A lantern is ${LANTERN_QUESTIONS} questions. Points: ${LANTERN_POINTS} for a lit lantern and 1 for each right answer in it, inside the daily points cap. No time limit, no daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHearthlightSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'hearthlight');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const lanterns = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${lanterns} lanterns`;
}

/** The Progress tab's Hearthlight column: lanterns lit. */
export const useHearthlightCells = (classId: string) => useOtherGameCells(classId, 'hearthlight');
