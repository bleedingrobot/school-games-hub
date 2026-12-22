/**
 * What a pupil has done, in one JSON text the hub keeps for them: stars on each patrol, treats and training, hats and scarves won, the Cat Book and
 * bests, and today's count of new patrols. The hub's leaderboard reads long.rounds, long.sent, sent and quick (public.game_measures), so keep their
 * names. The rules of what is open live here too, with no page, so shared/pom/pom.test.ts can check them.
 */
import { keep, kept } from './hub.js';
import { PATROLS } from './patrols.js';
import { MAX_LEVEL, TRAINING, noTraining } from './shop.js';

/** The first few patrols are ready at once; after that the hub says how many new ones a day (NEW_PATROLS_A_DAY). */
export const FREE_PATROLS = 3;

export const fresh = () => ({ stars: {}, treats: 0, earned: 0, up: noTraining(), hats: ['none'], scarves: ['none'], hat: 'none', scarf: 'none', losses: {}, book: {}, sent: 0, poms: 0, quick: 0, long: { rounds: 0, sent: 0 }, day: '', used: 0, music: true });

export function readSave(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '');
    if (o && typeof o === 'object') for (const k of Object.keys(s)) if (k in o && o[k] !== null && typeof o[k] === typeof s[k] && Array.isArray(o[k]) === Array.isArray(s[k])) s[k] = o[k];
  } catch { /* A new ranger. */ }
  s.up = { ...noTraining(), ...s.up };
  for (const k of Object.keys(s.up)) s.up[k] = Math.max(0, Math.min(MAX_LEVEL, Math.floor(Number(s.up[k]) || 0)));
  s.long = { rounds: Number(s.long.rounds) || 0, sent: Number(s.long.sent) || 0 };
  return s;
}

export const save = readSave(typeof localStorage === 'undefined' ? null : kept('save'));
export const keepSave = () => keep('save', JSON.stringify(save));

export const starsOn = (s, i) => s.stars[i] ?? [0, 0, 0];
export const passed = (s, i) => starsOn(s, i)[0] === 1;
export const allStars = (s) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const usedToday = (s, today) => (s.day === today ? s.used : 0);

/** 'open', 'locked' (win the one before) or 'tomorrow' (today's new patrols are used up). `allowed` null: no limit. */
export function patrolState(s, i, today, allowed) {
  if (passed(s, i)) return 'open';
  if (i > 0 && !passed(s, i - 1)) return 'locked';
  if (i >= FREE_PATROLS && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}
export const nextPatrol = (s) => PATROLS.find((p) => !passed(s, p.i)) ?? null;
/** Places for the Long Patrol: each one the patrols have reached (the jungle always). */
export const placeOpen = (s, n) => n === 0 || passed(s, n * 4 - 1);
/** How many patrols have been won in a row from the start: it says which Poms have joined. */
export const wonSoFar = (s) => { let n = 0; while (n < PATROLS.length && passed(s, n)) n++; return n; };

/** Two thirds of the den's hearts left earns the second star. */
export const HEARTS_FOR_STAR = 2 / 3;
/** A patrol is over: stars, losses (they make it a little easier) and one of today's new patrols if it's the first win. */
export function finishPatrol(s, i, won, hearts, today) {
  if (!won) { s.losses[i] = (s.losses[i] ?? 0) + 1; return { won: false, first: false }; }
  const first = !passed(s, i), st = [...starsOn(s, i)];
  st[0] = 1;
  if (hearts >= HEARTS_FOR_STAR) st[1] = 1;
  s.stars[i] = st;
  delete s.losses[i];
  if (first && i >= FREE_PATROLS) { s.used = usedToday(s, today) + 1; s.day = today; }
  return { won: true, first };
}
export function buy(s, k) {
  const u = TRAINING.find((x) => x.k === k), lvl = s.up[k];
  if (!u || lvl >= MAX_LEVEL || s.treats < u.cost[lvl]) return false;
  s.treats -= u.cost[lvl];
  s.up[k]++;
  return true;
}
