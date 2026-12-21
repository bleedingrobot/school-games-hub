/**
 * Sky Bashers' adventure: ten worlds of four fights, the fourth its boss. Each fight is a FightSetup for sim.ts. Foes get
 * cleverer world by world; losing a fight makes its foes a little easier each time (up to four times), so nobody is stuck.
 * scripts/bashers-sim.ts plays them all.
 */
import { WORLD_DAYS } from '../../../../shared/bashers/config';
import { ARENAS, WORLD_ORDER, type WorldId } from './arenas';
import type { HeroId } from './heroes';
import type { FighterSetup, FightSetup, Mode } from './sim';

export interface Level {
  id: string;
  world: number;
  fight: number;
  title: string;
  goal: string;
  mode: Mode;
  seconds: number;
  lives: number;
  skill: number;
  foes: HeroId[];
  /** The computer's heroes on your side (team fights). */
  friends?: HeroId[];
  foeLives: number;
  boss?: { hero: HeroId; name: string; size: number; sturdy: number; strength: number };
  /** Coins for the first win; replays give a third. */
  coins: number;
}

export const MODE_WORDS: Record<Mode, { name: string; goal: string }> = {
  stand: { name: 'Last one standing', goal: 'Knock everyone off until only you are left.' },
  rush: { name: 'Knock-out rush', goal: 'Get the most knock-outs before the time runs out.' },
  team: { name: 'Team battle', goal: 'You and your team against theirs.' },
  survive: { name: 'Hang on!', goal: 'Still have a life left when the time runs out.' },
  boss: { name: 'Boss battle', goal: 'Knock out the giant boss.' },
};

interface W { foes: HeroId[][]; second: 'rush' | 'team' | 'survive'; boss: { hero: HeroId; name: string } }
const W: Record<WorldId, W> = {
  meadow: { foes: [['woolly'], ['woolly', 'kiwi', 'penguin'], ['penguin', 'woolly']], second: 'rush', boss: { hero: 'woolly', name: 'Big Baa' } },
  beach: { foes: [['penguin', 'kiwi'], ['penguin', 'kea'], ['kea', 'penguin', 'woolly']], second: 'team', boss: { hero: 'penguin', name: 'Captain Waddle' } },
  candy: { foes: [['kea', 'woolly'], ['woolly', 'penguin', 'kea'], ['kea', 'kiwi', 'penguin']], second: 'survive', boss: { hero: 'kea', name: 'The Snack Snatcher' } },
  ice: { foes: [['penguin', 'penguin'], ['penguin', 'kea', 'woolly'], ['penguin', 'tuatara', 'kea']], second: 'rush', boss: { hero: 'penguin', name: 'Queen Iceberg' } },
  jungle: { foes: [['tuatara', 'kea'], ['tuatara', 'tiger', 'kiwi'], ['tuatara', 'tiger', 'kea']], second: 'team', boss: { hero: 'tuatara', name: 'Old Mossback' } },
  volcano: { foes: [['dragon', 'tuatara'], ['dragon', 'tiger', 'tuatara'], ['dragon', 'dragon', 'tuatara', 'tiger']], second: 'survive', boss: { hero: 'dragon', name: 'Sizzle the Great' } },
  toys: { foes: [['robot', 'robot'], ['robot', 'woolly', 'dragon'], ['robot', 'tiger', 'robot', 'kea']], second: 'rush', boss: { hero: 'robot', name: 'Wind-up Walter' } },
  storm: { foes: [['kea', 'robot', 'dragon'], ['robot', 'kea', 'tiger'], ['robot', 'dragon', 'kea', 'tuatara']], second: 'team', boss: { hero: 'kea', name: 'Thunder Beak' } },
  crystal: { foes: [['tiger', 'robot', 'tuatara'], ['tiger', 'dragon', 'robot', 'penguin'], ['tiger', 'tiger', 'dragon', 'robot', 'kea']], second: 'survive', boss: { hero: 'tiger', name: 'Crystal Claws' } },
  space: { foes: [['robot', 'dragon', 'tiger'], ['robot', 'tiger', 'dragon'], ['kiwi', 'woolly', 'penguin', 'kea', 'tuatara', 'robot', 'dragon']], second: 'rush', boss: { hero: 'dragon', name: 'Captain Cosmos' } },
};

function make(world: number, fight: number): Level {
  const id = WORLD_ORDER[world];
  const w = W[id];
  const base = 0.03 + world * 0.036;
  const common = { id: `${id}-${fight + 1}`, world, fight, coins: 20 + world * 5 + (fight === 3 ? 20 : 0) };
  if (fight === 3) {
    return {
      ...common, title: w.boss.name, mode: 'boss', goal: `Knock out ${w.boss.name}!`, seconds: 150, lives: 3, skill: base + 0.03,
      foes: [w.boss.hero], foeLives: world < 5 ? 1 : 2,
      boss: { ...w.boss, size: 1.65 + world * 0.02, sturdy: 1.2, strength: 1 - world * 0.012 },
    };
  }
  const mode: Mode = fight === 1 ? w.second : 'stand';
  return {
    ...common, title: MODE_WORDS[mode].name, goal: MODE_WORDS[mode].goal, mode,
    seconds: mode === 'rush' ? 60 : mode === 'survive' ? 45 + world * 2 : 120,
    lives: 3, skill: Math.max(0, base + (fight === 2 ? 0.05 : mode === 'rush' ? -0.07 : 0)), foes: w.foes[fight], foeLives: fight === 0 && world === 0 ? 1 : 2,
    ...(mode === 'team' ? { friends: [['kiwi', 'woolly'][world % 2] as HeroId].concat(w.foes[fight].length > 2 ? ['penguin'] : []) } : {}),
  };
}

export const LEVELS: Level[] = WORLD_ORDER.flatMap((_, w) => [0, 1, 2, 3].map((n) => make(w, n)));

/** The setup of an adventure fight for this hero. `losses`: how many times in a row it has been lost. */
export function setupFor(level: Level, hero: HeroId, colour: number, losses: number, seed: number): FightSetup {
  const skill = Math.max(0, level.skill - 0.07 * Math.min(4, losses));
  const seen: Record<string, number> = { [hero]: 1 };
  const other = (h: HeroId): number => {
    // Two of the same hero never wear the same colours.
    const n = seen[h] ?? 0;
    seen[h] = n + 1;
    return n === 0 ? 0 : h === hero && n === 1 ? (colour === 1 ? 2 : 1) : (n + 1) % 4;
  };
  const bot = (h: HeroId, team: number, extra: Partial<FighterSetup> = {}): FighterSetup => ({ hero: h, colour: other(h), team, lives: level.foeLives, skill, ...extra });
  const team = level.mode === 'team' || level.mode === 'survive' || level.mode === 'boss';
  const foes = level.foes.map((h, i) => bot(h, team ? 1 : i + 1, level.boss
    ? { name: level.boss.name, size: level.boss.size, sturdy: level.boss.sturdy, strength: level.boss.strength, colour: h === hero && colour === 3 ? 2 : 3 } : {}));
  const friends = (level.friends ?? []).map((h) => bot(h, 0, { skill: Math.min(0.75, skill + 0.12), lives: 2 }));
  return {
    arena: WORLD_ORDER[level.world], mode: level.mode, seconds: level.seconds, seed,
    fighters: [{ hero, colour, team: 0, lives: level.lives, human: 0, sturdy: 1.2 + 0.06 * Math.min(4, losses) }, ...foes, ...friends],
  };
}

// ---------------------------------------------------------------- what is open

/** Stars won in each fight ('meadow-1': 3). */
export type Stars = Record<string, number>;

export const worldBeaten = (stars: Stars, world: number) => (stars[LEVELS[world * 4 + 3].id] ?? 0) > 0;

/** Maths days still to go before a world opens (0: its days are done). */
export const daysToGo = (world: number, mathsDays: number) => Math.max(0, WORLD_DAYS[world] - mathsDays);

export const worldOpen = (stars: Stars, world: number, mathsDays: number) =>
  world === 0 || (daysToGo(world, mathsDays) === 0 && worldBeaten(stars, world - 1));

export const levelOpen = (stars: Stars, level: Level, mathsDays: number) =>
  worldOpen(stars, level.world, mathsDays) && (level.fight === 0 || (stars[LEVELS[level.world * 4 + level.fight - 1].id] ?? 0) > 0);

/** What opens a world, in words. */
export function whyLocked(stars: Stars, world: number, mathsDays: number): string {
  const days = daysToGo(world, mathsDays);
  const before = ARENAS[WORLD_ORDER[world - 1]]?.name;
  if (!worldBeaten(stars, world - 1)) return days ? `Beat ${before}, and ${days} more maths ${days === 1 ? 'day' : 'days'}` : `Beat ${before} to open`;
  return `Opens after ${days} more maths ${days === 1 ? 'day' : 'days'}`;
}
