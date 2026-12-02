/**
 * "Moves left today" for the dashboard cards: the pupil's own daily allowances in the games that have them (Dragon Maths
 * forest, arena and master fights; Clan Quest mine fights; Maths Monsters battles; Diamond Drop's one new level a day; Star Trader jumps; Sky Isles turns; Toon Flap wins and Sky Dashes; Goblin Storm runs; Marble Rush runs; Gem Keep's one new level a day). Read-only, through my_moves_left(). Any trouble just means no
 * line on the card, so the dashboard never waits for it or complains about it.
 */
import { levelsOpen, type Player } from '../../shared/diamond/progress';
import { nzDayNumber } from '../../shared/clans/clock';
import { MOST_TURNS_SAVED, TURNS_PER_DAY } from '../../shared/isles/config';
import { nzDate, rollDay, topUpDouble } from '../../shared/lord/engine';
import type { Hero } from '../../shared/lord/types';
import { eggWarmth, isReady } from '../../shared/monsters/quests/eggs';
import type { Egg } from '../../shared/monsters/quests/types';
import { supabase } from '../lib/supabase';
import { turnsToday, UNLIMITED_LABEL } from '../../shared/unlimited';
import { DASHES_A_DAY, WINS_A_DAY } from '../../shared/toonflap/config';
import { RUNS_A_DAY } from '../../shared/goblinstorm/config';
import { MARBLE_RUNS_A_DAY } from '../../shared/marble/config';
import { LEVEL_COUNT as GEM_KEEP_LEVELS } from '../../shared/gem-keep/config';

export interface RawMovesLeft {
  /** The games whose "Unlimited turns today" switch is on for the class (20261105000200). */
  unlimited?: string[];
  /** Games on a Century Chest Double Turns Day today (twice the normal allowance). */
  double?: string[];
  lord: { day: string; forestLeft: number; arenaLeft: number; masterTried: boolean; masterExtra: number; forestPerDay: number; level?: number; exp?: number; /** A Century Chest Double Turns Day is on, and the day the hero was last topped up for one. */ doubleToday?: boolean; doubledDay?: string | null } | null;
  clans: { fightsLeft: number; perDay: number; /** A Double Turns Day is on (perDay is already doubled), and the clan day number it was last topped up for one. */ doubleToday?: boolean; doubleDay?: number | null } | null;
  /** Battles counted today and the daily limit (battleCap.ts). Missing until 20261027000300 is applied. */
  monsters?: {
    today: number;
    perDay: number;
    /** The eggs carried, the play-day count and the last battle day, for the egg line (my_moves_left, from 20261103000100). */
    eggs?: Pick<Egg, 'species' | 'found' | 'warmed'>[];
    playDays?: number;
    lastDay?: string | null;
  } | null;
  /** The school's Clan Quest season clock (read with readClock). Missing until 20261029000700 is applied. */
  season?: unknown;
  /** The school's Dragon Maths season { start, on } (read with readLordSeason). Missing until 20261030000100 is applied. */
  lordSeason?: unknown;
  /** Diamond Drop's deepest level passed and the NZ date it was first passed. Missing until 20261102000300 is applied. */
  diamond?: { deepest: number; newLevelDate: string | null } | null;
  /** Star Trader's saved day number, jumps left on it, and the class's jumps a day. Missing until 20261102000300 is applied. */
  trader?: { day: number; jumpsLeft: number; perDay: number } | null;
  /** Sky Isles: the New Zealand day number the island was last saved on and the turns left then. Missing until 20261104000200 is applied. */
  isles?: { day: number; turnsLeft: number } | null;
  /** Toon Flap today: levels won, Sky Dashes started, and whether Sky Dash is open (null: never played). From 20261120001400. */
  toonflap?: { wins: number; dashes: number; dashOpen: boolean } | null;
  /** Goblin Storm runs started today. From 20261120001400. */
  goblinstorm?: { runs: number } | null;
  /** Marble Rush runs saved today. From 20261120001500. */
  marble?: { runs: number } | null;
  /** Gem Keep: Level Keys passed, and whether one was passed today (one new level a day). From 20261120001500. */
  gemKeep?: { keys: number; keyToday: boolean } | null;
}

/** One thing on a card: "🌲 7 forest fights". `empty` is for a used-up allowance, which is drawn quietly. */
export interface MoveChip {
  emoji: string;
  text: string;
  empty: boolean;
}

export interface CardMoves {
  chips: MoveChip[];
  /** Everything is used up for today. */
  allDone: boolean;
}

export type MovesByGame = Record<string, CardMoves>;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** On an unlimited day a used-up allowance isn't used up: say so instead. */
const lifted = (chip: MoveChip, unlimited: boolean): MoveChip =>
  unlimited && chip.empty ? { emoji: chip.emoji, text: UNLIMITED_LABEL, empty: false } : chip;

/** Turns what the database said into chips per game id. `now` is a parameter so tests can pick the day. */
export function movesFromRaw(raw: RawMovesLeft | null | undefined, now: Date = new Date()): MovesByGame {
  const out: MovesByGame = {};
  const on = (game: string) => Array.isArray(raw?.unlimited) && raw.unlimited.includes(game);
  const twice = (game: string) => Array.isArray(raw?.double) && raw.double.includes(game);
  const lord = raw?.lord;
  if (lord && typeof lord.forestLeft === 'number') {
    // A hero who hasn't played yet today gets the new day's allowance when they next play, so show that.
    let hero = rollDay(
      { day: lord.day, forestLeft: lord.forestLeft, arenaLeft: lord.arenaLeft, masterTried: lord.masterTried, masterExtra: lord.masterExtra, doubledDay: lord.doubledDay ?? undefined } as Hero,
      nzDate(now),
      lord.forestPerDay || undefined,
    );
    // A Double Turns Day adds one more normal day's fights the first time the pupil plays on it (shown now, if they haven't yet).
    if (lord.doubleToday === true && !on('dragon-maths')) hero = topUpDouble(hero, nzDate(now), lord.forestPerDay || undefined);
    const masterTries = (hero.masterTried ? 0 : 1) + (hero.masterExtra ?? 0);
    const chips: MoveChip[] = [
      lifted({ emoji: '🌲', text: plural(hero.forestLeft, 'forest fight', 'forest fights'), empty: hero.forestLeft === 0 }, on('dragon-maths')),
      lifted({ emoji: '🏟️', text: plural(hero.arenaLeft, 'arena fight', 'arena fights'), empty: hero.arenaLeft === 0 }, on('dragon-maths')),
      { emoji: '🗡️', text: plural(masterTries, 'master try', 'master tries'), empty: masterTries === 0 },
    ];
    out['dragon-maths'] = { chips, allDone: chips.every((c) => c.empty) };
  }
  const clans = raw?.clans;
  if (clans && typeof clans.fightsLeft === 'number') {
    // On a Double Turns Day perDay is already doubled; the extra normal day's fights are added the first time the pupil plays (shown now, if they haven't yet).
    const owed = clans.doubleToday === true && !on('clan-quest') && clans.doubleDay !== nzDayNumber(now.getTime()) ? clans.perDay / 2 : 0;
    const fightsLeft = clans.fightsLeft + owed;
    const chip = lifted({ emoji: '⛏️', text: `${fightsLeft} of ${clans.perDay} mine fights`, empty: fightsLeft === 0 }, on('clan-quest'));
    out['clan-quest'] = { chips: [chip], allDone: chip.empty };
  }
  const monsters = raw?.monsters;
  if (monsters && typeof monsters.today === 'number') {
    const left = Math.max(monsters.perDay - monsters.today, 0);
    const chip = lifted({ emoji: '⚔️', text: `${left} of ${monsters.perDay} battles`, empty: left === 0 }, on('monsters'));
    out.monsters = { chips: [chip], allDone: chip.empty };
    const eggs = monsters.eggs ?? [];
    if (eggs.length) {
      // A nudge to come back: an egg about to go cold comes first, then eggs ready to hatch.
      const ready = eggs.filter((e) => isReady(e as Egg, monsters.playDays ?? 0)).length;
      const warmth = eggWarmth({ eggs: eggs as Egg[], lastDay: monsters.lastDay ?? undefined }, nzDate(now));
      const chip: MoveChip | null = warmth === 'cooling'
        ? { emoji: '🥶', text: 'Battle today or your eggs go cold!', empty: false }
        : warmth === 'cold' ? null
        : ready ? { emoji: '🐣', text: `${plural(ready, 'egg', 'eggs')} ready to hatch!`, empty: false }
        : { emoji: '🥚', text: `${plural(eggs.length, 'egg', 'eggs')} warming`, empty: false };
      if (chip) out.monsters.chips.push(chip);
    }
  }
  const diamond = raw?.diamond;
  if (diamond && typeof diamond.deepest === 'number') {
    // One new level a day. Replays never run out, so the card never says "all done"; a pupil past level 10 gets no chip.
    const open = levelsOpen({ deepest: diamond.deepest, newLevelDate: diamond.newLevelDate } as Player, now);
    if (open.next !== null) {
      const chip: MoveChip = open.nextOpen || on('diamond')
        ? { emoji: '⛏️', text: `New level ${open.next} ready`, empty: false }
        : { emoji: '⛏️', text: `Level ${open.next} opens tomorrow`, empty: true };
      out.diamond = { chips: [chip], allDone: false };
    }
  }
  const trader = raw?.trader;
  if (trader && typeof trader.jumpsLeft === 'number') {
    // A new day gives back the class's jumps a day when they next play (rollDay in shared/trader/server.ts).
    const left = trader.day < nzDayNumber(now.getTime()) ? trader.perDay : Math.max(trader.jumpsLeft, 0);
    const chip = lifted({ emoji: '🚀', text: `${left} of ${trader.perDay} jumps`, empty: left === 0 }, on('trader'));
    out.trader = { chips: [chip], allDone: chip.empty };
  }
  const isles = raw?.isles;
  if (isles && typeof isles.turnsLeft === 'number') {
    // Each later day adds TURNS_PER_DAY turns, up to MOST_TURNS_SAVED, when the pupil next plays.
    const today = nzDayNumber(now.getTime());
    const left = isles.day < today
      ? Math.min(MOST_TURNS_SAVED, isles.turnsLeft + TURNS_PER_DAY * (today - isles.day))
      : Math.max(isles.turnsLeft, 0);
    const chip = lifted({ emoji: '🏝️', text: plural(left, 'turn', 'turns') + ' left', empty: left === 0 }, on('isles'));
    out.isles = { chips: [chip], allDone: chip.empty };
  }
  // Toon Flap (10 wins and 2 Sky Dashes a day): a pupil who hasn't played yet still sees their wins.
  const flap = raw?.toonflap;
  if (raw && 'toonflap' in raw) {
    const wins = Math.max(turnsToday(WINS_A_DAY, twice('toonflap')) - (flap?.wins ?? 0), 0);
    const chips = [lifted({ emoji: '🏁', text: plural(wins, 'win', 'wins'), empty: wins === 0 }, on('toonflap'))];
    if (flap?.dashOpen) {
      const dashes = Math.max(turnsToday(DASHES_A_DAY, twice('toonflap')) - flap.dashes, 0);
      chips.push(lifted({ emoji: '☄️', text: plural(dashes, 'Sky Dash', 'Sky Dashes'), empty: dashes === 0 }, on('toonflap')));
    }
    out.toonflap = { chips, allDone: chips.every((c) => c.empty) };
  }
  const storm = raw?.goblinstorm;
  if (storm && typeof storm.runs === 'number') {
    const runs = turnsToday(RUNS_A_DAY, twice('goblinstorm'));
    const left = Math.max(runs - storm.runs, 0);
    const chip = lifted({ emoji: '⚔️', text: `${left} of ${runs} runs`, empty: left === 0 }, on('goblinstorm'));
    out.goblinstorm = { chips: [chip], allDone: chip.empty };
  }
  const marble = raw?.marble;
  if (marble && typeof marble.runs === 'number') {
    const runs = turnsToday(MARBLE_RUNS_A_DAY, twice('marble'));
    const left = Math.max(runs - marble.runs, 0);
    const chip = lifted({ emoji: '🔵', text: `${left} of ${runs} runs`, empty: left === 0 }, on('marble'));
    out.marble = { chips: [chip], allDone: chip.empty };
  }
  // Gem Keep opens one new level a day. Its old levels can always be played, so it's never "all done"; once every level
  // is open there's nothing to say.
  const keep = raw?.gemKeep;
  if (keep && typeof keep.keys === 'number' && keep.keys < GEM_KEEP_LEVELS - 1) {
    const chip = keep.keyToday
      ? { emoji: '🔒', text: 'Next new level tomorrow', empty: true }
      : { emoji: '🔑', text: `New level ${keep.keys + 2} to unlock`, empty: false };
    out['gem-keep'] = { chips: [chip], allDone: false };
  }
  // Diamond Drop, Star Trader and Sky Isles add their extra day when the pupil next plays: until then the chip just says so.
  for (const game of ['diamond', 'trader', 'isles']) {
    const g = out[game];
    if (g && twice(game) && !on(game)) {
      const chips = g.chips.map((c) => (c.empty ? { emoji: c.emoji, text: 'Double turns today', empty: false } : c));
      out[game] = { chips, allDone: false };
    }
  }
  return out;
}

/** The signed-in pupil's moves left, or nothing at all if it can't be read. */
export async function fetchMyMovesLeft(): Promise<MovesByGame> {
  try {
    const { data, error } = await supabase.rpc('my_moves_left');
    if (error || !data) return {};
    return movesFromRaw(data as RawMovesLeft);
  } catch {
    return {};
  }
}
