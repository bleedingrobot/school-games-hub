/**
 * The Grand Prix (docs/IRON-PLAN.md, sections 6 and 10): 4 cups of 4 races, points 15-12-10-8-6-4-2-1, each cup at
 * Bronze (Easy computer cars), Silver (Medium) or Gold (Hard). Win a cup on a tier (most points after 4 races) to open the
 * next tier; gold in all 4 is the Iron Crown.
 *
 * Each cup plays the 4 tracks in its own order with its own twist. Until Stage 5's tracks exist every race runs on Test
 * Yard (`cupTrack`), so the order and twists are data, ready for the real tracks. A cup's grid is fixed for its 4 races
 * (made from its first race's seed) and kept on the server with the points so far (`CupRun`). The server adds the points
 * from its own replay only.
 */
import { BOT_LEVELS, CARS, type BotLevel } from './config';

export type Twist = 'heavy' | 'pads' | 'storm' | 'rain';

export interface CupDef {
  id: string;
  name: string;
  icon: string;
  /** Track ids in the cup's order (its home track first). */
  tracks: readonly string[];
  twist: Twist;
  twistText: string;
}

export const CUPS: readonly CupDef[] = [
  { id: 'scrap', name: 'Scrap Cup', icon: '🔩', tracks: ['scrapyard', 'foundry', 'canyon', 'docks'], twist: 'heavy', twistText: 'Heavy grid: every computer car is a big heavy' },
  { id: 'furnace', name: 'Furnace Cup', icon: '🔥', tracks: ['foundry', 'canyon', 'docks', 'scrapyard'], twist: 'pads', twistText: 'Extra boost pads on every track' },
  { id: 'dust', name: 'Dust Cup', icon: '🌪️', tracks: ['canyon', 'docks', 'scrapyard', 'foundry'], twist: 'storm', twistText: 'Dust storms roll across the track' },
  { id: 'harbour', name: 'Harbour Cup', icon: '⚓', tracks: ['docks', 'scrapyard', 'foundry', 'canyon'], twist: 'rain', twistText: 'Rain on every track: less grip in the bends' },
];
export const cupById = (id: unknown): CupDef | undefined => CUPS.find((c) => c.id === id);

/** Bronze, Silver, Gold: the computer cars' level for each. */
export const TIERS: readonly { name: string; level: BotLevel; colour: string }[] = [
  { name: 'Bronze', level: 'easy', colour: '#cd7f32' },
  { name: 'Silver', level: 'medium', colour: '#c0c7cf' },
  { name: 'Gold', level: 'hard', colour: '#ffd43b' },
];
export const RACES_A_CUP = 4;
/** Points for 1st to 8th in each race. */
export const CUP_POINTS = [15, 12, 10, 8, 6, 4, 2, 1] as const;
/** Coins for winning a cup, × 1.5 on Gold. */
export const CUP_WIN_COINS = 5;
export const cupWinCoins = (tier: number): number => (tier === 2 ? Math.round(CUP_WIN_COINS * 1.5) : CUP_WIN_COINS);
/** Your slot on a cup's grid (the middle of the pack). */
export const CUP_YOU = 4;

/** The highest tier won per cup: 0 none, 1 Bronze, 2 Silver, 3 Gold. */
export type CupsWon = Record<string, number>;

/** A cup in progress, kept on the server: the grid (car ids, you at CUP_YOU), races done and points per grid slot. */
export interface CupRun {
  cup: string;
  tier: number;
  grid: string[];
  race: number;
  points: number[];
}

/** The track for race n of a cup: the cup's own once it exists (Stage 5), Test Yard until then. */
export function cupTrack(cup: CupDef, n: number, known: (id: string) => boolean): string {
  const id = cup.tracks[n % cup.tracks.length];
  return known(id) ? id : 'testyard';
}

/** A cup's grid from its first race's seed: 7 computer cars round you (the Scrap Cup: all heavies). */
export function cupGrid(cup: CupDef, carId: string, seed: number): string[] {
  let s = seed;
  const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const pool = cup.twist === 'heavy' ? CARS.filter((c) => c.cls === 'heavy') : CARS.filter((c) => c.id !== carId);
  const picked: string[] = [];
  if (cup.twist === 'heavy') for (let i = 0; i < 7; i++) picked.push(pool[Math.floor(rand() * pool.length)].id);
  else picked.push(...pool.map((c) => ({ c, r: rand() })).sort((a, b) => a.r - b.r).slice(0, 7).map((x) => x.c.id));
  picked.splice(CUP_YOU, 0, carId);
  return picked;
}

/** Can this tier of this cup be raced? Bronze always; Silver once Bronze is won; Gold once Silver is. */
export const tierOpen = (won: CupsWon, cup: string, tier: number): boolean => tier >= 0 && tier <= 2 && (won[cup] ?? 0) >= tier;

/** Cup tiers won altogether (out of 12). */
export const cupsWonCount = (won: CupsWon): number => CUPS.reduce((n, c) => n + Math.min(3, won[c.id] ?? 0), 0);
/** Gold in all 4: the Iron Crown. */
export const hasCrown = (won: CupsWon): boolean => CUPS.every((c) => (won[c.id] ?? 0) >= 3);

/** Standings: grid slots from most points to fewest (ties: the better place in the last race, then the grid). */
export function standings(points: readonly number[], lastPlaces: readonly number[]): number[] {
  return points.map((_, k) => k).sort((a, b) => points[b] - points[a] || (lastPlaces[a] ?? 9) - (lastPlaces[b] ?? 9) || a - b);
}

export interface CupAfter {
  /** The run to keep (null once the cup is over). */
  run: CupRun | null;
  points: number[];
  /** Standings after this race (grid slots, first to last). */
  table: number[];
  /** Over: your final place in the cup, and whether you won it. */
  done: boolean;
  place: number;
  won: boolean;
}

/** Adds one race's points (each grid slot's place, 1 = first) to a cup run. */
export function afterCupRace(run: CupRun, places: readonly number[]): CupAfter {
  const points = run.points.map((p, k) => p + (CUP_POINTS[(places[k] ?? 8) - 1] ?? 0));
  const table = standings(points, places);
  const race = run.race + 1;
  const done = race >= RACES_A_CUP;
  const place = table.indexOf(CUP_YOU) + 1;
  return { run: done ? null : { ...run, race, points }, points, table, done, place, won: done && place === 1 };
}

/** Reads a kept cup run; null if it isn't one. */
export function readRun(x: unknown): CupRun | null {
  if (!x || typeof x !== 'object') return null;
  const r = x as Record<string, unknown>;
  if (!cupById(r.cup) || !Number.isInteger(r.tier) || (r.tier as number) < 0 || (r.tier as number) > 2) return null;
  if (!Array.isArray(r.grid) || r.grid.length !== 8 || !r.grid.every((g) => typeof g === 'string')) return null;
  if (!Number.isInteger(r.race) || (r.race as number) < 1 || (r.race as number) >= RACES_A_CUP) return null;
  if (!Array.isArray(r.points) || r.points.length !== 8 || !r.points.every((p) => Number.isInteger(p))) return null;
  return { cup: r.cup as string, tier: r.tier as number, grid: r.grid as string[], race: r.race as number, points: r.points as number[] };
}

/** The next step line on the menu (a pure function, so it is the same everywhere). */
export function nextStep(won: CupsWon, run: CupRun | null): string {
  if (run) {
    const cup = cupById(run.cup);
    return `Finish the ${cup?.name ?? 'cup'} on ${TIERS[run.tier].name}: race ${run.race + 1} of ${RACES_A_CUP} next.`;
  }
  if (hasCrown(won)) return 'You hold the Iron Crown! Try Time Trial for your best laps.';
  for (let tier = 0; tier < 3; tier++) {
    for (const cup of CUPS) {
      if ((won[cup.id] ?? 0) <= tier) {
        return tier < 2
          ? `Win the ${cup.name} on ${TIERS[tier].name} to open ${TIERS[tier + 1].name}.`
          : `Win the ${cup.name} on Gold: ${CUPS.filter((c) => (won[c.id] ?? 0) < 3).length} to go for the Iron Crown.`;
      }
    }
  }
  return '';
}

/** The computer cars' speed share for a level, a little different car by car so they spread out. */
export const levelShare = (level: BotLevel, i: number): number => Math.min(1, BOT_LEVELS[level].speed + ((i * 3) % 7) * 0.01);
