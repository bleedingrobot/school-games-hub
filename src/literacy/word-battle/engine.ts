/**
 * Word Battle's rules, with no screen in them. Make a word from 16 tiles, it hits the monster, then the monster has its go.
 * Nine fights over three lands, a boss at the end of each, and then endless fights for as long as you last. A state is
 * never changed: every move gives a new one, and the same seed and moves always give the same game.
 * The shape (letter values, longer words hitting much harder, powers with small effects) is adapted from Lexicell by Dean
 * Tammam (MIT, LICENSE-lexicell.txt).
 */
import { heroById, MONSTERS, monsterById, POWERS, powerById, type Effect, type Kit, type Monster, type When } from './content';
import type { Dictionary } from './dictionary';
import { TEAMS, teamById } from './teams';

export interface Tile {
  id: number;
  text: string;
  /** Turns it stays chained up. */
  locked: number;
  /** Health it costs to use. */
  sting: number;
}
export type Phase = 'fight' | 'finish' | 'pick' | 'won' | 'lost';
export interface Foe {
  id: string;
  hp: number;
  max: number;
  hit: number;
  poison: number;
  guard: number;
  /** Turns it has had. */
  turns: number;
}
/** How tough the monsters are: health and hits times these. */
export const LEVELS = {
  easy: { name: 'Easy', hp: 0.9, hit: 0.9 },
  normal: { name: 'Normal', hp: 1.2, hit: 1.35 },
  hard: { name: 'Hard', hp: 1.7, hit: 1.9 },
} as const;
export type Level = keyof typeof LEVELS;

export interface Battle {
  seed: number;
  level: Level;
  hero: string;
  hp: number;
  maxHp: number;
  shield: number;
  powers: string[];
  /** 0 to 8, then on and on in endless. */
  fight: number;
  /** The letter team for each land. */
  teams: string[];
  foe: Foe;
  tiles: Tile[];
  nextTile: number;
  /** Words made in this battle: each one works once. */
  used: string[];
  wordsThisFight: number;
  shuffles: number;
  hints: number;
  phase: Phase;
  offers: string[];
  /** The word to spell to finish the boss, and how many times it has been missed. */
  finish: { word: string; misses: number } | null;
  /** Monsters already met, so a land doesn't repeat them. */
  met: string[];
  stats: { words: number; bestWord: string; bestHit: number; teamWords: number; longest: string; finished: string[]; missed: string[] };
}

export const GRID = 16;
export const FIGHTS = 9;
export const LETTER_VALUE: Record<string, number> = {
  a: 1, e: 1, i: 1, o: 1, u: 1, l: 1, n: 1, s: 1, t: 1, r: 1, d: 2, g: 2, b: 3, c: 3, m: 3, p: 3, f: 4, h: 4, v: 4, w: 4, y: 4, k: 5, j: 6, x: 6, q: 8, z: 8,
};
/** How often each letter comes up (Scrabble's counts). */
const LETTER_WEIGHT: Record<string, number> = {
  a: 9, b: 2, c: 2, d: 4, e: 12, f: 2, g: 3, h: 2, i: 9, j: 1, k: 1, l: 4, m: 2, n: 6, o: 8, p: 2, q: 1, r: 6, s: 4, t: 6, u: 4, v: 2, w: 2, x: 1, y: 2, z: 1,
};
/** Times the letters by this for a word that long. */
const LENGTH_TIMES = [1, 1, 1, 1.2, 1.5, 2, 2.6, 3.2, 3.8, 4.4, 5];
export const TEAM_TIMES = 1;
const START_HP = 100;
const BOSS_BACK = 0.2;

export const landOf = (fight: number) => (fight < FIGHTS ? Math.floor(fight / 3) : Math.floor(fight / 3) % 3);
export const isBossFight = (fight: number) => fight % 3 === 2;
export const teamOf = (b: Battle) => teamById(b.teams[landOf(b.fight)]);
export const foeOf = (b: Battle): Monster => monsterById(b.foe.id);

// ---- chance: a copy of the state carries the seed along ----

function chance(b: Battle): number {
  b.seed = (b.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(b.seed ^ (b.seed >>> 15), 1 | b.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const below = (b: Battle, n: number) => Math.floor(chance(b) * n);
const oneOf = <T>(b: Battle, list: readonly T[]): T => list[below(b, list.length)];
function some<T>(b: Battle, list: readonly T[], n: number): T[] {
  const left = [...list];
  const out: T[] = [];
  while (out.length < n && left.length) out.push(left.splice(below(b, left.length), 1)[0]);
  return out;
}
const copy = (b: Battle): Battle => structuredClone(b);

// ---- powers ----

const kits = (b: Battle): Kit[] => [heroById(b.hero), ...b.powers.map(powerById)];
const total = (b: Battle, key: 'block' | 'thorns' | 'startShield' | 'startPoison' | 'restHeal' | 'turnHeal' | 'turnHit' | 'shuffles') =>
  kits(b).reduce((sum, k) => sum + (k[key] ?? 0), 0);

function counts(b: Battle, word: string, when: When | undefined): boolean {
  if (!when) return true;
  const nth = b.wordsThisFight + 1;
  return (
    (!when.minLength || word.length >= when.minLength) &&
    (!when.maxLength || word.length <= when.maxLength) &&
    (!when.has || [...when.has].some((l) => word.includes(l))) &&
    (!when.every || nth % when.every === 0) &&
    (!when.below || b.hp < b.maxHp * when.below) &&
    (!when.team || word.includes(teamOf(b).id)) &&
    (!when.first || nth === 1)
  );
}
const effectsFor = (b: Battle, word: string): Effect[] => kits(b).flatMap((k) => k.onWord ?? []).filter((e) => counts(b, word, e.when));

export interface Hit {
  damage: number;
  team: boolean;
  /** The monster wanted a longer word, so it did half. */
  halved: boolean;
}
/** How hard a word would hit, armour and all. It doesn't say whether it is a real word. */
export function hitFor(b: Battle, word: string): Hit {
  const foe = foeOf(b);
  const effects = effectsFor(b, word);
  let letters = 0;
  for (const l of word) {
    letters += LETTER_VALUE[l] ?? 0;
    for (const e of effects) if (e.each?.letters.includes(l)) letters += e.each.n;
  }
  const team = word.includes(teamOf(b).id);
  const flat = effects.reduce((sum, e) => sum + (e.flat ?? 0), 0);
  const times = 1 + (team ? TEAM_TIMES : 0) + effects.reduce((sum, e) => sum + (e.mult ?? 0), 0);
  const halved = Boolean(foe.wants && word.length < foe.wants);
  const raw = (letters * LENGTH_TIMES[Math.min(word.length, LENGTH_TIMES.length - 1)] + flat) * times * (halved ? 0.5 : 1);
  return { damage: Math.max(1, Math.round(raw) - (foe.armour ?? 0)), team, halved };
}

// ---- tiles ----

const LETTERS = Object.keys(LETTER_WEIGHT);
const WEIGHTS = LETTERS.reduce<number[]>((sums, l) => [...sums, (sums.at(-1) ?? 0) + LETTER_WEIGHT[l]], []);
function drawLetter(b: Battle): string {
  const at = below(b, WEIGHTS[WEIGHTS.length - 1]);
  return LETTERS[WEIGHTS.findIndex((sum) => at < sum)];
}
const newTile = (b: Battle, text: string): Tile => ({ id: b.nextTile++, text, locked: 0, sting: 0 });
export const freeTiles = (b: Battle) => b.tiles.filter((t) => t.locked === 0);
const isVowel = (text: string) => text.length > 1 || 'aeiou'.includes(text);

/** Everyday words that can be made right now and haven't been used, team words first. */
export function wordsNow(b: Battle, dictionary: Dictionary): string[] {
  const team = teamOf(b).id;
  const words = dictionary.find(freeTiles(b).map((t) => t.text)).filter((w) => !b.used.includes(w));
  return [...words.filter((w) => w.includes(team)), ...words.filter((w) => !w.includes(team))];
}

/** Put on the tiles when chance gives no word at all. */
const PLAIN = ['stone', 'plant', 'river', 'dream', 'cloud', 'great', 'sound', 'light', 'small', 'green', 'house', 'bird'];

/**
 * Fills the holes: at least five vowels, and always an everyday word of four letters to find. With the team tile out there
 * is always a word that uses it, put there from the everyday words if chance didn't.
 */
function fill(b: Battle, dictionary: Dictionary, teamTile: boolean) {
  const team = teamOf(b).id;
  if (teamTile && !b.tiles.some((t) => t.text === team)) {
    const tile = newTile(b, team);
    if (b.tiles.length < GRID) b.tiles.splice(below(b, b.tiles.length + 1), 0, tile);
    else b.tiles[below(b, GRID)] = tile;
  }
  while (b.tiles.length < GRID) b.tiles.push(newTile(b, drawLetter(b)));
  while (b.tiles.filter((t) => isVowel(t.text)).length < 5) {
    const at = oneOf(b, b.tiles.flatMap((t, i) => (isVowel(t.text) ? [] : [i])));
    b.tiles[at] = { ...b.tiles[at], text: oneOf(b, [...'aaeeeioou']) };
  }
  const words = wordsNow(b, dictionary);
  if (words.some((w) => w.length >= 4 && (!teamTile || w.includes(team)))) return;
  // Chance let us down: spell one of the team's own words, or a plain one, into the free tiles.
  const teamWords = teamTile ? teamById(team).words.map((w) => w.word).filter((w) => !b.used.includes(w)) : [];
  const plain = PLAIN.filter((w) => !b.used.includes(w));
  const plant = oneOf(b, teamWords.length ? teamWords : plain.length ? plain : PLAIN);
  const kept = new Set<number>();
  const need: string[] = [];
  if (teamTile) {
    const at = b.tiles.findIndex((t) => t.text === team);
    b.tiles[at] = { ...b.tiles[at], locked: 0 };
    kept.add(at);
  }
  for (const l of teamTile && plant.includes(team) ? plant.replace(team, '') : plant) {
    const at = b.tiles.findIndex((t, i) => t.text === l && t.locked === 0 && !kept.has(i));
    if (at < 0) need.push(l);
    else kept.add(at);
  }
  for (const l of need) {
    const spots = b.tiles.flatMap((t, i) => (kept.has(i) || t.text.length > 1 ? [] : [i]));
    const at = oneOf(b, spots);
    b.tiles[at] = { ...b.tiles[at], text: l, locked: 0 };
    kept.add(at);
  }
}

/** The tiles that spell this, the team tile first, or null. */
export function tilesFor(b: Battle, text: string): number[] | null {
  const free = freeTiles(b);
  const spell = (rest: string, taken: number[]): number[] | null => {
    if (!rest) return taken;
    for (const t of [...free].sort((x, y) => y.text.length - x.text.length || x.sting - y.sting)) {
      if (taken.includes(t.id) || !rest.startsWith(t.text)) continue;
      const done = spell(rest.slice(t.text.length), [...taken, t.id]);
      if (done) return done;
      if (t.text.length === 1) return null; // any other copy of the same letter fails the same way
    }
    return null;
  };
  return spell(text, []);
}
export const spelled = (b: Battle, ids: readonly number[]) => ids.map((id) => b.tiles.find((t) => t.id === id)?.text ?? '').join('');

// ---- fights ----

/** How much tougher each fight is than the monster's own numbers. */
function scale(fight: number) {
  if (fight < FIGHTS) return { hp: [0.7, 1, 0.9, 1, 1.15, 1, 1, 1.15, 1][fight], hit: [0.6, 0.85, 0.9, 0.9, 1, 1, 1, 1.1, 1][fight] };
  const past = fight - FIGHTS + 1;
  // Endless: monsters from all lands, brought up to the last land's size, then growing faster and faster.
  const size = [2.2, 1.5, 1][landOf(fight)];
  return { hp: size * 1.25 * 1.16 ** past, hit: size * 0.8 * 1.1 ** past };
}

function startFight(b: Battle, dictionary: Dictionary) {
  const land = landOf(b.fight);
  const boss = isBossFight(b.fight);
  const pool = MONSTERS.filter((m) => m.land === land && Boolean(m.boss) === boss);
  const fresh = pool.filter((m) => !b.met.includes(m.id));
  const monster = oneOf(b, fresh.length ? fresh : pool);
  const s = scale(b.fight);
  const level = LEVELS[b.level];
  const max = Math.round(monster.hp * s.hp * level.hp);
  b.met = [...b.met, monster.id];
  b.foe = { id: monster.id, hp: max, max, hit: Math.max(1, Math.round(monster.hit * s.hit * level.hit)), poison: total(b, 'startPoison'), guard: 0, turns: 0 };
  b.shield = total(b, 'startShield');
  b.wordsThisFight = 0;
  b.shuffles = 1 + total(b, 'shuffles');
  b.tiles = [];
  b.phase = 'fight';
  b.finish = null;
  b.offers = [];
  fill(b, dictionary, true);
}

export function newBattle(seed: number, hero: string, dictionary: Dictionary, level: Level = 'normal', team?: string): Battle {
  const b: Battle = {
    seed, level, hero, hp: START_HP, maxHp: START_HP, shield: 0, powers: [], fight: 0, teams: [], tiles: [], nextTile: 1, used: [], wordsThisFight: 0, shuffles: 1, hints: 3,
    phase: 'fight', offers: [], finish: null, met: [], foe: { id: 'bog-blob', hp: 1, max: 1, hit: 1, poison: 0, guard: 0, turns: 0 },
    stats: { words: 0, bestWord: '', bestHit: 0, teamWords: 0, longest: '', finished: [], missed: [] },
  };
  b.teams = team ? [team, team, team] : some(b, TEAMS.map((t) => t.id), 3);
  startFight(b, dictionary);
  return b;
}

/** Does the monster hit this turn, and what trick is it about to play? Shown before the pupil picks a word. */
export function nextMove(b: Battle): { hit: number; trick: boolean } {
  const foe = foeOf(b);
  const turn = b.foe.turns + 1;
  const angry = (foe.anger ?? 0) * b.foe.turns + Math.max(0, turn - 15);
  const hit = foe.slow && turn % foe.slow !== 0 ? 0 : Math.max(1, b.foe.hit + angry - total(b, 'block'));
  return { hit, trick: Boolean(foe.trick && turn % foe.trick.every === 0) };
}

/** What happened, in order, for the screen to act out. */
export interface Turn {
  battle: Battle;
  /** The state after the hero's hit and before the monster's move. */
  middle: Battle;
  hit?: Hit;
  /** Damage from fire, poison and thorns after the word. */
  extra: number;
  hurt: number;
  healed: number;
  tricked: boolean;
}

function hurtFoe(b: Battle, damage: number) {
  const guarded = Math.min(b.foe.guard, damage);
  b.foe.guard -= guarded;
  b.foe.hp = Math.max(0, b.foe.hp - (damage - guarded));
}
const heal = (b: Battle, n: number) => {
  const before = b.hp;
  b.hp = Math.min(b.maxHp, b.hp + n);
  return b.hp - before;
};

export type NoReason = 'short' | 'used' | 'unknown';
export function whyNot(b: Battle, word: string, dictionary: Dictionary): NoReason | null {
  if (word.length < 3) return 'short';
  if (b.used.includes(word)) return 'used';
  return dictionary.has(word) ? null : 'unknown';
}

/** Plays a word. The caller has checked it with `whyNot`. */
export function attack(old: Battle, ids: readonly number[], dictionary: Dictionary): Turn {
  const b = copy(old);
  const word = spelled(b, ids);
  if (b.phase !== 'fight' || whyNot(b, word, dictionary) || ids.some((id) => b.tiles.find((t) => t.id === id)?.locked)) throw new Error(`Can't play ${word}`);
  const hit = hitFor(b, word);
  const effects = effectsFor(b, word);
  const usedTeamTile = b.tiles.some((t) => ids.includes(t.id) && t.text === teamOf(b).id);
  const stung = b.tiles.reduce((sum, t) => sum + (ids.includes(t.id) ? t.sting : 0), 0);

  hurtFoe(b, hit.damage);
  const healed = heal(b, effects.reduce((sum, e) => sum + (e.heal ?? 0), 0));
  b.shield += effects.reduce((sum, e) => sum + (e.shield ?? 0), 0);
  b.foe.poison += effects.reduce((sum, e) => sum + (e.poison ?? 0), 0);
  b.hp = Math.max(1, b.hp - stung); // a sting never knocks you out
  b.used = [...b.used, word];
  b.wordsThisFight++;
  const s = b.stats;
  s.words++;
  if (hit.team) s.teamWords++;
  if (hit.damage > s.bestHit) Object.assign(s, { bestHit: hit.damage, bestWord: word });
  if (word.length > s.longest.length) s.longest = word;
  b.tiles = b.tiles.filter((t) => !ids.includes(t.id));
  const middle = copy(b);
  // The team tile takes one turn off after it is used, so the pupil reaches for other words in between.
  return { ...foeTurn(b, dictionary, !usedTeamTile), middle, hit, healed };
}

function foeTurn(b: Battle, dictionary: Dictionary, teamTile: boolean) {
  const hpBefore = b.hp;
  let extra = 0;
  let tricked = false;
  if (b.foe.hp > 0) {
    extra = total(b, 'turnHit') + b.foe.poison;
    if (extra) hurtFoe(b, extra);
    if (b.foe.poison) b.foe.poison--;
  }
  const foe = foeOf(b);
  if (b.foe.hp > 0) {
    const move = nextMove(b);
    if (move.hit) {
      const blocked = Math.min(b.shield, move.hit);
      b.shield -= blocked;
      b.hp = Math.max(0, b.hp - (move.hit - blocked));
      const thorns = total(b, 'thorns');
      if (thorns) hurtFoe(b, thorns);
    }
    b.foe.turns++;
    if (foe.regen && b.foe.hp > 0) b.foe.hp = Math.min(b.foe.max, b.foe.hp + foe.regen);
    for (const t of b.tiles) if (t.locked) t.locked--;
    if (b.hp > 0) heal(b, total(b, 'turnHeal'));
    if (move.trick && foe.trick) {
      tricked = true;
      if (foe.trick.kind === 'scramble') b.tiles = [];
      if (foe.trick.kind === 'guard') b.foe.guard += foe.trick.amount;
    }
    fill(b, dictionary, teamTile);
    if (move.trick && foe.trick?.kind === 'lock') {
      const { count, turns } = foe.trick;
      for (const t of some(b, b.tiles.filter((x) => x.text.length === 1), count)) t.locked = turns;
      fill(b, dictionary, teamTile); // still a word to find with those chained up
    }
    if (move.trick && foe.trick?.kind === 'sting') {
      const { count, hurt } = foe.trick;
      for (const t of some(b, b.tiles.filter((x) => x.text.length === 1), count)) t.sting = hurt;
    }
  }
  if (b.foe.hp <= 0) foeDown(b);
  else if (b.hp <= 0) b.phase = 'lost';
  return { battle: b, extra, hurt: Math.max(0, hpBefore - b.hp), tricked };
}

/** A shuffle swaps every tile. The first one or two each fight are free; after that the monster gets a go. */
export function shuffle(old: Battle, dictionary: Dictionary): Turn {
  const b = copy(old);
  b.tiles = [];
  if (b.shuffles > 0) {
    b.shuffles--;
    fill(b, dictionary, true);
    return { battle: b, middle: b, extra: 0, hurt: 0, healed: 0, tricked: false };
  }
  const middle = copy(b);
  return { ...foeTurn(b, dictionary, true), middle, healed: 0 };
}

/** Shows an everyday word that can be made now: a team word if there is one, not too long. */
export function hint(old: Battle, dictionary: Dictionary): { battle: Battle; word: string } | null {
  if (old.hints <= 0 || old.phase !== 'fight') return null;
  const words = wordsNow(old, dictionary);
  const team = teamOf(old).id;
  const good = (list: string[]) => list.filter((w) => w.length >= 4 && w.length <= 6);
  const list = [good(words.filter((w) => w.includes(team))), good(words), words].find((l) => l.length);
  if (!list) return null;
  const b = copy(old);
  b.hints--;
  return { battle: b, word: oneOf(b, list) };
}

// ---- after a fight ----

function foeDown(b: Battle) {
  if (b.finish) b.phase = 'finish'; // the boss that got back up: the same word again
  else if (isBossFight(b.fight)) {
    const words = teamOf(b).words.map((w) => w.word);
    const fresh = words.filter((w) => !b.used.includes(w) && !b.stats.finished.includes(w));
    b.finish = { word: oneOf(b, fresh.length ? fresh : words), misses: 0 };
    b.phase = 'finish';
  } else fightWon(b);
}

function fightWon(b: Battle) {
  heal(b, 8 + total(b, 'restHeal'));
  if (isBossFight(b.fight)) heal(b, Math.round(b.maxHp * 0.3));
  if (b.fight === FIGHTS - 1) {
    b.phase = 'won';
    return;
  }
  offer(b);
}

function offer(b: Battle) {
  const boss = isBossFight(b.fight);
  const left = (rank: number) => POWERS.filter((x) => x.rank === rank && !b.powers.includes(x.id)).map((x) => x.id);
  const pool = boss && left(3).length ? left(3) : [...left(1), ...left(2)];
  b.offers = some(b, pool.length ? pool : left(3), 3);
  b.phase = 'pick';
}

/**
 * The finishing spell: the pupil hears a team word and spells it. Right, and the boss is gone. Wrong, and the boss gets a
 * little health back; they see the word, beat the boss down again, and get the same word once more. After a second miss
 * the boss goes anyway, so spelling never blocks a game.
 */
export function finishBoss(old: Battle, typed: string, dictionary: Dictionary): { battle: Battle; right: boolean } {
  const b = copy(old);
  if (b.phase !== 'finish' || !b.finish) return { battle: old, right: false };
  const { word, misses } = b.finish;
  const right = typed === word;
  if (right) {
    b.stats.finished.push(word);
    heal(b, 15);
    fightWon(b);
  } else {
    if (!b.stats.missed.includes(word)) b.stats.missed.push(word);
    if (misses >= 1) fightWon(b);
    else {
      b.finish = { word, misses: 1 };
      b.foe.hp = Math.round(b.foe.max * BOSS_BACK);
      b.foe.poison = 0;
      b.phase = 'fight';
      fill(b, dictionary, true);
    }
  }
  return { battle: b, right };
}

/** Takes a power and goes on to the next fight. `null` when there are none left to offer (deep in endless). */
export function pickPower(old: Battle, id: string | null, dictionary: Dictionary): Battle {
  if (old.phase !== 'pick' || (id === null ? old.offers.length > 0 : !old.offers.includes(id))) return old;
  const b = copy(old);
  if (id === null) return nextFight(b, dictionary);
  b.powers.push(id);
  const kit = powerById(id);
  if (kit.maxHp) {
    b.maxHp += kit.maxHp;
    b.hp += kit.maxHp;
  }
  b.hints += kit.hints ?? 0;
  return nextFight(b, dictionary);
}
function nextFight(b: Battle, dictionary: Dictionary): Battle {
  b.fight++;
  if (b.fight % 3 === 0) b.hints++;
  startFight(b, dictionary);
  return b;
}
/** On from the win at fight nine, into endless. */
export function goEndless(old: Battle): Battle {
  if (old.phase !== 'won') return old;
  const b = copy(old);
  b.met = [];
  offer(b);
  return b;
}
