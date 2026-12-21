// Games Hub: 3 new levels a NZ day (James, 21 Dec 2026); replays of levels already won are free. The school's server
// sends today's allowance (twice as many on a Double Turns Day, none of a limit on an Unlimited today day) and today's
// date with the save (HUB.newLevels, HUB.today). The count of new levels won today is kept in the game's own save.
// Opened on its own (not in the hub) there is no limit.
import { HUB, load, store } from './hub.js';
import { getHighestLevel } from './storage.js';

const KEY = 'musicalMatchSaga.day';

const limited = () => HUB.on && typeof HUB.newLevels === 'number';
const today = () => (HUB.on && HUB.today) || new Date().toISOString().slice(0, 10);

function readDay() {
  try {
    const d = JSON.parse(load(KEY) || 'null');
    if (d && d.date === today() && Array.isArray(d.won)) {return d;}
  } catch {
    // A damaged value: start today afresh.
  }
  return { date: today(), won: [] };
}

/** New levels the pupil may still win today (Infinity with no limit). */
export function newLeft() {
  if (!limited()) {return Infinity;}
  return Math.max(0, HUB.newLevels - readDay().won.length);
}

/** Today's allowance (null with no limit). */
export const newADay = () => (limited() ? HUB.newLevels : null);

/** A level can be started if it was won before, or a new level is still allowed today. */
export function canPlay(level) {
  return level <= getHighestLevel() || newLeft() > 0;
}

/** After a win: a level above the highest won before counts as one of today's new levels. */
export function noteWin(level, highestBefore) {
  if (!limited() || level <= highestBefore) {return;}
  const d = readDay();
  if (!d.won.includes(level)) {d.won.push(level);}
  store(KEY, JSON.stringify(d), true);
}

/** The line on the menu: how many new levels are left today, or that they're done for today. */
export function dayLine() {
  const total = newADay();
  if (total === null) {return '';}
  const left = newLeft();
  return left === 0
    ? `🌙 That's ${total} new levels today! Replay any level you've won, or come back tomorrow for more.`
    : `New levels today: ${left} of ${total} left`;
}
