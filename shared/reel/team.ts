/**
 * The crab team (docs/plans/reel-crab-team/PLAN.md): every crab in the catch book can be named, wear a hat, be trained (three
 * skills, 0 to 5) and raced to the beat (beat.ts) in five cups of three races. Pure rules; the server (server.ts) calls them.
 * Training, a hat from the hat stand and each race have one question first, kept like a shop question as `crab:<item>`:
 *   train:<crab>:<skill>    race:<crab>:<cup>    hat:<hat>
 *
 * Exports (keep stable): SKILLS, SKILL_INFO, TRAIN_STEPS, TRAINS_A_DAY, FEED_COST, FEED_TRAINS, HATS, HAT_IDS, CRAB_NAMES, CUP_POINTS,
 * emptyTeam, readTeam, crabOf, levelOf, totalLevel, trainsLeft, cupOpen, parseItem, teamRefusal, train, buyHat, feed, wear, rename, openRace, finishRace.
 */
import { CUPS, RACES_A_CUP, RIVALS, replayRace, standings, type RaceSetup, type Tap } from './beat';
import type { Progress } from './collection';
import { CRAB_SPEED, RACE_COINS, RACES_A_DAY } from './extras';
import type { FishId } from './fish';
import { DT } from './config';

export const SKILLS = ['speed', 'rhythm', 'grit'] as const;
export type Skill = (typeof SKILLS)[number];
export const SKILL_INFO: Record<Skill, { name: string; what: string; art: string }> = {
  speed: { name: 'Speed', what: 'Runs faster.', art: 'race-shoes' },
  rhythm: { name: 'Rhythm', what: 'More time to hit every beat.', art: 'race-drum' },
  grit: { name: 'Grit', what: 'A missed beat slows it less.', art: 'race-weights' },
};
/** Trainings needed for levels 1 to 5. */
export const TRAIN_STEPS = [1, 2, 2, 3, 4];
const MAX_TRAIN = TRAIN_STEPS.reduce((a, b) => a + b, 0);
/** Trainings a crab has the energy for each day, and what a snack adds (once a day). */
export const TRAINS_A_DAY = 3;
export const FEED_COST = 10;
export const FEED_TRAINS = 2;

export const HATS = {
  party: { name: 'Party hat', cost: 40 }, beanie: { name: 'Woolly beanie', cost: 60 }, cap: { name: 'Red cap', cost: 80 },
  pirate: { name: 'Pirate hat', cost: 120 }, wizard: { name: 'Wizard hat', cost: 200 },
  sunhat: { name: 'Sun hat', cup: 0 }, flower: { name: 'Pōhutukawa crown', cup: 1 }, feather: { name: 'Gull feather hat', cup: 2 },
  captain: { name: 'Captain’s cap', cup: 3 }, crown: { name: 'Golden Claw crown', cup: 4 },
} as const satisfies Record<string, { name: string; cost?: number; cup?: number }>;
export type HatId = keyof typeof HATS;
export const HAT_IDS = Object.keys(HATS) as HatId[];
const hatCost = (id: HatId): number | undefined => (HATS[id] as { cost?: number }).cost;

/** Names to pick from (no typing). Saved by place in the list: only add to the end. */
export const CRAB_NAMES = ['Nipper', 'Scuttles', 'Snappy', 'Pebbles', 'Sandy', 'Zoomer', 'Biscuit', 'Captain Pinch', 'Turbo', 'Pipi', 'Shelly', 'Bubbles', 'Rocky', 'Wiggles', 'Pickle', 'Disco'];

/** Cup points for 1st to 4th in each race. */
export const CUP_POINTS = [5, 3, 2, 1];

export interface TeamCrab {
  /** Trainings done in each skill. */
  speed: number;
  rhythm: number;
  grit: number;
  /** A place in CRAB_NAMES, or -1. */
  name: number;
  hat: HatId | '';
  /** Today's trainings, and whether it has had its snack. */
  day: string;
  n: number;
  fed: boolean;
}
export interface CupRun { cup: number; race: number; /** Points so far: you, then RIVALS in order. */ pts: number[] }
export interface OpenRace extends RaceSetup { /** When the race could start, ms since 1970. */ at: number }
export interface Team {
  crabs: Partial<Record<FishId, TeamCrab>>;
  hats: HatId[];
  /** Best result in each cup: 3 won, 2 second, 1 finished, 0 not yet. */
  stars: number[];
  run: CupRun | null;
  open: OpenRace | null;
  /** Most beats in a row, cups won, and the most levels on one crab (read by the achievements). */
  streak: number;
  cups: number;
  coach: number;
}

export const emptyTeam = (): Team => ({ crabs: {}, hats: [], stars: CUPS.map(() => 0), run: null, open: null, streak: 0, cups: 0, coach: 0 });
export const newCrab = (): TeamCrab => ({ speed: 0, rhythm: 0, grit: 0, name: -1, hat: '', day: '', n: 0, fed: false });
export const isCrab = (id: unknown): id is FishId => typeof id === 'string' && CRAB_SPEED[id as FishId] !== undefined;

/** Gus lends every pupil the hermit crab, so anyone can race; the others have to be in the catch book. */
export const LOAN_CRAB: FishId = 'hermit';
export const canRace = (p: Pick<Progress, 'log'>, id: unknown): id is FishId => isCrab(id) && (id === LOAN_CRAB || p.log[id] !== undefined);

const int = (v: unknown, max: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);

/** A saved team with every field in range (an old save gets an empty one). */
export function readTeam(raw: unknown): Team {
  const t = emptyTeam();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  t.hats = Array.isArray(r.hats) ? HAT_IDS.filter((h) => (r.hats as unknown[]).includes(h)) : [];
  const crabs = (r.crabs && typeof r.crabs === 'object' ? r.crabs : {}) as Record<string, Record<string, unknown>>;
  for (const id of Object.keys(crabs)) {
    const c = crabs[id];
    if (!isCrab(id) || !c || typeof c !== 'object') continue;
    t.crabs[id] = {
      speed: int(c.speed, MAX_TRAIN), rhythm: int(c.rhythm, MAX_TRAIN), grit: int(c.grit, MAX_TRAIN),
      name: typeof c.name === 'number' && CRAB_NAMES[c.name] !== undefined ? c.name : -1, hat: t.hats.includes(c.hat as HatId) ? (c.hat as HatId) : '',
      day: typeof c.day === 'string' ? c.day : '', n: int(c.n, 99), fed: c.fed === true,
    };
  }
  const stars = Array.isArray(r.stars) ? r.stars : [];
  t.stars = CUPS.map((_, i) => int(stars[i], 3));
  const run = r.run as Record<string, unknown> | null | undefined;
  if (run && typeof run === 'object' && CUPS[run.cup as number] && Array.isArray(run.pts) && run.pts.length === 4) {
    t.run = { cup: run.cup as number, race: int(run.race, RACES_A_CUP - 1), pts: run.pts.map((n) => int(n, 99)) };
  }
  const o = r.open as Record<string, unknown> | null | undefined;
  if (o && typeof o === 'object' && typeof o.seed === 'string' && typeof o.at === 'number' && CUPS[o.cup as number] && isCrab(o.crab)) {
    t.open = { seed: o.seed, cup: o.cup as number, crab: o.crab, speed: int(o.speed, 5), rhythm: int(o.rhythm, 5), grit: int(o.grit, 5), boosted: o.boosted === true, gentle: o.gentle === true, at: o.at };
  }
  t.streak = int(r.streak, 9999);
  t.cups = int(r.cups, 1e6);
  t.coach = int(r.coach, 15);
  return t;
}

export const crabOf = (t: Team, id: FishId): TeamCrab => t.crabs[id] ?? newCrab();
/** Level 0 to 5 from the trainings done, and how far to the next. */
export function levelOf(done: number): { level: number; into: number; need: number } {
  let left = done;
  for (let i = 0; i < TRAIN_STEPS.length; i++) {
    if (left < TRAIN_STEPS[i]) return { level: i, into: left, need: TRAIN_STEPS[i] };
    left -= TRAIN_STEPS[i];
  }
  return { level: 5, into: 0, need: 0 };
}
export const totalLevel = (c: TeamCrab): number => SKILLS.reduce((n, s) => n + levelOf(c[s]).level, 0);
export const trainsLeft = (c: TeamCrab, day: string): number => (c.day === day ? Math.max(0, TRAINS_A_DAY + (c.fed ? FEED_TRAINS : 0) - c.n) : TRAINS_A_DAY);
/** The first cup is open; each other one opens with 1st or 2nd in the cup before it. */
export const cupOpen = (stars: readonly number[], cup: number): boolean => cup === 0 || (stars[cup - 1] ?? 0) >= 2;

export type TeamItem = { kind: 'train'; crab: FishId; skill: Skill } | { kind: 'race'; crab: FishId; cup: number } | { kind: 'hat'; hat: HatId };
export function parseItem(text: unknown): TeamItem | null {
  if (typeof text !== 'string') return null;
  const [kind, a, b] = text.split(':');
  if (kind === 'train' && isCrab(a) && SKILLS.includes(b as Skill)) return { kind, crab: a, skill: b as Skill };
  if (kind === 'race' && isCrab(a) && /^[0-4]$/.test(b ?? '')) return { kind, crab: a, cup: Number(b) };
  if (kind === 'hat' && HAT_IDS.includes(a as HatId)) return { kind, hat: a as HatId };
  return null;
}

/** Why this can't be done now (a REFUSALS code), or null. */
export function teamRefusal(p: Progress, item: TeamItem, day: string): string | null {
  if (item.kind === 'hat') {
    const cost = hatCost(item.hat);
    if (p.team.hats.includes(item.hat)) return 'maxed';
    if (cost === undefined) return 'cup-hat';
    return p.coins < cost ? 'coins' : null;
  }
  if (!canRace(p, item.crab)) return 'crab';
  if (item.kind === 'race') return cupOpen(p.team.stars, item.cup) ? null : 'cup';
  const c = crabOf(p.team, item.crab);
  if (levelOf(c[item.skill]).level >= 5) return 'trained';
  return trainsLeft(c, day) <= 0 ? 'tired' : null;
}

const withCrab = (p: Progress, id: FishId, c: TeamCrab): Progress => ({ ...p, team: { ...p.team, crabs: { ...p.team.crabs, [id]: c }, coach: Math.max(p.team.coach, totalLevel(c)) } });
const fresh = (c: TeamCrab, day: string): TeamCrab => (c.day === day ? c : { ...c, day, n: 0, fed: false });

export function train(p: Progress, crab: FishId, skill: Skill, day: string): Progress {
  const c = fresh(crabOf(p.team, crab), day);
  return withCrab(p, crab, { ...c, [skill]: Math.min(MAX_TRAIN, c[skill] + 1), n: c.n + 1 });
}
export function buyHat(p: Progress, hat: HatId): Progress {
  return { ...p, coins: p.coins - (hatCost(hat) ?? 0), team: { ...p.team, hats: [...p.team.hats, hat] } };
}

/** A snack from the bag: more energy to train today. Null if it can't. */
export function feed(p: Progress, crab: unknown, day: string): Progress | null {
  if (!canRace(p, crab) || p.coins < FEED_COST) return null;
  const c = fresh(crabOf(p.team, crab), day);
  return c.fed ? null : { ...withCrab(p, crab, { ...c, fed: true }), coins: p.coins - FEED_COST };
}
export function wear(p: Progress, crab: unknown, hat: unknown): Progress | null {
  if (!canRace(p, crab) || !(hat === '' || p.team.hats.includes(hat as HatId))) return null;
  return withCrab(p, crab, { ...crabOf(p.team, crab), hat: hat as HatId | '' });
}
export function rename(p: Progress, crab: unknown, name: unknown): Progress | null {
  if (!canRace(p, crab) || !(name === -1 || (Number.isInteger(name) && CRAB_NAMES[name as number] !== undefined))) return null;
  return withCrab(p, crab, { ...crabOf(p.team, crab), name: name as number });
}

/** Lines the crabs up. A race in another cup starts that cup from its first race; a race left half way is simply run again. */
export function openRace(p: Progress, crab: FishId, cup: number, o: { seed: string; boosted: boolean; gentle: boolean; at: number }): Progress {
  const c = crabOf(p.team, crab);
  const run = p.team.run?.cup === cup ? p.team.run : { cup, race: 0, pts: [0, 0, 0, 0] };
  const open: OpenRace = { seed: o.seed, cup, crab, speed: levelOf(c.speed).level, rhythm: levelOf(c.rhythm).level, grit: levelOf(c.grit).level, boosted: o.boosted, gentle: o.gentle, at: o.at };
  return { ...p, team: { ...p.team, run, open } };
}

export interface RaceResult {
  crab: FishId;
  cup: number;
  /** Which race of the cup this was (0 to 2). */
  race: number;
  /** 0 = first. */
  place: number;
  order: string[];
  coins: number;
  hits: number;
  perfects: number;
  misses: number;
  streak: number;
  /** Cup points after this race: you, then RIVALS in order. */
  pts: number[];
  /** After the last race. */
  cupDone?: { place: number; stars: number; first: boolean; coins: number; pearls: number; hat: HatId | ''; opens: number | null };
}

/** Plays the taps again and pays out. Null: no open race, or it came back faster than it can be run. */
export function finishRace(p: Progress, taps: readonly Tap[], day: string, now: number): { progress: Progress; result: RaceResult } | null {
  const { open } = p.team;
  if (!open) return null;
  const s = replayRace(open, taps);
  if (now - open.at < s.steps * DT * 1000 - 1500) return null;
  const run = p.team.run?.cup === open.cup ? p.team.run : { cup: open.cup, race: 0, pts: [0, 0, 0, 0] };
  const order = standings(s).map((r) => r.who);
  const place = order.indexOf('you');
  const pts = ['you', ...RIVALS.map((r) => r.name)].map((who, i) => run.pts[i] + CUP_POINTS[order.indexOf(who)]);
  const n = p.races.day === day ? p.races.n : 0;
  let coins = n < RACES_A_DAY ? RACE_COINS[place] : 0;
  const result: RaceResult = { crab: open.crab, cup: open.cup, race: run.race, place, order, coins, hits: s.hits, perfects: s.perfects, misses: s.misses, streak: s.best, pts };
  const team: Team = { ...p.team, open: null, run: { cup: open.cup, race: run.race + 1, pts }, streak: Math.max(p.team.streak, s.best) };
  let pearls = 0;
  if (run.race + 1 >= RACES_A_CUP) {
    // A tie goes to the pupil.
    const cupPlace = pts.slice(1).filter((v) => v > pts[0]).length;
    const stars = cupPlace === 0 ? 3 : cupPlace === 1 ? 2 : 1;
    const had = p.team.stars[open.cup];
    const first = stars === 3 && had < 3;
    const hat = first ? HAT_IDS.find((h) => (HATS[h] as { cup?: number }).cup === open.cup)! : '';
    const bonus = first ? CUPS[open.cup].bonus : 0;
    pearls = first ? 1 : 0;
    coins += bonus;
    result.coins = coins;
    team.run = null;
    team.stars = p.team.stars.map((v, i) => (i === open.cup ? Math.max(v, stars) : v));
    if (stars === 3) team.cups++;
    if (hat && !team.hats.includes(hat)) team.hats = [...team.hats, hat];
    result.cupDone = { place: cupPlace, stars, first, coins: bonus, pearls, hat, opens: stars >= 2 && had < 2 && open.cup + 1 < CUPS.length ? open.cup + 1 : null };
  }
  const progress: Progress = {
    ...p, team, coins: p.coins + coins, coinsTotal: p.coinsTotal + coins, pearls: p.pearls + pearls,
    races: { day, n: n + 1, wins: p.races.wins + (place === 0 ? 1 : 0) },
  };
  return { progress, result };
}
