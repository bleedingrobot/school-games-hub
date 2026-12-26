/** What Word Battle remembers, on this device only: a battle to carry on with, and bests. */
import type { Battle, Level } from './engine';

export interface Bests {
  bestHit: number;
  bestWord: string;
  longest: string;
  furthest: number;
  /** Heroes who have beaten the Word Eater, with the hardest level. */
  crowns: Record<string, Level>;
}
const NONE: Bests = { bestHit: 0, bestWord: '', longest: '', furthest: 0, crowns: {} };
const RANK: Level[] = ['easy', 'normal', 'hard'];
/** Goes up when an old saved battle would no longer play. */
const VERSION = 1;

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked: the game still plays.
  }
}
const key = (me: string, what: string) => `sgh-word-battle-${what}-${me}`;

export const readBests = (me: string): Bests => ({ ...NONE, ...read<Bests>(key(me, 'bests')) });
export function readBattle(me: string): Battle | null {
  const saved = read<{ version: number; battle: Battle }>(key(me, 'battle'));
  return saved?.version === VERSION && saved.battle.phase !== 'lost' ? saved.battle : null;
}
export function saveBattle(me: string, battle: Battle | null) {
  write(key(me, 'battle'), battle && { version: VERSION, battle });
  if (!battle) return;
  const old = readBests(me);
  const { stats } = battle;
  const next: Bests = { ...old, furthest: Math.max(old.furthest, battle.fight + 1) };
  if (stats.bestHit > old.bestHit) Object.assign(next, { bestHit: stats.bestHit, bestWord: stats.bestWord });
  if (stats.longest.length > old.longest.length) next.longest = stats.longest;
  if (battle.phase === 'won') {
    const had = old.crowns[battle.hero];
    if (!had || RANK.indexOf(battle.level) > RANK.indexOf(had)) next.crowns = { ...old.crowns, [battle.hero]: battle.level };
  }
  write(key(me, 'bests'), next);
}
