/**
 * Christmas Spirit (docs/plans/xmas-spirit/PLAN.md): a whole-school December quest for Years 4 to 6. One easy challenge in
 * each of 10 games, counted from 1 to 31 December (NZ). Each must match a row in public.xmas_challenges (same measure and
 * amount, migration 20261204071553_xmas_spirit.sql; shared/quests/titles.test.ts checks). Everything that counts is on the server.
 */
export const XMAS_STARTS = '2026-12-01';
export const XMAS_ENDS = '2026-12-31';

export interface XmasChallenge {
  /** The game's home card id (its address). */
  id: string;
  game: string;
  /** The quest_tallies measure the server counts. */
  measure: string;
  amount: number;
  /** What to do, as a command. */
  goal: string;
  unit: { one: string; many: string };
  emoji: string;
  /** The bauble's colour while it isn't painted (and its glow). */
  colour: string;
}

const c = (id: string, game: string, measure: string, amount: number, goal: string, one: string, many: string, emoji: string, colour: string): XmasChallenge =>
  ({ id, game, measure, amount, goal, unit: { one, many }, emoji, colour });

export const XMAS_CHALLENGES: readonly XmasChallenge[] = [
  c('toonflap', 'Toon Flap', 'toonflap_runs', 5, 'Fly 5 runs', 'run', 'runs', '🐦', '#4fb3ff'),
  c('goblinstorm', 'Goblin Storm', 'goblinstorm_runs', 3, 'Finish 3 runs', 'run', 'runs', '👺', '#9b59ff'),
  c('archery', 'Archery Challenge', 'archery_fights', 2, 'Finish 2 bot fights (win or lose)', 'fight', 'fights', '🏹', '#2ecc71'),
  c('diamond', 'Diamond Drop', 'diamond_levels', 3, 'Play 3 levels (replays count)', 'level', 'levels', '💎', '#3a5bd9'),
  c('neonjump', 'Neon Jump', 'neonjump_finishes', 2, 'Finish 2 levels (replays count)', 'level', 'levels', '🤖', '#00e5ff'),
  c('marble', 'Marble Rush', 'marble_runs', 3, 'Roll 3 runs', 'run', 'runs', '🔵', '#ff8a1f'),
  c('potion', 'Potion Shop', 'potion_answers', 20, 'Get 20 right answers', 'right answer', 'right answers', '🧪', '#1abc9c'),
  c('dragon-maths', 'Dragon Maths', 'lord_arena', 2, 'Fight 2 arena fights (any result)', 'arena fight', 'arena fights', '🐉', '#e74c3c'),
  c('isles', 'Sky Isles', 'isles_races', 2, 'Start 2 races (any result)', 'race', 'races', '🏝️', '#7fe3e0'),
  c('bonkers', 'Smash Quest', 'bonkers_adventures', 1, 'Finish 1 adventure (win or lose)', 'adventure', 'adventures', '🔨', '#ff4fa3'),
];

export const xmasChallenge = (id: string) => XMAS_CHALLENGES.find((x) => x.id === id);

/** Rewards for challenges finished (xmas_awards() in the migration gives them; snow and the fanfare are shown here). */
export interface XmasReward {
  at: number;
  emoji: string;
  text: string;
}
export const XMAS_REWARDS: readonly XmasReward[] = [
  { at: 1, emoji: '🧝', text: 'Title: Santa’s Little Helper' },
  { at: 3, emoji: '🍭', text: 'Candy Cane frame + Christmas Reindeer profile picture + bronze Christmas Spirit trophy' },
  { at: 5, emoji: '❄️', text: 'Snow falls on your home page + title: Snow Wizard' },
  { at: 6, emoji: '🥈', text: 'Silver Christmas Spirit trophy + silver ring on your picture' },
  { at: 7, emoji: '🎄', text: 'Christmas Lights frame' },
  { at: 8, emoji: '🦌', text: 'Title: Reindeer Rider' },
  { at: 10, emoji: '🎅', text: 'CHRISTMAS LEGEND: gold title, Golden Star frame, gold trophy, a gold ring and Santa’s fly-past' },
];
export const SNOW_AT = 5;
export const LEGEND_AT = XMAS_CHALLENGES.length;

/** The rewards a pupil reached by going from `before` to `after` challenges done. */
export const newRewards = (before: number, after: number) => XMAS_REWARDS.filter((r) => r.at > before && r.at <= after);

/**
 * The school Spirit meter: challenges finished by everyone. Each milestone lights another part of the big tree; the last
 * lights the star.
 */
export const XMAS_MILESTONES: readonly { at: number; name: string }[] = [
  { at: 25, name: 'Baubles' },
  { at: 75, name: 'Tinsel' },
  { at: 150, name: 'Fairy lights' },
  { at: 250, name: 'Presents' },
  { at: 400, name: 'Snow' },
  { at: 600, name: 'The star' },
];

/** How many milestones the school has reached, and the next one (undefined once the star is lit). */
export function meter(total: number) {
  const reached = XMAS_MILESTONES.filter((m) => total >= m.at).length;
  return { reached, next: XMAS_MILESTONES[reached] as { at: number; name: string } | undefined };
}

/** Days left in the quest, counting today, for a NZ day YYYY-MM-DD. */
export function daysLeft(today: string): number {
  const ms = Date.parse(`${XMAS_ENDS}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000) + 1);
}
