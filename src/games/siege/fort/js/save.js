/**
 * The pupil's progress, in five localStorage keys (siege.*):
 *   battles  { [id]: { done, bonus, gold, fails, best } }   Siege Road's stars
 *   days     { day, cleared }                                new battles cleared today
 *   fish     a number
 *   looks    { won: [ids], hat, snow }
 *   board    { wave, great, walls }                          what the class leaderboard reads (the migration): keep these names
 */
import { keep, kept } from './hub.js';
import { BATTLES, FREE_BATTLES } from './battles.js';

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const PLAIN = { hat: null, snow: 'plain' };

export const save = {
  battles: kept('battles', {}),
  days: kept('days', { day: '', cleared: 0 }),
  fish: whole(kept('fish', 0)),
  looks: { won: [], ...PLAIN, ...kept('looks', {}) },
  board: { wave: 0, great: null, walls: 0, ...kept('board', {}) },
  today: '',
  newBattles: null, // new battles allowed today; null: no limit
};
export const put = (key) => keep(key, save[key]);

export function setToday(today, newBattles) {
  save.today = today;
  save.newBattles = newBattles;
  if (today && save.days.day !== today) save.days = { day: today, cleared: 0 };
}

export const battleOf = (id) => (save.battles[id] ??= { done: false, bonus: false, gold: false, fails: 0, best: null });
export const starsOf = (id) => { const j = save.battles[id]; return j ? Number(!!j.done) + Number(!!j.bonus) + Number(!!j.gold) : 0; };
export const allStars = () => BATTLES.reduce((n, j) => n + starsOf(j.id), 0);

/** 'done', 'open', 'tomorrow' (it's next, but today's new battle is used up) or 'locked'. */
export function lockOf(id) {
  if (save.battles[id]?.done) return 'done';
  if (id <= FREE_BATTLES) return 'open';
  if (!save.battles[id - 1]?.done) return 'locked';
  if (save.newBattles === null || save.days.cleared < save.newBattles) return 'open';
  return 'tomorrow';
}
export const nextBattle = () => BATTLES.find((j) => lockOf(j.id) === 'open') ?? null;

/** A battle was won; true if it's the first time. */
export function clearBattle(id, { bonus, time }) {
  const j = battleOf(id), first = !j.done;
  j.done = true;
  j.bonus ||= bonus;
  j.fails = 0;
  j.best = j.best === null ? time : Math.min(j.best, time);
  put('battles');
  if (first && id > FREE_BATTLES) { save.days.cleared++; put('days'); }
  return first;
}
export function missBattle(id) { battleOf(id).fails++; put('battles'); }
export function goldStar(id) { battleOf(id).gold = true; put('battles'); }

export function addFish(n) { save.fish = whole(save.fish + n); put('fish'); }
export function wear(look) {
  save.looks[look.kind] = save.looks[look.kind] === look.id ? PLAIN[look.kind] : look.id;
  put('looks');
}
export function winLook(look) {
  save.looks.won.push(look.id);
  addFish(-look.fish);
  if (save.looks[look.kind] !== look.id) wear(look); else put('looks');
}

export function noteBoard({ wave = 0, great = null, walls = 0 }) {
  const b = save.board;
  if (wave > b.wave) b.wave = wave;
  if (great !== null && (b.great === null || great < b.great)) b.great = great;
  b.walls += walls;
  put('board');
}
