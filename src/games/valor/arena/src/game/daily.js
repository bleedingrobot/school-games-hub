// One new boss a day after the first few. The hub sends the NZ date and today's allowance (null: no limit); the count of
// new bosses beaten today is in the save. Bosses already beaten, Hard and Boss Rush are always free.
import { BOSSES } from '../data/bosses.js';

export const FREE_BOSSES = 3;

let today = '';
let allowance = null;

export function setToday(day, newBosses) {
  today = day;
  allowance = newBosses;
}

const indexOf = (bossId) => BOSSES.findIndex((boss) => boss.id === bossId);
const usedToday = (save) => (save.daily.day === today ? save.daily.n : 0);

/** New bosses still open today; null when there is no limit. */
export const leftToday = (save) => (allowance === null ? null : Math.max(0, allowance - usedToday(save)));

/** A boss that would open today but for the day's limit. */
export function waitsForTomorrow(save, bossId) {
  return indexOf(bossId) >= FREE_BOSSES && !save.bosses[bossId]?.cleared && leftToday(save) === 0;
}

export function countNewBoss(save, bossId) {
  if (indexOf(bossId) < FREE_BOSSES) return save.daily;
  return { day: today, n: usedToday(save) + 1 };
}
