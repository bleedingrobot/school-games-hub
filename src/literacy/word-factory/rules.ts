/** Word Factory's rules, with no screen in them: the orders of a shift, marking a word, coins, stars and machines. */
import type { SaveKind } from '../wordSaves';
import { isReal, joined, RUSHES, rushWord, WINGS, type FactoryWord, type Join, type Rush } from './words';

export interface Order {
  word: FactoryWord;
  prefixes: string[];
  bases: string[];
  suffixes: string[];
  /** It was missed before, so it has come round again. */
  again?: true;
}
export interface Parts {
  prefix: string;
  base: string;
  suffix: string;
}
export const EMPTY: Parts = { prefix: '', base: '', suffix: '' };

export const STAGES = 3;
export const SHIFTS = WINGS.length * STAGES;
export const wingOf = (shift: number) => WINGS[Math.floor(shift / STAGES)];
export const isBoss = (shift: number) => shift % STAGES === STAGES - 1;
export const rushOf = (shift: number): Rush => RUSHES[shift % RUSHES.length];
export const BOSS_HEARTS = 3;

export interface Machine {
  id: string;
  name: string;
  icon: string;
  line: string;
  cost: number;
}
export const MACHINES: Machine[] = [
  { id: 'labels', name: 'Label Printer', icon: '🏷️', line: 'Prints what each part means.', cost: 80 },
  { id: 'helper', name: 'Helper Bot', icon: '🤖', line: 'Takes one wrong part away.', cost: 140 },
  { id: 'disco', name: 'Disco Lights', icon: '🪩', line: '5 more coins for every order.', cost: 200 },
  { id: 'oil', name: 'Oil Can', icon: '🛢️', line: 'Your first miss in a shift doesn’t count.', cost: 280 },
  { id: 'turbo', name: 'Turbo Belt', icon: '💨', line: '15 more seconds in the word rush.', cost: 360 },
  { id: 'heart', name: 'Hard Hat', icon: '⛑️', line: 'One more heart against the Jam Monster.', cost: 450 },
  { id: 'gold', name: 'Gold Paint', icon: '🪣', line: 'Rush words are worth double.', cost: 600 },
  { id: 'rocket', name: 'Rocket Chute', icon: '🚀', line: 'Streak coins are doubled.', cost: 800 },
];

export type Random = () => number;
export function shuffled<T>(list: readonly T[], random: Random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The parts on the shelf for a word: the right ones and some that don't belong. */
export function orderFor(shift: number, word: FactoryWord, random: Random, helper: boolean): Order {
  const wing = wingOf(shift);
  const others = (list: string[], right: string, n: number) => shuffled(list.filter((x) => x && x !== right), random).slice(0, n);
  // The ends that would make another word with nearly the same meaning stay off the shelf.
  const near = [word.suffix, ...(CLOSE[word.suffix] ?? []), ...(KEEP_OFF[word.word] ?? [])];
  const prefixes = [word.prefix, ...others(wing.prefixes.filter((p) => !near.includes(p)), word.prefix, word.prefix ? 2 : 1)].filter(Boolean);
  const suffixes = [word.suffix, ...others(wing.suffixes.filter((s) => !near.includes(s)), word.suffix, 2)].filter(Boolean);
  // A base that ends in y or e only turns up as a decoy when its lever is there too.
  const fits = (base: string) => !near.includes(base) && (word.base.endsWith('y') || !base.endsWith('y')) && (word.base.endsWith('e') || !base.endsWith('e'));
  const bases = [word.base, ...others([...new Set(wing.words.map((w) => w.base))].filter((b) => shift < STAGES || !word.suffix || fits(b)), word.base, helper ? 1 : 2)];
  return { word, prefixes: shuffled(prefixes, random), bases: shuffled(bases, random), suffixes: shuffled(suffixes, random) };
}
const CLOSE: Record<string, string[]> = { ing: ['ed'], ed: ['ing'] };
/** Parts that would make a second good answer to that order. */
const KEEP_OFF: Record<string, string[]> = { shiny: ['ing'], smiling: ['y'], movement: ['ing'], enjoyable: ['agree'], misplace: ['dis'], unpack: ['re'], unlock: ['re'], unhappily: ['dark'], darkness: ['ly'] };

export function ordersFor(shift: number, random: Random, helper: boolean): Order[] {
  const { words } = wingOf(shift);
  const pool = isBoss(shift) ? words : shift % STAGES === 0 ? words.slice(0, 10) : words.slice(10);
  return shuffled(pool, random).slice(0, isBoss(shift) ? 8 : 6).map((w) => orderFor(shift, w, random, helper));
}

/** Checks the parts first. The join is only asked for once the parts are right. Another real word is no miss. */
export function markParts(order: Order, parts: Parts): 'right' | 'parts' | 'needs-more' | 'other-word' {
  const { word } = order;
  const same = (k: keyof Parts) => parts[k] === word[k];
  if (same('prefix') && same('base') && same('suffix')) return 'right';
  // Nothing wrong yet, only something missing.
  if (same('base') && (['prefix', 'suffix'] as const).every((k) => same(k) || parts[k] === '')) return 'needs-more';
  if (madeAnyWay(parts).some(isReal)) return 'other-word';
  return 'parts';
}
const madeAnyWay = ({ prefix, base, suffix }: Parts) => [rushWord(base, prefix, suffix), ...LEVERS.map((l) => prefix + joined(base, suffix, l.join))];
/** Loading Dock words just click together; after that a suffix brings the levers out. */
export const needsLever = (shift: number, word: FactoryWord) => shift >= STAGES && word.suffix !== '';

export const LEVERS: { join: Join; name: string }[] = [
  { join: 'plain', name: 'Just join' },
  { join: 'drop-e', name: 'Drop the e' },
  { join: 'double', name: 'Double the last letter' },
  { join: 'y-to-i', name: 'Change y to i' },
];
/** Only the levers that could be pulled for this base: no "drop the e" when it has no e. "Double" is always there. */
export const leversFor = (word: FactoryWord) =>
  LEVERS.filter(({ join }) => (join === 'drop-e' ? word.base.endsWith('e') : join === 'y-to-i' ? word.base.endsWith('y') : true));

/** Why this word joins the way it does. */
export function whyJoin({ base, suffix, join }: FactoryWord): string {
  if (join === 'drop-e') return `${base} ends in e and -${suffix} starts with a vowel sound, so the e drops off.`;
  if (join === 'double') return `${base} ends in one short vowel and one consonant, so the last letter doubles before -${suffix}.`;
  if (join === 'y-to-i') return `${base} ends in a consonant and y, so the y changes to i.`;
  if (base.endsWith('e')) return `-${suffix} starts with a consonant, so ${base} keeps its e.`;
  if (base.endsWith('y')) return `There is a vowel before the y in ${base}, so nothing changes.`;
  return `${base} doesn’t need to change, so just join -${suffix} on.`;
}

export const coinsFor = (streak: number, machines: readonly string[]) =>
  10 + Math.min(streak, 6) * 2 * (machines.includes('rocket') ? 2 : 1) + (machines.includes('disco') ? 5 : 0);
export const rushCoins = (machines: readonly string[]) => (machines.includes('gold') ? 10 : 5);
export const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);

export interface Save {
  coins: number;
  /** Stars for each shift. */
  stars: number[];
  /** The most rush words for each shift. */
  rush: number[];
  machines: string[];
  bestStreak: number;
}
export const NEW_SAVE: Save = { coins: 0, stars: [], rush: [], machines: [], bestStreak: 0 };
/** A shift opens once the one before it has a star. */
export const openShift = (save: Save, shift: number) => shift === 0 || (save.stars[shift - 1] ?? 0) > 0;

export function finishShift(save: Save, shift: number, done: { misses: number; coins: number; rush: number; streak: number }): Save {
  const stars = Array.from({ length: SHIFTS }, (_, i) => save.stars[i] ?? 0);
  const rush = Array.from({ length: SHIFTS }, (_, i) => save.rush[i] ?? 0);
  stars[shift] = Math.max(stars[shift], starsFor(done.misses));
  rush[shift] = Math.max(rush[shift], done.rush);
  return { ...save, coins: save.coins + done.coins, stars, rush, bestStreak: Math.max(save.bestStreak, done.streak) };
}
export function buy(save: Save, id: string): Save {
  const machine = MACHINES.find((m) => m.id === id);
  if (!machine || save.machines.includes(id) || save.coins < machine.cost) return save;
  return { ...save, coins: save.coins - machine.cost, machines: [...save.machines, id] };
}

const key = (me: string) => `sgh-word-factory-${me}`;
function readKept(me: string): Save | null {
  try {
    const kept = JSON.parse(localStorage.getItem(key(me)) ?? 'null') as Partial<Save> | null;
    return kept && { ...NEW_SAVE, ...kept };
  } catch {
    return null;
  }
}
export const readSave = (me: string): Save => readKept(me) ?? NEW_SAVE;
export function writeSave(me: string, save: Save) {
  try {
    localStorage.setItem(key(me), JSON.stringify(save));
  } catch {
    // Storage is full or blocked: the game still plays.
  }
}

const mostOf = (a: number[], b: number[]) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => Math.max(a[i] ?? 0, b[i] ?? 0));
/** For wordSaves.ts, which keeps a copy with the account. */
export const factorySave: SaveKind<Save> = {
  read: readKept,
  write: writeSave,
  merge: (mine, other) => {
    const kept = { ...NEW_SAVE, ...other };
    return {
      coins: Math.max(mine.coins, kept.coins),
      stars: mostOf(mine.stars, kept.stars),
      rush: mostOf(mine.rush, kept.rush),
      machines: [...new Set([...mine.machines, ...kept.machines])],
      bestStreak: Math.max(mine.bestStreak, kept.bestStreak),
    };
  },
};
