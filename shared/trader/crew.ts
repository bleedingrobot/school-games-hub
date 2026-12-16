/**
 * Captain ranks, crew and ship pets (docs/plans/trader-frontier/PLAN.md, A.2). Pure rules: the server and the screens
 * both use them.
 */
import { seededRandom } from '../maths/serverQuestions';
import type { Galaxy } from './galaxy';

// ---------------------------------------------------------------------------------------------
// Ranks
// ---------------------------------------------------------------------------------------------

/** The ten ranks, from the first to the last, with the rank points each needs. */
export const RANKS = [
  { name: 'Cadet', points: 0, badge: '🔰' },
  { name: 'Deckhand', points: 25, badge: '⚓' },
  { name: 'Pilot', points: 70, badge: '🛩️' },
  { name: 'Lieutenant', points: 140, badge: '🎖️' },
  { name: 'Navigator', points: 240, badge: '🧭' },
  { name: 'Commander', points: 380, badge: '⭐' },
  { name: 'Captain', points: 560, badge: '🌟' },
  { name: 'Commodore', points: 800, badge: '💫' },
  { name: 'Admiral', points: 1100, badge: '👑' },
  { name: 'Admiral of the Stars', points: 1500, badge: '🌌' },
] as const;

/** What earns rank points: profitable jumps, pirates beaten, quests, and later stages' feats. */
export const RANK_POINTS = { profitableJump: 1, pirate: 3, quest: 15, wanted: 10, wreckRoom: 2, relic: 5 } as const;

export interface RankInput {
  stats: { profitableJumps: number; piratesBeaten: number };
  quests?: { finished: readonly string[] };
  feats?: Record<string, number>;
}

const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

export function rankPoints(g: RankInput): number {
  const f = g.feats ?? {};
  return (
    n(g.stats.profitableJumps) * RANK_POINTS.profitableJump +
    n(g.stats.piratesBeaten) * RANK_POINTS.pirate +
    (g.quests?.finished.length ?? 0) * RANK_POINTS.quest +
    n(f.wanted) * RANK_POINTS.wanted +
    n(f.wrecks_searched) * RANK_POINTS.wreckRoom +
    n(f.relics) * RANK_POINTS.relic
  );
}

/** The rank number (0 Cadet ... 9 Admiral of the Stars). */
export function rankOf(g: RankInput): number {
  const p = rankPoints(g);
  let r = 0;
  RANKS.forEach((rank, i) => {
    if (p >= rank.points) r = i;
  });
  return r;
}

/** Points still needed for the next rank, or null at the top. */
export function toNextRank(g: RankInput): { next: string; need: number; got: number; of: number } | null {
  const r = rankOf(g);
  const next = RANKS[r + 1];
  if (!next) return null;
  const p = rankPoints(g);
  return { next: next.name, need: next.points - p, got: p - RANKS[r].points, of: next.points - RANKS[r].points };
}

// ---------------------------------------------------------------------------------------------
// Crew
// ---------------------------------------------------------------------------------------------

export type CrewJob = 'gunner' | 'engineer' | 'pilot' | 'trader' | 'navigator';

export const CREW_JOBS: Record<CrewJob, { name: string; wage: number; perk: string; icon: string }> = {
  gunner: { name: 'Gunner', wage: 40, perk: 'Stores one more laser charge before a fight.', icon: '🎯' },
  engineer: { name: 'Engineer', wage: 30, perk: 'Mends the hull for half price.', icon: '🔧' },
  pilot: { name: 'Pilot', wage: 30, perk: 'Better at getting away from pirates (+15%).', icon: '🕹️' },
  trader: { name: 'Trader', wage: 50, perk: 'Sells everything for 1% more.', icon: '💰' },
  navigator: { name: 'Navigator', wage: 60, perk: 'One more jump every day.', icon: '🗺️' },
};
export const CREW_MAX = 3;
/** A Pilot's extra chance to get away (percent). */
export const PILOT_FLEE = 15;
/** A Trader's extra on sales (hundredths of a percent). */
export const TRADER_SELL_BP = 100;
/** Planets with a crew bar: tech level this or more. */
export const CREW_BAR_TECH = 3;
/** How many people are looking for work in a bar on one day. */
export const CREW_OFFERS = 2;

export const CREW_NAMES = [
  'Ari', 'Bex', 'Cosmo', 'Dot', 'Ezra', 'Fen', 'Gigi', 'Hemi', 'Ivy', 'Jax',
  'Kiri', 'Luca', 'Moana', 'Nico', 'Ollie', 'Pip', 'Quinn', 'Rua', 'Sky', 'Tama',
] as const;

export interface CrewMember {
  job: CrewJob;
  /** Index into CREW_NAMES (also picks the face). */
  who: number;
}

/** Who is looking for work in this planet's bar today (the same for everyone on that day). */
export function crewOffers(galaxy: Galaxy, planet: number, day: number): CrewMember[] {
  if (!galaxy.planets[planet] || galaxy.planets[planet].tech < CREW_BAR_TECH) return [];
  const random = seededRandom(`trader-crew:${galaxy.seed}:${planet}:${day}`);
  const jobs = Object.keys(CREW_JOBS) as CrewJob[];
  const out: CrewMember[] = [];
  while (out.length < CREW_OFFERS) {
    const job = jobs[Math.floor(random() * jobs.length)];
    const who = Math.floor(random() * CREW_NAMES.length);
    if (!out.some((c) => c.job === job)) out.push({ job, who });
  }
  return out;
}

export const hasCrew = (t: { crew?: readonly CrewMember[] }, job: CrewJob): boolean => (t.crew ?? []).some((c) => c.job === job);
export const crewWages = (t: { crew?: readonly CrewMember[] }): number => (t.crew ?? []).reduce((a, c) => a + CREW_JOBS[c.job].wage, 0);

// ---------------------------------------------------------------------------------------------
// Ship pets
// ---------------------------------------------------------------------------------------------

export const PETS = [
  { id: 'cat', name: 'Space cat', icon: '🐱', cheer: 'purrs happily' },
  { id: 'puppy', name: 'Robot puppy', icon: '🐶', cheer: 'beeps and wags' },
  { id: 'jelly', name: 'Glow jellyfish', icon: '🪼', cheer: 'glows pink' },
  { id: 'owl', name: 'Star owl', icon: '🦉', cheer: 'hoots twice' },
  { id: 'axolotl', name: 'Moon axolotl', icon: '🦎', cheer: 'does a wiggle' },
  { id: 'kiwi', name: 'Rocket kiwi', icon: '🥝', cheer: 'zooms in a circle' },
  { id: 'slime', name: 'Comet slime', icon: '🫧', cheer: 'bounces about' },
  { id: 'dragon', name: 'Baby nebula dragon', icon: '🐉', cheer: 'puffs a tiny star' },
] as const;
export type PetId = (typeof PETS)[number]['id'];
export const isPet = (id: unknown): id is PetId => typeof id === 'string' && PETS.some((p) => p.id === id);

/** The pet a rank-up gives (ranks 2, 4, 6, 8 and 10 each give one), or null. */
export function petForRank(rank: number): PetId | null {
  const order: PetId[] = ['cat', 'puppy', 'owl', 'kiwi', 'dragon'];
  return rank >= 1 && rank % 2 === 1 ? order[(rank - 1) / 2] ?? null : null;
}

/** Pets found in a junk run: one in JUNK_PET_IN finished runs, from the run's seed, one not yet owned. */
export const JUNK_PET_IN = 12;
export function junkPet(seed: string, owned: readonly string[], sure = false): PetId | null {
  const random = seededRandom(`trader-pet:${seed}`);
  if (Math.floor(random() * JUNK_PET_IN) !== 0 && !sure) return null;
  const left = (['jelly', 'axolotl', 'slime'] as PetId[]).filter((p) => !owned.includes(p));
  return left.length ? left[Math.floor(random() * left.length)] : null;
}
