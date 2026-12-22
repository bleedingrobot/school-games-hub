/**
 * The pupil's progress, in five localStorage keys (toybox.*):
 *   jobs   { [id]: { done, bonus, gold, fails, best } }   the Job Board's stars
 *   days   { day, cleared }                               new jobs cleared today
 *   bolts  a number
 *   looks  { won: [ids], hat, paint }
 *   board  { high, castle, laid }                         what the class leaderboard reads (the migration): keep these names
 */
import { keep, kept } from './hub.js';
import { FREE_JOBS, JOBS } from './jobs.js';
import { now } from './looks.js';

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

export const save = {
  jobs: kept('jobs', {}),
  days: kept('days', { day: '', cleared: 0 }),
  bolts: whole(kept('bolts', 0)),
  looks: { won: [], hat: 'hard', paint: 'plain', ...kept('looks', {}) },
  board: { high: 0, castle: null, laid: 0, ...kept('board', {}) },
  today: '',
  newJobs: null, // new jobs allowed today; null: no limit
};
now.hat = save.looks.hat;
now.paint = save.looks.paint;

export const put = (key) => keep(key, save[key]);

export function setToday(today, newJobs) {
  save.today = today;
  save.newJobs = newJobs;
  if (today && save.days.day !== today) save.days = { day: today, cleared: 0 };
}

export const jobOf = (id) => (save.jobs[id] ??= { done: false, bonus: false, gold: false, fails: 0, best: null });
export const starsOf = (id) => { const j = save.jobs[id]; return j ? Number(!!j.done) + Number(!!j.bonus) + Number(!!j.gold) : 0; };
export const allStars = () => JOBS.reduce((n, j) => n + starsOf(j.id), 0);

/** 'done', 'open', 'tomorrow' (it's next, but today's new job is used up) or 'locked'. */
export function lockOf(id) {
  if (save.jobs[id]?.done) return 'done';
  if (id > 1 && !save.jobs[id - 1]?.done) return id <= FREE_JOBS ? 'locked' : 'locked';
  if (id <= FREE_JOBS || save.newJobs === null || save.days.cleared < save.newJobs) return 'open';
  return 'tomorrow';
}
export const nextJob = () => JOBS.find((j) => lockOf(j.id) === 'open') ?? null;

/** A job was won; true if it's the first time. */
export function clearJob(id, { bonus, time }) {
  const j = jobOf(id), first = !j.done;
  j.done = true;
  j.bonus ||= bonus;
  j.fails = 0;
  j.best = j.best === null ? time : Math.min(j.best, time);
  put('jobs');
  if (first && id > FREE_JOBS) { save.days.cleared++; put('days'); }
  return first;
}
export function missJob(id) { jobOf(id).fails++; put('jobs'); }
export function goldStar(id) { jobOf(id).gold = true; put('jobs'); }

export function addBolts(n) { save.bolts = whole(save.bolts + n); put('bolts'); }
export function wear(look) {
  const key = look.kind;
  save.looks[key] = now[key] = save.looks[key] === look.id ? (key === 'hat' ? 'hard' : 'plain') : look.id;
  put('looks');
}
export function winLook(look) {
  save.looks.won.push(look.id);
  addBolts(-look.bolts);
  if (save.looks[look.kind] !== look.id) wear(look); else put('looks');
}

export function noteBoard({ high = 0, castle = null, laid = 0 }) {
  const b = save.board;
  if (high > b.high) b.high = high;
  if (castle !== null && (b.castle === null || castle < b.castle)) b.castle = castle;
  b.laid += laid;
  put('board');
}
